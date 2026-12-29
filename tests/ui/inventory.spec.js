const { test, expect } = require('../../fixtures/ui-fixtures');
const { products } = require('../../data/checkout');

test.describe('Inventory', () => {
  test.beforeEach(async ({ loggedIn, inventoryPage }) => {
    await inventoryPage.expectLoaded();
  });

  test('sorts products by name A to Z and Z to A', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.sortBy('az');
    const ascending = await inventoryPage.getNames();
    expect(ascending).toEqual([...ascending].sort((a, b) => a.localeCompare(b)));

    await inventoryPage.sortBy('za');
    const descending = await inventoryPage.getNames();
    expect(descending).toEqual([...ascending].reverse());
  });

  test('sorts products by price low to high and high to low', { tag: ['@regression'] }, async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const lowToHigh = await inventoryPage.getPrices();
    expect(lowToHigh).toEqual([...lowToHigh].sort((a, b) => a - b));

    await inventoryPage.sortBy('hilo');
    const highToLow = await inventoryPage.getPrices();
    expect(highToLow).toEqual([...highToLow].sort((a, b) => b - a));
  });

  test('cart badge follows items added and removed', { tag: ['@smoke'] }, async ({ inventoryPage }) => {
    await expect(inventoryPage.cartBadge).toBeHidden();

    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.bikeLight);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeFromCart(products.bikeLight);
    await expect(inventoryPage.cartBadge).toBeHidden();
  });
});
