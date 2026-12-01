import { NextResponse } from 'next/server';
import { z } from 'zod';

import { LOCALES, type Locale } from '@/i18n/config';
import { getPropertyAvailability } from '@/lib/airbnb-calendar';
import { BEACH45 } from '@/lib/beach45';
import {
  addNights,
  compareIsoDates,
  getTodayIsoInTimeZone,
  ISO_DATE_REGEX,
  isIsoDateString,
} from '@/lib/booking-dates';
import { getPricingBreakdown } from '@/lib/pricing-engine';
import { searchStays, type StaySearchDeps, type StaySearchResponse } from '@/lib/stay-search';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_NIGHTS = 60;
const BEACH45_TIMEOUT_MS = 10 * 1000;
const BEACH45_CACHE_TTL_MS = 10 * 60 * 1000;

const isoDate = z.string().regex(ISO_DATE_REGEX).refine(isIsoDateString, 'Invalid calendar date');

const querySchema = z
  .object({
    check_in: isoDate,
    check_out: isoDate,
    locale: z.enum(LOCALES).default('en'),
  })
  .superRefine((query, ctx) => {
    if (compareIsoDates(query.check_in, getTodayIsoInTimeZone()) < 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['check_in'], message: 'check_in cannot be in the past' });
    }
    if (compareIsoDates(query.check_out, query.check_in) <= 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['check_out'], message: 'check_out must be after check_in' });
    } else if (compareIsoDates(query.check_out, addNights(query.check_in, MAX_NIGHTS)) > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['check_out'],
        message: `stays are limited to ${MAX_NIGHTS} nights`,
      });
    }
  });

/* 45beach.com answers for its own studios; cached per (locale, dates). */
const beach45Cache = new Map<string, { data: StaySearchResponse; expiresAt: number }>();

async function fetch45Beach(locale: Locale, checkIn: string, checkOut: string) {
  const key = `${locale}:${checkIn}:${checkOut}`;
  const cached = beach45Cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const params = new URLSearchParams({ check_in: checkIn, check_out: checkOut, locale });
    const res = await fetch(`${BEACH45.site}/api/stay-search?${params}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(BEACH45_TIMEOUT_MS),
    });
    if (!res.ok) {
      throw new Error(`45beach stay-search ${res.status}`);
    }
    const data = (await res.json()) as StaySearchResponse;
    beach45Cache.set(key, { data, expiresAt: Date.now() + BEACH45_CACHE_TTL_MS });
    return data;
  } catch (error) {
    console.warn('[stay-search] 45Beach search failed:', error instanceof Error ? error.message : error);
    return null;
  }
}

const deps: StaySearchDeps = {
  getAvailability: getPropertyAvailability,
  getPrice: getPricingBreakdown,
  fetch45Beach,
};

/** GET /api/stay-search?check_in=YYYY-MM-DD&check_out=YYYY-MM-DD&locale=fr */
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = querySchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'invalid request' }, { status: 400 });
  }

  const { locale, check_in, check_out } = parsed.data;
  const data = await searchStays(locale, check_in, check_out, deps);
  return NextResponse.json(data, { headers: { 'Cache-Control': 'private, max-age=60' } });
}
