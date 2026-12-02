/** JS-side motion constants (keep in sync with tokens.css). Used for timed sequences (ads, coach, toasts). */
export const MOTION = {
  press: 120,
  state: 200,
  screen: 240,
  sheet: 300,
  success: 420,
  toast: 2400,
  stagger: 45,
} as const;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
