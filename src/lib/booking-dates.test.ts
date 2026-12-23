import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { sanitizeBookingDateRange } from './booking-dates';

const TODAY = '2026-12-23';
const BLOCKED = ['2026-12-28', '2026-12-29'];
const NONE = { checkIn: null, checkOut: null };

const fromUrl = (query: string, autoSelectCheckOut = false) => {
  const params = new URLSearchParams(query);

  return sanitizeBookingDateRange(
    params.get('checkIn'),
    params.get('checkOut'),
    TODAY,
    autoSelectCheckOut,
    BLOCKED,
  );
};

describe('dates carried by the URL', () => {
  it('keeps a free stay, up to a check-out on the first booked day', () => {
    assert.deepEqual(fromUrl('checkIn=2026-12-24&checkOut=2026-12-28'), {
      checkIn: '2026-12-24',
      checkOut: '2026-12-28',
    });
  });

  it('shortens a stay that runs into a booked night', () => {
    assert.deepEqual(fromUrl('checkIn=2026-12-26&checkOut=2027-01-03'), {
      checkIn: '2026-12-26',
      checkOut: '2026-12-28',
    });
  });

  it('drops a booked, past, malformed or missing check-in', () => {
    for (const query of [
      'checkIn=2026-12-28&checkOut=2027-01-03',
      'checkIn=2026-12-01&checkOut=2026-12-26',
      'checkIn=2026-02-31&checkOut=2027-01-03',
      'checkIn=%3Cscript%3E&checkOut=2027-01-03',
      'checkOut=2027-01-03',
      '',
    ]) {
      assert.deepEqual(fromUrl(query), NONE, query);
    }
  });

  it('the reservation form completes a missing check-out with one night', () => {
    assert.deepEqual(fromUrl('checkIn=2026-12-24'), { checkIn: '2026-12-24', checkOut: null });
    assert.deepEqual(fromUrl('checkIn=2026-12-24', true), {
      checkIn: '2026-12-24',
      checkOut: '2026-12-25',
    });
  });
});
