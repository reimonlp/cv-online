// The one template of the project pages (R48): it renders the page data of src/core/pages.mjs in the
// page language. The case diagram is the panel's own markup in a window frame (R43), so ui/case plays it;
// a phone capture is the panel's, still, in the site's Android phone (R45, R49).
import { codeParts, hasOwnLayout, sectionCall, sectionName } from '../core/pages.mjs';
import { panel } from '../core/panels.mjs';
import { nextLanguage, resolveLanguage } from '../core/rules.mjs';
import { agentCase, android, emphasised, h, image, label, languageToggle, ticket, whatsapp, windowBar, wordmark } from './render.mjs';

// What holds the case on a project page: the player and the observer look it up by this.
export const CASE_FRAME = 'main figure.case-frame';

// The site's own files, seen from a page one level below the portfolio.
const SITE = '../';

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
// A desktop capture sits in the site's window frame, titled by its caption (R43), in a television or bare; a photo sits on its own.
const WINDOW_WIDTH = '(min-width: 960px) 640px, 100vw';
const still = (document, capture, language, extra = {}) => {
  if (capture.frame === 'window') return h(document, 'div', { class: 'browser' },
    windowBar(document, capture.caption[language]),
    image(document, capture.src, capture.alt[language], { sizes: WINDOW_WIDTH, ...extra }, SITE));
  // The waiting-room monitor as the flat 16:9 television it ran on; a desk screen bare, with no window around it.
  if (capture.frame === 'tv') return h(document, 'div', { class: 'tv' },
    h(document, 'div', { class: 'tv-panel' }, image(document, capture.src, capture.alt[language], { sizes: WINDOW_WIDTH, ...extra }, SITE)),
    h(document, 'span', { class: 'tv-stand', 'aria-hidden': 'true' }));
  if (capture.frame === 'screen') return h(document, 'div', { class: 'screen' }, image(document, capture.src, capture.alt[language], { sizes: WINDOW_WIDTH, ...extra }, SITE));
  // reiBOT's sample conversation, the panel's own, in the site's phone (R46); a round seal or avatar on its own.
  if (capture.frame === 'chat') return h(document, 'div', { class: 'rb-phone' }, android(document, whatsapp(document, panel(capture.of), language, SITE)));
  if (capture.frame === 'avatar') return h(document, 'div', { class: 'avatar' }, image(document, capture.src, capture.alt[language], { sizes: PHONE_WIDTH, ...extra }, SITE));
  return phone(document, capture, language, extra);
};
const stillClass = (capture) => (['window', 'tv', 'screen'].includes(capture.frame) ? 'still wide' : 'still');

// The header: label, logo or not, title, pitch and buttons, with the page's capture beside them when it
// has one (over the panel's leaf, as decoration), then the figures.
function intro(document, page, language) {
  const copy = [
    label(document, page, language, 'kicker'),
    page.capture ? null : logo(document),
    h(document, 'h1', { id: `${page.id}-title` }, emphasised(document, page.title[language], page.highlight?.[language])),
    h(document, 'p', { class: 'pitch' }, page.pitch[language]),
    actions(document, page.actions, language)
  ];
  return h(document, 'section', { class: 'intro', 'aria-labelledby': `${page.id}-title` },
    h(document, 'div', { class: 'grid-bg', 'aria-hidden': 'true' }),
    page.capture ? [
      h(document, 'div', { class: 'leaf', 'aria-hidden': 'true' }),
      h(document, 'div', { class: 'intro-copy' }, copy),
      h(document, 'figure', { class: stillClass(page.capture) }, still(document, page.capture, language, { loading: 'eager' }))
    ] : copy,
    h(document, 'dl', { class: 'figures' }, page.figures.map((figure) => h(document, 'div', {},
      h(document, 'dt', {}, figure.value[language]),
      h(document, 'dd', {}, figure.label[language])))));
}

// Numbered steps, each opening with its lead in bold.
const stages = (document, steps, language) => h(document, 'ol', { class: 'stages' }, steps.map((step) =>
  h(document, 'li', {}, h(document, 'b', {}, step.lead[language]), ' ', withCode(document, step.text[language]))));

// A bar as decoration: the share of the largest count (R25).
const track = (document, share) => h(document, 'span', { class: 'track', 'aria-hidden': 'true' },
  h(document, 'span', { class: 'fill', style: `--w:${(share * 100).toFixed(1)}%` }));

const titled = (document, { title, text }, language) => [h(document, 'h3', {}, title[language]), h(document, 'p', {}, text[language])];

