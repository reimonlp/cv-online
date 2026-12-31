import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_GROUP, SLOTS, WEEKDAYS, WEEKS, codeOf, courseGrid, groupName, monthOf, otherDivision, parseGroup, sharedBy, turnsOf } from '../../src/core/timetable.mjs';

// R53 "Curso Inicial group names", "course", "hours", "week", "grid" and "bits": every value here is the spec's, or worked out by
// hand from its tables, never read from the code.
const NUMBERS = Array.from({ length: 20 }, (_, index) => index + 1);
const NAMES = ['M', 'T'].flatMap((shift) => NUMBERS.flatMap((number) => ['A', 'B'].map((division) => ({ shift, number, division }))));
const named = (name) => NAMES.find((group) => `${group.shift}${group.number}${group.division}` === name);
// The first and last numbers of each five that share a timetable.
const FIVES = [[1, 5], [6, 10], [11, 15], [16, 20]];
const fiveOf = ({ number }) => FIVES.findIndex(([first, last]) => number >= first && number <= last);

// The table of hours: the first and second times of each shift, for a practice class and for a lecture.
const HOURS = {
  M: { practice: ['8:30-10:30', '11:30-13:30'], lecture: ['8:00-10:00', '12:00-14:00'] },
  T: { practice: ['14:30-16:30', '17:30-19:30'], lecture: ['14:00-16:00', '18:30-20:30'] }
};
// The table of the week for each five numbers, Monday to Friday, the first time and then the second: "A" or "B" is the
// division in the classroom, "turns" the two taking turns and "lecture" Webex for everyone.
const WEEK = [
  ['MAT0 A, EPA A', 'COC lecture, MAT0 lecture', 'COC turns, EPA lecture', 'MAT0 B, EPA B', 'MAT0 lecture, EPA lecture'],
  ['EPA A, MAT0 A', 'COC lecture, MAT0 lecture', 'COC turns, EPA lecture', 'EPA B, MAT0 B', 'MAT0 lecture, EPA lecture'],
  ['EPA lecture, COC lecture', 'MAT0 A, EPA A', 'MAT0 lecture, COC turns', 'EPA lecture, MAT0 lecture', 'MAT0 B, EPA B'],
  ['EPA lecture, COC lecture', 'EPA A, MAT0 A', 'MAT0 lecture, COC turns', 'EPA lecture, MAT0 lecture', 'EPA B, MAT0 B']
];
// COC's practice: A in the classroom in weeks 1 and 3, B in weeks 2 and 4, and none in week 5.
const COC_TURNS = ['A', 'B', 'A', 'B', undefined];
// The dates of the five weeks, day/month; Monday 31 January is not part of the course.
const DATES = [
  [null, '1/2', '2/2', '3/2', '4/2'], ['7/2', '8/2', '9/2', '10/2', '11/2'], ['14/2', '15/2', '16/2', '17/2', '18/2'],
  ['21/2', '22/2', '23/2', '24/2', '25/2'], ['28/2', '1/3', '2/3', '3/3', '4/3']
];

// The classes of a day as the table gives them: subject, time of the day (0 or 1) and the division in the classroom, if any.
const classesOn = (group, week, weekday) => WEEK[fiveOf(group)][weekday].split(', ')
  .map((said, time) => { const [subject, how] = said.split(' '); return { subject, time, how }; })
  .filter(({ how }) => how !== 'turns' || COC_TURNS[week])
  .map(({ subject, time, how }) => ({ subject, time, lecture: how === 'lecture', inRoom: how === 'turns' ? COC_TURNS[week] : how === 'lecture' ? undefined : how }));
const expectedMonth = (group) => DATES.map((days, week) => days.map((date, weekday) => date && [date, ...classesOn(group, week, weekday)
  .map(({ subject, time, lecture, inRoom }) => `${subject}${lecture ? ' lecture' : ''} ${HOURS[group.shift][lecture ? 'lecture' : 'practice'][time]} ${inRoom === group.division ? 'classroom' : 'Webex'}`)]));
