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

// A PWM square wave whose duty cycle rises and falls, as the NE555 controller drives the fan.
export function pwmWaveSvg() {
  const duties = [18, 18, 30, 30, 48, 48, 66, 66, 84, 84];
  const path = [...duties, ...duties].reduce((d, width, index) => {
    const start = index * 100;
    return `${d}V10H${start + width}V60H${start + 100}`;
  }, 'M0 60');
  return `<svg class="wave" viewBox="0 0 2000 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${path}"/></svg>`;
}
