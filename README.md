# Chroma Analyst

A zero-backend, client-side **Perceptual Color Science & Machine Learning Palette Studio** built with vanilla ES modules, designed for GitHub Pages.

## Features

- **Client-Side ML Image Clustering (`colorEngine.js`)**: Extracts dominant color palettes directly in the browser using **unsupervised K-Means++ clustering** in perceptual **CIELAB** space, followed by **CIEDE2000 ($\Delta E_{00} < 8$)** cluster merging.
- **Perceptual Color Spaces**: Real-time conversions and math across **HEX**, **RGB**, **HSL**, **CIELAB (D65)**, **OKLCH**, and **ITA°** (Individual Typology Angle).
- **Conversational Color Analyst (`chatBrain.js`)**:
  - `analyze <color>` / `#HEX` / `rgb()` / `hsl()` / named colors (`hot pink`, `navy blue`, etc.)
  - `shades <color>` — 9-step perceptually uniform OKLCH scale (`100–900`)
  - `outfit matcher <c1> [c2]` — 3 complete outfit pairings for 1 or 2 wardrobe pieces
  - `compare <c1> and <c2>` — Side-by-side $\Delta E_{00}$ distance & OKLCH shift breakdown
  - `contrast <c1> and <c2>` — WCAG 2.1 AA/AAA checker with 1-click **Auto-Fix AA (4.5:1)** in the sidebar
  - `gradient <c1> and <c2>` — Interactive Linear, Radial, and Mesh gradient studio
  - `dark ui <accent>` — 6-token dark UI system with live OKLCH sliders
  - `skin tone` & `find my color season` — ITA° skin depth analysis + 3-step seasonal quiz
  - `inspire me` & `help [command]` — Curated color inspiration and interactive command guide
- **Accessibility & Export**: Protanopia, Deuteranopia, and Tritanopia color-vision simulation (for swatches, UI cards, and uploaded photos), Text-on-Image Scrim Checker, and exports for **CSS Variables, SCSS, Tailwind Config, SVG, JSON, PNG Card, and Shareable URLs**.
- **Hybrid Aurora Console UI + PWA**: Reactive `--prism-accent` ambient glow, live top telemetry strip, floating pill composer with `/` and `Ctrl+K` shortcuts, and offline Service Worker support.

## Project Structure

```text
chroma-analyst/
├── index.html                  # App shell, UI controllers & PWA registration
├── style.css                   # Hybrid Aurora Console styling
├── colorEngine.js              # CIELAB K-Means++ ML, OKLCH, ΔE00, WCAG & CVD math
├── chatBrain.js                # Intent parser, command router & palette generators
├── manifest.json               # PWA manifest
├── sw.js                       # Offline Service Worker
├── package.json                # ES module config & test script
├── tests/
│   └── run-tests.mjs           # Automated Node unit & command tests
└── .github/workflows/
    └── site-checks.yml         # CI: HTMLHint, JS syntax checks & unit tests
```

## Local Development & Testing

Because the app uses native ES modules (`<script type="module">`), serve it over a local HTTP server rather than `file://`:

```bash
npx serve .
```

Run the automated test suite (Node.js 18+):

```bash
npm test
```

## Deploying to GitHub Pages

1. Push this repository to GitHub (on `main`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. GitHub Actions will automatically run `Site Checks` on every push and pull request.
