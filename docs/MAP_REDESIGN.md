# Mini Fold map — “Paper Trail” redesign (2026-12-02)

Scope: `GameMapScreen` only (header card, Level play, sheets unchanged). No new mechanics, rewards or strings.

## Audit of the previous map
| # | Problem | Why it hurts |
|---|---|---|
| 1 | Trail was a straight-segment polyline stretched with `preserveAspectRatio="none"` | Hard kinks, looked like a road diagram; curves distorted by width |
| 2 | Locked nodes: 40dp grey diamonds, 18dp lock, no number | ~1.2:1 against the canvas — read as broken/disabled; tap target < 48dp |
| 3 | Number in a detached pill under every node | Two objects per level, 12sp, visual noise; diamond rotation kept the number out of the node |
| 4 | Current level only differed by colour/size | Weak “you are here”; ring animation ran 3× then stopped |
| 5 | Random pastel blobs cropped at the edges | No meaning, competed with the trail, no sense of progress structure |
| 6 | Play CTA floated over nodes with no separation | Covered levels 18–19; toast appeared on top of the CTA |
| 7 | Chapter signs small and off to the side | Chapters (10 levels) were barely perceivable |

## New design
- **Chapter = one paper-cut scene** (generated asset, `scripts/gen_map_backdrops.py` → `public/assets/ui/map_chapter_<tone>.webp`,
  393×1190 dp @3x, ~25–35 KB each): lavender meadow (origami tulips), mint forest (two-tone pines), blue lake (paper
  boats), pink blossom (sakura + petals), yellow dunes (paper sun + cranes). Layered hills with a soft contact shadow, faint
  washi grain, torn top edge overlapping the previous chapter by 14 dp; props stay on the edges so the trail reads first.
  Shown at `background-size: 100% 100%`. Android: `drawable-nodpi/map_chapter_<tone>.webp`, `ContentScale.FillBounds`.
- **Chapter ribbon** at the start of each sheet: white face (radius 16, inner bottom edge in the sheet's ear colour),
  notched tails in the chapter tone. Content: `CHAPTER n` badge, `Levels a–b` (Fredoka 17/22), count chip `cleared/10`
  (turns success-container + check when complete).
- **Trail**: smooth Catmull-Rom curve in real dp. Layers: soft shadow (22dp, plum 7 %, +3dp y) → white ribbon 18dp →
  cleared part `trailDone #9ED8C3` → running stitch 2dp dashed 7/7 (`trailStitch #D9D0E8`, white on the cleared part).
- **Nodes** (72dp touch box): round paper discs with a tactile bottom edge (B2), press = sink 3dp.
  - Done: 60dp white disc, 3dp mint inner ring, revealed picture inside, number tag (success-container / success),
    22dp check badge.
  - Current: 80dp primary disc, 5dp white inner ring, crane, primaryStrong number tag, looping double halo (2.2s, off under
    reduced motion).
  - Locked: 52dp off-white disc, dashed inner fold line, number inside in textSecondary (≥ 4.5:1), 20dp lock badge.
- **CTA**: docked above the nav on a fade (transparent → background), tactile edge; toast is lifted above it on this screen.

## Layout constants
`MAP_BANNER 96dp` · `MAP_GAP 108dp` · amplitude `min(width × 0.26, 104dp)` · `x = centre + sin((level−1) × 0.78) × amp`.
Compose: scene `Image`s + one `Canvas` for the trail (`Path.cubicTo`, `Stroke(cap = Round, pathEffect = dashPathEffect)`), nodes as
`Box(Modifier.offset)` inside a `LazyColumn`-free scrollable `Box` of fixed height.

---

# Level play — migrated with the ui-ux-pro-max audit (2026-12-02)

Skill inputs: product = *Casual Puzzle Game* (cheerful pastels, progression, reward gold, micro-interactions — adapted to
Dreamy Paper's flat tactile paper, no gradients/clay); UX rules *Dragging Movements* (WCAG 2.2 single-pointer
alternative), *Progress Indicators* (“step 2 of 4”), *Reduced Motion* + *Excessive Motion* (1–2 animated elements),
*Success Feedback*, *Tap Delay* (`touch-action`); Compose: `Modifier.semantics` / `contentDescription`.

| Before | Problem (rule) | After |
|---|---|---|
| “Level 16” in top bar + header eyebrow + “16/250” + 250-level bar | Redundant, wrong progress for this screen (Progress Indicators) | **Goal strip**: “Fold all 4 corners to reveal the picture” + 4 step bars (`#D6CDE3` off / success on) + `n/4`; Theme & Collect kept |
| Corners carried no affordance; arrow only on level 1 | Users don't know what is interactive | **Corner handles**: 30dp white chevron disc on every unfolded tip; bobs ×4 only on level 1, none under reduced motion |
| 4 round arrow buttons, ← folds the **right** corner | Mapping inverted vs. the glyph; swipe-only mental model | **Corner buttons** with a mini-diamond glyph showing *which* corner folds; folded = mint + tucked flap + `aria-pressed` (not colour alone) |
| Corner dots 18×6 in `primaryContainer` on white (≈1.2:1) | Non-text contrast < 3:1 | Removed; progress lives in the goal strip |
| Undo only by re-folding the last corner | Hidden behaviour | **Undo** icon button (48dp) = unfold last corner; disabled at 0 |
| Board ≤ 320dp, lots of empty space | Weak focus | Board up to 360dp / 50vh on a soft lavender mat |

New strings: `game_goal`, `game_unfold_last`, `game_fold_corner(corner)` (Android: add to `strings.xml`, translate).
Compose: corner buttons = `IconToggleButton` + `Modifier.semantics { stateDescription }`; goal steps =
`Modifier.semantics { progressBarRangeInfo = ProgressBarRangeInfo(n, 0f..4f) }`.
