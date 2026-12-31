// Probes the cross-document view transitions between the index and a project page, headless.
// usage: node scripts/vt.mjs rate <page> [--latency 0] [--runs 20] [--seal]
//          How many transitions ran, going to the page and coming back. Headless Chromium skips some at
//          zero latency (a race in the browser, not the site): compare rates, never expect 100%.
//        node scripts/vt.mjs frames <page> [--size 1440x900] [--at 0.25,0.5,0.75] [--back] [--seal]
//          Freezes the transition at each fraction of its length, saves tmp/vt-<page>-<fraction>.png and names what travels.
//   Serves dist/ (run npm run build first). Every run leaves from the page's panel, as a visitor's click does; with
//   --seal (bdd-pipeline only) it leaves from the hero, by its quality seal, and comes back to it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { PAGES } from '../src/core/pages.mjs';
import { pagePath } from '../src/core/addresses.mjs';
import { BUILD, DEFAULT_LANGUAGE } from '../src/core/rules.mjs';
import { launch, serve } from './browser.mjs';
import { assertFreshDist } from './fresh-dist.mjs';

const { values, positionals: [mode, page] } = parseArgs({
  allowPositionals: true,
  options: {
    latency: { type: 'string', default: '0' }, runs: { type: 'string', default: '20' },
    size: { type: 'string', default: '1440x900' }, at: { type: 'string', default: '0.25,0.5,0.75' }, back: { type: 'boolean' }, seal: { type: 'boolean' }
  }
});
if (!['rate', 'frames'].includes(mode) || !page) throw new Error('usage: node scripts/vt.mjs rate|frames <page> (see the top of the file)');
if (values.seal && page !== 'bdd-pipeline') throw new Error('--seal leads to bdd-pipeline only');

// Records on every arrival whether a transition ran ('true'), was skipped, or never started ('false').
// In frames mode it pauses every animation at the stored fraction once the transition is ready.
const RECORD = `addEventListener('pagereveal', (event) => {
  const transition = event.viewTransition;
  sessionStorage.setItem('vt', String(Boolean(transition)));
  if (!transition) return;
  transition.ready.then(() => {
    const fraction = sessionStorage.getItem('vt-at');
    if (fraction === null) return;
    // Only the animations in time: one driven by the scroll refuses a time in ms.
    for (const animation of document.documentElement.getAnimations({ subtree: true }).filter((one) => one.timeline === document.timeline)) { animation.pause(); animation.currentTime = Number(fraction) * 600; }
    sessionStorage.setItem('vt', 'frozen');
  }, () => sessionStorage.setItem('vt', 'skipped'));
});`;

assertFreshDist();
const server = await serve(BUILD.outputDir);
const tab = await launch();
// The portfolio opened at the page's panel, where a visitor clicks it: `#centro-estudiantes` for centro-estudiantes.
const project = PAGES.find((item) => item.id === page);
if (!project) throw new Error(`no project page ${page}`);
const [home, there] = [`/${pagePath(DEFAULT_LANGUAGE)}`, `/${pagePath(DEFAULT_LANGUAGE, page)}`];
const index = `${server.origin}${home}${values.seal ? '' : `#${project.back.href.split('#')[1]}`}`;
const target = `${server.origin}${there}`;
// Waits for the arrival at `path` and returns what RECORD stored, after the transition had time to end.
const arrival = async (path, settle = 900) => {
  for (let i = 0; i < 100; i++) {
    await sleep(50);
    const state = await tab.evaluate(`location.pathname === ${JSON.stringify(path)} && document.readyState === 'complete' ? sessionStorage.getItem('vt') : null`).catch(() => null);
    if (state) { await sleep(settle); return tab.evaluate(`sessionStorage.getItem('vt')`); }
  }
  return 'timeout';
};

try {
  await tab.send('Network.enable');
  await tab.send('Network.emulateNetworkConditions', { offline: false, latency: mode === 'rate' ? Number(values.latency) : 20, downloadThroughput: -1, uploadThroughput: -1 });
  await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: RECORD });
  if (mode === 'rate') {
    let forward = 0, back = 0;
    for (let run = 0; run < Number(values.runs); run++) {
      await tab.open(index);
      await tab.evaluate(`sessionStorage.removeItem('vt'); location.href = ${JSON.stringify(target)}`);
      if ((await arrival(there)) === 'true') forward++;
      await tab.evaluate(`sessionStorage.removeItem('vt'); history.back()`);
      if ((await arrival(home)) === 'true') back++;
    }
    console.log(`${page} latency ${values.latency}ms: forward ${forward}/${values.runs}, back ${back}/${values.runs}`);
  } else {
    await tab.viewport(values.size);
    mkdirSync('tmp', { recursive: true });
    for (const fraction of values.at.split(',')) {
      let state;
      for (let attempt = 0; attempt < 6 && state !== 'frozen'; attempt++) {
        if (values.back) {
          await tab.open(index);
          await tab.evaluate(`location.href = ${JSON.stringify(target)}`);
          // The page at rest: what shows after the transition that brought it (Mate's peg and flyer) takes 400ms more.
          await arrival(there, 1300);
          await tab.evaluate(`sessionStorage.setItem('vt-at', '${fraction}'); sessionStorage.removeItem('vt'); history.back()`);
          state = await arrival(home, 0);
        } else {
          await tab.open(index);
          await tab.evaluate(`sessionStorage.setItem('vt-at', '${fraction}'); sessionStorage.removeItem('vt'); location.href = ${JSON.stringify(target)}`);
          state = await arrival(there, 0);
        }
      }
      await tab.evaluate(`sessionStorage.removeItem('vt-at')`).catch(() => {});
      if (state !== 'frozen') { console.log(`${fraction}: ${state} after 6 tries`); continue; }
      const file = `tmp/vt-${page}${values.seal ? '-seal' : ''}${values.back ? '-back' : ''}-${fraction}.png`;
      writeFileSync(file, await tab.screenshot());
      const travelling = await tab.evaluate(`[...new Set(document.documentElement.getAnimations({ subtree: true }).map((animation) => /^::view-transition-group\\((.+)\\)$/.exec(animation.effect.pseudoElement ?? '')?.[1]).filter((name) => name && name !== 'root'))].join(' ')`);
      console.log(`${fraction}: ${file} travelling: ${travelling || 'nothing'}`);
    }
  }
} finally {
  await tab.close();
  server.close();
}
