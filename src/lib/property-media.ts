import type { BookablePropertyId } from '@/lib/bookable-properties';

/** Cover photo and capacity of each Or Hakerem listing (used by /properties and the hero date search). */
export const PROPERTY_MEDIA = {
  'penthouse-jacuzzi': {
    id: 'penthouse-jacuzzi' as const,
    image: '/penthouse/1-jacuzzi-angle.JPEG',
    maxGuests: 7,
    bedrooms: 3,
    bathrooms: 2,
    separateWc: true,
  },
  'cozy-studio': {
    id: 'cozy-studio' as const,
    image: '/studio/lit_angle_1.jpg',
    maxGuests: 4,
    bedrooms: 1,
    bathrooms: 1,
    separateWc: false,
  },
} satisfies Record<BookablePropertyId, { id: BookablePropertyId; image: string; maxGuests: number; bedrooms: number; bathrooms: number; separateWc: boolean }>;

export type PropertyMedia = (typeof PROPERTY_MEDIA)[BookablePropertyId];