// What each kind of section holds: `head` is its number and name line with its heading.
const BODIES = {
  problem: (document, section, language, head) => [head, h(document, 'p', {}, section.body[language])],
  // The steps beside the case from 960px: the copy is one column, the window frame the other.
  how: (document, section, language, head, page) => [
    h(document, 'div', { class: 'how-copy' }, head,
      stages(document, section.steps, language)),
    h(document, 'figure', { class: 'case-frame' },
      windowBar(document, section.caption[language]),
      h(document, 'div', { class: 'case-body' }, agentCase(document, panel(page.id).loop, language)))
  ],
  gates: (document, section, language, head) => [
    head,
    h(document, 'p', {}, section.lead[language]),
    h(document, 'ul', { class: 'cards' }, section.cards.map((card) =>
      h(document, 'li', {}, titled(document, card, language)))),
    // A worked example of the rules, when the page has one: the Margarita's till receipt on the Pyzza! page.
    section.receipt && ticket(document, section.receipt, language)
  ],
  speed: (document, section, language, head) => [head, h(document, 'ul', { class: 'rows' }, section.rows.map((row) =>
    h(document, 'li', {}, h(document, 'code', {}, row.tag[language]), h(document, 'p', {}, row.text[language]))))],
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
  // The heater's cuts, in the order the firmware checks them.
  safety: (document, section, language, head) => [
    head,
    h(document, 'p', {}, section.lead[language]),
    h(document, 'ol', { class: 'cuts' }, section.cuts.map((cut) => h(document, 'li', {}, titled(document, cut, language))))
  ],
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
  app: (document, section, language, head) => [head, h(document, 'ul', { class: 'views' }, section.screens.map((screen) =>
    h(document, 'li', {}, h(document, 'figure', {}, still(document, screen, language)), h(document, 'div', {}, titled(document, screen, language)))))],
  tested: (document, section, language, head) => [
    head,
    h(document, 'p', {}, section.lead[language]),
    h(document, 'ul', { class: 'bars areas' }, section.uses.map((area) => h(document, 'li', {},
      h(document, 'span', { class: 'name' }, area.name[language]), ' ',
      track(document, area.share),
      h(document, 'b', {}, String(area.count))))),
    link(document, section.more, language, { class: 'more' })
  ],
  // The votes of each list: its name and note, the bar as decoration, the count and share as text.
  election: (document, section, language, head) => [
    head,
    h(document, 'p', {}, section.lead[language]),
    h(document, 'ul', { class: 'bars votes' }, section.lists.map((list) => h(document, 'li', {},
      h(document, 'span', { class: 'name' }, list.name[language], ' ', h(document, 'span', { class: 'note' }, list.note[language])),
      track(document, list.share),
      h(document, 'b', {}, list.count[language], ' ', h(document, 'small', {}, list.percent[language])))))
  ],
  // The apps built for the union, each a card that leads to its own page.
  built: (document, section, language, head) => [
    head,
    h(document, 'p', {}, section.lead[language]),
    h(document, 'ul', { class: 'cards apps' }, section.apps.map((app) => h(document, 'li', {},
      titled(document, app, language),
      anchor(document, app.href, { class: 'more' }, section.more[language]))))
  ],
  // The courses taught: the title links to its playlist, then its frames, still, each named under it.
  lessons: (document, section, language, head) => [
    head,
    h(document, 'p', {}, section.lead[language]),
    section.courses.map((course) => h(document, 'div', { class: 'course-taught' },
      h(document, 'h3', {}, anchor(document, course.link, {}, course.title[language]), ' ', h(document, 'small', {}, course.meta[language])),
      h(document, 'ul', { class: 'class-frames' }, course.shots.map((shot) => h(document, 'li', {}, h(document, 'figure', {},
        image(document, shot.src, shot.alt[language], { sizes: '(min-width: 960px) 300px, 50vw' }, SITE),
        h(document, 'figcaption', {}, shot.caption[language])))))))
  ],
  stack: (document, section, language, head) => [
    head,
    h(document, 'ul', { class: 'chips' }, section.chips.map((chip) => h(document, 'li', {}, chip[language]))),
    h(document, 'p', {}, section.body[language])
  ]
};

// A section with no body of its own shows its number and heading only.
const headOnly = (document, section, language, head) => head;

