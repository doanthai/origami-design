# Dreamy Paper — Origami Android Design System

## 1. Mission and scope
Reskin the existing native Android origami app using Dreamy Paper, a soft, playful paper-craft visual identity. Preserve existing functionality, navigation, tutorial data, fold geometry, animations, monetization logic, analytics, localization, and lifecycle behavior. Do not embed a web UI or rewrite the architecture. Inspect the existing project before choosing implementation details; use its current Compose or XML/View stack. This document is the visual source of truth, not a request to add features.

**Core principle: Soft UI + Geometric Content.** Keep real origami folds angular and accurate; make surrounding UI rounded, calm and friendly. Aim for a broad casual audience, not an exclusively children's app.

## 2. Color tokens
The following core colors are taken directly from the selected Dreamy Paper preview. Use semantic tokens centrally; never scatter hard-coded colors across screens.

| Token | Hex | Usage |
|---|---|---|
| background | `#F9F6FF` | Main screen canvas |
| primary | `#9275E8` | Brand lavender, selected icons, decorative emphasis, primary CTA fill with dark text |
| hero | `#E7DDFB` | Featured tutorial card |
| categoryAnimals | `#F6D9E7` | Animals, blush pink |
| categoryFlowers | `#D9E8FC` | Flowers, powder blue |
| categoryAirplanes | `#FFE9BC` | Airplanes, butter yellow |
| categoryToys | `#D9F0E9` | Toys, soft mint |
| surface | `#FFFFFF` | Navigation, sheets, tutorial canvas |
| textPrimary | `#34323D` | Headings and body |
| textSecondary | `#615D68` | Supporting text |
| textMuted | `#706B73` | Metadata |
| onPrimary | `#24212C` | Text on brand lavender |

### Supporting tokens (implementation extensions)
| Token | Hex | Usage |
|---|---|---|
| primaryStrong | `#6847C7` | Text links, accessible active indicators, alternative CTA with white text |
| primaryPressed | `#8265D8` | Pressed brand fill; retain dark label |
| primaryContainer | `#E7DDFB` | Selected chips and icon containers |
| outline | `#E4DDED` | Decorative borders/dividers, not sole control boundary |
| outlineStrong | `#82768F` | Functional outlines where needed |
| disabledContainer | `#EAE6F0` | Disabled controls |
| disabledContent | `#827C8A` | Disabled labels |
| success | `#276D55` | Completion text/icons |
| successContainer | `#D9F0E9` | Completion background |
| error | `#B32645` | Error text/icons |
| errorContainer | `#FCE4EA` | Error background |
| warning | `#79520B` | Warning text/icons |
| warningContainer | `#FFE9BC` | Warning background |
| scrim | `#34323D` at 40% | Modal overlay |

Brand lavender is not a universal text color. Do not use white normal-sized text on `#9275E8`; use `#24212C`, or use `primaryStrong` with white. Validate actual foreground/background combinations to WCAG AA (4.5:1 normal text, 3:1 large text and meaningful non-text controls). Use strong lavender for small active labels. Do not communicate state using color alone. Pastels are backgrounds, not body text. Avoid gradients, neon, glass effects, heavy shadows and default dynamic wallpaper colors overriding the brand. Keep existing dark-mode support if present; this specification defines light mode only, so do not blindly reuse light tokens in dark mode.

## 3. Typography
- Display/headings: Fredoka Medium or SemiBold (500–600).
- Body/UI: Nunito Sans Regular, SemiBold, Bold (400/600/700).
- Bundle licensed fonts locally where practical; preserve language coverage with platform fallback. Do not download fonts at runtime. Use sp and respect font scaling.

| Role | Size / line height (sp) | Weight |
|---|---|---|
| Display greeting | 28 / 34 | Fredoka 600 |
| Screen title | 24 / 30 | Fredoka 600 |
| Section title | 20 / 26 | Fredoka 500 |
| Featured card title | 24 / 30 | Fredoka 600 |
| Card title | 16 / 22 | Nunito Sans 700 |
| Body | 16 / 24 | Nunito Sans 400 |
| Button | 16 / 22 | Nunito Sans 700 |
| Supporting | 14 / 20 | Nunito Sans 400 |
| Metadata | 12 / 16 | Nunito Sans 600 |
| Navigation label | 12 / 16 | Nunito Sans 600 |

