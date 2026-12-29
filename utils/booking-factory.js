const FIRST_NAMES = ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis'];
const LAST_NAMES = ['Lovelace', 'Hopper', 'Turing', 'Torvalds', 'Hamilton', 'Ritchie'];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** Returns a date string (YYYY-MM-DD) `days` days from today. */
const isoDateFromToday = (days) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/**
 * Builds a valid booking payload with unique-looking data.
 * Any field can be overridden: buildBooking({ totalprice: 0 })
 */
const buildBooking = (overrides = {}) => ({
  firstname: pick(FIRST_NAMES),
  lastname: pick(LAST_NAMES),
  totalprice: Math.floor(Math.random() * 900) + 100,
  depositpaid: true,
  bookingdates: {
    checkin: isoDateFromToday(7),
    checkout: isoDateFromToday(10),
  },
  additionalneeds: 'Breakfast',
  ...overrides,
});

module.exports = { buildBooking };
