# Animation spec

Tokens: `--d-*` / `--ease-*` in `src/styles/tokens.css`; keyframes in `src/animations/motion.css`.
All UI motion respects reduced motion (Android: `Settings.Global.ANIMATOR_DURATION_SCALE == 0` ⇒ snap).
Folding tutorial timing is **not** changed by the reskin.

| Token | Value | Compose |
|---|---|---|
| press | 120 ms | `tween(120, easing = FastOutSlowInEasing)` |
| state | 200 ms | `tween(200)` |
| screen | 240 ms | NavHost enter/exit |
| sheet | 300 ms | `tween(300)` |
| success | 420 ms | spring |
| ease-standard | cubic-bezier(0.2, 0, 0, 1) | `CubicBezierEasing(0.2f, 0f, 0f, 1f)` |
| ease-decelerate | cubic-bezier(0, 0, 0, 1) | `CubicBezierEasing(0f, 0f, 0f, 1f)` |
| ease-spring | cubic-bezier(0.34, 1.36, 0.64, 1) | `spring(dampingRatio = 0.72f, stiffness = 380f)` |

| Interaction | Property | From → to | Duration / easing | Notes |
|---|---|---|---|---|
| Press (buttons, cards, tiles, chips) | scale | 1 → 0.97 → 1 | 120 ms standard | `graphicsLayer { scaleX = scaleY = s }` driven by `collectIsPressedAsState()` |
| Hero art on press | scale | 1 → 1.03 (rotation stays −4°) | 200 ms spring | |
| Home first load (“paper unfold”) | opacity, rotationX, translationY | 0, −14°, 8 dp → 1, 0, 0 | 360 ms decelerate, stagger 45 ms/section | `transformOrigin = (0.5, 0)`, `cameraDistance = 8 * density` |
| Tab switch | opacity | 0 → 1 | 200 ms | same as current `fadeIn(tween(220))` |
| Push screen | opacity + translationX | 0, 12 % → 1, 0 | 240 ms standard | current app uses 360 ms; proposal shortens |
| Nav item select | icon scale; well colour | 0.8 → 1.1 → 1; transparent → `primaryContainer` | 300 ms spring; 200 ms | |
| Game disc select | rotation; colour | −6° → 0°; `primary` → `primaryStrong` | 200 ms spring | |
| Favourite toggle | scale | 1 → 1.22 → 1 | 420 ms spring | + existing 10 ms haptic |
| Coin count increase | scale (coin) | 1 → 1.18 → 1 | 420 ms spring | |
| Progress fill | scaleX | 0 → value | 600 ms decelerate | first composition only |
| Dialog enter | opacity, translationY, scale | 0, 12 dp, 0.96 → 1, 0, 1 | 300 ms spring | scrim fade 200 ms |
| Bottom sheet enter | translationY | 100 % → 0 | 300 ms standard | |
| Coach hole move | bounds | previous → next target | 300 ms standard | ring: scale 1→1.12 + fade, 1.6 s loop |
| Toast | opacity, translationY | 0, 12 dp → 1, 0 … → 0 | 2.4 s total (10 % in / 15 % out) | |
| Skeleton shimmer | translationX | −100 % → 100 % | 1.3 s ease-in-out loop | |
| Top bar elevation | background, divider | transparent → `background` + 1 dp `outline` | 200 ms | when scroll > 8 dp |
| Viewer step change | opacity + translationX | 0, ±14 % → 1, 0 | 240 ms standard | direction follows next/previous; swipe ≥ 40 dp |
| Viewer numeral | opacity + translationY | 0, 10 dp → 1, 0 | 200 ms decelerate | |
| Halfway confetti | scale + opacity | 0.6 → 1.15, 0 → 1 → 0 | 1.4 s decelerate | once, at step n/2 |
| Congrats confetti | scale, rotation, opacity | 0.6, −8°, 0 → 1, 0°, 0.35 | 1.4 s decelerate | restrained burst, settles faint |
| Congrats / level polaroid | dialog-in | as Dialog enter | 500 ms spring | +120 ms delay on Level complete |
| Fold flap | rotationX | 0° → 180° about fold line | 520 ms standard | `cameraDistance ≈ 12 × density`; back face visible past 90° |
| Fold reveal | opacity | 0 → 1 | 500 ms, delay 420 ms | covers the seams of the 4 quarters |
| Coin count-up (level complete) | integer | 0 → 10 | 45 ms per coin | |
| Level node pulse | scale + opacity of ring | 1 → 1.12, 0.9 → 0 | 1.8 s loop | current level only |
| Shutter flash | white overlay opacity | 1 → 0 | 120 ms | |
| Switch thumb | position + size | 16 → 24 dp, x 8 → 24 | 200 ms spring | |
| Tabs indicator | scaleX | 0 → 1 | 200 ms standard | |
| Splash mark | dialog-in | scale 0.96 → 1 + rise | 600 ms spring | |

