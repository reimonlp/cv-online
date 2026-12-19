import { describe, expect, test } from 'vitest';
import { panelStrings, externalLinks, panel } from '../../src/core/panels.mjs';
import { projectPage } from '../../src/core/pages.mjs';
import { caseFrames } from '../../src/core/pipeline.mjs';
import { FORBIDDEN_TEXT, PUBLIC_LINKS, hasForbiddenText, hasPhoneNumber, nextLanguage } from '../../src/core/rules.mjs';
import { FITTED, ZOOM, clampView, panBy, toggleZoom, zoomAt } from '../../src/core/zoom.mjs';

const rows = ['a', 'b', 'c'].map((id) => ({ id, kind: 'role', does: { es: id, en: id } }));
const play = (...steps) => steps.map(([row, state, say]) => ({ row, state, say }));

describe('caseFrames', () => {
  test('a narration that is present but empty is kept, not replaced by what the row does', () => {
    const frames = caseFrames(rows.slice(0, 1), play(['a', 'working', ''], ['a', 'pass', '']));
    expect(frames.map((frame) => frame.say)).toEqual(['', '']);
  });

  test('a row cannot start while any row above it, not only the first, is unpassed', () => {
    expect(() => caseFrames(rows, play(['a', 'working'], ['a', 'pass'], ['c', 'working']))).toThrow('c starts before b passed');
    expect(() => caseFrames(rows, play(['b', 'working']))).toThrow('b starts before a passed');
    expect(() => caseFrames(rows, play(['a', 'working'], ['a', 'pass'], ['b', 'working'], ['b', 'pass'], ['c', 'working'], ['c', 'pass'], ['a', 'working']))).toThrow('a already passed');
  });

  test('a row escalates only after exactly two failures', () => {
    const fail = ['a', 'fail'];
    expect(() => caseFrames(rows, play(['a', 'working'], ['a', 'escalate']))).toThrow('a escalates after 0 failure');
    expect(() => caseFrames(rows, play(['a', 'working'], fail, ['a', 'escalate']))).toThrow('a escalates after 1 failure');
    expect(() => caseFrames(rows, play(['a', 'working'], fail, fail, fail, ['a', 'escalate']))).toThrow('a escalates after 3 failure');
    const frames = caseFrames(rows.slice(0, 1), play(['a', 'working'], fail, fail, ['a', 'escalate'], ['a', 'pass']));
    expect(frames.map((frame) => frame.states.a)).toEqual(['working', 'fail', 'fail', 'escalate', 'pass']);
  });

  test('failures are counted per row', () => {
    expect(() => caseFrames(rows, play(['a', 'working'], ['a', 'fail'], ['a', 'pass']))).toThrow('a passes without work');
    const frames = caseFrames(rows.slice(0, 2), play(
      ['a', 'working'], ['a', 'fail'], ['a', 'working'], ['a', 'pass'],
      ['b', 'working'], ['b', 'fail'], ['b', 'fail'], ['b', 'escalate'], ['b', 'pass']
    ));
    expect(frames.at(-1).states).toEqual({ a: 'pass', b: 'pass' });
  });

  test('the case ends only when every row passed, and names the first open one', () => {
    expect(() => caseFrames(rows, play(['a', 'working'], ['a', 'pass'], ['b', 'working']))).toThrow('the case ends with b working');
    expect(() => caseFrames(rows, [])).toThrow('the case ends with a pending');
  });

  test('a passing state is only reached from work or escalation', () => {
    expect(() => caseFrames(rows, play(['a', 'pass']))).toThrow('a passes without work');
    expect(caseFrames(rows.slice(0, 1), play(['a', 'working'], ['a', 'pass']))).toHaveLength(2);
  });
});

describe('rules', () => {
  test('the language alternates', () => {
    expect([nextLanguage('es'), nextLanguage('en')]).toEqual(['en', 'es']);
  });

  test('a phone number or a forbidden term alone is forbidden', () => {
    expect(hasForbiddenText('llamame al +54 11 5555-1234')).toBe(true);
    expect(hasForbiddenText(`hola ${FORBIDDEN_TEXT[0]}`)).toBe(true);
    expect(hasForbiddenText('hola mundo')).toBe(false);
  });
});

