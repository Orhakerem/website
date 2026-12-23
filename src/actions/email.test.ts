import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { afterEach, before, beforeEach, describe, it, mock } from 'node:test';

import { AVAILABILITY_UNKNOWN_CODE } from '@/lib/availability';
import { addNights, getTodayIsoInTimeZone } from '@/lib/booking-dates';

/**
 * The real action with every outgoing call answered here: a request must not be saved, e-mailed or
 * sent to the CRM unless every source of booked nights has answered.
 */

const SUPABASE = 'https://supabase.example.test';
const day = (offset: number) => addNights(getTodayIsoInTimeZone(), offset);

type Answer = 'ok' | 'down' | 'missing-table';
let feeds: { airbnb: Answer; booking: Answer };
let ownerBlocks: { answer: Answer; nights: [string, string][] };
let bookingNights: [string, string][];
let sent: string[];
let clock: number;

function calendar(nights: [string, string][]) {
  const events = nights.flatMap(([from, to]) => [
    'BEGIN:VEVENT',
    `DTSTART;VALUE=DATE:${from.replaceAll('-', '')}`,
    `DTEND;VALUE=DATE:${to.replaceAll('-', '')}`,
    'END:VEVENT',
  ]);

  return new Response(['BEGIN:VCALENDAR', ...events, 'END:VCALENDAR'].join('\r\n'));
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

async function fakeFetch(input: RequestInfo | URL, init?: RequestInit) {
  const url = new URL(input instanceof Request ? input.url : String(input));
  const method = init?.method ?? (input instanceof Request ? input.method : 'GET');

  if (url.host.includes('airbnb')) {
    return feeds.airbnb === 'ok' ? calendar([]) : new Response('', { status: 503 });
  }
  if (url.host.includes('booking.com')) {
    return feeds.booking === 'ok' ? calendar(bookingNights) : new Response('', { status: 503 });
  }
  if (url.origin === SUPABASE) {
    const table = url.pathname.split('/').at(-1) ?? '';
    const wantsOne = new Headers(init?.headers).get('accept')?.includes('pgrst.object') ?? false;
    if (method === 'POST') {
      sent.push(`save ${table}`);
      const row = [JSON.parse(String(init?.body))].flat()[0];
      return json(wantsOne ? { id: 'row-1', ...row } : [{ id: 'row-1', ...row }], 201);
    }
    if (table === 'calendar_events') {
      if (ownerBlocks.answer === 'down') return json({ message: 'timeout', code: '57014' }, 500);
      if (ownerBlocks.answer === 'missing-table') {
        return json({ message: 'no such table', code: 'PGRST205' }, 404);
      }
      return json(
        ownerBlocks.nights.map(([check_in, check_out], index) => ({
          id: `block-${index}`,
          property_id: 'penthouse-jacuzzi',
          source: 'manual',
          event_type: 'blocked',
          status: 'confirmed',
          check_in,
          check_out,
          title: null,
          notes: null,
        })),
      );
    }
    if (table === 'listings') {
      const listing = { id: 'penthouse', cleaning_fee: 100, currency: 'ILS' };
      return json(wantsOne ? listing : [listing]);
    }
    if (table === 'pricing_tiers') {
      return json(
        ['weekday', 'weekend'].map((day_type) => ({
          listing_id: 'penthouse',
          season_type: 'current',
          day_type,
          min_nights: 1,
          max_nights: null,
          target_price: 900,
          is_active: true,
        })),
      );
    }
    return json([]);
  }

  sent.push(`send ${url.host}`);
  return json({ id: 'sent-1', autoQuote: 'pending' });
}

function stayForm(checkIn: string, checkOut: string) {
  const form = new FormData();
  Object.entries({
    property: 'Luxury Penthouse',
    listing_id: 'penthouse',
    checkIn,
    checkOut,
    guestsCount: '2',
    name: 'Test Guest',
    email: 'guest@example.test',
    phone: '+972500000000',
    contactMethod: 'email',
  }).forEach(([key, value]) => form.set(key, value));

  return form;
}

function eventForm(date: string) {
  const form = stayForm(date, '');
  form.set('property', 'Event Space Request');
  form.set('eventType', 'Birthday');
  form.set('guestCount', '20');
  form.set('message', 'Hello');

  return form;
}

describe('sending a request', () => {
  let sendEmail: (typeof import('./email'))['sendEmail'];

  before(async () => {
    Object.assign(process.env, {
      SUPABASE_URL: SUPABASE,
      SUPABASE_ANON_KEY: 'anon-test',
      SUPABASE_SECRET_KEY: 'secret-test',
      RESEND_API_KEY: 're_test',
      RECIPIENT_EMAIL: 'team@example.test',
      CRM_LEADS_API_KEY: 'crm-test',
      CRM_API_URL: 'https://crm.example.test',
    });
    delete process.env.CRM_ICAL_URL_PENTHOUSE_JACUZZI;
    // `server-only` throws outside a server bundle.
    const require = createRequire(__filename);
    const path = require.resolve('server-only');
    require.cache[path] = Object.assign(new (require('node:module').Module)(path), {
      exports: {},
      loaded: true,
    });
    ({ sendEmail } = await import('./email'));
    clock = Date.now();
  });

  beforeEach(() => {
    feeds = { airbnb: 'ok', booking: 'ok' };
    ownerBlocks = { answer: 'ok', nights: [] };
    bookingNights = [[day(20), day(23)]];
    sent = [];
    mock.method(globalThis, 'fetch', fakeFetch);
    mock.method(console, 'warn', () => {});
    mock.method(console, 'error', () => {});
    // Each test starts with nights too old to be kept: like a new server instance.
    clock += 2 * 60 * 60 * 1000;
    mock.method(Date, 'now', () => clock);
  });
  afterEach(() => mock.restoreAll());

  const assertUnknown = (result: Awaited<ReturnType<typeof sendEmail>>) => {
    assert.equal(result.success, false);
    assert.equal(result.code, AVAILABILITY_UNKNOWN_CODE);
    assert.deepEqual(sent, []);
  };

  it('a free stay and a free event date go through when every source answers', async () => {
    assert.deepEqual(await sendEmail(stayForm(day(10), day(12))), {
      success: true,
      message: 'Email sent successfully!',
    });
    assert.ok(sent.includes('save reservations') && sent.includes('send crm.example.test'));
    sent = [];
    assert.equal((await sendEmail(eventForm(day(10)))).success, true);
    assert.ok(sent.includes('save event_requests'));
  });

  it('a booked night is refused', async () => {
    for (const form of [stayForm(day(19), day(21)), eventForm(day(21))]) {
      const result = await sendEmail(form);
      assert.equal(result.success, false);
      assert.equal(result.code, undefined);
    }
    assert.deepEqual(sent, []);
  });

  it('one feed down with no recent full read: refused, nothing saved nor sent', async () => {
    feeds.booking = 'down';
    // Just booked on Booking.com, which nobody can know right now.
    bookingNights = [[day(40), day(43)]];
    assertUnknown(await sendEmail(stayForm(day(40), day(42))));
    assertUnknown(await sendEmail(eventForm(day(41))));
  });

  it('every feed down: refused', async () => {
    feeds = { airbnb: 'down', booking: 'down' };
    assertUnknown(await sendEmail(stayForm(day(10), day(12))));
    assertUnknown(await sendEmail(eventForm(day(10))));
  });

  it("owner's blocks unreadable: refused", async () => {
    ownerBlocks.answer = 'down';
    assertUnknown(await sendEmail(stayForm(day(10), day(12))));
    assertUnknown(await sendEmail(eventForm(day(10))));
  });

  it("owner's blocks become unreadable after a full read: refused too", async () => {
    assert.equal((await sendEmail(eventForm(day(10)))).success, true);
    sent = [];
    ownerBlocks.answer = 'down';
    assertUnknown(await sendEmail(stayForm(day(10), day(12))));
    assertUnknown(await sendEmail(eventForm(day(10))));
  });

  it('a night blocked by the owner since the last read is refused, for a stay and an event', async () => {
    assert.equal((await sendEmail(eventForm(day(10)))).success, true);
    sent = [];
    ownerBlocks.nights = [[day(10), day(11)]];
    assert.equal((await sendEmail(stayForm(day(10), day(12)))).success, false);
    assert.equal((await sendEmail(eventForm(day(10)))).success, false);
    assert.deepEqual(sent, []);
  });

  it('an old back office that is not set up closes nothing', async () => {
    ownerBlocks.answer = 'missing-table';
    assert.equal((await sendEmail(stayForm(day(10), day(12)))).success, true);
    clock += 2 * 60 * 60 * 1000;
    ownerBlocks.answer = 'ok';
    const key = process.env.SUPABASE_SECRET_KEY;
    delete process.env.SUPABASE_SECRET_KEY;
    try {
      const { getUnitAvailability } = await import('@/lib/airbnb-calendar');
      assert.equal((await getUnitAvailability('penthouse-jacuzzi')).status, 'ready');
    } finally {
      process.env.SUPABASE_SECRET_KEY = key;
    }
  });
});
