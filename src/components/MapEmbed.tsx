'use client';

import { useEffect, useRef, useState } from 'react';

import { useConsentPreferences } from '@/components/useConsentPreferences';
import type { Locale } from '@/i18n/config';
import { useLocale } from '@/i18n/useLocale';
import { homeMessages } from '@/i18n/messages/home';
import { ALLOW_MAPS_EVENT } from '@/lib/consent';

// Head start before the map enters the viewport.
const PRELOAD_MARGIN = '400px 0px';
const ACTIVITY_EVENTS = ['scroll', 'pointermove', 'touchstart', 'keydown'] as const;

// Google expects its legacy "iw" code for Hebrew.
const GOOGLE_LANGUAGE: Record<Locale, string> = { en: 'en', fr: 'fr', he: 'iw' };

/**
 * Official embed of the Or Hakerem Google Business Profile (Google Maps >
 * Share > Embed a map). `0x9a4eedbcd8487ff5` is the hexadecimal form of the
 * cid in GOOGLE_BUSINESS_PROFILE_URL; only the language is made dynamic.
 */
function getMapUrl(locale: Locale) {
  const language = GOOGLE_LANGUAGE[locale];
  return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3380.9692733029055!2d34.766674!3d32.07007980000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151d4d5dd1fb47c9%3A0x9a4eedbcd8487ff5!2sOr%20Hakerem!5e0!3m2!1s${language}!2sil!4v1797337948073!5m2!1s${language}!2sil`;
}

/**
 * Mounts the Google Maps iframe by itself, without costing the page load:
 *
 * 1. Wait for the first sign of activity. On phones the map sits right below
 *    the first screen, so proximity alone would load it during startup.
 * 2. Then wait until the map is close to the viewport. Native `loading="lazy"`
 *    starts fetching thousands of pixels ahead, which is too early here.
 *
 * Google is only contacted with the visitor's consent ("Google Maps" in the
 * cookie banner); otherwise the box offers to allow the map. Its fixed height
 * prevents any layout shift.
 */
export default function MapEmbed() {
  const locale = useLocale();
  const t = homeMessages[locale].map;
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const preferences = useConsentPreferences();
  const isAllowed = preferences?.maps === true;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: PRELOAD_MARGIN },
    );

    const stopListening = () =>
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, startObserving));
    const startObserving = () => {
      stopListening();
      observer.observe(container);
    };

    if (window.scrollY > 0) {
      // Already scrolled: restored position or in-page anchor.
      startObserving();
    } else {
      ACTIVITY_EVENTS.forEach((event) =>
        window.addEventListener(event, startObserving, { passive: true }),
      );
    }

    return () => {
      stopListening();
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-white"
      style={{ height: '450px', minHeight: '400px' }}
    >
      {/* Sits behind the iframe until Google paints the map over it */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-primary/10 px-6 text-center">
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-primary/70"
          aria-hidden="true"
        >
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        {preferences && !isAllowed && (
          <>
            <p className="max-w-xs text-sm leading-relaxed text-black/70">{t.consentNotice}</p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(ALLOW_MAPS_EVENT))}
              className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
            >
              {t.allow}
            </button>
          </>
        )}
      </div>
      {isAllowed && isNear && (
        <iframe
          src={getMapUrl(locale)}
          width="100%"
          height="100%"
          className="absolute inset-0"
          style={{ border: 0 }}
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          title={t.iframeTitle}
        />
      )}
    </div>
  );
}
