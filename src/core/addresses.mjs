// Where each page of the site is served (R18): the address says the language, `es/` or `en/`, then the project, if any.
import { nextLanguage } from './rules.mjs';

export const pagePath = (language, id = '') => `${language}/${id ? `${id}/` : ''}`;

// The way to the site's root, where the files both languages share live, from the portfolio and from a project page.
export const ROOT = { portfolio: '../', page: '../../' };
export const rootFrom = (id = '') => (id ? ROOT.page : ROOT.portfolio);

// The same page in the other language, as a link of the page itself.
export const otherAddress = (language, id = '') => rootFrom(id) + pagePath(nextLanguage(language), id);