const lessonText = ({ subject, lecture, from, to, inRoom }) => `${subject}${lecture ? ' lecture' : ''} ${from}-${to} ${inRoom ? 'classroom' : 'Webex'}`;
const readMonth = (group) => monthOf(group).map((days) => days.map((day) => day && [`${day.day}/${day.month}`, ...day.lessons.map(lessonText)]));

test('R53 (S8): the 80 names from M1A to T20B exist, in capitals or not, with spaces around or not and with a leading zero or not', () => {
  assert.equal(NAMES.length, 80);
  for (const group of NAMES) {
    const { shift, number, division } = group;
    const name = `${shift}${number}${division}`;
    const padded = `${shift}${String(number).padStart(2, '0')}${division}`;
    for (const typed of [name, name.toLowerCase(), ` ${name} `, `\t${name.toLowerCase()}\n`, padded, ` ${padded.toLowerCase()}`]) assert.deepEqual(parseGroup(typed), group, JSON.stringify(typed));
    assert.equal(groupName(group), name);
  }
});

test('R53 (S8, S13): nothing else exists, whatever its edges, its spaces or its markup', () => {
  const nothing = ['M0A', 'T0B', 'M00A', 'M21A', 'T21B', 'M99A', 'M007A', 'M100A', 'M-1A', 'M1.5A', 'X1A', 'M7C', 'M7', 'M7AB', 'MM7A', '7A', 'MA', 'M', 'A7M',
    'M 7A', 'M7 A', 'M\n7A', 'M7A M8A', 'M7A\nM8A', '<b>', '<b>M7A</b>', '', ' ', '   ', undefined, null, 7, {}];
  for (const typed of nothing) assert.equal(parseGroup(typed), null, JSON.stringify(typed));
});

test('R53 (S8, S14): the page opens with M7A, and the other division keeps the shift and the number', () => {
  assert.equal(groupName(FIRST_GROUP), 'M7A');
  assert.deepEqual(parseGroup('M7A'), FIRST_GROUP);
  for (const group of NAMES) {
    const given = Object.freeze({ ...group });
    const { shift, number, division } = otherDivision(given);
    assert.deepEqual([shift, number, division], [group.shift, group.number, group.division === 'A' ? 'B' : 'A']);
    assert.deepEqual(otherDivision(otherDivision(given)), group);
  }
});

test('R53 (S8, S17): five consecutive numbers share a timetable, told by the first and the last name', () => {
  const examples = { M1A: 'M1A M5A', M5B: 'M1B M5B', M6A: 'M6A M10A', M7A: 'M6A M10A', T10B: 'T6B T10B', T11A: 'T11A T15A', M15B: 'M11B M15B', T16B: 'T16B T20B', T18B: 'T16B T20B', M20A: 'M16A M20A' };
  for (const [name, shared] of Object.entries(examples)) assert.equal(sharedBy(named(name)).join(' '), shared, name);
});

test('R53 (S8, S12): the 80 names give 16 timetables, five names each', () => {
  const timetables = Map.groupBy(NAMES, (group) => JSON.stringify(monthOf(group)));
  assert.equal(timetables.size, 16);
  for (const names of timetables.values()) {
    const [first, last] = [names[0], names.at(-1)].map(groupName);
    assert.equal(names.length, 5, first);
    for (const group of names) assert.deepEqual(sharedBy(group), [first, last], groupName(group));
  }
});

test('R53 (S9): the course runs from Tuesday 1 February to Friday 4 March 2022, five weeks of Monday to Friday, with no 31 January', () => {
  assert.deepEqual(WEEKDAYS, [0, 1, 2, 3, 4]);
  assert.deepEqual(WEEKS.map((days) => days.map((day) => day && `${day.day}/${day.month}`)), DATES);
  WEEKS.forEach((days, week) => days.forEach((day, weekday) => {
    if (!day) return;
    assert.deepEqual([day.week, day.weekday], [week, weekday]);
    assert.equal(new Date(Date.UTC(2022, day.month - 1, day.day)).getUTCDay(), weekday + 1, `${day.day}/${day.month}/2022 falls on its weekday`);
  }));
});