const numbered = (document, section, language, page) => h(document, 'section', { class: `block ${section.id}`, 'aria-labelledby': `${section.id}-title` },
  (BODIES[section.id] ?? headOnly)(document, section, language, [
    h(document, 'p', { class: 'num' }, sectionName(page, section)[language]),
    h(document, 'h2', { id: `${section.id}-title` }, section.title[language])
  ], page).flat());

const contact = (document, { id, title, text, actions: items }, language) => h(document, 'section', { class: 'block cta', id, 'aria-labelledby': `${id}-title` },
  h(document, 'h2', { id: `${id}-title` }, title[language]),
  h(document, 'p', {}, text[language]),
  actions(document, items, language));

// Renders a project page in the state's language: the document's language, title and description, the
// top bar with the way back and the language toggle, then the header, the numbered sections and the call to action.
export function renderProjectPage(document, state, page) {
  state.language = resolveLanguage(state.language);
  const { language } = state;
  document.documentElement.lang = language;
  document.title = page.documentTitle[language];
  document.querySelector('meta[name="description"]')?.setAttribute('content', page.description[language]);

  const own = hasOwnLayout(page) ? LAYOUTS[page.id] : null;
  const main = own ? h(document, 'main', { class: own.name }, own.render(document, page, language)) : h(document, 'main', {},
    intro(document, page, language),
    page.sections.map((section) => numbered(document, section, language, page)),
    contact(document, page.contact, language));
  const toggle = languageToggle(document, language);
  (document.querySelector('#app') ?? document.body).replaceChildren(
    h(document, 'header', { class: 'topbar' }, link(document, page.back, language, { class: 'back' }), toggle),
    main);
  toggle.addEventListener('click', () => {
    state.language = nextLanguage(state.language);
    renderProjectPage(document, state, page);
    document.querySelector('[data-role="language-toggle"]').focus();
    document.dispatchEvent(new document.defaultView.CustomEvent('project:change', { detail: { language: state.language } }));
  });
}

// ---------- Pages with a structure of their own: each continues its panel's look ----------

const sectionOf = (page, id) => page.sections.find((section) => section.id === id);
// A section's name line, without its number on these pages, and its heading.
const heading = (document, page, section, language, kind = 'h2') => [
  h(document, 'p', { class: 'tag' }, sectionName(page, section)[language]),
  h(document, kind, { id: `${section.id}-title` }, section.title[language])
];
const part = (document, section, className, ...children) =>
  h(document, 'section', { class: `part part-${section.id} ${className}`.trim(), 'aria-labelledby': `${section.id}-title` }, ...children);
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
        h(document, 'h1', { id: `${page.id}-title` }, emphasised(document, page.title[language], page.highlight?.[language])),
        h(document, 'p', { class: 'pitch' }, page.pitch[language]),
        actions(document, page.actions, language)),
      h(document, 'ul', { class: 'rb-figures' }, page.figures.map((figure) =>
        h(document, 'li', {}, h(document, 'b', {}, figure.value[language]), h(document, 'span', {}, figure.label[language])))),
      part(document, problem, '', heading(document, page, problem, language), h(document, 'p', { class: 'rb-quote' }, problem.body[language])),
      part(document, advisor, '', heading(document, page, advisor, language),
        h(document, 'ol', { class: 'rb-commands' }, advisor.steps.map((step) => h(document, 'li', {},
          firstCode(step.text[language]) && h(document, 'p', { class: 'rb-sent', 'aria-hidden': 'true' }, h(document, 'code', {}, firstCode(step.text[language]))),
          h(document, 'p', {}, h(document, 'b', {}, step.lead[language]), ' ', withCode(document, step.text[language])))))),
      part(document, gates, '', heading(document, page, gates, language), h(document, 'p', {}, gates.lead[language]),
        h(document, 'ul', { class: 'rb-notices' }, gates.cards.map((card) => h(document, 'li', {}, titled(document, card, language))))),
      part(document, api, '', heading(document, page, api, language), h(document, 'p', {}, api.lead[language]),
        h(document, 'ol', { class: 'rb-api' }, api.cuts.map((cut) => h(document, 'li', {}, titled(document, cut, language))))),
      part(document, stack, '', heading(document, page, stack, language),
        h(document, 'ul', { class: 'chips' }, stack.chips.map((chip) => h(document, 'li', {}, chip[language]))),
        h(document, 'p', {}, stack.body[language])),
      contact(document, page.contact, language)),
    h(document, 'aside', { class: 'rb-device' }, still(document, page.capture, language))
  ];
}

