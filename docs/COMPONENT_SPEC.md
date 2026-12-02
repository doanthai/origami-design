# Component spec

All sizes in dp (1 CSS px in the device frame = 1 dp). Tokens: `src/styles/tokens.css`. CSS: `src/styles/components.css`.
Suggested Compose names in **bold**; existing Android component it replaces in `code`.

| Component | Replaces | Anatomy & key values | States |
|---|---|---|---|
| **DreamyPressable** (modifier) | `paperShadow` + ripple | scale 0.97 on press, 120 ms standard easing | pressed |
| **PrimaryButton** | `PrimaryButton` | pill, h 56 (md 48, sm 40 visual / 48 touch), padding 24, icon 20 + gap 8, Button type 16/22 700. Fill `primaryStrong` + white (default) or `primary` + `onPrimary` | pressed `#5A3BB5` / `primaryPressed`, disabled `disabledContainer`/`disabledContent` |
| **SecondaryButton** | `SecondaryButton` | white pill, 1.5 dp `outlineStrong` stroke, `primaryStrong` label | — |
| **TonalButton** | `TonalButton` | `primaryContainer` fill, `primaryStrong` label; *surface* variant = white + shadow-1 (on pastel cards) | — |
| **TextButton / LinkAction** | `LinkButton`, `PaperTextButton` | label + chevron 18, `primaryStrong`, min 48 touch | — |
| **IconButtonDisc** | `IconButtonPaper` | 44 white disc in 48 target, shadow-1, icon 22; optional 10 dp lavender dot with 2 dp white ring | — |
| **CoinPill** | `CoinPill` | white pill h 44, coin 24, count Card 16/700 tabular, “+” = 36 `primaryContainer` disc (only when rewarded is offered) | count bump 1→1.18→1, 420 ms spring |
| **HomeTopBar** | `HomeTopBar` | h 64, pad 20/16; mark 32 r11 `primary` rotated −6°, crane glyph `onPrimary`; wordmark Fredoka 600 20 (not font-scaled); compact: hide mark, 18 sp | elevated on scroll: `background` + 1 dp `outline` bottom line |
| **SectionHeader** | `SectionHeader` | Section 20/26 Fredoka 500 + LinkAction | — |
| **HeroCard** | `HeroCard` | r28, `hero` fill, pad 20, min-h 184; grid 58/42; state badge (white pill, Meta 700 `primaryStrong`, icon 12); Featured 24/30; meta Supporting `textSecondary` + DifficultyBadge; progress 8 dp; art ≤152 dp rotated −4° on a white 60 % blob; link under art. Compact (<380 dp or fontScale>1.1): CTA + link row spans full width and wraps | press: art scale 1.03 |
| **PastelTile** (Catalog / Category) | `CatalogTile`, `PaperChip` row | r24, pastel fill, pad 12 (catalog) / 16 (category), art 76 / 84 on white 55 % blob, title Card 16/700, count Meta `textSecondary`. Catalog row 3-col h148; category grid 2-col h152, gap 12 | pressed |
| **Chip** | `PaperChip` | h 40 (48 touch), pill, white + 1 dp `outline`; selected = `primaryContainer` + `primaryStrong` + check icon | selected |
| **ModelCard** | `ModelRailCard` | w156, r24 white, shadow-1, pad 8/8/12; art well r16, aspect 1:0.86, stable category pastel; name Card; meta row (wraps) DifficultyBadge + steps; clips line `primaryStrong` video 16; favourite 32 disc / 48 target top-right; LockBadge top-left | fav pop 1→1.22→1 |
| **DifficultyBadge** | `DifficultyBadge` | h24 pill, pips (3×9, 1/2/3 on) + label Meta. Easy `success`/`successContainer`, Medium `warning`/`warningContainer`, Hard `error`/`errorContainer`; on pastel surfaces Easy uses white fill | — |
| **LockBadge** | `ModelLockBadge` | h26 white pill, shadow-1, lock 13 + coin 14 + price Meta tabular | — |
| **FoldProgress** | `FoldProgress` | h8 pill; track white 75 % (on pastel) / `primaryContainer` (on white); fill `primaryStrong` | fill grows scaleX 0→1, 600 ms decelerate |
| **MiniFoldCard** | `MiniFoldBanner` | r24 `pastelMint`, pad 12/16, art 112×124 r16 (cover, `banner_minifold`), eyebrow Badge `success`, Level Section 20, progress, reward line, tonal-surface Play sm | — |
| **RowCard** | `PaperCard` rows (Daily bonus, Store) | r24 white shadow-1 pad 12; art 52 r16 pastel well; title Card, sub Supporting; trailing sm button | claimable → Claim (primary) / claimed → “Back in Xh Ym” (tonal) |
| **DreamyBottomNav** | `BottomNavPaperStrip` | floating white bar, margin 12/10, h72, r28, shadow-3; solid `background` band under its lower half; item = 52×32 pill icon well + Nav label 12/16; active: `primaryContainer` well, `primaryStrong` icon/label, stroke 2.2; Game = 52 lavender rounded-square (r18, −6°) raised 26 dp with 5 dp white ring, active → `primaryStrong` + white glyph, 0° | icon pop on select |
| **NativeAdSmall** | `NativeAdFrame(Small)` | ≥72 h, r16 white + 1 dp `outline`, icon 48 r12, “Ad” badge (`warningContainer`/`warning`), headline Card, CTA 40 pill tonal, AdChoices top-right | no-fill ⇒ 0 dp |
| **BottomAdSlot** | `BottomAdsHost` | under the nav, shrinks viewport; native small (64 h) with 20 dp collapse tab (right); collapsed → banner 50 h; re-open after 15 s | native / banner / off |
| **Dialog** | `PaperDialog` | r28 white, pad 24, max-w 340, art well 112 r24 pastel, title Screen 24/30, body `textSecondary`, actions stack gap 8; scrim `#34323D` 40 % | enter: fade + 12 dp rise + 0.96→1 spring 300 ms |
| **BottomSheet** | `ModelDetailSheet` container | top r28, handle 40×4, pad 20 | slide up 300 ms |
| **CoachOverlay** | `CoachOverlay` | scrim 62 % `#24212C`, hole r24 / circle / pill with 2 dp `primary` pulse ring, white card r24 pad 20 | ring pulse 1.6 s |
| **RewardCalendar** | `RewardCalendarDialog` | 3-col grid r16 cells; today `primaryContainer` + 2 dp `primaryStrong`; done `successContainer` + check; day 7 spans 3, `pastelYellow` | claim → rewarded → result → 2× offer |
| **StateView** | offline/empty states | 168 lavender circle art, Screen title, body `textSecondary` ≤280, primary Retry | — |
| **Skeleton** | — | `skeleton #EFE9FB` blocks with matching radii, shimmer 1.3 s | — |
| **Toast** | `MainActions.toast` | dark pill (`textPrimary`), white Supporting text, above nav | in/out 2.4 s |

