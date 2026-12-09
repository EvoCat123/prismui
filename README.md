# PrismUI — Glass & Light Studio

**Design frosted glass, light and animated mesh backdrops with your thumb — then copy production-ready CSS, Tailwind or CSS variables in one tap.**

**Live:** https://evocat123.github.io/prismui/ · best on a phone · *Add to Home Screen* works

---

## The problem

Glassmorphism looks simple and isn't. `backdrop-filter`, surface opacity, saturation, hairline borders, rim
light, grain and shadow all interact, and the only way to tune them is edit → save → reload, over and over. And
it's easy to ship glass that looks great and fails text contrast.

## What PrismUI does

- **Live 3D stage.** A real glass prism splits a beam of light into your palette; the colour flows behind a
  glass specimen you can tilt with your finger or your phone's gyroscope. The specular sheen and rim light follow
  the tilt.
- **Four real components.** Preview your glass on a Credit Card, Music Player, Login Card or Action Pill.
- **Tactile controls.** Glass (blur, opacity, saturation, border, radius, tint, text colour), Light & 3D (tilt,
  sheen, grain, shadow) and Mesh (3-colour palette, flow speed, dark/light stage).
- **Live WCAG contrast badge.** AAA / AA / AA Large / Fail with the ratio, updated as you design.
- **One-tap export.** Pure CSS, Tailwind arbitrary values, or CSS variables — generated from the same tokens that
  style the preview, so what you copy is what you see (including `-webkit-backdrop-filter` for Safari).
- **Six curated presets + Shuffle.** Shuffle only draws from hand-picked palettes, so it never makes mud.
- **Share links.** The entire design is encoded in the URL — anyone who opens it sees exactly your glass.
- **Saved recipes.** Bookmark designs locally (localStorage). No account, no backend.
- **Build specs in-app.** Tap the info button for the stack, architecture and controls.

## Tech stack

| | |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build | Vite (static output, `base: './'`) |
| Styling | Tailwind CSS v4 + hand-written CSS for the glass |
| 3D | three.js — `MeshPhysicalMaterial` with transmission + dispersion, custom GLSL for mesh, beam and light fan |
| Fonts | Inter, Space Grotesk, JetBrains Mono (self-hosted via Fontsource) |
| Hosting | GitHub Pages via GitHub Actions |
| Backend | None — 100% client-side, no external APIs |

## Architecture

```
src/
├── App.tsx              # state: config, specimen, recipes, toasts
├── lib/
│   ├── config.ts        # GlassConfig type, slider ranges, sanitising, WCAG contrast
│   ├── presets.ts       # 6 presets + curated-palette randomiser
│   ├── codegen.ts       # config → tokens → CSS / Tailwind / CSS variables
│   ├── color.ts         # hex/rgb, mixing, luminance, contrast ratio
│   └── persist.ts       # share links, localStorage, clipboard fallback
├── stage/
│   ├── PrismScene.ts    # three.js scene: mesh shader, prism, beam, light fan
│   ├── Stage.tsx        # canvas host, tilt input (pointer + gyro), specimen, badge
│   └── Specimens.tsx    # Credit Card, Music Player, Login Card, Action Pill
├── deck/                # control deck: presets, tabs, sliders, code panel
└── ui/                  # logo, icon button, specs modal
```

**Performance.** A single `requestAnimationFrame` loop drives both the WebGL scene and the specimen tilt. Tilt is
written straight to CSS custom properties on a ref, so React never re-renders at 60fps. Device pixel ratio is
capped at 1.75, the mesh is one full-screen shader, and the scene falls back to a CSS gradient if WebGL is
unavailable. `prefers-reduced-motion` calms the motion.

**Robustness.** Every input from outside (share links, localStorage) goes through `sanitize()`, which clamps every
number and validates every colour — a broken or hand-edited link can't crash the app. Clipboard, gyroscope and
storage all fail quietly with a helpful toast.

## Run it locally

```sh
npm install
npm run dev       # open the Network URL on your phone (same Wi-Fi)
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes `dist/` to GitHub
Pages. One-time setup: **Settings → Pages → Source: GitHub Actions**.
