const { test, expect } = require('@playwright/test');

test.describe('Auth API', () => {
  test('valid credentials return a token', { tag: ['@smoke'] }, async ({ request }) => {
    const response = await request.post('/auth', {
      data: {
        username: process.env.API_USERNAME || 'admin',
        password: process.env.API_PASSWORD || 'password123',
      },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.token).toEqual(expect.any(String));
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('invalid credentials return no token', { tag: ['@regression'] }, async ({ request }) => {
    const response = await request.post('/auth', {
      data: { username: 'admin', password: 'not-the-password' },
    });

    // Known quirk of this API: it answers 200 with a "reason" instead of 401.
    // The test asserts the real behaviour and documents it, rather than hiding it.
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).not.toHaveProperty('token');
    expect(body.reason).toBe('Bad credentials');
  });
});
