// The transition between a panel and its project page (cross-document view transitions, styles.css).
// The built pages arrive rendered (ui/build), and their modules load only once the transition is over:
// Chromium drops a transition whose new page is still fetching modules when it first paints.
// While the portfolio leaves for a page, or comes back from one, the panel of that project carries the
// shared names (`.flowing`); only one panel at a time does, as a name must be unique on the page.
// Browsers without cross-document view transitions never fire these events and navigate plainly.
import { PAGES } from '../core/pages.mjs';

// The panel each project page belongs to, read from the page's way back: `../#pizzas` for `pyzza`.
export const PANEL_OF = Object.fromEntries(PAGES.map((page) => [page.id, page.back.href.split('#')[1]]));

// The project a URL of this site opens, or none: `/pyzza/` names `pyzza`.
const projectOf = (url) => (url ? new URL(url).pathname.split('/').filter(Boolean).at(-1) : undefined);

// The portfolio's half while it leaves: the panel of the page it opens carries the names.
export function enableFlow(window) {
  const { document } = window;
  window.addEventListener('pageswap', (event) => {
    if (!event.viewTransition) return;
    const section = document.getElementById(PANEL_OF[projectOf(event.activation?.entry?.url)]);
    section?.classList.add('flowing');
    // A page kept in the back/forward cache comes back with the names of its last transition.
    window.addEventListener('pageshow', () => section?.classList.remove('flowing'), { once: true });
  });
}

// The inline script of a built page: it loads the page's module once the arriving transition is over,
// or at once without one. On the portfolio it also names the panel of the page it comes back from.
export function loaderScript(entry, panelOf = null) {
  return `(() => {
  const go = () => import(${JSON.stringify(entry)});
  if (!('onpagereveal' in window)) return void go();
  const panels = ${JSON.stringify(panelOf)};
  addEventListener('pagereveal', (event) => {
    const transition = event.viewTransition;
    if (!transition) return void go();
    const from = panels && navigation.activation && navigation.activation.from && navigation.activation.from.url;
    const id = from && new URL(from).pathname.split('/').filter(Boolean).pop();
    const section = id && panels[id] && document.getElementById(panels[id]);
    if (section) section.classList.add('flowing');
    transition.finished.finally(() => { if (section) section.classList.remove('flowing'); go(); });
  }, { once: true });
})();`;
}
