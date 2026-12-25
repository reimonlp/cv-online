// The language the reader picked with the toggle (R2). A cookie, because the redirect of an address that names no
// language is made by the CDN (docs/cloudflare.md), which reads nothing else the browser keeps.
import { STORAGE_KEYS } from '../core/rules.mjs';

const YEAR = 365 * 24 * 60 * 60;

export const languageCookie = (language) => `${STORAGE_KEYS.language}=${language}; path=/; max-age=${YEAR}; SameSite=Lax`;

export const storeLanguage = (language) => {
  try { document.cookie = languageCookie(language); } catch { /* cookies refused: the address keeps the choice */ }
};
