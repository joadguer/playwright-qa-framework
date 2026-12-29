const { test, expect } = require('../../fixtures/api-fixtures');
const { buildBooking } = require('../../utils/booking-factory');
const { expectToMatchSchema } = require('../../utils/schema-validator');
const bookingSchema = require('../../schemas/booking.schema.json');

const authHeaders = (token) => ({ Cookie: `token=${token}` });

test.describe('Booking API', () => {
  test('creates a booking that matches the contract', { tag: ['@smoke'] }, async ({ request, authToken }) => {
    const payload = buildBooking();

    const response = await request.post('/booking', { data: payload });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.bookingid).toEqual(expect.any(Number));
    expectToMatchSchema(body.booking, bookingSchema);
    expect(body.booking).toEqual(payload);

    await request.delete(`/booking/${body.bookingid}`, { headers: authHeaders(authToken) });
  });

  test('returns a booking by id', { tag: ['@smoke'] }, async ({ request, booking }) => {
    const response = await request.get(`/booking/${booking.id}`);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expectToMatchSchema(body, bookingSchema);
    expect(body).toEqual(booking.payload);
  });

  test('finds a booking when filtering by guest name', { tag: ['@regression'] }, async ({ request, booking }) => {
    const response = await request.get('/booking', {
      params: { firstname: booking.payload.firstname, lastname: booking.payload.lastname },
    });

    expect(response.status()).toBe(200);
    const ids = (await response.json()).map((item) => item.bookingid);
    expect(ids).toContain(booking.id);
  });

  test('updates a booking with a full PUT', { tag: ['@regression'] }, async ({ request, booking, authToken }) => {
    const updated = buildBooking({ firstname: 'Updated', totalprice: 999, depositpaid: false });

    const response = await request.put(`/booking/${booking.id}`, {
      data: updated,
      headers: authHeaders(authToken),
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(updated);
  });

  test('changes only the sent fields with PATCH', { tag: ['@regression'] }, async ({ request, booking, authToken }) => {
    const response = await request.patch(`/booking/${booking.id}`, {
      data: { additionalneeds: 'Late checkout' },
      headers: authHeaders(authToken),
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ ...booking.payload, additionalneeds: 'Late checkout' });
  });

  test('rejects updates without a token', { tag: ['@regression'] }, async ({ request, booking }) => {
    const response = await request.put(`/booking/${booking.id}`, { data: buildBooking() });

    expect(response.status()).toBe(403);

    // The booking must be unchanged.
    const current = await request.get(`/booking/${booking.id}`);
    expect(await current.json()).toEqual(booking.payload);
  });

  test('deletes a booking so it can no longer be found', { tag: ['@regression'] }, async ({ request, booking, authToken }) => {
    const response = await request.delete(`/booking/${booking.id}`, { headers: authHeaders(authToken) });

    // This API answers 201 Created on a successful delete.
    expect(response.status()).toBe(201);

    const lookup = await request.get(`/booking/${booking.id}`);
    expect(lookup.status()).toBe(404);
  });
});
