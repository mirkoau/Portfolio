# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Product/SaaS hiring managers and design leads evaluating a senior UX designer. They skim first, then read one or two case studies to judge decisions, rigor and outcomes. (Confirmed.)

## Product Purpose
Personal portfolio (mirkoaus.com, v2) of Mirko, Senior UX Designer at Remedy Entertainment. Shows selected work as case studies so the right people reach out. Success: a hiring manager understands the work and contacts Mirko.

## Positioning
Games UX depth meets product thinking: craft from shipping game UI at Remedy applied to product/SaaS problems. (Confirmed.)

## Operating Context
Static site on GitHub Pages (`origin/main` deploys; work happens on `wip`). Single-page app with hash routes (`#/work/{id}`). Content lives in `content/data.json` and `content/{id}.json`. No build step.

## Capabilities and Constraints
- Pure HTML/CSS/vanilla JS (ES modules); runtime dep is self-hosted GSAP only; no framework, no bundler. Ask before adding deps or new files.
- Fonts self-hosted: Geist (body/UI), licensed serif (headlines).
- Fast and lightweight; images WebP and lazy loaded; respects `prefers-reduced-motion`.
- Inferred from CLAUDE.md, not re-confirmed: editorial feel, not SaaS (square corners, no pills, big type, italic pull quotes, numbered figures); no blue; rejected ideas listed in CLAUDE.md must not be reintroduced.

## Brand Commitments
Name: Mirko. Accent is Ember (`--accent #e2452b`). Plain white page, black floating footer.

## Evidence on Hand
Real case studies in `content/*.json` (e.g. evocon, fbc, cleveron) with images/video under `assets/`. Metrics and tools list still have open TODO notes: do not fabricate.

## Product Principles
- Case studies lead; the site frames the work and recedes.
- Editorial and product-designer, not SaaS template.
- Motion is tasteful: one hero moment, microinteractions that answer user actions.
- Fast and lightweight over clever.

## Accessibility & Inclusion
Reduced-motion honoured everywhere; AA contrast for text (`--accent-ink` for small text).