## Added in Phase 4
| Component | Replaces | Anatomy & key values | States |
|---|---|---|---|
| **AppTopBar** | `AppTopBar` | h64; back = 44 white disc; title Fredoka 600 20 (or centred Card 16/700 + Meta subtitle for the Viewer); trailing icon discs; transparent variant on art | elevated on scroll |
| **TabTitleBar** | tab headers | Screen 24 title + CoinPill | elevated |
| **Tabs** | `CatalogTabs`, Creations tabs | label (Card 16 or Section 20) + count Meta; 4 dp `primaryStrong` pill indicator under the selected tab | indicator scaleX 0→1, 200 ms |
| **SearchField** | search `TextField` | h52, r16, white + 1 dp `outline`, leading search 20, clear 40 disc | focus: 2 dp `primaryStrong` ring |
| **Switch** | `PaperSwitch` | 52×32 track; off = `disabledContainer` + 2 dp `outlineStrong`, 16 thumb; on = `primaryStrong` track, 24 white thumb with check | spring thumb |
| **Group / Row** | Profile rows | Group title Badge `textSecondary`; card r24 white shadow-1; Row min-h 64, 40 icon well r14 `primaryContainer`, title Card, sub Supporting, value Supporting, chevron | danger row = `error` + `errorContainer` icon |
| **Segmented** | Appearance text size, AM/PM | pill track `primaryContainer`, items min-h 44, selected = white + shadow-1 | — |
| **Polaroid** | `PolaroidFrame` | white r18, pad 10, photo r12 square, caption Card + date Meta; slight ±1.5–4° tilt | press |
| **MetaPill** | `MetaPill` | h28 pill white + 1 dp outline, Meta | strong / muted |
| **SegmentedProgress** | `FoldProgress(segments)` | ≤24 steps: segments h8 gap 3 `primaryContainer` → `primaryStrong`; >24: continuous bar | — |
| **StepFrame** | `StepFrame` | white r24 shadow-1, inset 12, image `contain`, max-h 1.15× width; swipe ←/→ | step change: 240 ms fade + 14 % slide |
| **WatchChip** | `WatchChip` | white pill h44 overlapping the frame bottom by 22 dp, 32 `primaryStrong` play disc + “Watch this step · 0:13” | — |
| **StepRail** | `StepRail` | 52 r14 thumbs; done `primaryContainer`; current 2.5 dp `primaryStrong` ring + number badge; grid button opens Select-step sheet (3-col) | auto-centres current |
| **RoundNavButton** | `RoundNavButton` | 56 white circle, 1.5 dp `outlineStrong`; disabled = `outline` + `disabledContent` | — |
| **FoldBoard** | `FoldPaper` | diamond = centre square (½) + 4 flaps; flap rotationX 0→180° about its fold line (520 ms); back face = ¼ hidden image; reveal fade 500 ms after 420 ms; dashed target square | hint arrows bob 1.2 s |
| **FoldPad** | fold pad | white r24 card; caption + 4 corner dots; 4 RoundNavButtons (selected = `primaryContainer`) | — |
| **LevelNode** | `LevelNode` | done 60 r22 white + picture + mint check; current 80 r28 `primary` + crane + pulse ring; locked 52 r18 `disabledContainer` + lock; number chip | — |
| **ThemeTile** | `ThemeTile` | r16 aspect 0.8 paper texture; badge pill: In use (`primaryStrong`, check) / Owned / coin price; selected 3 dp ring | — |
| **WalletCard** | store header | r28 `pastelYellow`, Badge `warning`, Fredoka 40 count + coin 34, coin-stack art | — |
| **LangRow** | language rows | min-h 64 r16 white + outline, 36 round flag, radio 22; selected `primaryContainer` + 2 dp `primaryStrong` | — |
| **Radio** | sort / reasons | 22 ring 2 dp `outlineStrong`; on = `primaryStrong` dot with white gap | — |
| **FullNativePage** | `funnel_native_onboarding_full` | full-bleed white page, media r24, info row, tonal CTA, “Ad” badge + 3-2-1 countdown then close | — |
| **Snackbar (Undo)** | Creations remove | dark pill + `hero`-coloured action | 4 s |
| **OnboardingPage** | `item_ob_content.xml` | 4 feature pages (docs/ONBOARDING.md): page tone + static `ob_feature_*` image centred above the text (78–108 % width); text block with a 56 dp fade transparent → `background`; headline Display 28 with `primaryStrong` highlight; body `textPrimary`; 4-segment progress + Next; no Skip; pages in a swipeable pager (both directions) | inline native per page (ads build) |
| **FunnelNextButton** | Language / Onboarding “Next” | compact: md h48 pad 16 r14 (Onboarding), sm h40 pad 12 r12 (Language) — rounded rectangle, not a pill | disabled until a language is picked |

