// The steps of the hero that leads the reader to write to Ramón (R62), of its quality seal (R40) and of the code the language
// toggle shows (R19). jsdom lays nothing out: what is side by side, over or clear is read from what the stylesheet declares,
// and the pixels are measured by the browser QA.
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { PROFILE } from '../../src/core/panels.mjs';
import { DELIVERY } from '../../src/core/rules.mjs';
import {
  buttonStyle, coloursIn, columnsOf, drawsBorder, drawsNothing, firstColumn, isDarkInk, isFocusRing, isHairline, lengthOf,
  movesOffTheStart, ringsInside, sealBox, splitSpaces
} from '../oracle';
import { mediaMatches, parseStylesheet, specificity } from './css';
import { reachableByTab, shownElement, shownText, spokenText } from './pieces';
import type { Helpers } from './project';
import type { PortfolioWorld as World } from './world';

type StepDefinition = { pattern: RegExp; run: (world: World, ...values: string[]) => void };

export function heroSteps(h: Helpers): StepDefinition[] {
  const { query, words, fail, declared, lengthDeclared, sidesOf, activate, panelId } = h;
  const all = (root: ParentNode, selector: string) => Array.from(root.querySelectorAll(selector));
  const nameOf = (node: Element) => `${node.tagName.toLowerCase()}${node.className ? `.${node.getAttribute('class')}` : ''}`;
  const shown = (w: World, node: Element, what = nameOf(node)) => {
    if (!shownElement(w.sheet, node, w.media)) fail(`${what} is not shown`);
  };
  const spoken = (w: World, node: Element) => node.getAttribute('aria-label') ?? spokenText(w.sheet, node, w.media);
  // The text nodes of a container that are on the picture, in order.
  const seenTexts = (w: World, root: Element) => {
    const found: { text: string; holder: Element }[] = [];
    const walker = w.document.createTreeWalker(root, 4);
    for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
      if (words(node.textContent ?? '') && shownText(w.sheet, node, w.media)) found.push({ text: words(node.textContent ?? ''), holder: node.parentElement! });
    }
    return found;
  };

  // ---------- What the hero holds ----------

  const facts = (w: World) => all(query(w, '#hero'), '.facts > div').map((box) => ({
    box, fact: box.querySelector('dt') ?? fail('A fact of the hero has no figure'), label: box.querySelector('dd') ?? fail('A fact of the hero has no label')
  }));
  const threeFacts = (w: World) => {
    const found = facts(w);
    return found.length === 3 ? found : fail(`The hero has ${found.length} facts`);
  };
  // The hero's buttons are its links and buttons other than the quality seal's.
  const buttons = (w: World) => all(query(w, '#hero'), 'a, button').filter((node) => !node.matches('[data-role="site-seal"]'));
  const threeButtons = (w: World) => {
    const found = buttons(w);
    return found.length === 3 ? found : fail(`The hero has ${found.length} buttons`);
  };
  const row = (w: World) => {
    const holders = new Set(threeButtons(w).map((button) => button.parentElement!));
    return holders.size === 1 ? [...holders][0] : fail('The buttons of the hero do not share a row');
  };
  const contact = (w: World) => threeButtons(w).find((button) => (button.getAttribute('href') ?? '').startsWith('mailto:')) ?? fail('No button of the hero opens the email');
  const seal = (w: World) => query(w, '#hero [data-role="site-seal"]');
  const sealLogo = (w: World) => seal(w).querySelector('.bdd-mark') ?? fail('The quality seal has no logo');

  // Whether a box lays its children side by side: a flex row, or a grid of two or more columns or filled column by column.
  const sideBySide = (w: World, node: Element) => {
    const display = declared(w, node, 'display') ?? '';
    if (/flex$/.test(display)) return !/^column/.test(declared(w, node, 'flex-direction') ?? declared(w, node, 'flex-flow') ?? 'row');
    if (/grid$/.test(display)) return /^column/.test(declared(w, node, 'grid-auto-flow') ?? '') || columnsOf(declared(w, node, 'grid-template-columns') ?? '') >= 2;
    return false;
  };
  const reversed = (w: World, node: Element) => /reverse/.test(`${declared(w, node, 'flex-direction') ?? ''} ${declared(w, node, 'flex-flow') ?? ''}`)
    || Array.from(node.children).some((child) => declared(w, child, 'order') !== undefined);
  const precedes = (first: Node, second: Node) => !!(first.compareDocumentPosition(second) & 4);

  // ---------- Text sizes ----------

  const fontSize = (w: World, node: Element): number => {
    for (let at: Element | null = node; at; at = at.parentElement) {
      const value = declared(w, at, 'font-size');
      if (value === undefined || value === 'inherit') continue;
      return lengthOf(value, w.media) ?? fail(`The size of ${nameOf(node)} is "${value}", which the stylesheet reading cannot decide`);
    }
    return 16;
  };
  // A line's height in px, from line-height or the font shorthand; 1.5 where nothing says it, above what a font takes by itself.
  const lineHeight = (w: World, node: Element) => {
    for (let at: Element | null = node; at; at = at.parentElement) {
      const value = declared(w, at, 'line-height') ?? /\/(\d*\.?\d+(?:px)?)(?=\s)/.exec(declared(w, at, 'font') ?? '')?.[1];
      if (value === undefined) continue;
      return /^\d*\.?\d+$/.test(value) ? parseFloat(value) * fontSize(w, node) : lengthOf(value, w.media) ?? fail(`A line is "${value}" tall`);
    }
    return 1.5 * fontSize(w, node);
  };
  const heroTexts = (w: World) => {
    const found = seenTexts(w, query(w, '#hero'));
    if (!found.some((item) => seal(w).contains(item.holder))) fail('The quality seal shows no words');
    return found;
  };

  // ---------- The quality seal ----------

  // Its two lines, one under the other: the texts the seal shows.
  const sealLines = (w: World) => {
    const found = seenTexts(w, seal(w));
    if (found.length !== 2) fail(`The seal shows ${found.length} texts: ${found.map((item) => item.text).join(' | ')}`);
    let holder = found[0].holder;
    while (!holder.contains(found[1].holder)) holder = holder.parentElement!;
    const display = declared(w, holder, 'display') ?? '';
    const stacked = (/(grid|flex)$/.test(display) && !sideBySide(w, holder)) || /^(block|grid)$/.test(declared(w, found[1].holder, 'display') ?? '');
    if (!stacked) fail('The two texts of the seal are not two lines');
    return found;
  };
  const sealBesideItsLines = (w: World) => {
    const link = seal(w);
    if (sideBySide(w, link)) return true;
    if (!/(grid|flex)$/.test(declared(w, link, 'display') ?? '')) fail('The seal does not lay its logo and its lines one over the other or side by side');
    return false;
  };

  // The seal, whole, sits clear of every text and button of the hero when the geometry the stylesheet declares proves it
  // (QA Flows 7 and 29 measure the real pixels). Either (a) it lies inside the strip at the bottom of the hero that no text
  // reaches: the bottom padding, plus the portrait when it closes a single column; or (b) in the two-column hero it lies
  // right of the copy column, which holds every text and button.
  function sealIsClear(w: World) {
    const hero = query(w, '#hero');
    const link = seal(w);
    let anchor: Element | undefined;
    for (let node: Element | null = link; node && node !== hero; node = node.parentElement) {
      if (['absolute', 'fixed'].includes(declared(w, node, 'position') ?? '') && declared(w, node, 'right') !== undefined && declared(w, node, 'bottom') !== undefined) { anchor = node; break; }
    }
    if (!anchor) fail('The seal is not positioned with right and bottom inside the hero');
    if (!['relative', 'absolute'].includes(declared(w, hero, 'position') ?? '')) fail('The hero is not the seal\'s containing block');
    const [right, bottom] = ['right', 'bottom'].map((side) => lengthDeclared(w, anchor!, side));
    if (right === undefined || bottom === undefined) fail('The seal\'s right and bottom are not lengths');
    const mark = sealLogo(w);
    const logo = lengthDeclared(w, mark, 'width');
    if (logo === undefined || lengthDeclared(w, mark, 'height') !== logo) fail('The seal\'s logo declares no square size');
    const beside = sealBesideItsLines(w);
    const gap = lengthDeclared(w, link, beside ? 'column-gap' : 'row-gap') ?? lengthDeclared(w, link, 'gap') ?? 0;
    const lines = sealLines(w).map(({ text, holder }) => ({ characters: text.length, size: fontSize(w, holder), lineHeight: lineHeight(w, holder) }));
    const { width, height } = sealBox({ logo: logo!, gap, padding: sidesOf(w, link, 'padding'), lines, beside });

    const texts = Array.from(hero.children).filter((child) => child !== anchor && !child.contains(link) && child.tagName !== 'IMG' && (words(child.textContent ?? '') || child.querySelector('a, button')));
    if (!texts.length) fail('The hero has no text');
    const [, padRight, padBottom, padLeft] = sidesOf(w, hero, 'padding');
    const here = `${w.media.width}x${w.media.height}`;

    // (a) the strip at the bottom of the hero.
    let strip = padBottom;
    const portrait = hero.querySelector('.portrait');
    const display = declared(w, hero, 'display') ?? '';
    if (portrait && shownElement(w.sheet, portrait, w.media) && /flex$/.test(display) && declared(w, hero, 'flex-direction') === 'column'
      && !['absolute', 'fixed'].includes(declared(w, portrait, 'position') ?? '') && [portrait, ...texts].every((node) => declared(w, node, 'order') === undefined)
      && texts.every((node) => precedes(node, portrait))) {
      const portraitHeight = lengthDeclared(w, portrait, 'height');
      if (portraitHeight !== undefined) strip += Math.max(portraitHeight, 0) + sidesOf(w, portrait, 'margin')[2];
    }
    if (bottom! + height <= strip) return;

    // (b) the copy column of the two-column hero.
    if (display === 'grid') {
      const columnGap = lengthDeclared(w, hero, 'column-gap') ?? lengthDeclared(w, hero, 'gap') ?? 0;
      const column = firstColumn(declared(w, hero, 'grid-template-columns') ?? '', w.media.width - padLeft - padRight, columnGap, w.media);
      const inFirst = texts.every((node) => /^(1|1 \/ 2|1 \/ span 1|span 1)$/.test(declared(w, node, 'grid-column') ?? ''));
      if (column !== undefined && inFirst && w.media.width - right! - width >= padLeft + column) return;
      fail(`At ${here} the seal (${width.toFixed(0)}x${height.toFixed(0)}px, ${right}px from the right, ${bottom}px from the bottom) is not proved clear: it reaches ${(bottom! + height).toFixed(0)}px up against ${strip}px of strip, and its left edge is at ${(w.media.width - right! - width).toFixed(0)}px against a copy column ending at ${column === undefined ? 'an unknown width' : (padLeft + column).toFixed(0)}px${inFirst ? '' : ' (a text is not in the first column)'}`);
    }
    fail(`At ${here} the seal reaches ${(bottom! + height).toFixed(0)}px up from the bottom of the hero, and only ${strip}px at the bottom hold no text`);
  }

  // ---------- Print ----------

  // A box as wide as what it holds: moving its own content around inside it leaves its widest part at its left edge.
  const fitsItsContent = (w: World, node: Element, holder: Element) => /^inline/.test(declared(w, node, 'display') ?? '')
    || /^(fit-content|max-content|min-content)$/.test(declared(w, node, 'width') ?? '')
    || /^(start|flex-start)/.test(declared(w, node, 'justify-self') ?? '')
    || (/grid$/.test(declared(w, holder, 'display') ?? '') && /^(start|flex-start|left)/.test(declared(w, holder, 'justify-items') ?? ''))
    || (/flex$/.test(declared(w, holder, 'display') ?? '') && !sideBySide(w, holder) && /^(start|flex-start)/.test(declared(w, holder, 'align-items') ?? ''));
  // Whether a box places what it holds off its start.
  const movesItsContent = (w: World, box: Element) => {
    if (movesOffTheStart(w.sheet.inherited(box, 'text-align', w.media))) return true;
    const display = declared(w, box, 'display') ?? '';
    const justify = declared(w, box, 'justify-content') ?? declared(w, box, 'place-content');
    if (/grid$/.test(display)) {
      // Columns that do not take the whole width stand at its start, whatever their items do inside them.
      if (justify !== undefined && /^(start|flex-start|left)/.test(justify)) return false;
      return movesOffTheStart(justify) || movesOffTheStart(declared(w, box, 'justify-items') ?? declared(w, box, 'place-items'));
    }
    if (/flex$/.test(display)) return movesOffTheStart(sideBySide(w, box) ? justify : declared(w, box, 'align-items') ?? declared(w, box, 'place-items'));
    return false;
  };
  // The margin or padding on an element's left, the only side that moves it off the margin: the longhand over the shorthand.
  const leftSpace = (w: World, node: Element, property: 'margin' | 'padding') => {
    const [a, b = a, , d = b] = splitSpaces(declared(w, node, property) ?? '0');
    const value = declared(w, node, `${property}-left`) ?? declared(w, node, `${property}-inline`)?.split(' ')[0] ?? d;
    return lengthOf(value, w.media) ?? fail(`The ${property} on the left of ${nameOf(node)} is "${value}"`);
  };
  // Whether an element starts at the left margin of the hero: nothing from the hero down to it takes it out of the flow,
  // pushes it in or centres it.
  const atLeftMargin = (w: World, leaf: Element, what: string) => {
    const hero = query(w, '#hero');
    const chain: Element[] = [];
    for (let node: Element | null = leaf; node && node !== hero; node = node.parentElement) chain.unshift(node);
    let fits = false;
    let offset = 0;
    let holder: Element = hero;
    for (const node of chain) {
      if (['absolute', 'fixed'].includes(declared(w, node, 'position') ?? '')) fail(`${what} is out of the flow`);
      if (['margin', 'margin-left', 'margin-inline'].some((property) => /\bauto\b/.test(declared(w, node, property) ?? ''))) fail(`${what} is centred by its margins`);
      offset += leftSpace(w, node, 'margin') + leftSpace(w, node, 'padding');
      if (!fits && (movesItsContent(w, holder) || movesOffTheStart(declared(w, node, 'justify-self')))) fail(`${what} is not at the left margin: ${nameOf(holder)} moves it`);
      fits ||= fitsItsContent(w, node, holder);
      holder = node;
    }
    if (offset > 8) fail(`${what} is ${offset}px in from the left margin`);
  };

  // ---------- Hover ----------

  const hovered = new WeakMap<World, Element>();
  // What the cascade gives an element, at rest or with the pointer over it.
  const under = (w: World, node: Element, property: string, pointed: boolean) => {
    const found = parseStylesheet(w.cssSource)
      .filter((rule) => rule.declarations.has(property) && rule.conditions.every((condition) => mediaMatches(condition, w.media)))
      .flatMap((rule) => rule.selectors.filter((selector) => {
        if (/:(focus|active)|::/.test(selector) || (!pointed && /:hover\b/.test(selector))) return false;
        try { return node.matches(selector.replace(/:hover\b/g, '') || '*'); } catch { return false; }
      }).map((selector) => ({ declaration: rule.declarations.get(property)!, weight: specificity(selector), order: rule.order })));
    found.sort((a, b) => Number(a.declaration.important) - Number(b.declaration.important) || a.weight - b.weight || a.order - b.order);
    const value = found.at(-1)?.declaration.value;
    return value === undefined ? undefined : words(w.sheet.resolve(node, value, w.media));
  };
  const ringed = (w: World, node: Element, pointed: boolean) => isFocusRing(under(w, node, 'outline', pointed), under(w, node, 'box-shadow', pointed));

  const BORDERS = ['border', 'border-top', 'border-right', 'border-bottom', 'border-left'];
  const sideBorder = (w: World, node: Element, side: 'top' | 'right' | 'bottom' | 'left') => declared(w, node, `border-${side}`) ?? declared(w, node, 'border');

  const styleOf = (w: World, button: Element) => buttonStyle(
    coloursIn(['background', 'background-color', 'background-image'].map((property) => declared(w, button, property) ?? '').join(' ')),
    ringsInside(declared(w, button, 'box-shadow')) || drawsBorder(declared(w, button, 'border'))
  );

  const toggle = (w: World) => {
    const found = all(w.document, '[data-role="language-toggle"]').filter((node) => shownElement(w.sheet, node, w.media));
    return found.length === 1 ? found[0] : fail(`${found.length} language toggles are shown`);
  };

  const controlNamed = (w: World, control: string): Element => {
    if (control === 'the language toggle') return query(w, '[data-role="language-toggle"]');
    if (control === 'the hero\'s quality seal') return seal(w);
    if (control === 'the bdd-pipeline panel\'s detail link') return query(w, '#bdd-pipeline a[href="bdd-pipeline/"]');
    const label = /^the hero link "(.+)"$/.exec(control)?.[1] ?? fail(`Unknown control "${control}"`);
    return buttons(w).find((button) => spoken(w, button) === label) ?? fail(`No hero link "${label}"`);
  };

  return [
    // ---------- What the hero holds, in order ----------
    { pattern: /^the hero holds, in order, the name, the role "(.+)", the specialization "(.+)", three facts, three buttons, the 3D figure and the quality seal$/, run: (w, role, specialization) => {
      const one = (selector: string) => {
        const found = all(w.document, `#hero ${selector}`);
        return found.length === 1 ? found[0] : fail(`The hero holds ${found.length} of ${selector}`);
      };
      const parts = ['h1', '.role', '.sub', '.facts', '.controls', 'img.portrait', '[data-role="site-seal"]'].map(one);
      parts.forEach((part, index) => {
        shown(w, part);
        if (index && !precedes(parts[index - 1], part)) fail(`${nameOf(part)} comes before ${nameOf(parts[index - 1])}`);
      });
      const [name, roleLine, sub, list, controls] = parts;
      if ((name.textContent ?? '').replace(/\s+/g, '') !== PROFILE.name.replace(/\s+/g, '')) fail(`The name reads "${name.textContent}"`);
      if (spoken(w, roleLine) !== role) fail(`The role reads "${spoken(w, roleLine)}"`);
      if (spoken(w, sub) !== specialization) fail(`The specialization reads "${spoken(w, sub)}"`);
      if (!threeFacts(w).every((item) => list.contains(item.box))) fail('The facts are not together');
      if (!threeButtons(w).every((button) => controls.contains(button))) fail('The buttons are not together');
    } },

    // Panel format 14 reads the two jumps by their words (R34).
    { pattern: /^the hero jumps to the projects with "(.+)" and to email with "(.+)"$/, run: (w, projects, email) => {
      const jumps = [['[data-role="jump-projects"]', projects, '#bdd-pipeline'], ['[data-role="hero-email"]', email, 'mailto:contacto@reimon.dev']];
      for (const [selector, label, address] of jumps) {
        const link = query(w, `#hero ${selector}`);
        if (spoken(w, link) !== label || link.getAttribute('href') !== address) fail(`The jump reads "${spoken(w, link)}" and leads to ${link.getAttribute('href')}`);
      }
    } },

    // ---------- The facts ----------
    { pattern: /^the hero has (\d+) facts$/, run: (w, count) => {
      if (facts(w).length !== Number(count)) fail(`The hero has ${facts(w).length} facts`);
    } },
    { pattern: /^fact (.+) of the hero reads "(.+)", with the label "(.+)"$/, run: (w, position, fact, label) => {
      const item = facts(w)[Number(position) - 1] ?? fail(`The hero has no fact ${position}`);
      for (const [node, text] of [[item.fact, fact], [item.label, label]] as const) {
        shown(w, node, `"${text}"`);
        if (spoken(w, node) !== text) fail(`Fact ${position} reads "${spoken(w, node)}", not "${text}"`);
      }
    } },
    { pattern: /^cv\.html states "(.+)"$/, run: (w, claim) => {
      const text = words(new JSDOM(readFileSync(DELIVERY.cvHtml, 'utf8')).window.document.body.textContent ?? '');
      if (!text.includes(claim)) fail(`cv.html does not state "${claim}"`);
    } },
    { pattern: /^the facts of the hero are three (.+), each fact (.+) its label, (.+)$/, run: (w, layout, place, rule) => {
      const expected = { lines: ['beside', 'with no border'], columns: ['over', 'split by hairlines'] }[layout] ?? fail(`Unknown layout "${layout}"`);
      if (place !== expected[0] || rule !== expected[1]) fail(`The facts as ${layout} stand ${expected[0]} their labels, ${expected[1]}`);
      const found = threeFacts(w);
      const list = found[0].box.parentElement!;
      if (found.some((item) => item.box.parentElement !== list)) fail('The facts are not in one list');
      if (sideBySide(w, list) !== (layout === 'columns') || reversed(w, list)) fail(`The facts are not ${layout}`);
      for (const { box, fact, label } of found) {
        for (const node of [fact, label]) shown(w, node);
        if (sideBySide(w, box) !== (place === 'beside') || reversed(w, box) || !precedes(fact, label)) fail(`"${words(fact.textContent ?? '')}" does not stand ${place} its label`);
        if (place === 'over' && [fact, label].some((node) => /^inline/.test(declared(w, node, 'display') ?? ''))) fail('A fact and its label share a line');
      }
      const nodes = [list, ...found.flatMap((item) => [item.box, item.fact, item.label])];
      if (rule === 'with no border') {
        for (const node of nodes) for (const property of BORDERS) if (drawsBorder(declared(w, node, property))) fail(`${nameOf(node)} has a border: ${declared(w, node, property)}`);
        return;
      }
      // One hairline between each pair of columns, and none at the two ends.
      if (drawsBorder(sideBorder(w, found[0].box, 'left')) || drawsBorder(sideBorder(w, found[2].box, 'right'))) fail('A line stands outside the columns');
      for (let i = 1; i < found.length; i += 1) {
        const lines = [sideBorder(w, found[i - 1].box, 'right'), sideBorder(w, found[i].box, 'left')].filter(drawsBorder);
        if (lines.length !== 1 || !isHairline(lines[0])) fail(`Columns ${i} and ${i + 1} are split by ${lines.length ? lines.join(' and ') : 'nothing'}`);
      }
    } },
    { pattern: /^no fact of the hero sits in a box of its own$/, run: (w) => {
      for (const { box, fact, label } of threeFacts(w)) {
        for (const node of [box, fact, label]) {
          for (const property of ['background', 'background-color', 'background-image', 'box-shadow', 'outline', 'border', 'border-top', 'border-bottom']) {
            const value = declared(w, node, property);
            if (!drawsNothing(value)) fail(`A fact sits in a box: ${nameOf(node)} declares ${property}: ${value}`);
          }
        }
      }
    } },

    // ---------- Text sizes ----------
    { pattern: /^no text of the hero is under (.+)px$/, run: (w, minimum) => {
      if (!(Number(minimum) > 0)) fail(`Bad size "${minimum}"`);
      for (const { text, holder } of heroTexts(w)) if (fontSize(w, holder) < Number(minimum)) fail(`"${text}" is ${fontSize(w, holder)}px, under ${minimum}px`);
    } },
    { pattern: /^the specialization of the hero is smaller than its role$/, run: (w) => {
      const [specialization, role] = [fontSize(w, query(w, '#hero .sub')), fontSize(w, query(w, '#hero .role'))];
      if (!(specialization < role)) fail(`The specialization is ${specialization}px and the role ${role}px`);
    } },
    { pattern: /^no fact of the hero and no label of a fact is under (.+)px$/, run: (w, minimum) => {
      if (!(Number(minimum) > 0)) fail(`Bad size "${minimum}"`);
      for (const node of threeFacts(w).flatMap((item) => [item.fact, item.label])) {
        shown(w, node);
        if (fontSize(w, node) < Number(minimum)) fail(`"${words(node.textContent ?? '')}" is ${fontSize(w, node)}px, under ${minimum}px`);
      }
    } },

    // ---------- The buttons ----------
    { pattern: /^the hero has (\d+) buttons$/, run: (w, count) => {
      if (buttons(w).length !== Number(count)) fail(`The hero has ${buttons(w).length} buttons`);
      for (const button of buttons(w)) shown(w, button, `"${spoken(w, button)}"`);
    } },
    { pattern: /^button (.+) of the hero is "(.+)", (.+), and leads to (.+)$/, run: (w, position, name, style, destination) => {
      const button = buttons(w)[Number(position) - 1] ?? fail(`The hero has no button ${position}`);
      if (spoken(w, button) !== name) fail(`Button ${position} is "${spoken(w, button)}"`);
      if (styleOf(w, button) !== style) fail(`"${name}" is ${styleOf(w, button)}, not ${style}`);
      const download = destination === 'the download of cv.pdf';
      const href = download ? `../${DELIVERY.cvPdf}` : destination;
      if (button.getAttribute('href') !== href || button.hasAttribute('download') !== download) fail(`"${name}" leads to ${button.getAttribute('href')}${button.hasAttribute('download') ? ' as a download' : ''}`);
    } },
    { pattern: /^the buttons of the hero show, in order, "(.+)", "(.+)" and "(.+)"$/, run: (w, ...expected) => {
      // Arrows are decoration for assistive technology, and part of what is seen.
      const seen = threeButtons(w).map((button) => seenTexts(w, button).map((item) => item.text).join(' '));
      if (JSON.stringify(seen) !== JSON.stringify(expected)) fail(`The buttons show ${JSON.stringify(seen)}`);
    } },
    { pattern: /^screen readers get the buttons of the hero, in order, as "(.+)", "(.+)" and "(.+)"$/, run: (w, ...expected) => {
      const read = threeButtons(w).map((button) => spoken(w, button));
      if (JSON.stringify(read) !== JSON.stringify(expected)) fail(`Screen readers get ${JSON.stringify(read)}`);
    } },
    { pattern: /^the contact button of the hero (takes the width that is left in the row|is as wide as its text|<width>)$/, run: (w, width) => {
      const list = row(w);
      if (!sideBySide(w, list)) fail('The buttons are not in a row');
      const grows = (node: Element) => {
        const flex = declared(w, node, 'flex');
        const short = flex === undefined ? '0' : flex === 'auto' ? '1' : flex === 'none' ? '0' : splitSpaces(flex)[0];
        return Number(declared(w, node, 'flex-grow') ?? short);
      };
      const mine = contact(w);
      if (width === 'takes the width that is left in the row') {
        if (/^wrap/.test(declared(w, list, 'flex-wrap') ?? 'nowrap')) fail('The buttons may take two rows');
        if (!(grows(mine) > 0) || buttons(w).some((button) => button !== mine && grows(button) !== 0)) fail(`The buttons grow ${buttons(w).map(grows)}`);
      } else if (width === 'is as wide as its text') {
        const sized = ['width', 'min-width', 'flex-basis'].filter((property) => !['auto', '0', undefined].includes(declared(w, mine, property)));
        const basis = splitSpaces(declared(w, mine, 'flex') ?? '')[2];
        if (grows(mine) !== 0 || sized.length || (basis !== undefined && basis !== 'auto')) fail(`The contact button grows ${grows(mine)} ${sized.join(' ')}`);
      } else fail(`Unknown width "${width}"`);
    } },
    { pattern: /^I hover over the contact button of the hero$/, run: (w) => {
      shown(w, contact(w));
      hovered.set(w, contact(w));
    } },
    { pattern: /^a ring shows around the contact button of the hero$/, run: (w) => {
      const button = hovered.get(w) ?? fail('Nothing is hovered');
      if (ringed(w, button, false)) fail('The contact button has a ring before the hover');
      if (!ringed(w, button, true)) fail('No ring shows on hover');
    } },

    // ---------- The quality seal ----------
    { pattern: /^no bdd-pipeline logo other than the hero's quality seal is a link or inside one$/, run: (w) => {
      const others = all(w.document, '.bdd-mark, img[src*="bdd-logo"]').filter((mark) => !seal(w).contains(mark));
      if (!others.length) fail('The page has no other bdd-pipeline logo');
      for (const mark of others) if (mark.closest('a') || mark.querySelector('a')) fail(`A logo is a link (${nameOf(mark)})`);
    } },
    { pattern: /^screen readers get the bdd-pipeline insignia as "bdd-pipeline"$/, run: (w) => {
      const insignia = query(w, '#bdd-pipeline .bdd-mark.insignia');
      if (insignia.getAttribute('role') !== 'img' || insignia.getAttribute('aria-label') !== 'bdd-pipeline') fail(`The insignia is ${insignia.getAttribute('role')} "${insignia.getAttribute('aria-label')}"`);
      shown(w, insignia);
      for (const img of all(insignia, 'img')) if (img.getAttribute('alt') !== '') fail('A logo image has a text alternative of its own');
    } },
    { pattern: /^screen readers get the hero's quality seal as the link "(.+)"$/, run: (w, name) => {
      const link = seal(w);
      if (link.tagName !== 'A' || !link.getAttribute('href')) fail('The seal is no link');
      // Its name comes from its own text: nothing renames it and nothing makes it an image.
      for (const node of [link, ...all(link, '*')]) {
        const override = ['role', 'aria-label', 'aria-labelledby'].find((attribute) => node.hasAttribute(attribute));
        if (override) fail(`The seal declares ${override}="${node.getAttribute(override)}"`);
      }
      for (const img of all(link, 'img')) if (img.getAttribute('alt') !== '') fail('The seal\'s logo has a text alternative');
      const read = spokenText(w.sheet, link, w.media);
      if (read !== name) fail(`Screen readers get "${read}", not "${name}"`);
    } },
    { pattern: /^the hero's quality seal shows the lines "(.+)" and "(.+)"$/, run: (w, ...expected) => {
      const read = sealLines(w).map((line) => line.text);
      if (JSON.stringify(read) !== JSON.stringify(expected)) fail(`The seal shows ${JSON.stringify(read)}`);
    } },
    { pattern: /^the hero's quality seal has no tooltip$/, run: (w) => {
      const nodes = [seal(w), ...all(seal(w), '*')];
      for (let node = seal(w).parentElement; node && node.id !== 'hero'; node = node.parentElement) nodes.push(node);
      for (const node of nodes) if (node.hasAttribute('title') || node.querySelector(':scope > title')) fail(`The seal has a tooltip: "${node.getAttribute('title')}"`);
    } },
    { pattern: /^I activate the hero's quality seal$/, run: (w) => {
      if (w.kind !== 'portfolio') fail('The portfolio is not open');
      // A visitor clicks what they see: the hero is in view.
      if (w.viewport.panel !== 'hero') w.scrollTo('hero');
      shown(w, seal(w));
      activate(w, seal(w));
    } },
    { pattern: /^the logo of the hero's quality seal stands (above|beside|<place>) its two lines$/, run: (w, place) => {
      const [logo, lines] = [sealLogo(w), sealLines(w)];
      shown(w, logo);
      if (lines.some((line) => logo.contains(line.holder) || !precedes(logo, line.holder)) || reversed(w, seal(w))) fail('The logo does not come before the lines');
      const found = sealBesideItsLines(w) ? 'beside' : 'above';
      if (found !== place) fail(`The logo stands ${found} the lines, not ${place}`);
    } },
    { pattern: /^the hero's quality seal sits clear of every text and button of the hero$/, run: (w) => sealIsClear(w) },
    { pattern: /^the hero shows its name, its three facts, its three buttons and its quality seal$/, run: (w) => {
      shown(w, query(w, '#hero h1'), 'The name');
      for (const item of threeFacts(w)) for (const node of [item.fact, item.label]) shown(w, node, `"${words(node.textContent ?? '')}"`);
      for (const button of threeButtons(w)) {
        shown(w, button, `"${spoken(w, button)}"`);
        if (!seenTexts(w, button).length) fail(`"${spoken(w, button)}" shows no text`);
      }
      shown(w, seal(w), 'The quality seal');
      shown(w, sealLogo(w), 'The logo of the quality seal');
      sealLines(w);
    } },
    { pattern: /^the hero's quality seal is printed with the lines "(.+)" and "(.+)" in dark ink$/, run: (w, ...expected) => {
      if (w.media.type !== 'print') fail('The page is not printing');
      const lines = sealLines(w);
      if (JSON.stringify(lines.map((line) => line.text)) !== JSON.stringify(expected)) fail(`The seal prints ${JSON.stringify(lines.map((line) => line.text))}`);
      for (const { text, holder } of lines) if (!h.inkOf(w, holder).colours.every(isDarkInk)) fail(`"${text}" does not print in dark ink`);
      shown(w, sealLogo(w), 'The logo of the quality seal');
    } },
    { pattern: /^the hero's quality seal is printed at the left margin, where the name of the hero starts$/, run: (w) => {
      if (w.media.type !== 'print') fail('The page is not printing');
      atLeftMargin(w, query(w, '#hero h1'), 'The name');
      atLeftMargin(w, sealLogo(w), 'The logo of the quality seal');
      for (const { text, holder } of sealLines(w)) atLeftMargin(w, holder, `"${text}"`);
    } },

    // ---------- The language toggle and the Tab order ----------
    { pattern: /^the language toggle shows "(.+)" and nothing else$/, run: (w, code) => {
      const node = toggle(w);
      const read = seenTexts(w, node).map((item) => item.text).join(' ');
      if (read !== code) fail(`The language toggle shows "${read}"`);
      for (const part of [node, ...all(node, '*')]) {
        if (['IMG', 'PICTURE', 'CANVAS'].includes(part.tagName.toUpperCase()) || part.tagName.toLowerCase() === 'svg') fail('The toggle draws a picture');
        const content = w.sheet.value(part, 'content', w.media, { pseudo: true })?.trim();
        if (content !== undefined && !['none', 'normal', '""', "''"].includes(content)) fail(`The toggle also draws ${content}`);
        if (!drawsNothing(declared(w, part, 'background-image'))) fail('The toggle draws a picture behind its code');
      }
    } },
    { pattern: /^stop (.+) of the Tab order is (.+)$/, run: (w, position, control) => {
      const controls = all(w.document, 'a[href], button, input, select, textarea, summary, [tabindex]')
        .filter((node) => !node.closest('dialog:not([open])') && reachableByTab(w.sheet, node, w.media));
      if (controls.some((node) => Number(node.getAttribute('tabindex') ?? 0) > 0)) fail('A positive tabindex changes the order');
      const found = controls[Number(position) - 1] ?? fail(`Tab has no stop ${position}`);
      if (found !== controlNamed(w, control)) fail(`Stop ${position} is ${found.outerHTML.slice(0, 80)}`);
    } },

    // ---------- The panel in view ----------
    { pattern: /^the (.+) panel is in view$/, run: (w, name) => {
      const id = panelId(name);
      if (w.kind !== 'portfolio' || w.viewport.panel !== id) fail(`The panel in view is ${w.viewport.panel}, not ${id}`);
    } }
  ];
}
