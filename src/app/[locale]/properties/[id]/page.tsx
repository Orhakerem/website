import PropertyDetailsClient from './property-details-client';
import { getPropertyAvailability } from '@/lib/airbnb-calendar';
import { isBookablePropertyId } from '@/lib/bookable-properties';
import { sanitizeBookingDateRange } from '@/lib/booking-dates';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PropertyDetailsPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  if (!isBookablePropertyId(params.id)) {
    notFound();
  }

  const availability = await getPropertyAvailability(params.id);

  // Dates picked in the home hero search arrive as ?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD.
  // Past, malformed or unavailable dates are dropped rather than shown.
  const initialDateRange = sanitizeBookingDateRange(
    firstParam(searchParams?.checkIn),
    firstParam(searchParams?.checkOut),
    undefined,
    false,
    availability.blockedDates,
  );

  return (
    <PropertyDetailsClient
      propertyId={params.id}
      blockedDates={availability.blockedDates}
      availabilityStatus={availability.status}
      initialDateRange={initialDateRange}
    />
  );
}
