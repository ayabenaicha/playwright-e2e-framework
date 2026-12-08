import { expect, test, type APIRequestContext } from '@playwright/test';
import { customer, users } from '../../test-data/users';

async function token(request: APIRequestContext) {
  const res = await request.post('/api/login', { data: users.standard });
  expect(res.ok()).toBeTruthy();
  return (await res.json()).token as string;
}

test.describe('API commandes', () => {
  test('crée une commande et calcule le total', async ({ request }) => {
    const res = await request.post('/api/orders', {
      headers: { Authorization: `Bearer ${await token(request)}` },
      data: { items: [{ productId: 1, quantity: 2 }, { productId: 3, quantity: 1 }], customer },
    });
    expect(res.status()).toBe(201);
    const order = await res.json();
    expect(order.orderId).toMatch(/^CMD-\d+$/);
    expect(order.total).toBe(204.3);
  });

  test('refuse une commande sans authentification', async ({ request }) => {
    const res = await request.post('/api/orders', { data: { items: [{ productId: 1, quantity: 1 }], customer } });
    expect(res.status()).toBe(401);
  });

  const invalidPayloads = [
    { title: 'panier vide', items: [], error: 'Le panier est vide' },
    { title: 'produit inconnu', items: [{ productId: 42, quantity: 1 }], error: 'Article invalide' },
    { title: 'quantité nulle', items: [{ productId: 1, quantity: 0 }], error: 'Article invalide' },
  ];

  for (const { title, items, error } of invalidPayloads) {
    test(`refuse une commande invalide : ${title}`, async ({ request }) => {
      const res = await request.post('/api/orders', {
        headers: { Authorization: `Bearer ${await token(request)}` },
        data: { items, customer },
      });
      expect(res.status()).toBe(400);
      expect((await res.json()).error).toBe(error);
    });
  }

  test('refuse la connexion d’un compte verrouillé', async ({ request }) => {
    const res = await request.post('/api/login', { data: users.locked });
    expect(res.status()).toBe(403);
  });
});