describe('zoom', () => {
  const fitted = { width: 300, height: 500 };
  const screen = { width: 200, height: 400 };

  test('a centred view is a positive zero, however it was reached', () => {
    const view = clampView({ scale: 1, x: -5, y: -0 }, fitted, { width: 300, height: 500 });
    expect(Object.is(view.x, 0)).toBe(true);
    expect(Object.is(view.y, 0)).toBe(true);
    expect(Object.is(panBy(FITTED, -3, -3, { width: 100, height: 100 }, screen).x, 0)).toBe(true);
  });

  test('the room to move is half of what the screenshot overflows the screen, per side', () => {
    expect(clampView({ scale: 2, x: 999, y: 999 }, fitted, screen)).toEqual({ scale: 2, x: 200, y: 300 });
    expect(clampView({ scale: 2, x: -999, y: -999 }, fitted, screen)).toEqual({ scale: 2, x: -200, y: -300 });
    expect(clampView({ scale: 2, x: 50, y: -60 }, fitted, screen)).toEqual({ scale: 2, x: 50, y: -60 });
    expect(clampView({ scale: 3, x: 999, y: 999 }, fitted, screen)).toEqual({ scale: 3, x: 350, y: 550 });
    expect(clampView({ scale: 1, x: 999, y: 999 }, fitted, screen)).toEqual({ scale: 1, x: 50, y: 50 });
    expect(clampView({ scale: 9, x: 0, y: 0 }, fitted, screen).scale).toBe(ZOOM.max);
    expect(clampView({ scale: 0.2, x: 0, y: 0 }, fitted, screen).scale).toBe(ZOOM.min);
  });

  test('zooming from a moved view keeps the screenshot point under the cursor', () => {
    const big = { width: 1000, height: 1000 };
    const small = { width: 200, height: 200 };
    expect(zoomAt({ scale: 2, x: 30, y: -20 }, 1.5, { x: 100, y: -80 }, big, small)).toEqual({ scale: 3, x: -5, y: 10 });
    expect(zoomAt({ scale: 2, x: 30, y: -20 }, 0.5, { x: 100, y: -80 }, big, small)).toEqual({ scale: 1, x: 100 - 70 * 0.5, y: -80 + 60 * 0.5 });
  });

  test('panning adds the movement to the position', () => {
    const big = { width: 1000, height: 1000 };
    const small = { width: 200, height: 200 };
    expect(panBy({ scale: 2, x: 10, y: -20 }, 30, 15, big, small)).toEqual({ scale: 2, x: 40, y: -5 });
  });

  test('a double tap zooms to 2.5x from fitted, and a view below 1x also lands on 2.5x', () => {
    expect(toggleZoom(FITTED, { x: 0, y: 0 }, fitted, screen).scale).toBe(ZOOM.double);
    expect(toggleZoom({ scale: 0.5, x: 0, y: 0 }, { x: 0, y: 0 }, fitted, screen).scale).toBe(ZOOM.double);
    expect(toggleZoom({ scale: 1.01, x: 0, y: 0 }, { x: 0, y: 0 }, fitted, screen)).toEqual(FITTED);
  });
});

describe('hasPhoneNumber', () => {
  test('each shape of number matches through its own separators', () => {
    expect(hasPhoneNumber('+54 11 5555 1234')).toBe(true);
    expect(hasPhoneNumber('+54-9-3415551234')).toBe(true);
    expect(hasPhoneNumber('11-5555-1234')).toBe(true);
    expect(hasPhoneNumber('011 5555-1234')).toBe(true);
    expect(hasPhoneNumber('0341.555-1234')).toBe(true);
    expect(hasPhoneNumber('341 555 1234')).toBe(true);
    expect(hasPhoneNumber('-54 11 5555 1234')).toBe(false);
    expect(hasPhoneNumber('5555-1234')).toBe(false);
  });
});

describe('panelStrings', () => {
  test('reaches strings nested in arrays and objects, including a stat value and label', () => {
    const all = panelStrings().map((text) => text.es);
    const leadership = panel('leadership');
    expect(all).toContain(leadership.stats[0].label.es);
    expect(all).toContain(leadership.stats[0].value.es);
    expect(all).toContain(leadership.stats[leadership.stats.length - 1].label.es);
    expect(all).toContain(leadership.title.es);
    expect(all.length).toBeGreaterThan(200);
  });

  test('does not reach the open classes: they live on the Centro de Estudiantes page', () => {
    const all = panelStrings().map((text) => text.es);
    const lessons = projectPage('centro-estudiantes').sections.find((section) => section.id === 'lessons');
    expect(lessons.courses.length).toBeGreaterThan(0);
    for (const course of lessons.courses) expect(all).not.toContain(course.title.es);
  });
});

describe('externalLinks', () => {
  test('lists exactly the six public links in page order and none of the course playlists', () => {
    const links = externalLinks();
    expect(links).toEqual(PUBLIC_LINKS);
    expect(new Set(links).size).toBe(6);
    const lessons = projectPage('centro-estudiantes').sections.find((section) => section.id === 'lessons');
    for (const course of lessons.courses) expect(links).not.toContain(course.link);
  });
});

describe('FAU panel confidentiality', () => {
  const texts = (value) => (typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(texts) : []);

  test('the FAU panel names no server software and no machine count, in either language', () => {
    const all = texts(panel('fau')).join('\n');
    expect(all.length).toBeGreaterThan(0);
    expect(all).not.toMatch(/samba/i);
    expect(all).not.toMatch(/\d+\s*(PCs?|computadoras?|computers?|machines?|equipos|workstations?|puestos)\b/i);
  });
});
