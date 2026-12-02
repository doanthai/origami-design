# Screen inventory — Origami Lab (audit 2026-12-02)

Source of truth for functionality: `app/src/main/java/com/paper/folding/origamilab/` (Compose, single Activity, `MainScreen` NavHost)
plus the XML funnel activities in `funnel/`. Navigation reference: `blueprint/design_previews/navigation_map.md`.

## Status legend
✅ designed in the prototype (all screens, Phase 4 complete 2026-12-02)

## App-owned screens (MainActivity NavHost)
| Route | Composable | Entry points | Prototype |
|---|---|---|---|
| `home` (tab 1) | `features/home/HomeScreen.kt` | start destination | ✅ `#/home` |
| `discover` (tab 2) | `features/discover/DiscoverScreen.kt` + `FilterSheet` | Home tiles/chips/See all/search, tab | ✅ `#/discover` |
| — (sheet) | `features/modeldetail/ModelDetailSheet.kt` | any model card, hero | ✅ sheet (any model card) |
| `viewer/{id}` | `features/viewer/ViewerScreen.kt` + `StepClipDialog`, `FoldsGuideSheet`, Leave dialog | detail Start, hero Resume/Fold again (via `inter_function`) | ✅ `#/viewer/origami_3` |
| `congrats/{id}` | `features/congrats/CongratsScreen.kt` + `RatePromptDialog` | viewer finish | ✅ |
| `game` (tab 3) | `features/game/GameMapScreen.kt` + `ThemeSheet`, `CollectSheet` | tab, Mini Fold banner | ✅ `#/game` |
| `level/{n}` | `features/game/LevelPlayScreen.kt` + `LevelCompleteDialog` | game map | ✅ |
| `camera/{id}` · `preview/{id}` | `features/camera/*` | congrats | ✅ |
| `creations` (tab 4) | `features/creations/CreationsScreen.kt` | tab | ✅ `#/creations` |
| `photo/{id}` | `features/creations/PhotoViewerScreen.kt` | creations | ✅ |
| `store` | `features/store/CoinStoreScreen.kt` | coin pill, viewer coin icon | ✅ `#/store` |
| `profile` (tab 5) | `features/profile/ProfileScreen.kt` | tab | ✅ `#/profile` |
| `language` · `appearance` | `features/profile/*`, `features/appearance/*` | profile | ✅ |

## Funnel (XML activities, `funnel/` — copy-mode `bbl1`)
Splash → Language (+ sub) → Onboarding (4 feature pages — docs/ONBOARDING.md) → Main; Welcome-back; Uninstall warning/reason. These are View/XML screens
with heavy native-ad placements (see `config/ads-reintegrate-2026-11-18-ket-qua.md`). Prototype: ✅ `#/splash` · `#/lang-select` · `#/onboarding` · `#/welcome` · `#/uninstall` · `#/uninstall-reason`.

## Dialogs/overlays on Home (all ✅)
| Dialog | Source | Trigger |
|---|---|---|
| Coach tour (5 steps) | `ui/components/PaperOverlays.kt CoachOverlay` | first Home visit |
| Reward Calendar (7 days, claim via rewarded, 2× bonus) | `features/home/RewardCalendarDialog.kt` | auto once/session when claimable; Daily bonus row |
| Rate reward (+300 once) | `features/home/RewardDialogs.kt` | gift icon |
| Free coins (+100 via rewarded) | `features/home/RewardAdUi.kt BalancePlusDialog` | coin pill “+” |
| Exit confirm | `MainScreen` | system Back at root |

## Home — section-by-section mapping
| # | App today | Dreamy Paper prototype | Change type |
|---|---|---|---|
| 1 | Top bar: “Origami Lab” wordmark (Fraunces, vermilion) · search · gift (dot) · coin pill (+) | Lavender crane mark + Fredoka wordmark · white circular search/gift · white coin pill with lavender “+” | visual |
| 2 | — | **NEW greeting** “Let's fold some fun!” / “A little paper, a lot of magic.” (DESIGN.md §5) | ⚠ new copy — needs approval + 13 translations |
| 3 | Hero 256dp photo backdrop + polaroid; 3 states | Lavender hero (≈190dp), cutout art on paper blob, white state badge, pill CTA, secondary link under art; same 3 states and actions | visual |
| 4 | `native_small_home` | same slot, re-skinned neutral container | visual |
| 5 | “Fold for real”: 3 photo tiles | 3 pastel cards with model cutouts | ⚠ art swap (photo tiles → cutouts) |
| 6 | “Categories”: horizontal chip row (Hot + all origami + kirigami cats) · See all → filter | **First 4 categories as 2×2 pastel cards** (Animal, Flower, Objects, Toy — real order) + chip row with the rest (Hot first) | ⚠ layout change, all categories still reachable |
| 7 | Beginner picks rail | white model cards, pastel art well, lock badge, favourite | visual |
| 8 | With step-by-step clips rail | same card + “N clips” | visual |
| 9 | Mini Fold banner | mint card, art inset, progress, tonal Play | visual |
| 10 | Daily bonus row | white row card, Claim / “Back in …” | visual |
| 11 | Floating paper nav strip, Game = raised vermilion disc | White rounded nav, lavender active pill, Game = lavender rounded-square disc | visual |
| 12 | Bottom slot under nav (collapsible native ↔ banner_all) | same behaviour, neutral styling, collapse tab | visual |

