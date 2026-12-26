import assert from 'node:assert/strict';
import {
  marketState,
  overlapWindow,
  localToUtc,
  partsInTz,
  computeStatuses
} from '../src/time.js';

const hubs = [
  { id: 'ny', tz: 'America/New_York' },
  { id: 'ldn', tz: 'Europe/London' },
  { id: 'tky', tz: 'Asia/Tokyo' }
];

// Wednesday 2026-12-23 15:00 UTC
const wed = new Date('2026-12-23T15:00:00Z');

// NY 10:00 (EST) open, London 15:00 (GMT) open, Tokyo Thu 00:00 closed
assert.equal(marketState(wed, 'America/New_York').open, true);
assert.equal(marketState(wed, 'Europe/London').open, true);
assert.equal(marketState(wed, 'Asia/Tokyo').open, false);
assert.equal(marketState(wed, 'Asia/Tokyo').weekday, 4);

// Saturday: every hub is after hours
const sat = new Date('2026-12-26T15:00:00Z');
for (const hub of hubs) {
  assert.equal(marketState(sat, hub.tz).open, false, `${hub.id} should be closed on Saturday`);
}

// Winter offsets: London 09-17 UTC, NY 14-22 UTC => 3h shared workday
assert.equal(overlapWindow(wed, 'America/New_York', 'Europe/London').hours, 3);

// NY and Tokyo never share a workday
assert.equal(overlapWindow(wed, 'America/New_York', 'Asia/Tokyo').hours, 0);

// NY and Toronto are in the same offset in winter => full 8h overlap
assert.equal(overlapWindow(wed, 'America/New_York', 'America/Toronto').hours, 8);

// Local 09:00 in New York (EST, UTC-5) on Dec 23 = 14:00 UTC
assert.equal(localToUtc('America/New_York', 2026, 12, 23, 9, 0), Date.UTC(2026, 11, 23, 14, 0));

// Half-hour offset zone: 15:00 UTC = 20:30 in Kolkata
const kolkata = partsInTz(wed, 'Asia/Kolkata');
assert.equal(kolkata.hour, 20);
assert.equal(kolkata.minute, 30);

// Aggregate helper covers every hub
const statuses = computeStatuses(wed, hubs);
assert.equal(Object.keys(statuses).length, 3);
assert.equal(statuses.ny.open, true);

console.log('All time and overlap tests passed.');
