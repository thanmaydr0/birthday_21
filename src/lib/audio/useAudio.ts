import { useCallback, useEffect, useState } from 'react';
import { useProgress } from '@/lib/progress';
import { audioEngine, type SoundEffectKind } from './AudioEngine';

export interface UseAudioResult {
  started: boolean;
  muted: boolean;
  ducked: boolean;
  trackTitle: string;
  hasCustomAudio: boolean;
  start: () => void;
  toggleMute: () => void;
  setMuted: (muted: boolean) => void;
  setDucking: (active: boolean) => void;
  playSfx: (kind: SoundEffectKind) => void;
}

/**
 * React hook subscribed to the persistent CosmosAudioEngine and mute preference.
 */
export function useAudio(): UseAudioResult {
  const muted = useProgress((s) => s.audioMuted);
  const [started, setStarted] = useState(() => audioEngine.isStarted());
  const [ducked, setDucked] = useState(() => audioEngine.isDucked());

  useEffect(() => {
    return audioEngine.subscribe(() => {
      setStarted(audioEngine.isStarted());
      setDucked(audioEngine.isDucked());
    });
  }, []);

  const track = audioEngine.getTrackInfo();
  const start = useCallback(() => audioEngine.start(), []);
  const toggleMute = useCallback(() => audioEngine.toggleMute(), []);
  const setMuted = useCallback((value: boolean) => audioEngine.setMuted(value), []);
  const setDucking = useCallback((value: boolean) => audioEngine.setDucking(value), []);
  const playSfx = useCallback((kind: SoundEffectKind) => audioEngine.playSfx(kind), []);

  return {
    started,
    muted,
    ducked,
    trackTitle: track.title,
    hasCustomAudio: track.hasCustomAudio,
    start,
    toggleMute,
    setMuted,
    setDucking,
    playSfx,
  };
}