test('R53 (S10): each shift has two times, and a lecture keeps hours of its own', () => {
  assert.deepEqual(SLOTS.map(({ shift, practice, lecture }) => [shift, practice.join('-'), lecture.join('-')]),
    ['M', 'T'].flatMap((shift) => [0, 1].map((time) => [shift, HOURS[shift].practice[time], HOURS[shift].lecture[time]])));
});

test('R53 (S11): the first week of M7A', () => {
  assert.deepEqual(readMonth(named('M7A'))[0], [
    null,
    ['1/2', 'COC lecture 8:00-10:00 Webex', 'MAT0 lecture 12:00-14:00 Webex'],
    ['2/2', 'COC 8:30-10:30 classroom', 'EPA lecture 12:00-14:00 Webex'],
    ['3/2', 'EPA 8:30-10:30 Webex', 'MAT0 11:30-13:30 Webex'],
    ['4/2', 'MAT0 lecture 8:00-10:00 Webex', 'EPA lecture 12:00-14:00 Webex']
  ]);
});

test('R53 (S10, S11): the month of each of the 80 names, day by day and in order, is that of the tables', () => {
  for (const group of NAMES) assert.deepEqual(readMonth(group), expectedMonth(group), groupName(group));
});

test('R53 (S11): every name has 47 classes, its lectures all on Webex', () => {
  // By number and division: the lectures and the classes in the classroom. 1 to 10 lose a Monday of A's practice, 11 to 20 one of lectures.
  const counts = { '1A': [25, 10], '1B': [25, 12], '11A': [23, 12], '11B': [23, 12] };
  for (const group of NAMES) {
    const lessons = monthOf(group).flat().filter(Boolean).flatMap((day) => day.lessons);
    const lectures = lessons.filter(({ lecture }) => lecture);
    assert.equal(lessons.length, 47, groupName(group));
    assert.deepEqual([lectures.length, lessons.filter(({ inRoom }) => inRoom).length], counts[`${group.number > 10 ? 11 : 1}${group.division}`], groupName(group));
    assert.ok(lectures.every(({ inRoom }) => !inRoom), groupName(group));
  }
});

const readTurns = (group) => turnsOf(group).map((days) => days.map(({ day, month, inRoom, subjects }) => `${day}/${month} ${inRoom} ${subjects.join(' ')}`));

test('R53 (S18): the days M7A and T12A practise, week by week, with who is in the classroom and the subjects in their order', () => {
  assert.deepEqual(readTurns(named('M7A')), [
    ['2/2 A COC', '3/2 B EPA MAT0'],
    ['7/2 A EPA MAT0', '9/2 B COC', '10/2 B EPA MAT0'],
    ['14/2 A EPA MAT0', '16/2 A COC', '17/2 B EPA MAT0'],
    ['21/2 A EPA MAT0', '23/2 B COC', '24/2 B EPA MAT0'],
    ['28/2 A EPA MAT0', '3/3 B EPA MAT0']
  ]);
  assert.deepEqual(readTurns(named('T12A')), [
    ['1/2 A MAT0 EPA', '2/2 A COC', '4/2 B MAT0 EPA'],
    ['8/2 A MAT0 EPA', '9/2 B COC', '11/2 B MAT0 EPA'],
    ['15/2 A MAT0 EPA', '16/2 A COC', '18/2 B MAT0 EPA'],
    ['22/2 A MAT0 EPA', '23/2 B COC', '25/2 B MAT0 EPA'],
    ['1/3 A MAT0 EPA', '4/3 B MAT0 EPA']
  ]);
});

test('R53 (S18): the numbers 1 to 10 have 13 days of practice and 11 to 20 have 14, those of the table, the same for both divisions', () => {
  for (const group of NAMES) {
    const expected = DATES.map((days, week) => days.flatMap((date, weekday) => {
      const practice = date ? classesOn(group, week, weekday).filter(({ lecture }) => !lecture) : [];
      return practice.length ? [`${date} ${practice[0].inRoom} ${practice.map(({ subject }) => subject).join(' ')}`] : [];
    }));
    assert.deepEqual(readTurns(group), expected, groupName(group));
    assert.equal(readTurns(group).flat().length, group.number <= 10 ? 13 : 14, groupName(group));
    // The page names each day by its weekday too.
    for (const { day, month, weekday } of turnsOf(group).flat()) assert.equal(new Date(Date.UTC(2022, month - 1, day)).getUTCDay(), weekday + 1);
  }
});

