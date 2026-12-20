// Hero: headline line reveal + an animated mesh gradient that lives in the letters,
// then clears into ink.

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// ── Mesh gradient ─────────────────────────────────────
// A true mesh: 4×4 colour vertices, Catmull-Rom interpolated between them, vertices
// drifting over time. Rendered in WebGL2 on a canvas laid over the headline with
// mix-blend-mode: lighten, so colour only shows where the (dark) letters are.

const HOLD_MS = 1700;  // full colour before the ink sweep starts
const WAVE_MS = 2600;  // ink sweep duration (top line leads)

// Channels capped ≤ 0.95 so lighten never tints the paper background (white)
const C = {
  blush: [0.93, 0.68, 0.6],
  amber: [0.95, 0.65, 0.26],
  vermilion: [0.89, 0.27, 0.17],
  oxblood: [0.43, 0.09, 0.07],
  shadow: [0.16, 0.02, 0.02],
  highlight: [0.94, 0.8, 0.66],
};
// Top row first (flipped for GL, where y points up)
const GRID = [
  [C.blush, C.amber, C.vermilion, C.oxblood],
  [C.amber, C.highlight, C.vermilion, C.shadow],
  [C.vermilion, C.oxblood, C.amber, C.highlight],
  [C.oxblood, C.shadow, C.vermilion, C.amber],
];

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uWave;
uniform vec3 uC[16];
out vec4 outColor;

vec3 vtx(int x, int y) { return uC[clamp(y, 0, 3) * 4 + clamp(x, 0, 3)]; }

vec3 catmull(vec3 a, vec3 b, vec3 c, vec3 d, float t) {
  return 0.5 * (2.0 * b + (c - a) * t + (2.0 * a - 5.0 * b + 4.0 * c - d) * t * t
    + (3.0 * b - a - 3.0 * c + d) * t * t * t);
}

