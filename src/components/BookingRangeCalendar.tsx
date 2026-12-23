'use client';

import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  DayPicker,
  type DateRange,
  type Modifiers,
  type OnSelectHandler,
} from 'react-day-picker';
import { enUS as dayPickerEn, fr as dayPickerFr, he as dayPickerHe } from 'react-day-picker/locale';

import React, { useEffect, useMemo, useState } from 'react';

import CalendarPlaceholder from '@/components/CalendarPlaceholder';
import { useResponsiveCalendarLayout } from '@/hooks/useResponsiveCalendarLayout';
import {
  addNights,
  BUSINESS_TIME_ZONE,
  type BookingDateRange,
  compareIsoDates,
  createDateFromIso,
  formatIsoDate,
  getCalendarCellIso,
  getFirstBlockedDateAfter,
  getNightCount,
  getTodayIsoInTimeZone,
  sanitizeBookingDateRange,
} from '@/lib/booking-dates';
import { addMonthsUtc, isSameMonthUtc, startOfMonthUtc } from '@/lib/calendar-months';
import { isAvailabilityKnown, type CalendarAvailability } from '@/lib/availability';
import { isRtl, type Locale } from '@/i18n/config';
import { useLocale } from '@/i18n/useLocale';
import { bookingMessages, DISPLAY_LOCALE } from '@/i18n/messages/booking';

const DAY_PICKER_LOCALES: Record<Locale, typeof dayPickerEn> = {
  en: dayPickerEn,
  fr: dayPickerFr,
  he: dayPickerHe,
};

const CLASS_NAMES = {
  months: 'flex flex-col gap-6 md:flex-row md:gap-6',
  month: 'w-full max-w-[20rem] mx-auto space-y-3',
  month_caption: 'flex h-9 items-center justify-center',
  caption_label: 'font-head text-base font-semibold text-black',
  weekdays: 'grid grid-cols-7 gap-1',
  weekday: 'text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-black/45',
  week: 'grid grid-cols-7 gap-1',
  day: 'booking-calendar-day',
  day_button:
    'booking-calendar-day-button tap-reset flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/10 sm:h-11 sm:w-11',
  disabled: 'booking-calendar-disabled',
  outside: 'booking-calendar-outside',
  today: 'booking-calendar-today',
  selected: 'booking-calendar-selected',
  range_start: 'booking-calendar-range-start',
  range_middle: 'booking-calendar-range-middle',
  range_end: 'booking-calendar-range-end',
};

const NO_DATES: readonly string[] = [];

interface BookingRangeCalendarProps {
  value: BookingDateRange;
  onChange: (range: BookingDateRange) => void;
  onClearDates?: () => void;
  /** Required: until the booked nights are known, every date is blocked. */
  availability: CalendarAvailability;
  onRetryAvailability?: () => void;
  /** Mobile only: keep the grid hidden until a date field is tapped. */
  collapseOnMobile?: boolean;
  /** Upper limit for narrow containers; two months are shown from 768px otherwise. */
  maxMonths?: number;
}

type ActiveField = 'checkIn' | 'checkOut';