### Review update
| Interaction | Property | From → to | Duration / easing | Notes |
|---|---|---|---|---|
| Press — Primary / Reward buttons | translationY + edge height | 0, 3dp → 2dp, 1dp | 120 ms standard | replaces scale for filled buttons (paper thickness) |
| Level-node pulse | scale + opacity | 1 → 1.14, 0.9 → 0 | 1.8 s × **3** | was infinite (review A3) |
| Coach ring | scale + opacity | 1 → 1.12 | 1.6 s × **3** | then static ring |
| Level 1 hint arrows | translationY | 0 → 6dp → 0 | 1.2 s × **3** | was infinite |
| Congrats paper unfold (B12) | top half rotationX about the middle crease | −178° → 0° (back face hidden) | 820 ms decelerate, delay 280 ms | card drawn twice, clipped to top/bottom halves; crease line fades 1 → 0.25 |
| Explore tiles | rise-in | 0, 10dp → 1, 0 | 240 ms decelerate | only after the user switches catalog (not on first load) |
| Skeleton | fade-in, then shimmer | 0 → 1 | 200 ms after a 300 ms delay | never flashes on fast loads |
| Splash sheets fan out | translation, rotation, scale, opacity | stacked (0, 24dp, 0°, 0.86, 0) → fanned | 760 ms spring, stagger 70 ms | Compose: `Animatable` per sheet, `spring(0.72, 380)` |
| Splash brand sheet | rotationY + opacity | −90° → 0° (keeps −6° tilt) | 700 ms spring, delay 320 ms | `cameraDistance ≈ 10 × density` |
| Splash crane glyph | scale + opacity | 0.6, 0 → 1, 1 | 420 ms spring, delay 820 ms | |
| Splash wordmark | rise-in | 10dp, 0 → 0, 1 | 420 ms decelerate, delay 700 ms | |
| Splash loader | fill width + rider x | 0 → 100 % over the load (~2.3 s) | linear | appears at 900 ms; whole choreography fits inside the load, never delays it |
| Splash desk sheets | scale + opacity | 0.92, 0 → 1, 1 (keeps rotation) | 900 ms decelerate, stagger 60–80 ms | |
| Splash paper bits | translateY, rotation, scale, opacity | +10dp, −30°, 0.6, 0 → rest | 700 ms spring, delays 520–960 ms | entrance only, no loop |
| Bottom sheet rise | translationY | 100 % → 0 | 380 ms `cubic-bezier(0.22, 1, 0.36, 1)` (no overshoot) | scrim fades in 260 ms. Compose: `ModalBottomSheet` / `slideInVertically { it }` |
| Bottom sheet dismiss | translationY | current → 105 % | 220 ms accelerate | every path: scrim tap, close / “Got it” / Apply, system Back, drag; scrim fades out 220 ms |
| Bottom sheet drag | translationY follows pointer (down only) | — | live | release > 96dp or fling > 0.6 dp/ms ⇒ dismiss; otherwise spring back 220 ms. Grab areas: handle zone, sheet header when scrolled to top, detail-sheet artwork. Compose: `anchoredDraggable` |
