import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  getAvailabilityCacheControl,
  isAvailabilityKnown,
  MAX_STALE_AGE_MS,
  parseAvailabilityResponse,
  toUnitAvailability,
} from './availability';

const NOW = Date.parse('2026-12-23T10:00:00.000Z');
const ago = (ms: number) => new Date(NOW - ms).toISOString();
const blockedDates = ['2026-12-28', '2026-12-29'];

describe('what the API says about a unit', () => {
  it('passes the nights on, and nothing else', () => {
    const source = { blockedDates, fetchedAtIso: ago(0), status: 'ready' as const, url: 'secret' };

    assert.deepEqual(toUnitAvailability(source, NOW), { status: 'ready', blockedDates });
  });

  it('keeps recent nights of a failing feed as stale', () => {
    assert.deepEqual(
      toUnitAvailability({ blockedDates, fetchedAtIso: ago(MAX_STALE_AGE_MS), status: 'stale' }, NOW),
      { status: 'stale', blockedDates },
    );
  });

  it('is an error, without nights, when they are unknown, incomplete or too old', () => {
    for (const source of [
      { blockedDates, fetchedAtIso: ago(0), status: 'error' as const },
      { blockedDates, fetchedAtIso: null, status: 'stale' as const },
      { blockedDates, fetchedAtIso: ago(MAX_STALE_AGE_MS + 1), status: 'stale' as const },
      { blockedDates, fetchedAtIso: 'not a date', status: 'stale' as const },
    ]) {
      assert.deepEqual(toUnitAvailability(source, NOW), { status: 'error' });
    }
  });

  it('lets the CDN keep only complete answers, for 5 minutes', () => {
    const ready = { status: 'ready' as const, blockedDates };

    assert.equal(
      getAvailabilityCacheControl({ 'penthouse-jacuzzi': ready, 'cozy-studio': ready }),
      'public, max-age=0, s-maxage=300',
    );
    for (const degraded of [
      { status: 'error' as const },
      { status: 'stale' as const, blockedDates },
    ]) {
      assert.equal(
        getAvailabilityCacheControl({ 'penthouse-jacuzzi': ready, 'cozy-studio': degraded }),
        'no-store',
      );
    }
  });
});

describe('what the browser accepts', () => {
  it('reads both units and puts the nights in order', () => {
    const units = parseAvailabilityResponse({
      units: {
        'penthouse-jacuzzi': { status: 'ready', blockedDates: ['2027-01-02', '2026-12-28'] },
        'cozy-studio': { status: 'stale', blockedDates: [] },
      },
    });

    assert.deepEqual(units, {
      'penthouse-jacuzzi': { status: 'ready', blockedDates: ['2026-12-28', '2027-01-02'] },
      'cozy-studio': { status: 'stale', blockedDates: [] },
    });
  });

  it('turns anything absent or unreadable into an error, never into free dates', () => {
    for (const unit of [
      undefined,
      null,
      {},
      { status: 'ready' },
      { status: 'ready', blockedDates: null },
      { status: 'ready', blockedDates: ['2026-12-28', '28/12/2026'] },
      { status: 'ready', blockedDates: [20261228] },
      { status: 'unknown', blockedDates: [] },
      { status: 'error', blockedDates: [] },
    ]) {
      const units = parseAvailabilityResponse({ units: { 'penthouse-jacuzzi': unit } });

      assert.deepEqual(units['penthouse-jacuzzi'], { status: 'error' });
      assert.deepEqual(units['cozy-studio'], { status: 'error' });
    }

    for (const payload of [null, 'x', [], {}, { units: null }]) {
      assert.deepEqual(parseAvailabilityResponse(payload)['cozy-studio'], { status: 'error' });
    }
  });

  it('knows the nights only when ready or stale', () => {
    assert.equal(isAvailabilityKnown({ status: 'loading' }), false);
    assert.equal(isAvailabilityKnown({ status: 'error' }), false);
    assert.equal(isAvailabilityKnown({ status: 'stale', blockedDates }), true);
  });
});