Use sentence case, friendly short copy, and no excessive uppercase except compact editorial badges. Do not truncate critical tutorial instructions.

## 4. Layout and shapes
All dimensions are dp unless specified. Base reference viewport: 360–390dp wide, responsive rather than fixed-pixel.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40.
- Screen horizontal padding: 20; compact width may use 16. Section gap: 24. Grid gap: 12. Card inner padding: 16.
- Hero radius: 28; category/model cards: 24; sheets/dialogs: 28; input fields: 16; chips and primary buttons: pill (50% radius).
- Primary button height: 56 minimum; secondary 48 minimum; every interactive target at least 48x48.
- Icons: rounded outline, 24dp, approximately 2dp stroke; filled/strong lavender active state. Use consistent icon family.
- Cards primarily use pastel fills and whitespace, not heavy borders. Optional ambient shadow: dark plum at 5–8% opacity, small elevation (2–4dp). No harsh black shadow.
- Respect system bars, gesture insets, keyboard, landscape and large text. Use scrolling rather than shrinking text or clipping content. Preserve ad slot dimensions and safe areas.

## 5. Home screen — selected reference layout
Working top-to-bottom reference; adapt existing sections without inventing functionality:

```text
┌─────────────────────────────────┐
│ paper-plane mark  foldy.    ⚙   │
│ Let's fold some fun!            │
│ A little paper, a lot of magic. │
│ ╭─────────────────────────────╮ │
│ │ DAILY FOLD       origami    │ │
│ │ Little Fox       fox art    │ │
│ │ Easy · 8 steps              │ │
│ │ [ Let's fold ]              │ │
│ ╰─────────────────────────────╯ │
│ Explore                 See all │
│ ╭─────────────╮ ╭─────────────╮ │
│ │ Animals     │ │ Flowers     │ │
│ │ paper art   │ │ paper art   │ │
│ ╰─────────────╯ ╰─────────────╯ │
│ ╭─────────────╮ ╭─────────────╮ │
│ │ Airplanes   │ │ Fun & Toys  │ │
│ ╰─────────────╯ ╰─────────────╯ │
│  Home    Explore  Saved Profile │
└─────────────────────────────────┘
```

- Header: existing app name/logo, dark title, white circular settings target if already available. “foldy.” is a placeholder, not a rename instruction.
- Greeting: 28sp, supporting line beneath, 4–8dp gap.
- Hero: lavender `hero` fill, approximately 168–190dp tall, text left (55–60%), illustration right (40–45%), pill CTA. Art may have subtle organic backdrop but must not obscure text.
- Explore: 20sp heading, accessible lavender text action. Two-column cards, approximately 140–160dp tall, artwork above title and model count. Use the exact four category colors above for corresponding categories. For other categories assign a stable pastel token; do not randomize on render.
- Navigation: white rounded container, active lavender icon and strong/dark label, inactive muted icons. Preserve existing destinations and selected state. Respect bottom insets and any banner ad placement.
- Sample names, counts, greeting and Daily Fold are illustrative; bind real existing data. Do not create a daily feature or profile just to match the reference.

## 6. Apply to other existing screens
### Explore / category / model list
Soft search field, rounded filter chips, two-column model cards where appropriate. Selected chips use primaryContainer with primaryStrong text and a check or clear selection indicator. Model art should dominate each card; keep title, difficulty and steps readable. Preserve locked/free states and actual content order.

### Model detail
Large origami artwork on a pastel surface, clear title, difficulty and step count, primary pill CTA. Keep favorite/share/lock controls only where already supported. Preserve premium gating.

