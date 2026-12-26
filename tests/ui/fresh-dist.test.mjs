import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { sourceVersion, staleFiles } from '../../scripts/fresh-dist.mjs';
import { PAGES } from '../../src/core/pages.mjs';
import { CV_FILES } from '../../src/core/rules.mjs';

test('a site just built from the sources is fresh; changed, missing and left over files, and pages of another version, make it stale', () => {
  // Its own copy of the sources: the other tests rebuild dist/ at the same time.
  const work = mkdtempSync(join(tmpdir(), 'cv-fresh-'));
  try {
    for (const entry of ['index.html', '404.html', 'src', 'assets', ...PAGES.map((page) => page.id), ...CV_FILES]) cpSync(entry, join(work, entry), { recursive: true });
    // The build prerenders with jsdom, so the copy needs the installed packages.
    symlinkSync(resolve('node_modules'), join(work, 'node_modules'), 'dir');
    execFileSync('node', ['src/ui/build.mjs'], { cwd: work, stdio: 'ignore' });
    const site = join(work, 'dist');
    assert.deepEqual(staleFiles(work, site), []);
    assert.match(readFileSync(join(site, 'es/index.html'), 'utf8'), new RegExp(`\\?v=${sourceVersion(work)}`), 'the build stamps the version of its sources');

    appendFileSync(join(site, 'src/ui/styles.css'), '/* old */');
    const germinator = join(site, 'en/germinator/index.html');
    writeFileSync(germinator, readFileSync(germinator, 'utf8').replaceAll(sourceVersion(work), '0000000000'));
    rmSync(join(site, 'src/project.mjs'));
    writeFileSync(join(site, 'src/ui/removed.mjs'), '');
    appendFileSync(join(site, 'cv.css'), '/* old */');
    rmSync(join(site, 'cv-en.pdf'));
    assert.deepEqual(staleFiles(work, site).sort(), ['cv-en.pdf', 'cv.css', 'en/germinator/index.html', 'src/project.mjs', 'src/ui/removed.mjs', 'src/ui/styles.css']);

    // A changed source changes the version, so every prerendered page is from other sources.
    appendFileSync(join(work, 'src/ui/project.css'), '/* new */');
    const pages = ['es', 'en'].flatMap((language) => [`${language}/index.html`, ...PAGES.map((page) => `${language}/${page.id}/index.html`)]);
    assert.deepEqual(staleFiles(work, site).filter((file) => file.endsWith('index.html')).sort(), pages.sort());
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
