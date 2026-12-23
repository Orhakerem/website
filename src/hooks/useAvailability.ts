'use client';

import { useSyncExternalStore } from 'react';

import {
  AVAILABILITY_ENDPOINT,
  NO_UNIT_AVAILABILITY,
  parseAvailabilityResponse,
  type CalendarAvailability,
} from '@/lib/availability';
import { createAvailabilityStore, LOADING_SNAPSHOT } from '@/lib/availability-store';
import type { BookablePropertyId } from '@/lib/bookable-properties';

/** The server itself waits up to 15 s for a calendar feed. */
const REQUEST_TIMEOUT_MS = 20 * 1000;

const LOADING: CalendarAvailability = { status: 'loading' };
const ERROR: CalendarAvailability = { status: 'error' };

async function loadAvailability() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(AVAILABILITY_ENDPOINT, {
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Availability request failed with status ${response.status}`);
    }

    return parseAvailabilityResponse(await response.json());
  } finally {
    clearTimeout(timer);
  }
}

const store = createAvailabilityStore({
  load: loadAvailability,
  isVisible: () => document.visibilityState === 'visible',
  onVisibilityChange: (callback) => {
    document.addEventListener('visibilitychange', callback);
    window.addEventListener('focus', callback);
    window.addEventListener('pageshow', callback);

    return () => {
      document.removeEventListener('visibilitychange', callback);
      window.removeEventListener('focus', callback);
      window.removeEventListener('pageshow', callback);
    };
  },
});

const getServerSnapshot = () => LOADING_SNAPSHOT;

/** `null`: no unit chosen yet, so once the nights are loaded none of them applies. */
export function useAvailability(propertyId: BookablePropertyId | null): {
  availability: CalendarAvailability;
  retry: () => void;
} {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
  let availability = LOADING;

  if (snapshot.kind === 'failed') {
    availability = ERROR;
  } else if (snapshot.kind === 'loaded') {
    availability = propertyId ? snapshot.units[propertyId] : NO_UNIT_AVAILABILITY;
  }

  return { availability, retry: store.retry };
}
