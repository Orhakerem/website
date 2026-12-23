import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  AllCalendarSourcesFailedError,
  CRM_ICAL_ENV_VARS,
  describeCalendarSource,
  getCalendarSources,
  getCrmIcalUrl,
  mergeCalendarSources,
  resolveFailedAvailability,
  resolveMergedAvailability,
  type CalendarSource,
  type FetchLike,
  type PropertyAvailability,
} from './calendar-sources';

const SECRET = 'SECRETTOKEN1234567890';
const CRM_URL = `https://crm.example.test/api/v1/calendar/export/${SECRET}.ics`;
const OTA_URL = 'https://www.airbnb.example.test/calendar/ical/1.ics?t=OTASECRET99';

const AIRBNB_ICS = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'BEGIN:VEVENT',
  'DTSTART;VALUE=DATE:20270105',
  'DTEND;VALUE=DATE:20270107',
  'UID:a1',
  'SUMMARY:Reserved',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n');

// Shape of the CRM feed: all-day events, exclusive DTEND, SUMMARY:Fermé.
const CRM_ICS = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//CRM//FR',
  'BEGIN:VEVENT',
  'UID:evt-1@crm',
  'DTSTAMP:20261202T100000Z',
  'DTSTART;VALUE=DATE:20261210',
  'DTEND;VALUE=DATE:20261213',
  'SUMMARY:Fermé',
  'END:VEVENT',
  'END:VCALENDAR',
  '',
].join('\r\n');

function fakeFetch(routes: Record<string, string | Error | number>): FetchLike {
  return async (url) => {
    const route = routes[url];

    if (route instanceof Error) {
      throw route;
    }

    if (typeof route === 'number') {
      return new Response('boom', { status: route });
    }

    if (route === undefined) {
      throw new Error(`unexpected fetch ${url}`);
    }

    return new Response(route, { status: 200 });
  };
}

const ENV = { [CRM_ICAL_ENV_VARS['penthouse-jacuzzi']]: CRM_URL };

describe('getCrmIcalUrl', () => {
  it('reads the documented variable names', () => {
    assert.equal(CRM_ICAL_ENV_VARS['penthouse-jacuzzi'], 'CRM_ICAL_URL_PENTHOUSE_JACUZZI');
    assert.equal(CRM_ICAL_ENV_VARS['cozy-studio'], 'CRM_ICAL_URL_COZY_STUDIO');
    assert.equal(getCrmIcalUrl('penthouse-jacuzzi', ENV), CRM_URL);
  });

  it('returns null when unset or blank', () => {
    assert.equal(getCrmIcalUrl('cozy-studio', ENV), null);
    assert.equal(getCrmIcalUrl('cozy-studio', { CRM_ICAL_URL_COZY_STUDIO: '   ' }), null);
  });

  it('ignores non-https and malformed values', () => {
    for (const bad of ['http://crm.example.test/x.ics', 'not a url', 'ftp://crm.example.test/x', 'https://']) {
      assert.equal(getCrmIcalUrl('cozy-studio', { CRM_ICAL_URL_COZY_STUDIO: bad }), null, bad);
    }
  });
});

describe('getCalendarSources', () => {
  it('leaves the sources unchanged when the variables are unset', () => {
    assert.deepEqual(getCalendarSources('penthouse-jacuzzi', [OTA_URL], {}), [{ kind: 'ota', url: OTA_URL }]);
  });

  it('appends the CRM feed as one more source', () => {
    assert.deepEqual(getCalendarSources('penthouse-jacuzzi', [OTA_URL], ENV), [
      { kind: 'ota', url: OTA_URL },
      { kind: 'crm', url: CRM_URL },
    ]);
  });

  it('ignores an invalid value', () => {
    const env = { CRM_ICAL_URL_PENTHOUSE_JACUZZI: 'http://insecure.example.test/a.ics' };

    assert.equal(getCalendarSources('penthouse-jacuzzi', [OTA_URL], env).length, 1);
  });
});