// Pyzza!: the panel's charcoal with its tomato and Python glows. The wordmark takes the top and the
// costing window straightens under it; the figures read as the menu, the rules surround the receipt
// they produce, and the chain of a price change runs left to right.
function pyzzaLayout(document, page, language) {
  const project = panel('pizzas');
  const problem = sectionOf(page, 'problem');
  const advisor = sectionOf(page, 'advisor');
  const gates = sectionOf(page, 'gates');
  const chain = sectionOf(page, 'safety');
  const screens = sectionOf(page, 'app');
  const stack = sectionOf(page, 'stack');
  const [left, right] = [gates.cards.slice(0, 2), gates.cards.slice(2)];
  const rule = (card) => h(document, 'li', {}, titled(document, card, language));
  return [
    h(document, 'section', { class: 'pz-hero', 'aria-labelledby': 'pizzas-title' },
      label(document, page, language, 'kicker'),
      wordmark(document, project, language, 'h1'),
      h(document, 'p', { class: 'pitch' }, page.pitch[language]),
      actions(document, page.actions, language),
      h(document, 'figure', { class: 'pz-window' }, still(document, page.capture, language, { loading: 'eager' }))),
    part(document, problem, 'pz-problem',
      h(document, 'div', {}, heading(document, page, problem, language), h(document, 'p', {}, problem.body[language])),
      h(document, 'dl', { class: 'pz-menu' }, page.figures.map((figure) =>
        h(document, 'div', {}, h(document, 'dt', {}, figure.label[language]), h(document, 'dd', {}, figure.value[language]))))),
    part(document, advisor, '', heading(document, page, advisor, language),
      h(document, 'ol', { class: 'pz-steps' }, advisor.steps.map((step) =>
        h(document, 'li', {}, h(document, 'b', {}, step.lead[language]), ' ', withCode(document, step.text[language])))),
      h(document, 'figure', { class: 'pz-table' }, still(document, advisor.capture, language))),
    part(document, gates, '', heading(document, page, gates, language), h(document, 'p', {}, gates.lead[language]),
      h(document, 'div', { class: 'pz-rules' },
        h(document, 'ul', {}, left.map(rule)),
        ticket(document, gates.receipt, language),
        h(document, 'ul', {}, right.map(rule)))),
    part(document, chain, '', heading(document, page, chain, language), h(document, 'p', {}, chain.lead[language]),
      h(document, 'ol', { class: 'pz-chain' }, chain.cuts.map((cut) => h(document, 'li', {}, titled(document, cut, language))))),
    part(document, screens, '', heading(document, page, screens, language),
      h(document, 'ul', { class: 'pz-screens' }, screens.screens.map((screen) =>
        h(document, 'li', {}, h(document, 'figure', {}, still(document, screen, language)), h(document, 'div', {}, titled(document, screen, language)))))),
    part(document, stack, '', heading(document, page, stack, language),
      h(document, 'ul', { class: 'chips' }, stack.chips.map((chip) => h(document, 'li', {}, chip[language]))),
      h(document, 'p', {}, stack.body[language])),
    contact(document, page.contact, language)
  ];
}

