// What the project pages (R48) share: the pieces their data is built from and how their texts are read.
import { PROFILE, t } from './panels.mjs';

export const PORTFOLIO = '../';

export const panelAddress = (id) => `${PORTFOLIO}#${id}`;

// What every page takes from its project's panel: the way back to it, its label's parts and its title.
export const fromPanel = (project) => ({
  back: { href: panelAddress(project.id), label: t('← Volver al portfolio', '← Back to the portfolio') },
  chapter: project.chapter,
  eyebrow: project.eyebrow,
  title: project.title
});

// The call to action that closes every page: the mail and the way back.
const CONTACT_ID = 'contacto';

export const contactCall = (project, title, text) => ({
  id: CONTACT_ID,
  title,
  text,
  actions: [
    { href: `mailto:${PROFILE.email}`, label: t(PROFILE.email) },
    { href: panelAddress(project.id), label: t('Volver al portfolio', 'Back to the portfolio') }
  ]
});

// The header's button that jumps to the call to action.
export const talkButton = () => ({ href: `#${CONTACT_ID}`, label: t('Hablemos', "Let's talk") });

// The link to bdd-pipeline's page from what a page tells of how it was made or tested.
export const pipelinePageLink = () => ({ href: `${PORTFOLIO}bdd-pipeline/`, label: t('Ver cómo funciona bdd-pipeline →', 'See how bdd-pipeline works →') });

// The capture of the shot whose file is `name`: its image and description.
export const captureFrom = (shots) => (name) => {
  const { src, alt } = shots.find((item) => item.src.endsWith(`/${name}.webp`));
  return { src, alt };
};

// R48 (S21): a whole number as text, its thousands grouped with a point in Spanish and a comma in English.
export function groupedNumber(number) {
  const en = number.toLocaleString('en-US');
  return t(en.replaceAll(',', '.'), en);
}

// R48 (S22): a text cut into parts in order; what stands between backticks is code (role ids), the rest is prose.
export function codeParts(text) {
  return text.split('`').map((part, index) => ({ text: part, code: index % 2 === 1 })).filter((part) => part.text);
}

// A capture drawn in a desktop window, captioned by its address unless another caption is given.
export const windowCapture = (shot, caption = shot.caption) => ({ src: shot.src, alt: shot.alt, caption, frame: 'window' });

// R48 (S4): the name line of a section, { es, en }, without the number its data carries ("02 · Cómo se usa" reads "Cómo se usa").
export function sectionName(section) {
  const unnumbered = (text) => text.replace(/^\d+\s*·\s*/, '');
  return { es: unnumbered(section.name.es), en: unnumbered(section.name.en) };
}

// R51 (S19, S20): the monitor's call that opens a section, { word: { es, en }, number: 'T01' … }, the number being the section's
// place; undefined on a page without calls or for anything that is not one of its sections.
export function sectionCall(page, section) {
  if (!page?.call) return undefined;
  const place = page.sections.indexOf(section);
  if (place < 0) return undefined;
  return { word: page.call, number: `T${String(place + 1).padStart(2, '0')}` };
}

// R50 (S8, S9): what Tareas Hogar's open row says at a step: the step in view and why it is alone. Here, and not with the
// rules of the row, because the layout that writes the arriving row is loaded by every project page.
export const openRow = (chore, step, language) => ({
  step: `${(step ? chore.laterLead : chore.stepLead)[language]} ${chore.steps[step][language]}`,
  reason: chore.reasons.steps[step][language]
});

// R51 (Turnero readers): the accessible name of a queue's button at Turnero's desk, { es, en }: the letter and the short name, as
// the button shows them, and the full one after them where it differs. Here, and not with the rules of the queue, because the
// layout that writes it does not load them.
export function deskQueueName(queues, letter) {
  const { name, short } = queues[letter];
  const said = (language) => (short ? `${letter} ${short[language]}, ${name[language]}` : `${letter} ${name[language]}`);
  return { es: said('es'), en: said('en') };
}
