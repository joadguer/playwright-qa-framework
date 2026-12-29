const { test, expect } = require('../../fixtures/ui-fixtures');
const { users } = require('../../data/users');

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user logs in and lands on the products page', { tag: ['@smoke'] }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
  });

  test('locked-out user sees a clear error and stays on the login page', { tag: ['@regression'] }, async ({ loginPage, page }) => {
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    await loginPage.expectError('Sorry, this user has been locked out.');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  const invalidAttempts = [
    { case: 'wrong password', username: 'standard_user', password: 'wrong_password', error: 'Username and password do not match any user in this service' },
    { case: 'empty username', username: '', password: 'secret_sauce', error: 'Username is required' },
    { case: 'empty password', username: 'standard_user', password: '', error: 'Password is required' },
  ];

  for (const attempt of invalidAttempts) {
    test(`rejects login with ${attempt.case}`, { tag: ['@regression'] }, async ({ loginPage }) => {
      await loginPage.login(attempt.username, attempt.password);
      await loginPage.expectError(attempt.error);
    });
  }

  test('blocks direct access to the inventory without a session', { tag: ['@regression'] }, async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in.");
  });
});
