---
name: Mirko Aus Portfolio v2
description: A product designer's folio that lets the work speak: white sheet, big quiet type, one ember accent.
colors:
  paper: "#ffffff"
  ink-graphite: "#16181d"
  slate: "#4a505c"
  fog: "#6b7180"
  pewter: "#8b919c"
  hairline: "#dfe2e7"
  hairline-strong: "#c9cdd5"
  ember: "#e2452b"
  ember-ink: "#b8321c"
  oxblood: "#7a1f1a"
  amber: "#f2a541"
  blush: "#f6c9bc"
  graphite-paper-dark: "#0a0b0d"
  graphite-surface-dark: "#111317"
  footer-light-dark-theme: "#eceef2"
  on-ink: "#ffffff"
  on-ink-soft: "#a9afba"
typography:
  display:
    fontFamily: "Serif, Aus Sans, system-ui, sans-serif"
    fontSize: "max(2.75rem, 7.64cqi)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Serif, Aus Sans, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.1rem + 3.6vw, 4.25rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Serif, Aus Sans, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 1.2vw, 2.375rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  lead:
    fontFamily: "Aus Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Aus Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Aus Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.45
rounded:
  none: "0"
  tag: "2px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "64px"
  2xl: "120px"
  gutter: "40px"
components:
  project-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.slate}"
    rounded: "{rounded.none}"
    padding: "24px 40px 24px 24px"
  project-card-hover:
    backgroundColor: "#f3f3f4"
  stat-cell:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-graphite}"
    rounded: "{rounded.none}"
    padding: "16px 24px"
  footer-card:
    backgroundColor: "{colors.ink-graphite}"
    textColor: "{colors.on-ink}"
    rounded: "{rounded.none}"
    padding: "120px 64px 40px"
  nav-link:
    textColor: "{colors.slate}"
    typography: "{typography.body}"
  nav-link-active:
    textColor: "{colors.ink-graphite}"
  inspect-row:
    textColor: "{colors.ink-graphite}"
    typography: "{typography.label}"
    padding: "10px 0"
  button-ghost:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-graphite}"
    rounded: "{rounded.none}"
    height: "40px"
    padding: "0 18px"
---

# Design System: Mirko Aus Portfolio v2

## Overview

**Creative North Star: "The Confident Folio"**

A senior product designer who is sure of the work and does not need to decorate it. The page is one white sheet; the projects, figures and a few large words carry everything. Nothing is there to impress on its own: type is big because it is clear, motion happens once because once is enough, and the single warm accent is spent where a reader needs to look.

It reads as editorial and product-minded, not as software marketing. The serif speaks in headlines, pull quotes, card titles and the email address; Aus Sans does the working. Figures are numbered like a spec, captions are italic, and metadata sits in an inspect-style table beside the title.

It explicitly rejects the SaaS-landing look (pills, gradient washes, glass, floating shadows), the portfolio-template look (rotating hero imagery, dot grids, bounding-box overlays), and anything that performs cleverness at the cost of the work.

**Key Characteristics:**
- One white sheet, one centred column, no boxed backgrounds
- Square corners, hairline frames, no shadows
- Big serif headlines paired with a plain grotesque body
- Ember as the only chroma; no blue
- One hero moment, then restraint

## Colors

A near-neutral graphite and white palette, with a single warm accent that appears on fills, rules, the pull-quote mark and the focus ring.

