import { expect, test } from '../../fixtures/test';
import { customer } from '../../test-data/users';

test.describe('Commande', () => {
  test.beforeEach(async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart('Sac à dos Urban');
    await loggedIn.openCart();
    await cartPage.checkout.click();
  });

  test('passe une commande de bout en bout @smoke', async ({ checkoutPage, productsPage }) => {
    await checkoutPage.fill(customer);
    await checkoutPage.confirm();
    await expect(checkoutPage.confirmationTitle).toHaveText('Merci pour votre commande !');
    await expect(checkoutPage.orderId).toHaveText(/^CMD-\d+$/);
    await expect(checkoutPage.orderTotal).toHaveText(/45,00/);
    await expect(productsPage.cartCount).toHaveText('0');
  });

  test('refuse un code postal invalide', async ({ checkoutPage }) => {
    await checkoutPage.fill({ ...customer, postalCode: '75A' });
    await checkoutPage.confirm();
    await expect(checkoutPage.error).toHaveText('Informations client invalides');
  });

  test('intercepte une erreur serveur et affiche le message', async ({ page, checkoutPage }) => {
    await page.route('**/api/orders', (route) =>
      route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Service indisponible' }) }),
    );
    await checkoutPage.fill(customer);
    await checkoutPage.confirm();
    await expect(checkoutPage.error).toHaveText('Service indisponible');
  });
});
