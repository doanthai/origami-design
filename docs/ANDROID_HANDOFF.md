# Android handoff (draft — finalised after the full prototype is approved)

**Status:** Home direction only. No Android code has been changed. Do not start the native reskin until the final prototype
is approved.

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
- 108/145 model thumbnails are not available offline (private CDN requires an access key) → crane-glyph fallback, same as
  the app's `ModelThumb` fallback. Category art falls back to the lowest-order model that has a local thumbnail.
- Ads, billing and review flows are simulated; creatives are neutral placeholders.
- Screens other than Home are stubs.
- Dark mode intentionally absent (app is locked to light — CLAUDE.md).