## Review update (A1–A5, B1–B3)
| Component / token | Change |
|---|---|
| **CoinPill “+”** | 36 visual disc, **48×48 touch** (hit-slop); colours → reward container `#FFE9BC` / `#79520B` |
| **Badge type** | 11 → **12/16**, tracking 0.06em (min 12sp) |
| **Z-order scale** | raised 1 · sticky 10 · nav 20 · adSlot 25 · systemBars 26 · scrim 30 · dialog 31 · toast 35 · coach 40 · fullscreenAd 50 |
| **SearchField** | input fills the 52dp field; `contentDescription` = placeholder |
| **PaperEar** (new) | top-right corner cut diagonally (24dp hero/wallet, 18dp tiles/Mini Fold), flap = white 90 %→60 % triangle + 1.5dp soft shadow; only on shadow-less surfaces |
| **PaperGrain** (new) | `bg_washi_fiber` (existing app asset) tiled 320dp, grayscale, multiply, 16 % — hero, tiles, Mini Fold, wallet, profile header, congrats hero, splash |
| **Crease** (new) | 1.5dp white 80 % dashed 5/5 diagonal fold line on hero, congrats hero, splash |
| **PrimaryButton** | solid **3dp bottom edge** `#4E32A3` (lavender variant `#7259C9`); press = translateY 2dp + edge 1dp (no scale) |
| **RewardButton** (new) | `#FFE9BC` fill, `#79520B` label (5.83:1), edge `#ECD197`; used for Claim, Watch → +coins, 2× bonus, calendar claim |
| **Game disc (nav)** | inner 3dp bottom edge (tactile) |
| **LevelNode** | paper squares turned 45° (done 50, current 64, locked 40); current pulses 3× then stops |
| **Mini Fold progress** | fill = `success` (green); folding progress stays lavender |
| **Reward calendar “today”** | reward container + 2dp `#79520B` ring |
| **DreamyBottomNav — docked** (B5) | when the bottom ad slot shows on a tab: full width, h64, top corners 24, flush on the slot, hairline instead of floating shadow; floating (72 + 10 lift) when there is no slot |
| **BottomAdSlot collapse** (B5) | 20dp control inside the ad card, left of AdChoices (48 touch); card CTA shortened to 30 and bottom-aligned so touch areas never overlap |
| **ModelCard media** (B6) | art 88 % bottom-anchored on a soft contact shadow; ghost heart (no disc) is the only top control; price = reward chip (lock · 200 · coin) on the art well's bottom edge with 2dp white ring; body top padding 14 |
| **Viewer** (B7) | top bar = model name only; numeral 52; canvas fills the freed space; clip chip 36 (48 touch) in the canvas bottom-right with a 52dp reserved band so the diagram is never covered; rail thumbs 48: done = check badge, current = ring + number, upcoming = 60 % opacity |
| **HeroCard paper layer** (B4) | surface (fill, ear, grain, crease) on a background layer; art ≤168dp anchored top, breaks ~20dp above the card (128dp compact) |
| **CatalogSwitch** (B4) | 3 equal paper tabs (36dp art well, label Card 14, count Meta); selected = catalog pastel + 2dp `primaryStrong` ring; drives the 2×2 grid |
| **Explore grid** (B4) | first 4 categories of the selected catalog (single-category catalog ⇒ its first 4 models); chips for Hot + remaining; tiles min-height (grow with large text) |
| **Rail sizes** (B4) | primary rail cards 180dp, secondary rail 140dp |
| **PlayEarnCard** (B4) | one folded sheet: mint half (Mini Fold art, level, green progress, Play) · dashed crease · butter half (coin art, “Day N”, Claim reward / countdown) |
| **Discover sticky header** (B8) | title bar + (tabs, chips) pinned at 64dp; search field scrolls away and becomes a 48dp search icon in the title bar (tap = scroll top + focus) |
| **Discover ad cell** (B8) | same frame as a model card: art well 1:0.92 + title + “Ad · Advertiser · Install” row |
| **PaperHills** (B9) | three SVG layers (lavender 55 % · blue 60 % · mint 75 %, white 1.5dp edge), parallax 0.14 / 0.07 / 0 of scroll |
| **Trail strip** (B9) | 16dp `outline` edge + 12dp white strip + 1.5dp dashed crease; cleared part `#BFE5D8` |
| **ChapterSign** (B9) | every 10 levels, opposite the trail: white flag (Badge “Chapter N” + range), 3dp `primaryContainer` bottom edge, ±3° tilt, 22dp stick |
| **LavenderTint** (B10) | legacy warm art (onboarding, welcome, avatar, empty/offline, uninstall): saturation 0.8 + `#D9CCF7` multiply 45 % — interim until new illustrations |
| **Type** (B11) | Section title Fredoka **600** (DESIGN.md §3 says 500 — deviation for hierarchy); numerals (coins, levels, counts, chapter ranges, calendar values) Fredoka 600 tabular |
| **Greeting** (B11) | NEW copy by local time: 05–12 “Good morning!”, 12–18 “Good afternoon!”, 18–22 “Good evening!”, otherwise “Night-owl folding?”; subtitle “Let’s fold some fun — a little paper, a lot of magic.” (`#/home?hour=19` to preview) |
| **CoinPill store target** | ≥ 52dp wide, 48dp touch regardless of digit width |
| **Splash (redesign)** | canvas `background` + washi grain + 2 faint creases; 300dp `hero` halo; **paper stack** = four 156dp sheets r18 in the category pastels (mint −24°/−46,+22 · yellow +18°/+48,+26 · pink −10°/−22,−14 · blue +28°/+30,−18) with the lavender **brand sheet** on top (−6°, folded corner, 4dp inner edge, crane 78 `onPrimary`); wordmark Fredoka 600 36 + tagline; loader = 168×10 white paper strip with `primaryStrong` fill and an 18dp crane riding the fill edge; logo+text centred as one group, loader 64dp from bottom (120dp above the splash native ad) |
| **Splash background (crafting desk)** | cutting-mat grid 28dp @ `outlineStrong` 9 % with a radial mask clearing the centre; four large pastel sheets r22 peeking from the edges (lavender 250dp +24° top-right · yellow 170dp −30° left · pink 270dp −14° bottom-left · mint 220dp +16° bottom-right) with grain + soft lift shadow; seven small folded bits (diamond / triangle / dog-eared square, 10–22dp, palette colours); white radial spotlight + contact shadow under the stack (replaces the flat lavender disc and the dashed creases) |
| **ModelMetaRow** | single line, never wraps or truncates: difficulty · steps · clip icon; items that don't fit are dropped (icon first) — same rule as the app's `ModelMetaRow` Layout |
| **Horizontal lists** | rails, chip rows, tabs, step rail: native swipe on touch; mouse drag + Shift-wheel in the desktop preview; a drag never triggers the item's click |
| **Overlays** | every Dialog / BottomSheet / busy overlay is portalled to the app root (never inside a screen's scroll container); sheets anchored to the bottom (`margin-top: auto`, max-height 92 %), ending above the system navigation bar |
| **BottomSheet handle** | 44×5 pill `outlineStrong` 35 %, in a 26dp grab zone; no visible scrollbar inside sheets (Android shows only a transient edge indicator) |
