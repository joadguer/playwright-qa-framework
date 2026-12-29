const { test, expect } = require('../../fixtures/ui-fixtures');
const { customer, invalidCustomers, products } = require('../../data/checkout');

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedIn, inventoryPage }) => {
    await inventoryPage.expectLoaded();
  });

  test('completes a purchase and the totals add up', { tag: ['@smoke'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    const selected = [products.backpack, products.boltTShirt];

    for (const product of selected) {
      await inventoryPage.addToCart(product);
    }
    await inventoryPage.openCart();
    await expect(cartPage.itemNames).toHaveText(selected);

    await cartPage.checkout();
    await checkoutPage.fillCustomerInfo(customer);

    // The overview must charge exactly what the items cost, plus tax.
    // Wait for the item rows first: reading all prices at once does not auto-wait.
    await expect(checkoutPage.itemPrices).toHaveCount(selected.length);
    const itemPrices = await checkoutPage.getItemPrices();
    const expectedSubtotal = itemPrices.reduce((sum, price) => sum + price, 0);
    const subtotal = await checkoutPage.readAmount(checkoutPage.subtotalLabel);
    const tax = await checkoutPage.readAmount(checkoutPage.taxLabel);
    const total = await checkoutPage.readAmount(checkoutPage.totalLabel);

    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
  });

  for (const invalid of invalidCustomers) {
    test(`customer form rejects ${invalid.case}`, { tag: ['@regression'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(products.backpack);
      await inventoryPage.openCart();
      await cartPage.checkout();

      await checkoutPage.fillCustomerInfo(invalid.data);
      await expect(checkoutPage.errorMessage).toContainText(invalid.error);
    });
  }
});
