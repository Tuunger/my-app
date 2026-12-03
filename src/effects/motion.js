// Kleine Helfer, damit Effekte nur dort laufen, wo sie sinnvoll sind
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