describe('mergeCalendarSources', () => {
  const sources: CalendarSource[] = [
    { kind: 'ota', url: OTA_URL },
    { kind: 'crm', url: CRM_URL },
  ];

  it('merges the CRM closures (exclusive end) with Airbnb and internal nights', async () => {
    const result = await mergeCalendarSources({
      propertyId: 'penthouse-jacuzzi',
      sources,
      internalBlockedDates: Promise.resolve(['2027-02-01']),
      fetchImpl: fakeFetch({ [OTA_URL]: AIRBNB_ICS, [CRM_URL]: CRM_ICS }),
      warn: () => {},
      retryPauseMs: 0,
    });

    assert.deepEqual(result.blockedDates, [
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2027-01-05',
      '2027-01-06',
      '2027-02-01',
    ]);
    assert.equal(result.status, 'ready');
  });

  it('without a CRM source only Airbnb nights are returned', async () => {
    const result = await mergeCalendarSources({
      propertyId: 'penthouse-jacuzzi',
      sources: [sources[0]],
      internalBlockedDates: [],
      fetchImpl: fakeFetch({ [OTA_URL]: AIRBNB_ICS }),
      warn: () => {},
      retryPauseMs: 0,
    });

    assert.deepEqual(result.blockedDates, ['2027-01-05', '2027-01-06']);
    assert.equal(result.status, 'ready');
  });

  for (const [label, failure] of [
    ['a network error', new Error(`connect failed ${CRM_URL}`)],
    ['an HTTP 500', 500],
    ['a non-calendar body', '<html>nope</html>'],
  ] as const) {
    it(`a failing CRM feed (${label}) keeps Airbnb's nights and reports stale, with no address logged`, async () => {
      const logs: string[] = [];
      const result = await mergeCalendarSources({
        propertyId: 'penthouse-jacuzzi',
        sources,
        internalBlockedDates: [],
        fetchImpl: fakeFetch({ [OTA_URL]: AIRBNB_ICS, [CRM_URL]: failure }),
        warn: (message) => logs.push(message),
        retryPauseMs: 0,
      });

      assert.deepEqual(result.blockedDates, ['2027-01-05', '2027-01-06']);
      assert.equal(result.status, 'stale');
      assert.equal(logs.length, 1);
      assert.match(logs[0], /crm@crm\.example\.test/);
      for (const line of logs) {
        assert.ok(!line.includes(SECRET), 'CRM token leaked');
        assert.ok(!line.includes('OTASECRET99'), 'OTA token leaked');
        assert.ok(!line.includes('/api/v1/calendar'), 'feed path leaked');
      }
    });
  }

  it('Airbnb failing + CRM working still throws (the CRM never substitutes for the channels), logging no token', async () => {
    const logs: string[] = [];

    await assert.rejects(
      mergeCalendarSources({
        propertyId: 'cozy-studio',
        sources,
        internalBlockedDates: ['2027-02-01'],
        fetchImpl: fakeFetch({ [OTA_URL]: new Error(`fail ${OTA_URL}`), [CRM_URL]: CRM_ICS }),
        warn: (message) => logs.push(message),
        retryPauseMs: 0,
      }),
      (error: unknown) =>
        error instanceof AllCalendarSourcesFailedError &&
        error.internalBlockedDates.join() === '2027-02-01',
    );
    assert.ok(logs.every((line) => !line.includes('OTASECRET99') && !line.includes(SECRET)));
  });

  it('penthouse: both channel feeds failing + CRM working throws', async () => {
    const other = 'https://ical.booking.example.test/export?t=BOOKSECRET';

    await assert.rejects(
      mergeCalendarSources({
        propertyId: 'penthouse-jacuzzi',
        sources: [
          { kind: 'ota', url: OTA_URL },
          { kind: 'ota', url: other },
          { kind: 'crm', url: CRM_URL },
        ],
        internalBlockedDates: [],
        fetchImpl: fakeFetch({ [OTA_URL]: 500, [other]: 503, [CRM_URL]: CRM_ICS }),
        warn: () => {},
        retryPauseMs: 0,
      }),
      AllCalendarSourcesFailedError,
    );
  });

  it('penthouse: one channel feed failing + CRM working is stale with the other feed and CRM nights', async () => {
    const other = 'https://ical.booking.example.test/export?t=BOOKSECRET';
    const result = await mergeCalendarSources({
      propertyId: 'penthouse-jacuzzi',
      sources: [
        { kind: 'ota', url: OTA_URL },
        { kind: 'ota', url: other },
        { kind: 'crm', url: CRM_URL },
      ],
      internalBlockedDates: [],
      fetchImpl: fakeFetch({ [OTA_URL]: AIRBNB_ICS, [other]: 503, [CRM_URL]: CRM_ICS }),
      warn: () => {},
      retryPauseMs: 0,
    });

    assert.deepEqual(result.blockedDates, [
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2027-01-05',
      '2027-01-06',
    ]);
    assert.equal(result.status, 'stale');
  });

  it('a feed that fails once is read again and the calendar stays complete', async () => {
    const calls: string[] = [];
    const fetchImpl = fakeFetch({ [OTA_URL]: AIRBNB_ICS, [CRM_URL]: CRM_ICS });
    const result = await mergeCalendarSources({
      propertyId: 'penthouse-jacuzzi',
      sources,
      internalBlockedDates: [],
      fetchImpl: async (url, init) => {
        calls.push(url);
        if (url === OTA_URL && calls.filter((call) => call === OTA_URL).length === 1) {
          return new Response('busy', { status: 503 });
        }
        return fetchImpl(url, init);
      },
      warn: () => {},
      retryPauseMs: 0,
    });

    assert.equal(result.status, 'ready');
    assert.equal(result.blockedDates.length, 5);
    assert.equal(calls.length, 3);
  });

  it("owner's blocks that could not be read make the calendar stale, no block does not", async () => {
    const merge = (internalBlockedDates: string[] | null) =>
      mergeCalendarSources({
        propertyId: 'penthouse-jacuzzi',
        sources,
        internalBlockedDates: Promise.resolve(internalBlockedDates),
        fetchImpl: fakeFetch({ [OTA_URL]: AIRBNB_ICS, [CRM_URL]: CRM_ICS }),
        warn: () => {},
        retryPauseMs: 0,
      });

    assert.equal((await merge(null)).status, 'stale');
    assert.equal((await merge([])).status, 'ready');
  });

  it('CRM failing + channels working is stale', async () => {
    const result = await mergeCalendarSources({
      propertyId: 'cozy-studio',
      sources,
      internalBlockedDates: [],
      fetchImpl: fakeFetch({ [OTA_URL]: AIRBNB_ICS, [CRM_URL]: 500 }),
      warn: () => {},
      retryPauseMs: 0,
    });

    assert.equal(result.status, 'stale');
  });

  it('a unit with no channel feed keeps its previous behaviour (throws, even with a CRM feed)', async () => {
    await assert.rejects(
      mergeCalendarSources({
        propertyId: 'cozy-studio',
        sources: [{ kind: 'crm', url: CRM_URL }],
        internalBlockedDates: [],
        fetchImpl: fakeFetch({ [CRM_URL]: CRM_ICS }),
        warn: () => {},
        retryPauseMs: 0,
      }),
      AllCalendarSourcesFailedError,
    );
  });

  it('every source failing throws, carrying the internal blocks', async () => {
    await assert.rejects(
      mergeCalendarSources({
        propertyId: 'penthouse-jacuzzi',
        sources,
        internalBlockedDates: ['2027-02-01'],
        fetchImpl: fakeFetch({ [OTA_URL]: 500, [CRM_URL]: 500 }),
        warn: () => {},
        retryPauseMs: 0,
      }),
      (error: unknown) =>
        error instanceof AllCalendarSourcesFailedError &&
        error.internalBlockedDates.join() === '2027-02-01',
    );
  });
});

