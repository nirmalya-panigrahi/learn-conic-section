# Conic Studio

![React](https://img.shields.io/badge/React-19-0F172A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-7-1D4ED8?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0EA5E9?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-Vitest_%2B_RTL-047857)
![License](https://img.shields.io/badge/License-Apache_2.0-64748B)

A calm, plain-UI interactive geometry notebook for learning **conic sections** one concept at a time. Opening on an **interactive moving-plane double-cone hero view** with a live 2D cross-section inset, it covers **50 Olympiad-level concepts** across **Circles (9), Parabola (8), Ellipse (10), Hyperbola (9), and Projective (14)** — built from the corrected `v2.2-imo-complete` specification and typeset with `STIX Two Text`.

## Architecture

```mermaid
flowchart TD
    Hero[HeroExplodedView<br/>moving plane & live 2D inset] --> ConeMath[src/lib/coneSlice.ts]
    Hero --> App[src/App.tsx]
    PySpec[build_spec_27cfcee5.py] --> Spec[conics_course_spec_v2.2.json]
    Spec --> Loader[src/data/content.ts<br/>50 curated Olympiad concepts]
    Loader --> App
    App --> MathFmt[MathText & mathFormat.ts<br/>STIX Two Text typesetting]
    App --> Nav[useConceptNavigation<br/>hero & hash routing · arrows]
    App --> Header[Header<br/>5 sections + Contents]
    App --> Drawer[ContentsDrawer<br/>search & empty state]
    App --> Stage[ConceptStage<br/>ErrorBoundary · toolbar · readouts]
    App --> Panel[ConceptPanel<br/>controls · collapsible notes · prev/next]
    Stage --> Registry[VisualizerRegistry<br/>50 diagrams]
    Registry --> Families[Circle · Parabola · Ellipse · Hyperbola<br/>Foundation · ExtraCurve · Olympiad]
    Families --> Geo[src/lib/geometry.ts & viewport.ts]
```

## Features

- **Moving-Plane Conic Hero Page** — Sweep a single translucent slicing plane through a double cone (`0°` to `90°`, slider or Play/Pause) to watch circle, ellipse, parabola, and hyperbola intersections update in 3D alongside a true-aspect-ratio 2D cross-section inset ("as seen in the plane").
- **Publication-grade math typography** — Formats multiplication (`·`), exponents, subscripts, chords, Greek letters, primes, and relational symbols across every page using `STIX Two Text`.
- **Name and description first** — Every concept screen opens cleanly with its title, section index, difficulty level, and precise theorem statement above the interactive figure.
- **50 interactive Olympiad visualizers** — Includes all core INMO/IMO pillars: radical axes, inversion, Steiner's porism, Brocard, Pascal/Brianchon, Simson/Steiner, Butterfly Theorem, Monge–d'Alembert, Feuerbach, optical reflections, Frégier points, Lambert circumcircles, Poncelet's porism, elliptic billiards, Apollonius normals, Marden foci, rectangular hyperbolas, Ivory's theorem, support functions, Vieta jumping (IMO 1988 P6), La Hire reciprocity, Chasles–Steiner, Carnot, Desargues Involution Theorem (DIT), conic pencils, and isogonal conjugation of inconics & circumconics.
- **Fast navigation & search** — Return to the cone-slicer hero via `Conic Studio`, jump between the 5 sections in the top bar, step with `Previous`/`Next` or arrow keys, bookmark `#<section>/<id>`, or search all 50 concepts in `Contents`.

## Local Development

```bash
npm install
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production static bundle into `dist/` |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npm test` | Run Vitest unit and integration test suite |
| `npm run test:watch` | Run Vitest in watch mode |

## Deployment

Push to `main` to trigger `.github/workflows/deploy.yml`, which typechecks, runs tests, builds with `VITE_BASE_PATH=/<repo>/`, and publishes `dist/` to GitHub Pages.
