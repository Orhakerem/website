import { localizePath, type Locale } from '@/i18n/config';
import { propertiesMessages } from '@/i18n/messages/properties';
import { BEACH45 } from '@/lib/beach45';
import {
  BOOKABLE_PROPERTY_IDS,
  getBookablePropertyListingId,
  type BookablePropertyId,
  type CalendarSyncStatus,
} from '@/lib/bookable-properties';
import { addNights, compareIsoDates } from '@/lib/booking-dates';
import { PROPERTY_MEDIA } from '@/lib/property-media';

/*
 * Date search behind the home hero: which homes are free for a stay and what
 * the whole stay costs.
 *
 * - Or Hakerem listings: availability from their iCal feeds + owner blocks
 *   (airbnb-calendar), total from the pricing engine — both computed here.
 * - 45Beach studios: taken from 45beach.com's own /api/stay-search, which is
 *   the source of truth for their data and prices. Its `href` already carries
 *   ?checkin=&checkout=, which prefills the 45Beach booking form.
 *
 * Kept free of server-only imports: the data sources are injected (see
 * src/app/api/stay-search/route.ts) so the logic stays unit-testable.
 */

export type StayAvailability = 'available' | 'unconfirmed' | 'on_request';

export interface StayResult {
  id: string;
  brand: 'orhakerem' | '45beach';
  name: string;
  image: string;
  guests: number;
  href: string;
  external: boolean;
  availability: StayAvailability;
  /** Whole stay, cleaning fee included. Null when the price is on request. */
  total: number | null;
  currency: string;
}

export interface StaySearchResponse {
  checkIn: string;
  checkOut: string;
  nights: number;
  results: StayResult[];
}

export interface StaySearchDeps {
  getAvailability: (
    propertyId: BookablePropertyId,
  ) => Promise<{ blockedDates: readonly string[]; status: CalendarSyncStatus }>;
  getPrice: (input: {
    listingId: string;
    checkIn: string;
    checkOut: string;
  }) => Promise<{ total_price: number; currency: string }>;
  fetch45Beach: (locale: Locale, checkIn: string, checkOut: string) => Promise<StaySearchResponse | null>;
}

export function getStayNights(checkIn: string, checkOut: string) {
  const nights: string[] = [];
  for (let night = checkIn; compareIsoDates(night, checkOut) < 0; night = addNights(night, 1)) {
    nights.push(night);
  }
  return nights;
}

function absolute45BeachUrl(path: string) {
  return /^https?:\/\//.test(path) ? path : `${BEACH45.site}${path.startsWith('/') ? '' : '/'}${path}`;
}

async function searchOrHakerem(
  locale: Locale,
  checkIn: string,
  checkOut: string,
  nights: string[],
  deps: StaySearchDeps,
) {
  const cards = propertiesMessages[locale].cards;
  const query = `?${new URLSearchParams({ checkIn, checkOut })}`;

  return Promise.all(
    BOOKABLE_PROPERTY_IDS.map(async (propertyId): Promise<StayResult | null> => {
      const [availability, price] = await Promise.all([
        deps.getAvailability(propertyId).catch(() => null),
        deps
          .getPrice({ listingId: getBookablePropertyListingId(propertyId), checkIn, checkOut })
          .catch(() => null),
      ]);

      const blocked = new Set(availability?.blockedDates ?? []);
      if (nights.some((night) => blocked.has(night))) {
        return null;
      }

      const media = PROPERTY_MEDIA[propertyId];
      return {
        id: propertyId,
        brand: 'orhakerem',
        name: cards[propertyId].title,
        image: media.image,
        guests: media.maxGuests,
        href: `${localizePath(locale, `/properties/${propertyId}`)}${query}`,
        external: false,
        availability: availability?.status === 'ready' ? 'available' : 'unconfirmed',
        total: price?.total_price ?? null,
        currency: price?.currency ?? 'ILS',
      };
    }),
  );
}

async function search45Beach(locale: Locale, checkIn: string, checkOut: string, deps: StaySearchDeps) {
  const data = await deps.fetch45Beach(locale, checkIn, checkOut).catch(() => null);
  if (!data || !Array.isArray(data.results)) {
    return [];
  }

  return data.results
    .filter((result) => result.brand === '45beach')
    .map(
      (result): StayResult => ({
        ...result,
        image: absolute45BeachUrl(result.image),
        href: absolute45BeachUrl(result.href),
        external: true,
      }),
    );
}

function byPrice(a: StayResult, b: StayResult) {
  if (a.total === null && b.total === null) return 0;
  if (a.total === null) return 1;
  if (b.total === null) return -1;
  return a.total - b.total;
}

export async function searchStays(
  locale: Locale,
  checkIn: string,
  checkOut: string,
  deps: StaySearchDeps,
): Promise<StaySearchResponse> {
  const nights = getStayNights(checkIn, checkOut);

  const [orHakerem, beach45] = await Promise.all([
    searchOrHakerem(locale, checkIn, checkOut, nights, deps),
    search45Beach(locale, checkIn, checkOut, deps),
  ]);

  const ohkResults = orHakerem.filter((result): result is StayResult => result !== null).sort(byPrice);

  return {
    checkIn,
    checkOut,
    nights: nights.length,
    // Or Hakerem first (this is its site), then the 45Beach studios, each cheapest first.
    results: [...ohkResults, ...beach45.sort(byPrice)],
  };
}
