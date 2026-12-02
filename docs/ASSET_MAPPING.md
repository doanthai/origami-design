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

Generated for the prototype (not in the app yet)
| Prototype path | Proposed Android path | Usage |
|---|---|---|
| `public/assets/onboarding/ob_1_library.webp` | `res/drawable-nodpi/ob_feature_1.webp` | Onboarding 1 — Library (composed from model cutouts) |
| `public/assets/onboarding/ob_2_steps.webp` | `res/drawable-nodpi/ob_feature_2.webp` | Onboarding 2 — Steps journey (Whale, paper_2) |
| `public/assets/onboarding/ob_3_minifold.webp` | `res/drawable-nodpi/ob_feature_3.webp` | Onboarding 3 — Mini Fold (Mushroom, paper_9, coin_stack) |
| `public/assets/onboarding/ob_4_creations.webp` | `res/drawable-nodpi/ob_feature_4.webp` | Onboarding 4 — Creations (cat_user, crystal_user) |

Rendered by `npm run render:onboarding` from `scripts/onboarding-art/scenes.html` (see docs/ONBOARDING.md).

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
| `public/assets/ui/bg_washi_fiber.webp` | `app/src/main/res/drawable-nodpi/bg_washi_fiber.webp` | Paper grain overlay (desaturated, multiply, 16 %) — review B1 |
| `public/assets/ui/ic_crane_glyph.svg` | `blueprint/design_previews/assets/ic_crane_glyph.svg` | Crane glyph (vector) — fallback thumb + Game tab |
| `public/assets/ui/ic_fold_valley.svg` | `blueprint/design_previews/assets/ic_fold_valley.svg` | Basic folds guide — valley |
| `public/assets/ui/ic_fold_mountain.svg` | `blueprint/design_previews/assets/ic_fold_mountain.svg` | Basic folds guide — mountain |
| `public/assets/ui/ic_fold_squash.svg` | `blueprint/design_previews/assets/ic_fold_squash.svg` | Basic folds guide — squash |
| `public/assets/ui/ic_fold_petal.svg` | `blueprint/design_previews/assets/ic_fold_petal.svg` | Basic folds guide — petal |
| `public/assets/ui/ic_fold_inside_reverse.svg` | `blueprint/design_previews/assets/ic_fold_inside_reverse.svg` | Basic folds guide — inside reverse |
| `public/assets/ui/ic_fold_outside_reverse.svg` | `blueprint/design_previews/assets/ic_fold_outside_reverse.svg` | Basic folds guide — outside reverse |
| `public/assets/flags/flag_ar.png` | `app/src/main/res/drawable-nodpi/flag_ar.png` | Language flag ar |
| `public/assets/flags/flag_de.png` | `app/src/main/res/drawable-nodpi/flag_de.png` | Language flag de |
| `public/assets/flags/flag_de_at.png` | `app/src/main/res/drawable-nodpi/flag_de_at.png` | Language flag de_at |
| `public/assets/flags/flag_de_ch.png` | `app/src/main/res/drawable-nodpi/flag_de_ch.png` | Language flag de_ch |
| `public/assets/flags/flag_en_au.png` | `app/src/main/res/drawable-nodpi/flag_en_au.png` | Language flag en_au |
| `public/assets/flags/flag_en_ca.png` | `app/src/main/res/drawable-nodpi/flag_en_ca.png` | Language flag en_ca |
| `public/assets/flags/flag_en_gb.png` | `app/src/main/res/drawable-nodpi/flag_en_gb.png` | Language flag en_gb |
| `public/assets/flags/flag_en_in.png` | `app/src/main/res/drawable-nodpi/flag_en_in.png` | Language flag en_in |
| `public/assets/flags/flag_en_us.png` | `app/src/main/res/drawable-nodpi/flag_en_us.png` | Language flag en_us |
| `public/assets/flags/flag_es.png` | `app/src/main/res/drawable-nodpi/flag_es.png` | Language flag es |
| `public/assets/flags/flag_es_ar.png` | `app/src/main/res/drawable-nodpi/flag_es_ar.png` | Language flag es_ar |
| `public/assets/flags/flag_es_mx.png` | `app/src/main/res/drawable-nodpi/flag_es_mx.png` | Language flag es_mx |
| `public/assets/flags/flag_fr.png` | `app/src/main/res/drawable-nodpi/flag_fr.png` | Language flag fr |
| `public/assets/flags/flag_hi.png` | `app/src/main/res/drawable-nodpi/flag_hi.png` | Language flag hi |
| `public/assets/flags/flag_ja.png` | `app/src/main/res/drawable-nodpi/flag_ja.png` | Language flag ja |
| `public/assets/flags/flag_ko.png` | `app/src/main/res/drawable-nodpi/flag_ko.png` | Language flag ko |
| `public/assets/flags/flag_pt.png` | `app/src/main/res/drawable-nodpi/flag_pt.png` | Language flag pt |
| `public/assets/flags/flag_pt_br.png` | `app/src/main/res/drawable-nodpi/flag_pt_br.png` | Language flag pt_br |
| `public/assets/flags/flag_ru.png` | `app/src/main/res/drawable-nodpi/flag_ru.png` | Language flag ru |
| `public/assets/flags/flag_vi.png` | `app/src/main/res/drawable-nodpi/flag_vi.png` | Language flag vi |
| `public/assets/flags/flag_zh.png` | `app/src/main/res/drawable-nodpi/flag_zh.png` | Language flag zh |
| `public/assets/flags/flag_zh_tw.png` | `app/src/main/res/drawable-nodpi/flag_zh_tw.png` | Language flag zh_tw |
| `public/assets/photos/cat_user.jpg` | `blueprint/design_previews/assets/photos/cat_user.jpg` | Simulated user photo (Creations / camera capture) |
| `public/assets/photos/crystal_user.jpg` | `blueprint/design_previews/assets/photos/crystal_user.jpg` | Simulated user photo (Creations / camera capture) |
| `public/assets/clips/origami_1_step5_frame.jpg` | `blueprint/design_previews/assets/clip/origami_1_step5_frame.jpg` | Step clip poster — Penguin step 5 |
| `public/assets/models/origami_98.webp` | `blueprint/design_previews/assets/thumbs/origami_98.webp` | Thumbnail — Cute Cat |
| `public/assets/steps/origami_98_5.webp` | `blueprint/design_previews/assets/c_steps/origami_98_5.webp` | Step 5 — Cute Cat |
| `public/assets/steps/origami_98_6.webp` | `blueprint/design_previews/assets/c_steps/origami_98_6.webp` | Step 6 — Cute Cat |
| `public/assets/steps/origami_98_7.webp` | `blueprint/design_previews/assets/c_steps/origami_98_7.webp` | Step 7 — Cute Cat |
| `public/assets/steps/origami_98_8.webp` | `blueprint/design_previews/assets/c_steps/origami_98_8.webp` | Step 8 — Cute Cat |
| `public/assets/steps/origami_98_9.webp` | `blueprint/design_previews/assets/c_steps/origami_98_9.webp` | Step 9 — Cute Cat |
| `public/assets/steps/origami_98_10.webp` | `blueprint/design_previews/assets/c_steps/origami_98_10.webp` | Step 10 — Cute Cat |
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
| `public/assets/models/origami_2.webp` | `blueprint/design_previews/assets/steps/origami_2_thumb.webp` | Thumbnail — Sea Lion (from steps mirror) |
| `public/assets/models/origami_3.webp` | `blueprint/design_previews/assets/thumbs/origami_3.webp` | Thumbnail — Whale |
| `public/assets/models/origami_5.webp` | `blueprint/design_previews/assets/thumbs/origami_5.webp` | Thumbnail — Rabbit |
| `public/assets/models/origami_28.webp` | `blueprint/design_previews/assets/thumbs/origami_28.webp` | Thumbnail — Duck |
| `public/assets/models/origami_73.webp` | `blueprint/design_previews/assets/steps/origami_73_thumb.webp` | Thumbnail — Cat (from steps mirror) |
| `public/assets/models/origami_4.webp` | `blueprint/design_previews/assets/steps/origami_4_thumb.webp` | Thumbnail — Elephant (from steps mirror) |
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
