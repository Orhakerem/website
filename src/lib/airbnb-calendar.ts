import 'server-only';

import {
  BOOKABLE_PROPERTIES,
  BOOKABLE_PROPERTY_IDS,
  type BookablePropertyId,
  type CalendarSyncStatus,
  type PropertyAvailabilityStatusMap,
  type PropertyBlockedDatesMap,
} from '@/lib/bookable-properties';
import { compareIsoDates } from '@/lib/booking-dates';
import {
  AllCalendarSourcesFailedError,
  describeErrorSafely,
  getCalendarSources,
  mergeCalendarSources,
} from '@/lib/calendar-sources';
import { getBlockedDatesFromEvents, isInternalCalendarEvent } from '@/lib/calendar-rules';

const CALENDAR_CACHE_TTL_MS = 30 * 60 * 1000;
const CALENDAR_ERROR_CACHE_TTL_MS = 60 * 1000;

export interface PropertyAvailability {
  blockedDates: string[];
  fetchedAtIso: string | null;
  status: CalendarSyncStatus;
}

interface CachedPropertyAvailability {
  data: PropertyAvailability;
  expiresAt: number;
}

const availabilityCache = new Map<BookablePropertyId, CachedPropertyAvailability>();
const inflightAvailabilityRequests = new Map<BookablePropertyId, Promise<PropertyAvailability>>();

/**
 * Owner-authored blocks only. OTA rows in `calendar_events` are a snapshot of a feed we already
 * fetch live here; merging them back in would resurrect bookings that have since been cancelled.
 */
async function getInternalBlockedDates(propertyId: BookablePropertyId) {
  try {
    const { fetchAdminCalendarSnapshot } = await import('./admin-calendar');
    const snapshot = await fetchAdminCalendarSnapshot();

    return getBlockedDatesFromEvents(snapshot.events.filter(isInternalCalendarEvent), [propertyId]);
  } catch {
    return [];
  }
}

async function refreshPropertyAvailability(propertyId: BookablePropertyId): Promise<PropertyAvailability> {
  const sources = getCalendarSources(propertyId, BOOKABLE_PROPERTIES[propertyId].icalUrls);
  const merged = await mergeCalendarSources({
    propertyId,
    sources,
    internalBlockedDates: getInternalBlockedDates(propertyId),
  });

  // A result built without all its channel feeds must never replace cached data that had them:
  // keep the cached nights too (a superset, so nothing is wrongly freed) until a full refresh.
  const previous = availabilityCache.get(propertyId)?.data;

  if (merged.missingChannel && previous && previous.status !== 'error') {
    return {
      blockedDates: Array.from(new Set([...previous.blockedDates, ...merged.blockedDates])).sort(
        compareIsoDates,
      ),
      fetchedAtIso: previous.fetchedAtIso,
      status: 'stale',
    };
  }

  return {
    blockedDates: merged.blockedDates,
    fetchedAtIso: new Date().toISOString(),
    status: merged.status,
  };
}

export async function getPropertyAvailability(
  propertyId: BookablePropertyId,
): Promise<PropertyAvailability> {
  const now = Date.now();
  const cachedAvailability = availabilityCache.get(propertyId);

  if (cachedAvailability && cachedAvailability.expiresAt > now) {
    return cachedAvailability.data;
  }

  const existingRequest = inflightAvailabilityRequests.get(propertyId);

  if (existingRequest) {
    return existingRequest;
  }

  const request = refreshPropertyAvailability(propertyId)
    .then((availability) => {
      availabilityCache.set(propertyId, {
        data: availability,
        expiresAt:
          Date.now() +
          (availability.status === 'stale' ? CALENDAR_ERROR_CACHE_TTL_MS : CALENDAR_CACHE_TTL_MS),
      });

      return availability;
    })
    .catch(async (error) => {
      console.warn(`iCal sync failed for ${propertyId}: ${describeErrorSafely(error)}`);

      const degradedAvailability: PropertyAvailability = cachedAvailability
        ? { ...cachedAvailability.data, status: 'stale' }
        : {
            blockedDates:
              error instanceof AllCalendarSourcesFailedError
                ? error.internalBlockedDates
                : await getInternalBlockedDates(propertyId),
            fetchedAtIso: null,
            status: 'error',
          };

      // Cache the degraded result briefly so a failing feed cannot make every request pay the
      // full fetch timeout again.
      availabilityCache.set(propertyId, {
        data: degradedAvailability,
        expiresAt: Date.now() + CALENDAR_ERROR_CACHE_TTL_MS,
      });

      return degradedAvailability;
    })
    .finally(() => {
      inflightAvailabilityRequests.delete(propertyId);
    });

  inflightAvailabilityRequests.set(propertyId, request);

  return request;
}

async function getAllPropertyAvailability() {
  const availabilityEntries = await Promise.all(
    BOOKABLE_PROPERTY_IDS.map(async (propertyId) => {
      const availability = await getPropertyAvailability(propertyId);

      return [propertyId, availability] as const;
    }),
  );

  return Object.fromEntries(availabilityEntries) as Record<BookablePropertyId, PropertyAvailability>;
}

export async function getBookablePropertyCalendarSnapshot() {
  const availabilityByProperty = await getAllPropertyAvailability();

  const blockedDatesByProperty = Object.fromEntries(
    BOOKABLE_PROPERTY_IDS.map((propertyId) => [
      propertyId,
      availabilityByProperty[propertyId].blockedDates,
    ]),
  ) as PropertyBlockedDatesMap;

  const availabilityStatusByProperty = Object.fromEntries(
    BOOKABLE_PROPERTY_IDS.map((propertyId) => [
      propertyId,
      availabilityByProperty[propertyId].status,
    ]),
  ) as PropertyAvailabilityStatusMap;

  return {
    blockedDatesByProperty,
    availabilityStatusByProperty,
  };
}