### Step-by-step tutorial (highest priority)
- Minimal header with back, title and existing controls; progress label “Step X of Y” and lavender progress bar (6–8dp, rounded).
- White or neutral canvas, radius 24, approximately 60–70% of available content area where feasible. Keep the entire fold visible, maintain aspect ratio and existing zoom/gesture behavior.
- Do not recolor instructional arrows, crease lines or paper faces if this changes their meaning or reduces contrast. Preserve exact folding order, geometry and animation. No decorative elements behind the diagram.
- Clear instruction text, 16sp/24sp; previous and next controls at bottom. Previous outlined, Next primary pill. Keep existing replay/play controls and disabled states.
- Preserve existing ad triggers; do not insert ads over instructions or navigation controls.

### Completion / saved / settings / onboarding / paywall (if present)
Completion: mint success surface, existing result artwork, restrained paper confetti if motion is supported. Saved: same model card system and a friendly empty state. Settings: white grouped rounded rows, clear labels and switches. Onboarding: large paper illustration, concise headline and lavender CTA. Paywall: coherent lavender/cream styling, transparent pricing and existing legal/restore/close controls. Do not change purchase terms, ad frequency or feature entitlements.

### State coverage
Style existing loading, empty, error, offline, locked, selected, pressed, disabled and success states. Use stable layout during loading; skeletons in pale lavender if appropriate. Never fabricate data or hide errors.

## 7. Illustration and motion
- Art direction: cute but not infantile, matte paper, believable folds, soft studio lighting, pastel palette, subtle contact shadows. Keep existing accurate origami assets; use new decorative art only if needed and approved. No glossy plastic, pixel art, photoreal backgrounds or random stock images.
- Decorative blobs may be organic and rounded; the origami object itself must remain geometric.
- Use existing vector/bitmap pipeline; prefer transparent assets for decorative art. Do not replace instructional assets with AI-generated approximations.
- Suggested UI motion: press scale 0.97 (100–150ms), state transitions 180–240ms, sheets 250–320ms, subtle spring for success. Respect reduced-motion settings. Do not change timing of actual folding tutorials.

## 8. Implementation contract for Claude
1. Audit screens, components, resources, theme, fonts, navigation, ads, billing and tutorial rendering. Identify existing reusable UI and report any conflicts with this spec.
2. Introduce centralized semantic colors, typography, dimensions and shape tokens in the existing native stack. For Compose use the existing theme architecture; for XML use theme attributes, color/dimen/style resources and drawable shapes. Do not migrate frameworks solely for reskin.
3. Build/reuse shared button, card, chip, app bar, progress and navigation styles. Preserve callbacks, IDs where required, state handling and accessibility semantics.
4. Reskin Home first and capture a screenshot for review. Then apply the same tokens to other existing screens. Do not substitute default Material styling when it conflicts with this spec.
5. Run the existing build and tests. Capture screenshots on a representative 360dp and 390dp viewport, plus large font and any supported dark mode. Compare against the reference layout and inspect clipping, contrast, spacing, artwork and ad placement. If screenshot tooling/device is unavailable, explicitly report that limitation rather than claiming visual verification.
6. Deliver a concise change summary, changed files, screenshots where available, test results and unresolved deviations. Do not claim pixel-perfect fidelity without a verified reference comparison.

## 9. Acceptance checklist
- [ ] Exact Dreamy Paper core palette is centralized and applied consistently.
- [ ] Soft rounded UI, Fredoka/Nunito Sans typography (or documented fallback), pastel category surfaces.
- [ ] Home hierarchy matches the reference; actual app content and routes preserved.
- [ ] Tutorial diagrams remain accurate, readable and fully visible.
- [ ] No unintended feature, monetization, analytics, lifecycle or navigation changes.
- [ ] Accessible contrast, 48dp targets, font scaling and system insets verified.
- [ ] No hard-coded sample content or placeholder art shipped.
- [ ] Build/test and screenshot verification completed or limitations documented.

## 10. Reference status
The core palette and Home hierarchy are based on the selected Dreamy Paper concept preview. Supporting semantic colors, dimensions, motion timings and other screen treatments are proposed extensions, not extracted from a Figma file. The current app source and screenshots have not been inspected; resolve implementation details against the real project and ask before material departures from this specification.
