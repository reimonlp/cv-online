// The transition between a panel and its project page (cross-document view transitions, styles.css).
// The built pages arrive rendered (ui/build), and their modules load only once the transition is over:
// Chromium drops a transition whose new page is still fetching modules when it first paints.
// While the portfolio leaves for a page, or comes back from one, the panel of that project carries the
// shared names (`.flowing`); only one panel at a time does, as a name must be unique on the page.
// Browsers without cross-document view transitions never fire these events and navigate plainly.
import { PANELS } from '../core/panels.mjs';

// The panel each project page belongs to, read from the panel's own button: `pyzza/` leads out of `pizzas`. The pages'
// data stays out of the portfolio, which would load the text of the ten for this.
export const PANEL_OF = Object.fromEntries(PANELS.filter((panel) => panel.page).map((panel) => [panel.page.href.replace(/\/$/, ''), panel.id]));

// The project a URL of this site opens, or none: `/pyzza/` names `pyzza`.
const projectOf = (url) => (url ? new URL(url).pathname.split('/').filter(Boolean).at(-1) : undefined);

// The portfolio's half while it leaves: the panel of the page it opens carries the names.
export function enableFlow(window) {
  const { document } = window;
  window.addEventListener('pageswap', (event) => {
    if (!event.viewTransition) return;
    // A skipped transition (a back swipe the browser animates itself) rejects `ready`: nothing to report.
    for (const settled of [event.viewTransition.ready, event.viewTransition.finished]) settled?.catch(() => {});
    document.getElementById(PANEL_OF[projectOf(event.activation?.entry?.url)])?.classList.add('flowing');
  });
  // Back from the back/forward cache (the browser's back and forward) the inline loader is long gone: the
  // portfolio names the panel of the page it returns from for the arriving transition, and drops the names it
  // left with. `pagereveal` comes before the frame the transition captures, unlike `pageshow`.
  window.addEventListener('pagereveal', (event) => {
    for (const left of document.querySelectorAll('.flowing')) left.classList.remove('flowing');
    const transition = event.viewTransition;
    if (!transition) return;
    const section = document.getElementById(PANEL_OF[projectOf(window.navigation?.activation?.from?.url)]);
    section?.classList.add('flowing');
    for (const settled of [transition.ready, transition.updateCallbackDone]) settled?.catch(() => {});
    (transition.finished?.catch(() => {}) ?? Promise.resolve()).then(() => section?.classList.remove('flowing'));
  });
}

// The inline script of a built page: it loads the page's module once the arriving transition is over,
// or at once without one. On the portfolio it also names the panel of the page it comes back from.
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
  // A transition the browser skips (a navigation before it ends, a back swipe it animates itself) rejects its
  // promises; that is no error of the page, in either direction, even before the module is there to listen.
  const quiet = (transition) => { for (const settled of [transition.ready, transition.updateCallbackDone, transition.finished]) if (settled) settled.catch(() => {}); };
  addEventListener('pageswap', (event) => { if (event.viewTransition) quiet(event.viewTransition); });
  let revealed = false;
  const reveal = (event) => {
    revealed = true;
    const transition = event.viewTransition;
    if (!transition) return void go();
    quiet(transition);
    const from = panels && navigation.activation && navigation.activation.from && navigation.activation.from.url;
    const id = from && new URL(from).pathname.split('/').filter(Boolean).pop();
    const section = id && panels[id] && document.getElementById(panels[id]);
    if (section) section.classList.add('flowing');
    transition.finished.catch(() => {}).then(() => { if (section) section.classList.remove('flowing'); go(); });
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
