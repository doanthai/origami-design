# Onboarding — 4 pages, one per core feature

Status: **prototype proposal, pending approval** (`#/onboarding`; the no-ads build at `/clean/` shows the full funnel).
Nothing in `app/` has changed.

## Why 4 pages
The old 3 pages (`ob_hero_1..3`: warm photos) sold a mood, not the app. The new set shows one core feature per page, in the
order a new user meets them. All four images are one illustrated set: the same paper-craft characters (fox, bunny, kitten,
penguin, bird) on the same lavender sky, each acting out one feature.

| # | Feature | Headline (highlight) | Body | Image | Tone |
|---|---|---|---|---|---|
| 1 | Library / Discover | Find your **next fold** | Origami, 3D and Kirigami models, sorted from easy to expert. | `ob_1_library` — “Pastel Origami Fox Celebration”: a 3D-origami fox with a kitten, bunny and penguin on a pink paper island; paper tree, clouds, crane | `#D2D0FC` |
| 2 | Step-by-step Viewer | **One clear step** at a time | Big photo steps, a progress bar and a video when you need it. | `ob_2_steps` — “Origami Friends Folding Together”: the fox folds a pink sheet along a dashed crease, step-1 card (square → corner folded), bunny cheering, bird | `#CDC2FC` |
| 3 | Mini Fold + coins | Play **Mini Fold** | Fold the corners to reveal the picture and earn coins. | `ob_3_minifold` — “Cheerful Origami Panda Reward Scene”: panda pops out of the folded diamond (koi revealed), 3 stars, coins, two collected cards with checks, bunny, penguin, “+10” | `#CFC1FC` |
| 4 | Creations | Keep **what you make** | Snap your finished model and save it to Creations. | `ob_4_creations` — “Pastel Origami Santa Scrapbook Scene”: open album of finished folds (cat, fox, penguin, swan), a 3D-origami Santa beside it, kitten peeking over, bird | `#CFC5FD` |

Strings: `S.ob[0..3]` + `S.a_skip`, `S.next`, `S.onboarding_start`. New/changed copy needs translation ×13
(`values-*/strings.xml`): `ob_title_1..4`, `ob_highlight_1..4`, `ob_body_1..4` (page 1 text is new; 2–4 reworded).

## Layout (unchanged pattern, simpler art)
- Full-bleed page in the image's tone. The image is static — **no animation or interaction** beyond the page push.
- Text block overlays the lower part: short 56 dp fade transparent → `background`, headline Display 28 with
  `primaryStrong` highlight, body `textPrimary`.
- Bottom row: 4-segment progress (20×6 dp, gap 6, filled up to the current page) + compact Next (md h48, pad 16, r14).
  Last page: “Get started”, no arrow.
- **No Skip** — the only exit is “Get started” on page 4.
- Art is centred in the band between the top inset (status bar + 48 dp) and the text (measured), width 78–108 % of the screen, so the inline
  ad / short screens / large fonts shrink it instead of colliding. Compose: `Box(Modifier.weight(1f))` with
  `Image(ContentScale.Fit)` centred, page tone behind.
- **Swipeable pager (ViewPager2)**, both directions: the pages follow the finger (the neighbour peeks in), release
  past 25 % of the width or a flick > 0.4 px/ms (≈ 400 dp/s, measured over the last 100 ms) snaps to it, otherwise it
  springs back (320 ms, `cubic-bezier(.2,.8,.2,1)`). First/last page and a full native still counting down
  rubber-band (× 0.3); swiping past page 4 does nothing. Vertical drags are ignored (axis locks after 8 dp).
  Compose: `HorizontalPager(userScrollEnabled = !fullNativeCountingDown)`. System Back = previous page.

## Ads (full build)
`content 1 (native_ob1)` → `FULL native_full_ob_1` → `content 2 (native_ob2)` → `content 3 (native_ob3)` →
`FULL native_full_ob_2` → `content 4 (native_ob4)` → Get started → `inter_onboarding` → Home.
- **`native_ob2` is a new placement** (the app has `native_ob1/3/4` only). Needs: Ads Plan entry, ad unit, Remote Config
  key. Alternative if no new unit is wanted: reuse `native_ob1` via its reload (`native_ob_reload`).
- Full native pages can be swiped into from either side; they can be left (swipe or ✕) only after the 3-2-1 countdown.

## Images
`public/assets/onboarding/ob_{1_library,2_steps,3_minifold,4_creations}.webp` — 786 × 1704 (393 × 852 dp @2x),
40–80 KB each. Ship as `res/drawable-nodpi/ob_feature_1..4.webp` (replacing `ob_hero_1..3`).

**Source:** four supplied 3D paper-craft illustrations, 1086 × 1448 (3:4), kept as WebP in
`scripts/onboarding-art/source/`:

| Page | Source file | Kept as |
|---|---|---|
| 1 | Pastel Origami Fox Celebration.png | `fox_celebration.webp` (replaces `fox_friends_diorama.webp`, kept for history) |
| 2 | Origami Friends Folding Together.png | `friends_folding_together.webp` |
| 3 | Cheerful Origami Panda Reward Scene.png | `panda_reward_scene.webp` (replaces `fox_achievement_celebration.webp`, kept for history) |
| 4 | Pastel Origami Santa Scrapbook Scene.png | `santa_scrapbook_scene.webp` (replaces `memory_album_diorama.webp`, kept for history) |

`scripts/onboarding-art/scenes.html` only places them: full width from y = 16 on the page's sky colour (sampled from the
illustration's top edge = `OB_TONE` in `OnboardingScreen`), top / side / bottom edges faded into that colour so the app
can move or shrink the art without a seam, bottom of the canvas fading to `#F9F6FF` for the text. Re-render with
`npm run render:onboarding`. To swap a picture, replace its file in `source/` (same 3:4 framing, subject in the upper
~75 %) and update its tone.

Notes
- Page 3's illustration contains “+10” (numerals only — no translation needed); the others have no text.
- Android ships the same renders: `ob_N_*.webp` → `app/src/main/res/drawable-nodpi/ob_feature_N.webp` (byte-identical), page
  tones in `OnboardingActivity` (`0xFFD2D0FC`, `0xFFCDC2FC`, `0xFFCFC1FC`, `0xFFCFC5FD`). The fox celebration's sky (`#D3CBFC`),
  the panda's (`#D5C1FD`) and the Santa scene's (`#D0C4FD`) are within the edge fade of their page tones, so pages 1, 3 and
  4 keep theirs.
- **Before shipping:** confirm where the illustrations come from and that the app may use them (licence / AI terms).
- Earlier composed versions (from model cutouts and paper themes) are in git history: paper shelf `3118cc0`,
  pink-sheet steps / Mini Fold koi `b049175`, polaroids `b049175`.

## Open decisions
1. Approve the 4-page structure and copy (then translate ×13).
2. `native_ob2`: new placement vs. reuse `native_ob1`.
3. Keep the composed images, or commission illustrated versions from the prompts above (same file names/sizes).
