// Kleine Helfer, damit Effekte nur dort laufen, wo sie sinnvoll sind
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// true bei Maus/Trackpad, false bei Touch-Geräten
export const hasFinePointer = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
