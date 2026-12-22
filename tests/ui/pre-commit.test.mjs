import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

/** A repo with the real hook and an `npm` that logs what it is asked and fails the script named in `red`. */
function repo(branch, run) {
  const work = mkdtempSync(join(tmpdir(), 'cv-hook-'));
  const bin = join(work, 'bin');
  const calls = join(work, 'calls');
  const root = join(work, 'repo');
  mkdirSync(bin);
  mkdirSync(root);
  writeFileSync(join(bin, 'npm'), `#!/bin/sh\necho "$* GIT_INDEX_FILE=$GIT_INDEX_FILE" >> "${calls}"\nfor last; do :; done\n[ "$last" != "$(cat "${work}/red" 2>/dev/null)" ]\n`);
  chmodSync(join(bin, 'npm'), 0o755);
  // Nothing of the user's git config or of the hook that may be running this suite.
  const env = { PATH: `${bin}${delimiter}${dirname(process.execPath)}${delimiter}${process.env.PATH}`, HOME: work, GIT_CONFIG_NOSYSTEM: '1' };
  const git = (...args) => spawnSync('git', args, { cwd: root, env, encoding: 'utf8' });
  const commit = (file) => {
    rmSync(calls, { force: true });
    mkdirSync(join(root, dirname(file)), { recursive: true });
    writeFileSync(join(root, file), `${Math.random()}\n`);
    git('add', '-A');
    const { status } = git('commit', '-q', '-m', 'change');
    return { status, scripts: existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n').map((line) => line.replace(/^run -s (\S+) .*/, '$1')) : [] };
  };
  try {
    git('init', '-q', '-b', 'master');
    git('config', 'user.name', 'test');
    git('config', 'user.email', 'test@example.invalid');
    git('commit', '-q', '--allow-empty', '-m', 'start');
    git('checkout', '-q', '-B', branch);
    cpSync('.githooks', join(root, '.githooks'), { recursive: true });
    git('config', 'core.hooksPath', '.githooks');
    run({ commit, calls, git, root, red: (script) => writeFileSync(join(work, 'red'), script) });
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

const FAST = ['check:arch', 'check:dist'];

test('on master every commit runs the unit tests, a docs one too: a fast-forward runs no hook', () => {
  repo('master', ({ commit, red }) => {
    assert.deepEqual(commit('docs/spec.md'), { status: 0, scripts: [...FAST, 'test:unit'] });
    red('test:unit');
    assert.equal(commit('docs/spec.md').status, 1);
  });
});

test('on a working branch they run when the commit touches src or tests', () => {
  repo('wt/pipeline', ({ commit, red }) => {
    assert.deepEqual(commit('src/core/rules.mjs'), { status: 0, scripts: [...FAST, 'test:unit'] });
    assert.deepEqual(commit('tests/core/rules.test.mjs'), { status: 0, scripts: [...FAST, 'test:unit'] });
    assert.deepEqual(commit('docs/spec.md'), { status: 0, scripts: FAST });
    red('test:unit');
    assert.equal(commit('src/core/rules.mjs').status, 1);
  });
});

test('a design sample is committed with its tests red, on its own branch', () => {
  repo('feat/turnero-flow', ({ commit, red }) => {
    red('test:unit');
    assert.deepEqual(commit('src/ui/project.mjs'), { status: 0, scripts: FAST });
  });
});

test('the module boundaries and the built site stop any commit first', () => {
  repo('feat/turnero-flow', ({ commit, red }) => {
    red('check:arch');
    assert.deepEqual(commit('src/ui/project.mjs'), { status: 1, scripts: ['check:arch'] });
    red('check:dist');
    assert.deepEqual(commit('src/ui/project.mjs'), { status: 1, scripts: FAST });
  });
});

test('the unit tests do not inherit the index of the commit in progress', () => {
  repo('master', ({ commit, calls }) => {
    commit('src/core/rules.mjs');
    assert.match(readFileSync(calls, 'utf8'), /^run -s test:unit GIT_INDEX_FILE=$/m);
  });
});

test('a merge that stopped on a conflict is committed as a clean one is, with no unit tests', () => {
  repo('wt/pipeline', ({ commit, calls, git, root, red }) => {
    commit('src/core/rules.mjs');
    git('checkout', '-q', '-b', 'feat/turnero-flow', 'HEAD~1');
    commit('src/core/rules.mjs');
    git('checkout', '-q', 'wt/pipeline');
    assert.notEqual(git('merge', '--no-edit', 'feat/turnero-flow').status, 0);
    writeFileSync(join(root, 'src/core/rules.mjs'), 'solved\n');
    git('add', '-A');
    red('test:unit');
    rmSync(calls, { force: true });
    assert.equal(git('commit', '-q', '--no-edit').status, 0);
    assert.doesNotMatch(readFileSync(calls, 'utf8'), /test:unit/);
  });
});
