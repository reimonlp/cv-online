import { PANELS, PROFILE, UI, badgeParts, logoPlacement, panel as panelById, splitLastWord } from '../core/panels.mjs';
import { ROOT, otherAddress } from '../core/addresses.mjs';
import { CONTACT, DELIVERY, fullSize, imageEntry, nextLanguage, resolveLanguage } from '../core/rules.mjs';
import { CASE_ICONS, fanSvg, pwmWaveSvg, seamSvg, towerSvg } from './art.mjs';
import { CASE_FRAMES, CASE_ROWS, narrationNodes } from './case.mjs';

// ---------- DOM helpers ----------

// A number and its unit never part at the end of a line.
const UNIT = /(\d) (?=(?:°C|W|mm|kHz|rpm|s|%)(?![\p{L}\d]))/gu;
const bound = (text) => text.replace(UNIT, '$1\u00a0');

// Nor does a word part at its hyphen in a title, or a name that goes on with a capital or a number ("Wi-Fi", "AGPL-3.0") in a
// text. An element holds it, so the text is copied and found as it is written. Some screen readers stop at each element, so the
// other words of a text break at their hyphen; and in a flex box, a button's for example, the pieces would lose their spaces.
const hyphenated = (next) => new RegExp(`([\\p{L}\\d][\\p{L}\\d.]*(?:-(?=${next})[\\p{L}\\d.]*[\\p{L}\\d])+)`, 'u');
const IN_A_TITLE = hyphenated('[\\p{L}\\d]');
const IN_A_TEXT = hyphenated('[\\p{Lu}\\d]');
const HELD = { h1: IN_A_TITLE, h2: IN_A_TITLE, h3: IN_A_TITLE, h4: IN_A_TITLE, p: IN_A_TEXT, li: IN_A_TEXT, dd: IN_A_TEXT, b: IN_A_TEXT };
const whole = (document, text, held) => text.split(held)
  .map((part, index) => (index % 2 ? h(document, 'span', { class: 'whole' }, part) : part)).filter(Boolean);

export function h(document, tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === false) continue;
    node.setAttribute(name, value === true ? '' : String(value));
  }
  const written = (child) => (typeof child !== 'string' ? child : HELD[tag] ? whole(document, bound(child), HELD[tag]) : bound(child));
  node.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false).flatMap(written));
  return node;
}

export function svg(document, markup) {
  const template = document.createElement('template');
  template.innerHTML = markup;
  return template.content.firstElementChild;
}

// Narrower copies and the shown width, for the images that have them (see IMAGES); `site` is the way to
// the site's root from the page that shows them.
function responsive(src, site) {
  const entry = imageEntry(src);
  if (!entry) return {};
  const base = src.replace(/\.webp$/, '');
  const srcset = [...entry.variants.map((width) => `${site}${base}-${width}.webp ${width}w`), `${site}${src} ${entry.width}w`].join(', ');
  return { srcset, sizes: entry.sizes };
}

// On a project page, which scrolls, the file's pixels reserve the image's box, so the text does not move while it arrives.
export const image = (document, src, alt = '', extra = {}, site = ROOT.portfolio) =>
  h(document, 'img', { src: `${site}${src}`, alt, loading: 'lazy', decoding: 'async', ...responsive(src, site), ...(site === ROOT.page ? fullSize(src) : {}), ...extra });

// The mark on the corner of a capture's frame that says it enlarges (R17). Screen readers get that from the button's name.
const ENLARGE = '<svg class="enlarge" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';

// A screenshot the viewer can enlarge: activating it opens the full file in ui/viewer.
// `extra` reaches the image, e.g. the width and height that reserve the box of a capture shown whole.
const zoomable = (document, language, shot, extra = {}) =>
  h(document, 'button', { type: 'button', class: 'zoom', 'data-role': 'zoom', 'aria-label': `${UI.viewer.open[language]}: ${shot.alt[language]}` },
    image(document, shot.src, shot.alt[language], extra), svg(document, ENLARGE));

// A title with one emphasised fragment, e.g. "bdd-" + <em>pipeline</em>.
export function emphasised(document, title, highlight) {
  if (!highlight) return [title];
  const at = title.indexOf(highlight);
  if (at < 0) return [title];
  return [title.slice(0, at), h(document, 'em', {}, highlight), title.slice(at + highlight.length)];
}

function chips(document, items, language, label) {
  if (!items?.length) return null;
  return h(document, 'ul', { class: 'chips', 'aria-label': label[language] },
    items.map((item) => h(document, 'li', {}, item[language])));
}

function heading(document, panel, language, tag = 'h2') {
  return h(document, tag, { id: `${panel.id}-title` },
    emphasised(document, panel.title[language], panel.highlight?.[language]));
}

