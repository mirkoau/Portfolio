// Writes everything search engines and link previews need, from content/*.json:
//   index.html           the SEO head block + <noscript> text between the seo markers
//   work/{id}/index.html one static page per case study (same app shell, own head + text)
//   404.html             same shell, noindex (the router shows "case study not found")
//   sitemap.xml, llms.txt
// Run after editing content/*.json or the SEO copy below:  node scripts/build-seo.mjs
// No dependencies. The pages are committed; GitHub Pages serves them as plain files.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const SITE = 'https://mirkoaus.com';
const NAME = 'Mirko Aus';
const HOME_TITLE = 'Mirko Aus — Senior Product & UX Designer'; // also HOME_TITLE in js/project-page.js
const HOME_DESC = 'Mirko Aus is a senior product and UX designer in Helsinki. Senior UX Designer at Remedy Entertainment; before that B2B SaaS and logistics products at Evocon and Cleveron.';
const LINKEDIN = 'https://www.linkedin.com/in/mirko-aus/';

const read = (p) => readFileSync(p, 'utf8');
const json = (p) => JSON.parse(read(p));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const lastmod = (...files) => {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { encoding: 'utf8' }).trim() || new Date().toISOString().slice(0, 10);
  } catch { return new Date().toISOString().slice(0, 10); }
};

const data = json('content/data.json');
const cases = data.work.flatMap((g) => g.projects.filter((p) => !p.comingSoon).map((p) => ({ ...p, company: g.company, c: json(`content/${p.id}.json`) })));
const comingSoon = data.work.flatMap((g) => g.projects.filter((p) => p.comingSoon));

// ── Head blocks ─────────────────────────────────────
const person = {
  '@type': 'Person',
  '@id': `${SITE}/#person`,
  name: NAME,
  url: `${SITE}/`,
  jobTitle: 'Senior UX Designer',
  worksFor: { '@type': 'Organization', name: 'Remedy Entertainment' },
  address: { '@type': 'PostalAddress', addressLocality: 'Helsinki', addressCountry: 'FI' },
  image: `${SITE}/${data.about.portrait.src}`,
  sameAs: [LINKEDIN],
  knowsAbout: ['UX design', 'Product design', 'UI design', 'Game UI', 'Design systems'],
};
const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: NAME, inLanguage: 'en', publisher: { '@id': `${SITE}/#person` } };

function head({ title, desc, path, image, imageAlt, type = 'website', jsonld }) {
  const url = `${SITE}${path}`;
  const img = `${SITE}/${image}`;
  return `<title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:site_name" content="${NAME}" />
  <meta property="og:type" content="${type}" />
  <meta property="og:locale" content="en_US" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${esc(imageAlt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${img}" />
  ${ld({ '@context': 'https://schema.org', '@graph': jsonld })}`;
}

const homeHead = head({
  title: HOME_TITLE,
  desc: HOME_DESC,
  path: '/',
  image: 'assets/og/home.jpg',
  imageAlt: 'I design complex products that people understand and enjoy. Mirko Aus, Senior UX Designer at Remedy Entertainment.',
  jsonld: [person, website, { '@type': 'ProfilePage', '@id': `${SITE}/#page`, url: `${SITE}/`, name: HOME_TITLE, isPartOf: { '@id': `${SITE}/#website` }, mainEntity: { '@id': `${SITE}/#person` } }],
});

const caseTitle = (p) => `${p.title} case study | ${NAME}`;
function caseHead(p) {
  const path = `/work/${p.id}/`;
  return head({
    title: caseTitle(p),
    desc: plain(p.c.summary || p.summary),
    path,
    image: `assets/og/${p.id}.jpg`,
    imageAlt: p.cover.alt,
    type: 'article',
    jsonld: [
      person,
      website,
      { '@type': 'WebPage', '@id': `${SITE}${path}#page`, url: `${SITE}${path}`, name: caseTitle(p), description: plain(p.c.summary || p.summary), isPartOf: { '@id': `${SITE}/#website` }, author: { '@id': `${SITE}/#person` }, image: `${SITE}/assets/og/${p.id}.jpg` },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Work', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: p.title, item: `${SITE}${path}` },
      ] },
    ],
  });
}

const notFoundHead = `<title>Page not found | ${NAME}</title>
  <meta name="robots" content="noindex" />`;

