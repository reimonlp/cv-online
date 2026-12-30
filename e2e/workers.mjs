// Shares the flows of a browser suite out among several processes, each with a browser of its own: most of a flow is
// waiting for real animations, so three at once take about a third of the time. The suite's script starts itself again
// as each worker, and the parent hands out the flows one at a time, so a slow one holds no other back.
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';

const WORKER = '--worker';
export const isWorker = () => process.argv.includes(WORKER);

// QA_BROWSERS sets how many run at once. Six on a machine with 4 cores and 16 GB left it almost without memory.
const browsers = () => Number(process.env.QA_BROWSERS) || Math.max(1, Math.min(3, availableParallelism() - 1));

// `--shard=2/8` runs the second of eight parts: CI runs each on a machine of its own.
function shardOf(args) {
  const given = args.find((arg) => arg.startsWith('--shard'));
  if (given === undefined) return { shard: 1, shards: 1 };
  const [, shard, shards] = (/^--shard=(\d+)\/(\d+)$/.exec(given) ?? []).map(Number);
  return shard >= 1 && shard <= shards ? { shard, shards } : null;
}

// About how long a flow takes when it does not say, in seconds.
const SHORT = 12;

// The flows of one shard, the longest first so that none is left running alone at the end. Each goes to the shard with
// the least to do, so the shards end at about the same time; those that read a PDF go all to the first, the only one
// where CI installs the tools for it.
function dealt(flows, { shard, shards }) {
  const loads = Array(shards).fill(0);
  return flows.toSorted((a, b) => b.seconds - a.seconds).filter(({ seconds, pdf }) => {
    const at = pdf ? 0 : loads.indexOf(Math.min(...loads));
    loads[at] += seconds;
    return at === shard - 1;
  });
}

/**
 * In the parent: runs the flows of `script`, only those with the numbers in `args` and those of its `--shard` if they
 * are given, and prints how many ran. Returns the exit code.
 */
export async function shareFlows(script, args) {
  const part = shardOf(args);
  if (!part) {
    console.error('--shard takes a part and how many there are: --shard=2/8');
    return 1;
  }
  const numbers = args.filter((arg) => !arg.startsWith('--'));
  const ran = [];
  let failed = false;
  let queue = null;
  const fail = (name, why) => { failed = true; console.error(`FAIL ${name}\n${why}\n`); };
  const wanted = ({ name }) => !numbers.length || numbers.some((number) => name.startsWith(`Flow ${number} `));
  const known = Promise.withResolvers();

  const work = () => new Promise((ended) => {
    const worker = fork(script, [WORKER]);
    let current;
    worker.on('message', ({ flows, ok }) => {
      if (flows) {
        queue ??= dealt(flows.filter(wanted), part);
        known.resolve();
      } else {
        ran.push(current.name);
        if (!ok) failed = true;
      }
      current = queue.shift();
      worker.send({ run: current?.index ?? null });
    });
    worker.on('exit', (code, signal) => {
      if (current) fail(current.name, `its process ended in the middle (${signal ?? code})`);
      else if (code !== 0) failed = true;
      known.resolve();
      ended();
    });
  });

  // The first worker says which flows there are, and as many more join it as there is work for.
  const first = work();
  await known.promise;
  const others = Math.min(browsers() - 1, queue?.length ?? 0);
  await Promise.all([first, ...Array.from({ length: others }, work)]);

  for (const { name } of queue ?? []) fail(name, 'no browser was left to run it');
  if (!ran.length) failed = true;
  const count = new Set(ran.map((name) => /^Flow \d+/.exec(name)?.[0])).size;
  console.log(`QA: ${count} flujos corridos en el navegador${failed ? ', con fallas' : ''}`);
  return failed ? 1 : 0;
}

/** In a worker: runs the flows the parent hands out until there are none left. Returns whether all of them passed. */
export async function workFlows(flows) {
  // Without its parent, a worker would leave its browser running.
  process.once('disconnect', () => process.exit(1));
  const next = (message) => new Promise((done) => { process.once('message', ({ run }) => done(run)); process.send(message); });
  let passed = true;
  let index = await next({ flows: flows.map(({ name, seconds = SHORT, pdf = false }, at) => ({ index: at, name, seconds, pdf })) });
  while (index !== null) {
    const { name, check } = flows[index];
    let ok = true;
    try {
      await check();
      console.log(`OK ${name}`);
    } catch (error) {
      ok = passed = false;
      console.error(`FAIL ${name}\n${error.message}\n`);
    }
    index = await next({ ok });
  }
  return passed;
}
