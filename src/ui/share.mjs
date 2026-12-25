// The head tags of a built page for whoever finds or shares its link: the canonical address, the same page in each
// language for search engines, and the card that chats and social networks draw. Their robots run no script, so the
// build writes the tags, in the language of the page.
import { pagePath } from '../core/addresses.mjs';
import { UI } from '../core/panels.mjs';
import { BUILD, DEFAULT_LANGUAGE, LANGUAGES } from '../core/rules.mjs';

const LOCALES = { es: 'es_AR', en: 'en_US' };

// `npm run og` captures each page's first screen into this file; the portfolio is the page with no id.
export function cardOf(id, language = DEFAULT_LANGUAGE) {
  if (language !== DEFAULT_LANGUAGE) return `assets/og/${language}/${id || 'portfolio'}.jpg`;
  return id ? `assets/og/${id}.jpg` : 'assets/og-image.jpg';
}

// `page` is a project page's data, or nothing for the portfolio.
export function addShareCard(document, language, page) {
  const id = page?.id ?? '';
  const origin = `https://${BUILD.cname}/`;
  const address = (name) => origin + pagePath(name, id);
  // A tag the source already has is written over, never doubled.
  const put = (tag, key, attributes) => {
    const node = document.head.querySelector(`${tag}[${key}="${attributes[key]}"]`) ?? document.head.appendChild(document.createElement(tag));
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  };
  const title = (page?.documentTitle ?? UI.title)[language];
  const description = (page?.description ?? UI.description)[language];
  document.title = title;
  put('meta', 'name', { name: 'description', content: description });
  put('link', 'rel', { rel: 'canonical', href: address(language) });
  for (const name of LANGUAGES) put('link', 'hreflang', { rel: 'alternate', hreflang: name, href: address(name) });
  put('link', 'hreflang', { rel: 'alternate', hreflang: 'x-default', href: address(DEFAULT_LANGUAGE) });
  const card = {
    type: 'website', url: address(language), site_name: BUILD.cname, title, description,
    image: origin + cardOf(id, language), 'image:width': '1200', 'image:height': '630', 'image:alt': (page?.title ?? UI.cardAlt)[language],
    locale: LOCALES[language], 'locale:alternate': LOCALES[LANGUAGES.find((name) => name !== language)]
  };
  for (const [name, content] of Object.entries(card)) put('meta', 'property', { property: `og:${name}`, content });
  put('meta', 'name', { name: 'twitter:card', content: 'summary_large_image' });
}