## Monetization placements relevant to Home
`native_small_home` (in feed) · `native_collapse_home` ↔ `banner_all` (bottom slot, 15 s re-open) · `inter_function`
(Home → Viewer) · rewarded: `rewarded_balance_plus` (coin “+”), calendar claim + double, `rewarded_need_not_enough_coins_dialog`
(model unlock, Phase 4). Model locks are tied to rewarded eligibility (`ModelShop.enabled()`), so Premium/ads-off ⇒ no locks.

## Premium
No paywall screen exists. Premium = ad-free entitlement (`weekly_29k`, `monthly_131k`, `lifetime_299k`, configured in
`GlobalApp.kt`). The prototype's Premium toggle hides all ads, rewarded entry points and lock badges. No paywall is designed
because none exists — ask if one is wanted.

## Decisions needing approval
1. NEW greeting copy (item 2).
2. Category 2×2 cards + chip row (item 6) vs keeping only chips.
3. Catalog art: model cutouts instead of photo tiles (item 5).
4. Primary CTA colour: `primaryStrong #6847C7` + white (6.34:1) as default. DESIGN.md's lavender `#9275E8` + `#24212C` text
   measures **4.46:1** (fails AA 4.5 for 16sp). Toggle in the review panel.
5. `textMuted #706B73` fails AA on every pastel (3.96–4.37:1) → metadata on pastels uses `textSecondary`.
6. “Airplanes” colour token bound to the app's **Vehicle** category (no Airplanes category exists).


## Phase 4 — decisions taken (review these)
7. **Mini Fold map** — the painted warm hills (`map_hills_tile`, `map_far_layer`) are replaced by pastel paper blobs + a
   lavender trail; nodes: done = white tile with the revealed picture + mint check, current = lavender rounded square with
   pulse, locked = grey with lock. Header (level · progress · Theme · Collect) wraps to two rows on narrow phones.
8. **Fold board** — mechanic and geometry unchanged; the paper keeps the user's chosen theme texture.
9. **Camera** keeps a dark viewfinder (camera UIs are dark by nature); controls sit on a light sheet below it.
10. **Onboarding** is redesigned as 4 feature pages (Library · Steps · Mini Fold · Creations) with static pastel images
    composed from real app assets (`assets/onboarding/ob_*`, see docs/ONBOARDING.md). **Welcome back** still uses the
    warm `ob_hero_1` photo with the lavender tint.
11. **Congrats confetti** is one restrained burst that settles to 35 % opacity (DESIGN.md §6 “restrained”).
12. **Viewer canvas** is plain white with no decoration; step images are never recoloured. The large step numeral uses
    Fredoka 64 instead of the old Fraunces 88.
13. **Profile header** becomes a lavender card (the old `profile_header` photo is not used); Coin store header becomes a
    butter-yellow wallet card (old `store_header` not used).

## Not reproducible offline (prototype limitations)
- Step images exist for Penguin (all 8) and Cute Cat (steps 5–10) only; other models show a labelled placeholder.
- Step clips are CDN video: the clip player is simulated (poster frame + timed progress, real per-step durations).
- Camera/PhotoPicker use the design team's two sample photos.

## Home after review B4 (2026-12-02)
Rows 5–6 above are now one **Explore** block (catalog switch → 2×2 categories → chips); rows 9–10 are one **Play & earn**
card. Every destination the app's Home offers is still reachable (catalogs via the switch + See all, every category via
grid or chips, Mini Fold, Daily bonus).

## Splash redesign (2026-12-02)
Replaces the lavender-blob splash: fanned stack of origami paper in the four category colours with the brand sheet on
top, wordmark + tagline, paper-strip loader with a gliding crane. Same timing (≈2.3 s), same `native_splash` slot and
`inter_splash` hand-off. Native note: Android 12+ shows the system SplashScreen (icon on `background`) first — use the
lavender brand sheet as its icon so the hand-off to this screen is seamless.
