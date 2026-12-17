# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# portfoolio v2 — Mirko's Portfolio (product/corporate version)

## Context
Senior UX Designer @ Remedy Entertainment. v2 = product-centered, corporate redesign of the live portfolio (`../portfoolio`, mirkoaus.com). Audience: product/SaaS hiring managers. `PLAN.md` describes v1 and is historical.

**Git: v2 is live.** `origin/main` deploys to mirkoaus.com via GitHub Pages. Work on `wip`; going live = fast-forward `main` to `wip` and push. Push `wip` freely; push `main` only when the user says to go live. Git has no stored creds: push with `git -c "credential.helper=" -c "credential.helper=!gh auth git-credential" push`.

## Site Goals
- Editorial + product-designer feel, NOT SaaS: square corners, no pills, big type, italic pull quotes, numbered figures. Tasteful motion: one hero moment, nothing gratuitous
- Smart microinteractions that answer user actions
- Fast, lightweight, zero runtime deps

## Development
No build step. Serve with any static server:
```
npx serve .
# or VS Code Live Server
# or python -m http.server 8080
```
**Caching gotcha:** `python -m http.server` sends no Cache-Control, so browsers heuristically cache ES modules and can mix a new `main.js` with a stale `router.js` etc. → import error → nothing JS-rendered (work, matrix, about, images). After JS edits, hard-reload (Ctrl+Shift+R), or use a server that sends `Cache-Control: no-cache`. Same risk for ~10 min after a GitHub Pages deploy (max-age=600) when module exports change.

