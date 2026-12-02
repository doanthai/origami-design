# Android handoff (draft — finalised after the full prototype is approved)

**Status:** all screens prototyped (Phase 4). No Android code has been changed. Do not start the native reskin until the
final prototype is approved (Phase 5 will finalise this document: per-file change list, token XML/Kotlin, QA checklist).

## Where things map
| Prototype | Android target |
|---|---|
| `src/styles/tokens.css` colours | `ui/theme/PaperTheme.kt` → new `DreamyColors` (semantic names from DESIGN.md §2) provided through the existing `LocalPaperColors` mechanism |
| type roles `.t-*` | `ui/theme/PaperType.kt` → `DreamyType` (Fredoka 500/600, Nunito Sans 400/600/700) |
| spacing / radius / dimensions | `ui/theme/Theme.kt Dims` |
| motion tokens | new `DreamyMotion` object (see ANIMATION_SPEC.md) |
| components | `ui/components/PaperComponents.kt`, `BottomNavPaperStrip.kt`, `features/home/HomeComponents.kt` (see COMPONENT_SPEC.md) |
| icons | `ui/icons/PaperIcons.kt` — same Lucide paths; change stroke 1.75 → 2.0; recolour `Coin` to pastelYellow/warning |

## Fonts
Not bundled in the app yet (`res/font` has Fraunces/Manrope/Nunito/Sora). Add **Fredoka** (OFL) and **Nunito Sans** (OFL)
as local `res/font` files. Fredoka covers Latin + Hebrew only: for `ru`, `ja`, `ko`, `zh`, `hi`, `ar` the display style must
fall back (suggest Nunito Sans 700 for Cyrillic/Vietnamese, system font for CJK/Devanagari/Arabic). Nunito Sans covers
Latin, Latin-ext, Cyrillic, Vietnamese.

## Behaviour to preserve (unchanged by the reskin)
Hero 3-state logic, `inter_function` before Viewer, `native_small_home`, bottom slot rules (`Routes.BOTTOM_AD_GROUPS`,
15 s reload / re-open, suppressed while detail sheet is open), Reward Calendar rules (`CalendarDay.WEEK`, `giftCandidate`),
coin economy, `ModelShop` locks, coach tour order, notification/reminder logic, tab re-select scroll-to-top, analytics
`TrackScreen`.

## Known prototype limitations
- Step images: Penguin (all) and Cute Cat (5–10) only; step clips are simulated.
- 105/145 model thumbnails are not available offline (private CDN requires an access key) → crane-glyph fallback, same as
  the app's `ModelThumb` fallback. Category art falls back to the lowest-order model that has a local thumbnail.
- Ads, billing and review flows are simulated; creatives are neutral placeholders.
- Dark mode intentionally absent (app is locked to light — CLAUDE.md).

## Screen → source file map
| Prototype | Android source |
|---|---|
| `src/screens/HomeScreen.tsx`, `HomeDialogs.tsx` | `features/home/*` |
| `DiscoverScreen.tsx` | `features/discover/DiscoverScreen.kt`, `FilterSheet.kt`, `DiscoverLaunch.kt` |
| `ModelDetailSheet.tsx` | `features/modeldetail/ModelDetailSheet.kt`, `features/home/ModelUnlockUi.kt` |
| `ViewerScreen.tsx` | `features/viewer/*` |
| `CongratsScreen.tsx` | `features/congrats/*` |
| `GameScreens.tsx` | `features/game/*`, `ui/components/LevelNode.kt` |
| `MediaScreens.tsx` | `features/creations/*`, `features/camera/*` |
| `SettingsScreens.tsx` | `features/store/*`, `features/profile/*`, `features/appearance/*` |
| `FunnelScreens.tsx` | `funnel/*` (XML activities + `res/layout/activity_*.xml`, `item_ob_*.xml`) |

## Ad placements exercised by the prototype
`native_small_home`, `native_list_discover` (after 3, every 5, ≥ 8 items), `native_list_coin_store`, `native_small_congrats`
(after the coach), bottom slot (`native_collapse_home` / `native_collapse_function` ↔ `banner_all`; level & camera = banner;
profile/language/appearance = none; hidden while the detail sheet is open), `inter_function` (Home/Detail → Viewer,
Viewer Save & exit, Map → Level, Camera → Preview, leaving Coin store), `inter_splash`, `inter_onboarding`,
rewarded (`rewarded_balance_plus`, `rewarded_daily` + 2×, `rewarded_need_not_enough_coins_dialog`, `rewarded_hint`,
`rewarded_coins`, `rewarded_double_stars`), funnel natives (`native_splash`, `native_language*`, `native_ob1/2/3/4` (`native_ob2` NEW — see ONBOARDING.md),
`native_full_ob_1/2`, `native_welcome_back`, `native_delete_app_1/2`).
