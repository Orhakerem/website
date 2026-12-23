'use client';

import { X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import BookingRangeCalendar from '@/components/BookingRangeCalendar';
import LiquidGlassCTA from '@/components/LiquidGlassCTA';
import { homeMessages, type HomeMessages } from '@/i18n/messages/home';
import { useLocale } from '@/i18n/useLocale';
import { NO_UNIT_AVAILABILITY } from '@/lib/availability';
import type { BookingDateRange } from '@/lib/booking-dates';
import type { StayResult, StaySearchResponse } from '@/lib/stay-search';

const INTL_LOCALES = { en: 'en-GB', fr: 'fr-FR', he: 'he-IL' } as const;
/** Picking a check-in sets a 1-night stay at once; wait a moment so the check-out click lands first. */
const SEARCH_DEBOUNCE_MS = 450;

type SearchState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'done'; data: StaySearchResponse };

type SearchMessages = HomeMessages['search'];

/**
 * Hero « Check availability »: a dialog with the booking calendar that lists
 * every apartment free on those dates (Or Hakerem + 45Beach studios) with the
 * total price of the stay. Each result opens the listing with the dates filled in.
 */
export default function HeroDateSearch({ label }: { label: string }) {
  const locale = useLocale();
  const s = homeMessages[locale].search;
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [range, setRange] = useState<BookingDateRange>({ checkIn: null, checkOut: null });
  const [state, setState] = useState<SearchState>({ kind: 'idle' });

  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => setMounted(true), []);

  const search = useCallback(
    async (checkIn: string, checkOut: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setState({ kind: 'loading' });
      try {
        const qs = new URLSearchParams({ check_in: checkIn, check_out: checkOut, locale });
        const res = await fetch(`/api/stay-search?${qs}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        setState({ kind: 'done', data: (await res.json()) as StaySearchResponse });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') setState({ kind: 'error' });
      }
    },
    [locale],
  );

  useEffect(() => {
    if (!open) return;
    const { checkIn, checkOut } = range;
    if (!checkIn || !checkOut) {
      abortRef.current?.abort();
      setState({ kind: 'idle' });
      return;
    }
    const timer = window.setTimeout(() => void search(checkIn, checkOut), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [open, range, search]);

  const close = useCallback(() => {
    abortRef.current?.abort();
    setOpen(false);
    requestAnimationFrame(() => triggerRef.current?.querySelector<HTMLElement>('button')?.focus());
  }, []);

  // Scroll lock, focus on open, Escape and a simple focus trap.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  const money = useMemo(() => {
    const cache = new Map<string, Intl.NumberFormat>();
    return (amount: number, currency: string) => {
      let format = cache.get(currency);
      if (!format) {
        format = new Intl.NumberFormat(INTL_LOCALES[locale], { style: 'currency', currency, maximumFractionDigits: 0 });
        cache.set(currency, format);
      }
      return format.format(amount);
    };
  }, [locale]);

  const dialog = (
    <div
      className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={close}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="hero-date-search-title"
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-cream p-5 text-start shadow-2xl sm:max-w-3xl sm:rounded-3xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="hero-date-search-title" className="font-head text-2xl font-bold text-black sm:text-3xl">
              {s.title}
            </h2>
            <p className="mt-2 max-w-xl font-body text-[15px] leading-relaxed text-black/75">{s.intro}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label={s.close}
            className="tap-reset inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-white text-black transition hover:bg-white/70"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          {/* The search itself checks each apartment's nights. */}
          <BookingRangeCalendar
            value={range}
            onChange={setRange}
            availability={NO_UNIT_AVAILABILITY}
          />
        </div>

        <div aria-live="polite" className="mt-6">
          {state.kind === 'loading' && (
            <p className="flex items-center gap-3 text-[15px] text-black/75">
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-primary/25 border-t-primary"
              />
              {s.loading}
            </p>
          )}
          {state.kind === 'error' && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[15px] text-black">{s.error}</p>
              {range.checkIn && range.checkOut && (
                <button
                  type="button"
                  onClick={() => void search(range.checkIn!, range.checkOut!)}
                  className="tap-reset rounded-full border border-primary/25 bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-white/70"
                >
                  {s.retry}
                </button>
              )}
            </div>
          )}
          {state.kind === 'done' && (
            <>
              <p className="text-sm font-semibold text-black">
                {s.found(state.data.results.length)} · {s.nights(state.data.nights)}
              </p>
              {state.data.results.length === 0 ? (
                <p className="mt-3 text-[15px] text-black/75">{s.none}</p>
              ) : (
                <ul className="mt-4 grid gap-3">
                  {state.data.results.map((result) => (
                    <ResultRow
                      key={`${result.brand}:${result.id}`}
                      result={result}
                      nights={state.data.nights}
                      money={money}
                      s={s}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div ref={triggerRef} className="contents">
        <LiquidGlassCTA onClick={() => setOpen(true)}>{label}</LiquidGlassCTA>
      </div>
      {open && mounted && createPortal(dialog, document.body)}
    </>
  );
}

/** A 45Beach photo may not have its resized copies yet: show the original then. */
function ResultPhoto({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="96px"
      className="object-cover"
      unoptimized={failed}
      onError={() => setFailed(true)}
    />
  );
}

function ResultRow({
  result,
  nights,
  money,
  s,
}: {
  result: StayResult;
  nights: number;
  money: (amount: number, currency: string) => string;
  s: SearchMessages;
}) {
  const ctaLabel = result.total === null ? s.request : s.book;
  const ctaClass =
    'tap-reset inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-light';

  return (
    <li className="flex flex-col gap-4 rounded-2xl bg-white p-3 ring-1 ring-primary/10 sm:flex-row sm:items-center sm:p-4">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="relative h-[72px] w-24 shrink-0 overflow-hidden rounded-lg bg-cream">
          <ResultPhoto src={result.image} />
        </div>
        <div className="min-w-0">
          {result.brand === '45beach' && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-tertiary">{s.beach45Badge}</p>
          )}
          <p className="font-head font-semibold leading-snug text-black">{result.name}</p>
          <p className="mt-0.5 text-[13px] text-black/65">
            {s.guests(result.guests)}
            {result.availability === 'unconfirmed' && <> · {s.unconfirmed}</>}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="text-start sm:text-end">
          {result.total === null ? (
            <p className="text-[15px] font-semibold text-black">{s.onRequest}</p>
          ) : (
            <>
              <p className="font-head text-xl font-bold leading-none text-black">{money(result.total, result.currency)}</p>
              <p className="mt-1 text-[12px] text-black/65">
                {s.total} · {s.nights(nights)} · {s.feesIncluded}
              </p>
            </>
          )}
        </div>
        {result.external ? (
          <a href={result.href} target="_blank" rel="noopener" className={ctaClass}>
            {ctaLabel}
            <span className="sr-only"> {s.opensNewTab}</span>
          </a>
        ) : (
          <Link href={result.href} className={ctaClass}>
            {ctaLabel}
          </Link>
        )}
      </div>
    </li>
  );
}
