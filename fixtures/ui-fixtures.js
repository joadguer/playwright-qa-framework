const base = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { users } = require('../data/users');

/**
 * UI fixtures:
 * - Page objects are injected into each test, so specs never call `new LoginPage(page)`.
 * - `loggedIn` skips the login form by setting Sauce Demo's session cookie directly.
 *   The login form itself is covered once in login.spec.js; every other test starts
 *   already authenticated, which keeps the suite fast and focused.
 */
const test = base.test.extend({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  loggedIn: async ({ page, context, baseURL }, use) => {
    const { hostname } = new URL(baseURL);
    await context.addCookies([
      { name: 'session-username', value: users.standard.username, domain: hostname, path: '/' },
    ]);
    await page.goto('/inventory.html');
    await use(page);
  },
});

module.exports = { test, expect: base.expect };
