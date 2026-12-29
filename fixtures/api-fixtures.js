const base = require('@playwright/test');
const { buildBooking } = require('../utils/booking-factory');

/**
 * API fixtures:
 * - `authToken` is requested once per worker and reused by every test in it.
 * - `booking` creates a fresh booking for the test and deletes it afterwards,
 *   so tests never depend on each other or on pre-existing data.
 */
const test = base.test.extend({
  authToken: [
    async ({ playwright }, use, workerInfo) => {
      const api = await playwright.request.newContext({
        baseURL: workerInfo.project.use.baseURL,
        extraHTTPHeaders: { 'Content-Type': 'application/json' },
      });
      const response = await api.post('/auth', {
        data: {
          username: process.env.API_USERNAME || 'admin',
          password: process.env.API_PASSWORD || 'password123',
        },
      });
      const { token } = await response.json();
      if (!token) throw new Error('Authentication failed: no token returned by /auth');
      await use(token);
      await api.dispose();
    },
    { scope: 'worker' },
  ],

  booking: async ({ request, authToken }, use) => {
    const payload = buildBooking();
    const response = await request.post('/booking', { data: payload });
    base.expect(response.ok()).toBeTruthy();
    const { bookingid } = await response.json();

    await use({ id: bookingid, payload });

    // Cleanup: the delete may 404 if the test already removed it — both are fine.
    await request.delete(`/booking/${bookingid}`, { headers: { Cookie: `token=${authToken}` } });
  },
});

module.exports = { test, expect: base.expect };
