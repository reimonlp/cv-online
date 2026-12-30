// The visitor's clock and time zone, as the page's own code reads them (R50): its `Date` and the zone `Intl` formats in. They
// hold only while that code runs (world.ts), so nothing of them outlives a step, however it ends: the mutation runner keeps
// every scenario in one process, and its worker threads do not follow a change of the process's own time zone.

export interface Clock { zone: string; now: number }

const RealDate = Date;
const RealFormat = Intl.DateTimeFormat;
const formats = new Map<string, Intl.DateTimeFormat>();
const formatIn = (zone: string) => formats.get(zone) ?? formats.set(zone, new RealFormat('en-US', {
  timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric'
})).get(zone)!;

/** What a clock of the zone shows at an instant, written as if it were UTC, in ms. */
function wallAt(zone: string, instant: number) {
  const read: Record<string, number> = {};
  for (const { type, value } of formatIn(zone).formatToParts(instant)) read[type] = Number(value);
  return RealDate.UTC(read.year, read.month - 1, read.day, read.hour, read.minute, read.second) + ((instant % 1000) + 1000) % 1000;
}

/** The instant at which a clock of the zone shows that time (the offset of that day, found in two passes). */
function instantAt(zone: string, wall: number) {
  const first = wall - (wallAt(zone, wall) - wall);
  return wall - (wallAt(zone, first) - first);
}

/** The instant of "2026-11-10 14:05" on the clocks of a zone; a day or an hour that does not exist there fails. */
export function momentIn(zone: string, written: string): number {
  const found = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(written);
  if (!found) throw new Error(`"${written}" is no date and hour`);
  const [year, month, day, hour, minute] = found.slice(1).map(Number);
  const wall = RealDate.UTC(year, month - 1, day, hour, minute);
  const instant = instantAt(zone, wall);
  if (new RealDate(wall).toISOString().slice(0, 16) !== written.replace(' ', 'T') || wallAt(zone, instant) !== wall) throw new Error(`There is no ${written} in ${zone}`);
  return instant;
}

function placeDate(clock: Clock) {
  const { zone } = clock;
  const SETTERS = { setFullYear: 'FullYear', setMonth: 'Month', setDate: 'Date', setHours: 'Hours', setMinutes: 'Minutes', setSeconds: 'Seconds' } as const;
  class PlaceDate extends RealDate {
    constructor(...values: unknown[]) {
      if (values.length === 0) super(clock.now);
      else if (values.length === 1) super(values[0] as number);
      else super(instantAt(zone, RealDate.UTC(...(values as [number, number]))));
    }
    static now() { return clock.now; }
    wall() { return new RealDate(wallAt(zone, this.getTime())); }
    getFullYear() { return this.wall().getUTCFullYear(); }
    getMonth() { return this.wall().getUTCMonth(); }
    getDate() { return this.wall().getUTCDate(); }
    getDay() { return this.wall().getUTCDay(); }
    getHours() { return this.wall().getUTCHours(); }
    getMinutes() { return this.wall().getUTCMinutes(); }
    getSeconds() { return this.wall().getUTCSeconds(); }
    getTimezoneOffset() { return (this.getTime() - wallAt(zone, this.getTime())) / 60000; }
    toDateString() { return this.wall().toUTCString().slice(0, 16).replace(',', ''); }
    toTimeString() { return this.wall().toISOString().slice(11, 19); }
    toString() { return `${this.toDateString()} ${this.toTimeString()}`; }
    toLocaleString(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) { return super.toLocaleString(locales, { timeZone: zone, ...options }); }
    toLocaleDateString(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) { return super.toLocaleDateString(locales, { timeZone: zone, ...options }); }
    toLocaleTimeString(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) { return super.toLocaleTimeString(locales, { timeZone: zone, ...options }); }
  }
  for (const [name, part] of Object.entries(SETTERS)) {
    Object.defineProperty(PlaceDate.prototype, name, { configurable: true, writable: true, value(this: PlaceDate, ...values: number[]) {
      const wall = this.wall();
      (wall[`setUTC${part}` as 'setUTCDate'] as (...args: number[]) => number)(...values);
      return this.setTime(instantAt(zone, wall.getTime()));
    } });
  }
  return PlaceDate as unknown as DateConstructor;
}

/** Runs the page's code with the date, the hour and the time zone of the clock, and gives the real ones back. */
export function withClock<T>(clock: Clock, run: () => T): T {
  const before = { date: globalThis.Date, format: Intl.DateTimeFormat };
  const format = function format(locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
    return new RealFormat(locales, { timeZone: clock.zone, ...options });
  };
  format.supportedLocalesOf = RealFormat.supportedLocalesOf;
  globalThis.Date = placeDate(clock);
  Intl.DateTimeFormat = format as unknown as typeof Intl.DateTimeFormat;
  try { return run(); } finally {
    globalThis.Date = before.date;
    Intl.DateTimeFormat = before.format;
  }
}
