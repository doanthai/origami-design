# Origami Lab — Dreamy Paper design prototype

Interactive HTML5 prototype of the Origami Lab Android app re-skinned with the **Dreamy Paper** design system
(`DESIGN.md`). It is a design-validation tool, not a replacement for the native app (no WebView embedding).

**Live review build:** https://doanthai.github.io/origami-design/ — English, **ads off by default** (like the app with ads
disabled); review panel "Ads enabled" or `?ads=1` turns on realistic monetization (all ad placements simulated)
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
- Every view is a link: `#/home?hero=resume&ads=1&width=360`, `#/viewer/origami_1?step=4`, `#/level/16`,
  `#/creations?user=returning&tab=favs`, `#/onboarding`. Useful params: `hero=first|resume|again`,
  `screen=loading|error`, `premium=1`, `ads=1` (simulated ads on), `bottomAd=native|banner|off`, `daily=claimable|claimed`,
  `fontScale=1.3`, `cta=lavender`, `intro=0` (skip coach tours + calendar), `coach=done`, `scroll=640`,
  `user=returning` (seeded progress, photos, favourites, level 16), `screen=empty`.
- Game tab = hub of the app's three games (as in the app since 1.2.0): **Lộ hình** and **Khớp hình** (two self-playing
  demo cards) and **Mini Fold** (card → map `#/minifold`). Direct links: `#/paper/reveal`, `#/paper/fit`,
  `#/paper/fit?view=album`.
- Best demo paths: Viewer → **Penguin** (all 8 real step photos) · Mini Fold → **Level 1** (swipe or arrows) ·
  Discover → any locked model → Unlock → watch ads → Start fold → finish → Take photo → Save.
- `Esc` or the ◁ in the simulated nav bar = Android Back (dismiss → pop → exit confirm).

## Lộ hình · Khớp hình (paper games)
The two paper games are the approved web prototype of the games, not a React port: `public/papergame/index.html` is a
copy of `tools/papergame/web/dist/index.html` from the app repo (01n-foldcraft-origami; `python3 build.py` there). It runs
in an iframe in embed mode — `?embed=hub` (the two demo cards in the Game tab) or `?embed=play` (album, play, chapter
gift; full screen). The app's coin wallet goes in (`coins=`) and every change comes back by `postMessage`; Back (◁, Esc)
steps back inside the game first (play → album → out). `ads=0` (no-ads build, Premium, "Ads enabled" off) hides every
ad button of the games (×2 coins, gift ×2, re-spin), like the app. The game UI text is Vietnamese, like its prototype.
To update: rebuild in the app repo, copy the file over, `node scripts/verify-no-ads.mjs` against the clean build.

## Structure
```
src/styles       tokens.css (single source of truth) · base.css · components.css · home.css
src/components   Icon, Primitives (buttons, badges, chips, progress…), Cards, Chrome (top bar, nav), Ads, Overlays
src/screens      HomeScreen, HomeDialogs, PlaceholderScreen, PaperGames (Game hub + paper games), flows
src/data         models.json (generated), content.ts (ContentRepo port), strings.ts (Android strings), store.tsx
src/animations   motion.css, motion.ts
src/review-tools ReviewPanel, TokenInspector
docs/            SCREEN_INVENTORY · ASSET_MAPPING · COMPONENT_SPEC · ANIMATION_SPEC · ANDROID_HANDOFF
screenshots/     verified captures (393×852 reference + 320/360/430, font 1.3, states)
```
