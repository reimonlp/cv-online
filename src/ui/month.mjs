// The timetable of Curso Inicial's page: the visitor types a group, or passes to the other division, and what the page says
// of it is worked out again (core/timetable). Nothing is stored, and nothing leaves the browser.
import { groupName, otherDivision, parseGroup } from '../core/timetable.mjs';
import { COURSE_PARTS, onPageShow, swapText, wrongGroup } from './project.mjs';

// The longest name, "M20B": what the field takes, not counting the spaces around it.
const LONGEST = 4;

// The group in view, kept when the page is drawn again in the other language.
let group;

export function enableMonth(document, page, language) {
  const ask = document.querySelector('[data-role="ask"]');
  if (!ask) return;
  const find = (role) => ask.querySelector(`[data-role="${role}"]`);
  const field = ask.querySelector('input');
  group ??= page.first;

  // The days that change arrive one after the other, as the app walked the course.
  const markMoved = (before, after) => {
    const cells = [...after.querySelectorAll('td')];
    before.querySelectorAll('td').forEach((cell, index) => {
      if (cell.innerHTML === cells[index].innerHTML) return;
      cells[index].classList.add('moved');
      cells[index].style.setProperty('--turn', index);
    });
  };
  const draw = (moving) => {
    for (const [part, drawPart] of Object.entries(COURSE_PARTS)) {
      const before = document.querySelector(`[data-part="${part}"]`);
      const after = drawPart(document, page, group, language);
      if (moving && part === 'month') markMoved(before, after);
      before.replaceWith(after);
    }
    find('swap').textContent = swapText(page, group, language);
  };
  const isWrong = () => field.getAttribute('aria-invalid') === 'true';
  const say = (wrong) => {
    field.setAttribute('aria-invalid', String(Boolean(wrong)));
    find('hint').textContent = wrong || page.ask.hint[language];
  };
  // A live region is written only when it says something new.
  const announce = (text) => { if (find('announced').textContent !== text) find('announced').textContent = text; };
  // The month is announced when it changes, and when the visitor goes back to it from a name that does not exist.
  const choose = (next) => {
    const changes = groupName(next) !== groupName(group);
    if (!changes && !isWrong()) return;
    say('');
    if (changes) {
      group = next;
      draw(true);
    }
    announce(document.getElementById('mes-title').textContent);
  };
  // `maxlength` would count the spaces around a pasted name. As with it, what does not fit is what was just written.
  const cut = () => {
    if (field.value.trim().length <= LONGEST) return;
    const [written, rest] = [field.value.slice(0, field.selectionStart).trimStart(), field.value.slice(field.selectionStart).trimEnd()];
    const kept = written.slice(0, Math.max(0, LONGEST - rest.length));
    field.value = (kept + rest).slice(0, LONGEST);
    field.setSelectionRange(kept.length, kept.length);
  };
  // What was typed is judged when the visitor is done with it; a group that exists shows its month at once.
  // Returns whether the field ends up holding the group in view.
  const judge = () => {
    const typed = field.value.trim().toUpperCase();
    const next = typed ? parseGroup(typed) : group;
    if (next) {
      field.value = groupName(next);
      choose(next);
    } else {
      say(wrongGroup(page, typed, language));
      announce(find('hint').textContent);
    }
    return Boolean(next);
  };
  // On a phone the keyboard covers the month: Enter closes it and brings the title of the month under the top bar (R53). Not with
  // `scrollIntoView`, which would have Tab go on from the title and not from the field.
  const goToMonth = () => {
    const bar = document.querySelector('.topbar').getBoundingClientRect();
    field.blur();
    document.defaultView.scrollBy({ top: document.getElementById('mes-title').getBoundingClientRect().top - bar.bottom });
  };
  const besideField = () => matchMedia('(min-width: 960px)').matches;

  field.addEventListener('input', () => {
    cut();
    const next = parseGroup(field.value);
    if (next) choose(next);
  });
  field.addEventListener('focus', () => field.select());
  // Not `change`: a browser fires none after the page itself has written in the field, as `cut` does.
  field.addEventListener('blur', judge);
  ask.addEventListener('submit', (event) => {
    event.preventDefault();
    if (judge() && !besideField()) goToMonth();
  });
  find('swap').addEventListener('click', () => {
    const next = otherDivision(group);
    field.value = groupName(next);
    choose(next);
  });
  // Nothing of the group outlives the visit (R53): Back brings the whole page as it was left.
  onPageShow(document, ({ persisted }) => {
    if (!persisted) return;
    group = page.first;
    field.value = groupName(group);
    say('');
    draw(false);
    find('announced').textContent = '';
  });
  if (group !== page.first) {
    field.value = groupName(group);
    draw(false);
  }
  field.disabled = false;
  find('swap').disabled = false;
}
