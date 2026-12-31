// The timetable of Curso Inicial's page: the visitor types a group, or passes to the other division, and what the page says
// of it is worked out again (core/timetable). Nothing is stored, and nothing leaves the browser.
import { groupName, otherDivision, parseGroup } from '../core/timetable.mjs';
import { COURSE_PARTS, swapText, wrongGroup } from './project.mjs';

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
  const say = (wrong) => {
    field.setAttribute('aria-invalid', String(Boolean(wrong)));
    find('hint').textContent = wrong || page.ask.hint[language];
  };
  const choose = (next) => {
    say('');
    if (groupName(next) === groupName(group)) return;
    group = next;
    draw(true);
    find('announced').textContent = document.getElementById('mes-title').textContent;
  };
  // What was typed is judged when the visitor is done with it; a group that exists shows its month at once.
  const judge = () => {
    const typed = field.value.trim().toUpperCase();
    const next = parseGroup(typed);
    if (next) field.value = groupName(next);
    else if (!typed) field.value = groupName(group);
    if (next || !typed) return choose(next ?? group);
    say(wrongGroup(page, typed, language));
    find('announced').textContent = find('hint').textContent;
  };

  field.addEventListener('input', () => { const next = parseGroup(field.value); if (next) choose(next); });
  field.addEventListener('focus', () => field.select());
  field.addEventListener('change', judge);
  ask.addEventListener('submit', (event) => { event.preventDefault(); judge(); });
  find('swap').addEventListener('click', () => { const next = otherDivision(group); field.value = groupName(next); choose(next); });
  if (group !== page.first) {
    field.value = groupName(group);
    draw(false);
  }
  field.disabled = false;
  find('swap').disabled = false;
}
