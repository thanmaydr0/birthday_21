import { Howl, Howler } from 'howler';
import { SITE_CONFIG } from '@/content/config';
import { GENERATED_AUDIO } from '@/content/media.generated';
import { useProgress } from '@/lib/progress';

export type SoundEffectKind =
  | 'chime'
  | 'whoosh'
  | 'pop'
  | 'sparkle'
  | 'paper'
  | 'puff'
  | 'keytap';

// Warm Lydian/major chord progression (Fmaj9 -> Cmaj7 -> G6 -> Dm9) in Hz
const AMBIENT_CHORDS: ReadonlyArray<readonly number[]> = [
  [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
  [130.81, 196.0, 246.94, 329.63, 392.0], // Cmaj7
  [196.0, 246.94, 293.66, 329.63, 440.0], // G6
  [146.83, 220.0, 261.63, 329.63, 392.0], // Dm9/11
];

const BELL_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5] as const;

class CosmosAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserBins: Uint8Array<ArrayBuffer> | null = null;
  private howl: Howl | null = null;
  private chordTimer: number | null = null;
  private bellTimer: number | null = null;
  private musicBoxTimers: number[] = [];
  private chordIndex = 0;
  private started = false;
  private ducked = false;
  private listeners = new Set<() => void>();

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public isStarted(): boolean {
    return this.started;
  }

  public isDucked(): boolean {
    return this.ducked;
  }

  public isMuted(): boolean {
    return useProgress.getState().audioMuted;
  }

  public getTrackInfo(): { title: string; hasCustomAudio: boolean } {
    const first = GENERATED_AUDIO[0];
    if (first) {
      return { title: first.title, hasCustomAudio: true };
    }
    return { title: '', hasCustomAudio: false };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined' || !SITE_CONFIG.features.enableAudio) {
      return null;
    }
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const win = window as Window & {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      const music = ctx.createGain();
      const sfx = ctx.createGain();
      const analyser = ctx.createAnalyser();

      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;

      const muted = useProgress.getState().audioMuted;
      master.gain.value = muted ? 0.0001 : 0.72;
      music.gain.value = 0.0001;
      sfx.gain.value = 0.65;

      music.connect(master);
      sfx.connect(master);
      master.connect(analyser);
      analyser.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.musicGain = music;
      this.sfxGain = sfx;
      this.analyser = analyser;
      this.analyserBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      return ctx;
    } catch {
      return null;
    }
  }

  /**
   * Starts ambient audio (custom track in public/audio or procedural score) after user gesture.
   */
  public start(): void {
    if (this.started || !SITE_CONFIG.features.enableAudio) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.started = true;
    const muted = useProgress.getState().audioMuted;
    Howler.mute(muted);

    if (GENERATED_AUDIO.length > 0) {
      this.startCustomAudio(muted);
    } else {
      this.startProceduralScore(ctx);
    }

    this.applyVolumeState();
    this.notify();
  }

  private startCustomAudio(muted: boolean): void {
    const sources = GENERATED_AUDIO.map((track) => track.src);
    if (sources.length === 0) return;

    const track = new Howl({
      src: sources,
      loop: true,
      volume: muted ? 0 : 0.45,
      html5: true,
    });
    track.play();
    if (!muted) {
      track.fade(0, 0.45, 2200);
    }
    this.howl = track;
  }

  private startProceduralScore(ctx: AudioContext): void {
    if (!this.musicGain) return;

    const triggerPadChord = () => {
      if (!this.ctx || !this.musicGain) return;
      const now = this.ctx.currentTime;
      const chord = AMBIENT_CHORDS[this.chordIndex % AMBIENT_CHORDS.length] ?? AMBIENT_CHORDS[0];
      this.chordIndex = (this.chordIndex + 1) % AMBIENT_CHORDS.length;
      if (!chord) return;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(1050, now + 4.2);
      filter.frequency.exponentialRampToValueAtTime(460, now + 8.5);
      filter.Q.value = 0.8;

      const chordGain = this.ctx.createGain();
      chordGain.gain.setValueAtTime(0.0001, now);
      chordGain.gain.linearRampToValueAtTime(0.11, now + 2.8);
      chordGain.gain.linearRampToValueAtTime(0.08, now + 5.8);
      chordGain.gain.exponentialRampToValueAtTime(0.0001, now + 9.2);

      filter.connect(chordGain);
      chordGain.connect(this.musicGain);

      chord.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const voiceGain = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 2) * 3.5, now);

        voiceGain.gain.value = idx === 0 ? 0.34 : 0.16;
        osc.connect(voiceGain);
        voiceGain.connect(filter);

        osc.start(now);
        osc.stop(now + 9.4);
      });
    };

    const triggerBellPluck = () => {
      if (!this.ctx || !this.musicGain || useProgress.getState().audioMuted) return;
      const now = this.ctx.currentTime;
      const note =
        BELL_NOTES[Math.floor(Math.random() * BELL_NOTES.length)] ?? BELL_NOTES[0];

      const osc = this.ctx.createOscillator();
      const shimmer = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(note * 2, now);

      const shimmerGain = this.ctx.createGain();
      shimmerGain.gain.value = 0.2;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.1);

      osc.connect(gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);
      gain.connect(this.musicGain);

      osc.start(now);
      shimmer.start(now);
      osc.stop(now + 3.2);
      shimmer.stop(now + 3.2);
    };

    triggerPadChord();
    this.chordTimer = window.setInterval(triggerPadChord, 7400);
    this.bellTimer = window.setInterval(() => {
      if (Math.random() > 0.32) triggerBellPluck();
    }, 2900);

    // Subtle fade-in for initial start
    this.musicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
  }

  private applyVolumeState(): void {
    const muted = useProgress.getState().audioMuted;
    const duckFactor = this.ducked ? 0.24 : 1;

    Howler.mute(muted);
    if (this.howl) {
      this.howl.volume(muted ? 0 : 0.45 * duckFactor);
    }

    if (!this.ctx || !this.masterGain || !this.musicGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0.0001 : 0.75, now, 0.12);

    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(muted ? 0.0001 : 0.85 * duckFactor, now, 0.35);
  }

  public setMuted(muted: boolean): void {
    useProgress.getState().setAudioMuted(muted);
    if (!muted && !this.started) {
      this.start();
    } else {
      this.applyVolumeState();
    }
    this.notify();
  }

  public toggleMute(): void {
    if (!this.started) {
      useProgress.getState().setAudioMuted(false);
      this.start();
      return;
    }
    this.setMuted(!useProgress.getState().audioMuted);
  }

  public setDucking(active: boolean): void {
    if (this.ducked === active) return;
    this.ducked = active;
    this.applyVolumeState();
    this.notify();
  }

  /**
   * Plays a lightweight synthesized WebAudio UI sound effect.
   */
  public playSfx(kind: SoundEffectKind): void {
    if (useProgress.getState().audioMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const out = this.sfxGain;

    switch (kind) {
      case 'chime': {
        [587.33, 880, 1174.66].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.05);
          gain.gain.setValueAtTime(0.0001, now + i * 0.05);
          gain.gain.linearRampToValueAtTime(0.09, now + i * 0.05 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.05 + 0.85);
          osc.connect(gain);
          gain.connect(out);
          osc.start(now + i * 0.05);
          osc.stop(now + i * 0.05 + 0.9);
        });
        break;
      }
      case 'sparkle': {
        [784, 1046.5, 1318.5, 1568].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + i * 0.045);
          gain.gain.setValueAtTime(0.0001, now + i * 0.045);
          gain.gain.linearRampToValueAtTime(0.075, now + i * 0.045 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.45);
          osc.connect(gain);
          gain.connect(out);
          osc.start(now + i * 0.045);
          osc.stop(now + i * 0.045 + 0.5);
        });
        break;
      }
      case 'pop': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.16);
        break;
      }
      case 'keytap': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(640 + Math.random() * 140, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now);
        osc.stop(now + 0.048);
        break;
      }
      case 'whoosh':
      case 'paper':
      case 'puff': {
        const duration = kind === 'whoosh' ? 0.55 : kind === 'paper' ? 0.24 : 0.36;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const channel = buffer.getChannelData(0);
        for (let i = 0; i < sampleCount; i++) {
          channel[i] = Math.random() * 2 - 1;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = kind === 'puff' ? 'lowpass' : 'bandpass';
        if (kind === 'whoosh') {
          filter.frequency.setValueAtTime(240, now);
          filter.frequency.exponentialRampToValueAtTime(1600, now + 0.26);
          filter.frequency.exponentialRampToValueAtTime(340, now + duration);
          filter.Q.value = 1.4;
        } else if (kind === 'paper') {
          filter.frequency.setValueAtTime(2600, now);
          filter.Q.value = 1.1;
        } else {
          filter.frequency.setValueAtTime(520, now);
          filter.frequency.exponentialRampToValueAtTime(160, now + duration);
        }

        const gain = ctx.createGain();
        const peak = kind === 'paper' ? 0.065 : 0.11;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        source.start(now);
        source.stop(now + duration + 0.02);
        break;
      }
    }
  }

  /**
   * Reads normalized 0..1 frequency band levels for live audio visualizer bars.
   */
  public sampleLevels(barCount = 4): number[] {
    if (!this.started || useProgress.getState().audioMuted) {
      return Array.from({ length: barCount }, () => 0.14);
    }

    if (this.analyser && this.analyserBins && GENERATED_AUDIO.length === 0) {
      this.analyser.getByteFrequencyData(this.analyserBins);
      const result: number[] = [];
      const stride = Math.max(1, Math.floor(this.analyserBins.length / (barCount * 2)));
      for (let i = 0; i < barCount; i++) {
        const raw = this.analyserBins[i * stride] ?? 0;
        const normalized = Math.min(1, Math.max(0.18, (raw / 255) * 1.65 + 0.18));
        result.push(normalized);
      }
      return result;
    }

    // Gentle breathing levels for custom Howler html5 stream
    const t = performance.now() * 0.003;
    return Array.from({ length: barCount }, (_, idx) => {
      const wave = Math.sin(t + idx * 1.1) * 0.25 + 0.55;
      return this.ducked ? wave * 0.5 : wave;
    });
  }

  /**
   * Plays a synthesized crystalline music-box "Happy Birthday" melody (public domain).
   */
  public playHappyBirthdayMusicBox(): void {
    if (useProgress.getState().audioMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    this.clearMusicBoxTimers();
    this.setDucking(true);

    // Notes in Hz with beat offsets
    const melody: ReadonlyArray<readonly [number, number, number]> = [
      [392.0, 0.0, 0.32],
      [392.0, 0.34, 0.2],
      [440.0, 0.58, 0.52],
      [392.0, 1.16, 0.52],
      [523.25, 1.74, 0.52],
      [493.88, 2.34, 0.95],

      [392.0, 3.45, 0.32],
      [392.0, 3.79, 0.2],
      [440.0, 4.03, 0.52],
      [392.0, 4.61, 0.52],
      [587.33, 5.19, 0.52],
      [523.25, 5.79, 0.95],

      [392.0, 6.9, 0.32],
      [392.0, 7.24, 0.2],
      [783.99, 7.48, 0.54],
      [659.25, 8.08, 0.54],
      [523.25, 8.68, 0.52],
      [493.88, 9.24, 0.52],
      [440.0, 9.8, 0.95],

      [698.46, 10.9, 0.32],
      [698.46, 11.24, 0.2],
      [659.25, 11.48, 0.52],
      [523.25, 12.06, 0.52],
      [587.33, 12.64, 0.52],
      [523.25, 13.24, 1.3],
    ];

    const out = this.sfxGain;
    for (const [freq, delaySec, durSec] of melody) {
      const tid = window.setTimeout(() => {
        if (useProgress.getState().audioMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const chime = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const overtoneGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        chime.type = 'sine';
        chime.frequency.setValueAtTime(freq * 2, now);
        overtoneGain.gain.value = 0.22;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec + 0.65);

        osc.connect(gain);
        chime.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(out);

        osc.start(now);
        chime.start(now);
        osc.stop(now + durSec + 0.7);
        chime.stop(now + durSec + 0.7);
      }, delaySec * 1000);
      this.musicBoxTimers.push(tid);
    }

    const releaseTimer = window.setTimeout(() => {
      this.setDucking(false);
    }, 15200);
    this.musicBoxTimers.push(releaseTimer);
  }

  private clearMusicBoxTimers(): void {
    this.musicBoxTimers.forEach((id) => window.clearTimeout(id));
    this.musicBoxTimers = [];
  }

  public dispose(): void {
    this.clearMusicBoxTimers();
    if (this.chordTimer !== null) window.clearInterval(this.chordTimer);
    if (this.bellTimer !== null) window.clearInterval(this.bellTimer);
    this.howl?.unload();
    void this.ctx?.close().catch(() => {});
  }
}

export const audioEngine = new CosmosAudioEngine();
