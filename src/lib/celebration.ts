import confetti from 'canvas-confetti';

/**
 * Fires dual celebratory confetti cannons in celestial gold, rose, and blue-heart tones.
 */
export function launchConfettiCannons(reducedMotion = false): void {
  if (reducedMotion || typeof window === 'undefined') return;
  const colors = ['#F2C879', '#F6E3C5', '#E8A0A8', '#FF5FA2', '#7DD3FC'];

  void confetti({
    particleCount: 55,
    angle: 60,
    spread: 62,
    origin: { x: 0.08, y: 0.72 },
    colors,
    disableForReducedMotion: true,
  });

  void confetti({
    particleCount: 55,
    angle: 120,
    spread: 62,
    origin: { x: 0.92, y: 0.72 },
    colors,
    disableForReducedMotion: true,
  });

  window.setTimeout(() => {
    void confetti({
      particleCount: 70,
      spread: 95,
      origin: { x: 0.5, y: 0.42 },
      colors,
      disableForReducedMotion: true,
    });
  }, 420);
}
