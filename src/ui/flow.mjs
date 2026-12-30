// The transition between a panel and its project page (cross-document view transitions, styles.css).
// The built pages arrive rendered (ui/build), and their modules load only once the transition is over:
// Chromium drops a transition whose new page is still fetching modules when it first paints.
// While the portfolio leaves for a page, or comes back from one, the panel of that project carries the
// shared names (`.flowing`) if it is the panel in view; only one panel at a time does, as a name must be unique on the
// page. With the panel out of view (the hero's seal, a link of the page to another panel) nothing travels: its pieces
// would fly in from outside the screen, so the pages cross with the fade alone.
// Browsers without cross-document view transitions never fire these events and navigate plainly.
import { PANELS } from '../core/panels.mjs';

// The panel each project page belongs to, read from the panel's own button (`pyzza/`). The pages'
// data stays out of the portfolio, which would load the text of the ten for this.
export const PANEL_OF = Object.fromEntries(PANELS.filter((panel) => panel.page).map((panel) => [panel.page.href.replace(/\/$/, ''), panel.id]));

// The project a URL of this site opens, or none: `/pyzza/` names `pyzza`.
const projectOf = (url) => (url ? new URL(url).pathname.split('/').filter(Boolean).at(-1) : undefined);

// The panel in view is the one crossing the middle of the screen, as main.mjs tracks it. The inline loader carries this
// same function as text, so it uses nothing from outside itself.
const inView = (section) => {
  const { top, bottom } = section.getBoundingClientRect();
  const middle = section.ownerDocument.defaultView.innerHeight / 2;
  return top <= middle && bottom > middle;
};

// Marks the panel that carries the names, if it is in view, and returns it.
const nameIfInView = (section) => {
  if (!section || !inView(section)) return undefined;
  section.classList.add('flowing');
  return section;
};

// The portfolio's half while it leaves: the panel of the page it opens carries the names, if it is in view.
export function enableFlow(window) {
  const { document } = window;
  window.addEventListener('pageswap', (event) => {
    if (!event.viewTransition) return;
    // A skipped transition (a back swipe the browser animates itself) rejects `ready`: nothing to report.
    for (const settled of [event.viewTransition.ready, event.viewTransition.finished]) settled?.catch(() => {});
    nameIfInView(document.getElementById(PANEL_OF[projectOf(event.activation?.entry?.url)]));
  });
  // Back from the back/forward cache (the browser's back and forward) the inline loader is long gone: the
  // portfolio names the panel of the page it returns from (if in view) for the arriving transition, and drops the
  // names it left with. `pagereveal` comes before the frame the transition captures, unlike `pageshow`.
  window.addEventListener('pagereveal', (event) => {
    for (const left of document.querySelectorAll('.flowing')) left.classList.remove('flowing');
    const transition = event.viewTransition;
    if (!transition) return;
    const section = nameIfInView(document.getElementById(PANEL_OF[projectOf(window.navigation?.activation?.from?.url)]));
    for (const settled of [transition.ready, transition.updateCallbackDone]) settled?.catch(() => {});
    (transition.finished?.catch(() => {}) ?? Promise.resolve()).then(() => section?.classList.remove('flowing'));
  });
}

// The inline script of a built page: it loads the page's module once the arriving transition is over,
// or at once without one. On the portfolio it also names the panel of the page it comes back from, if it is in view.
// `modules` are the ones the entry ends up needing: asked for together, they do not wait for one another to be read.
// They are preloaded here and not in the head, where they would be fetched during the transition.
export function loaderScript(entry, panelOf = null, modules = []) {
  return `(() => {
  const go = () => {
    for (const href of ${JSON.stringify(modules)}) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href }));
    return import(${JSON.stringify(entry)});
  };
  if (!('onpagereveal' in window)) return void go();
  const panels = ${JSON.stringify(panelOf)};
  const inView = ${inView};
  // A transition the browser skips (a navigation before it ends, a back swipe it animates itself) rejects its
  // promises; that is no error of the page, in either direction, even before the module is there to listen.
  const quiet = (transition) => { for (const settled of [transition.ready, transition.updateCallbackDone, transition.finished]) if (settled) settled.catch(() => {}); };
  // Neither listener is \`once\`: a page brought back from the back/forward cache leaves and arrives again.
  for (const way of ['pageswap', 'pagereveal']) addEventListener(way, (event) => { if (event.viewTransition) quiet(event.viewTransition); });
  let revealed = false;
  const reveal = (event) => {
    revealed = true;
    const transition = event.viewTransition;
    if (!transition) return void go();
    const from = panels && navigation.activation && navigation.activation.from && navigation.activation.from.url;
    const id = from && new URL(from).pathname.split('/').filter(Boolean).pop();
    const section = id && panels[id] && document.getElementById(panels[id]);
    // A busy browser now and then reveals the page before it has scrolled to the panel of the address: the transition would
    // capture the hero in its place. The page goes there first, so what is in view is what the visitor arrives at.
    const target = panels && !scrollY && document.getElementById(location.hash.slice(1));
    if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    const named = section && inView(section);
    if (named) section.classList.add('flowing');
    transition.finished.catch(() => {}).then(() => { if (named) section.classList.remove('flowing'); go(); });
  };
  addEventListener('pagereveal', reveal, { once: true });
  // The reveal comes before the callbacks of its own frame: a frame without it means the page was revealed before this
  // script ran. The module still waits for the transition that may be running.
  const travelling = () => { try { return document.documentElement.matches(':active-view-transition'); } catch { return false; } };
  const missed = () => {
    if (revealed) return;
    if (travelling()) return void requestAnimationFrame(missed);
    removeEventListener('pagereveal', reveal);
    go();
  };
  requestAnimationFrame(missed);
})();`;
}
