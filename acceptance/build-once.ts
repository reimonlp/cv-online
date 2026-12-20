// Builds dist/ once, before any test worker starts, when it is missing or not built from the current sources.
// Each worker's ensureBuilt() then finds it fresh: workers that rebuilt it themselves swapped dist/ under the
// steps of other workers that were reading it.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { staleFiles } from '../scripts/fresh-dist.mjs';
import { BUILD } from '../src/core/rules.mjs';

export default function setup() {
  if (!existsSync(`${BUILD.outputDir}/index.html`) || staleFiles().length) execFileSync('node', ['src/ui/build.mjs'], { stdio: 'ignore' });
}
