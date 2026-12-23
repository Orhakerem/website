import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

import type { AvailabilityByUnit } from './availability';
import {
  createAvailabilityStore,
  DEGRADED_FRESH_MS,
  FRESH_MS,
  VISIBLE_RENEWAL_MS,
} from './availability-store';

const READY: AvailabilityByUnit = {
  'penthouse-jacuzzi': { status: 'ready', blockedDates: ['2026-12-28'] },
  'cozy-studio': { status: 'ready', blockedDates: [] },
};
const DEGRADED: AvailabilityByUnit = { ...READY, 'cozy-studio': { status: 'error' } };

const settle = async () => {
  for (let i = 0; i < 10; i += 1) await Promise.resolve();
};

function setup() {
  const calls: { resolve: (units: AvailabilityByUnit) => void; reject: (e: Error) => void }[] = [];
  let visible = true;
  let notify = () => {};
  const store = createAvailabilityStore({
    load: () => new Promise((resolve, reject) => calls.push({ resolve, reject })),
    isVisible: () => visible,
    onVisibilityChange: (callback) => {
      notify = callback;
      return () => {
        notify = () => {};
      };
    },
  });

  return {
    store,
    calls,
    kind: () => store.getSnapshot().kind,
    show: (value: boolean) => {
      visible = value;
      notify();
    },
    answer: async (units = READY) => {
      calls[calls.length - 1].resolve(units);
      await settle();
    },
    fail: async () => {
      calls[calls.length - 1].reject(new Error('offline'));
      await settle();
    },
  };
}

describe('booked nights in the browser', () => {
  beforeEach(() => mock.timers.enable({ apis: ['setTimeout', 'Date'], now: 1_800_000_000_000 }));
  afterEach(() => mock.timers.reset());

  it('is loading until the answer comes, and asks once for several calendars', async () => {
    const { store, calls, kind, answer } = setup();
    assert.equal(kind(), 'loading');
    store.subscribe(() => {});
    store.subscribe(() => {});
    assert.equal(calls.length, 1);
    assert.equal(kind(), 'loading');
    await answer();
    assert.deepEqual(store.getSnapshot(), { kind: 'loaded', units: READY });
  });

  it('fails, then loads again on retry', async () => {
    const { store, calls, kind, answer, fail } = setup();
    store.subscribe(() => {});
    await fail();
    assert.equal(kind(), 'failed');
    store.retry();
    assert.equal(kind(), 'loading');
    store.retry();
    assert.equal(calls.length, 2);
    await answer();
    assert.equal(kind(), 'loaded');
  });

  it('a hidden tab loses its nights when they expire, and asks again when shown', async () => {
    const { store, calls, kind, show, answer } = setup();
    store.subscribe(() => {});
    await answer();
    show(false);
    mock.timers.tick(FRESH_MS - 1);
    assert.equal(kind(), 'loaded');
    mock.timers.tick(1);
    assert.equal(kind(), 'loading');
    assert.equal(calls.length, 1);
    show(true);
    assert.equal(calls.length, 2);
    await answer();
    assert.equal(kind(), 'loaded');
  });

  it('a tab shown again shortly after asks nothing', async () => {
    const { store, calls, kind, show, answer } = setup();
    store.subscribe(() => {});
    await answer();
    show(false);
    mock.timers.tick(FRESH_MS / 2);
    show(true);
    assert.equal(kind(), 'loaded');
    assert.equal(calls.length, 1);
  });

  it('a failure after coming back blocks the dates known before', async () => {
    const { store, kind, show, answer, fail } = setup();
    store.subscribe(() => {});
    await answer();
    show(false);
    mock.timers.tick(FRESH_MS);
    show(true);
    await fail();
    assert.equal(kind(), 'failed');
  });

  it('a degraded answer expires after a minute', async () => {
    const { store, calls, kind, show, answer } = setup();
    store.subscribe(() => {});
    await answer(DEGRADED);
    show(false);
    mock.timers.tick(DEGRADED_FRESH_MS);
    assert.equal(kind(), 'loading');
    show(true);
    assert.equal(calls.length, 2);
  });

  it('a tab left on screen renews its nights, and blocks them if that fails', async () => {
    const { store, calls, kind, answer, fail } = setup();
    store.subscribe(() => {});
    await answer();
    mock.timers.tick(VISIBLE_RENEWAL_MS);
    assert.equal(calls.length, 2);
    await answer();
    assert.equal(kind(), 'loaded');
    mock.timers.tick(VISIBLE_RENEWAL_MS);
    await fail();
    assert.equal(kind(), 'failed');
  });

  it('a page opened later in the visit does not start from old nights', async () => {
    const { store, calls, kind, answer } = setup();
    const leave = store.subscribe(() => {});
    await answer();
    leave();
    mock.timers.tick(FRESH_MS - 1);
    assert.equal(kind(), 'loaded');
    mock.timers.tick(1);
    assert.equal(kind(), 'loading');
    store.subscribe(() => {});
    assert.equal(calls.length, 2);
  });

  it('an answer that took hours to arrive (frozen tab) is not shown', async () => {
    const { store, kind, answer } = setup();
    store.subscribe(() => {});
    mock.timers.tick(VISIBLE_RENEWAL_MS);
    await answer();
    assert.equal(kind(), 'loading');
  });
});
