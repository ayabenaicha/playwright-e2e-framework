import { expect, test } from '../../fixtures/test';

test.describe('Panier', () => {
  test('ajoute des articles et met à jour le compteur @smoke', async ({ loggedIn }) => {
    await loggedIn.addToCart('Sneakers Runner');
    await loggedIn.addToCart('Casquette Classic', 2);
    await expect(loggedIn.cartCount).toHaveText('3');
  });

  test('calcule le total du panier', async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart('Sneakers Runner');
    await loggedIn.addToCart('Casquette Classic', 2);
    await loggedIn.openCart();
    await expect(cartPage.lines).toHaveCount(2);
    await expect(cartPage.line('Casquette Classic').getByTestId('line-quantity')).toHaveText('2');
    // 89,90 + 2 x 24,50 = 138,90
    await expect(cartPage.total).toHaveText(/138,90/);
  });

  test("retire un article jusqu'au panier vide", async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart('Sweat Oversize');
    await loggedIn.openCart();
    await cartPage.remove('Sweat Oversize');
    await expect(cartPage.empty).toBeVisible();
    await expect(loggedIn.cartCount).toHaveText('0');
  });
});