vec3 mesh(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  vec3 r[4];
  for (int j = 0; j < 4; j++) {
    int y = i.y - 1 + j;
    r[j] = catmull(vtx(i.x - 1, y), vtx(i.x, y), vtx(i.x + 1, y), vtx(i.x + 2, y), f.x);
  }
  return catmull(r[0], r[1], r[2], r[3], f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float t = uTime;
  // Vertices drift: a slow smooth warp moves where each pixel samples the mesh
  vec2 w = uv + 0.07 * vec2(
    sin(uv.y * 4.0 + t * 0.9) + sin(uv.x * 2.3 - t * 0.6),
    cos(uv.x * 3.3 - t * 0.7) + sin(uv.y * 2.7 + t * 0.5));
  vec3 col = clamp(mesh(clamp(w, 0.0, 1.0) * 2.999), 0.0, 0.95);

  // Ink sweep: soft front travelling left to right, top of the headline first.
  // Black + lighten = the letters' own ink shows through.
  float soft = 0.25, stagger = 0.35;
  float front = uWave * (1.0 + soft + stagger) - stagger * (1.0 - uv.y);
  float ink = 1.0 - smoothstep(front - soft, front, uv.x);
  outColor = vec4(mix(col, vec3(0.0), ink), 1.0);
}`;

function startMesh(hero, title) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false });
  if (!gl) return;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  gl.uniform3fv(gl.getUniformLocation(prog, 'uC'), GRID.slice().reverse().flat(2));
  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uWave = gl.getUniformLocation(prog, 'uWave');

  // Cover the headline (plus room above for the raised footnote markers)
  const place = () => {
    const h = hero.getBoundingClientRect();
    const r = title.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(title).fontSize) * 0.3;
    Object.assign(canvas.style, {
      left: `${r.left - h.left - pad}px`,
      top: `${r.top - h.top - pad}px`,
      width: `${r.width + pad * 2}px`,
      height: `${r.height + pad * 2}px`,
    });
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round((r.width + pad * 2) * dpr);
    canvas.height = Math.round((r.height + pad * 2) * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
  };

  canvas.className = 'hero__mesh';
  canvas.setAttribute('aria-hidden', 'true');
  hero.append(canvas);
  place();
  addEventListener('resize', place, { passive: true });

  const ease = (x) => -(Math.cos(Math.PI * x) - 1) / 2; // gentle in-out
  const t0 = performance.now();
  const frame = (now) => {
    const ms = now - t0;
    const wave = ease(Math.min(Math.max((ms - HOLD_MS) / WAVE_MS, 0), 1));
    gl.uniform1f(uTime, ms / 1000);
    gl.uniform1f(uWave, wave);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (wave < 1) { requestAnimationFrame(frame); return; }
    removeEventListener('resize', place);
    canvas.remove();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  requestAnimationFrame(frame);
}

// ── Headline reveal (GSAP SplitText) ──────────────────
// One fixed, hand-set sequence (no randomness). Every piece except "I" starts nudged off
// its spot and travels home in two steps: first it resolves one axis, then the other.
// Each piece has its own start time and durations, so nothing moves in sync. Bigger
// entrances: "ex", "products" and "design" drop in from above (never sideways: ex and products
// sit next to each other on one line, so sideways starts collided); "that" slides in from
// the left as one piece (stays on screen); "under" and "enjoy." rise from below the screen
// (edge: 'left' | 'bottom').
// Each piece pops in (blur, scale, small overshoot) as its move starts: see POP.
//
// No end jitter: splitting into letters drops the font's kerning, so the split text sits a
// few px off the real text. We measure every glyph in the real text first and make the
// split letters land exactly there, so reverting to plain text changes nothing visible.
const POP = { from: 0.7, peak: 1.03, stagger: 0 }; // pop-in: start scale, overshoot; stagger 0: pieces pop whole (per-letter effects rejected)
const MESH = false; // ember mesh fill (startMesh): parked for now, flip to bring it back

// word: which word; from: first char of a slice (omit = whole word)
// x in em, y in line heights; first: axis resolved in step 1 ('x' | 'y')
// at: start (s); d1/d2: step durations; gap: pause between steps
const SCRIPT = [
  { word: 'complex', to: 5, x: -0.35, y: -1.2, first: 'y', at: 0.0, d1: 0.5, d2: 0.52, gap: 0.0 },        // "compl": drops in from above, then slides right to meet "ex"
  { word: 'complex', from: 5, x: 0, y: -0.6, first: 'y', at: 0.3, d1: 0.72, d2: 0.01, gap: 0.0 },    // "ex": own drop timing, lands exactly when compl's slide ends (t = 1.02)
  { word: 'products', x: 0, y: -1.6, first: 'y', at: 0.2, d1: 0.5, d2: 0.6, gap: 0.03 },
  { word: 'that', edge: 'left', x: 0, y: 0, first: 'x', at: 0.12, d1: 0.55, d2: 0.5, gap: 0.04 },  // one piece, slides in from the left, on screen
  { word: 'people', x: 0.1, y: 0.45, first: 'x', at: 0.2, d1: 0.42, d2: 0.5, gap: 0.05 },  // small nudge from below right: clear of "that" sliding in
  { word: 'design', x: 0.1, y: -2.4, first: 'x', at: 0.22, d1: 0.4, d2: 0.66, gap: 0.03 },  // left first, then swoops down
  { word: 'understand', to: 5, edge: 'bottom', x: 0, y: 0, first: 'y', at: 0.27, d1: 0.8, d2: 0.5, gap: 0.04 },    // "under"
  { word: 'understand', from: 5, x: 0.13, y: -0.2, first: 'y', at: 0.32, d1: 0.4, d2: 0.54, gap: 0.05 }, // "stand"
  { word: 'and', x: -0.1, y: 0.28, first: 'y', at: 0.36, d1: 0.36, d2: 0.48, gap: 0.08 },
  { word: 'enjoy.', edge: 'bottom', x: 0, y: 0, first: 'y', at: 0.41, d1: 0.8, d2: 0.5, gap: 0.04 },
];

// Wrapped headline (< 900px): rows depend on the width, so moves come from each piece's spot
// in its row, all short. Row start: in from the left; row end: in from the right (both start
// 0.8em out, clipped by #smooth-content); middle: small vertical nudge, script direction kept.
const SIDE = 0.8;    // em
const NUDGE_Y = 0.3; // line heights; vertical only, so middle pieces never run into neighbours
// Bigger accents: side = em for row-edge slides, nudge = line heights for middle pieces
const ACCENT = { design: { nudge: 1.2 }, that: { side: 1.5 }, and: { side: 1.8 } };

function wrappedMove(step, word, r, words, em, lineH) {
  const row = words.filter((w) => Math.abs(w.getBoundingClientRect().top - r.top) < lineH * 0.5);
  const lefts = row.map((w) => w.getBoundingClientRect().left);
  const start = r.left <= Math.min(...lefts) && !step.from;
  const end = r.left >= Math.max(...lefts) && step.to == null;
  const side = (ACCENT[step.word]?.side ?? SIDE) * em;
  if (start) return { x: -side, y: 0, first: 'x', edge: null };
  if (end) return { x: side, y: 0, first: 'x', edge: null };
  const dir = step.edge === 'bottom' || step.y > 0 || (!step.y && !step.x) ? 1 : -1;
  return { x: 0, y: dir * (ACCENT[step.word]?.nudge ?? NUDGE_Y) * lineH, first: 'y', edge: null };
}

// Left edge of every non-space glyph in the unsplit text, relative to the title (kerned)
function glyphLefts(title) {
  const base = title.getBoundingClientRect().left;
  const range = document.createRange();
  const out = [];
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    for (let k = 0; k < n.length; k++) {
      if (/\s/.test(n.data[k])) continue;
      range.setStart(n, k);
      range.setEnd(n, k + 1);
      out.push(range.getBoundingClientRect().left - base);
    }
  }
  return out;
}

// Rest of the page (sections, footer) is held hidden until the headline lands
const root = document.documentElement;
// is-booted: fonts in, the load fades start. is-settled: they have all played (longest: 1.2s delay + 500ms),
// so the CSS drops the animations and returning to the index view can't replay them
const boot = () => {
  if (root.classList.contains('is-booted')) return;
  root.classList.add('is-booted');
  setTimeout(() => root.classList.add('is-settled'), 1800);
};
const introDone = () => { boot(); root.classList.add('is-intro-done'); };

// Sign-off: the full stop after "enjoy." hops when the pointer crosses it (or a finger taps it).
// Wrapped after the intro, since split.revert() restores the original markup. Motion only.
function armSignOff(title, drop = false) {
  if (reduceMotion.matches || title.querySelector('.hero__stop')) return;
  const lines = title.querySelectorAll('.hero__line');
  const walker = document.createTreeWalker(lines[lines.length - 1] ?? title, NodeFilter.SHOW_TEXT);
  let node = null;
  while (walker.nextNode()) node = walker.currentNode;
  if (!node || !node.textContent.endsWith('.')) return;
  // Word joiner keeps the (inline-block) stop from wrapping onto its own line
  node.textContent = node.textContent.slice(0, -1) + '\u2060';
  const stop = document.createElement('span');
  stop.className = 'hero__stop';
  stop.textContent = '.';
  node.after(stop);
  const hop = () => {
    if (stop.classList.contains('is-hop') || stop.classList.contains('is-dropping')) return;
    stop.classList.add('is-hop');
    stop.addEventListener('animationend', () => stop.classList.remove('is-hop'), { once: true });
  };
  stop.addEventListener('pointerenter', hop);
  stop.addEventListener('pointerdown', hop);
  if (drop) dropStop(stop);
}

// Falls from the top of the screen, lands squashed, bounces three times, settles
function dropStop(stop) {
  const { gsap } = window;
  if (!gsap) return;
  const em = parseFloat(getComputedStyle(stop).fontSize);
  const fall = stop.getBoundingClientRect().top + em; // starts above the viewport's top edge
  stop.classList.add('is-dropping');
  gsap.set(stop, { y: -fall, transformOrigin: '50% 85%' });
  gsap.timeline({ onComplete: () => { gsap.set(stop, { clearProps: 'transform' }); stop.classList.remove('is-dropping'); } })
    .to(stop, { y: 0, duration: 0.55, ease: 'power2.in' })
    .to(stop, { scaleX: 1.3, scaleY: 0.68, duration: 0.06, ease: 'power1.out' })
    .to(stop, { scaleX: 1, scaleY: 1, y: -em * 0.45, duration: 0.26, ease: 'power2.out' })
    .to(stop, { y: 0, duration: 0.26, ease: 'power2.in' })
    .to(stop, { scaleX: 1.14, scaleY: 0.84, duration: 0.05, ease: 'power1.out' })
    .to(stop, { scaleX: 1, scaleY: 1, y: -em * 0.16, duration: 0.16, ease: 'power2.out' })
    .to(stop, { y: 0, duration: 0.16, ease: 'power2.in' })
    .to(stop, { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'elastic.out(1, 0.45)' });
}

async function revealHeadline(title) {
  const { gsap, SplitText } = window;
  if (reduceMotion.matches || !gsap || !SplitText) return title.classList.add('is-ready'), introDone(), armSignOff(title);
  // JS arrived after the CSS fallback already showed the headline: leave it at rest
  if (getComputedStyle(title).opacity !== '0') return title.classList.add('is-ready'), introDone(), armSignOff(title);
  // Take over from the CSS fallback: stay hidden until the headline font is in, however long
  title.classList.add('is-waiting');
  gsap.registerPlugin(SplitText);
  // Quoted: unquoted Serif is the generic family and would resolve instantly
  // Only the 400 the headline uses: fonts.ready would also wait on the 500 (section titles).
  // Aus Sans too: the nav shows with the headline, so neither may swap fonts on screen
  await Promise.all([
    document.fonts.load('400 1em "Serif"', title.textContent),
    document.fonts.load('400 1em "Aus Sans"'),
  ]).catch(() => {});

  const plain = glyphLefts(title);
  const split = SplitText.create(title, { type: 'words,chars', wordsClass: 'hero__word', charsClass: 'hero__char' });
  const { words, chars } = split;
  // The full stop sits out the unscramble: it falls in last (dropStop), once the headline is whole
  const dot = chars[chars.length - 1];
  if (dot?.textContent === '.') dot.style.visibility = 'hidden';
  const em = parseFloat(getComputedStyle(title).fontSize);
  const lineH = words[0].getBoundingClientRect().height;

  // Kerning correction per letter: its resting spot in the real text
  const base = title.getBoundingClientRect().left;
  const rest = new Map();
  chars.forEach((c, k) => {
    const dx = plain.length === chars.length ? plain[k] - (c.getBoundingClientRect().left - base) : 0;
    rest.set(c, Math.abs(dx) < em ? dx : 0); // drift builds along a line: ~0.5em by the end of line 2
  });
  gsap.set(chars, { x: (k, c) => rest.get(c) });

  // Keep sideways starts inside the sheet
  const sheet = (title.closest('.sheet') || document.body).getBoundingClientRect();
  const wrapped = !matchMedia('(min-width: 900px)').matches; // lines wrap freely (no set lines)
  const steps = SCRIPT.map((step) => {
    const word = words.find((w) => w.textContent.trim() === step.word);
    if (!word) return null;
    const letters = [...word.querySelectorAll('.hero__char')].slice(step.from ?? 0, step.to);
    const r = word.getBoundingClientRect();
    if (wrapped) return { ...step, letters, ...wrappedMove(step, word, r, words, em, lineH) };
    let x = step.x * em;
    if (x < 0) x = -Math.min(-x, r.left - sheet.left - em * 0.3);
    if (x > 0) x = Math.min(x, sheet.right - r.right - em * 0.3);
    let y = step.y * lineH;
    // Edge entrances: 'left' starts up to 1em left, kept on screen; 'bottom' starts below the viewport
    if (step.edge === 'left') x = -Math.max(0, Math.min(r.left - 12, em));
    if (step.edge === 'bottom') y = innerHeight - r.top + lineH * 0.2;
    return { ...step, letters, x, y };
  }).filter(Boolean);

  // Pop-in (after transitions.dev 'Number pop-in'): each letter starts small and blurred, sharpens
  // as it grows, overshoots a hair, settles. A piece pops as one unit, with its move
  const blur = Math.max(0.067 * em, 0.171 * em - 2.1);
  steps.forEach((st) => gsap.set(st.letters, {
    x: (k, c) => rest.get(c) + st.x, y: st.y, opacity: 0,
    scale: POP.from, filter: `blur(${blur}px)`, transformOrigin: '50% 70%',
  }));
  title.classList.add('is-ready');
  boot(); // nav, sub line and stats fade in on their delay as the first pieces start moving
  if (MESH) startMesh(title.closest('.hero'), title);

  // Step 1 resolves one axis (decisive), step 2 the other (soft landing)
  const tl = gsap.timeline({ onComplete: () => { split.revert(); armSignOff(title, true); } });
  steps.forEach((st) => {
    const home = { x: (k, c) => rest.get(c), y: 0 };
    const axis1 = st.first === 'x' ? { x: home.x } : { y: 0 };
    const axis2 = st.first === 'x' ? { y: 0 } : { x: home.x };
    const each = POP.stagger;
    tl.to(st.letters, { opacity: 1, duration: 0.15, ease: 'power1.out', stagger: each }, st.at) // pop starts with the move
      .to(st.letters, { filter: 'blur(0px)', duration: 0.3, ease: 'power2.out', stagger: each, clearProps: 'filter' }, st.at)
      .to(st.letters, { scale: POP.peak, duration: 0.15, ease: 'power2.out', stagger: each }, st.at + 0.09)
      .to(st.letters, { scale: 1, duration: 0.36, ease: 'power2.inOut', stagger: each }, st.at + 0.24)
      .to(st.letters, { ...axis1, duration: st.d1, ease: 'power3.out' }, st.at)
      .to(st.letters, { ...axis2, duration: st.d2, ease: 'power3.inOut' }, st.at + st.d1 + st.gap);
  });
  // Page fades in 400ms before the headline lands, overlapping its settle
  tl.call(introDone, null, Math.max(0, tl.duration() - 0.4));
}

export function initHero() {
  const title = document.querySelector('.hero__title');
  // Deep link to a case study: no hero on screen, nothing to wait for
  const onIndex = !document.getElementById('index-view')?.hidden && !/^\/work\//.test(location.pathname);
  if (!title || !onIndex) return introDone();
  root.classList.add('is-intro'); // cancels the CSS fallback timer
  revealHeadline(title);
}
