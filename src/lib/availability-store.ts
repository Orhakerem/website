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
/** Nights are never shown longer than this in a tab left on screen. */
export const VISIBLE_RENEWAL_MS = 30 * 60 * 1000;
/** They are renewed a little before, so that a visitor sees nothing. */
const RENEWAL_MARGIN_MS = 60 * 1000;
/**
 * After a failure or a degraded answer, a tab on screen asks again by itself, less and less often,
 * then stops: an outage must not turn open tabs into a stream of calls. The server keeps a
 * degraded answer 60 s, so asking sooner would only return the same one.
 */
export const RETRY_DELAYS_MS = [65, 130, 300, 600, 1200].map((seconds) => seconds * 1000);
/** The real clock is read this often: timers stop while a computer sleeps. No request by itself. */
export const CLOCK_CHECK_MS = 10 * 1000;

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
  let isCheckQueued = false;
  let retryCount = 0;
  let retryAt = Infinity;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopWatching: (() => void) | undefined;

  const isWithin = (maxAge: number) => {
    const age = now() - loadedAt;

    return snapshot.kind === 'loaded' && age >= 0 && age < maxAge;
  };

  const isAllReady = () =>
    snapshot.kind === 'loaded' &&
    Object.values(snapshot.units).every((unit) => unit.status === 'ready');

  const getFreshMs = () => (isAllReady() ? FRESH_MS : DEGRADED_FRESH_MS);

  const publish = (next: AvailabilitySnapshot) => {
    if (next === snapshot) return;
    snapshot = next;
    listeners.forEach((listener) => listener());
  };

  const planRetry = () => {
    if (isAllReady()) {
      retryCount = 0;
      retryAt = Infinity;
    } else {
      retryAt = now() + (RETRY_DELAYS_MS[retryCount] ?? Infinity);
      retryCount += 1;
    }
  };

  /** Keeps what is shown while it asks. */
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
      // Only an automatic retry can find nights this recent: one unit was degraded, not the others.
      if (!isWithin(FRESH_MS)) publish(FAILED_SNAPSHOT);
    } finally {
      isLoading = false;
      planRetry();
      planCheck();
    }
  };

  const ask = () => {
    publish(LOADING_SNAPSHOT);
    void refresh();
  };

  /** Asked by the visitor, by a click or by coming back: the retries start over. */
  const retry = () => {
    retryCount = 0;
    ask();
  };

  const planCheck = () => {
    clearTimeout(timer);
    if (listeners.size === 0) return;
    if (isVisible()) {
      timer = setTimeout(check, CLOCK_CHECK_MS);
    } else if (snapshot.kind === 'loaded') {
      timer = setTimeout(check, Math.max(0, loadedAt + getFreshMs() - now()));
    }
  };

  const check = () => {
    if (!isVisible()) {
      // A hidden tab never comes back with old nights.
      if (!isWithin(getFreshMs())) publish(LOADING_SNAPSHOT);
    } else if (snapshot.kind !== 'failed' && !isWithin(VISIBLE_RENEWAL_MS)) {
      ask();
    } else if (
      now() >= retryAt ||
      (snapshot.kind === 'loaded' && !isWithin(VISIBLE_RENEWAL_MS - RENEWAL_MARGIN_MS))
    ) {
      void refresh();
    }
    planCheck();
  };

  const queueCheck = () => {
    if (isCheckQueued) return;
    isCheckQueued = true;
    queueMicrotask(() => {
      isCheckQueued = false;
      if (listeners.size > 0) check();
    });
  };

  const handleVisibility = () => {
    if (isVisible() && !isWithin(getFreshMs())) {
      retry();
    }
    planCheck();
  };

  return {
    /** Checks the age too: a page opened later in the visit must not start from old nights. */
    getSnapshot: () => {
      if (
        snapshot.kind !== 'loaded' ||
        isWithin(listeners.size > 0 ? VISIBLE_RENEWAL_MS : getFreshMs())
      ) {
        return snapshot;
      }
      // Read while rendering: the request can only leave afterwards.
      queueCheck();

      return LOADING_SNAPSHOT;
    },

    subscribe: (listener: () => void) => {
      listeners.add(listener);
      if (listeners.size === 1) {
        stopWatching = onVisibilityChange(handleVisibility);
        if (!isWithin(getFreshMs())) retry();
        planCheck();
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
