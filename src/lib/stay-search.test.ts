import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getStayNights, searchStays, type StaySearchDeps, type StaySearchResponse } from './stay-search';

const CHECK_IN = '2027-03-10';
const CHECK_OUT = '2027-03-13';

const beachResponse: StaySearchResponse = {
  checkIn: CHECK_IN,
  checkOut: CHECK_OUT,
  nights: 3,
  results: [
    {
      id: 'studio-09',
      brand: '45beach',
      name: 'Studio 09',
      image: '/apartments/studio-9/00.jpg',
      guests: 2,
      href: `/fr/apartments/studio-09?checkin=${CHECK_IN}&checkout=${CHECK_OUT}`,
      external: false,
      availability: 'on_request',
      total: 1800,
      currency: 'ILS',
    },
    {
      id: 'studio-02',
      brand: '45beach',
      name: 'Studio 02',
      image: '/apartments/studio-2/00.jpg',
      guests: 2,
      href: `/fr/apartments/studio-02?checkin=${CHECK_IN}&checkout=${CHECK_OUT}`,
      external: false,
      availability: 'on_request',
      total: null,
      currency: 'ILS',
    },
    {
      id: 'penthouse-jacuzzi',
      brand: 'orhakerem',
      name: 'Penthouse de luxe',
      image: '/other-listings/penthouse-jacuzzi.jpg',
      guests: 7,
      href: 'https://www.orhakerem.com/fr/properties/penthouse-jacuzzi',
      external: true,
      availability: 'available',
      total: 9999,
      currency: 'ILS',
    },
  ],
};

function makeDeps(overrides: Partial<StaySearchDeps> = {}): StaySearchDeps {
  return {
    getAvailability: async () => ({ blockedDates: [], status: 'ready' }),
    getPrice: async ({ listingId }) => ({ total_price: listingId === 'penthouse' ? 4000 : 2000, currency: 'ILS' }),
    fetch45Beach: async () => beachResponse,
    ...overrides,
  };
}

describe('getStayNights', () => {
  it('lists each night of the stay, check-out excluded', () => {
    assert.deepEqual(getStayNights(CHECK_IN, CHECK_OUT), ['2027-03-10', '2027-03-11', '2027-03-12']);
  });
});

describe('searchStays', () => {
  it('returns Or Hakerem first, then 45Beach studios, each cheapest first with price on request last', async () => {
    const data = await searchStays('fr', CHECK_IN, CHECK_OUT, makeDeps());
    assert.equal(data.nights, 3);
    assert.deepEqual(
      data.results.map((r) => r.id),
      ['cozy-studio', 'penthouse-jacuzzi', 'studio-09', 'studio-02'],
    );
    assert.equal(data.results[0].name, 'Appartement spacieux et chaleureux');
    assert.equal(data.results[0].total, 2000);
  });

  it('does not repeat the Or Hakerem listings that 45Beach also returns', async () => {
    const data = await searchStays('fr', CHECK_IN, CHECK_OUT, makeDeps());
    assert.equal(data.results.filter((r) => r.id === 'penthouse-jacuzzi').length, 1);
    assert.equal(data.results.find((r) => r.id === 'penthouse-jacuzzi')?.brand, 'orhakerem');
  });

  it('links Or Hakerem listings to their page with the dates prefilled', async () => {
    const data = await searchStays('fr', CHECK_IN, CHECK_OUT, makeDeps());
    const studio = data.results.find((r) => r.id === 'cozy-studio');
    assert.equal(studio?.href, `/fr/properties/cozy-studio?checkIn=${CHECK_IN}&checkOut=${CHECK_OUT}`);
    assert.equal(studio?.external, false);

    const en = await searchStays('en', CHECK_IN, CHECK_OUT, makeDeps());
    assert.equal(
      en.results.find((r) => r.id === 'cozy-studio')?.href,
      `/properties/cozy-studio?checkIn=${CHECK_IN}&checkOut=${CHECK_OUT}`,
    );
  });

  it('makes 45Beach links and images absolute and keeps their dates', async () => {
    const data = await searchStays('fr', CHECK_IN, CHECK_OUT, makeDeps());
    const studio = data.results.find((r) => r.id === 'studio-09');
    assert.equal(
      studio?.href,
      `https://www.45beach.com/fr/apartments/studio-09?checkin=${CHECK_IN}&checkout=${CHECK_OUT}`,
    );
    assert.equal(studio?.image, 'https://www.45beach.com/apartments/studio-9/00.jpg');
    assert.equal(studio?.external, true);
  });

  it('drops a listing when one night of the stay is taken (check-out day may be taken)', async () => {
    const data = await searchStays(
      'en',
      CHECK_IN,
      CHECK_OUT,
      makeDeps({
        getAvailability: async (id) => ({
          blockedDates: id === 'penthouse-jacuzzi' ? ['2027-03-12'] : [CHECK_OUT],
          status: 'ready',
        }),
      }),
    );
    const ids = data.results.map((r) => r.id);
    assert.ok(!ids.includes('penthouse-jacuzzi'));
    assert.ok(ids.includes('cozy-studio'));
  });

  it('marks availability unconfirmed when the calendar sync is stale or failed', async () => {
    const data = await searchStays(
      'en',
      CHECK_IN,
      CHECK_OUT,
      makeDeps({
        getAvailability: async (id) => ({ blockedDates: [], status: id === 'cozy-studio' ? 'error' : 'stale' }),
      }),
    );
    for (const id of ['cozy-studio', 'penthouse-jacuzzi']) {
      assert.equal(data.results.find((r) => r.id === id)?.availability, 'unconfirmed');
    }
  });

  it('shows price on request when pricing fails', async () => {
    const data = await searchStays(
      'en',
      CHECK_IN,
      CHECK_OUT,
      makeDeps({
        getPrice: async () => {
          throw new Error('no tier');
        },
      }),
    );
    assert.equal(data.results.find((r) => r.id === 'cozy-studio')?.total, null);
  });

  it('still answers with Or Hakerem when 45beach.com is down', async () => {
    const data = await searchStays(
      'en',
      CHECK_IN,
      CHECK_OUT,
      makeDeps({
        fetch45Beach: async () => {
          throw new Error('timeout');
        },
      }),
    );
    assert.deepEqual(
      data.results.map((r) => r.brand),
      ['orhakerem', 'orhakerem'],
    );
  });
});
