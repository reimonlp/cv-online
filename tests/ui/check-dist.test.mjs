import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { distProblems } from '../../scripts/check-dist.mjs';

const site = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'cv-dist-'));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(join(root, file, '..'), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  return root;
};

test('a site whose text is rendered and whose relative links reach files has no problems', () => {
  const root = site({
    'index.html': '<link href="src/a.css"><a href="germinator/">G</a><a href="https://x.dev">x</a><a href="#top">t</a><a href="mailto:a@b.c">m</a><script>let v = undefined;</script><p>Ready</p>',
    'src/a.css': '.a { background: url("../assets/leaf.svg"); } .b { background: url(data:image/png;base64,AA); }',
    'assets/leaf.svg': '<svg/>',
    'germinator/index.html': '<img src="../assets/leaf.svg?v=1" srcset="../assets/leaf.svg 1x, /assets/leaf.svg 2x"><a href="/">home</a>'
  });
  try {
    assert.deepEqual(distProblems(root), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('stringified values in the page text and links to missing files are reported with their file', () => {
  const root = site({
    'index.html': '<h2>[object HTMLParagraphElement]</h2><p>Total: NaN</p><a href="undefined">x</a>',
    'germinator/index.html': '<div style="background: url(../../assets/leaf.svg)"></div><img src="../assets/gone.png">',
    'src/a.css': '.a { background: url(\'../assets/missing.svg\'); }'
  });
  try {
    assert.deepEqual(distProblems(root).sort(), [
      'germinator/index.html: ../../assets/leaf.svg does not exist',
      'germinator/index.html: ../assets/gone.png does not exist',
      'index.html: shows "NaN"',
      'index.html: shows "[object HTMLParagraphElement]"',
      'index.html: undefined does not exist',
      'src/a.css: ../assets/missing.svg does not exist'
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
