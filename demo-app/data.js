const products = [
  { id: 1, name: 'Sneakers Runner', price: 89.9, category: 'Chaussures' },
  { id: 2, name: 'Sweat Oversize', price: 59.0, category: 'Vêtements' },
  { id: 3, name: 'Casquette Classic', price: 24.5, category: 'Accessoires' },
  { id: 4, name: 'Sac à dos Urban', price: 45.0, category: 'Accessoires' },
];

const users = {
  standard_user: { password: 'secret_sauce', locked: false },
  locked_user: { password: 'secret_sauce', locked: true },
};

module.exports = { products, users };