// A panel's label; a project names its chapter first ("Software · …"), marked so each chapter keeps one colour.
export function label(document, item, language, kind) {
  if (!item.eyebrow) return null;
  const text = item.eyebrow[language];
  const at = text.indexOf(' · ');
  if (!item.chapter || at < 0) return h(document, 'p', { class: kind }, text);
  return h(document, 'p', { class: kind },
    h(document, 'span', { class: 'chapter', 'data-chapter': item.chapter }, text.slice(0, at)), text.slice(at));
}

function section(document, panel, kind, ...children) {
  return h(document, 'section', { class: `panel ${kind}`, id: panel.id, 'aria-labelledby': `${panel.id}-title` }, ...children);
}

// ---------- Panels ----------

function hero(document, panel, language) {
  const [first, ...rest] = panel.title[language].split(' ');
  // "Descargar CV": phones show only the last word, and assistive technology reads both.
  const [verb, file] = splitLastWord(panel.download[language]);
  return section(document, panel, 'hero',
    h(document, 'h1', { id: `${panel.id}-title` }, first, h(document, 'br'), rest.join(' ')),
    h(document, 'p', { class: 'role' }, panel.role[language]),
    h(document, 'p', { class: 'sub' }, panel.subtitle[language]),
    h(document, 'dl', { class: 'facts' }, panel.facts.map((fact) => h(document, 'div', {},
      h(document, 'dt', {}, fact.value[language]),
      h(document, 'dd', {}, fact.label[language])))),
    h(document, 'div', { class: 'controls' },
      // Writing to Ramón is what the page is for, so it comes first and filled, at every size.
      h(document, 'a', { class: 'btn', href: `mailto:${CONTACT.email}`, 'data-role': 'hero-email' }, panel.jumps.contact[language]),
      h(document, 'a', { class: 'btn outline', href: `#${PANELS[1].id}`, 'data-role': 'jump-projects' }, panel.jumps.projects[language], h(document, 'span', { class: 'jump-arrow', 'aria-hidden': 'true' }, '↓')),
      h(document, 'a', { class: 'btn outline', href: ROOT.portfolio + DELIVERY.cvPdf[language], download: DELIVERY.cvName, 'data-role': 'cv-download' },
        h(document, 'span', {}, h(document, 'span', { class: 'verb' }, verb), file), h(document, 'span', { class: 'file-arrow', 'aria-hidden': 'true' }, '↓'))),
    h(document, 'img', {
      class: 'portrait',
      src: ROOT.portfolio + panel.portrait.src,
      ...responsive(panel.portrait.src, ROOT.portfolio),
      alt: panel.portrait.alt[language],
      width: panel.portrait.width,
      height: panel.portrait.height,
      fetchpriority: 'high',
      decoding: 'async'
    }));
}

// A documentary photo and the copy on a card: beside each other at 960px or more, the card anchored bottom-left; the photo on top below.
function work(document, panel, language) {
  const [photo] = panel.photos;
  return section(document, panel, 'work',
    h(document, 'div', { class: 'work-photo', 'aria-hidden': 'true' }, image(document, photo)),
    h(document, 'div', { class: 'work-copy' },
      label(document, panel, language, 'eyebrow'),
      heading(document, panel, language),
      h(document, 'p', { class: 'lead' }, panel.lead[language]),
      chips(document, panel.stack ?? panel.tags, language, panel.tagsLabel ?? UI.stack),
      pageLink(document, panel, language)));
}

// An editorial poster: the group photo on top, the copy and its two figures, told as lines, below it.
function poster(document, panel, language) {
  const [photo] = panel.photos;
  return section(document, panel, 'poster',
    h(document, 'div', { class: 'poster-band' },
      h(document, 'div', { class: 'poster-copy' },
        label(document, panel, language, 'eyebrow'),
        heading(document, panel, language),
        h(document, 'p', { class: 'lead' }, panel.lead[language]),
        pageLink(document, panel, language)),
      h(document, 'ul', { class: 'poster-stats' }, panel.stats.map((stat) => h(document, 'li', {},
        h(document, 'b', {}, stat.value[language]), ' ', stat.label[language])))),
    h(document, 'figure', { class: 'poster-photo', 'aria-hidden': 'true' }, image(document, photo)));
}

// A project's public repository, named by its address without the scheme.
const repoLink = (document, panel) =>
  panel.link && h(document, 'a', { href: panel.link, target: '_blank', rel: 'noopener noreferrer' }, panel.link.replace('https://', ''));

// A panel's link to its project page (R41, R44, R48): inside the site, drawn as the panel's one button.
const pageLink = (document, { page }, language) =>
  page && h(document, 'p', { class: 'to-page' }, h(document, 'a', { class: 'btn', href: page.href }, page.label[language]));

