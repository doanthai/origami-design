# Asset mapping

All prototype assets are **copies**; nothing under `app/` was modified. Re-generate with `npm run sync-assets`
(the table below is rewritten automatically between the AUTO markers).

Sources
- `app/src/main/res/drawable-nodpi/*.webp` — UI bitmaps bundled in the APK.
- `app/src/main/assets/manifest_seed.json` — model list, names, categories, step counts, clip timings → `src/data/models.json`.
- `blueprint/design_previews/assets/{thumbs,steps,paper}` — the design team's offline mirror of CDN images
  (the live CDN `storage.bunnycdn.com/bblprivate` needs an AccessKey). Only 37 of 145 model thumbnails are mirrored.
- `blueprint/design_previews/assets/ic_crane_glyph.svg` — vector twin of `res/drawable/ic_crane_glyph.xml`.

Not copied / rendered differently
| Android asset | Why | Prototype |
|---|---|---|
| `tile_origami/kirigami/3d.webp` (photo tiles) | warm photographic backgrounds clash with flat pastel cards | copied for reference; cards use model cutouts `origami_74`, `kirigami_1`, `origami-3d_1` (pending approval) |
| `hero_home_backdrop*.webp`, `bg_washi_fiber`, `frame_paper_edge*` | Fraunces/washi “warm paper” identity replaced by Dreamy Paper | not used |
| Vector drawables (`res/drawable/*.xml`) | Android-only format | icons re-drawn from the same Lucide paths in `src/components/Icon.tsx` |
| Lottie `assets/loading_0*.json` | splash/loading, Phase 4 | not used yet |
| Step videos / clips | CDN only | not available offline |
| Fonts Fredoka, Nunito Sans | not in the app yet | npm `@fontsource/*` (OFL), bundled locally — no runtime download |

