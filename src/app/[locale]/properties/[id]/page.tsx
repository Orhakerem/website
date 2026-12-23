import PropertyDetailsClient from './property-details-client';
import { BOOKABLE_PROPERTY_IDS, isBookablePropertyId } from '@/lib/bookable-properties';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  return BOOKABLE_PROPERTY_IDS.map((id) => ({ id }));
}

/** Static: the booked nights and the dates of the URL are read in the browser. */
export default function PropertyDetailsPage({ params }: { params: { id: string } }) {
  if (!isBookablePropertyId(params.id)) {
    notFound();
  }

  return <PropertyDetailsClient propertyId={params.id} />;
}
