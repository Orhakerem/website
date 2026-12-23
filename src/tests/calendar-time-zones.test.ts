import assert from 'node:assert/strict';
import { after, test } from 'node:test';

import { createElement } from 'react';
import { DayPicker } from 'react-day-picker';
import { renderToStaticMarkup } from 'react-dom/server';

import {
  BUSINESS_TIME_ZONE,
  createDateFromIso,
  getCalendarCellIso,
  toIsoDateString,
} from '@/lib/booking-dates';

const DEVICE_ZONES = [
  'Asia/Jerusalem',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
  'Europe/Paris',
  'Europe/Moscow',
  'America/New_York',
  'America/Los_Angeles',
  'Africa/Cairo',
  'UTC',
];
/** Clock changes in 2027: Israel 26 March and 31 October, Europe 28 March, US 14 March, Sydney 4 April. */
const MONTHS = ['2027-03-01', '2027-04-01', '2027-10-01', '2027-11-01'];

const initialZone = process.env.TZ;
after(() => {
  if (initialZone === undefined) delete process.env.TZ;
  else process.env.TZ = initialZone;
});

/** The day written in each cell, and the one read by our code when the calendar asks about it. */
function readCells(month: string, read: (cell: Date) => string) {
  const asked: string[] = [];
  const html = renderToStaticMarkup(
    createElement(DayPicker, {
      mode: 'single',
      month: createDateFromIso(month),
      timeZone: BUSINESS_TIME_ZONE,
      showOutsideDays: true,
      disabled: (cell: Date) => {
        asked.push(read(cell));
        return false;
      },
    }),
  );
  const shown = [...html.matchAll(/data-day="(\d{4}-\d\d-\d\d)"/g)].map((match) => match[1]);

  return { shown, asked: [...new Set(asked)] };
}

for (const zone of DEVICE_ZONES) {
  test(`each calendar cell is read as the day it shows on a device in ${zone}`, () => {
    process.env.TZ = zone;
    for (const month of MONTHS) {
      const { shown, asked } = readCells(month, getCalendarCellIso);
      assert.ok(shown.length >= 28 && shown.includes(month));
      assert.deepEqual(asked, [...new Set(shown)], month);
    }
  });
}

test('a cell at midnight on the device is still read as the day it shows', () => {
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone;
    for (let day = 1; day <= 365; day += 1) {
      const cell = new Date(2027, 0, day);
      const expected = new Date(Date.UTC(2027, 0, day)).toISOString().slice(0, 10);
      assert.equal(getCalendarCellIso(cell), expected, zone);
    }
  }
  process.env.TZ = 'Asia/Tokyo';
  assert.equal(toIsoDateString(new Date(2027, 3, 10)), '2027-04-09');
});
