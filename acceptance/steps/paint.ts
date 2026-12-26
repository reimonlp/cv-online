// What is painted over what, as the stylesheet declares it (CSS 2.2, appendix E): enough to tell whether the shadow a figure casts falls on
// a text. A stacking context paints the levels under 0, then what flows in it, then what is positioned or a context of level 0, then the
// levels above; at the same level, the order of the document decides. A flex or grid item is painted whole when its turn comes.
import type { PortfolioWorld as World } from './world';

interface Layer { level: number; node: Element }

// What only flows is painted after the levels under 0 and before level 0.
const FLOW = -0.5;
// The properties that make an element a stacking context whatever its level.
const MAKERS = ['transform', 'rotate', 'translate', 'scale', 'perspective', 'filter', 'backdrop-filter', 'clip-path', 'mask', 'mask-image', 'will-change', 'container-type'];
const PLAIN = [undefined, '', 'none', 'auto', 'normal', 'static'];

const declares = (w: World, node: Element, property: string) => !PLAIN.includes(w.sheet.value(node, property, w.media)?.trim());
const isItem = (w: World, node: Element) => !!node.parentElement && /(flex|grid)$/.test(w.sheet.value(node.parentElement, 'display', w.media)?.trim() ?? '');
const levelOf = (w: World, node: Element) => (declares(w, node, 'z-index') && (declares(w, node, 'position') || isItem(w, node)) ? Number(w.sheet.value(node, 'z-index', w.media)) : undefined);
const opensContext = (w: World, node: Element) => levelOf(w, node) !== undefined || MAKERS.some((property) => declares(w, node, property))
  || w.sheet.value(node, 'isolation', w.media) === 'isolate' || Number(w.sheet.value(node, 'opacity', w.media) ?? 1) < 1 || ['fixed', 'sticky'].includes(w.sheet.value(node, 'position', w.media) ?? '');

/** The layers `node` is painted in, from the outermost one inside `root`: the contexts it is in, then where it stands in the last one. */
function layersOf(w: World, node: Element, root: Element): Layer[] {
  const chain: Element[] = [];
  for (let at: Element | null = node; at && at !== root; at = at.parentElement) chain.unshift(at);
  const contexts: Layer[] = [];
  let inside: Layer[] = [];
  for (const at of chain) {
    if (opensContext(w, at)) { contexts.push({ level: levelOf(w, at) ?? 0, node: at }); inside = []; }
    // A positioned element leaves the flex or grid item it is in: its context paints it in its own turn.
    else if (declares(w, at, 'position')) inside = [{ level: 0, node: at }];
    else if (isItem(w, at)) inside.push({ level: FLOW, node: at });
  }
  return [...contexts, ...inside];
}

/** Whether the text of `text` is painted after the box and the shadow of `caster`, so over them; both are inside `root`. */
export function paintedOver(w: World, text: Element, caster: Element, root: Element): boolean {
  const [mine, its] = [layersOf(w, text, root), layersOf(w, caster, root)];
  let at = 0;
  while (mine[at] && its[at] && mine[at].node === its[at].node) at += 1;
  const [a, b] = [mine[at], its[at]];
  if ((a?.level ?? FLOW) !== (b?.level ?? FLOW)) return (a?.level ?? FLOW) > (b?.level ?? FLOW);
  // Both flow in one box: its backgrounds and shadows go first, and its text after them.
  if (!a && !b) return true;
  const [first, second] = [a?.node ?? text, b?.node ?? caster];
  if (first.parentElement === second.parentElement) {
    const [turn, other] = [first, second].map((node) => Number(w.sheet.value(node, 'order', w.media) ?? 0));
    if (turn !== other) return turn > other;
  }
  return !!(second.compareDocumentPosition(first) & 4);
}
