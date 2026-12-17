// The language choice that the portfolio and the project pages share (R2).
import { STORAGE_KEYS } from '../core/rules.mjs';

export const storedLanguage = () => {
  try { return localStorage.getItem(STORAGE_KEYS.language); } catch { return null; }
};
export const storeLanguage = (language) => {
  try { localStorage.setItem(STORAGE_KEYS.language, language); } catch { /* private mode: the choice lasts for this visit */ }
};
