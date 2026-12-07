/**
 * Legal entity that owns and manages the Or Hakerem concierge (and operates 45Beach).
 * Source: Israeli Registrar of Companies (רשם החברות), open data on data.gov.il, record 514113711.
 */
export const LEGAL_ENTITY = {
  name: 'M.E.D Global Holdings Ltd',
  nameHe: 'אם.אי.די גלובל הולדינגס בע״מ',
  /** Hebrew name wrapped in Unicode isolates, for use inside left-to-right text. */
  nameHeIsolated: '\u2068אם.אי.די גלובל הולדינגס בע״מ\u2069',
  registrationNumber: '514113711',
  incorporated: { en: '11 March 2008', fr: '11 mars 2008', he: '11.03.2008' },
  address: {
    en: '7 Menachem Begin Road, Ramat Gan 5268102, Israel',
    fr: '7, route Menachem Begin, 5268102 Ramat Gan, Israël',
    he: 'דרך מנחם בגין 7, רמת גן 5268102, ישראל',
  },
} as const;

export const HOSTING_PROVIDER = 'Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA';
