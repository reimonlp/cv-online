import { PROFILE, SECTIONS } from '../core/content.mjs';
import { DEFAULT_LANGUAGE, LANGUAGES, t } from '../core/i18n.mjs';
import { CONTACT, LAYOUT, PUBLIC_LINKS, THEME } from '../core/rules.mjs';

function element(document, tag, attributes = {}, text) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

function translate(document, node, language, key) {
  node.setAttribute('data-i18n', key);
  node.textContent = t(language, key);
  return node;
}

function collapseControl(document, section, expanded) {
  const button = element(document, 'button', {
    type: 'button',
    'data-role': 'collapse',
    'data-target': section.id,
    'aria-expanded': String(expanded),
    'aria-controls': `content-${section.id}`,
    'data-mono': 'true'
  }, expanded ? '−' : '+');
  return button;
}

export function renderPortfolio(document, state) {
  const app = document.querySelector('#app') ?? document.body;
  app.replaceChildren();

  const language = LANGUAGES.includes(state.language) ? state.language : DEFAULT_LANGUAGE;
  state.language = language;
  const root = document.documentElement;
  root.dataset.language = language;
  root.dataset.theme = THEME.background;
  root.dataset.layout = LAYOUT.columns === 1 ? 'single' : 'multi';
  root.dataset.printing = String(Boolean(state.printing));

  const header = element(document, 'header', { class: 'site-header', 'data-section': 'header', 'data-role': 'header' });
  header.append(element(document, 'h1', { 'data-role': 'name' }, PROFILE.name));
  header.append(translate(document, element(document, 'p', { 'data-role': 'role' }), language, 'role'));
  header.append(translate(document, element(document, 'p', { 'data-role': 'city' }), language, 'city'));

  const contact = element(document, 'p', { 'data-role': 'contact' });
  contact.append(element(document, 'a', { href: `mailto:${CONTACT.email}`, 'data-role': 'contact-email' }, CONTACT.email));
  contact.append(document.createTextNode(' · '));
  contact.append(element(document, 'span', { 'data-role': 'contact-github', 'data-mono': 'true' }, 'github.com/reimonlp'));
  header.append(contact);

  const toggle = element(document, 'button', {
    type: 'button',
    'data-role': 'language-toggle',
    'aria-label': t(language, 'toggle.aria'),
    'data-mono': 'true'
  }, t(language, 'toggle'));
  toggle.addEventListener('click', () => toggleLanguage(document, state));
  toggle.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleLanguage(document, state);
    }
  });
  if (state.printing) toggle.setAttribute('hidden', '');
  header.append(toggle);
  app.append(header);

  const main = element(document, 'main', { 'data-role': 'main' });
  for (const section of SECTIONS.filter((item) => item.id !== 'header')) {
    const expanded = state.printing || !section.collapsible || state.expanded.has(section.id);
    const node = element(document, 'section', {
      'data-section': section.id,
      'data-collapsed': String(!expanded)
    });
    node.append(translate(document, element(document, 'h2'), language, `section.${section.id}`));

    if (section.collapsible) {
      const button = collapseControl(document, section, expanded);
      if (state.printing) button.setAttribute('hidden', '');
      const flip = () => {
        if (state.expanded.has(section.id)) state.expanded.delete(section.id);
        else state.expanded.add(section.id);
        renderPortfolio(document, state);
        const next = document.querySelector(`[data-role="collapse"][data-target="${section.id}"]`);
        next?.focus();
      };
      button.addEventListener('click', flip);
      button.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          flip();
        }
      });
      node.append(button);
    }

    const content = element(document, 'div', { 'data-role': 'content', id: `content-${section.id}` });
    for (const key of section.keys) {
      const paragraph = translate(document, element(document, 'p'), language, key);
      if (key.includes('bullet') || key === 'skills' || key === 'languages' || key.endsWith('.meta')) {
        paragraph.setAttribute('data-mono', 'true');
      }
      content.append(paragraph);
    }
    if (section.id === 'featuredProjects') {
      for (const url of PUBLIC_LINKS) {
        content.append(element(document, 'a', { href: url, 'data-role': 'public-link', 'data-mono': 'true' }, url.replace('https://', '')));
      }
    }
    node.append(content);
    main.append(node);
  }
  app.append(main);
  return app;
}

export function toggleLanguage(document, state) {
  state.language = state.language === 'es' ? 'en' : 'es';
  renderPortfolio(document, state);
  document.querySelector('[data-role="language-toggle"]')?.focus();
}
