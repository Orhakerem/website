import 'server-only';

import {
  isAvailabilityKnown,
  toUnitAvailability,
  type UnitAvailability,
} from '@/lib/availability';
import {
  BOOKABLE_PROPERTIES,
  BOOKABLE_PROPERTY_IDS,
  type BookablePropertyId,
  type PropertyAvailabilityStatusMap,
  type PropertyBlockedDatesMap,
} from '@/lib/bookable-properties';
import {
  AllCalendarSourcesFailedError,
  describeErrorSafely,
  getCalendarSources,
  mergeCalendarSources,
  resolveFailedAvailability,
  resolveMergedAvailability,
  type PropertyAvailability,
} from '@/lib/calendar-sources';

// With the 5 minutes of /api/availability in the CDN, booked nights are 30 minutes old at worst.
const CALENDAR_CACHE_TTL_MS = 25 * 60 * 1000;
const CALENDAR_ERROR_CACHE_TTL_MS = 60 * 1000;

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
    const { fetchOwnerBlockedDates } = await import('./admin-calendar');

    return await fetchOwnerBlockedDates(propertyId);
  } catch (error) {
    console.warn(`Owner blocks not read for ${propertyId}: ${describeErrorSafely(error)}`);

    return null;
  }
}

async function refreshPropertyAvailability(propertyId: BookablePropertyId): Promise<PropertyAvailability> {
  const sources = getCalendarSources(propertyId, BOOKABLE_PROPERTIES[propertyId].icalUrls);
  const merged = await mergeCalendarSources({
    propertyId,
    sources,
    internalBlockedDates: getInternalBlockedDates(propertyId),
  });

  return resolveMergedAvailability(
    merged,
    availabilityCache.get(propertyId)?.data,
    new Date().toISOString(),
  );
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

      const degradedAvailability = resolveFailedAvailability(
        cachedAvailability?.data,
        error instanceof AllCalendarSourcesFailedError
          ? error.internalBlockedDates
          : ((await getInternalBlockedDates(propertyId)) ?? []),
      );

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

/** What visitors may rely on, in the calendars and when they submit: see `toUnitAvailability`. */
export async function getUnitAvailability(propertyId: BookablePropertyId): Promise<UnitAvailability> {
  return toUnitAvailability(await getPropertyAvailability(propertyId), Date.now());
}

/**
 * Last check before a request is saved; `null` when the nights are not fully known. The owner's
 * blocks are read again: the ones in memory can be 25 minutes old.
 */
export async function getBlockedDatesAtSubmit(
  propertyId: BookablePropertyId,
): Promise<ReadonlySet<string> | null> {
  const [availability, ownerBlockedDates] = await Promise.all([
    getUnitAvailability(propertyId),
    getInternalBlockedDates(propertyId),
  ]);

  return isAvailabilityKnown(availability) && ownerBlockedDates
    ? new Set([...availability.blockedDates, ...ownerBlockedDates])
    : null;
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