// The site's one Android phone (R45): a bezel round a status bar (fixed time, punch-hole camera,
// signal, wifi and battery), Chrome's address pill when the capture is a website, the screen and the
// gesture bar. The bars are decoration; the screen holds the capture, a button when it is an app
// screenshot (R17). The host is the container whose width sizes every part of the phone.
export const android = (document, screen, address) => h(document, 'div', { class: 'droid' }, h(document, 'div', { class: 'android' },
  h(document, 'div', { class: 'status', 'aria-hidden': 'true' },
    h(document, 'span', {}, '10:41'),
    h(document, 'i', { class: 'cam' }),
    h(document, 'span', { class: 'icons' }, h(document, 'i', { class: 'sig' }), h(document, 'i', { class: 'wifi' }), h(document, 'i', { class: 'bat' }))),
  address && h(document, 'div', { class: 'omni', 'aria-hidden': 'true' }, h(document, 'span', {}, address)),
  h(document, 'div', { class: 'screen-area' }, screen),
  h(document, 'div', { class: 'gesture', 'aria-hidden': 'true' }, h(document, 'i'))));

// One phone capture as the panel's protagonist beside the copy and its callout; `flip` swaps the sides
// at 960px or more, so two such panels in a row do not look alike.
function spotlightPhone(document, panel, language, { flip = false } = {}) {
  const [heroShot] = panel.shots;
  return section(document, panel, flip ? 'spot spot-flip' : 'spot',
    h(document, 'div', { class: 'spot-copy' },
      label(document, panel, language, 'kicker'),
      heading(document, panel, language),
      h(document, 'p', { class: 'lead' }, panel.lead[language]),
      panel.callout && h(document, 'blockquote', { class: 'callout' }, panel.callout[language]),
      pageLink(document, panel, language)),
    h(document, 'figure', { class: 'hero-phone' },
      android(document, zoomable(document, language, heroShot)),
      heroShot.caption && h(document, 'figcaption', {}, heroShot.caption[language])));
}

// A hardware blueprint: the copy and its spec rows beside one phone capture.
function blueprint(document, panel, language) {
  const [heroShot] = panel.shots;
  return section(document, panel, 'blueprint',
    h(document, 'div', { class: 'bp-copy' },
      label(document, panel, language, 'kicker'),
      heading(document, panel, language),
      h(document, 'p', { class: 'lead' }, panel.lead[language]),
      h(document, 'dl', { class: 'specs' }, panel.specs.map(({ key, val }) => h(document, 'div', {},
        h(document, 'dt', {}, key[language]),
        h(document, 'dd', {}, val[language])))),
      pageLink(document, panel, language)),
    h(document, 'figure', { class: 'hero-phone' },
      android(document, zoomable(document, language, heroShot)),
      heroShot.caption && h(document, 'figcaption', {}, heroShot.caption[language])));
}

// A project's label, title, text, technologies and repository; `id` names its title for the panel.
function artCopy(document, item, language, id, { beforeChips, afterChips } = {}) {
  return h(document, 'div', { class: 'art-copy' },
    label(document, item, language, 'kicker'),
    h(document, 'h2', { id: `${id}-title` }, emphasised(document, item.title[language], item.highlight?.[language])),
    h(document, 'p', { class: 'lead' }, item.lead[language]),
    beforeChips,
    chips(document, item.stack, language, UI.stack),
    item.link && h(document, 'p', { class: 'repo' }, repoLink(document, item)),
    pageLink(document, item, language),
    afterChips);
}

function art(document, panel, language, { background, beforeChips, afterChips, figure, modifier = '' }) {
  return section(document, panel, `art${modifier ? ` ${modifier}` : ''}`,
    h(document, 'div', { class: 'art-bg', 'aria-hidden': 'true' }, background),
    artCopy(document, panel, language, panel.id, { beforeChips, afterChips }),
    h(document, 'div', { class: 'art-figure' }, figure));
}

// The one window header of the site (R43): a title or address on the left, then minimise, maximise
// and close drawn as glyphs. `attributes` makes it the caption or hides it from screen readers.
export const windowBar = (document, title, tag = 'div', attributes = {}) => h(document, tag, { class: 'bar', ...attributes },
  h(document, 'span', { class: 'addr' }, title),
  h(document, 'span', { class: 'ctl', 'aria-hidden': 'true' }, h(document, 'i', { class: 'min' }), h(document, 'i', { class: 'max' }), h(document, 'i', { class: 'cls' })));

