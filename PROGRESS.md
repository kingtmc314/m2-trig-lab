# Build status (final)

Project: Vite 7 + React 19 + Tailwind v4 + KaTeX 0.16 + Canvas 2D.
Repo: `kingtmc314/m2-trig-lab` · GitHub Pages.
Live: https://kingtmc314.github.io/m2-trig-lab/ (source: `gh-pages` branch, root).

## Delivered
- Six modules wired in `src/modules/registry.jsx`: unit circle, transformations, compound angle,
  superposition, limit, exam studio.
- Bilingual shell (`src/i18n/LanguageContext.jsx`), desktop rail + mobile tabs, prev/next footer.
- Exact-value engine (`src/lib/exact.js`), Plot drawing layer (`src/lib/plot.js`),
  DPR-aware `useCanvas` hook.
- README, TODO, QA sweep script.

## QA evidence
- `tests/sweep.py` at 1280×900: all six modules and four exam sub-tabs, every range slider,
  step navigation, presets, P drag, EN/ZH switch.
- Results: 0 `.katex-error`, 0 console/page errors, no horizontal overflow.
- 390×844 pass: no horizontal overflow; compact canvas labels on narrow widths.
- `npm run build` succeeds (625 kB JS, 192 kB gzip; chunk-size warning only).

## Notes
- Canvas text must never receive LaTeX; use `piText` / plain Unicode instead.
- Module 1 uses short canvas labels when width < 430 px.
- Module 6 general-solution graph skips the duplicate π/2 root label because the axis already labels it.
