/**
 * Build variant.
 *  - `full` (default): realistic monetization review — every ad placement simulated, review toggles for ads/premium.
 *  - `clean` (VITE_VARIANT=clean): no ads anywhere (behaves like the app with ads disabled: no ad slots, no
 *    interstitials, rewarded rewards granted directly, models unlocked) and every first visit runs the full
 *    onboarding funnel: Splash → Language → Onboarding → Home.
 */
export const VARIANT: 'full' | 'clean' = import.meta.env.VITE_VARIANT === 'clean' ? 'clean' : 'full';
export const NO_ADS = VARIANT === 'clean';

/**
 * Visual theme (independent of the ad variant).
 *  - `dreamy` (default): Dreamy Paper (DESIGN.md).
 *  - `vibrant` (VITE_THEME=vibrant): Vibrant Dreamy Paper — stronger colour hierarchy, contrast and depth; tokens and
 *    overrides in styles/vibrant.css, all scoped under html[data-theme='vibrant']. Built to /vibrant/ (full variant,
 *    ads simulated; turn them off with the review panel's "Ads enabled").
 */
export const THEME: 'dreamy' | 'vibrant' = import.meta.env.VITE_THEME === 'vibrant' ? 'vibrant' : 'dreamy';