export default function BookingRangeCalendar({
  value,
  onChange,
  onClearDates,
  availability,
  onRetryAvailability,
  collapseOnMobile = false,
  maxMonths = 2,
}: BookingRangeCalendarProps) {
  const locale = useLocale();
  const t = bookingMessages[locale].calendar;
  const { rootRef, isBrowser, numberOfMonths } = useResponsiveCalendarLayout();
  const isKnown = isAvailabilityKnown(availability);
  const blockedDates = isKnown ? availability.blockedDates : NO_DATES;
  const todayIso = getTodayIsoInTimeZone();
  const todayMonth = useMemo(
    () => startOfMonthUtc(createDateFromIso(todayIso)),
    [todayIso],
  );
  const blockedDateSet = useMemo(() => new Set(blockedDates), [blockedDates]);
  // While the nights are unknown the chosen dates are kept as they are, and checked afterwards.
  const displayValue = useMemo(
    () =>
      isKnown
        ? sanitizeBookingDateRange(value.checkIn, value.checkOut, todayIso, false, blockedDates)
        : { checkIn: value.checkIn, checkOut: value.checkOut },
    [blockedDates, isKnown, todayIso, value.checkIn, value.checkOut],
  );
  const [activeField, setActiveField] = useState<ActiveField>(() =>
    value.checkIn ? 'checkOut' : 'checkIn',
  );
  /*
    On mobile the grid is rendered but hidden until the visitor taps Check-in or
    Check-out: expanded by default it costs a full screen before the name, email
    and phone fields are reachable. It also opens when dates arrive from the URL.
    Desktop is unaffected (CSS-only collapse).
  */
  const [calendarRevealed, setCalendarRevealed] = useState<boolean>(() => Boolean(value.checkIn));
  const [month, setMonth] = useState<Date>(() =>
    startOfMonthUtc(createDateFromIso(value.checkIn ?? todayIso)),
  );

  useEffect(() => {
    setMonth(startOfMonthUtc(createDateFromIso(displayValue.checkIn ?? todayIso)));
  }, [displayValue.checkIn, todayIso]);

  useEffect(() => {
    if (
      value.checkIn !== displayValue.checkIn ||
      value.checkOut !== displayValue.checkOut
    ) {
      onChange(displayValue);
    }
  }, [displayValue, onChange, value.checkIn, value.checkOut]);

  useEffect(() => {
    if (!displayValue.checkIn) {
      setActiveField('checkIn');
      return;
    }

    if (!displayValue.checkOut) {
      setActiveField('checkOut');
    }
  }, [displayValue.checkIn, displayValue.checkOut]);

  // Dates carried over from the hero search arrive after the first render.
  useEffect(() => {
    if (displayValue.checkIn) {
      setActiveField('checkOut');
      setCalendarRevealed(true);
    }
  }, [displayValue.checkIn]);

  const selectedRange = useMemo(() => {
    if (!displayValue.checkIn) {
      return undefined;
    }

    return {
      from: createDateFromIso(displayValue.checkIn),
      to: createDateFromIso(displayValue.checkOut ?? displayValue.checkIn),
    };
  }, [displayValue.checkIn, displayValue.checkOut]);
  const maxCheckOutIso = useMemo(() => {
    if (!displayValue.checkIn) {
      return null;
    }

    return getFirstBlockedDateAfter(displayValue.checkIn, blockedDates);
  }, [blockedDates, displayValue.checkIn]);

  // DayPicker only treats selected range as controlled when onSelect is defined.
  const keepDayPickerSelectionControlled: OnSelectHandler<DateRange | undefined> = () =>
    undefined;

  const handleFieldFocus = (field: ActiveField) => {
    setCalendarRevealed(true);

    if (field === 'checkOut' && !displayValue.checkIn) {
      setActiveField('checkIn');
      setMonth(todayMonth);
      return;
    }

    setActiveField(field);

    if (field === 'checkOut' && displayValue.checkIn) {
      setMonth(startOfMonthUtc(createDateFromIso(displayValue.checkIn)));
      return;
    }

    setMonth(startOfMonthUtc(createDateFromIso(displayValue.checkIn ?? todayIso)));
  };

  const handleDayClick = (date: Date, modifiers: Modifiers) => {
    if (!isKnown) {
      return;
    }

    const clickedIso = getCalendarCellIso(date);
    const clickedMonth = startOfMonthUtc(createDateFromIso(clickedIso));
    const isSelectedCheckIn = clickedIso === displayValue.checkIn;
    const isSelectedCheckOut = clickedIso === displayValue.checkOut;
    const isInsideSelectedRange = Boolean(
      displayValue.checkIn &&
        displayValue.checkOut &&
        compareIsoDates(clickedIso, displayValue.checkIn) > 0 &&
        compareIsoDates(clickedIso, displayValue.checkOut) < 0,
    );

    if (isSelectedCheckIn) {
      onChange({ checkIn: null, checkOut: null });
      onClearDates?.();
      setActiveField('checkIn');
      setMonth(clickedMonth);

      return;
    }

    if (isSelectedCheckOut && displayValue.checkIn) {
      onChange({ checkIn: displayValue.checkIn, checkOut: null });
      onClearDates?.();
      setActiveField('checkOut');
      setMonth(clickedMonth);

      return;
    }

    if (isInsideSelectedRange) {
      onChange({ checkIn: clickedIso, checkOut: null });
      onClearDates?.();
      setActiveField('checkOut');
      setMonth(clickedMonth);

      return;
    }

    if (modifiers.disabled) {
      return;
    }

    if (!displayValue.checkIn || activeField === 'checkIn') {
      const nextCheckOut =
        displayValue.checkOut && compareIsoDates(displayValue.checkOut, clickedIso) > 0
          ? displayValue.checkOut
          : addNights(clickedIso, 1);

      onChange({
        checkIn: clickedIso,
        checkOut: nextCheckOut,
      });
      setActiveField('checkOut');
      setMonth(startOfMonthUtc(createDateFromIso(clickedIso)));

      return;
    }

    if (compareIsoDates(clickedIso, displayValue.checkIn) <= 0) {
      onChange({
        checkIn: clickedIso,
        checkOut: addNights(clickedIso, 1),
      });
      setActiveField('checkOut');
      setMonth(startOfMonthUtc(createDateFromIso(clickedIso)));

      return;
    }

    onChange({
      checkIn: displayValue.checkIn,
      checkOut: clickedIso,
    });
  };

  const clearDates = () => {
    onChange({ checkIn: null, checkOut: null });
    onClearDates?.();
    setActiveField('checkIn');
    setMonth(todayMonth);
  };

  const goToPreviousMonth = () => {
    setMonth((currentMonth) => {
      const previousMonth = addMonthsUtc(currentMonth, -1);
      return previousMonth < todayMonth ? todayMonth : previousMonth;
    });
  };

  const goToNextMonth = () => {
    setMonth((currentMonth) => addMonthsUtc(currentMonth, 1));
  };

  const nights = getNightCount(displayValue);
  const hasSelection = Boolean(displayValue.checkIn && displayValue.checkOut);
  const canGoToPreviousMonth = !isSameMonthUtc(month, todayMonth);
  const canUseBlockedBoundaryAsCheckout = Boolean(
    displayValue.checkIn &&
      activeField === 'checkOut' &&
      maxCheckOutIso &&
      blockedDateSet.has(maxCheckOutIso),
  );
  const disabledDays = (date: Date) => {
    if (!isKnown) {
      return true;
    }

    const isoDate = getCalendarCellIso(date);
    const isSelectedDate = Boolean(
      isoDate === displayValue.checkIn ||
        isoDate === displayValue.checkOut ||
        (
          displayValue.checkIn &&
          displayValue.checkOut &&
          compareIsoDates(isoDate, displayValue.checkIn) > 0 &&
          compareIsoDates(isoDate, displayValue.checkOut) < 0
        ),
    );

    if (compareIsoDates(isoDate, todayIso) < 0) {
      return true;
    }

    if (isSelectedDate) {
      return false;
    }

    if (!displayValue.checkIn || activeField === 'checkIn') {
      return blockedDateSet.has(isoDate);
    }

    if (compareIsoDates(isoDate, displayValue.checkIn) <= 0) {
      return true;
    }

    if (maxCheckOutIso && compareIsoDates(isoDate, maxCheckOutIso) > 0) {
      return true;
    }

    return false;
  };
  const unavailableDays = (date: Date) => blockedDateSet.has(getCalendarCellIso(date));

  const checkInLabel = displayValue.checkIn
    ? formatIsoDate(displayValue.checkIn, DISPLAY_LOCALE[locale])
    : t.addDate;
  const checkOutLabel = displayValue.checkOut
    ? formatIsoDate(displayValue.checkOut, DISPLAY_LOCALE[locale])
    : t.addDate;
  const stayLabel = hasSelection ? t.nightsCount(nights) : '—';
  const navHintLabel =
    activeField === 'checkOut' && displayValue.checkIn ? t.pickCheckOut : t.pickCheckIn;
  const hintLabel = isKnown
    ? navHintLabel
    : availability.status === 'loading'
      ? t.availabilityLoading
      : null;

  return (
    <div ref={rootRef} className="w-full">
      <div className="overflow-hidden rounded-[14px] border border-primary/15 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        {availability.status === 'error' || availability.status === 'stale' ? (
          <div
            role="status"
            data-nosnippet
            className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-900"
          >
            <p>{availability.status === 'error' ? t.availabilityError : t.availabilityStale}</p>
            {availability.status === 'error' && onRetryAvailability ? (
              <button
                type="button"
                onClick={onRetryAvailability}
                className="tap-reset font-semibold underline underline-offset-4"
              >
                {t.availabilityRetry}
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="grid grid-cols-2 divide-x rtl:divide-x-reverse divide-primary/10 border-b border-primary/10 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => handleFieldFocus('checkIn')}
            aria-pressed={activeField === 'checkIn'}
            className={`tap-reset px-4 py-4 text-start transition sm:px-5 ${
              activeField === 'checkIn' ? 'bg-primary/[0.04]' : 'hover:bg-primary/[0.02]'
            }`}
          >
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-black/50">
              {t.checkIn}
            </span>
            <span className="mt-1.5 block font-head text-base font-semibold text-black sm:text-lg">
              {checkInLabel}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleFieldFocus('checkOut')}
            aria-pressed={activeField === 'checkOut'}
            className={`tap-reset px-4 py-4 text-start transition sm:px-5 ${
              activeField === 'checkOut' ? 'bg-primary/[0.04]' : 'hover:bg-primary/[0.02]'
            }`}
          >
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-black/50">
              {t.checkOut}
            </span>
            <span className="mt-1.5 block font-head text-base font-semibold text-black sm:text-lg">
              {checkOutLabel}
            </span>
          </button>

          <div className="col-span-2 border-t border-primary/10 px-4 py-4 sm:col-span-1 sm:border-t-0 sm:px-5">
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-black/50">
              {t.stay}
            </span>
            <span className="mt-1.5 block font-head text-base font-semibold text-black sm:text-lg">
              {stayLabel}
            </span>
          </div>
        </div>

        {canUseBlockedBoundaryAsCheckout ? (
          <p className="border-b border-primary/10 bg-cream/40 px-5 py-3 text-xs text-black/65">
            {t.blockedBoundaryNote}
          </p>
        ) : null}

        <div
          className="booking-calendar-panel px-3 pt-4 pb-2 sm:px-6 sm:pt-6"
          // data-revealed may already have been set by CalendarPlaceholder.
          suppressHydrationWarning
          data-collapsible={collapseOnMobile ? 'true' : 'false'}
          data-revealed={calendarRevealed ? 'true' : 'false'}
          aria-busy={availability.status === 'loading'}
        >
          <div className="mb-3 flex items-center justify-between px-1 sm:mb-4">
            <p
              data-nosnippet={isKnown ? undefined : ''}
              className="text-xs font-medium uppercase tracking-[0.18em] text-black/55"
            >
              {hintLabel}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goToPreviousMonth}
                disabled={!canGoToPreviousMonth}
                aria-label={t.prevMonthAria}
                className="tap-reset inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/15 bg-white text-black transition hover:bg-cream/60 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={goToNextMonth}
                aria-label={t.nextMonthAria}
                className="tap-reset inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/15 bg-white text-black transition hover:bg-cream/60"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </div>

          {isBrowser ? (
            <DayPicker
              mode="range"
              locale={DAY_PICKER_LOCALES[locale]}
              dir={isRtl(locale) ? 'rtl' : 'ltr'}
              month={month}
              onMonthChange={(nextMonth) => setMonth(startOfMonthUtc(createDateFromIso(getCalendarCellIso(nextMonth))))}
              onDayClick={handleDayClick}
              onSelect={keepDayPickerSelectionControlled}
              selected={selectedRange}
              numberOfMonths={Math.min(numberOfMonths, maxMonths)}
              pagedNavigation
              showOutsideDays
              timeZone={BUSINESS_TIME_ZONE}
              defaultMonth={todayMonth}
              startMonth={todayMonth}
              hideNavigation
              disabled={disabledDays}
              modifiers={{
                unavailable: unavailableDays,
              }}
              modifiersClassNames={{
                unavailable: 'booking-calendar-unavailable',
              }}
              className="booking-calendar-root w-full"
              classNames={CLASS_NAMES}
            />
          ) : (
            <CalendarPlaceholder
              className="booking-calendar-root w-full"
              classNames={CLASS_NAMES}
              maxMonths={maxMonths}
            />
          )}
        </div>

        {hasSelection ? (
          <div className="flex items-center justify-end border-t border-primary/10 bg-cream/40 px-5 py-3">
            <button
              type="button"
              onClick={clearDates}
              className="tap-reset inline-flex items-center gap-1.5 text-sm font-semibold text-black underline underline-offset-4 decoration-black/30 hover:decoration-black"
            >
              <X className="h-3.5 w-3.5" />
              {t.clearDates}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