// The typical case: two phases of roles, my approval between them and the close, each row with its
// pictogram and gate. It renders the finished case; ui/case plays it frame by frame. The drawing is
// hidden from screen readers, which get what each role does and the same case as a list of gate
// results (R25).
export function agentCase(document, loop, language) {
  const last = CASE_FRAMES.at(-1);
  const row = (id, ...content) => h(document, 'li', { 'data-row': id, 'data-state': last.states[id] },
    h(document, 'i', { class: 'gate' }), svg(document, CASE_ICONS[id]), ...content);
  const phase = ({ title, roles }, index) => h(document, 'li', { class: 'phase' },
    h(document, 'b', {}, h(document, 'span', { class: 'step', 'aria-hidden': 'true' }, String(index + 1)), title[language]),
    h(document, 'ol', { class: 'roles' }, roles.map(({ id, does }) =>
      row(id, h(document, 'code', {}, id), h(document, 'span', {}, does[language])))));
  const [specify, build] = loop.phases;
  const results = CASE_FRAMES.filter((frame) => frame.states[frame.row] !== 'working');
  return [
    h(document, 'ol', { class: 'loop', 'aria-hidden': 'true' },
      phase(specify, 0),
      h(document, 'li', { class: 'approval' }, row('approval', h(document, 'span', {}, loop.approval[language]))),
      phase(build, 1),
      h(document, 'li', { class: 'done' }, row('done', h(document, 'span', {}, loop.done[language])))),
    h(document, 'p', { class: 'narration', 'aria-hidden': 'true' }, narrationNodes(document, last, language)),
    h(document, 'dl', { class: 'sr-only' }, CASE_ROWS.filter((item) => item.kind === 'role').flatMap(({ id, does }) =>
      [h(document, 'dt', {}, id), h(document, 'dd', {}, does[language])])),
    h(document, 'ol', { class: 'sr-only', 'aria-label': loop.label[language] }, results.map((frame) =>
      h(document, 'li', {}, narrationNodes(document, frame, language).map((part) => (typeof part === 'string' ? part : `${part.textContent}:`)))))
  ];
}

function bddPipeline(document, panel, language) {
  return art(document, panel, language, {
    background: h(document, 'span', { class: 'ghost' }, 'Given', h(document, 'br'), 'When', h(document, 'br'), 'Then'),
    figure: agentCase(document, panel.loop, language)
  });
}

// The home NAS and the fan controller built for it, half the panel each, split by a charged golden
// diagonal with a plus on it: archnas plus the board that cools it.
function nasAndFan(document, panel, language) {
  const { nas } = panel;
  const [board] = panel.shots;
  return h(document, 'section', { class: 'panel art duo', id: panel.id, 'aria-labelledby': `archnas-title ${panel.id}-title` },
    h(document, 'div', { class: 'half half-nas' },
      artCopy(document, nas, language, 'archnas'),
      h(document, 'div', { class: 'art-figure' }, svg(document, towerSvg()))),
    h(document, 'div', { class: 'seam', 'aria-hidden': 'true' },
      svg(document, seamSvg('bolt-v', { width: 160, height: 100, across: 'x' })),
      svg(document, seamSvg('bolt-h', { width: 100, height: 60, across: 'y' })),
      h(document, 'span', { class: 'plus' }, '+')),
    h(document, 'div', { class: 'half half-fan' },
      h(document, 'div', { class: 'art-bg', 'aria-hidden': 'true' }, svg(document, pwmWaveSvg())),
      artCopy(document, panel, language, panel.id),
      h(document, 'div', { class: 'art-figure' }, svg(document, fanSvg()), image(document, board.src, board.alt[language], { class: 'board' }))));
}

