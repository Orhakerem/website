import type { AvailabilityByUnit } from '@/lib/availability';

/**
 * Booked nights in the browser, shared by the pages of a visit. Without React nor `window`, so the
 * rules can be tested: nights are shown only while they are recent, anything else is « loading »
 * or « failed », and both block every date.
 */

export type AvailabilitySnapshot =
  | { kind: 'loading' }
  | { kind: 'failed' }
  | { kind: 'loaded'; units: AvailabilityByUnit };

/** A tab coming back after this long asks again before showing any date. Same as the CDN. */
export const FRESH_MS = 5 * 60 * 1000;
/** Same for an answer where a unit is degraded, so a repaired feed is soon noticed. */
export const DEGRADED_FRESH_MS = 60 * 1000;
/** A tab left on screen renews its nights this often: seldom, each time may run the function. */
export const VISIBLE_RENEWAL_MS = 30 * 60 * 1000;

export const LOADING_SNAPSHOT: AvailabilitySnapshot = { kind: 'loading' };
const FAILED_SNAPSHOT: AvailabilitySnapshot = { kind: 'failed' };

interface AvailabilityStoreDeps {
  /** Rejects when there is no usable answer. */
  load: () => Promise<AvailabilityByUnit>;
  isVisible: () => boolean;
  /** Calls back when the tab is shown, hidden or focused again; returns the clean-up. */
  onVisibilityChange: (callback: () => void) => () => void;
  now?: () => number;
}

export function createAvailabilityStore({
  load,
  isVisible,
  onVisibilityChange,
  now = Date.now,
}: AvailabilityStoreDeps) {
  const listeners = new Set<() => void>();
  let snapshot = LOADING_SNAPSHOT;
  let loadedAt = 0;
  let isLoading = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopWatching: (() => void) | undefined;

  const isWithin = (maxAge: number) => {
    const age = now() - loadedAt;

    return snapshot.kind === 'loaded' && age >= 0 && age < maxAge;
  };

  const getFreshMs = () =>
    snapshot.kind === 'loaded' &&
    Object.values(snapshot.units).every((unit) => unit.status === 'ready')
      ? FRESH_MS
      : DEGRADED_FRESH_MS;

  const publish = (next: AvailabilitySnapshot) => {
    if (next === snapshot) return;
    snapshot = next;
    listeners.forEach((listener) => listener());
  };

  /** Drops the nights of a hidden tab when they expire, so it never comes back with old ones. */
  const schedule = () => {
    clearTimeout(timer);
    if (listeners.size === 0 || snapshot.kind !== 'loaded') return;
    const maxAge = isVisible() ? VISIBLE_RENEWAL_MS : getFreshMs();
    timer = setTimeout(
      () => {
        if (isVisible()) {
          void refresh();
        } else {
          publish(LOADING_SNAPSHOT);
        }
      },
      Math.max(0, loadedAt + maxAge - now()),
    );
  };

  /** Keeps what is shown while it asks; a failure removes it. */
  const refresh = async () => {
    if (isLoading) return;
    isLoading = true;
    // Counted from the request: a tab can be frozen between it and the answer.
    const requestedAt = now();
    try {
      const units = await load();
      loadedAt = requestedAt;
      publish({ kind: 'loaded', units });
    } catch {
      publish(FAILED_SNAPSHOT);
    } finally {
      isLoading = false;
      schedule();
    }
  };

  const retry = () => {
    publish(LOADING_SNAPSHOT);
    void refresh();
  };

  const handleVisibility = () => {
    if (isVisible() && !isWithin(getFreshMs())) {
      retry();
    } else {
      schedule();
    }
  };

  return {
    /** Checks the age too: a page opened later in the visit must not start from old nights. */
    getSnapshot: () =>
      snapshot.kind === 'loaded' && !isWithin(listeners.size > 0 ? VISIBLE_RENEWAL_MS : getFreshMs())
        ? LOADING_SNAPSHOT
        : snapshot,

    subscribe: (listener: () => void) => {
      listeners.add(listener);
      if (listeners.size === 1) {
        stopWatching = onVisibilityChange(handleVisibility);
        if (isWithin(getFreshMs())) {
          schedule();
        } else {
          retry();
        }
      }

      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          clearTimeout(timer);
          stopWatching?.();
        }
      };
    },

    retry,
  };
}
