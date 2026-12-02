# Onboarding — 4 pages, one per core feature

Status: **prototype proposal, pending approval** (`#/onboarding`; the no-ads build at `/clean/` shows the full funnel).
Nothing in `app/` has changed.

## Why 4 pages
The old 3 pages (`ob_hero_1..3`: warm photos) sold a mood, not the app. The new set shows one core feature per page, in the
order a new user meets them, and each image is a recognisable piece of real UI (cards, step panel, fold board, polaroids).

| # | Feature | Headline (highlight) | Body | Image | Tone |
|---|---|---|---|---|---|
| 1 | Library / Discover | Find your **next fold** | Origami, 3D and Kirigami models, sorted from easy to expert. | `ob_1_library` — fan of model cards (Cute Cat centre, Crown, Kirigami snowflake, Tulip, 3D Goose), favourite heart | blue `#D9E8FC` |
| 2 | Step-by-step Viewer | **One clear step** at a time | Big photo steps, a progress bar and a video when you need it. | `ob_2_steps` — folding journey: numbered step tiles 1→2→3 (square → triangle → kite in blue paper) along a dashed path to the finished **Whale** card, green check, progress pill (3/8) with play | lavender `#E7DDFB` |
| 3 | Mini Fold + coins | Play **Mini Fold** | Fold the corners to reveal the picture and earn coins. | `ob_3_minifold` — a level: 2 of 3 stars, pink diamond paper (`paper_9`) with the top corner folded in, **Mushroom** revealed in the dashed square, curved swipe arrow on the next corner, coin stack + “+10” chip | mint `#D9F0E9` |
| 4 | Creations | Keep **what you make** | Snap your finished model and save it to Creations. | `ob_4_creations` — three polaroids (user photos `cat_user`, `crystal_user`, a model cutout), washi tape, camera + heart discs | pink `#F6D9E7` |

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
35–50 KB each. Ship as `res/drawable-nodpi/ob_feature_1..4.webp` (replacing `ob_hero_1..3`).

They are **composed from the app's own assets** (model cutouts, step photos, paper themes, coin art, user photos) in
`scripts/onboarding-art/scenes.html` and rendered with `npm run render:onboarding` (headless Chrome) — no image-generation
model was available. Rules baked in: art in the top ~60 %, bottom fades to `#F9F6FF`, **no text in the image** (nothing
to translate), washi grain at 18 %, white dashed crease lines, small paper bits (diamond/triangle) for rhythm.

### Prompts for an illustrator / image model (optional regeneration)
Shared style block — append to every prompt:
> Soft pastel paper-craft illustration, Dreamy Paper style: matte paper with faint washi fibre, rounded white cards with
> a small folded dog-ear corner, soft lavender-grey drop shadows (#34285C at 14 %), a few tiny floating paper diamonds and
> triangles, one or two white dashed crease lines crossing the background. Portrait 393:852. Subject in the upper 60 %,
> lower 40 % a plain gradient into #F9F6FF for overlaid text. No words, no letters, no logos, no UI text. Light, airy,
> friendly, not childish.

1. **Library** — “A loose fan of five white rounded paper cards on a pale blue (#D9E8FC) background, each card a pastel
   well (pink, butter yellow, sky blue, mint, lavender) holding a different paper model: a pink-and-white origami cat pair
   in the centre card (largest, front), a black paper crown, a blue kirigami snowflake, a red origami tulip, a rainbow 3D
   origami swan. A small white circle with a red heart overlaps the centre card's corner.”
2. **Steps** — “On a pale lavender (#E7DDFB) background, a folding journey: three small white rounded tiles climb a
   dotted violet path from bottom-left, each with a violet number badge (1, 2, 3) and a piece of bright cyan origami paper
   at that stage — a square, a folded triangle, a kite. The path ends at a large white card (top-right, slightly tilted,
   butter-yellow well) holding a finished blue origami whale with a pink cheek, a round green check badge on its corner.
   Below the card, a white pill with eight short progress segments (three filled violet #6847C7) and a violet play button.”
3. **Mini Fold** — “A game level on a pale mint (#D9F0E9) background: three stars at the top (two gold, one empty);
   below, a square sheet of pink origami paper turned as a diamond, the centre square outlined with a grey dashed line and
   showing a purple-and-white paper mushroom, the top corner already folded down into the square (lighter paper back,
   crisp white crease), a bold curved violet arrow showing the left corner about to fold in. Bottom-right, a stack of
   three faceted gold origami-style coins and a small white pill chip with a gold coin icon.”
4. **Creations** — “Three instant-photo polaroids fanned on a pale pink (#F6D9E7) background, the front one taped at the
   top with a strip of lavender washi tape, showing a photo of an orange origami cat face on handmade paper; the back two
   show a blue kirigami crystal on dark paper and a lavender origami model. A white round button with a violet camera
   outline and a small white round button with a red heart float below.”

## Open decisions
1. Approve the 4-page structure and copy (then translate ×13).
2. `native_ob2`: new placement vs. reuse `native_ob1`.
3. Keep the composed images, or commission illustrated versions from the prompts above (same file names/sizes).
