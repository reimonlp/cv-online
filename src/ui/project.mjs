// The project pages (R48): each renders its page data of src/core/page-<id>.mjs in the page language, with a
// layout of its own. The case diagram is the panel's own markup, so ui/case plays it;
// a phone capture is the panel's, still, in the site's Android phone (R45, R49).
import { ROOT } from '../core/addresses.mjs';
import { codeParts, deskQueueName, openRow, sectionName } from '../core/page-parts.mjs';
import { panel, pesos } from '../core/panels.mjs';
import { imageEntry, resolveLanguage } from '../core/rules.mjs';
import { agentCase, android, arrivedIn, emphasised, enableToggle, h, image, label, languageToggle, rootOf, svg, whatsapp, windowBar, wordmark } from './render.mjs';

// What holds the case on a project page: the player and the observer look it up by this.
export const CASE_FRAME = 'main figure.case-frame';

// The site's own files, seen from a project page.
const SITE = ROOT.page;

// A text with its role ids between backticks set as code.
const withCode = (document, text) => codeParts(text).map((part) => (part.code ? h(document, 'code', {}, part.text) : part.text));

// The external links open in a new tab without access to the opener (R5); the others stay in this tab.
const outside = (href) => /^https?:/.test(href);
const anchor = (document, href, attributes, ...children) =>
  h(document, 'a', { href, ...(outside(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {}), ...attributes }, ...children);
const link = (document, { href, label: text }, language, attributes = {}) => anchor(document, href, attributes, text[language]);

// The project's logo, decoration: the light plate on screen, the dark plate on paper (R40).
const logo = (document) => h(document, 'span', { class: 'bdd-mark' },
  h(document, 'img', { class: 'on-light', src: `${SITE}assets/site/bdd-logo.svg`, alt: '', width: 96, height: 96, decoding: 'async' }),
  h(document, 'img', { class: 'on-dark', src: `${SITE}assets/site/bdd-logo-light.svg`, alt: '', width: 96, height: 96, decoding: 'async' }));

const actions = (document, items, language) =>
  h(document, 'p', { class: 'actions' }, items.map((item, index) => link(document, item, language, { class: index === 0 ? 'btn' : 'btn outline' })));

// A capture of the panel in the phone: a still image, as the viewer belongs to the portfolio (R49).
const PHONE_WIDTH = '250px';
const phone = (document, { src, alt }, language, extra = {}) =>
  android(document, image(document, src, alt[language], { sizes: PHONE_WIDTH, ...extra }, SITE));
// A desktop capture sits in the site's window frame, titled by its caption (R43), or bare; a photo sits on its own.
const WINDOW_WIDTH = '(min-width: 960px) 640px, 100vw';
const HERO_SCREEN_WIDTH = '(min-width: 960px) 884px, 100vw';
const VIEW_WIDTH = '(min-width: 960px) 184px, 118px';
const still = (document, capture, language, extra = {}) => {
  if (capture.frame === 'window') return h(document, 'div', { class: 'browser' },
    windowBar(document, capture.caption[language]),
    image(document, capture.src, capture.alt[language], { sizes: WINDOW_WIDTH, ...extra }, SITE));
  // A desk screen bare, with no window around it.
  if (capture.frame === 'screen') return h(document, 'div', { class: 'screen' }, image(document, capture.src, capture.alt[language], { sizes: WINDOW_WIDTH, ...extra }, SITE));
  // reiBOT's sample conversation, the panel's own, in the site's phone (R46).
  if (capture.frame === 'chat') return h(document, 'div', { class: 'rb-phone' }, android(document, whatsapp(document, panel(capture.of), language, SITE)));
  return phone(document, capture, language, extra);
};
// The app's screens side by side: a phone among them is smaller than one on its own.
const smallPhone = (document, capture, language) => still(document, capture, language, capture.frame ? {} : { sizes: VIEW_WIDTH });
const stillClass = (capture) => (['window', 'screen'].includes(capture.frame) ? 'still wide' : 'still');

// The page's `h1`, with its highlighted word in the accent when it names one.
const headline = (document, page, language) =>
  h(document, 'h1', { id: `${page.id}-title` }, emphasised(document, page.title[language], page.highlight?.[language]));
const pitch = (document, page, language) => h(document, 'p', { class: 'pitch' }, page.pitch[language]);

// Figures as quiet lines of one list, each its value in bold and then its line: no boxes.
const facts = (document, className, figures, language) => h(document, 'ul', { class: className }, figures.map((figure) =>
  h(document, 'li', {}, h(document, 'b', {}, figure.value[language]), ' ', figure.label[language])));

// A step: its lead in bold, then its text with the role ids as code.
const stepLine = (document, step, language) => [h(document, 'b', {}, step.lead[language]), ' ', ...withCode(document, step.text[language])];
const steps = (document, className, items, language) =>
  h(document, 'ol', { class: className }, items.map((step) => h(document, 'li', {}, stepLine(document, step, language))));
const stages = (document, items, language) => steps(document, 'stages', items, language);

// A bar as decoration, filled to its share (R25): the election's lists.
const track = (document, share) => h(document, 'span', { class: 'track', 'aria-hidden': 'true' },
  h(document, 'span', { class: 'fill', style: `--w:${(share * 100).toFixed(1)}%` }));

const titled = (document, { title, text }, language) => [h(document, 'h3', {}, title[language]), h(document, 'p', {}, text[language])];
// A list of titled items, ordered ('ol') when their order says something.
const titledList = (document, tag, className, items, language) =>
  h(document, tag, { class: className }, items.map((item) => h(document, 'li', {}, titled(document, item, language))));
// The app's screens, each capture as `picture` draws it, beside its title and line.
const screenList = (document, className, screens, language, picture = still) =>
  h(document, 'ul', { class: className }, screens.map((screen) =>
    h(document, 'li', {}, h(document, 'figure', {}, picture(document, screen, language)), h(document, 'div', {}, titled(document, screen, language)))));
const lead = (document, section, language) => h(document, 'p', {}, section.lead[language]);
const body = (document, section, language) => h(document, 'p', {}, section.body[language]);
// What the scenarios cover, by name only (counts per area would go stale with every release), and the link to how.
const areaNames = (document, className, { uses, more }, language) => [
  h(document, 'ul', { class: className }, uses.map((area) => h(document, 'li', {}, area.name[language]))),
  link(document, more, language, { class: 'more' })
];
// What a project is built with: its chips, then the paragraph.
const builtWith = (document, section, language) => [
  h(document, 'ul', { class: 'chips' }, section.chips.map((chip) => h(document, 'li', {}, chip[language]))),
  body(document, section, language)
];

// A band across the page under its heading, its content in the box classed `inner`.
const band = (document, language, inner) => ({ id, title }, className, ...children) => h(document, 'section', { class: className, id, 'aria-labelledby': `${id}-title` },
  h(document, 'div', { class: inner }, h(document, 'h2', { id: `${id}-title` }, title[language]), ...children));
// A project's chips as one line of text.
const chipLine = (chips, language) => chips.map((chip) => chip[language]).join(' · ');

// The section bodies more than one layout takes, or that stand as they are: `head` is the section's name line with its heading.
const BODIES = {
  // Germinator's layers, from the interface down to the board, with the link to the next one between them.
  layers: (document, section, language, head) => [head, h(document, 'ol', { class: 'tiers' }, section.layers.flatMap((layer) => [
    h(document, 'li', { class: layer.parts ? 'tier core' : 'tier' },
      h(document, 'div', {},
        h(document, 'small', {}, layer.kind[language]),
        titled(document, layer, language),
        layer.parts && h(document, 'ul', { class: 'outs' }, layer.parts.map((part) => h(document, 'li', {}, part[language])))),
      h(document, 'p', { class: 'fails' }, h(document, 'b', {}, layer.when[language]), ' ', layer.then[language])),
    layer.link && h(document, 'li', { class: 'wire' }, layer.link[language])
  ]))],
  // The cabinet's parts, then its render with a numbered marker over each part, as decoration: the list is the text.
  cabinet: (document, section, language, head) => [
    head,
    stages(document, section.parts, language),
    h(document, 'figure', { class: 'model' },
      h(document, 'div', { class: 'shot' },
        image(document, section.figure.src, section.figure.alt[language], {}, SITE),
        section.parts.map(({ marker }, index) =>
          h(document, 'span', { class: 'pin', 'aria-hidden': 'true', style: `left:${marker.x}%;top:${marker.y}%` }, String(index + 1)))),
      h(document, 'figcaption', {}, section.figure.caption[language]))
  ],
  advisor: (document, section, language, head) => [
    h(document, 'div', {}, head, stages(document, section.steps, language)),
    h(document, 'figure', { class: stillClass(section.capture) }, still(document, section.capture, language))
  ],
  app: (document, section, language, head) => [head, screenList(document, 'views', section.screens, language, smallPhone)],
  // The apps built for the union, each a card that leads to its own page.
  built: (document, section, language, head) => [
    head,
    lead(document, section, language),
    h(document, 'ul', { class: 'cards apps' }, section.apps.map((app) => h(document, 'li', {},
      titled(document, app, language),
      anchor(document, app.href, { class: 'more', 'aria-label': `${section.more[language].replace(/\s*→$/, '')}: ${app.title[language]}` }, section.more[language]))))
  ],
  // The courses taught: the title links to its playlist, then its frames, still, each named under it.
  lessons: (document, section, language, head) => [
    head,
    lead(document, section, language),
    section.courses.map((course) => h(document, 'div', { class: 'course-taught' },
      h(document, 'h3', {}, anchor(document, course.link, {}, course.title[language]), ' ', h(document, 'small', {}, course.meta[language])),
      h(document, 'ul', { class: 'class-frames' }, course.shots.map((shot) => h(document, 'li', {}, h(document, 'figure', {},
        image(document, shot.src, shot.alt[language], { sizes: '(min-width: 960px) 300px, 50vw' }, SITE),
        h(document, 'figcaption', {}, shot.caption[language])))))))
  ],
  stack: (document, section, language, head) => [head, ...builtWith(document, section, language)]
};

const contact = (document, { id, title, text, actions: items }, language) => h(document, 'section', { class: 'block cta', id, 'aria-labelledby': `${id}-title` },
  h(document, 'h2', { id: `${id}-title` }, title[language]),
  h(document, 'p', {}, text[language]),
  actions(document, items, language));

// Renders a project page in the state's language: the document's language, title and description, the
// top bar with the way back and the language toggle, then what the page's own layout draws.
export function renderProjectPage(document, state, page) {
  state.language = resolveLanguage(state.language);
  const { language } = state;
  document.documentElement.lang = language;
  document.title = page.documentTitle[language];
  document.querySelector('meta[name="description"]')?.setAttribute('content', page.description[language]);

  const { name, render } = LAYOUTS[page.id];
  rootOf(document).replaceChildren(
    h(document, 'header', { class: 'topbar' }, link(document, page.back, language, { class: 'back' }), languageToggle(document, language, page.id)),
    h(document, 'main', { class: name }, render(document, page, language)));
  enablePageToggle(document, state, page);
}

// Brings a page to life: one the build prerendered in the state's language is kept as it stands, with whatever the
// reader has focused or selected in it; any other is rendered.
export function startProjectPage(document, state, page) {
  if (arrivedIn(document, state.language)) enablePageToggle(document, state, page);
  else renderProjectPage(document, state, page);
}

const enablePageToggle = (document, state, page) => enableToggle(document, state, () => {
  renderProjectPage(document, state, page);
  // The bar is always in view: revealing the button would scroll the page away from what is being read.
  document.querySelector('[data-role="language-toggle"]').focus({ preventScroll: true });
  document.dispatchEvent(new document.defaultView.CustomEvent('project:change', { detail: { language: state.language } }));
});

// ---------- The layouts: each page continues its panel's look ----------

const sectionOf = (page, id) => page.sections.find((section) => section.id === id);
// A section's name line, without its number, and its heading.
const heading = (document, section, language) => [
  h(document, 'p', { class: 'tag' }, sectionName(section)[language]),
  h(document, 'h2', { id: `${section.id}-title` }, section.title[language])
];
const part = (document, section, className, ...children) =>
  h(document, 'section', { class: `part part-${section.id} ${className}`.trim(), 'aria-labelledby': `${section.id}-title` }, ...children);
// A section a layout takes from the shared bodies, under its own heading, classed with the layout's prefix.
const borrowed = (document, language, prefix) => (section, key) =>
  part(document, section, `${prefix}-${key}`, BODIES[key](document, section, language, heading(document, section, language)).flat());
// The first role id between backticks in a text: the command a step is about.
const firstCode = (text) => codeParts(text).find((piece) => piece.code)?.text;

// reiBOT: the bot's red rings behind the whole page and its phone held beside the story; the eye, the
// panel's backdrop, shrinks to a badge over the title. The story reads as the chat it describes:
// each command as the student's message, the moderation as WhatsApp's own notices.
function reibotLayout(document, page, language) {
  const project = panel(page.id);
  const [eye] = project.shots;
  const problem = sectionOf(page, 'problem');
  const advisor = sectionOf(page, 'advisor');
  const gates = sectionOf(page, 'gates');
  const api = sectionOf(page, 'safety');
  const stack = sectionOf(page, 'stack');
  return [
    h(document, 'div', { class: 'rb-rings', 'aria-hidden': 'true' }),
    h(document, 'div', { class: 'rb-flow' },
      h(document, 'section', { class: 'rb-hero', 'aria-labelledby': `${page.id}-title` },
        h(document, 'div', { class: 'rb-eye' }, image(document, eye.src, '', { sizes: '120px', loading: 'eager' }, SITE)),
        label(document, page, language, 'kicker'),
        headline(document, page, language),
        pitch(document, page, language),
        actions(document, page.actions, language)),
      // The facts as one message of the bot, a line each: no boxes of figures.
      h(document, 'div', { class: 'rb-reply' },
        h(document, 'p', { class: 'rb-from', 'aria-hidden': 'true' }, project.title[language]),
        facts(document, 'rb-facts', page.figures, language)),
      part(document, problem, '', heading(document, problem, language), h(document, 'p', { class: 'rb-quote' }, problem.body[language])),
      part(document, advisor, '', heading(document, advisor, language),
        h(document, 'ol', { class: 'rb-commands' }, advisor.steps.map((step) => h(document, 'li', {},
          firstCode(step.text[language]) && h(document, 'p', { class: 'rb-sent', 'aria-hidden': 'true' }, h(document, 'code', {}, firstCode(step.text[language]))),
          h(document, 'p', {}, stepLine(document, step, language)))))),
      part(document, gates, '', heading(document, gates, language), lead(document, gates, language),
        titledList(document, 'ul', 'rb-notices', gates.cards, language)),
      part(document, api, '', heading(document, api, language), lead(document, api, language),
        titledList(document, 'ol', 'rb-api', api.cuts, language)),
      part(document, stack, '', heading(document, stack, language), builtWith(document, stack, language)),
      contact(document, page.contact, language)),
    h(document, 'aside', { class: 'rb-device' }, still(document, page.capture, language))
  ];
}

// Calls `listener` each time the page is shown, a return from the back/forward cache included, until the page is drawn in
// the other language: what is drawn then is new, and sets a listener of its own.
export function onPageShow(document, listener) {
  const view = document.defaultView;
  view.addEventListener('pageshow', listener);
  document.addEventListener('project:change', () => view.removeEventListener('pageshow', listener), { once: true });
}

// What a visitor did is dropped when the page comes back as it was left, from the back/forward cache.
export const onPageRestore = (document, startOver) => onPageShow(document, ({ persisted }) => { if (persisted) startOver(); });

// A text is written only when it differs: one that stays is not touched, and a live region says nothing again.
export const writeNew = (node, text) => { if (node.textContent !== text) node.textContent = text; };

// ---------- Pyzza!: the pizza whole, cut by what it costs, and the menu that a price moves ----------

const polar = (turn, radius) => [300 + radius * Math.sin(turn * 2 * Math.PI), 300 - radius * Math.cos(turn * 2 * Math.PI)].map((value) => value.toFixed(1));
// One pizza as a drawing, a portion for each cost. The bill beside it says the same in words.
function cutPizza(document, portions) {
  const cuts = portions.map(({ id, src, tone, start, end }) => {
    const middle = (start + end) / 2;
    const wide = end - start > .5 ? 1 : 0;
    const arc = (radius) => `${polar(start, radius).join(' ')} A${radius} ${radius} 0 ${wide} 1 ${polar(end, radius).join(' ')}`;
    const wedge = `M300 300 L${arc(270)} Z`;
    const [x, y] = polar(middle, 155).map((value) => value - 215);
    const [outX, outY] = polar(middle, 1).map((value) => (value - 300).toFixed(3));
    return `<g class="pz-portion${tone ? ` ${tone}` : ''}" data-portion="${id}" style="--x:${outX};--y:${outY}">`
      + (src ? `<clipPath id="cut-${id}"><path d="${wedge}"/></clipPath><image href="${SITE}${src}" x="${x}" y="${y}" width="430" height="430" preserveAspectRatio="xMidYMid slice" clip-path="url(#cut-${id})"/><path class="crust" d="M${arc(262)}"/>`
        : `<path class="plain" d="${wedge}"/>`) + '</g>';
  });
  return svg(document, `<svg viewBox="0 0 600 600" aria-hidden="true" focusable="false">${cuts.join('')}</svg>`);
}
// The price cards stuck on the widest portions, decoration too.
const priceCards = (document, portions, language) => portions.filter(({ tag }) => tag).map(({ start, end, tag, value }) => {
  const [x, y] = polar((start + end) / 2, 186).map((at) => `${(at / 6).toFixed(1)}%`);
  return h(document, 'span', { class: 'pz-card', style: `left:${x};top:${y}` }, tag[language], h(document, 'b', {}, value[language]));
});

function pyzzaBill(document, bill, language) {
  const say = (text) => text[language];
  return h(document, 'section', { class: 'pz-bill', id: bill.id, 'aria-labelledby': `${bill.id}-title` },
    h(document, 'div', { class: 'pz-inner', 'data-role': 'bill' },
      h(document, 'div', { class: 'pz-words' },
        h(document, 'h2', { id: `${bill.id}-title` }, say(bill.title)),
        h(document, 'p', { class: 'pz-lead' }, say(bill.lead))),
      h(document, 'div', { class: 'pz-cut', 'aria-hidden': 'true' }, cutPizza(document, bill.portions), priceCards(document, bill.portions, language)),
      h(document, 'div', { class: 'pz-slip' },
        h(document, 'dl', {}, bill.portions.map((portion) => h(document, 'div', { 'data-portion': portion.id },
          h(document, 'dt', {}, say(portion.name)), h(document, 'dd', {}, say(portion.value)),
          portion.note && h(document, 'dd', { class: 'pz-note' }, say(portion.note))))),
        h(document, 'dl', { class: 'pz-totals' }, bill.totals.map((row) => h(document, 'div', {},
          h(document, 'dt', {}, say(row.label), row.note && ' ', row.note && h(document, 'small', {}, say(row.note))), h(document, 'dd', {}, say(row.value))))))));
}

// How an ingredient at a price is shown and read, and how far along its slider the price stands. The page is drawn with the
// first one, and ui/prices writes whichever the visitor picks and moves.
export const priceShown = ({ name, pack, lowest, highest }, price, language) => {
  const shown = pesos(price, 0)[language];
  return {
    price: shown,
    pack: `${name[language]}, ${pack[language]}`,
    read: `${shown} ${pack[language]}`,
    at: `${(price - lowest) / (highest - lowest) * 100}%`
  };
};

// The six ingredients as radios, the first one picked. They answer only once ui/prices enables them, as the slider does.
const supplyPicker = (document, prices, language) => h(document, 'fieldset', { class: 'pz-supplies' },
  h(document, 'legend', { class: 'sr-only' }, prices.pick[language]),
  prices.supplies.map((supply, index) => h(document, 'label', {},
    h(document, 'input', { type: 'radio', name: 'supply', value: supply.id, checked: index === 0, disabled: true, autocomplete: 'off' }),
    h(document, 'span', {}, supply.name[language]), h(document, 'span', { 'data-supply': supply.id }, pesos(supply.price, 0)[language]))));

// The price of the first ingredient, large, over its slider and the sentence on what it does to the menu.
function priceDial(document, prices, language) {
  const [first] = prices.supplies;
  const shown = priceShown(first, first.price, language);
  return h(document, 'div', { class: 'pz-dial' },
    h(document, 'p', { class: 'pz-now' }, h(document, 'b', { 'data-role': 'price-now' }, shown.price), ' ', h(document, 'span', { 'data-role': 'price-pack' }, shown.pack)),
    h(document, 'input', { type: 'range', 'data-role': 'price', min: first.lowest, max: first.highest, value: first.price, 'aria-label': first.name[language], 'aria-valuetext': shown.read, disabled: true, autocomplete: 'off', style: `--at:${shown.at}` }),
    h(document, 'p', { class: 'pz-says', 'data-role': 'summary' }, prices.says.start[language]));
}

// What the Margarita and two of its preparations cost to make, and the way back to the 2021 prices.
const costsBox = (document, prices, language) => h(document, 'div', { class: 'pz-costs' },
  h(document, 'h3', {}, prices.costsTitle[language]),
  h(document, 'dl', {}, prices.costs.map((cost) => h(document, 'div', {}, h(document, 'dt', {}, cost.name[language]), h(document, 'dd', { 'data-cost': cost.id }, cost.value[language])))),
  h(document, 'button', { type: 'button', class: 'pz-reset', 'data-role': 'reset', hidden: true }, prices.reset[language]));

// The eleven pizzas, each with today's price and, shown once it moves, the one of 2021.
const priceMenu = (document, prices, language) => h(document, 'div', { class: 'pz-menu' },
  h(document, 'h3', {}, prices.menuTitle[language]),
  h(document, 'ul', {}, prices.menu.map((dish) => h(document, 'li', { 'data-dish': dish.id },
    image(document, dish.src, '', {}, SITE),
    h(document, 'h4', {}, dish.name[language]), h(document, 'p', {}, dish.toppings[language]),
    h(document, 'p', { class: 'pz-price' }, h(document, 'small', {}, `${prices.before[language]} ${pesos(dish.price, 0)[language]}`), h(document, 'b', {}, pesos(dish.price, 0)[language]))))));

const pyzzaPrices = (document, prices, language) => h(document, 'section', { class: 'pz-prices', id: prices.id, 'aria-labelledby': `${prices.id}-title` },
  h(document, 'div', { class: 'pz-inner', 'data-role': 'prices' },
    h(document, 'div', { class: 'pz-words' },
      h(document, 'h2', { id: `${prices.id}-title` }, prices.title[language]),
      h(document, 'p', { class: 'pz-lead' }, prices.lead[language])),
    h(document, 'div', { class: 'pz-bench' },
      supplyPicker(document, prices, language),
      priceDial(document, prices, language),
      costsBox(document, prices, language)),
    priceMenu(document, prices, language),
    h(document, 'p', { class: 'sr-only', role: 'status', 'data-role': 'announced' })));

function pyzzaLayout(document, page, language) {
  const say = (text) => text[language];
  const { served, made } = page;
  return [
    h(document, 'section', { class: 'pz-hero', 'aria-labelledby': 'pyzza-title' },
      h(document, 'div', { class: 'pz-copy' },
        label(document, page, language, 'kicker'),
        wordmark(document, panel('pyzza'), language, 'h1'),
        pitch(document, page, language),
        actions(document, page.actions, language)),
      h(document, 'figure', { class: 'pz-served' },
        image(document, served.src, say(served.alt), { loading: 'eager', fetchpriority: 'high' }, SITE),
        h(document, 'figcaption', { class: 'pz-card' }, say(served.name), h(document, 'b', {}, say(served.price)), h(document, 'small', {}, say(served.when))))),
    pyzzaBill(document, page.bill, language),
    pyzzaPrices(document, page.prices, language),
    h(document, 'section', { class: 'pz-made', id: made.id, 'aria-labelledby': `${made.id}-title` },
      h(document, 'div', { class: 'pz-inner' },
        h(document, 'div', { class: 'pz-words' },
          h(document, 'h2', { id: `${made.id}-title` }, say(made.title)),
          made.texts.map((text) => h(document, 'p', { class: 'pz-lead' }, say(text))),
          h(document, 'p', { class: 'pz-with' }, chipLine(made.chips, language))),
        made.windows.map((capture) => h(document, 'figure', {}, still(document, capture, language))))),
    contact(document, page.contact, language)
  ];
}

// Germinator: the page is the panel's board. A copper trace runs down the page and every section hangs
// from it as a part; the hero keeps the panel's spec rows and phone over the leaf of traces, the figures
// are the trace's first taps, the heater's five cuts sit in series on one line, the layers stack as boards
// wired one under the other, and the tested areas are the pins of one chip.
function germinatorLayout(document, page, language) {
  const project = panel('germinator');
  const problem = sectionOf(page, 'problem');
  const cabinet = sectionOf(page, 'cabinet');
  const layers = sectionOf(page, 'layers');
  const safety = sectionOf(page, 'safety');
  const advisor = sectionOf(page, 'advisor');
  const screens = sectionOf(page, 'app');
  const tested = sectionOf(page, 'tested');
  const stack = sectionOf(page, 'stack');
  const head = (section) => heading(document, section, language);
  const reused = borrowed(document, language, 'gm');
  return [
    h(document, 'div', { class: 'gm-leaf', 'aria-hidden': 'true' }),
    h(document, 'section', { class: 'gm-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'gm-copy' },
        label(document, page, language, 'kicker'),
        headline(document, page, language),
        pitch(document, page, language),
        h(document, 'dl', { class: 'gm-specs' }, project.specs.map(({ key, val }) => h(document, 'div', {},
          h(document, 'dt', {}, key[language]),
          h(document, 'dd', {}, val[language])))),
        actions(document, page.actions, language)),
      h(document, 'figure', { class: 'gm-phone' }, still(document, page.capture, language, { loading: 'eager' }),
        project.shots[0].caption && h(document, 'figcaption', {}, project.shots[0].caption[language]))),
    h(document, 'div', { class: 'gm-bus' },
      // The facts are the first pads of the trace, one per line: no boxes of figures.
      facts(document, 'gm-taps', page.figures, language),
      part(document, problem, 'gm-problem', head(problem), body(document, problem, language)),
      reused(cabinet, 'cabinet'),
      reused(layers, 'layers'),
      part(document, safety, 'gm-safety', head(safety), lead(document, safety, language), titledList(document, 'ol', 'gm-series', safety.cuts, language)),
      reused(advisor, 'advisor'),
      reused(screens, 'app'),
      part(document, tested, 'gm-tested', head(tested), lead(document, tested, language), areaNames(document, 'gm-pins', tested, language)),
      reused(stack, 'stack'),
      contact(document, page.contact, language))
  ];
}

// Centro de Estudiantes: the panel's poster. The team photo spans the top as on the panel, the copy and
// the panel's two figures sit under it on one band; the story reads as a printed spread, each section's
// name and heading in the margin and its body beside them, the election as the night's count.
function centroLayout(document, page, language) {
  const election = sectionOf(page, 'election');
  const built = sectionOf(page, 'built');
  const lessons = sectionOf(page, 'lessons');
  const [share, ahead, views] = page.figures;
  const spread = (section, ...body) => part(document, section, `cs-spread cs-${section.id}`,
    h(document, 'div', { class: 'cs-margin' }, heading(document, section, language)),
    h(document, 'div', { class: 'cs-body' }, ...body));
  return [
    h(document, 'section', { class: 'cs-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'figure', { class: 'cs-photo' }, image(document, page.capture.src, page.capture.alt[language], { sizes: '(min-width: 1180px) 1140px, 100vw', loading: 'eager' }, SITE)),
      h(document, 'div', { class: 'cs-band' },
        h(document, 'div', { class: 'cs-copy' },
          label(document, page, language, 'kicker'),
          headline(document, page, language),
          pitch(document, page, language),
          actions(document, page.actions, language)),
        facts(document, 'cs-stats', [share, views], language))),
    spread(election,
      lead(document, election, language),
      h(document, 'ol', { class: 'cs-count' }, election.lists.map((list) => h(document, 'li', {},
        h(document, 'p', { class: 'cs-list' }, h(document, 'strong', {}, list.name[language]), ' ', h(document, 'span', {}, list.note[language])),
        h(document, 'p', { class: 'cs-share' }, list.percent[language]),
        track(document, list.share),
        h(document, 'p', { class: 'cs-votes' }, list.count[language], ' ', h(document, 'span', {}, election.votesWord[language]))))),
      h(document, 'dl', { class: 'cs-tally' },
        h(document, 'div', {}, h(document, 'dt', {}, ahead.value[language]), h(document, 'dd', {}, ahead.label[language])))),
    spread(built, ...BODIES.built(document, built, language, []).flat()),
    spread(lessons, ...BODIES.lessons(document, lessons, language, []).flat()),
    contact(document, page.contact, language)
  ];
}

// ---------- Curso Inicial: the visitor's group, its month, and the grid the month comes from ----------

const filled = (text, values) => Object.entries(values).reduce((said, [name, value]) => said.replaceAll(`{${name}}`, value), text);
// How a class is given, as decoration: the words stand beside it.
const MODE_ICONS = {
  room: '<svg class="ci-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 1.5 1.5 5v1.5h13V5zM3 7.5h2v5H3zm4 0h2v5H7zm4 0h2v5h-2zM1.5 13.5h13V15h-13z"/></svg>',
  webex: '<svg class="ci-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M1.5 4h9v8h-9zM11.5 7l3-2.2v6.4l-3-2.2z"/></svg>'
};
const modeOf = (lesson) => (lesson.inRoom ? 'room' : 'webex');
const dayName = ({ day, month }, page, language) => (month === 3 || day === 1 ? `${day} ${page.months[month][language]}` : String(day));

function monthLesson(document, page, lesson, language) {
  const mode = modeOf(lesson);
  return h(document, 'p', { class: `ci-class ${mode}` },
    h(document, 'b', {}, lesson.subject), lesson.lecture && [' ', h(document, 'small', {}, page.lecture[language])],
    h(document, 'span', { class: 'ci-time' },
      h(document, 'span', {}, ' ', lesson.from, h(document, 'span', { class: 'ci-until' }, ` ${page.until[language]} ${lesson.to}`)),
      svg(document, MODE_ICONS[mode])),
    h(document, 'span', { class: 'sr-only' }, ` ${page.grid.key[mode][language]}`));
}

// The head of a table of the course: its five weekdays.
const weekdayHead = (document, page, language) =>
  h(document, 'thead', {}, h(document, 'tr', {}, page.weekdays.map((weekday) => h(document, 'th', { scope: 'col' }, weekday[language]))));

// The month of a group: a table of five weeks by five weekdays, each class with its time and how it is given.
const courseMonth = (document, page, { name, shared: [first, last], month }, language) => h(document, 'div', { class: 'ci-sheet', 'data-part': 'month' },
  h(document, 'div', { class: 'ci-sheet-head' },
    h(document, 'h2', { id: 'mes-title' }, filled(page.month.title[language], { group: name })),
    h(document, 'p', {}, filled(page.month.shared[language], { first, last }))),
  h(document, 'table', { class: 'ci-month', 'aria-labelledby': 'mes-title' },
    weekdayHead(document, page, language),
    h(document, 'tbody', {}, month.map((days) => h(document, 'tr', {}, days.map((day) => h(document, 'td', {},
      day && [h(document, 'span', { class: 'ci-date' }, dayName(day, page, language)),
        h(document, 'div', { class: 'ci-classes' }, day.lessons.map((lesson) => monthLesson(document, page, lesson, language)))])))))));

// A practice day in the classroom: its date, the division that is there, with the subjects, and the one on Webex.
function turnDay(document, page, mine, day, language) {
  const seat = (division, place, mode, ...said) => h(document, 'span', { class: `ci-seat ${place} is-${division}${division === mine ? ' mine' : ''}` },
    h(document, 'span', { class: 'sr-only' }, `${page.modes[mode][language]}: `),
    h(document, 'b', {}, division), ...said);
  return h(document, 'li', {},
    h(document, 'span', { class: 'ci-when' }, `${page.weekdays[day.weekday][language].slice(0, 3)} ${dayName(day, page, language)}`),
    seat(day.inRoom, 'in', 'room', ' ', h(document, 'small', {}, day.subjects.join(' '))),
    seat(day.onWebex, 'out', 'webex'));
}

// The classroom through the course: one division in it each day, the other on Webex, on its own side.
const courseTurns = (document, page, { group, name, turns }, language) => {
  const { room } = page;
  const side = (at, said) => h(document, 'span', { class: `at-${at}` }, said);
  const home = (division) => side(division, filled(room.home[language], { division }));
  return h(document, 'div', { class: 'ci-turns', 'data-part': 'turns' },
    h(document, 'p', { class: 'ci-caption' }, filled(room.caption[language], { group: name })),
    h(document, 'div', { class: 'ci-sides', 'aria-hidden': 'true' }, home('A'), side('room', room.place[language]), home('B')),
    h(document, 'ol', { class: 'ci-weeks' }, turns.map((days, index) => h(document, 'li', { style: `--days:${days.length}` },
      h(document, 'h3', {}, filled(room.week[language], { week: index + 1 })),
      h(document, 'ol', {}, days.map((day) => turnDay(document, page, group.division, day, language)))))));
};

// The weekly grid of the whole course, as on paper, with the visitor's classes under a highlighter.
// The marks of a practice, one for each division.
const turnMarks = (document, page, seats, language) => h(document, 'span', { class: 'ci-turn' }, Object.entries(seats).map(([division, seat]) =>
  h(document, 'i', { class: seat }, division, h(document, 'span', { class: 'sr-only' }, ` ${page.grid.key[seat][language]} `))));
const gridLine = (document, page, line, language) => {
  const [first, last] = line.numbers;
  return h(document, 'p', { class: line.mine ? 'ci-line mine' : 'ci-line' },
    h(document, 'b', {}, line.subject), ' ', h(document, 'span', {}, `${first}–${last}`), ' ',
    line.lecture ? h(document, 'small', {}, page.lecture[language]) : turnMarks(document, page, line.seats, language));
};
const hours = ([from, to], page, language) => `${from} ${page.until[language]} ${to}`;
const courseTable = (document, page, { name, grid: bands }, language) => {
  const { grid } = page;
  return h(document, 'div', { class: 'ci-paper', 'data-part': 'grid' },
    h(document, 'p', { class: 'ci-lead' }, filled(grid.lead[language], { group: name })),
    h(document, 'p', { class: 'ci-key', 'aria-hidden': 'true' },
      ['room', 'webex', 'weekly'].map((state) => h(document, 'span', {}, h(document, 'i', { class: state }, 'A'), ' ', grid.key[state][language]))),
    h(document, 'table', { class: 'ci-grid', 'aria-label': grid.caption[language] },
      weekdayHead(document, page, language),
      bands.map((slot) => h(document, 'tbody', {},
        h(document, 'tr', {}, h(document, 'th', { colspan: 5, scope: 'rowgroup' },
          h(document, 'b', {}, grid.shifts[slot.shift][language]), ' ',
          `${grid.practices[language]} ${hours(slot.practice, page, language)}, ${grid.lectures[language]} ${hours(slot.lecture, page, language)}`)),
        h(document, 'tr', {}, slot.days.map((lines) => h(document, 'td', {}, lines.map((line) => gridLine(document, page, line, language)))))))));
};

// The group as the app read it: four bits, each under what it stands for, and what the app did with them.
const courseCode = (document, page, { group, code: { bits, code, numbers: [first, last] } }, language) => {
  const said = Object.values(page.code.parts).map((text) => filled(text[language], { shift: group.shift, division: group.division, first, last }));
  return h(document, 'div', { class: 'ci-code', 'data-part': 'code' },
    h(document, 'dl', { class: 'ci-bits' }, bits.map((bit, index) => h(document, 'div', {}, h(document, 'dt', {}, said[index]), h(document, 'dd', {}, bit)))),
    h(document, 'div', {}, page.code.texts.map((text) => h(document, 'p', { class: 'ci-lead' }, withCode(document, filled(text[language], { code }))))));
};

// What the page says of a group, by part, each drawn from its sheet (core/timetable): the page is drawn with the first one, and
// ui/month draws whichever the visitor types.
export const COURSE_PARTS = { month: courseMonth, turns: courseTurns, grid: courseTable, code: courseCode };
export const swapText = (page, { other }, language) => filled(page.ask.swap[language], { division: other });
export const wrongGroup = (page, group, language) => filled(page.ask.wrong[language], { group });

// The field answers only once ui/month enables it, as the button does.
const courseAsk = (document, page, language) => h(document, 'form', { class: 'ci-ask', 'data-role': 'ask' },
  h(document, 'label', { for: 'comision' }, page.ask.label[language]),
  h(document, 'div', { class: 'ci-strip' },
    h(document, 'input', { id: 'comision', name: 'comision', type: 'text', value: page.first.name, size: page.first.longest, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', enterkeyhint: 'go', 'aria-describedby': 'comision-hint', disabled: true })),
  h(document, 'p', { id: 'comision-hint', 'data-role': 'hint' }, page.ask.hint[language]),
  h(document, 'button', { type: 'button', class: 'btn outline', 'data-role': 'swap', disabled: true }, swapText(page, page.first, language)),
  h(document, 'p', { class: 'sr-only', role: 'status', 'data-role': 'announced' }));

// The capture of the app: 7 of the 11 parts its row leaves beside the text, and the whole column on a phone, inside the window's 1px borders.
const ORIGINAL_WIDTH = '(min-width: 1320px) 762px, (min-width: 960px) calc((100vw - 120px) * 7 / 11 - 2px), calc(100vw - 42px)';

function cursoLayout(document, page, language) {
  const { seal } = panel('curso-inicial');
  const { original } = page;
  const drawn = (part) => COURSE_PARTS[part](document, page, page.first, language);
  const section = band(document, language, 'ci-inner');
  return [
    h(document, 'section', { class: 'ci-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'ci-copy' },
        label(document, page, language, 'kicker'),
        h(document, 'div', { class: 'ci-name' }, headline(document, page, language), image(document, seal.src, seal.alt[language], { class: 'ci-seal', loading: 'eager' }, SITE)),
        pitch(document, page, language),
        courseAsk(document, page, language)),
      h(document, 'div', { class: 'ci-window' },
        drawn('month'),
        h(document, 'p', { class: 'ci-modes', 'aria-hidden': 'true' }, ['room', 'webex'].map((mode) => h(document, 'span', { class: mode }, svg(document, MODE_ICONS[mode]), page.modes[mode][language]))),
        h(document, 'dl', { class: 'ci-subjects' }, page.subjects.map((subject) => h(document, 'div', {}, h(document, 'dt', {}, subject.id), ' ', h(document, 'dd', {}, subject.name[language])))))),
    section(page.room, 'ci-room', h(document, 'p', { class: 'ci-lead' }, page.room.lead[language]), drawn('turns')),
    section(page.grid, 'ci-all', drawn('grid')),
    section(page.code, 'ci-bit', drawn('code')),
    h(document, 'section', { class: 'ci-original', id: original.id, 'aria-labelledby': `${original.id}-title` },
      h(document, 'div', { class: 'ci-inner' },
        h(document, 'div', {},
          h(document, 'h2', { id: `${original.id}-title` }, original.title[language]),
          h(document, 'p', { class: 'ci-lead' }, original.text[language]),
          h(document, 'p', { class: 'ci-with' }, chipLine(original.chips, language))),
        h(document, 'figure', {}, still(document, page.capture, language, { sizes: ORIGINAL_WIDTH })))),
    contact(document, page.contact, language)
  ];
}

// Cinema CEFI: the panel's theatre. The curtains frame the stage, the projector's beam falls on the big
// screen with the week's results, and the title bar sits under it, as on the panel; the facts are the
// marquee's letter board, the story reads as the night's programme: every section opens on its ticket, the rules are four
// tickets, the way from Trello to the screen runs as a film strip, the app's screens hang in the dark, and the 2022 flyers hang as the billboard beside the card that sent students to the vote.
function cinemaLayout(document, page, language) {
  const problem = sectionOf(page, 'problem');
  const advisor = sectionOf(page, 'advisor');
  const gates = sectionOf(page, 'gates');
  const flow = sectionOf(page, 'safety');
  const screens = sectionOf(page, 'app');
  const stack = sectionOf(page, 'stack');
  const billboard = sectionOf(page, 'billboard');
  const head = (section) => heading(document, section, language);
  const reused = borrowed(document, language, 'cn');
  return [
    h(document, 'div', { class: 'cn-stage', 'aria-hidden': 'true' },
      h(document, 'i', { class: 'cn-curtain' }), h(document, 'i', { class: 'cn-curtain' }), h(document, 'i', { class: 'cn-beam' })),
    h(document, 'section', { class: 'cn-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'cn-screen' }, still(document, page.capture, language, { loading: 'eager', sizes: HERO_SCREEN_WIDTH })),
      h(document, 'div', { class: 'cn-bar' },
        h(document, 'div', {},
          label(document, page, language, 'kicker'),
          headline(document, page, language),
          pitch(document, page, language)),
        actions(document, page.actions, language))),
    // The marquee's letter board: the facts as its lines of letters, one board and no boxes of figures.
    facts(document, 'cn-marquee', page.figures, language),
    h(document, 'div', { class: 'cn-programme' },
      part(document, problem, 'cn-problem', head(problem), body(document, problem, language)),
      reused(advisor, 'advisor'),
      part(document, gates, 'cn-gates', head(gates), lead(document, gates, language),
        titledList(document, 'ul', 'cn-tickets', gates.cards, language)),
      part(document, flow, 'cn-flow', head(flow), lead(document, flow, language), titledList(document, 'ol', 'cn-strip', flow.cuts, language)),
      reused(screens, 'app'),
      part(document, billboard, 'cn-billboard', head(billboard), lead(document, billboard, language),
        h(document, 'div', { class: 'cn-wall' },
          h(document, 'ul', { class: 'cn-posters' }, billboard.posters.map((poster) => h(document, 'li', {},
            h(document, 'figure', {},
              image(document, poster.src, poster.alt[language], {}, SITE),
              h(document, 'figcaption', {}, h(document, 'b', {}, poster.caption[language]), ' ', h(document, 'span', {}, poster.when[language])))))),
          h(document, 'figure', { class: 'cn-call' },
            image(document, billboard.call.src, billboard.call.alt[language], {}, SITE),
            h(document, 'figcaption', {}, billboard.call.caption[language])))),
      reused(stack, 'stack')),
    contact(document, page.contact, language)
  ];
}

// bdd-pipeline: the panel's slate grid and outlined ghost behind the hero, the logo over the title and the
// role chain beside the copy, as on the panel. The figures are the run's summary, one passed check per line, and the story runs
// down the pipeline's rail: every section a stage on it, its name the stage's pill; the approval is the
// human gate in amber, the gates are the checks that passed, the speed is a terminal, the uses its report.
function bddLayout(document, page, language) {
  const problem = sectionOf(page, 'problem');
  const how = sectionOf(page, 'how');
  const gates = sectionOf(page, 'gates');
  const speed = sectionOf(page, 'speed');
  const used = sectionOf(page, 'used');
  const stack = sectionOf(page, 'stack');
  const head = (section) => heading(document, section, language);
  const reused = borrowed(document, language, 'bd');
  return [
    h(document, 'span', { class: 'bd-ghost', 'aria-hidden': 'true' }, 'Given', h(document, 'br'), 'When', h(document, 'br'), 'Then'),
    h(document, 'section', { class: 'bd-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'bd-copy' },
        label(document, page, language, 'kicker'),
        logo(document),
        headline(document, page, language),
        pitch(document, page, language),
        actions(document, page.actions, language)),
      h(document, 'figure', { class: 'case-frame bd-case' },
        h(document, 'div', { class: 'case-body' }, agentCase(document, panel(page.id).loop, language)),
        h(document, 'figcaption', {}, how.caption[language]))),
    // The run's summary, as a test runner prints it: one passed check per line, no boxes of figures.
    facts(document, 'bd-checks', page.figures, language),
    h(document, 'div', { class: 'bd-rail' },
      part(document, problem, 'bd-problem', head(problem), body(document, problem, language)),
      // The four phases as the stages of a pipeline, joined in the order they run; the data marks the human gate and the way back.
      part(document, how, 'bd-how', head(how),
        h(document, 'ol', { class: 'bd-phases' }, how.steps.map((step) => h(document, 'li', step.gate ? { class: `is-${step.gate}` } : {},
          stepLine(document, step, language))))),
      // The gates as a pull request's checks: one panel, its head counting the checks that passed, one check per row.
      part(document, gates, 'bd-gates', head(gates), lead(document, gates, language),
        h(document, 'div', { class: 'bd-suite' },
          h(document, 'p', { class: 'bd-suite-head' }, gates.summary[language],
            h(document, 'span', {}, `${gates.cards.length}/${gates.cards.length}`)),
          titledList(document, 'ul', 'bd-passed', gates.cards, language))),
      part(document, speed, 'bd-speed', head(speed),
        h(document, 'div', { class: 'bd-term' },
          windowBar(document, 'bdd-pipeline'),
          h(document, 'ul', { class: 'bd-lines' }, speed.rows.map((row) => h(document, 'li', {},
            h(document, 'code', {}, row.tag[language]), h(document, 'p', {}, row.text[language])))))),
      // Where it runs: each project's name and note as one link, with no count, so the page never goes stale.
      part(document, used, 'bd-used', head(used), lead(document, used, language),
        h(document, 'ul', { class: 'bd-runs' }, used.uses.map((use) => h(document, 'li', {},
          anchor(document, use.href, {},
            h(document, 'span', { class: 'name' }, use.name[language]),
            h(document, 'span', { class: 'note' }, use.note[language])))))),
      reused(stack, 'stack'),
      contact(document, page.contact, language))
  ];
}

// Turnero del CED (R51): the page does what the system does. The kiosk of the photo gives a ticket, the visitor's desk calls it
// and the room's monitor shows it; then the way of that number to the paper. Each part is drawn from core/queue's room.
const queueName = (page, letter, language) => page.queues[letter].name[language];
const shortQueue = (page, letter, language) => (page.queues[letter].short ?? page.queues[letter].name)[language];
const mineSaid = (page, mine, language) => {
  const { ticket } = page;
  if (mine.called) return filled(ticket.called[language], { desk: mine.desk });
  const line = ['none', 'one'][mine.ahead] ?? 'many';
  return filled(ticket.ahead[line][language], { ahead: mine.ahead, queue: shortQueue(page, mine.queue, language) });
};

// A number of three digits, as F100, is set smaller where two fill the room there is.
const ticketClass = (base, { name }) => [base, name.length > 3 && 'is-long'].filter(Boolean).join(' ') || undefined;

// The paper as the printer leaves it: the logo, the date and time, and the number. Its date is written by ui/room, which has a clock.
const roomTicket = (document, page, { printed }, language) => h(document, 'div', { class: 'tn-paper', 'data-part': 'ticket' },
  h(document, 'p', {}, page.ticket.logo[language]),
  h(document, 'p', { 'data-role': 'printed-at' }),
  h(document, 'p', { class: ticketClass('tn-number', printed) }, printed.name));

const roomTurn = (document, page, { mine }, language) => h(document, 'div', { class: 'tn-turn', 'data-part': 'turn' },
  h(document, 'p', { class: 'tn-yours' }, mine ? filled(page.ticket.mine[language], { ticket: mine.name }) : page.ticket.last[language]),
  h(document, 'p', {}, mine ? mineSaid(page, mine, language) : page.ticket.invite[language]),
  mine && link(document, page.ticket.toRoom, language, { class: 'tn-jump' }));

function roomMonitor(document, page, { monitor: { current, previous, average } }, language) {
  const words = page.room.monitor;
  return h(document, 'div', { class: 'tn-monitor', role: 'group', 'aria-label': words.label[language], 'data-part': 'monitor' },
    h(document, 'div', { class: 'tn-now' },
      h(document, 'p', { class: 'tn-sign' }, emphasised(document, words.head[language], page.highlight[language])),
      h(document, 'dl', {},
        h(document, 'div', {}, h(document, 'dt', {}, words.desk[language]), h(document, 'dd', {}, String(current.desk))),
        h(document, 'div', {}, h(document, 'dt', {}, words.ticket[language]), h(document, 'dd', { class: ticketClass('is-ticket', current) }, current.name))),
      h(document, 'p', { class: 'tn-notice' }, words.notice[language])),
    h(document, 'div', { class: 'tn-before' },
      h(document, 'h3', {}, words.previous[language]),
      h(document, 'ol', {}, previous.map((ticket) => h(document, 'li', {},
        h(document, 'span', {}, h(document, 'small', {}, words.desk[language], ' '), String(ticket.desk)), ' ', h(document, 'b', { class: ticketClass('', ticket) }, ticket.name)))),
      h(document, 'p', {}, words.average[language], ' ', h(document, 'b', {}, filled(page.room.counter.minutes[language], { minutes: average })))));
}

const roomStatus = (document, page, { mine }, language) => h(document, 'p', { class: mine?.called ? 'tn-status is-called' : 'tn-status', 'data-part': 'status' },
  mine && h(document, 'b', {}, mine.name), ' ',
  h(document, 'span', {}, mine ? mineSaid(page, mine, language) : page.room.none[language]), ' ',
  !mine && link(document, page.room.toKiosk, language, { class: 'tn-jump' }));

// The line under the desk's buttons says who is next, or why nobody is, and describes the call button; the list follows while
// somebody waits. Time rewrites that line and the last column (ui/room).
const NEXT_LINE = 'puesto-sigue';
function roomWaiting(document, page, { next, line, waiting, more }, language) {
  const { counter } = page.room;
  return h(document, 'div', { class: 'tn-waiting', 'data-part': 'waiting' },
    h(document, 'p', { class: 'tn-next', id: NEXT_LINE }, filled(counter[line][language], { ticket: next?.name, minutes: next?.minutes })),
    waiting.length > 0 && h(document, 'table', {},
      h(document, 'caption', {}, counter.list[language]),
      h(document, 'thead', {}, h(document, 'tr', {}, ['ticket', 'queue', 'wait'].map((column) => h(document, 'th', { scope: 'col' }, counter.columns[column][language])))),
      h(document, 'tbody', {}, waiting.map((ticket) => h(document, 'tr', { class: [ticket.served ? 'is-served' : 'is-other', ticket.mine && 'is-mine'].filter(Boolean).join(' ') },
        h(document, 'th', { scope: 'row' }, ticket.name),
        h(document, 'td', {}, shortQueue(page, ticket.queue, language), ticket.mine && ' ', ticket.mine && h(document, 'mark', {}, counter.you[language])),
        h(document, 'td', {}, filled(counter.minutes[language], { minutes: ticket.minutes })))))),
    more > 0 && h(document, 'p', { class: 'tn-more' }, filled(counter.more[language], { count: more })));
}

// The way of the ticket in view: what each stop hands to the next one, as it is.
function roomPath(document, page, { printed }, language) {
  const { stops, container } = page.print;
  const stop = (id, ...handed) => h(document, 'li', { class: `is-${id}` },
    h(document, 'h3', {}, stops[id].title[language]), h(document, 'div', { class: 'tn-handed' }, ...handed), h(document, 'p', {}, stops[id].text[language]));
  return h(document, 'div', { class: 'tn-path', 'data-part': 'path' },
    h(document, 'p', { class: 'tn-lead' }, filled(page.print.lead[language], { ticket: printed.name })),
    h(document, 'ol', {},
      stop('kiosk', h(document, 'span', {}, shortQueue(page, printed.queue, language))),
      stop('base', h(document, 'span', {}, `${printed.number - 1} + 1`)),
      stop('bridge', h(document, 'span', {}, printed.name)),
      stop('paper', h(document, 'span', { class: 'tn-stub' }, h(document, 'small', {}, page.ticket.logo[language]), h(document, 'b', {}, printed.name)))),
    h(document, 'p', { class: 'tn-container' }, container[language]));
}

export const ROOM_PARTS = { ticket: roomTicket, turn: roomTurn, monitor: roomMonitor, status: roomStatus, waiting: roomWaiting, path: roomPath };
export const takenSaid = (page, { mine }, language) => `${filled(page.ticket.mine[language], { ticket: mine.name })}. ${mineSaid(page, mine, language)}`;
export const calledSaid = (page, { monitor: { current }, mine }, language) =>
  (mine?.called && mine.name === current.name ? `${mine.name}. ${mineSaid(page, mine, language)}` : filled(page.room.said[language], { ticket: current.name, desk: current.desk }));

// The queues of the kiosk, each over its own row of the photo. Without scripts they stay off, as nothing would answer them.
const kioskQueues = (document, page, language) => h(document, 'div', { class: 'tn-queues', role: 'group', 'aria-label': page.kiosk.ask[language] },
  Object.keys(page.queues).map((letter) => h(document, 'button', {
    type: 'button', disabled: true, 'data-queue': letter, 'aria-label': filled(page.kiosk.take[language], { queue: queueName(page, letter, language) })
  }, language === 'es' ? null : h(document, 'span', {}, queueName(page, letter, language)))));

const roomCounter = (document, page, language) => {
  const { counter } = page.room;
  return h(document, 'div', { class: 'tn-desk', role: 'group', 'aria-labelledby': 'puesto-title' },
    h(document, 'h3', { id: 'puesto-title' }, filled(counter.title[language], { desk: page.desk })),
    h(document, 'fieldset', {}, h(document, 'legend', {}, counter.attends[language]),
      Object.keys(page.queues).map((letter) => h(document, 'button', {
        type: 'button', disabled: true, 'data-attend': letter, 'aria-pressed': String(page.first.attends.includes(letter)), 'aria-label': deskQueueName(page.queues, letter)[language]
      }, h(document, 'b', {}, letter), h(document, 'small', {}, shortQueue(page, letter, language))))),
    h(document, 'p', { class: 'tn-calls' },
      h(document, 'button', { type: 'button', class: 'btn', disabled: true, 'data-role': 'call', 'aria-describedby': NEXT_LINE }, counter.call[language]),
      h(document, 'button', { type: 'button', class: 'btn outline', disabled: true, 'data-role': 'again' }, counter.again[language])),
    roomWaiting(document, page, page.first, language));
};

function turneroLayout(document, page, language) {
  const { kiosk, room, print, made } = page;
  const drawn = (part) => ROOM_PARTS[part](document, page, page.first, language);
  const section = band(document, language, 'tn-inner');
  return [
    h(document, 'section', { class: 'tn-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'tn-card' },
        label(document, page, language, 'kicker'),
        headline(document, page, language),
        pitch(document, page, language),
        h(document, 'p', { class: 'tn-ask' }, kiosk.ask[language])),
      h(document, 'div', { class: 'tn-kiosk', id: kiosk.id },
        h(document, 'div', { class: 'tn-photo' }, image(document, kiosk.photo.src, kiosk.photo.alt[language], { loading: 'eager' }, SITE), kioskQueues(document, page, language)),
        h(document, 'div', { class: 'tn-printer' }, h(document, 'div', { class: 'tn-slot' }, drawn('ticket')), drawn('turn')))),
    h(document, 'p', { class: 'sr-only', role: 'status', 'data-role': 'announced' }),
    section(room, 'tn-room',
      h(document, 'p', { class: 'tn-lead' }, room.lead[language]),
      h(document, 'div', { class: 'tn-floor' }, h(document, 'div', { class: 'tn-wall' }, drawn('monitor'), drawn('status')), roomCounter(document, page, language))),
    section(print, 'tn-print', drawn('path')),
    h(document, 'section', { class: 'tn-made', id: made.id, 'aria-labelledby': `${made.id}-title` },
      h(document, 'div', { class: 'tn-inner' },
        h(document, 'div', {},
          h(document, 'h2', { id: `${made.id}-title` }, made.title[language]),
          made.texts.map((text) => h(document, 'p', { class: 'tn-lead' }, text[language])),
          h(document, 'p', { class: 'tn-with' }, chipLine(made.chips, language))),
        h(document, 'figure', {}, still(document, page.capture, language, { sizes: imageEntry(page.capture.src).sizes })))),
    contact(document, page.contact, language)
  ];
}

// Tareas Hogar: the page behaves as one of the app's tasks. It opens on its minimum version and its first step, then the
// visitor does a chore in a row of the app, and the rest keeps the app's rules: its paper, its typeface, one thing at a time.
const choreButton = (document, role, text, attributes = {}) =>
  h(document, 'button', { type: 'button', class: 'th-button', 'data-role': role, disabled: true, ...attributes }, text);

// The row as the app draws it: the box, the name, the step in view and the minimum version. What it says once completed
// stands in the same place, so completing it moves nothing. The step and the day the chore comes back are live regions,
// each empty while the other speaks. Without scripts its controls stay off, as nothing would answer them.
function choreRow(document, chore, language) {
  const say = (text) => text[language];
  const spoken = (role, text) => h(document, 'p', { 'data-role': role, 'aria-live': 'polite' }, text);
  const arriving = openRow(chore, 0, language);
  return h(document, 'div', { class: 'th-chore', 'data-role': 'chore' },
    h(document, 'label', { class: 'th-check' }, h(document, 'input', { type: 'checkbox', 'data-role': 'chore-check', 'aria-label': say(chore.check), autocomplete: 'off', disabled: true })),
    h(document, 'div', { class: 'th-content' },
      h(document, 'p', { class: 'th-name' }, say(chore.name)),
      h(document, 'div', { class: 'th-moments' },
        h(document, 'div', { class: 'th-open' },
          h(document, 'div', { class: 'th-step' },
            spoken('chore-step', arriving.step),
            choreButton(document, 'chore-previous', say(chore.previous), { hidden: true }),
            choreButton(document, 'chore-done', say(chore.done))),
          h(document, 'div', { class: 'th-line' },
            h(document, 'p', {}, `${say(chore.minimum.lead)} ${say(chore.minimum.text)}`),
            choreButton(document, 'chore-minimum', say(chore.minimum.action)))),
        h(document, 'div', { class: 'th-done' },
          h(document, 'div', { class: 'th-line' }, spoken('chore-back'), choreButton(document, 'chore-undo', say(chore.undo), { hidden: true })),
          h(document, 'span', { class: 'th-wait', 'data-role': 'chore-wait', hidden: true, 'aria-hidden': 'true' })))),
    // Why the row is as it is, and the history it writes in.
    h(document, 'div', { class: 'th-aside' },
      h(document, 'p', { class: 'th-reason', role: 'status', 'data-role': 'chore-reason' }, arriving.reason),
      h(document, 'div', { class: 'th-log' },
        h(document, 'h3', {}, say(chore.history.title)),
        h(document, 'p', { 'data-role': 'history-empty' }, say(chore.history.empty)),
        h(document, 'div', { 'data-role': 'history-entry', hidden: true },
          h(document, 'p', { class: 'th-day' }, say(chore.history.today)),
          h(document, 'p', { class: 'th-entry' }, h(document, 'span', {}, say(chore.name)), h(document, 'span', { 'data-role': 'history-hour' }))))));
}

function tareasLayout(document, page, language) {
  const say = (text) => text[language];
  const { start, chore, late, rules, screens, removed, made } = page;
  const block = (item, className, ...children) => h(document, 'section', { class: `th-block ${className}`, id: item.id, 'aria-labelledby': `${item.id}-title` },
    h(document, 'div', { class: 'th-inner' }, ...children));
  const title = (item) => h(document, 'h2', { id: `${item.id}-title` }, say(item.title));
  const text = (item, className = 'th-lead') => h(document, 'p', { class: className }, say(item));
  const startLine = ({ lead, text: line, action }, className) => h(document, 'li', { class: 'th-line' },
    h(document, 'p', {}, h(document, 'b', {}, say(lead)), ' ', say(line)), link(document, action, language, { class: className }));
  return [
    h(document, 'section', { class: 'th-hero th-inner', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'th-copy' },
        label(document, page, language, 'kicker'),
        headline(document, page, language),
        pitch(document, page, language),
        h(document, 'ul', { class: 'th-start' }, startLine(start.minimum, 'btn'), startLine(start.first, 'btn outline'))),
      h(document, 'figure', { class: 'th-phone' }, phone(document, page.capture, language, { loading: 'eager' }))),
    block(chore, 'th-try', h(document, 'div', { class: 'th-head' }, title(chore), text(chore.lead)),
      choreRow(document, chore, language)),
    block(late, 'th-late', title(late),
      h(document, 'p', { class: 'th-due' }, say(late.line.due), ' ', h(document, 'span', {}, say(late.line.ago))),
      text(late.text)),
    block(rules, 'th-rules', h(document, 'div', { class: 'th-head' }, title(rules), text(rules.lead)),
      h(document, 'ul', {}, rules.items.map((rule) => h(document, 'li', {},
        h(document, 'h3', {}, say(rule.title)),
        h(document, 'p', {}, h(document, 'b', {}, say(rule.strength)), ' ', say(rule.text))))),
      text(rules.unknown, 'th-unknown')),
    block(screens, 'th-screens', title(screens),
      h(document, 'ul', {}, screens.items.map((screen) => h(document, 'li', {},
        h(document, 'figure', {}, phone(document, screen, language)),
        h(document, 'div', {}, titled(document, screen, language)))))),
    block(removed, 'th-removed', h(document, 'div', { class: 'th-head' }, title(removed), text(removed.lead)),
      h(document, 'ul', {}, removed.items.map((item) => h(document, 'li', {},
        h(document, 'i', { 'aria-hidden': 'true' }, '✓'), h(document, 'h3', {}, h(document, 's', {}, say(item.name))), text(item.why, 'th-why'))))),
    block(made, 'th-made', title(made),
      h(document, 'div', {}, made.texts.map((item) => text(item)),
        h(document, 'p', { class: 'th-with' }, chipLine(made.chips, language)),
        h(document, 'p', { class: 'th-links' }, made.links.map((item) => link(document, item, language, { class: 'more' }))))),
    contact(document, page.contact, language)
  ];
}

// Menú's shopping list: each item with its total and, as the page's own explanation, the meals behind it: the app's list
// shows only name and amount. The boxes are decoration.
const shoppingList = (document, needs, language) => h(document, 'ul', { class: 'mn-list' }, needs.map((item) => h(document, 'li', {},
  h(document, 'span', { class: 'mn-box', 'aria-hidden': 'true' }),
  h(document, 'p', {}, h(document, 'b', {}, `${item.name[language]} ${item.amount}`)),
  h(document, 'ul', {}, item.uses.map((use) => h(document, 'li', {}, `${use.recipe[language]} `, h(document, 'b', {}, use.amount)))))));

// A row of the merge, followed by the note that says what became of it or whose it is, when there is one.
const noted = (document, text, note) => [text, note && ' ', note && h(document, 'small', {}, note)];
// What each of the two editors wrote, and the form where both meet.
function merged(document, { yours, theirs, result }, language) {
  const editor = (side, className) => h(document, 'div', { class: `mn-side ${className}` },
    h(document, 'h3', {}, side.who[language]),
    h(document, 'ul', {}, side.rows.map((row) => h(document, 'li', { class: row.lost && 'lost' },
      noted(document, row.lost ? h(document, 's', {}, row.text[language]) : row.text[language], row.lost?.[language])))));
  return h(document, 'div', { class: 'mn-merge' },
    editor(yours, 'yours'),
    editor(theirs, 'theirs'),
    h(document, 'div', { class: 'mn-form' },
      h(document, 'h3', {}, result.who[language]),
      h(document, 'p', { class: 'mn-notice' }, result.notice[language]),
      h(document, 'p', { class: 'mn-dish' }, result.title[language]),
      h(document, 'ul', {}, result.rows.map((row) => h(document, 'li', { class: row.by },
        noted(document, row.text[language], result.marks[row.by]?.[language]))))));
}

// Menú: the page is the app's open recipe, and it follows the food. The panel's phone stands at the right of the
// copy, whose facts read as the recipe's ingredients; the month spans the page with one day open over it, the
// shopping list shows the meals behind each amount, and the two editors' changes meet in the form between them.
function menuLayout(document, page, language) {
  const problem = sectionOf(page, 'problem');
  const how = sectionOf(page, 'advisor');
  const month = sectionOf(page, 'app');
  const shopping = sectionOf(page, 'shopping');
  const live = sectionOf(page, 'gates');
  const tested = sectionOf(page, 'tested');
  const stack = sectionOf(page, 'stack');
  const head = (section) => heading(document, section, language);
  return [
    h(document, 'section', { class: 'mn-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'mn-copy' },
        label(document, page, language, 'kicker'),
        headline(document, page, language),
        pitch(document, page, language),
        facts(document, 'mn-facts', page.figures, language),
        actions(document, page.actions, language)),
      h(document, 'figure', { class: 'mn-phone' }, phone(document, page.capture, language, { loading: 'eager' }))),
    part(document, problem, 'mn-problem', h(document, 'div', {}, head(problem)), body(document, problem, language)),
    part(document, how, 'mn-how',
      h(document, 'div', {}, head(how), stages(document, how.steps, language)),
      h(document, 'figure', { class: 'mn-tilt' }, phone(document, how.capture, language))),
    part(document, month, 'mn-month', head(month), lead(document, month, language),
      h(document, 'div', { class: 'mn-screens' },
        h(document, 'figure', { class: 'mn-window' }, still(document, month.month, language, { sizes: imageEntry(month.month.src).sizes })),
        h(document, 'figure', { class: 'mn-day' }, phone(document, month.day, language)))),
    part(document, shopping, 'mn-shopping', h(document, 'div', {}, head(shopping), lead(document, shopping, language), h(document, 'p', { class: 'mn-note' }, shopping.note[language])),
      shoppingList(document, shopping.needs, language)),
    part(document, live, 'mn-live', head(live), lead(document, live, language),
      merged(document, live.merge, language),
      titledList(document, 'ul', 'mn-rules', live.cards, language)),
    part(document, tested, 'mn-tested', head(tested), lead(document, tested, language), areaNames(document, 'mn-areas', tested, language)),
    part(document, stack, 'mn-stack', head(stack), builtWith(document, stack, language)),
    contact(document, page.contact, language)
  ];
}

// Mate, Tinta y Disparate: the page is one of the workshop's meetings, moment by moment, and everything made hangs from a
// line, as the workshop does with what is written there. It keeps to the identity it shows: three colours, two typefaces.
const ROPE = '<svg class="md-rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 200 100 0" vector-effect="non-scaling-stroke"/></svg>';
const rope = (document) => svg(document, ROPE);

const markOf = (document, item, language) => h(document, 'p', { class: 'tag md-mark' }, item.mark[language]);
const stillPiece = (document, { src, alt }, language, extra) => image(document, src, alt[language], extra, SITE);
const momentOf = (document, item, className, language, ...children) =>
  h(document, 'section', { class: `md-moment ${className}`, id: item.id, 'aria-labelledby': `${item.id}-title` },
    h(document, 'div', { class: 'md-inner' },
      markOf(document, item, language),
      h(document, 'h2', { id: `${item.id}-title` }, item.title[language]),
      h(document, 'p', { class: 'md-lead' }, item.lead[language]),
      ...children));

// The first screen: what hangs from its rope, over the words.
function tendalOpening(document, page, language) {
  const { hung } = page;
  const eager = { loading: 'eager' };
  return h(document, 'section', { class: 'md-hero', 'aria-labelledby': `${page.id}-title` },
    h(document, 'div', { class: 'md-hung' }, rope(document),
      h(document, 'figure', { class: 'md-piece md-flyer' }, stillPiece(document, hung.flyer, language, eager)),
      h(document, 'figure', { class: 'md-piece md-window' }, still(document, hung.window, language, { ...eager, sizes: undefined })),
      h(document, 'figure', { class: 'md-piece md-card' }, stillPiece(document, hung.card, language, eager))),
    h(document, 'div', { class: 'md-copy' },
      markOf(document, page.moments.opening, language),
      label(document, page, language, 'kicker'),
      headline(document, page, language),
      pitch(document, page, language),
      actions(document, page.actions, language)));
}

function tendalReading(document, reading, language) {
  const say = (text) => text[language];
  return momentOf(document, reading, 'md-reading', language,
    h(document, 'div', { class: 'md-voice' },
      h(document, 'p', { class: 'md-never' }, h(document, 's', {}, say(reading.never))),
      h(document, 'p', { class: 'md-always' }, say(reading.always))),
    h(document, 'div', { class: 'md-identity' },
      h(document, 'figure', { class: 'md-logo' }, stillPiece(document, reading.logo, language)),
      h(document, 'div', {},
        h(document, 'p', { class: 'md-closed' }, say(reading.closed)),
        h(document, 'ul', { class: 'md-colours' }, reading.colours.map((colour) => h(document, 'li', { style: `--ink:${colour.hex}` },
          h(document, 'i', { 'aria-hidden': 'true' }), h(document, 'b', {}, say(colour.name)), h(document, 'code', {}, colour.hex), h(document, 'span', {}, say(colour.use))))),
        h(document, 'ul', { class: 'md-letters' }, reading.letters.map((letter) => h(document, 'li', {}, h(document, 'b', {}, say(letter.name)), ' ', say(letter.use)))))));
}

function tendalDebate(document, debate, language) {
  const say = (text) => text[language];
  return momentOf(document, debate, 'md-debate', language,
    h(document, 'p', { class: 'md-draft' }, debate.draft.flatMap(({ text, struck, now }) =>
      [say(text), ' ', h(document, 'del', {}, say(struck)), ' ', h(document, 'ins', {}, say(now)), ' '])),
    h(document, 'p', { class: 'md-tally' }, say(debate.tally)),
    h(document, 'p', { class: 'md-postscript' }, h(document, 'b', {}, say(debate.postscript.mark)), ' ', say(debate.postscript.text)));
}

// One line of the repository's file, with its mark: the answer as the page is built, and as the visitor rewrites it.
export const fileLine = (document, { mark, text }) =>
  h(document, 'span', { class: { '+': 'added', '-': 'removed' }[mark] ?? 'kept' }, mark.trim() ? `${mark} ${text}` : text);

// The same answer on three sheets: the panel's field, the repository's file and the site.
function tendalProduction(document, production, language) {
  const say = (text) => text[language];
  const { editor, file, site } = production;
  const sheet = (part, className, ...children) => h(document, 'li', { class: `md-sheet ${className}` }, h(document, 'p', { class: 'md-where' }, say(part.where)), ...children);
  return momentOf(document, production, 'md-production', language,
    h(document, 'div', { class: 'md-strung' }, rope(document), h(document, 'ol', { class: 'md-sheets' },
      sheet(editor, 'md-editor',
        h(document, 'p', { class: 'md-kind' }, say(editor.kind)),
        h(document, 'p', { class: 'md-field' }, h(document, 'small', {}, say(editor.question)), h(document, 'span', {}, say(production.question))),
        h(document, 'label', { class: 'md-field md-answer' }, h(document, 'small', {}, say(editor.answer), h(document, 'em', {}, say(editor.hint))),
          h(document, 'textarea', { 'data-role': 'answer', rows: 4, maxlength: production.limit, spellcheck: 'false', autocomplete: 'off' }, say(production.answer)))),
      sheet(file, 'md-file',
        h(document, 'p', { class: 'md-commit' }, say(file.commit)),
        h(document, 'p', { class: 'md-path' }, say(file.path)),
        h(document, 'pre', {}, h(document, 'code', {}, `---\npregunta: ${say(production.question)}\norden: 4\n---\n`, h(document, 'span', { 'data-role': 'answer-file' }, fileLine(document, { mark: ' ', text: say(production.answer) }))))),
      sheet(site, 'md-published',
        h(document, 'p', { class: 'md-question' }, say(production.question)),
        h(document, 'p', { class: 'md-reply', 'data-role': 'answer-shown' }, say(production.answer))))),
    h(document, 'p', { class: 'md-note' }, say(production.note)));
}

// The clothesline: the visitor's answer first, then what the workshop made.
function tendalLine(document, line, answer, language) {
  const say = (text) => text[language];
  return momentOf(document, line, 'md-tendal', language,
    h(document, 'div', { class: 'md-line', role: 'region', 'aria-label': say(line.region), tabindex: 0 },
      h(document, 'div', { class: 'md-strung' }, rope(document), h(document, 'ul', {},
        h(document, 'li', { class: 'md-piece md-yours' }, h(document, 'small', {}, say(line.yours)), h(document, 'p', { 'data-role': 'answer-shown' }, say(answer))),
        line.pieces.map((piece) => h(document, 'li', { class: 'md-piece' }, stillPiece(document, piece, language)))))));
}

const tendalColophon = (document, colophon, language) => h(document, 'section', { class: 'md-colophon', 'aria-labelledby': `${colophon.id}-title` },
  h(document, 'h2', { id: `${colophon.id}-title` }, colophon.title[language]),
  h(document, 'p', {}, colophon.text[language]),
  h(document, 'p', { class: 'md-made' }, chipLine(colophon.chips, language)),
  link(document, colophon.more, language, { class: 'more' }));

function disparateLayout(document, page, language) {
  const { reading, debate, production, line } = page.moments;
  return [
    tendalOpening(document, page, language),
    tendalReading(document, reading, language),
    tendalDebate(document, debate, language),
    tendalProduction(document, production, language),
    tendalLine(document, line, production.answer, language),
    tendalColophon(document, page.colophon, language),
    contact(document, page.contact, language)
  ];
}

const LAYOUTS = {
  germinator: { name: 'board-page', render: germinatorLayout },
  reibot: { name: 'bot-page', render: reibotLayout },
  pyzza: { name: 'pizza-page', render: pyzzaLayout },
  'centro-estudiantes': { name: 'poster-page', render: centroLayout },
  'curso-inicial': { name: 'month-page', render: cursoLayout },
  cinema: { name: 'theatre-page', render: cinemaLayout },
  'bdd-pipeline': { name: 'pipeline-page', render: bddLayout },
  turnero: { name: 'room-page', render: turneroLayout },
  'tareas-hogar': { name: 'list-page', render: tareasLayout },
  menu: { name: 'recipe-page', render: menuLayout },
  disparate: { name: 'tendal-page', render: disparateLayout }
};
