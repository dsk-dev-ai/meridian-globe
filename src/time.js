import { WORK_START_HOUR, WORK_END_HOUR } from './hubs.js';

const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const partFormatters = new Map();
function partsFormatter(tz) {
  let fmt = partFormatters.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'short',
      timeZoneName: 'short'
    });
    partFormatters.set(tz, fmt);
  }
  return fmt;
}

/** Wall-clock parts of `date` in timezone `tz`. */
export function partsInTz(date, tz) {
  const parts = {};
  for (const p of partsFormatter(tz).formatToParts(date)) parts[p.type] = p.value;
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour,
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: WEEKDAY_INDEX[parts.weekday],
    tzName: parts.timeZoneName
  };
}

/** Offset from UTC for `tz` at instant `date`, in milliseconds (east positive). */
export function tzOffsetMs(date, tz) {
  const p = partsInTz(date, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const truncated = date.getTime() - (date.getTime() % 1000);
  return Math.round((asUtc - truncated) / 60000) * 60000;
}

/** UTC timestamp for a wall-clock time in `tz`. */
export function localToUtc(tz, year, month, day, hour, minute = 0) {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  let offset = tzOffsetMs(new Date(guess), tz);
  let utc = guess - offset;
  const offset2 = tzOffsetMs(new Date(utc), tz);
  if (offset2 !== offset) utc = guess - offset2;
  return utc;
}

/** Is the hub within Mon-Fri 09:00-17:00 local time at instant `date`? */
export function marketState(date, tz) {
  const p = partsInTz(date, tz);
  const minutes = p.hour * 60 + p.minute;
  const isWeekday = p.weekday >= 1 && p.weekday <= 5;
  const open = isWeekday && minutes >= WORK_START_HOUR * 60 && minutes < WORK_END_HOUR * 60;
  return { open, weekday: p.weekday, minutes };
}

/** Status object for every hub at instant `date`. */
export function computeStatuses(date, hubs) {
  const out = {};
  for (const hub of hubs) out[hub.id] = marketState(date, hub.tz);
  return out;
}

export function localTimeLabel(date, tz) {
  const p = partsInTz(date, tz);
  return `${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`;
}

export function localHourMinute(date, tz) {
  const p = partsInTz(date, tz);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** UTC interval of the hub's workday on the local date at `date`. */
export function workWindowUtc(date, tz) {
  const p = partsInTz(date, tz);
  const start = localToUtc(tz, p.year, p.month, p.day, WORK_START_HOUR, 0);
  const end = localToUtc(tz, p.year, p.month, p.day, WORK_END_HOUR, 0);
  return { start, end };
}

/** Intersection of the two hubs' workdays (each anchored on its own local date). */
export function overlapWindow(date, tzA, tzB) {
  const a = workWindowUtc(date, tzA);
  const b = workWindowUtc(date, tzB);
  const start = Math.max(a.start, b.start);
  const end = Math.min(a.end, b.end);
  const hours = Math.max(0, (end - start) / 3600000);
  return { start, end, hours };
}

export function formatUtcClock(date) {
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
}

export function formatDateLabel(ms, tz) {
  const p = partsInTz(new Date(ms), tz);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

export function pad(n) {
  return String(n).padStart(2, '0');
}
