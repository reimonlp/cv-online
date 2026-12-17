import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { staleFiles } from '../../scripts/fresh-dist.mjs';
import { PAGES } from '../../src/core/pages.mjs';
import { DELIVERY } from '../../src/core/rules.mjs';

test('a site just built from the sources is fresh; changed, missing and left over files make it stale', () => {
  // Its own copy of the sources: the other tests rebuild dist/ at the same time.
  const work = mkdtempSync(join(tmpdir(), 'cv-fresh-'));
  try {
    for (const entry of ['index.html', 'src', 'assets', ...PAGES.map((page) => page.id), DELIVERY.cvPdf, DELIVERY.cvHtml]) cpSync(entry, join(work, entry), { recursive: true });
    execFileSync('node', ['src/ui/build.mjs'], { cwd: work, stdio: 'ignore' });
    const site = join(work, 'dist');
    assert.deepEqual(staleFiles(work, site), []);

    appendFileSync(join(site, 'src/ui/styles.css'), '/* old */');
    appendFileSync(join(site, 'germinator/index.html'), '<!-- old -->');
    rmSync(join(site, 'src/project.mjs'));
    writeFileSync(join(site, 'src/ui/removed.mjs'), '');
    assert.deepEqual(staleFiles(work, site).sort(), ['germinator/index.html', 'src/project.mjs', 'src/ui/removed.mjs', 'src/ui/styles.css']);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
