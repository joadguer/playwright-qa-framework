const customer = { firstName: 'Ada', lastName: 'Lovelace', postalCode: '090150' };

// Data-driven negative cases for the customer information form.
const invalidCustomers = [
  { case: 'missing first name', data: { firstName: '', lastName: 'Lovelace', postalCode: '090150' }, error: 'First Name is required' },
  { case: 'missing last name', data: { firstName: 'Ada', lastName: '', postalCode: '090150' }, error: 'Last Name is required' },
  { case: 'missing postal code', data: { firstName: 'Ada', lastName: 'Lovelace', postalCode: '' }, error: 'Postal Code is required' },
];

const products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
};

module.exports = { customer, invalidCustomers, products };
