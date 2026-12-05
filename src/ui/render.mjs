import {
  EXPERIENCE_ITEMS,
  FEATURED_PROJECTS,
  OTHER_PROJECTS,
  PROFILE,
  PROFILE_HIGHLIGHTS,
  QUICK_NAV_IDS,
  SECTIONS,
  SKILL_GROUPS
} from '../core/content.mjs';
import { DEFAULT_LANGUAGE, LANGUAGES, t } from '../core/i18n.mjs';
import { CONTACT, DEFAULT_THEME, DELIVERY, LAYOUT, THEMES } from '../core/rules.mjs';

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

function chipList(document, items) {
  const list = element(document, 'ul', { class: 'chips', 'data-role': 'tech-chips' });
  for (const item of items) {
    list.append(element(document, 'li', { class: 'chip', 'data-mono': 'true' }, item));
  }
  return list;
}

function renderScreenshots(document, language, container, shots, modifier) {
  if (!shots.length) return;
  const gallery = element(document, 'div', { class: `shot-gallery ${modifier}`, 'data-role': 'shot-gallery' });
  for (const shot of shots) {
    const figure = element(document, 'figure', {
      class: `shot-frame shot-${shot.device ?? 'desktop'}`,
      'data-role': 'shot-frame',
      'data-device': shot.device ?? 'desktop'
    });
    figure.append(element(document, 'img', {
      src: shot.src,
      alt: t(language, shot.captionKey),
      loading: 'lazy',
      decoding: 'async'
    }));
    figure.append(translate(document, element(document, 'figcaption'), language, shot.captionKey));
    gallery.append(figure);
  }
  container.append(gallery);
}

function renderBddWorkflow(document, language, container, workflow) {
  const diagram = element(document, 'div', {
    class: 'bdd-workflow',
    role: 'group',
    'data-role': 'bdd-workflow',
    'aria-labelledby': 'bdd-workflow-title'
  });
  diagram.append(translate(
    document,
    element(document, 'h4', { class: 'bdd-workflow-title', id: 'bdd-workflow-title' }),
    language,
    workflow.titleKey
  ));

  const steps = element(document, 'ol', { class: 'bdd-flow-steps' });
  workflow.steps.forEach((step, index) => {
    const item = element(document, 'li', { class: 'bdd-flow-step' });
    item.append(element(document, 'span', { class: 'bdd-flow-number', 'data-mono': 'true' },
      String(index + 1).padStart(2, '0')));
    item.append(translate(document, element(document, 'h5'), language, step.titleKey));
    item.append(translate(
      document,
      element(document, 'p', { class: 'bdd-flow-description' }),
      language,
      step.descriptionKey
    ));

    const why = element(document, 'p', { class: 'bdd-flow-why' });
    why.append(translate(document, element(document, 'strong'), language, workflow.whyLabelKey));
    why.append(element(document, 'br'));
    why.append(translate(document, element(document, 'span'), language, step.whyKey));
    item.append(why);
    steps.append(item);
  });
  diagram.append(steps);

  const decision = element(document, 'div', { class: 'bdd-flow-decision' });
  decision.append(translate(document, element(document, 'h5'), language, workflow.decisionKey));
  decision.append(translate(document, element(document, 'p'), language, workflow.decisionHintKey));
  diagram.append(decision);

  const routes = element(document, 'div', { class: 'bdd-flow-routes' });
  for (const [variant, titleKey, descriptionKey] of [
    ['yes', workflow.passTitleKey, workflow.passDescriptionKey],
    ['no', workflow.failTitleKey, workflow.failDescriptionKey]
  ]) {
    const route = element(document, 'article', { class: `bdd-flow-route bdd-flow-route-${variant}` });
    route.append(translate(document, element(document, 'h5'), language, titleKey));
    route.append(translate(document, element(document, 'p'), language, descriptionKey));
    routes.append(route);
  }
  diagram.append(routes);
  diagram.append(translate(
    document,
    element(document, 'p', { class: 'bdd-flow-mutation' }),
    language,
    workflow.mutationKey
  ));
  container.append(diagram);
}

