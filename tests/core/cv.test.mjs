import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const cvHtml = readFileSync(new URL('../../cv.html', import.meta.url), 'utf8');

// The list item of cv.html whose label is «Masajista profesional».
function masseurLine() {
  const item = cvHtml.match(/<li><strong>Masajista profesional:<\/strong>(.*?)<\/li>/s);
  assert.ok(item, 'cv.html has a masseur line');
  return item[1];
}

test('R26: the masseur line names Aguas Grandes as where the credential was obtained', () => {
  assert.equal(masseurLine().trim(), 'credencial obtenida en Aguas Grandes en 2018 (terapéutico y relajante).');
});

test('R26: the masseur line links nowhere', () => {
  assert.doesNotMatch(masseurLine(), /<a\b/);
});
