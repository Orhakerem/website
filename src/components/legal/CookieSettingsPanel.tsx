'use client';

import { useConsentPreferences } from '@/components/useConsentPreferences';
import { commonMessages } from '@/i18n/messages/common';
import { useLocale } from '@/i18n/useLocale';
import { EMPTY_CONSENT_PREFERENCES, OPEN_CONSENT_SETTINGS_EVENT } from '@/lib/consent';

/**
 * Read-only view of the visitor's current consent, for /cookies. It never
 * writes consent itself: the button opens the existing CookieConsent dialog,
 * and the view follows the `cookie-consent-changed` event it fires.
 */
export default function CookieSettingsPanel() {
  const locale = useLocale();
  const t = commonMessages[locale].cookies;
  const prefs = useConsentPreferences() ?? EMPTY_CONSENT_PREFERENCES;

  const row = (label: string, on: boolean) => (
    <li className="flex items-center justify-between gap-4 border-b border-primary/10 py-3 last:border-0">
      <span className="text-black/80">{label}</span>
      <span
        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
          on ? 'bg-secondary/25 text-black' : 'bg-black/[0.06] text-black/60'
        }`}
      >
        {on ? t.page.enabled : t.page.disabled}
      </span>
    </li>
  );

  return (
    <div className="rounded-2xl border border-secondary/20 bg-cream p-6 md:p-8">
      <h3 className="font-head text-2xl font-semibold text-black">{t.page.current}</h3>
      <ul className="mt-4">
        {row(t.necessaryTitle, true)}
        {row(t.analyticsTitle, prefs.analytics)}
        {row(t.marketingTitle, prefs.marketing)}
        {row(t.mapsTitle, prefs.maps)}
      </ul>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_SETTINGS_EVENT))}
        className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-light"
      >
        {t.page.open}
      </button>
    </div>
  );
}