function renderShowcase(document, language, container) {
  const shots = FEATURED_PROJECTS.flatMap((project) =>
    (project.screenshots ?? []).map((shot) => ({ ...shot, titleKey: project.titleKey }))
  );
  const carousel = element(document, 'div', {
    class: 'showcase-carousel',
    'data-role': 'showcase',
    'aria-label': t(language, 'showcase.aria')
  });
  const track = element(document, 'div', { class: 'showcase-track' });
  shots.forEach((shot, index) => {
    const slide = element(document, 'div', {
      class: 'showcase-slide',
      'data-role': 'showcase-slide',
      'data-device': shot.device,
      style: `--i:${index}`
    });
    slide.append(element(document, 'img', {
      class: 'showcase-backdrop', src: shot.src, alt: '', 'aria-hidden': 'true'
    }));
    const figure = element(document, 'figure', { class: 'showcase-figure' });
    figure.append(element(document, 'img', {
      class: 'showcase-image',
      src: shot.src,
      alt: t(language, shot.captionKey),
      loading: index === 0 ? 'eager' : 'lazy',
      decoding: 'async'
    }));
    const caption = element(document, 'figcaption', { class: 'showcase-caption' });
    caption.append(translate(document, element(document, 'span', { class: 'showcase-project' }), language, shot.titleKey));
    caption.append(translate(document, element(document, 'span', { class: 'showcase-detail' }), language, shot.captionKey));
    caption.append(element(document, 'span', { class: 'showcase-badge' },
      shot.device === 'mobile' ? t(language, 'showcase.mobile') : t(language, 'showcase.desktop')));
    figure.append(caption);
    slide.append(figure);
    track.append(slide);
  });
  carousel.append(track);

  const pips = element(document, 'div', { class: 'showcase-pips', 'aria-hidden': 'true' });
  for (let index = 0; index < shots.length; index += 1) {
    pips.append(element(document, 'span', { class: 'showcase-pip', style: `--i:${index}` }));
  }
  carousel.append(pips);
  container.append(carousel);
}

function renderProfileSection(document, language, content) {
  const summary = translate(document, element(document, 'p', { class: 'profile-summary' }), language, 'profile');
  content.append(summary);
  const highlights = element(document, 'ul', { class: 'highlights' });
  for (const item of PROFILE_HIGHLIGHTS) {
    if (item.url) {
      const li = element(document, 'li');
      const link = translate(document, element(document, 'a', {
        href: item.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        class: 'highlight-pill highlight-link',
        'data-role': 'public-link',
        'data-mono': 'true'
      }), language, item.key);
      li.append(link);
      highlights.append(li);
    } else {
      highlights.append(translate(document, element(document, 'li', { class: 'highlight-pill', 'data-mono': 'true' }), language, item.key));
    }
  }
  content.append(highlights);
}

function renderFeaturedProjects(document, language, content) {
  const stack = element(document, 'div', { class: 'card-stack' });
  for (const project of FEATURED_PROJECTS) {
    const card = element(document, 'article', { class: 'card project-card', 'data-project': project.id });
    const copy = project.photos?.length
      ? element(document, 'div', { class: 'project-copy' })
      : card;
    const head = element(document, 'div', { class: 'card-head' });
    head.append(translate(document, element(document, 'h3', { class: 'card-title' }), language, project.titleKey));
    head.append(translate(document, element(document, 'span', { class: 'date-badge', 'data-mono': 'true' }), language, project.dateKey));
    copy.append(head);

    copy.append(translate(document, element(document, 'p', { class: 'card-meta' }), language, project.metaKey));

    const bullets = element(document, 'ul', { class: 'card-bullets' });
    for (const bulletKey of project.bullets) {
      bullets.append(translate(document, element(document, 'li'), language, bulletKey));
    }
    copy.append(bullets);

    const footer = element(document, 'div', { class: 'card-footer' });
    footer.append(chipList(document, project.stack));
    if (project.url) {
      footer.append(element(document, 'a', {
        href: project.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        class: 'repo-link',
        'data-role': 'public-link',
        'data-mono': 'true'
      }, project.url.replace('https://', '')));
    }
    copy.append(footer);

    if (project.photos?.length) {
      card.append(copy);
      const media = element(document, 'div', {
        class: 'project-media',
        'data-role': 'project-media',
        'aria-hidden': 'true'
      });
      project.photos.forEach((src) => {
        media.append(element(document, 'img', {
          class: 'project-photo-main',
          src,
          alt: '',
          loading: 'lazy',
          decoding: 'async'
        }));
      });
      card.append(media);
    }
    stack.append(card);
  }
  content.append(stack);
}