### Primary
- **Ember** (#e2452b): The accent. Fills, rules, large text, focus rings, the pull-quote mark, the scrollbar thumb while dragging. Wide-gamut screens upgrade it to P3 with the same lightness and hue.
- **Ember Ink** (#b8321c): The same hue darkened for small text on white (AA). Use it whenever the accent must be read at body size.

### Neutral
- **Paper** (#ffffff): The page and every surface. There is no tinted ground.
- **Ink Graphite** (#16181d): Headlines, body emphasis, borders on hover, the footer card.
- **Slate** (#4a505c): Body copy, summaries, inactive nav.
- **Fog** (#6b7180): Metadata, labels, captions (AA on paper).
- **Pewter** (#8b919c): The faintest tone; large type only (3:1).
- **Hairline** (#dfe2e7) and **Hairline Strong** (#c9cdd5): Frame borders, dividers, the freelance scrollbar track.
- **Ink Graphite** (light theme) / **Footer Light** (#eceef2, dark theme): the closing card. It reverses with the theme, so it is always the one strong contrast block.

### Parked
- **Oxblood** (#7a1f1a), **Amber** (#f2a541) and **Blush** (#f6c9bc) are the ember gradient family, reserved for the parked hero mesh and not in current use.

### Dark theme
Graphite paper (#0a0b0d), surface (#111317), ink inverted to #eceef2, ember lifted to #e8513a with a lighter ember-ink (#f37a63) for AA. The footer card reverses: light (#eceef2) with graphite text (#16181d), secondary #4a505c and tertiary #5a606c.

### Named Rules
**The One Ember Rule.** Ember is the only chroma on the page and appears on a few things only. Never add a second accent, never blue.
**The Large-Only Pewter Rule.** The faintest grey (#8b919c) is 3:1 and belongs to large type only. Small text uses Fog or darker.

## Typography

**Display / Headline Font:** a licensed serif (served as `Serif`, static 400 and 500, Latin subset, WOFF2), with Aus Sans as fallback.
**Body / UI Font:** Aus Sans (Mirko's own typeface, OFL), static Regular 400 + Bold 700 with true italics, self-hosted WOFF2. No medium: weight 500 rules render in the 400 face.

The serif gives the page its confidence; Aus Sans keeps instructions and metadata out of its way. Only two serif weights exist on purpose: add a weight by building another instance.

### Hierarchy
- **Display** (400, max(2.75rem, 7.64cqi), 1.0, -0.03em): The hero statement only; sized so line two spans the measure exactly.
- **Headline** (500, clamp(2.25rem to 4.25rem), 1.0, -0.04em): Section titles and case headings.
- **Title** (500, clamp(1.75rem to 2.375rem), 1.1, -0.025em): Project card titles, tools list, results.
- **Lead** (Aus Sans 400, 1.25rem, 1.5): About text, section intros, case summaries.
- **Body** (Aus Sans 400, 1.0625rem, 1.6, measure under 75 characters): Running text. Case body is capped at 47ch.
- **Label** (Aus Sans 500 → renders 400, 0.875rem): Meta rows, captions, chips of information. Italic Aus Sans for figure captions.

### Named Rules
**The Two-Voice Rule.** The serif speaks (headlines, pull quotes, card titles, results, tools, the email). Aus Sans works (body, UI, labels). Never swap them.
**The Balanced Line Rule.** Headings use `text-wrap: balance`, prose uses `text-wrap: pretty`.

## Layout

One centred sheet at 1280px maximum with a 40px gutter (24px under 900px, 20px under 560px), on a white page. Sections are separated by generous vertical air (clamp 96–160px) instead of rules; no section pads its own bottom (the last company group and the toolkit add none), so each section's top air is the only gap before it; Tools, Freelance and About sit the same distance apart. Stats sit closer to Work (120px) and the footer card keeps 120px above and below. Spacing is an 8px scale: 8, 16, 24, 40, 64, 120.

Section heads put the title on top and the intro beneath it, left-aligned. Case studies use a 3fr / 9fr body grid with content in the right column and the left column empty. A project card is a 7fr image and a 5fr text panel. Breakpoints sit at 640, 700, 800, 900 and 1023px; the hero and cards go single-column at 900px.

On phones there are no scroll reveals: content is simply there. Under 560px the work list tightens: cards sit 16px apart (24px from 561px up), a company head sits 24px above its first card (40px) and each company group ends 40px below its last card (64px).

## Elevation & Depth

Flat. Depth comes from hairlines and tone. The only shadow in the system belongs to the lightbox image.

**Shadow Vocabulary**
- **Lightbox lift** (`0 30px 80px -30px rgba(22,24,29,0.35)`): The enlarged image over its veil. Nothing else.

### Named Rules
**The Flat Rule.** No card, button or panel casts a shadow. If something needs lifting, use a hairline or a tint.

## Shapes

Square. Frames, images, buttons and the footer card have 0 radius; tags use 2px. Frames are 1px hairlines that darken to graphite on hover. Coming-soon cards use a dashed hairline. The compare slider handle is the only circle.

### Named Rules
**The Square Rule.** No pills, no rounded cards. Round shapes are reserved for the compare handle.

## Components

### Navigation
Transparent with progressive backdrop blur and a faint paper tint, brand left, links right, Contact as plain text. Over the dark footer it flips to light text. In a case study the name moves right to make room for the "← All work" link. No fill and no border.

### Project Card
A hairline frame: image edge to edge on the left, a compact text panel on the right with a hairline divider. Role and years, title, summary at the top; a 2px-underlined "Read case study" with an arrow pinned to the bottom. Hover darkens the frame and tints the background 5%, and nudges the image 2.5%. Under 900px the card stacks (image above text, hairline between); under 560px its text panel pads 16px on all sides, the summary sits 8px under the title and the CTA 16px under the summary. Coming-soon cards are non-links with a dashed frame and a greyed cover.

### Stats Strip
Four equal cells in one hairline grid with number and label at body size.

### Company Head
Company name and period on one line at lead size in the same weight; the period in Fog.

### Tools and Skills
Tools set as large serif words with brand logos after the name; skills sit below in four labelled groups at body size.

### Freelance Strip
A horizontal strip of artwork at a common height, bleeding to the screen edge, with a 3px custom scrollbar (graphite thumb, ember while dragging). Each tile carries a hairline edge so white-backed artwork stays visible. Items open the lightbox.

### Footer Card
A floating card inset by the gutter (black in light theme, light in dark theme), with equal 120px white space above and below. The email is the copy button: a giant serif address that dims on hover and shows a "Copy" tag, swapping to "Copied".

### Case Study Parts
- **Inspect table:** Role, Timeline, Platforms, Scope as label and value rows between hairlines, a graphite rule on top.
- **Figure:** numbered "Fig. N" with an italic caption; wide figures pan horizontally; before/after uses a range-driven compare slider.
- **Pull quote:** serif with an ember opening quote mark.
- **Results:** serif title and a small description per row, between hairlines.
- **Next case:** a hairline card with the next project's image.

### Buttons
Ghost buttons (lightbox) are 40px high with a hairline border that darkens on hover. Text buttons dim to 60% on hover and press to a 0.95 scale, springing back.

## Do's and Don'ts

### Do:
- **Do** keep one white sheet, 1280px maximum, 40px gutter.
- **Do** set headlines in the serif and everything else in Aus Sans.
- **Do** use ember for fills, rules, large text and focus only; use Ember Ink (#b8321c) for small accent text.
- **Do** use 1px hairlines (#dfe2e7) for frames and let hover darken them to graphite.
- **Do** number figures ("Fig. 1") and caption them in italic.
- **Do** keep motion to one hero moment plus scroll-linked reveals, all off under `prefers-reduced-motion`.
- **Do** keep scroll reveals off below 900px.

### Don't:
- **Don't** add shadows, pills, rounded cards, glass or gradient washes.
- **Don't** introduce blue or a second accent.
- **Don't** reintroduce the removed ideas: Figma bounding box, dot grid, game input prompts, rotating hero images, per-letter animation, the byline index block, the dateline, the Approach section, footnote markers, the Work year timeline.
- **Don't** add a table of contents to case studies.
- **Don't** use generic stage names such as "Approach"; name stages for their contents.
- **Don't** set body text in the serif or headlines in Aus Sans.
