# Component spec (Home phase)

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
