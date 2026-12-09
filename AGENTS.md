# AGENTS.md — PrismUI Building Guide

Read this before building anything. It says **what to build, in what order, and the rules every piece must follow.**

PrismUI is a mobile-first studio where developers design frosted glass, lighting and animated mesh backdrops with
their thumb, then copy clean CSS / Tailwind / CSS Variables. It's a 2-day school competition build, hosted on
GitHub Pages and **judged on phones**.

## How it's scored (keep this in mind for every choice)

| Points | What judges check | What it means for us |
| --- | --- | --- |
| 30 | Functionality | Zero crashes, zero dead buttons. Fewer features that all work beat many half-done ones. |
| 25 | Utility & Concept | The exported code must be real, correct and paste-ready. |
| 25 | Visual Design | Must look like an Apple / VisionOS / Linear app **within 3 seconds on a phone**. |
| 20 | Build & Deployment | Clean repo, clear README, live GitHub Pages link that works on mobile. |

## Build order (do them in this order — each step leaves the app shippable)

1. **The wow stage.** Moving mesh-gradient backdrop + one glass card that tilts when you drag your finger, with a
   light sheen that follows the tilt. If the app only had this, it should already impress.
2. **Deploy it.** Set up GitHub Pages (`base: './'` + `.github/workflows/deploy.yml`) and open the live link on a
   real phone. Deploy early so the 20 deployment points are never at risk.
3. **Glass controls.** Blur, opacity, saturation, border, corner radius — sliders that change the card live.
4. **Code export.** Code tab with Pure CSS / Tailwind / CSS Variables and a Copy button with a checkmark. This is
   the "utility" — the reason the app exists.
5. **Presets.** The 6 curated themes in a swipeable strip, plus Randomize (curated palettes only, never muddy).
6. **The rest of the studio.** Light & 3D tab, Mesh tab (3 colours, speed, dark/light), the 4 specimen components
   (Credit Card, Music Player, Login Card, Action Pill), live WCAG contrast badge.
7. **Extras, only once 1–6 are solid.** Share link (config in the URL), saved recipes (localStorage), Specs modal,
   phone gyroscope tilt (with iOS permission + fallback), PWA manifest + icon.

Never start a step while an earlier one is broken.

## Always rules (every feature, every time)

**Phone first**
- Design at **390px wide first**, then make it scale to desktop (side-by-side stage + controls).
- Use `dvh` units and safe-area insets; nothing hidden behind the notch or home bar.
- Touch targets at least 44px. Sliders must be easy to drag with a thumb.
- No horizontal page scroll, ever.

**Smooth**
- 60fps on a mid-range phone. Animate with `transform` / `opacity`; drive per-frame tilt and mesh motion with
  refs + `requestAnimationFrame`, **not** React state re-renders.
- Keep the mesh canvas cheap (draw at low resolution and let CSS scale it up).
- Respect `prefers-reduced-motion`.

**Never broken**
- Every button does something visible. No placeholder buttons — if it isn't built, it isn't on screen.
- Anything that can fail (clipboard, gyroscope, localStorage, bad share links) is wrapped and falls back quietly.
- No console errors.

**Looks premium**
- Obsidian studio `#06080F`, hairline borders `rgba(255,255,255,0.08)`, colours defined once as tokens.
- Fonts: Space Grotesk / Inter for UI, JetBrains Mono with `tabular-nums` for numbers and code.
- Icons are SVG (lucide-react). **No emoji, no purple-gradient AI slop, no lorem ipsum.**
- Opens straight into the studio. No landing page, no login, no splash screen.
- Every press has feedback (scale/opacity on tap, checkmark on copy, toast on save/share).

**Real output**
- Exported code must produce the same look as the preview when pasted into a blank page. Include
  `-webkit-backdrop-filter` for Safari.

## Definition of done (check before every commit)

- [ ] Works at 390px wide and on desktop
- [ ] Tested on a real phone (or phone-size browser) — tap every button
- [ ] No console errors, `npm run build` passes
- [ ] Still smooth (no stutter when dragging the card)
- [ ] Nothing ugly: spacing even, text readable, nothing cut off

## Stack & commands

Vite + React + TypeScript + Tailwind CSS. 100% static, no backend, no external APIs.

```sh
npm install        # once
npm run dev        # local dev server (open the network URL on your phone)
npm run build      # production build into dist/
npm run preview    # preview the built site
```

## Repo hygiene

- Small commits with clear messages ("Add blur slider", not "stuff").
- Keep `README.md` up to date: what it is, live link, features, how it's built, how to run it.
- Don't commit `node_modules`, `dist`, or secrets.