// ── <noscript> text (also what a crawler reads before it runs the script) ──
const link = (href, text) => `<a href="${href}">${text}</a>`;
const homeText = `<noscript>
          <section>
            <h2>About</h2>
            ${data.about.body.map((b) => `<p>${b}</p>`).join('\n            ')}
            <p>${link(LINKEDIN, 'LinkedIn')}</p>
          </section>
          <section>
            <h2>Work</h2>
            <ul>
              ${cases.map((p) => `<li>${link(`/work/${p.id}/`, esc(p.title))}: ${p.role}, ${p.company}. ${p.summary}</li>`).join('\n              ')}
              ${comingSoon.map((p) => `<li>${esc(p.title)}: ${p.role}. ${p.summary}</li>`).join('\n              ')}
            </ul>
          </section>
          <section>
            <h2>Personal projects</h2>
            <ul>
              ${data.personal.map((p) => `<li>${link(p.link.href, esc(p.title))}, ${p.period}. ${p.summary}</li>`).join('\n              ')}
            </ul>
          </section>
        </noscript>`;

function caseText(p) {
  const c = p.c;
  return `<noscript>
          <article>
            <p>${link('/', 'All work')}</p>
            <h1>${c.title}</h1>
            <p>${c.company}, ${c.period}</p>
            <p>${c.summary}</p>
            <dl>${c.meta.map((m) => `<dt>${m.label}</dt><dd>${m.value}</dd>`).join('')}</dl>
            ${c.sections.map((s) => `<section>
              <h2>${s.heading}</h2>
              ${s.body.map((b) => `<p>${b}</p>`).join('\n              ')}
              ${s.pull ? `<p>${s.pull}</p>` : ''}
            </section>`).join('\n            ')}
            <section>
              <h2>Results</h2>
              <ul>${c.results.map((r) => `<li><strong>${r.title}</strong> ${r.detail}</li>`).join('')}</ul>
            </section>
          </article>
        </noscript>`;
}

// ── Shell: index.html with its two marked blocks swapped ──
const HEAD_RE = /<!-- seo:head -->[\s\S]*?<!-- \/seo:head -->/;
const TEXT_RE = /<!-- seo:text -->[\s\S]*?<!-- \/seo:text -->/;
const fill = (shell, headHtml, textHtml) => shell
  .replace(HEAD_RE, () => `<!-- seo:head -->\n  ${headHtml}\n  <!-- /seo:head -->`)
  .replace(TEXT_RE, () => `<!-- seo:text -->\n        ${textHtml}\n        <!-- /seo:text -->`);

let shell = read('index.html');
if (!HEAD_RE.test(shell) || !TEXT_RE.test(shell)) throw new Error('index.html is missing the seo:head / seo:text markers');
shell = fill(shell, homeHead, homeText);
writeFileSync('index.html', shell);

for (const p of cases) {
  mkdirSync(`work/${p.id}`, { recursive: true });
  writeFileSync(`work/${p.id}/index.html`, fill(shell, caseHead(p), caseText(p)));
}
writeFileSync('404.html', fill(shell, notFoundHead, ''));

// ── sitemap.xml, llms.txt ───────────────────────────
const urls = [
  { loc: `${SITE}/`, mod: lastmod('index.html', 'content/data.json'), pri: '1.0' },
  ...cases.map((p) => ({ loc: `${SITE}/work/${p.id}/`, mod: lastmod(`content/${p.id}.json`), pri: '0.8' })),
];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.mod}</lastmod>\n    <priority>${u.pri}</priority>\n  </url>`).join('\n')}
</urlset>
`);

writeFileSync('llms.txt', `# ${NAME}

> ${HOME_DESC}

Portfolio of ${NAME}: case studies from AAA games and B2B SaaS. Each case study has its own page with the full text.

## Case studies

${cases.map((p) => `- [${p.title}](${SITE}/work/${p.id}/): ${p.role}, ${p.company}. ${plain(p.summary)}`).join('\n')}

## Personal projects

${data.personal.map((p) => `- [${p.title}](${p.link.href}), ${p.period}: ${plain(p.summary)}`).join('\n')}

## About

${data.about.body.map(plain).join('\n\n')}

## Links

- [LinkedIn](${LINKEDIN})
- [Home](${SITE}/)
`);

console.log(`seo: index.html, ${cases.length} case pages, 404.html, sitemap.xml, llms.txt`);