function renderExperience(document, language, content) {
  const stack = element(document, 'div', { class: 'card-stack' });
  for (const item of EXPERIENCE_ITEMS) {
    const card = element(document, 'article', { class: 'card experience-card', 'data-experience': item.id });
    const copy = element(document, 'div', { class: 'experience-copy' });
    const head = element(document, 'div', { class: 'card-head' });
    head.append(translate(document, element(document, 'h3', { class: 'card-title' }), language, item.titleKey));
    head.append(translate(document, element(document, 'span', { class: 'date-badge', 'data-mono': 'true' }), language, item.dateKey));
    copy.append(head);

    copy.append(translate(document, element(document, 'p', { class: 'card-meta' }), language, item.subKey));

    const bullets = element(document, 'ul', { class: 'card-bullets' });
    for (const bulletKey of item.bullets) {
      bullets.append(translate(document, element(document, 'li'), language, bulletKey));
    }
    copy.append(bullets);

    if (item.stack.length > 0) {
      copy.append(chipList(document, item.stack));
    }
    card.append(copy);

    if (item.photos.length > 0) {
      const media = element(document, 'div', {
        class: 'experience-media',
        'data-role': 'experience-media',
        'aria-hidden': 'true'
      });
      item.photos.forEach((src, index) => {
        media.append(element(document, 'img', {
          class: `experience-photo ${index === 0 ? 'experience-photo-main' : 'experience-photo-detail'}`,
          src,
          alt: '',
          loading: 'lazy',
          decoding: 'async'
        }));
      });
      card.append(media);
    }
    stack.append(card);
  }
  content.append(stack);
}

function renderSkills(document, language, content) {
  const grid = element(document, 'div', { class: 'skills-grid', 'data-role': 'skills-grid' });
  for (const group of SKILL_GROUPS) {
    const card = element(document, 'article', { class: 'card skill-group', 'data-skill-group': group.id });
    card.append(translate(document, element(document, 'h3', { class: 'skill-group-title' }), language, group.labelKey));
    card.append(chipList(document, group.items));
    grid.append(card);
  }
  content.append(grid);
}

function renderOtherProjects(document, language, content) {
  const grid = element(document, 'div', { class: 'two-col-grid' });
  for (const project of OTHER_PROJECTS) {
    const card = element(document, 'article', {
      class: `card mini-card${project.workflow ? ' bdd-achievement-card' : ''}`,
      'data-project': project.id
    });
    const head = element(document, 'div', { class: 'card-head' });
    head.append(translate(document, element(document, 'h3', { class: 'card-title' }), language, project.titleKey));
    head.append(translate(document, element(document, 'span', { class: 'date-badge', 'data-mono': 'true' }), language, project.dateKey));
    card.append(head);

    if (project.subKey) {
      card.append(translate(document, element(document, 'p', { class: 'card-meta' }), language, project.subKey));
    }
    card.append(translate(document, element(document, 'p', { class: 'card-desc' }), language, project.descKey));
    renderScreenshots(document, language, card, project.screenshot ? [project.screenshot] : [], 'shots-mini');
    card.append(chipList(document, project.stack));
    if (project.workflow) renderBddWorkflow(document, language, card, project.workflow);

    if (project.url) {
      card.append(element(document, 'a', {
        href: project.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        class: 'repo-link',
        'data-role': 'public-link',
        'data-mono': 'true'
      }, project.url.replace('https://', '')));
    }
    grid.append(card);
  }
  content.append(grid);
}

function renderFactCard(document, language, content, prefix) {
  const card = element(document, 'article', { class: 'card compact-card' });
  const head = element(document, 'div', { class: 'card-head' });
  head.append(translate(document, element(document, 'h3', { class: 'card-title' }), language, `${prefix}.title`));
  head.append(translate(document, element(document, 'span', { class: 'date-badge', 'data-mono': 'true' }), language, `${prefix}.date`));
  card.append(head);
  card.append(translate(document, element(document, 'p', { class: 'card-desc' }), language, `${prefix}.desc`));
  content.append(card);
}

function renderSimpleList(document, language, content, keys) {
  const list = element(document, 'ul', { class: 'compact-list' });
  for (const key of keys) {
    list.append(translate(document, element(document, 'li'), language, key));
  }
  content.append(list);
}