describe('describeCalendarSource', () => {
  it('shows kind and host only', () => {
    assert.equal(describeCalendarSource({ kind: 'crm', url: CRM_URL }), 'crm@crm.example.test');
    assert.equal(describeCalendarSource({ kind: 'ota', url: 'garbage' }), 'ota@invalid-url');
  });
});

describe('availability kept between two reads', () => {
  const NOW = '2026-12-23T10:00:00.000Z';
  const EARLIER = '2026-12-23T09:30:00.000Z';
  const known: PropertyAvailability = {
    blockedDates: ['2026-12-28', '2027-01-05'],
    fetchedAtIso: EARLIER,
    status: 'ready',
  };

  it('a full read replaces the nights and dates them now', () => {
    assert.deepEqual(
      resolveMergedAvailability({ blockedDates: ['2027-02-01'], status: 'ready' }, known, NOW),
      { blockedDates: ['2027-02-01'], fetchedAtIso: NOW, status: 'ready' },
    );
  });

  it('a read missing any feed keeps the known nights and their date', () => {
    assert.deepEqual(
      resolveMergedAvailability({ blockedDates: ['2026-12-30'], status: 'stale' }, known, NOW),
      {
        blockedDates: ['2026-12-28', '2026-12-30', '2027-01-05'],
        fetchedAtIso: EARLIER,
        status: 'stale',
      },
    );
  });

  it('a first read missing a feed has no date', () => {
    assert.equal(
      resolveMergedAvailability({ blockedDates: [], status: 'stale' }, undefined, NOW).fetchedAtIso,
      null,
    );
  });

  it('total failure keeps known nights as stale', () => {
    assert.deepEqual(resolveFailedAvailability(known, []), { ...known, status: 'stale' });
  });

  it('a second total failure stays an error instead of becoming a calendar without nights', () => {
    const first = resolveFailedAvailability(undefined, ['2027-03-01']);
    const second = resolveFailedAvailability(first, ['2027-03-01']);

    assert.equal(first.status, 'error');
    assert.deepEqual(second, first);
  });
});
