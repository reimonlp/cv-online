// Inline SVG artwork. Every piece is decorative and hidden from assistive technology.

export const ICONS = {
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>'
};

// A cooling fan seen from the front: two rims, seven curved blades and a hub.
export function fanSvg() {
  const blade = 'M200 200C230 150 295 70 220 40C155 65 170 140 200 200Z';
  const blades = Array.from({ length: 8 }, (_, index) => `<path d="${blade}" transform="rotate(${index * 51} 200 200)"/>`).join('');
  return `<svg class="fan" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="188"/><circle cx="200" cy="200" r="170"/>${blades}<circle class="hub" cx="200" cy="200" r="42"/></svg>`;
}

// A PWM square wave whose duty cycle rises and falls, as the controller drives the fan.
export function pwmWaveSvg() {
  const duties = [18, 18, 30, 30, 48, 48, 66, 66, 84, 84];
  const path = [...duties, ...duties].reduce((d, width, index) => {
    const start = index * 100;
    return `${d}V10H${start + width}V60H${start + 100}`;
  }, 'M0 60');
  return `<svg class="wave" viewBox="0 0 2000 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${path}"/></svg>`;
}

// A seeded random sequence (mulberry32), so the lightning is the same on every build.
function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// Lightning between two [along, across] points by midpoint displacement: every pass splits each
// segment and pushes its middle across the seam by up to `spread`, which halves on the next pass.
function lightning(next, from, to, spread, passes) {
  let points = [from, to];
  for (let pass = 0; pass < passes; pass += 1, spread /= 2) {
    points = points.flatMap((point, index) => {
      const after = points[index + 1];
      if (!after) return [point];
      return [point, [(point[0] + after[0]) / 2, (point[1] + after[1]) / 2 + (next() - 0.5) * spread]];
    });
  }
  return points;
}

// The diagonal that splits the NAS from the fan controller, drawn as a charged golden line: a wide
// haze and a crackling core from one corner of its box to the other, and three bolts of lightning,
// each with two forks, that strike across it at their own pace. The box stretches to the seam, so the bolts
// move only `across` it, where one unit is one pixel; `along` runs from 0 to 1.
export function seamSvg(name, { width, height, across }) {
  const next = seeded(across === 'x' ? 7 : 11);
  const place = ([along, offset]) => {
    const x = width * along + (across === 'x' ? offset : 0);
    const y = height * along + (across === 'y' ? offset : 0);
    return `${+x.toFixed(2)} ${+y.toFixed(2)}`;
  };
  const line = (points) => `M${points.map(place).join('L')}`;
  const bolts = Array.from({ length: 3 }, () => {
    const main = lightning(next, [0, 0], [1, 0], 50, 6);
    const forks = [0, 1].map(() => {
      const start = main[4 + Math.floor(next() * (main.length - 8))];
      const end = [Math.min(1, start[0] + 0.04 + next() * 0.1), start[1] + (next() < 0.5 ? -1 : 1) * (16 + next() * 24)];
      return `<path class="fork" d="${line(lightning(next, start, end, 14, 4))}"/>`;
    }).join('');
    const timing = `--flash: ${(1.2 + next() * 1.4).toFixed(2)}s; --wait: ${(-next() * 2).toFixed(2)}s`;
    return `<g class="arc" style="${timing}"><path d="${line(main)}"/>${forks}</g>`;
  }).join('');
  const core = line(lightning(next, [0, 0], [1, 0], 6, 6));
  return `<svg class="bolt ${name}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true"><path class="haze" d="M0 0L${width} ${height}"/><path class="beam" d="${core}"/>${bolts}</svg>`;
}

// archnas from the front: a white mid tower with every plastic cover on, three blank 5.25" bays,
// a 3.5" one, the power button with its LEDs and the plastic grille below.
export function towerSvg() {
  const bays = [0, 1, 2].map((index) => {
    const y = 38 + index * 40;
    return `<rect class="cover" x="32" y="${y}" width="136" height="34" rx="3"/><path class="groove" d="M44 ${y + 17}H156"/>`;
  }).join('');
  const slots = Array.from({ length: 11 }, (_, index) => `<rect class="slot" x="56" y="${300 + index * 9}" width="88" height="3" rx="1.5"/>`).join('');
  return `<svg class="tower" viewBox="0 0 200 440" aria-hidden="true">
<defs><linearGradient id="tower-shell" x1="0" x2="1"><stop offset="0" stop-color="#fbfbf9"/><stop offset="1" stop-color="#d6d7d2"/></linearGradient></defs>
<rect class="foot" x="22" y="424" width="34" height="10" rx="3"/><rect class="foot" x="144" y="424" width="34" height="10" rx="3"/>
<rect class="shell" x="10" y="8" width="180" height="420" rx="12"/>
<rect class="bezel" x="22" y="22" width="156" height="394" rx="7"/>
${bays}<rect class="cover" x="62" y="164" width="76" height="20" rx="3"/>
<circle class="button" cx="100" cy="226" r="15"/><path class="glyph" d="M100 218v7M94.5 221.5a8 8 0 1 0 11 0"/>
<circle class="led power" cx="84" cy="258" r="3"/><circle class="led disk" cx="116" cy="258" r="3"/>
${slots}</svg>`;
}
