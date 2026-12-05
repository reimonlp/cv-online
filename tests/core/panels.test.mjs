import test from 'node:test';
import assert from 'node:assert/strict';
import { PANELS, PROFILE, externalLinks, panel, panelStrings, technologies } from '../../src/core/panels.mjs';
import { hasForbiddenText } from '../../src/core/rules.mjs';

test('the one-pager has the approved panels in order', () => {
  assert.deepEqual(PANELS.map((panel) => panel.id), [
    'hero', 'turnero', 'neurohogar', 'bdd-pipeline', 'proyectos', 'ventiladores', 'reibot', 'cinema',
    'curso-inicial', 'leadership', 'fau', 'friends', 'pizzas', 'conocimientos', 'formacion', 'contacto'
  ]);
});

test('every string is translated and none states a forbidden or dropped fact', () => {
  for (const { es, en } of panelStrings()) {
    assert.ok(es && en, `missing translation: ${es || en}`);
    for (const text of [es, en]) {
      assert.equal(hasForbiddenText(text), false, text);
      assert.doesNotMatch(text, /\bPHP\b|Clojure|27[- ](celdas|cell)|Mate Tinta|SI208/i);
    }
  }
});

test('technologies lists every stack, language and skill item once', () => {
  const names = technologies();
  assert.equal(new Set(names).size, names.length);
  for (const name of ['React', 'ESP32-C3', 'KiCad', 'Node.js', 'Flask', 'Python', 'HTML / CSS', 'Playwright']) {
    assert.ok(names.includes(name), name);
  }
});

test('external links are the GitHub profile, the public repositories and the course pages', () => {
  assert.deepEqual(externalLinks(), [
    panel('neurohogar').link,
    panel('ventiladores').link,
    panel('curso-inicial').link,
    ...panel('formacion').courses.map((course) => course.link).filter(Boolean),
    PROFILE.github
  ]);
  for (const url of externalLinks()) assert.match(url, /^https:\/\//);
});

test('the profile holds name, email and GitHub, with no phone', () => {
  assert.deepEqual(Object.keys(PROFILE), ['name', 'email', 'github']);
  assert.equal(PROFILE.github, 'https://github.com/reimonlp');
  assert.match(panel('contacto').lead.es, /^Unos 25 años en el mundo de las PC\. Integro hardware, software e IA, del cliente a la solución\.$/);
});