export function renderPortfolio(document, state) {
  const app = document.querySelector('#app') ?? document.body;
  app.replaceChildren();

  const language = LANGUAGES.includes(state.language) ? state.language : DEFAULT_LANGUAGE;
  const theme = THEMES.includes(state.theme) ? state.theme : DEFAULT_THEME;
  state.language = language;
  state.theme = theme;

  const root = document.documentElement;
  root.lang = language;
  root.dataset.language = language;
  root.dataset.theme = theme;
  root.dataset.layout = LAYOUT.columns === 1 ? 'single' : 'multi';
  root.dataset.printing = String(Boolean(state.printing));

  const header = element(document, 'header', { class: 'site-header', 'data-section': 'header', 'data-role': 'header' });

  const topRow = element(document, 'div', { class: 'hero-top' });
  const identity = element(document, 'div', { class: 'hero-identity' });
  identity.append(element(document, 'h1', { 'data-role': 'name' }, PROFILE.name));
  identity.append(translate(document, element(document, 'p', { class: 'hero-role', 'data-role': 'role' }), language, 'role'));
  identity.append(translate(document, element(document, 'p', { class: 'hero-subtitle', 'data-role': 'subtitle' }), language, 'subtitle'));
  identity.append(translate(document, element(document, 'p', { class: 'hero-city', 'data-role': 'city' }), language, 'city'));
  topRow.append(identity);

  const actions = element(document, 'div', { class: 'hero-actions', 'data-role': 'controls' });
  const langToggle = element(document, 'button', {
    type: 'button',
    class: 'control-btn',
    'data-role': 'language-toggle',
    'aria-label': t(language, 'toggle.aria'),
    'data-mono': 'true'
  }, t(language, 'toggle'));
  langToggle.addEventListener('click', () => toggleLanguage(document, state));
  langToggle.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleLanguage(document, state);
    }
  });

  const themeKey = theme === 'dark' ? 'theme.toLight' : 'theme.toDark';
  const themeAriaKey = theme === 'dark' ? 'theme.aria.toLight' : 'theme.aria.toDark';
  const themeToggle = element(document, 'button', {
    type: 'button',
    class: 'control-btn',
    'data-role': 'theme-toggle',
    'aria-label': t(language, themeAriaKey),
    'data-mono': 'true'
  }, t(language, themeKey));
  themeToggle.addEventListener('click', () => toggleTheme(document, state));
  themeToggle.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleTheme(document, state);
    }
  });

  const cvDownload = element(document, 'a', {
    href: DELIVERY.cvPdf,
    download: DELIVERY.cvPdf,
    class: 'control-btn control-btn-accent',
    'data-role': 'cv-download',
    'aria-label': t(language, 'cvDownload.aria'),
    'data-mono': 'true'
  }, t(language, 'cvDownload.label'));

  for (const btn of [langToggle, themeToggle, cvDownload]) {
    if (state.printing) btn.setAttribute('hidden', '');
    actions.append(btn);
  }
  topRow.append(actions);
  header.append(topRow);

  const contact = element(document, 'div', { class: 'contact-bar', 'data-role': 'contact' });
  contact.append(element(document, 'a', {
    href: `mailto:${CONTACT.email}`,
    class: 'contact-link',
    'data-role': 'contact-email',
    'data-mono': 'true'
  }, CONTACT.email));
  contact.append(element(document, 'a', {
    href: CONTACT.github,
    target: '_blank',
    rel: 'noopener noreferrer',
    class: 'contact-link',
    'data-role': 'contact-github',
    'data-mono': 'true'
  }, 'github.com/reimonlp'));
  header.append(contact);

  const nav = element(document, 'nav', {
    class: 'quick-nav',
    'data-role': 'quick-nav',
    'aria-label': t(language, 'nav.aria')
  });
  for (const id of QUICK_NAV_IDS) {
    const link = translate(document, element(document, 'a', {
      href: `#section-${id}`,
      class: 'nav-pill',
      'data-nav-target': id
    }), language, `section.${id}`);
    nav.append(link);
  }
  if (state.printing) nav.setAttribute('hidden', '');
  header.append(nav);

  app.append(header);

  const main = element(document, 'main', { 'data-role': 'main' });
  for (const section of SECTIONS.filter((item) => item.id !== 'header')) {
    const node = element(document, 'section', {
      id: `section-${section.id}`,
      class: `cv-section section-${section.id}`,
      'data-section': section.id,
      'data-collapsed': 'false'
    });
    node.append(translate(document, element(document, 'h2', { class: 'section-heading' }), language, `section.${section.id}`));

    const content = element(document, 'div', { 'data-role': 'content', id: `content-${section.id}` });
    if (section.id === 'profile') renderProfileSection(document, language, content);
    else if (section.id === 'featuredProjects') {
      renderShowcase(document, language, content);
      renderFeaturedProjects(document, language, content);
    }
    else if (section.id === 'experience') renderExperience(document, language, content);
    else if (section.id === 'skills') renderSkills(document, language, content);
    else if (section.id === 'otherProjects') renderOtherProjects(document, language, content);
    else if (section.id === 'leadership') renderFactCard(document, language, content, 'leadership');
    else if (section.id === 'education') renderFactCard(document, language, content, 'education');
    else if (section.id === 'complementaryTraining') renderSimpleList(document, language, content, section.keys);
    else if (section.id === 'languages') renderSimpleList(document, language, content, section.keys);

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

export function toggleTheme(document, state) {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  renderPortfolio(document, state);
  document.querySelector('[data-role="theme-toggle"]')?.focus();
}