// Germinator: the page is the panel's board. A copper trace runs down the page and every section hangs
// from it as a part; the hero keeps the panel's spec rows and phone over the leaf of traces, the figures
// read as the board's readout, the heater's five cuts sit in series on one line, and the layers stack as
// boards wired one under the other.
function germinatorLayout(document, page, language) {
  const project = panel('proyectos');
  const problem = sectionOf(page, 'problem');
  const cabinet = sectionOf(page, 'cabinet');
  const layers = sectionOf(page, 'layers');
  const safety = sectionOf(page, 'safety');
  const advisor = sectionOf(page, 'advisor');
  const screens = sectionOf(page, 'app');
  const tested = sectionOf(page, 'tested');
  const stack = sectionOf(page, 'stack');
  const head = (section) => heading(document, page, section, language);
  const reused = (section, key) => part(document, section, `gm-${key}`, BODIES[key](document, section, language, head(section)).flat());
  return [
    h(document, 'div', { class: 'gm-leaf', 'aria-hidden': 'true' }),
    h(document, 'section', { class: 'gm-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'gm-copy' },
        label(document, page, language, 'kicker'),
        h(document, 'h1', { id: `${page.id}-title` }, emphasised(document, page.title[language], page.highlight?.[language])),
        h(document, 'p', { class: 'pitch' }, page.pitch[language]),
        h(document, 'dl', { class: 'gm-specs' }, project.specs.map(({ key, val }) => h(document, 'div', {},
          h(document, 'dt', {}, key[language]),
          h(document, 'dd', {}, val[language])))),
        actions(document, page.actions, language)),
      h(document, 'figure', { class: 'gm-phone' }, still(document, page.capture, language, { loading: 'eager' }),
        project.shots[0].caption && h(document, 'figcaption', {}, project.shots[0].caption[language]))),
    h(document, 'dl', { class: 'gm-readout' }, page.figures.map((figure) => h(document, 'div', {},
      h(document, 'dt', {}, figure.value[language]),
      h(document, 'dd', {}, figure.label[language])))),
    h(document, 'div', { class: 'gm-bus' },
      part(document, problem, 'gm-problem', head(problem), h(document, 'p', {}, problem.body[language])),
      reused(cabinet, 'cabinet'),
      reused(layers, 'layers'),
      part(document, safety, 'gm-safety', head(safety), h(document, 'p', {}, safety.lead[language]),
        h(document, 'ol', { class: 'gm-series' }, safety.cuts.map((cut) => h(document, 'li', {}, titled(document, cut, language))))),
      reused(advisor, 'advisor'),
      reused(screens, 'app'),
      reused(tested, 'tested'),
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
  const [share, lead, views] = page.figures;
  const spread = (section, ...body) => part(document, section, `cs-spread cs-${section.id}`,
    h(document, 'div', { class: 'cs-margin' }, heading(document, page, section, language)),
    h(document, 'div', { class: 'cs-body' }, ...body));
  const figure = (item) => h(document, 'li', {}, h(document, 'b', {}, item.value[language]), ' ', item.label[language]);
  return [
    h(document, 'section', { class: 'cs-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'figure', { class: 'cs-photo' }, image(document, page.capture.src, page.capture.alt[language], { sizes: '(min-width: 1180px) 1140px, 100vw', loading: 'eager' }, SITE)),
      h(document, 'div', { class: 'cs-band' },
        h(document, 'div', { class: 'cs-copy' },
          label(document, page, language, 'kicker'),
          h(document, 'h1', { id: `${page.id}-title` }, emphasised(document, page.title[language], page.highlight?.[language])),
          h(document, 'p', { class: 'pitch' }, page.pitch[language]),
          actions(document, page.actions, language)),
        h(document, 'ul', { class: 'cs-stats' }, [share, views].map(figure)))),
    spread(election,
      h(document, 'p', {}, election.lead[language]),
      h(document, 'ol', { class: 'cs-count' }, election.lists.map((list) => h(document, 'li', {},
        h(document, 'p', { class: 'cs-list' }, h(document, 'strong', {}, list.name[language]), ' ', h(document, 'span', {}, list.note[language])),
        h(document, 'p', { class: 'cs-share' }, list.percent[language]),
        track(document, list.share),
        h(document, 'p', { class: 'cs-votes' }, list.count[language], ' ', h(document, 'span', {}, election.votesWord[language]))))),
      h(document, 'dl', { class: 'cs-tally' },
        h(document, 'div', {}, h(document, 'dt', {}, lead.value[language]), h(document, 'dd', {}, lead.label[language])))),
    spread(built, ...BODIES.built(document, built, language, []).flat()),
    spread(lessons, ...BODIES.lessons(document, lessons, language, []).flat()),
    contact(document, page.contact, language)
  ];
}

// Curso Inicial: the panel's month. The window with the timetable and its round seal stand beside the copy
// over the panel's ghost "16", as on the panel; the figures read as the calendar's header row, and the story
// runs as the course's five weeks, each section a week row with its week and date in the gutter.
function cursoLayout(document, page, language) {
  const { seal } = panel('curso-inicial');
  const problem = sectionOf(page, 'problem');
  const advisor = sectionOf(page, 'advisor');
  const gates = sectionOf(page, 'gates');
  const flow = sectionOf(page, 'safety');
  const stack = sectionOf(page, 'stack');
  const week = (section, className, ...body) => part(document, section, `ci-week ${className}`,
    h(document, 'p', { class: 'ci-day', 'aria-hidden': 'true' }, h(document, 'b', {}, section.week.label[language]), section.week.date[language]),
    h(document, 'div', { class: 'ci-cell' }, heading(document, page, section, language), ...body));
  return [
    h(document, 'span', { class: 'ci-ghost', 'aria-hidden': 'true' }, '16'),
    h(document, 'section', { class: 'ci-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'ci-copy' },
        label(document, page, language, 'kicker'),
        h(document, 'h1', { id: `${page.id}-title` }, emphasised(document, page.title[language], page.highlight?.[language])),
        h(document, 'p', { class: 'pitch' }, page.pitch[language]),
        actions(document, page.actions, language)),
      h(document, 'figure', { class: 'ci-window' },
        still(document, page.capture, language, { loading: 'eager' }),
        image(document, seal.src, seal.alt[language], { class: 'ci-seal' }, SITE))),
    h(document, 'ul', { class: 'ci-header' }, page.figures.map((figure) => h(document, 'li', {},
      h(document, 'b', {}, figure.value[language]), ' ', figure.label[language]))),
    h(document, 'div', { class: 'ci-month' },
      week(problem, 'ci-problem', h(document, 'p', {}, problem.body[language])),
      week(advisor, 'ci-advisor', h(document, 'ol', { class: 'ci-events' }, advisor.steps.map((step) =>
        h(document, 'li', {}, h(document, 'b', {}, step.lead[language]), ' ', withCode(document, step.text[language]))))),
      week(gates, 'ci-gates', h(document, 'p', {}, gates.lead[language]),
        h(document, 'ul', { class: 'ci-rules' }, gates.cards.map((card) => h(document, 'li', {}, titled(document, card, language))))),
      week(flow, 'ci-flow', h(document, 'p', {}, flow.lead[language]),
        h(document, 'ol', { class: 'ci-pass' }, flow.cuts.map((cut) => h(document, 'li', {}, titled(document, cut, language))))),
      week(stack, 'ci-stack',
        h(document, 'ul', { class: 'chips' }, stack.chips.map((chip) => h(document, 'li', {}, chip[language]))),
        h(document, 'p', {}, stack.body[language]))),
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
  const head = (section) => heading(document, page, section, language);
  const reused = (section, key) => part(document, section, `cn-${key}`, BODIES[key](document, section, language, head(section)).flat());
  return [
    h(document, 'div', { class: 'cn-stage', 'aria-hidden': 'true' },
      h(document, 'i', { class: 'cn-curtain' }), h(document, 'i', { class: 'cn-curtain' }), h(document, 'i', { class: 'cn-beam' })),
    h(document, 'section', { class: 'cn-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'cn-screen' }, still(document, page.capture, language, { loading: 'eager' })),
      h(document, 'div', { class: 'cn-bar' },
        h(document, 'div', {},
          label(document, page, language, 'kicker'),
          h(document, 'h1', { id: `${page.id}-title` }, emphasised(document, page.title[language], page.highlight?.[language])),
          h(document, 'p', { class: 'pitch' }, page.pitch[language])),
        actions(document, page.actions, language))),
    // The marquee's letter board: the facts as its lines of letters, one board and no boxes of figures.
    h(document, 'ul', { class: 'cn-marquee' }, page.figures.map((figure) => h(document, 'li', {},
      h(document, 'b', {}, figure.value[language]), ' ', figure.label[language]))),
    h(document, 'div', { class: 'cn-programme' },
      part(document, problem, 'cn-problem', head(problem), h(document, 'p', {}, problem.body[language])),
      reused(advisor, 'advisor'),
      part(document, gates, 'cn-gates', head(gates), h(document, 'p', {}, gates.lead[language]),
        h(document, 'ul', { class: 'cn-tickets' }, gates.cards.map((card) => h(document, 'li', {}, titled(document, card, language))))),
      part(document, flow, 'cn-flow', head(flow), h(document, 'p', {}, flow.lead[language]),
        h(document, 'ol', { class: 'cn-strip' }, flow.cuts.map((cut) => h(document, 'li', {}, titled(document, cut, language))))),
      reused(screens, 'app'),
      part(document, billboard, 'cn-billboard', head(billboard), h(document, 'p', {}, billboard.lead[language]),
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
  const head = (section) => heading(document, page, section, language);
  const reused = (section, key) => part(document, section, `bd-${key}`, BODIES[key](document, section, language, head(section)).flat());
  return [
    h(document, 'span', { class: 'bd-ghost', 'aria-hidden': 'true' }, 'Given', h(document, 'br'), 'When', h(document, 'br'), 'Then'),
    h(document, 'section', { class: 'bd-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'div', { class: 'bd-copy' },
        label(document, page, language, 'kicker'),
        logo(document),
        h(document, 'h1', { id: `${page.id}-title` }, emphasised(document, page.title[language], page.highlight?.[language])),
        h(document, 'p', { class: 'pitch' }, page.pitch[language]),
        actions(document, page.actions, language)),
      h(document, 'figure', { class: 'case-frame bd-case' },
        h(document, 'div', { class: 'case-body' }, agentCase(document, panel(page.id).loop, language)),
        h(document, 'figcaption', {}, how.caption[language]))),
    // The run's summary, as a test runner prints it: one passed check per line, no boxes of figures.
    h(document, 'ul', { class: 'bd-checks' }, page.figures.map((figure) => h(document, 'li', {},
      h(document, 'b', {}, figure.value[language]), ' ', figure.label[language]))),
    h(document, 'div', { class: 'bd-rail' },
      part(document, problem, 'bd-problem', head(problem), h(document, 'p', {}, problem.body[language])),
      // The four phases as the stages of a pipeline, joined in the order they run; the data marks the human gate and the way back.
      part(document, how, 'bd-how', head(how),
        h(document, 'ol', { class: 'bd-phases' }, how.steps.map((step) => h(document, 'li', step.gate ? { class: `is-${step.gate}` } : {},
          h(document, 'b', {}, step.lead[language]), ' ', withCode(document, step.text[language]))))),
      // The gates as a pull request's checks: one panel, its head counting the checks that passed, one check per row.
      part(document, gates, 'bd-gates', head(gates), h(document, 'p', {}, gates.lead[language]),
        h(document, 'div', { class: 'bd-suite' },
          h(document, 'p', { class: 'bd-suite-head' }, gates.summary[language],
            h(document, 'span', {}, `${gates.cards.length}/${gates.cards.length}`)),
          h(document, 'ul', { class: 'bd-passed' }, gates.cards.map((card) => h(document, 'li', {}, titled(document, card, language)))))),
      part(document, speed, 'bd-speed', head(speed),
        h(document, 'div', { class: 'bd-term' },
          windowBar(document, 'bdd-pipeline'),
          h(document, 'ul', { class: 'bd-lines' }, speed.rows.map((row) => h(document, 'li', {},
            h(document, 'code', {}, row.tag[language]), h(document, 'p', {}, row.text[language])))))),
      // Where it runs: each project's name and note as one link, with no count, so the page never goes stale.
      part(document, used, 'bd-used', head(used), h(document, 'p', {}, used.lead[language]),
        h(document, 'ul', { class: 'bd-runs' }, used.uses.map((use) => h(document, 'li', {},
          anchor(document, use.href, {},
            h(document, 'span', { class: 'name' }, use.name[language]),
            h(document, 'span', { class: 'note' }, use.note[language])))))),
      reused(stack, 'stack'),
      contact(document, page.contact, language))
  ];
}

// Turnero del CED: the copy centre's waiting room. The kiosk photo spans the page as on the panel, with
// the copy as the panel's floating card at its bottom left, its facts as a printed list of it. Every
// section is called like a ticket on the room's monitor, its number on the monitor's white tile; how it
// works sits beside the monitor itself, and the printer's path reads as the ticket it prints.
function turneroLayout(document, page, language) {
  const problem = sectionOf(page, 'problem');
  const how = sectionOf(page, 'advisor');
  const screens = sectionOf(page, 'app');
  const printing = sectionOf(page, 'safety');
  const stack = sectionOf(page, 'stack');
  // The monitor's call: the section's number on a white tile, decoration; the name line carries the text.
  const call = (section) => {
    const { word, number } = sectionCall(page, section);
    return h(document, 'span', { class: 'tn-call', 'aria-hidden': 'true' }, h(document, 'small', {}, word[language]), h(document, 'b', {}, number));
  };
  const head = (section) => [call(section), ...heading(document, page, section, language)];
  return [
    h(document, 'section', { class: 'tn-hero', 'aria-labelledby': `${page.id}-title` },
      // The kiosk photo and its description are one record of the data, held by how it works.
      h(document, 'div', { class: 'tn-photo' }, image(document, how.capture.src, how.capture.alt[language], { loading: 'eager', sizes: '100vw' }, SITE)),
      h(document, 'div', { class: 'tn-card' },
        label(document, page, language, 'kicker'),
        h(document, 'h1', { id: `${page.id}-title` }, page.title[language]),
        h(document, 'p', { class: 'pitch' }, page.pitch[language]),
        // The facts as a printed list of the card, one per line, as a ticket would print them: no boxes of figures.
        h(document, 'ul', { class: 'tn-facts' }, page.figures.map((figure) => h(document, 'li', {},
          h(document, 'b', {}, figure.value[language]), ' ', figure.label[language]))),
        actions(document, page.actions, language))),
    h(document, 'div', { class: 'tn-room' },
      part(document, problem, 'tn-problem', head(problem), h(document, 'p', {}, problem.body[language])),
      part(document, how, 'tn-how',
        h(document, 'div', {}, head(how), stages(document, how.steps, language)),
        h(document, 'figure', { class: `${stillClass(page.capture)} tn-monitor` }, still(document, page.capture, language))),
      part(document, screens, 'tn-app', BODIES.app(document, screens, language, head(screens)).flat()),
      part(document, printing, 'tn-ticket',
        h(document, 'div', {}, head(printing), h(document, 'p', {}, printing.lead[language])),
        h(document, 'ol', { class: 'tn-receipt' }, printing.cuts.map((cut) => h(document, 'li', {}, titled(document, cut, language))))),
      part(document, stack, 'tn-stack', BODIES.stack(document, stack, language, head(stack)).flat())),
    contact(document, page.contact, language)
  ];
}

// Tareas Hogar: the app's calm pending list. The panel's tilted phone stands beside the copy over its stones,
// the callout is the panel's and the facts are quiet lines of text; every section is a row of the list with its
// empty checkbox, the rules are callouts like the hero's and the evolution is the app's history of done tasks.
function tareasLayout(document, page, language) {
  const problem = sectionOf(page, 'problem');
  const rules = sectionOf(page, 'safety');
  const how = sectionOf(page, 'advisor');
  const screens = sectionOf(page, 'app');
  const history = sectionOf(page, 'speed');
  const tested = sectionOf(page, 'tested');
  const stack = sectionOf(page, 'stack');
  // Each section is a row of the app's pending list: an empty checkbox, decoration, then the section.
  const task = (section, ...body) => part(document, section, `th-task th-${section.id}`,
    h(document, 'span', { class: 'th-box', 'aria-hidden': 'true' }),
    h(document, 'div', { class: 'th-row' }, heading(document, page, section, language), ...body));
  return [
    h(document, 'section', { class: 'th-hero', 'aria-labelledby': `${page.id}-title` },
      h(document, 'figure', { class: 'th-phone' }, phone(document, page.capture, language, { loading: 'eager' })),
      h(document, 'div', { class: 'th-copy' },
        label(document, page, language, 'kicker'),
        h(document, 'h1', { id: `${page.id}-title` }, page.title[language]),
        h(document, 'p', { class: 'pitch' }, page.pitch[language]),
        h(document, 'blockquote', { class: 'th-callout' }, page.callout[language]),
        // The facts as the app writes an overdue task: plain data on one quiet line, no boxes of figures.
        h(document, 'ul', { class: 'th-facts' }, page.figures.map((figure) => h(document, 'li', {},
          h(document, 'b', {}, figure.value[language]), ' ', figure.label[language]))),
        actions(document, page.actions, language))),
    h(document, 'div', { class: 'th-list' },
      task(problem, h(document, 'p', {}, problem.body[language])),
      task(rules, h(document, 'p', {}, rules.lead[language]),
        h(document, 'ol', { class: 'th-rules' }, rules.cuts.map((cut) => h(document, 'li', {}, titled(document, cut, language))))),
      task(how, h(document, 'div', { class: 'th-how' },
        stages(document, how.steps, language),
        h(document, 'figure', { class: 'th-side' }, phone(document, how.capture, language)))),
      task(screens, h(document, 'ul', { class: 'th-screens' }, screens.screens.map((screen) =>
        h(document, 'li', {}, h(document, 'figure', {}, phone(document, screen, language)), h(document, 'div', {}, titled(document, screen, language)))))),
      // How it evolves, as the app's history: each change a done row under its day, which has no year, so it is text and not a <time>.
      task(history, h(document, 'ol', { class: 'th-history' }, history.rows.map((row) =>
        h(document, 'li', {}, h(document, 'span', { class: 'th-day' }, row.tag[language]), h(document, 'p', {}, row.text[language]))))),
      // What the scenarios cover, by name only: counts per area would go stale with every release.
      task(tested, h(document, 'p', {}, tested.lead[language]),
        h(document, 'ul', { class: 'th-areas' }, tested.uses.map((area) => h(document, 'li', {}, area.name[language]))),
        link(document, tested.more, language, { class: 'more' })),
      task(stack, ...BODIES.stack(document, stack, language, null).slice(1))),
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
  'tareas-hogar': { name: 'list-page', render: tareasLayout }
};
