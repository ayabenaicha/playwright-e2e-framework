import { expect, test } from '@playwright/test';

test.describe('API produits', () => {
  test('liste les produits avec un schéma valide', async ({ request }) => {
    const res = await request.get('/api/products');
    expect(res.status()).toBe(200);
    const products = await res.json();
    expect(products).toHaveLength(4);
    for (const p of products) {
      expect(p).toEqual({ id: expect.any(Number), name: expect.any(String), price: expect.any(Number), category: expect.any(String) });
      expect(p.price).toBeGreaterThan(0);
    }
  });

  test('renvoie 404 pour un produit inconnu', async ({ request }) => {
    const res = await request.get('/api/products/999');
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({ error: 'Produit introuvable' });
  });
});