Runtime dep: GSAP 3.15.1 (core + ScrollTrigger + ScrollSmoother, GreenSock standard no-charge license), self-hosted in `js/vendor/` as classic `defer` scripts loaded before `main.js` (no CDN, no CSP change). Font: Aus Sans (Mirko's own typeface, OFL; static 400 + 700 + italics, no medium: `font-weight: 500` renders as 400) self-hosted as WOFF2 in `assets/fonts/aus-sans/` with OFL.txt; source/build in `../aus-typeface/aus_sans-serif`. Old Geist files remain in `assets/fonts/geist/` unused. Headlines use a licensed serif (`'Serif'` family, upright only; source `serif-variable.woff` is NOT loaded: shipped as static 400 + 500 instances, Latin subset, WOFF2 `serif-400/500.woff2`, built with fontTools varLib.instancer + subset; 400 preloaded. Add a weight = build another instance) via `--font-display` on hero/section/case titles, case headings, pull quotes, card titles, results, tools list, footer email; Aus Sans for body/UI. Old PP Neue Montreal OTFs remain in `assets/fonts/pp-neue-montreal/` unused. TODO notes in content JSON (`todo` fields) render only on localhost.

## Stack
- Pure HTML5 + CSS3 + Vanilla JS (ES modules)
- GSAP (self-hosted) for scroll easing + reveals; native View Transitions, IntersectionObserver, ResizeObserver, `<dialog>`
- No framework, no bundler required

## Code Conventions
- **Files:** kebab-case (`about-section.js`, `hero.css`)
- **CSS:** Custom properties for all tokens; BEM-lite class naming (`.block__element--modifier`)
- **JS:** ES modules, no classes unless necessary, functional + composable
- **HTML:** Semantic elements, minimal nesting
- **Indent:** 2 spaces
- **Quotes:** double in HTML, single in JS/CSS

## Commit Style
Ultra-concise. Grammar optional. Examples:
- `add hero scroll anim`
- `fix nav mobile breakpoint`
- `perf: lazy load project imgs`

## Design Skills (mandatory)
Every design, UI, CSS, layout, typography, motion or visual task in this project goes through the design skills. No exceptions, including small tweaks.
- **`/impeccable` + `/frontend-design`: invoke both via the Skill tool before touching any HTML/CSS/JS that affects how the site looks or behaves.** Load them at the start of the task, not after the first edit.
- Pick the matching `/impeccable` command for the job: `critique` to review, `typeset` / `layout` / `colorize` for refinements, `animate` / `delight` for motion, `polish` before shipping, `audit` for a11y/perf/responsive, `clarify` for copy, `document` to refresh `DESIGN.md`. Redesigns and new surfaces go through `/impeccable` (new-work flow), never freehand.
- `PRODUCT.md` (users, purpose, positioning) and `DESIGN.md` (tokens, components, visual rules) are the source of truth. Read them first; update `DESIGN.md` with `/impeccable document` after any durable visual change.
- The Site Goals and rejected-idea lists in this file bind the skills: the skills never override them. Where a skill's default taste conflicts with this file or an explicit user pin, this file and the user win.
- Verify visual work with a real browser render (desktop 1440, phone 390) before calling it done, using the skill's own capture step. Playwright (Firefox only) is installed.
- Exceptions: pure content/JSON edits, git operations, and non-visual bug fixes with no style or layout impact.

## Claude Interaction Style
- **Always load the `caveman` skill at the start of every conversation in this project.**
- Short, direct responses
- No filler, no preamble
- Sacrifice grammar for concision
- Ask before adding deps or new files
- Prefer editing existing files over creating new ones
- Auto-commit + push after substantial changes (concise message per Commit Style). Skip for tiny WIP edits or when explicitly told to hold.

## Code Intelligence

Prefer LSP over Grep/Glob/Read for code navigation:
- `goToDefinition` / `goToImplementation` to jump to source
- `findReferences` to see all usages across the codebase
- `workspaceSymbol` to find where something is defined
- `documentSymbol` to list all symbols in a file
- `hover` for type info without reading the file
- `incomingCalls` / `outgoingCalls` for call hierarchy

Before renaming or changing a function signature, use
`findReferences` to find all call sites first.

Use Grep/Glob only for text/pattern searches (comments,
strings, config values) where LSP doesn't help.

After writing or editing code, check LSP diagnostics before
moving on. Fix any type errors or missing imports immediately.

## Performance Rules
- No unused CSS/JS shipped
- Images: WebP, lazy loaded. Covers have `widths: [800, 1280, 1920]` in data.json → `img()` builds srcset (smaller files = src with `-1920` dropped + `-{w}`, e.g. `alanwake-cover-800.webp`); `frameMedia(m, sizes)` takes per-use `sizes`. New cover = make 800/1280 variants (PIL, WebP q80)
- Animations: `will-change` only when needed, prefer `transform`/`opacity`
- Respect `prefers-reduced-motion`

## Architecture

### File Structure
```
index.html              — SPA shell: nav, hero (static), section containers, case-study view, lightbox, footer
css/style.css           — Tokens, base, nav, hero, overview, work, toolkit, freelance, about, footer, lightbox
css/project-page.css    — Case study page
js/main.js              — Orchestrator: init, email decode/copy, nav state, view transitions, routing
js/router.js            — Hash routing (#/work/{id}); everything else = index
js/motion.js            — GSAP layer: ScrollSmoother, scroll in/out reveals, scroll helpers
js/vendor/              — gsap.min.js, ScrollTrigger.min.js, ScrollSmoother.min.js, SplitText.min.js (DrawSVGPlugin.min.js unused, not loaded)
js/content.js           — Fetches data.json, renders index sections; shared helpers (isDev, todoNote, frameMedia)
js/hero.js              — Hero headline line-mask reveal (keeps footnote markup)
js/project-page.js      — Case study: fetch/cache content/{id}.json, render, compare slider, pan, zoom
js/gallery.js           — <dialog> lightbox (freelance strip + case study images)
content/data.json       — work (companies → projects), toolkit, freelance, about
content/{id}.json       — Case study: meta, hero, sections[{stage, heading, body, pull?, media?, compare?}], results, todo
```

### Key Patterns
- **Scroll (js/motion.js):** ScrollSmoother on `#smooth-wrapper > #smooth-content` (smooth 0.8s, wheel only, touch native). Nav, lightbox stay outside (nav is `position: fixed`). Always scroll via `getScrollY / scrollToY / scrollToEl` (handles smoother or native); in-page `#anchor` clicks are intercepted and eased; route swaps call `refresh()` before jumping. Scroll in/out: `reveal(root)` gives every REVEAL unit (leaf-level, never nested; project cards animate per part — image, meta, title, summary, CTA — while the card frame stays put; strokes are borders on the units that own them) two scrubbed ScrollTriggers: rise 40px + fade in across the bottom 15% of the viewport (entrance clamp()ed so end-of-page units finish), drift 40px up + fade out across the top 15% (exits not clamped) (SHIFT/EDGE in motion.js). Scroll-linked, both directions. Mobile (<900px): no reveals at all, content is just there (scrubbed tweens lagged behind iOS compositor scroll; timed entrances removed for speed); `ignoreMobileResize` on. `prune()` kills triggers of removed nodes. On page swaps `settleVisible()` forces a synchronous ScrollTrigger.update() so scrubbed states are current when the view transition captures (otherwise the image morph lands off and snaps); `.case__hero` is not a reveal target (it arrives via the morph). Reduced motion or missing GSAP → native scroll, no reveals.
- **Nav back link (motion.js `dockBack`):** in project view '← All work' (`.nav__back`, absolutely positioned in the fixed nav at the content's left edge) starts down in the page at `.case__dock` and travels up with the scroll; when it reaches the nav row it docks instead of sliding under the bar, and the name (`.nav__brand`, x via GSAP) slides right to make room just before it docks. Scrubbed both ways; undocked/reset on leaving the project. No GSAP → link stays in the bar, name has a fixed margin.
- **Text button hover/press (CSS only, style.css):** no underlines (hand-drawn squiggles + straight hairline rejected), except the card CTA label: plain 2px underline, body size like the summary, no size change on hover (rejected). Hover/focus: colour dims to 60% (`color-mix` with currentColor). Press (`:active`): `scale: 0.95` in 0.08s, springs back via `--ease-spring`. `scale` property, not `transform`, so GSAP reveal/dock transforms don't clash; press rule is `!important` because GSAP writes inline `scale: none` on elements it transforms. Applies to nav links, Contact, '← All work', footer email, card CTA (card is the trigger), next-case title. Scale off under reduced motion.
- **Section heads:** title left, intro right-aligned in the right column on desktop (stacked, left-aligned on mobile).
- **Layout:** the whole folio is one centred `.sheet` (max content + gutters), no border, on a plain white page; footer is a floating black card (inset by the gutter, equal 120px white space above and below, no shadow; `.sheet` is `display: flow-root` so the bottom margin is scrollable). No footer bg animation (scroll-driven bleed to the screen edges tried and removed). Nav dark tint (`.nav__blur::after`) uses `--footer-bg`, not `--ink` (light in dark mode → grey band). Project cards: hairline frame, image edge to edge on the left (7fr), compact text panel right (5fr, hairline divider): meta 'role, years' + title + summary at top, CTA pinned to the bottom; hover only darkens the card's frame (no dimming of other cards, no title animation).
- **Hero:** headline only, whitespace-led, sits at the bottom of the first screen (flex-end). Load gate: blank paper until Aus Sans + Serif 400 are loaded (hero.js `revealHeadline`, `.is-booted`), then nav, hero sub line and stats strip fade in together (400ms, after a 800ms delay) once the headline starts moving; the rest of the page (work, tools, freelance, about, footer) fades in 1s after boot (400ms fade). The fades are CSS animations that play once: hero.js adds `.is-settled` 1.6s after boot and the CSS drops them (display none → block restarts animations, which blanked the work section when returning from a case). No spinner. 3s CSS fallback if JS never runs. Rejected and removed (don't reintroduce): Figma bounding box, dot grid, game input prompts, rotating hero images, per-letter animation, 4-col facts grid, byline + 'Selected work' index block, dateline ('Folio 2026 / Updated <month>'), 'Across projects' (Approach) section + nav link, footnote markers/notes, Work year timeline.
- **Index sections:** Work = company groups (head: company name + period only, same type; period in --ink-4) with project cards (meta 'role, years' styled like the summary; years optional: no `period` on Cleveron + Evocon projects, the company head already shows it); hovering a card dims the others (text + images) and nudges its title (CSS `:has`). Dark footer where the email itself is the copy button. Nav Contact scrolls to footer (no hash; `#contact` would be parsed as a route).
- **Cards:** frame label (title + period) above image; hover = label tint + slight image zoom. No outlines/handles.
- **Case study structure:** stages Context → Challenge → per-project work stages (named for their contents, e.g. Product / Brand; never generic "Approach") → Outcome, Results block, next-project link. No TOC (removed): body is a 3fr/9fr grid with content in the right column, left column empty.
- **Hero headline reveal (hero.js `revealHeadline`):** GSAP SplitText, one fixed hand-set SCRIPT (no randomness). Every piece except 'I' starts nudged ('understand' is split into 'under' + 'stand'; 'design' moves left first, then swoops down) (x in em, y in line heights) and travels home in 2 steps — step 1 resolves one axis (power3.out), step 2 the other (power3.inOut) — each with its own start/durations so nothing is synchronized. Bigger entrances: 'ex', 'products', 'design' drop in from above (no sideways starts: ex/products sit side by side and collided). 'that' (line 2 start) slides in from the left as one piece (on screen); 'people' gets a small nudge from below right, clear of it; 'under' and 'enjoy.' rise from below the screen (`edge` field). Headline size (7.64cqi) makes line 2 span the measure exactly: re-measure if copy changes. Wrapped headline (<900px, hero.js `wrappedMove`): rows vary with width, so each piece's move comes from its row spot: row start in from left, row end in from right (0.8em, clipped), middle pieces small vertical nudge (0.3 line); nothing travels far. Every moving piece fades in (0.25s, power1.out) as its move starts; nothing else fades. Unsplit glyph positions are measured first and split letters land on their kerned spots, so `split.revert()` is pixel-identical. Ember mesh is parked behind `MESH = false`.
- **Hero gradient (parked):** a true mesh gradient (WebGL2, hero.js `startMesh`): 4×4 ember colour vertices, Catmull-Rom interpolated, vertices drifting via a smooth warp field. Canvas sits over the headline with `mix-blend-mode: lighten` inside an isolated `.hero` (paper bg), so colour only shows on the dark letters; all channels capped ≤0.95 so paper never tints. After ~1.7s the shader sweeps ink in (soft front, top line first, sine ease, 2.6s), then the canvas removes itself. No WebGL2 / reduced motion → plain ink. Parked idea: mesh bloom *behind* the hero.
- **Nav:** transparent + backdrop blur only (no fill); `.is-on-dark` flips to light text when the footer is under it (IO band at top).
- **Motion:** hero headline lines rise from masks (hero.js `revealLines`, measured after fonts load, original markup restored after; title is a flex column while revealing so collapsed margins don't shift spacing), then notes + facts rise; section titles reveal via scroll-driven CSS (`animation-timeline: view()`, progressive). No per-letter effects (user found them cheap). All off under reduced motion.
- **Video:** former GIFs are MP4 + `-poster.webp` (`video`/`poster` fields in JSON). `media()` helper in content.js; IO plays only on-screen loops, never with reduced motion. Lightbox handles video.
- **Fonts:** WOFF (book, medium, italic) built from the OTFs with fontTools. WOFF2 needs `brotli` (not installed).
- **Media:** `media` array renders count-aware grid (n1–n4). `wide: true` = horizontal pan strip. `compare: {before, after}` = range-driven slider.
- **Transitions:** View Transitions API morphs clicked card image → case hero (`view-transition-name: project-media`) and back. Falls back to instant swap; skipped on reduced motion.
- **Prefetch:** case JSON fetched on card hover.
- **Email:** base64 `data-c`/`data-d` decoded at runtime; copy button with confirmation + live region.

### Design Tokens (`css/style.css :root`)
- Color (dark mode: near-black paper `#0a0b0d`, footer card pure black): `--paper` (white), `--canvas` (surround, white), `--surface`, `--ink`, `--ink-2/-3/-4` (-4: faintest, large type only), `--line`. Accent = Ember: `--accent #e2452b` (fills, rules, large text), `--accent-ink #b8321c` (small text, AA). Gradient palette `--ember-oxblood/-amber/-blush`. No blue (user: "feels Facebook").
- Type: `--font` Aus Sans (body/UI), `--font-display` 'Serif' (headlines); scale `--text-sm` … `--text-display`
- Space: 8px base `--space-2xs` … `--space-2xl`; layout `--max 1280px`, `--gutter`, `--nav-height`
- Motion: `--ease-out`, `--ease-spring`, `--duration-fast/base/slow`

## Status
v2 redesign implemented. Open: confirm tools list + metrics (see TODO notes on localhost), convert large PNGs to WebP.
