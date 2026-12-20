// Path routing (History API): /work/{id}/ is a case study, everything else is the index.
// Each case has a real static page (scripts/build-seo.mjs), so the URL works without JS and
// search engines can index it; the app takes over and swaps views without reloading.
// id restricted to [a-z0-9-]: stops path traversal + junk reaching fetch()/innerHTML.
const PROJECT = /^\/work\/([a-z0-9-]+)\/?$/;

let current = null;

export function parseRoute(path = location.pathname) {
  const m = path.match(PROJECT);
  return m ? { view: 'project', projectId: m[1] } : { view: 'index' };
}

// Old links were hash routes (#/work/{id}, #/): rewrite them in place, before anything reads the route.
// Other hashes (#about) are in-page anchors on the index and stay.
export function migrateLegacyHash() {
  const m = location.hash.match(/^#\/(?:work\/([a-z0-9-]+))?$/);
  if (m) history.replaceState(null, '', m[1] ? `/work/${m[1]}/` : '/');
}

let handle = () => {};

export function navigate(path) {
  if (path === location.pathname) return;
  history.pushState(null, '', path);
  handle();
}

export function initRouter(onRoute) {
  handle = (fromHistory) => {
    const route = parseRoute();
    if (current && current.view === route.view && current.projectId === route.projectId) return;
    const prev = current;
    current = route;
    onRoute(route, prev);
    // Umami tracks pushState on its own; Back/Forward (popstate) need a manual hit
    if (prev && fromHistory === true) window.umami?.track();
  };
  addEventListener('popstate', () => handle(true));
  // Plain clicks on route links: swap the view instead of loading the page. Runs after main.js's
  // own click listener on the document (it notes the clicked card for the image morph first).
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href="/"], a[href^="/work/"]');
    if (!a || a.target || a.hasAttribute('download')) return;
    e.preventDefault();
    navigate(new URL(a.href).pathname);
  });
  handle();
}
