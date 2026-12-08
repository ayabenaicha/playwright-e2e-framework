import { expect, test } from '../../fixtures/test';
import { invalidLogins, users } from '../../test-data/users';

test.describe('Connexion', () => {
  test('un utilisateur valide accède au catalogue @smoke', async ({ loginPage, productsPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await productsPage.expectLoaded();
    await expect(productsPage.cards).toHaveCount(4);
  });

  for (const scenario of invalidLogins) {
    test(`refuse la connexion : ${scenario.title}`, async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.login(scenario.username, scenario.password);
      await expect(loginPage.error).toHaveText(scenario.error);
      await expect(page).not.toHaveURL(/products/);
    });
  }

  test('redirige vers la connexion sans session', async ({ page, loginPage }) => {
    await page.goto('/#/cart');
    await expect(page).toHaveURL(/#\/$/);
    await expect(loginPage.submit).toBeVisible();
  });

  test('la déconnexion vide la session', async ({ loggedIn, page, loginPage }) => {
    await loggedIn.addToCart('Casquette Classic');
    await page.getByTestId('logout').click();
    await expect(loginPage.submit).toBeVisible();
    await page.goto('/#/products');
    await expect(page).toHaveURL(/#\/$/);
  });
});