// The table of the grid: the lines of the first and second times, which the two shifts share.
const GRID = [
  ['MAT0 1–5 (A), EPA 6–10 (A), EPA 11–20 lecture', 'COC 1–10 lecture, MAT0 11–15 (A), EPA 16–20 (A)', 'COC 1–10 (turns), MAT0 11–20 lecture', 'MAT0 1–5 (B), EPA 6–10 (B), EPA 11–20 lecture', 'MAT0 1–10 lecture, MAT0 11–15 (B), EPA 16–20 (B)'],
  ['EPA 1–5 (A), MAT0 6–10 (A), COC 11–20 lecture', 'MAT0 1–10 lecture, EPA 11–15 (A), MAT0 16–20 (A)', 'EPA 1–10 lecture, COC 11–20 (turns)', 'EPA 1–5 (B), MAT0 6–10 (B), MAT0 11–20 lecture', 'EPA 1–10 lecture, EPA 11–15 (B), MAT0 16–20 (B)']
];
const HOW = { A: '(A)', B: '(B)', weekly: '(turns)' };
const lineText = ({ subject, numbers, lecture, turn }) => `${subject} ${numbers.join('–')} ${lecture ? 'lecture' : HOW[turn]}`;
const readGrid = (group) => courseGrid(group).map(({ days }) => days.map((lines) => lines.map(lineText).join(', ')));

test('R53 (S19): the grid has a band for each time of each shift with its hours, and the same lines in the morning and in the afternoon, whatever the group', () => {
  for (const group of NAMES) {
    assert.deepEqual(readGrid(group), [...GRID, ...GRID], groupName(group));
    assert.deepEqual(courseGrid(group).map(({ shift, practice, lecture }) => [shift, practice, lecture]), SLOTS.map(({ shift, practice, lecture }) => [shift, practice, lecture]));
  }
});

test('R53 (S19): the lines of M7A', () => {
  const mine = courseGrid(named('M7A')).map(({ days }) => days.map((lines) => lines.filter((line) => line.mine).map(({ subject, numbers }) => `${subject} ${numbers.join('–')}`).join(', ')));
  assert.deepEqual(mine, [
    ['EPA 6–10', 'COC 1–10', 'COC 1–10', 'EPA 6–10', 'MAT0 1–10'],
    ['MAT0 6–10', 'MAT0 1–10', 'EPA 1–10', 'MAT0 6–10', 'EPA 1–10'],
    ['', '', '', '', ''],
    ['', '', '', '', '']
  ]);
});

test('R53 (S19): highlighted are the ten lines of the shift of a group whose numbers include its own, and no other', () => {
  for (const group of NAMES) {
    const lines = courseGrid(group).flatMap(({ shift, days }) => days.flat().map((line) => ({ ...line, shift })));
    for (const { shift, numbers: [first, last], mine } of lines) assert.equal(mine, shift === group.shift && group.number >= first && group.number <= last, `${groupName(group)}: ${shift} ${first}–${last}`);
    assert.equal(lines.filter(({ mine }) => mine).length, 10, groupName(group));
  }
});

test('R53 (S20): the four bits are the shift, the division and two for the five numbers', () => {
  assert.deepEqual(codeOf(named('M7A')), { bits: ['0', '0', '01'], code: '0001', numbers: [6, 10] });
  assert.deepEqual(codeOf(named('T18B')), { bits: ['1', '1', '11'], code: '1111', numbers: [16, 20] });
  const FIVE_BITS = ['00', '01', '10', '11'];
  for (const group of NAMES) {
    const bits = [group.shift === 'M' ? '0' : '1', group.division === 'A' ? '0' : '1', FIVE_BITS[fiveOf(group)]];
    assert.deepEqual(codeOf(group), { bits, code: bits.join(''), numbers: FIVES[fiveOf(group)] }, groupName(group));
  }
  assert.equal(new Set(NAMES.map((group) => codeOf(group).code)).size, 16, 'one code for each timetable');
});
