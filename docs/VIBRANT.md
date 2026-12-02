# Vibrant Dreamy Paper — visual migration (phase 1: Splash · Onboarding · Home)

Status: **phase 1 for review**. Splash, Onboarding and Home are redesigned; every other screen only inherits the new
tokens (colours, type scale, radii, shadows) and will be reviewed screen by screen after feedback.
Nothing in `app/` (Android) has changed.

![Before / after at 393 × 852](vibrant-before-after.jpg)

## Versions
| URL | Build | Theme | Ads |
|---|---|---|---|
| `/` | `npm run build` | Dreamy Paper | simulated (review toggle) |
| `/clean/` | `npm run build:clean` | Dreamy Paper | none, full funnel on first visit — **unchanged** |
| `/vibrant/` | `npm run build:vibrant` (`VITE_THEME=vibrant`) | **Vibrant Dreamy Paper** | simulated (turn off with the review panel's “Ads enabled”) |

Local: `npm run dev:vibrant` → http://localhost:5184. The theme is one switch: `THEME` in `src/variant.ts` sets
`html[data-theme='vibrant']`; every rule lives in `src/styles/vibrant.css` under that selector, so the Dreamy Paper
builds are untouched. Two JSX touches are gated the same way (`THEME === 'vibrant'`): the visible “Explore” header and
the yellow 3D Origami card on Home. Own localStorage key (`origami-proto-player-v2-vibrant`).

## Problem → principle
Dreamy Paper read as pale, flat and samey: every surface was a pastel of similar lightness, the primary action did not
stand out, ads looked like content. The concept (playful paper craft, Soft UI + Geometric Content) stays; what changes
is **colour hierarchy, contrast, depth and one focal point per screen**:

- ~60 % neutral — background `#FAF8FF`, white surfaces
- ~25 % colourful content — category cards, art wells, illustration
- ~10 % brand purple — primary actions, selection, *the* focal card
- ~5 % yellow accent — rewards, achievements, highlight marker, loader

## Tokens (`src/styles/vibrant.css` §1)
| Token | Value | Use |
|---|---|---|
| `--c-primary` | `#7952E8` Brand Primary | filled primary buttons (white text), selection fills, focal card |
| `--c-primary-strong` | `#5835BE` Primary Dark | purple text/icons on light, links, tactile edge under buttons |
| `--c-primary-container` | `#EDE5FF` | selected nav pill, chips |
| `--c-accent` / `--c-on-accent` | `#FFCA57` / `#252039` | rewards, highlight marker, coin “+”, eyebrow on the focal card |
| `--c-background` / `--c-surface` | `#FAF8FF` / `#FFFFFF` | canvas / cards |
| `--c-hero` | `#DCCEFF` Hero Lavender | game card, secondary hero surfaces |
| `--c-cat-animals` (pink) | `#FFC2DA` | Easy folds card, art wells |
| `--c-cat-flowers` (blue) | `#BBD9FF` | Origami card |
| `--c-cat-airplanes` (yellow) | `#FFE08A` | 3D Origami card, reward containers |
| `--c-cat-toys` (mint) | `#B0EBDD` | Kirigami card, success container |
| `--c-text-primary` | `#252039` | headings, body |
| `--c-text-secondary` | `#706980` | secondary text **on neutral surfaces only** |
| `--c-text-on-tint` (new) | `#4D4663` | secondary text on any coloured card |
| `--c-on-reward` | `#5C3B00` | text on yellow |
| `--c-ad-surface` | `#F5F3F9` | flat neutral ad panel |
| shadows | violet-tinted, layered (`--shadow-1..3`, `--shadow-primary`) | depth without grey haze |
| radii | card 26 · hero 28 · inner 18 · buttons pill | |
| type | Display 30/36 · Screen 26/32 · Section 21/26 (Fredoka 600); body Nunito Sans | stronger heading contrast |

## Contrast (WCAG AA, computed)
| Pair | Ratio | |
|---|---|---|
| white on `#7952E8` (primary button, focal card text) | 5.02 | ✅ |
| white on `#5835BE` | 7.87 | ✅ |
| `#252039` on `#FAF8FF` | 14.83 | ✅ |
| `#706980` on `#FAF8FF` / on white | 4.96 / 5.22 | ✅ |
| `#706980` on pink / blue / mint / lavender | 3.48 / 3.60 / 3.92 / 3.56 | ❌ → never used there |
| `#4D4663` on pink / blue / yellow / mint / lavender | 5.89 / 6.11 / 6.86 / 6.65 / 6.04 | ✅ (`--c-text-on-tint`) |
| `#252039` on every category colour | 10.4 – 12.1 | ✅ |
| `#252039` / `#5C3B00` on `#FFCA57` | 10.29 / 6.65 | ✅ |
| white on `#FFCA57` | 1.52 | ❌ → yellow never carries white text |
| `#5835BE` on `#EDE5FF` (selected states) | 6.56 | ✅ |
| `#706980` on ad surface `#F5F3F9` | 4.74 | ✅ |
| white 85 % on `#7952E8` | 4.00 | ❌ → focal-card meta is solid white |

## Screens
**Splash** — Brand purple full-bleed (gradient `#7952E8 → #5835BE`, status bar on purple with light icons), white crane
card on the fanned stack of the four category colours, wordmark white Fredoka 42 (logo: does not follow font scale; 34 on
compact), tagline solid white 600, organic blobs instead of square desk sheets, yellow loader.

**Onboarding** — the illustration stays the focal point; headline Display 30 with the highlight as Primary-Dark text on a
yellow marker; body 17 secondary; CTA = Brand-Primary pill 54 dp with coloured lift; progress = brand pill (current) +
lavender dots.

**Home** — one focal point: the featured fold is the only Brand-Purple card (yellow eyebrow, white title/meta, white
pill CTA with purple label). Calm canvas with two soft washes at the top. Ad = flat neutral panel with outline, extra air
around it. Visible **Explore** header; the four category cards use four distinct content colours (blue · yellow · mint ·
pink), white organic blob behind the model, `on-tint` sub text. Mini Fold = lavender game card, yellow coin line, white
level track, current level brand purple. Rails: each model on a white card with a category-colour art well. Bottom nav:
selection = `#EDE5FF` pill + Primary Dark; Game disc = brand gradient.

Verified at 393 × 852 (ads on and off) and at 320 × 640 with font scale 1.3 (no clipped titles; splash text clears the ad).

## Android (later)
Add a `VibrantColors` set beside `DreamyColors` with the token table above (incl. `textOnTint`, `accent`, `onAccent`,
`adSurface`); `PrimaryButton` = `primary` fill + `primaryStrong` 3 dp bottom edge; focal hero card = linear gradient
`#7952E8 → #5835BE` at 135°; splash = edge-to-edge purple with light status-bar icons.

## Next (after feedback)
Tutorial (Viewer: keep the canvas neutral — purple only for progress and navigation), Completion (paper confetti,
yellow highlights), Paywall / Coin store (premium purple hierarchy), Discover, Creations, Profile, dialogs.
