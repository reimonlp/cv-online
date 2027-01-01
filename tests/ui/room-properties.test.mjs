// What Turnero's page says of the visitor's ticket, in whatever room it is in (R51). The rooms are core/queue's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { projectPage } from '../../src/core/pages.mjs';
import { OPENING, QUEUES, attend, callAgain, callNext, roomOf, take } from '../../src/core/queue.mjs';
import { ROOM_PARTS, calledSaid, takenSaid } from '../../src/ui/project.mjs';

const page = projectPage('turnero');

test('property: beside the paper, in the strip of the room and in the announcement, where the ticket stands is said with the same words (R51)', () => {
  const { document } = new JSDOM('').window;
  let state = 51;
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  const queue = () => QUEUES[Math.floor(random() * QUEUES.length)];
  const heard = new Set();
  for (let round = 0; round < 40; round += 1) {
    let room = OPENING;
    for (let step = 0; step < 60; step += 1) {
      const act = ['take', 'attend', 'call', 'call', 'call', 'again'][Math.floor(random() * 6)];
      const before = room;
      room = { take: () => take(room, queue(), step), attend: () => attend(room, queue()), call: () => callNext(room, step), again: () => callAgain(room, step) }[act]();
      const sheet = roomOf(room);
      for (const language of ['es', 'en']) {
        const drawn = (part) => ROOM_PARTS[part](document, page, sheet, language);
        const beside = drawn('turn').querySelectorAll('p')[1].textContent;
        const strip = drawn('status').querySelector('span').textContent;
        const at = `visit ${round}, step ${step}: ${act}, ${language}`;
        if (!sheet.mine) {
          assert.deepEqual([beside, strip], [page.ticket.invite[language], page.room.none[language]], at);
          continue;
        }
        assert.equal(beside, strip, at);
        assert.ok(!beside.includes('{'), at);
        if (act === 'take') assert.ok(takenSaid(page, sheet, language).endsWith(`. ${beside}`), at);
        // A call that brings the visitor's own ticket says where it stands; one of another says whose turn it is.
        if ((act === 'call' || act === 'again') && room !== before) {
          const own = sheet.monitor.current.name === sheet.mine.name;
          assert.equal(calledSaid(page, sheet, language) === `${sheet.mine.name}. ${beside}`, own, at);
          heard.add(own);
        }
      }
    }
  }
  assert.equal(heard.size, 2, 'calls of the visitor\'s own ticket and of others');
});
