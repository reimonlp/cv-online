// The timetable of the 2022 intake, worked out from its rules: one weekly grid for the whole course, two divisions that take
// turns in the classroom, and five weeks of classes. Pure rules: nothing is stored, a group is enough to know its month.

export const FIRST_GROUP = { shift: 'M', number: 7, division: 'A' };

// The groups run from M1A to T20B: morning or afternoon, one to twenty, two divisions.
export function parseGroup(text) {
  const found = /^([MT])(\d{1,2})([AB])$/.exec(String(text).trim().toUpperCase());
  const number = Number(found?.[2]);
  return found && number >= 1 && number <= 20 ? { shift: found[1], number, division: found[3] } : null;
}
export const groupName = ({ shift, number, division }) => `${shift}${number}${division}`;
export const otherDivision = (group) => ({ ...group, division: group.division === 'A' ? 'B' : 'A' });

// Every five groups share a timetable: the first and last number of the five.
const FIVE = 5;
const blockOf = ({ number }) => Math.floor((number - 1) / FIVE);
const numbersOf = (block) => [block * FIVE + 1, (block + 1) * FIVE];
export const sharedBy = (group) => numbersOf(blockOf(group)).map((number) => groupName({ ...group, number }));

// The code the app looked a timetable up by: a bit for the shift, one for the division, two for the five groups.
export const codeOf = (group) => {
  const bits = [group.shift === 'T' ? '1' : '0', group.division === 'B' ? '1' : '0', blockOf(group).toString(2).padStart(2, '0')];
  return { bits, code: bits.join(''), numbers: numbersOf(blockOf(group)) };
};

// The four slots of a day, two in each shift. A lecture keeps hours of its own.
export const SLOTS = [
  { shift: 'M', practice: ['8:30', '10:30'], lecture: ['8:00', '10:00'] },
  { shift: 'M', practice: ['11:30', '13:30'], lecture: ['12:00', '14:00'] },
  { shift: 'T', practice: ['14:30', '16:30'], lecture: ['14:00', '16:00'] },
  { shift: 'T', practice: ['17:30', '19:30'], lecture: ['18:30', '20:30'] }
];
const [MON, TUE, WED, THU, FRI] = [0, 1, 2, 3, 4];
export const WEEKDAYS = [MON, TUE, WED, THU, FRI];

// The groups 1 to 10 practise while 11 to 20 have lectures, and the other way round. In each half: the day division A is in the
// classroom for MAT0 and EPA, the day it is B's turn, and the lectures by day and slot of the shift.
const HALVES = [
  { first: MON, second: THU, lectures: [[TUE, 0, 'COC'], [TUE, 1, 'MAT0'], [WED, 1, 'EPA'], [FRI, 0, 'MAT0'], [FRI, 1, 'EPA']] },
  { first: TUE, second: FRI, lectures: [[MON, 0, 'EPA'], [MON, 1, 'COC'], [WED, 0, 'MAT0'], [THU, 0, 'EPA'], [THU, 1, 'MAT0']] }
];
const halfOf = (block) => Math.floor(block / 2);

// The week of a block of five groups: each class with its weekday and slot, and the division whose turn it is in the
// classroom; COC's turn changes from one week to the next, and a lecture is for everyone on Webex.
function weekOf(block) {
  const half = halfOf(block);
  const { first, second, lectures } = HALVES[half];
  const subjects = block % 2 === 0 ? ['MAT0', 'EPA'] : ['EPA', 'MAT0'];
  const practice = [[first, 'A'], [second, 'B']].flatMap(([weekday, turn]) =>
    subjects.map((subject, place) => ({ weekday, place, subject, turn })));
  return [
    ...practice,
    { weekday: WED, place: half, subject: 'COC', turn: 'weekly' },
    ...lectures.map(([weekday, place, subject]) => ({ weekday, place, subject, lecture: true }))
  ];
}

// The course ran from Tuesday 1 February to Friday 4 March 2022: its days, week by week, Monday to Friday.
const FEBRUARY = 28;
export const WEEKS = [0, 1, 2, 3, 4].map((week) => WEEKDAYS.map((weekday) => {
  const count = week * 7 + weekday;
  if (count === 0) return null;
  return count > FEBRUARY ? { week, weekday, day: count - FEBRUARY, month: 3 } : { week, weekday, day: count, month: 2 };
}));
// COC's practice ends after the fourth week.
const COC_WEEKS = 4;
const turnIn = ({ turn }, week) => (turn === 'weekly' ? 'AB'[week % 2] : turn);
const given = (lesson, { week, weekday }) => lesson.weekday === weekday && !(lesson.turn === 'weekly' && week >= COC_WEEKS);

const lessonOn = (lesson, { week }, { shift, division }) => {
  const slot = SLOTS[(shift === 'T' ? 2 : 0) + lesson.place];
  const [from, to] = lesson.lecture ? slot.lecture : slot.practice;
  return { subject: lesson.subject, lecture: Boolean(lesson.lecture), from, to, inRoom: !lesson.lecture && turnIn(lesson, week) === division };
};
// A group's month: the five weeks, each day with its classes in the order they are given.
export function monthOf(group) {
  const week = weekOf(blockOf(group));
  return WEEKS.map((days) => days.map((day) => day && {
    ...day,
    lessons: week.filter((lesson) => given(lesson, day)).sort((a, b) => a.place - b.place).map((lesson) => lessonOn(lesson, day, group))
  }));
}

// Who is in the classroom each day a group practises, week by week: the other division follows on Webex.
export function turnsOf(group) {
  const practice = weekOf(blockOf(group)).filter(({ lecture }) => !lecture);
  return WEEKS.map((days) => days.filter(Boolean).flatMap((day) => {
    const lessons = practice.filter((lesson) => given(lesson, day)).sort((a, b) => a.place - b.place);
    return lessons.length ? [{ ...day, inRoom: turnIn(lessons[0], day.week), subjects: lessons.map(({ subject }) => subject) }] : [];
  }));
}

// The weekly grid of the whole course: for each slot and weekday, every class given, the numbers of the groups that take it
// and the division in the classroom ('A', 'B', 'weekly' when it changes, undefined for a lecture). Two blocks in one class share a line.
const joined = (lines, lesson, block) => {
  const same = lines.find(({ subject, lecture, turn }) => subject === lesson.subject && lecture === Boolean(lesson.lecture) && turn === lesson.turn);
  if (same) same.blocks.push(block);
  else lines.push({ subject: lesson.subject, lecture: Boolean(lesson.lecture), turn: lesson.turn, blocks: [block] });
  return lines;
};
export function courseGrid(group) {
  const mine = blockOf(group);
  return SLOTS.map((slot, index) => ({
    ...slot,
    days: WEEKDAYS.map((weekday) => [0, 1, 2, 3]
      .flatMap((block) => weekOf(block).filter((lesson) => lesson.weekday === weekday && lesson.place === index % 2).map((lesson) => [lesson, block]))
      .reduce((lines, [lesson, block]) => joined(lines, lesson, block), [])
      .map(({ blocks, ...line }) => ({
        ...line,
        numbers: [numbersOf(blocks[0])[0], numbersOf(blocks.at(-1))[1]],
        mine: slot.shift === group.shift && blocks.includes(mine)
      })))
  }));
}
