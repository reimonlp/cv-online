// The timetable of the 2022 intake, worked out from its rules: one weekly grid for the whole course, two divisions that take
// turns in the classroom, and five weeks of classes (R53). Pure rules: nothing is stored, a name is enough to know its month.
// The course had 16 groups, one for each timetable; a "group" here is one of the 80 names that lead to them, five to each.

// The group in view on arrival.
export const FIRST_GROUP = { shift: 'M', number: 7, division: 'A' };

// A name as it was typed, the way it is read and said back: in capitals, with no spaces around it.
export const typedName = (text) => String(text).trim().toUpperCase();
// The names run from M1A to T20B: morning or afternoon, one to twenty, two divisions. In capitals or not, with spaces around or
// a leading zero or not; null for a name that does not exist.
const NUMBERS = 20;
export function parseGroup(text) {
  const found = /^([MT])(\d{1,2})([AB])$/.exec(typedName(text));
  const number = Number(found?.[2]);
  return found && number >= 1 && number <= NUMBERS ? { shift: found[1], number, division: found[3] } : null;
}
// A group's name in full and in capitals.
export const groupName = ({ shift, number, division }) => `${shift}${number}${division}`;
const across = (division) => (division === 'A' ? 'B' : 'A');
// The same shift and number in the other division.
export const otherDivision = (group) => ({ ...group, division: across(group.division) });

// The longest name there is, in characters.
export const LONGEST_NAME = groupName({ shift: 'M', number: NUMBERS, division: 'B' }).length;
// What the field keeps of a text and where its caret stays: a name's length, the spaces around it not counted. As with a
// `maxlength`, what does not fit is what was just written, before the caret.
export function fitName(text, caret) {
  if (text.trim().length <= LONGEST_NAME) return { text, caret };
  const [written, rest] = [text.slice(0, caret).trimStart(), text.slice(caret).trimEnd()];
  const kept = written.slice(0, Math.max(0, LONGEST_NAME - rest.length));
  return { text: (kept + rest).slice(0, LONGEST_NAME), caret: kept.length };
}

// Every five consecutive numbers share a timetable: a block, from 0 to 3, and its first and last number.
const FIVE = 5;
const BLOCKS = [0, 1, 2, 3];
const blockOf = ({ number }) => Math.floor((number - 1) / FIVE);
const numbersOf = (block) => [block * FIVE + 1, (block + 1) * FIVE];
// The first and last of the five names that share a group's timetable.
export const sharedBy = (group) => numbersOf(blockOf(group)).map((number) => groupName({ ...group, number }));

// The code the app looked a timetable up by: a bit for the shift, one for the division, two for the block.
export const codeOf = (group) => {
  const block = blockOf(group);
  const bits = [group.shift === 'T' ? '1' : '0', group.division === 'B' ? '1' : '0', block.toString(2).padStart(2, '0')];
  return { bits, code: bits.join(''), numbers: numbersOf(block) };
};

// The four slots of a day, two in each shift. A lecture keeps hours of its own.
const SLOTS = [
  { shift: 'M', practice: ['8:30', '10:30'], lecture: ['8:00', '10:00'] },
  { shift: 'M', practice: ['11:30', '13:30'], lecture: ['12:00', '14:00'] },
  { shift: 'T', practice: ['14:30', '16:30'], lecture: ['14:00', '16:00'] },
  { shift: 'T', practice: ['17:30', '19:30'], lecture: ['18:30', '20:30'] }
];
const [MON, TUE, WED, THU, FRI] = [0, 1, 2, 3, 4];
const WEEKDAYS = [MON, TUE, WED, THU, FRI];

// The numbers 1 to 10 practise while 11 to 20 have lectures, and the other way round. In each half: the day division A is in the
// classroom for MAT0 and EPA, the day it is B's turn, and the lectures by day and slot of the shift.
const HALVES = [
  { first: MON, second: THU, lectures: [[TUE, 0, 'COC'], [TUE, 1, 'MAT0'], [WED, 1, 'EPA'], [FRI, 0, 'MAT0'], [FRI, 1, 'EPA']] },
  { first: TUE, second: FRI, lectures: [[MON, 0, 'EPA'], [MON, 1, 'COC'], [WED, 0, 'MAT0'], [THU, 0, 'EPA'], [THU, 1, 'MAT0']] }
];
const halfOf = (block) => Math.floor(block / 2);