// WhatsApp's own markup: *bold* and `monospace`, one line per row.
function whatsappText(document, text) {
  const inline = (part) => {
    if (part.startsWith('*')) return h(document, 'b', {}, part.slice(1, -1));
    if (part.startsWith('`')) return h(document, 'code', {}, part.slice(1, -1));
    return part;
  };
  return h(document, 'span', { class: 'text' }, text.split('\n').flatMap((line, index) => [
    ...(index > 0 ? [h(document, 'br')] : []),
    ...line.split(/(\*[^*]+\*|`[^`]+`)/).filter(Boolean).map(inline)
  ]));
}

// reiBOT's sample conversation as WhatsApp (R46): the header and the input bar are decoration, the list is
// the conversation. `site` is the way to the site's root from the page that shows it.
export const whatsapp = (document, panel, language, site = ROOT.portfolio) => {
  const [avatar] = panel.shots;
  return h(document, 'div', { class: 'wa' },
    h(document, 'div', { class: 'wa-head', 'aria-hidden': 'true' },
      h(document, 'i', { class: 'back' }),
      image(document, avatar.src, '', {}, site),
      h(document, 'p', {}, h(document, 'b', {}, panel.title[language]), h(document, 'small', {}, panel.chat.status[language])),
      h(document, 'span', { class: 'acts' }, h(document, 'i'), h(document, 'i'), h(document, 'i'))),
    h(document, 'ol', { class: 'chat', 'aria-label': panel.chat.label[language] }, panel.chat.messages.map((message) =>
      h(document, 'li', { class: message.from, lang: 'es' },
        message.quote && h(document, 'blockquote', {}, h(document, 'b', {}, panel.chat.you[language]), whatsappText(document, message.quote)),
        whatsappText(document, message.text),
        h(document, 'span', { class: 'time' }, message.time),
        message.reaction && h(document, 'span', { class: 'reaction' }, message.reaction)))),
    h(document, 'div', { class: 'wa-input', 'aria-hidden': 'true' }, h(document, 'span', {}, panel.chat.input[language]), h(document, 'i')));
};

// The eye and the chat on the left at 960px or more, the copy on the right.
function reibot(document, panel, language) {
  const [avatar] = panel.shots;
  return art(document, panel, language, {
    modifier: 'art-flip',
    background: h(document, 'div', { class: 'rings' }),
    figure: [
      h(document, 'div', { class: 'eye' }, image(document, avatar.src, avatar.alt[language])),
      h(document, 'div', { class: 'rb-phone' }, android(document, whatsapp(document, panel, language)))
    ]
  });
}

// The original app as it was: one capture of its real page in a window frame, shown whole and
// enlarged by the viewer, with the intake seal over the window's corner as artwork (R37). The header
// reproduces the app's own page title, untranslated and hidden from screen readers: the capture's
// description already says what it shows (R43).
function introCourse(document, panel, language) {
  const [capture] = panel.shots;
  const { width, height } = imageEntry(capture.src);
  return art(document, panel, language, {
    background: h(document, 'span', { class: 'ghost' }, '16'),
    figure: [
      h(document, 'div', { class: 'browser' }, windowBar(document, 'Curso Inicial 2022 - UNLP Informática', 'div', { 'aria-hidden': 'true' }), zoomable(document, language, capture, { width, height })),
      image(document, panel.seal.src, panel.seal.alt[language], { class: 'seal' })
    ]
  });
}

// A site in production: the desktop capture in a browser window with the publish flow under it, beside
// the copy and its live link. The capture is decorative (R35) and reproduces the site's address, untranslated (R1).
function disparate(document, panel, language) {
  const address = new URL(panel.live.href).host;
  return section(document, panel, 'mtd',
    h(document, 'div', { class: 'mtd-copy' },
      label(document, panel, language, 'eyebrow'),
      heading(document, panel, language),
      h(document, 'p', { class: 'lead' }, panel.lead[language]),
      pageLink(document, panel, language),
      h(document, 'a', { class: 'mtd-live', href: panel.live.href, target: '_blank', rel: 'noopener noreferrer' },
        h(document, 'span', { class: 'mtd-pulse', 'aria-hidden': 'true' }), panel.live.label[language])),
    h(document, 'div', { class: 'mtd-figure' },
      h(document, 'div', { class: 'mtd-tiles', 'aria-hidden': 'true' },
        h(document, 'div', { class: 'mtd-desk' }, windowBar(document, address), image(document, panel.captures.desktop))),
      h(document, 'ol', { class: 'mtd-flow' }, panel.flow.map((step) => h(document, 'li', {}, step[language])))));
}

// The FAU tiles' icons, drawn with strokes in the panel's colour; decoration, so screen readers skip them.
const TILE_ICONS = {
  workstation: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/></svg>',
  bookshop: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/></svg>',
  server: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="3" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="7" rx="1.5"/><path d="M8 6.5h.01M8 17.5h.01M12 6.5h5M12 17.5h5"/></svg>',
  plotter: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2" y="8" width="20" height="8" rx="1.5"/><path d="M6 8V5h12v3M7 16v3h10v-3M5 12h3"/></svg>'
};

// A copy centre's support as a work order beside the photo that proves it, the equipment in his care under the photo (R32).
function bench(document, panel, language) {
  const { checklist, photo } = panel;
  return section(document, panel, 'bench',
    h(document, 'div', { class: 'bench-copy' },
      label(document, panel, language, 'eyebrow'),
      heading(document, panel, language),
      h(document, 'p', { class: 'lead' }, panel.lead[language]),
      h(document, 'figure', { class: 'order' },
        h(document, 'figcaption', {}, checklist.title[language]),
        h(document, 'ul', {}, checklist.rows.map((row) => h(document, 'li', {}, row[language]))))),
    h(document, 'div', { class: 'bench-proof' },
      h(document, 'figure', { class: 'bench-photo' },
        image(document, photo.src, photo.alt[language])),
      h(document, 'ul', { class: 'scope', 'aria-label': panel.tilesLabel[language] }, panel.tiles.map((tile) =>
        h(document, 'li', { class: `tile ${tile.icon}` }, svg(document, TILE_ICONS[tile.icon]), h(document, 'span', {}, tile.name[language]))))));
}

// The family restobar: its photo as the protagonist, sharp and framed, beside the copy (R38).
function restobar(document, panel, language) {
  const [photo] = panel.photos;
  return section(document, panel, 'rb',
    h(document, 'div', { class: 'rb-copy' },
      label(document, panel, language, 'eyebrow'),
      heading(document, panel, language),
      h(document, 'p', { class: 'lead' }, panel.lead[language]),
      chips(document, panel.tags, language, panel.tagsLabel)),
    h(document, 'figure', { class: 'rb-frame', 'aria-hidden': 'true' }, image(document, photo)));
}

// The app's favicon, a pizza slice, in front of its wordmark; decoration, so screen readers skip it.
const PIZZA_SLICE = '<svg class="slice" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M6 12 Q32 2 58 12 L33 60 Q32 62 31 60 Z" fill="#f4b73f"/><path d="M6 12 Q32 2 58 12 L56 17 Q32 8 8 17 Z" fill="#d9822b"/><circle cx="24" cy="22" r="5" fill="#c9302c"/><circle cx="40" cy="22" r="5" fill="#c9302c"/><circle cx="32" cy="36" r="4.5" fill="#c9302c"/><circle cx="29" cy="49" r="3" fill="#c9302c"/></svg>';

// The app's logotype as the panel title: the slice, then "Py" and the rest in the app's two colours.
// It is a name, the same in every language, read as one word.
export const wordmark = (document, panel, language, tag = 'h2') => {
  const name = panel.title[language];
  return h(document, tag, { id: `${panel.id}-title`, class: 'wordmark' },
    svg(document, PIZZA_SLICE), h(document, 'span', {}, h(document, 'span', { class: 'py' }, name.slice(0, 2)), h(document, 'span', { class: 'zza' }, name.slice(2))));
};

// One recipe's costing as a till receipt: a list of label and value pairs, read as such (R25). The Pyzza! page shows it.
export const ticket = (document, receipt, language) => h(document, 'figure', { class: 'ticket' },
  h(document, 'figcaption', {}, receipt.title[language]),
  h(document, 'dl', {}, receipt.rows.map((row) => h(document, 'div', { class: row.kind },
    h(document, 'dt', {}, row.label[language]), h(document, 'dd', {}, row.value[language])))),
  h(document, 'p', {}, receipt.note[language]));

// The Margarita's costing in a browser window beside the wordmark; the receipt and the other screens live on the project page.
function pizzaVenture(document, panel, language) {
  const node = art(document, panel, language, {
    modifier: 'art-flip',
    figure: [
      h(document, 'figure', { class: 'browser' },
        // The window's header is the capture's caption, shown and read once (R43).
      windowBar(document, panel.app.caption[language], 'figcaption'),
        zoomable(document, language, panel.app))
    ]
  });
  node.querySelector(`#${panel.id}-title`).replaceWith(wordmark(document, panel, language));
  return node;
}

// The week's results projected on a screen between velvet curtains, the title and the link under it.
function cinema(document, panel, language) {
  return section(document, panel, 'cinema-stage',
    h(document, 'div', { class: 'art-bg', 'aria-hidden': 'true' },
      h(document, 'i', { class: 'curtain' }),
      h(document, 'i', { class: 'curtain' }),
      h(document, 'i', { class: 'beam' })),
    h(document, 'div', { class: 'cinema-bar' },
      h(document, 'div', { class: 'cinema-head' },
        label(document, panel, language, 'kicker'),
        heading(document, panel, language),
        h(document, 'p', { class: 'lead' }, panel.lead[language])),
      pageLink(document, panel, language)),
    h(document, 'div', { class: 'cinema-screen' },
      h(document, 'div', { class: 'screen' }, zoomable(document, language, panel.app))));
}

// Two columns: the title, the language tiles and the spoken languages; then one row per field with its tools (R39).
function skills(document, panel, language) {
  return section(document, panel, 'skills',
    h(document, 'div', { class: 'sk-head' },
      heading(document, panel, language),
      h(document, 'ul', { class: 'langs', 'aria-label': UI.languages[language] }, panel.languages.map((item) =>
        h(document, 'li', {}, h(document, 'figure', {}, image(document, item.mark), h(document, 'figcaption', {}, item.name))))),
      h(document, 'p', { class: 'spoken' }, panel.spoken.map((item) =>
        h(document, 'span', {}, h(document, 'b', {}, item.name[language]), ` ${item.level[language]}`)))),
    h(document, 'dl', { class: 'sk-rows' }, panel.groups.map((group) => h(document, 'div', {},
      h(document, 'dt', {}, group.title[language]),
      h(document, 'dd', {}, group.items.map((item) => h(document, 'span', {}, item[language])))))));
}

function education(document, panel, language) {
  const logo = ({ logo }) => {
    const img = image(document, logo.src, logo.alt[language]);
    if (!logo.narrow) return img;
    return h(document, 'picture', {}, h(document, 'source', { media: '(max-width: 719px)', srcset: ROOT.portfolio + logo.narrow }), img);
  };
  return section(document, panel, 'education',
    heading(document, panel, language),
    h(document, 'div', { class: 'courses' }, panel.courses.map((course) => h(document, 'article', { class: 'course' },
      h(document, 'div', { class: 'plate' }, course.link
        ? h(document, 'a', { href: course.link, target: '_blank', rel: 'noopener noreferrer', 'aria-label': course.linkLabel[language] }, logo(course))
        : logo(course)),
      h(document, 'div', { class: 'course-copy' },
        h(document, 'p', { class: 'meta' }, course.meta[language]),
        h(document, 'h3', {}, course.title[language]),
        h(document, 'p', { class: 'detail' }, course.detail[language]))))));
}

function contact(document, panel, language) {
  return section(document, panel, 'contact',
    heading(document, panel, language),
    h(document, 'p', { class: 'lead' }, panel.lead[language]),
    h(document, 'a', { class: 'mail', href: `mailto:${CONTACT.email}`, 'data-role': 'contact-email' },
      h(document, 'span', {}, CONTACT.email), h(document, 'span', { 'aria-hidden': 'true' }, '→')),
    h(document, 'p', { class: 'location' }, panel.location[language]),
    h(document, 'ul', { class: 'channels' },
      channel(document, panel.channels.github, language, { href: PROFILE.github, target: '_blank', rel: 'noopener noreferrer', 'data-role': 'contact-github' },
        PROFILE.github.replace('https://', ''), '↗'),
      channel(document, panel.channels.cv, language, { href: ROOT.portfolio + DELIVERY.cvPdf[language], download: DELIVERY.cvName, 'data-role': 'contact-cv' }, null, '↓')),
    h(document, 'span', { class: 'mark', 'aria-hidden': 'true' }, 'reimon'));
}

function channel(document, item, language, attributes, address, arrow) {
  return h(document, 'li', {},
    h(document, 'a', attributes,
      h(document, 'span', { class: 'channel-label' }, item.label[language]),
      address && h(document, 'span', { class: 'channel-address' }, address),
      item.detail && h(document, 'span', { class: 'channel-detail' }, item.detail[language]),
      h(document, 'span', { class: 'channel-arrow', 'aria-hidden': 'true' }, arrow)));
}

const RENDERERS = {
  hero,
  turnero: work,
  'tareas-hogar': spotlightPhone,
  menu: (document, panel, language) => spotlightPhone(document, panel, language, { flip: true }),
  disparate,
  'bdd-pipeline': bddPipeline,
  germinator: blueprint,
  ventiladores: nasAndFan,
  reibot,
  cinema,
  'curso-inicial': introCourse,
  'centro-estudiantes': poster,
  fau: bench,
  friends: restobar,
  pyzza: pizzaVenture,
  conocimientos: skills,
  formacion: education,
  contacto: contact
};

// ---------- The bdd-pipeline logo (R40) ----------

// The logo holds both plates; the stylesheet shows the one for the real background behind it.
function bddMark(document, kind, attributes) {
  return h(document, 'span', { class: `bdd-mark ${kind}`, ...attributes },
    image(document, 'assets/site/bdd-logo.svg', '', { class: 'on-light' }),
    image(document, 'assets/site/bdd-logo-light.svg', '', { class: 'on-dark' }));
}

// A panel built with the pipeline carries a badge of its own (R40): its count of Gherkin scenarios
// with two lines that explain it, then, past a divider, the logo on the platinum plate (the dark plate
// on paper). It reads as text; the logo is decoration and the tooltip says what the badge claims.
function builtBadge(document, panel, language) {
  const { count, scenarios, verified } = badgeParts(panel, language);
  return h(document, 'p', { class: 'built-badge', title: UI.builtWith[language] },
    h(document, 'span', { class: 'count' },
      h(document, 'b', {}, count),
      h(document, 'span', { class: 'count-text' },
        h(document, 'span', {}, scenarios),
        h(document, 'small', {}, verified))),
    h(document, 'span', { class: 'badge-logo', 'aria-hidden': 'true' },
      image(document, 'assets/site/bdd-logo-platinum.svg', '', { class: 'on-dark' }),
      image(document, 'assets/site/bdd-logo.svg', '', { class: 'on-light' })));
}

// The site's own seal says what it is and opens the page that explains it.
function siteSeal(document, language) {
  const [claim, name] = splitLastWord(UI.builtWith[language]);
  return h(document, 'p', { class: 'built-with' },
    h(document, 'a', { href: panelById('bdd-pipeline').page.href, 'data-role': 'site-seal' },
      bddMark(document, 'mini', { 'aria-hidden': 'true' }),
      h(document, 'span', { class: 'seal-text' }, claim, h(document, 'b', {}, name))));
}

// The insignia opens the bdd-pipeline title row (above the title, beside it on short phones); a panel
// built with the pipeline ends its title row with its badge, which wider screens lift to the panel's
// bottom right; the hero carries the site's own seal at its bottom right.
function brand(document, panel, language, node) {
  const placement = logoPlacement(panel);
  if (!placement) return node;
  const title = node.querySelector(`#${panel.id}-title`);
  const row = (kind, ...parts) => { const holder = h(document, 'div', { class: kind }); title.replaceWith(holder); holder.append(...parts); };
  if (placement === 'insignia') row('insignia-row', bddMark(document, 'insignia', { role: 'img', 'aria-label': 'bdd-pipeline' }), title);
  else if (placement === 'footer') node.append(siteSeal(document, language));
  else row('title-row', title, builtBadge(document, panel, language));
  return node;
}

// ---------- Page chrome ----------

// The language toggle, named in the language it switches to; the project pages carry the same one (R19, R48). It is a
// link to the same page in the other language: search engines follow it, and it works with no script.
export function languageToggle(document, language, id) {
  const label = UI.language.label[language];
  const target = nextLanguage(language);
  return h(document, 'a', {
    href: otherAddress(language, id), hreflang: target, class: 'icon-btn', 'data-role': 'language-toggle',
    'aria-label': label, title: label, lang: target
  }, h(document, 'span', { class: 'lang-code', 'aria-hidden': 'true' }, target.toUpperCase()));
}

// With scripts a plain click switches the page where it stands, so the reader keeps their place, and the address
// follows, replaced and not pushed. Any other click (a new tab) is the link's own.
export function enableToggle(document, state, render) {
  const window = document.defaultView;
  const toggle = document.querySelector('[data-role="language-toggle"]');
  toggle.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const address = new URL(toggle.getAttribute('href'), window.location.href);
    address.search = window.location.search;
    address.hash = window.location.hash;
    // Before rendering: the new markup's addresses are read from the new one.
    window.history.replaceState(window.history.state, '', address);
    // What a browser shares is the canonical address.
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', address.origin + address.pathname);
    state.language = nextLanguage(state.language);
    render();
  });
}

function cornerControls(document, state) {
  return h(document, 'div', { class: 'corner-controls', role: 'group', 'aria-label': UI.controls[state.language] },
    languageToggle(document, state.language));
}


function emitChange(document, state) {
  const { CustomEvent } = document.defaultView;
  document.dispatchEvent(new CustomEvent('portfolio:change', { detail: { language: state.language } }));
}

// ---------- Public API ----------

export function renderPage(document, state) {
  state.language = resolveLanguage(state.language);
  const { language } = state;

  const root = document.documentElement;
  root.lang = language;
  document.title = UI.title[language];
  document.querySelector('meta[name="description"]')?.setAttribute('content', UI.description[language]);

  const app = document.querySelector('#app') ?? document.body;
  const main = h(document, 'main', {},
    PANELS.map((panel) => brand(document, panel, language, RENDERERS[panel.id](document, panel, language))));
  app.replaceChildren(
    h(document, 'div', { class: 'progress', 'data-role': 'progress', 'aria-hidden': 'true' }),
    cornerControls(document, state),
    main);

  enablePortfolioToggle(document, state);
  return app;
}

const enablePortfolioToggle = (document, state) => enableToggle(document, state, () => {
  renderPage(document, state);
  document.querySelector('[data-role="language-toggle"]').focus();
  emitChange(document, state);
});

// Whether the document already shows its content in `language`, as the build prerenders it (R60).
export const arrivedIn = (document, language) =>
  document.documentElement.lang === language && Boolean(document.querySelector('#app [data-role="language-toggle"]'));

// Brings the portfolio to life: one that arrived in the state's language is kept as it stands, with whatever the
// reader has focused or selected in it; any other is rendered.
export function startPage(document, state) {
  if (arrivedIn(document, state.language)) enablePortfolioToggle(document, state);
  else renderPage(document, state);
}

// Shows the panel in view in the address, so a copied link opens on it. The address is replaced,
// not pushed, so Back leaves the page instead of stepping through every panel. It changes only when
// the panel does, so the first report of the hero leaves an address the page did not follow (R18).
export function setActivePanel(document, state, index) {
  const moved = state.panel !== index;
  state.panel = index;
  const { history, location } = document.defaultView;
  const address = new URL(index === 0 ? location.pathname + location.search : `#${PANELS[index].id}`, location.href);
  if (moved && address.href !== location.href) history.replaceState(history.state, '', address);
  paintProgress(document, index);
}

// Colours the progress bar like the chapter of the panel in view, so it changes colour only between
// chapters; a panel without a chapter lends its label's colour, and one without a label keeps the accent.
function paintProgress(document, index) {
  const bar = document.querySelector('[data-role="progress"]');
  const panel = document.getElementById(PANELS[index].id);
  const label = panel?.querySelector('.chapter') ?? panel?.querySelector('.kicker, .eyebrow');
  if (!bar) return;
  if (label) bar.style.setProperty('--bar', document.defaultView.getComputedStyle(label).color);
  else bar.style.removeProperty('--bar');
}

// Fills the top bar with how far the page has been scrolled, from 0 at the hero to 1 at the contact panel.
export function updateProgress(document) {
  const { scrollY, innerHeight } = document.defaultView;
  const range = document.documentElement.scrollHeight - innerHeight;
  const share = range > 0 ? Math.min(Math.max(scrollY / range, 0), 1) : 0;
  document.querySelector('[data-role="progress"]')?.style.setProperty('--progress', share.toFixed(4));
}

// Opens on the panel the address names, e.g. reimon.dev/#formacion; any other hash is left alone.
export function openPanelFromAddress(document, state) {
  const id = decodeURIComponent(document.defaultView.location.hash.slice(1));
  const index = PANELS.findIndex((panel) => panel.id === id);
  if (index < 1) return;
  // A built page arrives rendered, so the browser has already opened it on the panel, and the visitor may have moved on
  // while the module loaded: scrolling again would throw them back.
  if (!document.defaultView.scrollY) document.getElementById(id).scrollIntoView?.({ block: 'start' });
  setActivePanel(document, state, index);
}
