import { NextResponse } from 'next/server';

import { getUnitAvailability } from '@/lib/airbnb-calendar';
import { getAvailabilityCacheControl, type AvailabilityByUnit } from '@/lib/availability';
import { BOOKABLE_PROPERTY_IDS } from '@/lib/bookable-properties';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Booked nights of each unit, for the calendars of the static pages. Dates only. */
export async function GET() {
  const entries = await Promise.all(
    BOOKABLE_PROPERTY_IDS.map(
      async (propertyId) => [propertyId, await getUnitAvailability(propertyId)] as const,
    ),
  );
  const units = Object.fromEntries(entries) as AvailabilityByUnit;

  return NextResponse.json(
    { units },
    { headers: { 'Cache-Control': getAvailabilityCacheControl(units) } },
  );
}
