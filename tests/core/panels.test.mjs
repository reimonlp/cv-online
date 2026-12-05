import test from 'node:test';
import assert from 'node:assert/strict';
import { PANELS, panelStrings } from '../../src/core/panels.mjs';
import { hasForbiddenText } from '../../src/core/rules.mjs';

test('the one-pager has the approved panels in order', () => {
  assert.deepEqual(PANELS.map((panel) => panel.id), [
    'hero', 'turnero', 'neurohogar', 'bdd-pipeline', 'proyectos', 'ventiladores', 'reibot',
    'curso-inicial', 'leadership', 'fau', 'friends', 'conocimientos', 'formacion', 'contacto'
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
