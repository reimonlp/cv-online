// The head tags of a project page for whoever shares its link: the canonical address and the card that chats and
// social networks draw. Their robots run no script, so the build writes the tags, in the default language.
import { BUILD, DEFAULT_LANGUAGE } from '../core/rules.mjs';

// `npm run og` captures each page's first screen into this file.
export const cardOf = (id) => `assets/og/${id}.jpg`;

export function addShareCard(document, page) {
  const origin = `https://${BUILD.cname}/`;
  const add = (tag, attributes) => {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    document.head.append(node);
  };
  const [title, description] = [page.documentTitle, page.description].map((text) => text[DEFAULT_LANGUAGE]);
  add('link', { rel: 'canonical', href: `${origin}${page.id}/` });
  const card = {
    type: 'website', url: `${origin}${page.id}/`, site_name: BUILD.cname, title, description,
    image: `${origin}${cardOf(page.id)}`, 'image:width': '1200', 'image:height': '630', 'image:alt': page.title[DEFAULT_LANGUAGE],
    locale: 'es_AR', 'locale:alternate': 'en_US'
  };
  for (const [name, content] of Object.entries(card)) add('meta', { property: `og:${name}`, content });
  add('meta', { name: 'twitter:card', content: 'summary_large_image' });
}
