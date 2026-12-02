# Origami Lab — Dreamy Paper design prototype

Interactive HTML5 prototype of the Origami Lab Android app re-skinned with the **Dreamy Paper** design system
(`DESIGN.md`). It is a design-validation tool, not a replacement for the native app (no WebView embedding).

**Live review build:** https://doanthai.github.io/origami-design/ — realistic monetization (all ad placements simulated)
**No-ads build:** https://doanthai.github.io/origami-design/clean/ — no ads anywhere; every first visit runs the full
onboarding (Splash → Language → Onboarding → Home). Behaves like the app with ads disabled (models unlocked, rewards
granted directly).
**Status:** Phase 4 — every existing screen, sheet and dialog is prototyped. Next: final approval → Phase 5 handoff.

## Run locally
```bash
npm install
npm run dev          # http://localhost:5178 — hot reload
```
No-ads build locally: `npm run dev:clean` → http://localhost:5179 (`npm run build:clean` → `dist/clean/`,
`node scripts/verify-no-ads.mjs` checks the funnel and that no screen shows ad UI).

Other scripts: `npm run build` (static build in `dist/`), `npm run sync-assets` (re-copy Android assets + regenerate
`src/data/models.json`), `npm run shots` (capture `screenshots/*.png` with local Chrome; dev server must be running).

## Reviewing
- Desktop: the app runs in a centred device frame; the **review panel** on the right switches screen, device width
  (320–430), font scale, ads on/off, Premium, bottom ad mode, hero/loading/offline/daily states, CTA colour option, opens
  any Home dialog, and resets user data. A **Tokens** tab shows live design tokens.
- Phone: open the same URL — the app fills the screen, no frame or panel.
- Every view is a link: `#/home?hero=resume&ads=0&width=360`, `#/viewer/origami_1?step=4`, `#/level/16`,
  `#/creations?user=returning&tab=favs`, `#/onboarding`. Useful params: `hero=first|resume|again`,
  `screen=loading|error`, `premium=1`, `ads=0`, `bottomAd=native|banner|off`, `daily=claimable|claimed`,
  `fontScale=1.3`, `cta=lavender`, `intro=0` (skip coach tours + calendar), `coach=done`, `scroll=640`,
  `user=returning` (seeded progress, photos, favourites, level 16), `screen=empty`.
- Best demo paths: Viewer → **Penguin** (all 8 real step photos) · Mini Fold → **Level 1** (swipe or arrows) ·
  Discover → any locked model → Unlock → watch ads → Start fold → finish → Take photo → Save.
- `Esc` or the ◁ in the simulated nav bar = Android Back (dismiss → pop → exit confirm).

## Structure
```
src/styles       tokens.css (single source of truth) · base.css · components.css · home.css
src/components   Icon, Primitives (buttons, badges, chips, progress…), Cards, Chrome (top bar, nav), Ads, Overlays
src/screens      HomeScreen, HomeDialogs, PlaceholderScreen, flows
src/data         models.json (generated), content.ts (ContentRepo port), strings.ts (Android strings), store.tsx
src/animations   motion.css, motion.ts
src/review-tools ReviewPanel, TokenInspector
docs/            SCREEN_INVENTORY · ASSET_MAPPING · COMPONENT_SPEC · ANIMATION_SPEC · ANDROID_HANDOFF
screenshots/     verified captures (393×852 reference + 320/360/430, font 1.3, states)
```
