# Formula Unu Driving School — Landing Page

A single-page marketing site for **Formula Unu Driving School**, covering Hendon, Kingsbury,
Stanmore, Harrow, Ruislip, Pinner, Barnet and Watford.

Built with **plain HTML, CSS and JavaScript** — no frameworks, no build step, no dependencies.
Drop it on any static host and it runs.

---

## Stack

| | |
|---|---|
| Markup | Semantic HTML5 + JSON-LD (`DrivingSchool` schema) |
| Styles | One hand-written CSS file, custom-property design tokens |
| Scripts | One vanilla JS file (IIFE, no globals leaked) |
| Fonts | Outfit (display) + Plus Jakarta Sans (body) — Google Fonts |
| Palette | Red `#E10600` · Black `#0A0A0B` · White `#FFFFFF` |
| Images | 33 licensed Pexels photos, committed locally (no hotlinking) |
| Map | OpenStreetMap embed — no API key needed |

## Structure

```
.
├── index.html                # the whole page
├── assets/
│   ├── css/styles.css        # design tokens → components → responsive → print
│   ├── js/main.js            # 19 numbered modules, all guarded
│   ├── img/                  # 33 optimised JPEGs
│   └── favicon.svg
├── vercel.json               # static config + caching headers
└── reference link.txt        # original brief & competitor research
```

## Sections

1. **Hero** — headline, dual CTA, animated pass-rate gauge, layered image collage
2. **Trust marquee** — accreditations
3. **About** — story, tick list, animated signature quote
4. **Lessons** — 5-way tabbed panel (Automatic / Manual / Intensive / Refresher / Pass Plus)
5. **Areas we cover** — live OpenStreetMap embed, postcode chips, test-centre list
6. **Practical & theory support** — 3 cards + 5-step "Road to Pass" timeline
7. **Why Formula Unu** — bento grid
8. **Pricing** — Manual ⇄ Automatic switch, 3 tiers, pay-as-you-go extras
9. **Learner stories** — draggable case-study carousel with outcome stats
10. **Testimonials** — 3-up review carousel with autoplay
11. **Instagram / gallery** — masonry grid linking to `@formulaunu_drivingschool`
12. **FAQ** — 8-item accordion
13. **Contact & booking** — validated callback form
14. **Footer** — CTA banner, sitemap, socials

## Interactions

Preloader (F1 start lights) · eased scrolling · scroll progress bar · sticky header · sticky
section columns · scrollspy · custom cursor · magnetic buttons · 3D tilt cards · hero mouse
parallax · IntersectionObserver reveals with stagger · count-up statistics · SVG stroke-draw
signature · SVG gauge sweep · tabs with sliding indicator · pricing switch with animated number
swap · drag/swipe carousels with autoplay and dots · accordion · animated marquees ·
client-side form validation.

All motion is disabled under `prefers-reduced-motion: reduce`. Touch devices skip the eased
scroll, cursor, magnetic and tilt effects.

### Scrolling

A wheel tick normally jumps the page ~100px instantly. `main.js` §3b intercepts the wheel, holds
a target position and eases the real scroll toward it — settling in ~0.7s regardless of distance,
and identically at 30/60/120Hz (the lerp is time-based, not per-frame).

It drives the **native** scroll position through `window.scrollTo` rather than translating a
wrapper element. That is the whole reason `position: sticky`, the real scrollbar, scroll
anchoring, find-in-page and `#hash` links all still work — a transform-based smooth scroller
would break every one of them. If anything else moves the page mid-animation, the scroller
detects a position it did not write and hands over rather than fighting for it.

CSS `scroll-behavior: smooth` is deliberately **not** set on `html`; the two would animate each
other's intermediate steps. JS adds `.native-smooth` only when it stands down.

### Sticky sections

| Section | Pinned | Travel @1440×900 |
|---|---|---|
| About | image cluster | 455px |
| Lessons | lesson-type tab bar | full section |
| Areas | map | 137px |
| FAQ | intro + photo | 188px |
| Contact | contact details | 37px |

Sticky silently no-ops unless three things hold, so all three are enforced in `styles.css` §22b:
the grid must `align-items: start` (a stretched item is as tall as its area and has nowhere to
go), the pinned column must be the **shorter** of the two, and no ancestor may clip scrolling —
which is why `html`/`body` use `overflow-x: clip` rather than `hidden`.

### Scroll performance

Four things were making wheel scrolling stutter, all fixed:

- the progress bar animated `width` every frame (forces layout) → now `transform: scaleX()`
- the sticky header had `backdrop-filter: blur(18px) saturate(1.4)`, re-rasterising the strip
  behind it on every scroll frame → now a near-opaque background
- two hero glows animated `transform` under `filter: blur(90px)`, re-running the blur each
  frame → now radial-gradients, rasterised once and moved by the compositor
- the marquees and hero speed-lines looped forever off-screen → parked with `.is-off`

The header/back-to-top class toggles are also guarded so they only touch the DOM on an actual
change, and the cursor's trailing ring no longer holds an always-on `requestAnimationFrame`.

## Running locally

No build step. Open `index.html`, or serve it:

```bash
npx serve .
# or
python -m http.server 8000
```

## Deploying to Vercel

```bash
vercel --prod
```

Or import the GitHub repo at [vercel.com/new](https://vercel.com/new) — framework preset
**Other**, no build command, output directory `.`.

---

## Before going live — things to swap

These are marked in the source and need the real numbers before launch:

- **Statistics** — `1,200+ learners`, `4.9 / 5 from 127 reviews`, `96% pass rate`,
  `12+ years experience`. Search `data-count` in `index.html`.
- **Pricing** — benchmarked against comparable North West London schools
  (£34–£40/hr, block discounts). Confirm against your own rates in the `#pricing` section.
- **Testimonials and learner stories** — placeholder copy with stock portraits.
  Replace with real reviews from Google and Instagram DMs.
- **Email address** — currently `hello@formulaunu.co.uk`. The brief listed a phone
  number in the email field, so this is a placeholder. Phone `+44 7872 178009` is real.
- **Instagram grid** — static tiles linking to the profile. For a live feed, drop
  Instagram's official embed widget into the `#gallery` section.
- **Booking form** — validates client-side then simulates success. Wire it to
  Formspree, Netlify Forms or a Vercel serverless function; see the marked block
  in `assets/js/main.js` § 18.

## Credits

Photography via [Pexels](https://www.pexels.com/) under the Pexels licence.
Map tiles © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