// The week of a block of five numbers: each class with its weekday and slot, and the division whose turn it is in the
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
const WEEKS = [0, 1, 2, 3, 4].map((week) => WEEKDAYS.map((weekday) => {
  const count = week * 7 + weekday;
  if (count === 0) return null;
  return count > FEBRUARY ? { week, weekday, day: count - FEBRUARY, month: 3 } : { week, weekday, day: count, month: 2 };
}));
// COC's practice ends after the fourth week.
const COC_WEEKS = 4;
const turnIn = ({ turn }, week) => (turn === 'weekly' ? 'AB'[week % 2] : turn);
const given = (lesson, { week, weekday }) => lesson.weekday === weekday && !(lesson.turn === 'weekly' && week >= COC_WEEKS);
// The classes of a week given on a day, in their order.
const givenOn = (week, day) => week.filter((lesson) => given(lesson, day)).sort((a, b) => a.place - b.place);

// A class as a group has it that day; a lecture is no division's turn, so nobody is in the classroom.
const lessonOn = (lesson, { week }, { shift, division }) => {
  const slot = SLOTS[(shift === 'T' ? 2 : 0) + lesson.place];
  const [from, to] = lesson.lecture ? slot.lecture : slot.practice;
  return { subject: lesson.subject, lecture: Boolean(lesson.lecture), from, to, inRoom: turnIn(lesson, week) === division };
};
// A group's month: the five weeks, each day with its classes in the order they are given.
export function monthOf(group) {
  const week = weekOf(blockOf(group));
  return WEEKS.map((days) => days.map((day) => day && {
    ...day,
    lessons: givenOn(week, day).map((lesson) => lessonOn(lesson, day, group))
  }));
}

// Who is in the classroom each day a group practises, week by week, and which division follows on Webex.
export function turnsOf(group) {
  const practice = weekOf(blockOf(group)).filter(({ lecture }) => !lecture);
  return WEEKS.map((days) => days.filter(Boolean).flatMap((day) => {
    const lessons = givenOn(practice, day);
    if (!lessons.length) return [];
    const inRoom = turnIn(lessons[0], day.week);
    return [{ ...day, inRoom, onWebex: across(inRoom), subjects: lessons.map(({ subject }) => subject) }];
  }));
}

// The weekly grid of the whole course: for each slot and weekday, every class given, the first and last number that take it
// and the division in the classroom ('A', 'B', 'weekly' when it changes, undefined for a lecture). Two blocks in one class share a line.
// A practice says where each division follows it: 'room', 'webex', or 'weekly' when they take turns.
const seatOf = (turn, division) => {
  if (turn === 'weekly') return 'weekly';
  return turn === division ? 'room' : 'webex';
};
const seatsOf = (turn) => ({ A: seatOf(turn, 'A'), B: seatOf(turn, 'B') });
const joined = (lines, lesson, block) => {
  const same = lines.find(({ subject, lecture, turn }) => subject === lesson.subject && lecture === Boolean(lesson.lecture) && turn === lesson.turn);
  if (same) same.blocks.push(block);
  else lines.push({ subject: lesson.subject, lecture: Boolean(lesson.lecture), turn: lesson.turn, blocks: [block] });
  return lines;
};
// What every block is given in a place of a weekday, each class with its block.
const givenAt = (weekday, place) => BLOCKS.flatMap((block) => weekOf(block)
  .filter((lesson) => lesson.weekday === weekday && lesson.place === place)
  .map((lesson) => [lesson, block]));
export function courseGrid(group) {
  const mine = blockOf(group);
  return SLOTS.map((slot, index) => ({
    shift: slot.shift,
    practice: [...slot.practice],
    lecture: [...slot.lecture],
    days: WEEKDAYS.map((weekday) => givenAt(weekday, index % 2)
      .reduce((lines, [lesson, block]) => joined(lines, lesson, block), [])
      .map(({ blocks, ...line }) => ({
        ...line,
        ...(line.lecture ? {} : { seats: seatsOf(line.turn) }),
        numbers: [numbersOf(blocks[0])[0], numbersOf(blocks.at(-1))[1]],
        mine: slot.shift === group.shift && blocks.includes(mine)
      })))
  }));
}

// Everything the page says of a group (R53): its name and the other division's, who shares its timetable, its month, the days
// of the classroom, the course's grid with its lines marked and its code.
export const sheetOf = (group) => ({
  group,
  name: groupName(group),
  other: otherDivision(group).division,
  shared: sharedBy(group),
  month: monthOf(group),
  turns: turnsOf(group),
  grid: courseGrid(group),
  code: codeOf(group)
});
