import type { BookablePropertyId, CalendarSyncStatus } from '@/lib/bookable-properties';
import { compareIsoDates } from '@/lib/booking-dates';
import { parseBlockedDatesFromCalendar } from '@/lib/calendar-ical';
import { readWithRetry } from '@/lib/read-with-retry';

/**
 * Pure (no `server-only`) so it can be unit-tested with a fake fetch. `airbnb-calendar.ts` wires it
 * to the real fetch, the cache and the old back-office blocks.
 */

export const CRM_ICAL_ENV_VARS: Record<BookablePropertyId, string> = {
  'penthouse-jacuzzi': 'CRM_ICAL_URL_PENTHOUSE_JACUZZI',
  'cozy-studio': 'CRM_ICAL_URL_COZY_STUDIO',
};

export type CalendarSourceKind = 'ota' | 'crm';

export interface CalendarSource {
  kind: CalendarSourceKind;
  url: string;
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

/** The CRM feed address is a private capability: https only, anything else is ignored. */
export function getCrmIcalUrl(
  propertyId: BookablePropertyId,
  env: Record<string, string | undefined> = process.env,
): string | null {
  const raw = env[CRM_ICAL_ENV_VARS[propertyId]]?.trim();

  if (!raw) {
    return null;
  }

  try {
    const parsed = new URL(raw);

    return parsed.protocol === 'https:' && parsed.hostname ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function getCalendarSources(
  propertyId: BookablePropertyId,
  otaUrls: readonly string[],
  env: Record<string, string | undefined> = process.env,
): CalendarSource[] {
  const sources: CalendarSource[] = otaUrls.map((url) => ({ kind: 'ota', url }));
  const crmUrl = getCrmIcalUrl(propertyId, env);

  if (crmUrl) {
    sources.push({ kind: 'crm', url: crmUrl });
  }

  return sources;
}

/** Safe label for logs: the source's kind and host, never its path or query (private tokens). */
export function describeCalendarSource(source: CalendarSource) {
  let host = 'invalid-url';

  try {
    host = new URL(source.url).host;
  } catch {
    // keep the placeholder
  }

  return `${source.kind}@${host}`;
}

/** An error message with any URL removed, so a failing fetch cannot leak a feed address. */
export function describeErrorSafely(error: unknown) {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);

  return message.replace(/https?:\/\/\S+/gi, '[url]');
}

async function fetchBlockedDatesFromUrl(
  icalUrl: string,
  signal: AbortSignal,
  fetchImpl: FetchLike = fetch,
) {
  const response = await fetchImpl(icalUrl, {
    cache: 'no-store',
    headers: {
      Accept: 'text/calendar, text/plain;q=0.9, */*;q=0.1',
      'Accept-Language': 'en-US,en;q=0.9',
      'User-Agent': 'OrHakeremCalendarSync/1.0 (+https://www.orhakerem.com)',
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`iCal request failed with status ${response.status}`);
  }

  const calendarText = await response.text();

  if (!calendarText.includes('BEGIN:VCALENDAR')) {
    throw new Error('iCal response did not contain a VCALENDAR payload');
  }

  return parseBlockedDatesFromCalendar(calendarText);
}

/**
 * Thrown when every iCal source for a property is unreachable. It carries the internal blocks so
 * the degraded response can still close dates the owner deliberately blocked.
 */
export class AllCalendarSourcesFailedError extends Error {
  readonly internalBlockedDates: string[];

  constructor(propertyId: BookablePropertyId, internalBlockedDates: string[]) {
    super(`All iCal sources failed for ${propertyId}`);
    this.name = 'AllCalendarSourcesFailedError';
    this.internalBlockedDates = internalBlockedDates;
  }
}

export async function mergeCalendarSources(options: {
  propertyId: BookablePropertyId;
  sources: readonly CalendarSource[];
  /** `null`: the owner's blocks could not be read. Counts as a failed source. */
  internalBlockedDates: readonly string[] | null | Promise<readonly string[] | null>;
  fetchImpl?: FetchLike;
  warn?: (message: string) => void;
  retryPauseMs?: number;
}) {
  const { propertyId, sources } = options;
  const warn = options.warn ?? ((message: string) => console.warn(message));
  const [results, ownerBlockedDates] = await Promise.all([
    Promise.allSettled(
      sources.map((source) =>
        readWithRetry(
          (signal) => fetchBlockedDatesFromUrl(source.url, signal, options.fetchImpl),
          { pauseMs: options.retryPauseMs },
        ),
      ),
    ),
    options.internalBlockedDates,
  ]);

  const internalBlockedDates = ownerBlockedDates ?? [];
  const mergedBlockedDates = new Set<string>();
  let hasFailure = ownerBlockedDates === null;

  for (const [index, result] of results.entries()) {
    if (result.status === 'fulfilled') {
      for (const blockedDate of result.value) {
        mergedBlockedDates.add(blockedDate);
      }
    } else {
      hasFailure = true;
      warn(
        `iCal sync failed for ${propertyId} (${describeCalendarSource(sources[index])}): ${describeErrorSafely(result.reason)}`,
      );
    }
  }

  // The CRM feed is an addition, never a substitute: when every channel feed (Airbnb, Booking.com)
  // failed, the old path applies whatever the CRM returned. A unit with no channel feed at all
  // keeps its previous behaviour too (it threw, since `every` over an empty list is true).
  const channelResults = results.filter((_, index) => sources[index].kind === 'ota');

  if (channelResults.every((result) => result.status === 'rejected')) {
    throw new AllCalendarSourcesFailedError(propertyId, [...internalBlockedDates]);
  }

  for (const blockedDate of internalBlockedDates) {
    mergedBlockedDates.add(blockedDate);
  }

  return {
    blockedDates: Array.from(mergedBlockedDates).sort(compareIsoDates),
    status: hasFailure ? ('stale' as const) : ('ready' as const),
  };
}

export interface PropertyAvailability {
  blockedDates: string[];
  /** When these nights last had every feed; null when one of them was never read. */
  fetchedAtIso: string | null;
  status: CalendarSyncStatus;
}

/**
 * A result built without all its feeds must never replace known nights: keep them too (a superset,
 * so nothing is wrongly freed), with their own date, until a full refresh.
 */
export function resolveMergedAvailability(
  merged: { blockedDates: string[]; status: 'ready' | 'stale' },
  previous: PropertyAvailability | undefined,
  nowIso: string,
): PropertyAvailability {
  if (merged.status === 'ready') {
    return { ...merged, fetchedAtIso: nowIso };
  }

  return {
    blockedDates: Array.from(
      new Set([...(previous?.blockedDates ?? []), ...merged.blockedDates]),
    ).sort(compareIsoDates),
    fetchedAtIso: previous?.fetchedAtIso ?? null,
    status: 'stale',
  };
}

/** Every channel feed failed. An earlier `error` holds no nights: it must stay one. */
export function resolveFailedAvailability(
  previous: PropertyAvailability | undefined,
  internalBlockedDates: string[],
): PropertyAvailability {
  return previous && previous.status !== 'error'
    ? { ...previous, status: 'stale' }
    : { blockedDates: internalBlockedDates, fetchedAtIso: null, status: 'error' };
}
