'use client';

import { useEffect, useState } from 'react';

import {
  CONSENT_CHANGED_EVENT,
  CONSENT_STORAGE_KEY,
  EMPTY_CONSENT_PREFERENCES,
  LEGACY_CONSENT_STORAGE_KEY,
  resolveConsent,
  type ConsentPreferences,
} from '@/lib/consent';

/**
 * Read-only view of the visitor's current consent. It never writes consent:
 * CookieConsent owns the choice and fires `cookie-consent-changed`.
 * Returns null until the stored choice has been read in the browser.
 */
export function useConsentPreferences(): ConsentPreferences | null {
  const [preferences, setPreferences] = useState<ConsentPreferences | null>(null);

  useEffect(() => {
    const read = () => {
      try {
        setPreferences(
          resolveConsent(
            localStorage.getItem(CONSENT_STORAGE_KEY),
            localStorage.getItem(LEGACY_CONSENT_STORAGE_KEY),
          ).preferences,
        );
      } catch {
        // Storage unavailable: no consent.
        setPreferences(EMPTY_CONSENT_PREFERENCES);
      }
    };
    read();

    const onChange = (event: Event) =>
      setPreferences((event as CustomEvent<ConsentPreferences>).detail);
    const onStorage = (event: StorageEvent) => {
      if (event.key === CONSENT_STORAGE_KEY) read();
    };
    window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return preferences;
}
