// The visitor's answer on the workshop's page: what is typed in the panel's sheet shows, as it is typed, in the
// repository's file, on the site's sheet and on the clothesline that closes the page. Nothing leaves the browser.
import { publishAnswer } from '../core/page-disparate.mjs';

// One line of the repository's file, with its mark.
export const fileLine = (document, { mark, text }) => {
  const line = document.createElement('span');
  line.className = { '+': 'added', '-': 'removed' }[mark] ?? 'kept';
  line.textContent = mark.trim() ? `${mark} ${text}` : text;
  return line;
};

export function enableDraft(document, before) {
  const field = document.querySelector('[data-role="answer"]');
  if (!field) return;
  const file = document.querySelector('[data-role="answer-file"]');
  const shown = document.querySelectorAll('[data-role="answer-shown"]');
  const show = () => {
    const { answer, lines } = publishAnswer(before, field.value);
    file.replaceChildren(...lines.map((line) => fileLine(document, line)));
    for (const place of shown) place.textContent = answer;
  };
  const startOver = () => { field.value = before; show(); };
  let typed = false;
  field.addEventListener('input', () => { typed = true; show(); });
  // Nothing typed outlives the visit (R64): a reload may bring the field back filled, and Back the whole page as it was
  // left. What is typed while the page is still loading stays.
  startOver();
  document.defaultView.addEventListener('pageshow', ({ persisted }) => { if (persisted || !typed) startOver(); });
}
