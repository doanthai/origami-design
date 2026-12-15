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
- Game tab = hub of the app's three games (as in the app since 1.2.0): **Picture Fold** and **Shape Fold** (two
  self-playing demo cards) and **Mini Fold** (card → map `#/minifold`). Direct links: `#/paper/reveal`, `#/paper/fit`,
  `#/paper/fit?view=album`.
- Best demo paths: Viewer → **Penguin** (all 8 real step photos) · Mini Fold → **Level 1** (swipe or arrows) ·
  Discover → any locked model → Unlock → watch ads → Start fold → finish → Take photo → Save.
- `Esc` or the ◁ in the simulated nav bar = Android Back (dismiss → pop → exit confirm).

## Picture Fold · Shape Fold (paper games)
The two paper games live in `src/papergame/` and run inside the prototype itself (no iframe, no separate page). The code
was copied from the approved web prototype of the games (app repo 01n-foldcraft-origami, `tools/papergame/web`) and is
edited here from now on: `game.js` (engine, line art, sound, chapter gift, difficulty survey, the game), `game.css`
(scoped under `.pg`), `markup.js` (the game's HTML), `levels.js` (240 levels, English names). `PaperGames.tsx` mounts one
game instance: the hub cards go into the Game tab, album / play / chapter gift fill the `paper/*` screen. The game uses
the app's coin wallet, toast, simulated rewarded ad and Back (◁, Esc: play → album → out). Ads off (default, no-ads
build, Premium) hides every ad button of the games (×2 coins, gift ×2, re-spin), like the app. All text is English.
Hint: costs twice a level's coins (2 × `rw_level_coins` = 40), paid when the hint shows a step ("wrong fold, undo it"
is free); the price sits on the button. Not enough coins ⇒ one sheet: its rewarded ad (`reward_game`) gives 40 coins and
the hint runs right away; ads off (Premium, no-ads build) ⇒ the same button gives the 40 coins with no ad; no fill ⇒
"No ad right now", no coins; closed early ⇒ `rw_grant_on_close` (every reward of the games follows it).
Review panel → "Picture Fold · Shape Fold": simulated Remote Config (×N gap and multiplier, ad fill, early close of a
rewarded ad, re-spins, gift roll, survey), progress presets, "Win current level", "Chapter gift now", "Wallet to 0",
the survey and the Firebase events sent.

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
