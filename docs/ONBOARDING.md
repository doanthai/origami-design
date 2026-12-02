# Onboarding — 4 pages, one per core feature

Status: **prototype proposal, pending approval** (`#/onboarding`; the no-ads build at `/clean/` shows the full funnel).
Nothing in `app/` has changed.

## Why 4 pages
The old 3 pages (`ob_hero_1..3`: warm photos) sold a mood, not the app. The new set shows one core feature per page, in the
order a new user meets them, and each image is a recognisable piece of real UI (cards, step panel, fold board, polaroids).

| # | Feature | Headline (highlight) | Body | Image | Tone |
|---|---|---|---|---|---|
| 1 | Library / Discover | Find your **next fold** | Origami, 3D and Kirigami models, sorted from easy to expert. | `ob_1_library` — a **paper shelf**: red and purple kirigami taped to the wall; Tulip, Elephant, Sea Lion on the top shelf; Whale, **3D Swan** (the pick, heart), Truck on the bottom shelf | blue `#D9E8FC` |
| 2 | Step-by-step Viewer | **One clear step** at a time | Big photo steps, a progress bar and a video when you need it. | `ob_2_steps` — the **pink sheet** mid-fold: corner folded over a glowing crease, fold arrow; one step card (same paper, before → after, badge 1); goal badge with the hero | lavender `#E7DDFB` |
| 3 | Mini Fold + coins | Play **Mini Fold** | Fold the corners to reveal the picture and earn coins. | `ob_3_minifold` — the **win moment**: pink diamond, flap just folded, **Koi** revealed; two pictures collected earlier (**Bunny**, **Star**) with green checks; 3 gold stars, coins, “+10” chip | mint `#D9F0E9` |
| 4 | Creations | Keep **what you make** | Snap your finished model and save it to Creations. | `ob_4_creations` — the **finished hero** standing in front of its own taped polaroid; a real user photo (`cat_user`) behind; heart | pink `#F6D9E7` |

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

They are **composed from the app's own assets** around one story — a pink sheet (`paper_9`) that becomes the Cute Cat pair on pages 2 → 4; pages 1 and 3 show other models so that no model repeats outside that story (1: two kirigami, Tulip, Elephant, Sea Lion, Whale, 3D Swan, Truck · 3: Koi, Bunny, Star) (model cutouts, paper themes, coin art, user photos) in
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

1. **Library** — “A cosy wall of pale blue (#D9E8FC) with two floating white folded-paper shelves: a red and a purple
   paper-cut kirigami rosette taped to the wall above; on the top shelf a red origami tulip, a grey origami elephant face
   and a teal origami sea lion; on the bottom shelf a blue origami whale, a rainbow 3D origami swan (centre, with a small
   white heart badge) and an orange origami truck.”
2. **Steps** — “Close-up of a square sheet of pink origami paper on a pale lavender (#E7DDFB) background, one corner
   being folded over along a softly glowing crease, a hand's fingertips holding the flap; a small white card above shows
   the same pink sheet before and after the fold.”
3. **Mini Fold** — “Celebration moment of a paper puzzle game on a pale mint (#D9F0E9) background: a pink origami sheet
   turned as a diamond whose top flap has just folded down, revealing two red-and-white origami koi in the centre; two
   small white cards behind it show pictures already won (white origami bunnies, a purple origami star) with green check
   badges; three gold stars arc above and gold coins burst outward over a soft white sunburst.”
4. **Creations** — “The finished pink-white-black origami cats standing on a table in front of an instant photo of
   themselves taped to a pale pink (#F6D9E7) wall; a second photo of an orange origami cat face behind; warm, soft light.”

The shared style block above still applies. A hand on page 2 is the one thing the composed version lacks — worth
adding if the images are regenerated.

## Open decisions
1. Approve the 4-page structure and copy (then translate ×13).
2. `native_ob2`: new placement vs. reuse `native_ob1`.
3. Keep the composed images, or commission illustrated versions from the prompts above (same file names/sizes).
