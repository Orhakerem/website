import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const read = (file: string) => readFileSync(path.join(process.cwd(), 'src', file), 'utf8');

test('the booking pages stay static: nights and query string are read in the browser', () => {
  for (const page of ['properties/[id]', 'events', 'reservation']) {
    const source = read(`app/[locale]/${page}/page.tsx`);

    assert.doesNotMatch(source, /force-dynamic|searchParams|airbnb-calendar|dynamicParams/, page);
  }
});

test('no calendar can be drawn without saying what is known of the nights', () => {
  for (const calendar of ['BookingRangeCalendar', 'BookingSingleDateCalendar']) {
    assert.match(read(`components/${calendar}.tsx`), /^ {2}availability: CalendarAvailability;$/m);
  }
});