<!-- AUTO:START -->
| Prototype path | Android / source path | Usage |
|---|---|---|
| `public/assets/ui/coin_stack.webp` | `app/src/main/res/drawable-nodpi/coin_stack.webp` | Daily bonus row art |
| `public/assets/ui/gift_paper.webp` | `app/src/main/res/drawable-nodpi/gift_paper.webp` | Reward calendar / gift |
| `public/assets/ui/gift_gold.webp` | `app/src/main/res/drawable-nodpi/gift_gold.webp` | Reward calendar day 7 |
| `public/assets/ui/rate_gift.webp` | `app/src/main/res/drawable-nodpi/rate_gift.webp` | Rate-reward dialog art |
| `public/assets/ui/banner_minifold.webp` | `app/src/main/res/drawable-nodpi/banner_minifold.webp` | Mini Fold banner art (Home) |
| `public/assets/ui/tile_origami.webp` | `app/src/main/res/drawable-nodpi/tile_origami.webp` | Catalog tile — Origami |
| `public/assets/ui/tile_kirigami.webp` | `app/src/main/res/drawable-nodpi/tile_kirigami.webp` | Catalog tile — Kirigami |
| `public/assets/ui/tile_3d.webp` | `app/src/main/res/drawable-nodpi/tile_3d.webp` | Catalog tile — 3D Origami |
| `public/assets/ui/empty_creations.webp` | `app/src/main/res/drawable-nodpi/empty_creations.webp` | Empty state — Creations |
| `public/assets/ui/empty_favourites.webp` | `app/src/main/res/drawable-nodpi/empty_favourites.webp` | Empty state — Favourites |
| `public/assets/ui/empty_search.webp` | `app/src/main/res/drawable-nodpi/empty_search.webp` | Empty state — Search |
| `public/assets/ui/state_offline.webp` | `app/src/main/res/drawable-nodpi/state_offline.webp` | Error / offline state |
| `public/assets/ui/paper_confetti_burst.webp` | `app/src/main/res/drawable-nodpi/paper_confetti_burst.webp` | Completion confetti |
| `public/assets/ui/paper_confetti_sheet.webp` | `app/src/main/res/drawable-nodpi/paper_confetti_sheet.webp` | Completion confetti sheet |
| `public/assets/ui/ob_hero_1.webp` | `app/src/main/res/drawable-nodpi/ob_hero_1.webp` | Onboarding hero 1 |
| `public/assets/ui/ob_hero_2.webp` | `app/src/main/res/drawable-nodpi/ob_hero_2.webp` | Onboarding hero 2 |
| `public/assets/ui/ob_hero_3.webp` | `app/src/main/res/drawable-nodpi/ob_hero_3.webp` | Onboarding hero 3 |
| `public/assets/ui/avatar_crane.webp` | `app/src/main/res/drawable-nodpi/avatar_crane.webp` | Profile avatar |
| `public/assets/ui/placeholder_paper.webp` | `app/src/main/res/drawable-nodpi/placeholder_paper.webp` | Image placeholder |
| `public/assets/ui/ic_crane_glyph.svg` | `blueprint/design_previews/assets/ic_crane_glyph.svg` | Crane glyph (vector) — fallback thumb + Game tab |
| `public/assets/models/origami_98.webp` | `blueprint/design_previews/assets/thumbs/origami_98.webp` | Thumbnail — Cute Cat |
| `public/assets/models/origami_91.webp` | `blueprint/design_previews/assets/thumbs/origami_91.webp` | Thumbnail — Eagle |
| `public/assets/models/origami_90.webp` | `blueprint/design_previews/assets/thumbs/origami_90.webp` | Thumbnail — Koi Fish |
| `public/assets/models/origami_87.webp` | `blueprint/design_previews/assets/thumbs/origami_87.webp` | Thumbnail — Bunny |
| `public/assets/models/origami_74.webp` | `blueprint/design_previews/assets/thumbs/origami_74.webp` | Thumbnail — Dragon |
| `public/assets/models/origami_30.webp` | `blueprint/design_previews/assets/thumbs/origami_30.webp` | Thumbnail — Mouse |
| `public/assets/models/origami_1.webp` | `blueprint/design_previews/assets/thumbs/origami_1.webp` | Thumbnail — Penguin |
| `public/assets/steps/origami_1_1.webp` | `blueprint/design_previews/assets/steps/origami_1_1.webp` | Step 1 — Penguin |
| `public/assets/steps/origami_1_2.webp` | `blueprint/design_previews/assets/steps/origami_1_2.webp` | Step 2 — Penguin |
| `public/assets/steps/origami_1_3.webp` | `blueprint/design_previews/assets/steps/origami_1_3.webp` | Step 3 — Penguin |
| `public/assets/steps/origami_1_4.webp` | `blueprint/design_previews/assets/steps/origami_1_4.webp` | Step 4 — Penguin |
| `public/assets/steps/origami_1_5.webp` | `blueprint/design_previews/assets/steps/origami_1_5.webp` | Step 5 — Penguin |
| `public/assets/steps/origami_1_6.webp` | `blueprint/design_previews/assets/steps/origami_1_6.webp` | Step 6 — Penguin |
| `public/assets/steps/origami_1_7.webp` | `blueprint/design_previews/assets/steps/origami_1_7.webp` | Step 7 — Penguin |
| `public/assets/steps/origami_1_8.webp` | `blueprint/design_previews/assets/steps/origami_1_8.webp` | Step 8 — Penguin |
| `public/assets/models/origami_3.webp` | `blueprint/design_previews/assets/thumbs/origami_3.webp` | Thumbnail — Whale |
| `public/assets/models/origami_5.webp` | `blueprint/design_previews/assets/thumbs/origami_5.webp` | Thumbnail — Rabbit |
| `public/assets/models/origami_28.webp` | `blueprint/design_previews/assets/thumbs/origami_28.webp` | Thumbnail — Duck |
| `public/assets/models/origami_95.webp` | `blueprint/design_previews/assets/thumbs/origami_95.webp` | Thumbnail — Snowflake |
| `public/assets/models/origami_7.webp` | `blueprint/design_previews/assets/thumbs/origami_7.webp` | Thumbnail — Tulip |
| `public/assets/models/origami_8.webp` | `blueprint/design_previews/assets/thumbs/origami_8.webp` | Thumbnail — Grass |
| `public/assets/models/origami_92.webp` | `blueprint/design_previews/assets/thumbs/origami_92.webp` | Thumbnail — Crown |
| `public/assets/models/origami_99.webp` | `blueprint/design_previews/assets/thumbs/origami_99.webp` | Thumbnail — Rose Box |
| `public/assets/models/origami_93.webp` | `blueprint/design_previews/assets/thumbs/origami_93.webp` | Thumbnail — Box with Lid |
| `public/assets/models/origami_94.webp` | `blueprint/design_previews/assets/thumbs/origami_94.webp` | Thumbnail — Stress Ball |
| `public/assets/models/origami_97.webp` | `blueprint/design_previews/assets/thumbs/origami_97.webp` | Thumbnail — Magic Color Spin |
| `public/assets/models/origami_14.webp` | `blueprint/design_previews/assets/thumbs/origami_14.webp` | Thumbnail — Tie |
| `public/assets/models/origami_84.webp` | `blueprint/design_previews/assets/thumbs/origami_84.webp` | Thumbnail — Puppet Lips |
| `public/assets/models/origami_18.webp` | `blueprint/design_previews/assets/thumbs/origami_18.webp` | Thumbnail — Truck |
| `public/assets/models/origami_29.webp` | `blueprint/design_previews/assets/thumbs/origami_29.webp` | Thumbnail — Mushroom |
| `public/assets/models/origami_23.webp` | `blueprint/design_previews/assets/thumbs/origami_23.webp` | Thumbnail — Banana |
| `public/assets/models/origami_26.webp` | `blueprint/design_previews/assets/thumbs/origami_26.webp` | Thumbnail — Eggplant |
| `public/assets/models/origami_66.webp` | `blueprint/design_previews/assets/thumbs/origami_66.webp` | Thumbnail — Karambit |
| `public/assets/models/origami_78.webp` | `blueprint/design_previews/assets/thumbs/origami_78.webp` | Thumbnail — Supersonic Jet |
| `public/assets/models/origami_68.webp` | `blueprint/design_previews/assets/thumbs/origami_68.webp` | Thumbnail — Scorpion |
| `public/assets/models/origami_52.webp` | `blueprint/design_previews/assets/thumbs/origami_52.webp` | Thumbnail — Scattergun |
| `public/assets/models/origami_96.webp` | `blueprint/design_previews/assets/thumbs/origami_96.webp` | Thumbnail — Ninja Men |
| `public/assets/models/origami_85.webp` | `blueprint/design_previews/assets/thumbs/origami_85.webp` | Thumbnail — Star |
| `public/assets/models/origami_70.webp` | `blueprint/design_previews/assets/thumbs/origami_70.webp` | Thumbnail — T Rex |
| `public/assets/models/kirigami_1.webp` | `blueprint/design_previews/assets/thumbs/kirigami_1.webp` | Thumbnail — Sapphire Crystal |
| `public/assets/models/kirigami_6.webp` | `blueprint/design_previews/assets/thumbs/kirigami_6.webp` | Thumbnail — Heart |
| `public/assets/models/kirigami_11.webp` | `blueprint/design_previews/assets/thumbs/kirigami_11.webp` | Thumbnail — Sakura |
| `public/assets/models/kirigami_19.webp` | `blueprint/design_previews/assets/thumbs/kirigami_19.webp` | Thumbnail — Butterfly |
| `public/assets/models/origami-3d_1.webp` | `blueprint/design_previews/assets/thumbs/origami-3d_1.webp` | Thumbnail — Goose 3D |
| `public/assets/models/origami-3d_3.webp` | `blueprint/design_previews/assets/thumbs/origami-3d_3.webp` | Thumbnail — Dragon 3D |
| `public/assets/papers/paper_1.webp` | `blueprint/design_previews/assets/paper/paper_1.webp` | Mini Fold paper theme Paper 1 |
| `public/assets/papers/paper_2.webp` | `blueprint/design_previews/assets/paper/paper_2.webp` | Mini Fold paper theme Paper 2 |
| `public/assets/papers/paper_3.webp` | `blueprint/design_previews/assets/paper/paper_3.webp` | Mini Fold paper theme Paper 3 |
| `public/assets/papers/paper_4.webp` | `blueprint/design_previews/assets/paper/paper_4.webp` | Mini Fold paper theme Paper 4 |
| `public/assets/papers/paper_5.webp` | `blueprint/design_previews/assets/paper/paper_5.webp` | Mini Fold paper theme Paper 5 |
| `public/assets/papers/paper_6.webp` | `blueprint/design_previews/assets/paper/paper_6.webp` | Mini Fold paper theme Paper 6 |
| `public/assets/papers/paper_7.webp` | `blueprint/design_previews/assets/paper/paper_7.webp` | Mini Fold paper theme Paper 7 |
| `public/assets/papers/paper_8.webp` | `blueprint/design_previews/assets/paper/paper_8.webp` | Mini Fold paper theme Paper 8 |
| `public/assets/papers/paper_9.webp` | `blueprint/design_previews/assets/paper/paper_9.webp` | Mini Fold paper theme Paper 9 |
| `public/assets/papers/paper_10.webp` | `blueprint/design_previews/assets/paper/paper_10.webp` | Mini Fold paper theme Paper 10 |
| `public/assets/papers/paper_11.webp` | `blueprint/design_previews/assets/paper/paper_11.webp` | Mini Fold paper theme Paper 11 |
| `public/assets/papers/paper_12.webp` | `blueprint/design_previews/assets/paper/paper_12.webp` | Mini Fold paper theme Paper 12 |
| `public/assets/papers/paper_13.webp` | `blueprint/design_previews/assets/paper/paper_13.webp` | Mini Fold paper theme Paper 13 |
| `public/assets/papers/paper_14.webp` | `blueprint/design_previews/assets/paper/paper_14.webp` | Mini Fold paper theme Paper 14 |
<!-- AUTO:END -->
