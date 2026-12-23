import {
  BOOKABLE_PROPERTY_IDS,
  type BookablePropertyId,
  type CalendarSyncStatus,
} from '@/lib/bookable-properties';
import { compareIsoDates, isIsoDateString } from '@/lib/booking-dates';

/**
 * What GET /api/availability sends and how the browser reads it. Rule everywhere: nights that are
 * absent, unreadable or too old are an error, never a free calendar.
 */

export const AVAILABILITY_ENDPOINT = '/api/availability';

/** Sent with a refused request, so that the page can say it in the visitor's language. */
export const AVAILABILITY_UNKNOWN_CODE = 'availability_unknown';

/** `blockedDates` only exists once the nights are known: a calendar cannot forget to check. */
export type CalendarAvailability =
  | { status: 'loading' }
  | { status: 'error' }
  | KnownAvailability;

export interface KnownAvailability {
  status: 'ready' | 'stale';
  blockedDates: readonly string[];
}

export type UnitAvailability = Exclude<CalendarAvailability, { status: 'loading' }>;
export type AvailabilityByUnit = Record<BookablePropertyId, UnitAvailability>;

/** Past this age, nights kept from before a feed failure are no longer shown. */
export const MAX_STALE_AGE_MS = 60 * 60 * 1000;

/** Added to the 25 minutes of server memory: 30 minutes at worst, as when the pages were dynamic. */
const CDN_MAX_AGE_SECONDS = 300;

/** For a calendar that is not about one unit: the nights are checked for each unit afterwards. */
export const NO_UNIT_AVAILABILITY: KnownAvailability = { status: 'ready', blockedDates: [] };

const ERROR: UnitAvailability = { status: 'error' };

export function isAvailabilityKnown(
  availability: CalendarAvailability,
): availability is KnownAvailability {
  return availability.status === 'ready' || availability.status === 'stale';
}

export function toUnitAvailability(
  source: { blockedDates: readonly string[]; fetchedAtIso: string | null; status: CalendarSyncStatus },
  now: number,
): UnitAvailability {
  // No date: these nights never had all their feeds, so a booked night may be missing.
  if (source.status === 'error' || !source.fetchedAtIso) {
    return ERROR;
  }

  if (source.status === 'stale' && !(now - Date.parse(source.fetchedAtIso) <= MAX_STALE_AGE_MS)) {
    return ERROR;
  }

  return { status: source.status, blockedDates: source.blockedDates };
}

/** Degraded answers already stay 60 s in the server's memory: the CDN must not add to that. */
export function getAvailabilityCacheControl(units: AvailabilityByUnit) {
  return Object.values(units).every((unit) => unit.status === 'ready')
    ? `public, max-age=0, s-maxage=${CDN_MAX_AGE_SECONDS}`
    : 'no-store';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseUnit(value: unknown): UnitAvailability {
  if (!isRecord(value) || (value.status !== 'ready' && value.status !== 'stale')) {
    return ERROR;
  }

  const { blockedDates } = value;

  if (
    !Array.isArray(blockedDates) ||
    !blockedDates.every((date) => typeof date === 'string' && isIsoDateString(date))
  ) {
    return ERROR;
  }

  // The date helpers expect them in order.
  return { status: value.status, blockedDates: [...blockedDates].sort(compareIsoDates) };
}

export function parseAvailabilityResponse(payload: unknown): AvailabilityByUnit {
  const units = isRecord(payload) && isRecord(payload.units) ? payload.units : {};

  return Object.fromEntries(
    BOOKABLE_PROPERTY_IDS.map((propertyId) => [propertyId, parseUnit(units[propertyId])]),
  ) as AvailabilityByUnit;
}
