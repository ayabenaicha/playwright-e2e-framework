import { expect, type Locator, type Page } from '@playwright/test';

export class ProductsPage {
  readonly cards: Locator;
  readonly cartCount: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.cards = page.getByTestId('product-card');
    this.cartCount = page.getByTestId('cart-count');
    this.cartLink = page.getByTestId('cart-link');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/#\/products$/);
    await expect(this.cards.first()).toBeVisible();
  }

  card(name: string) {
    return this.cards.filter({ has: this.page.getByTestId('product-name').getByText(name, { exact: true }) });
  }

  async addToCart(name: string, times = 1) {
    for (let i = 0; i < times; i++) {
      await this.card(name).getByTestId('add-to-cart').click();
    }
  }

  async openCart() {
    await this.cartLink.click();
  }
}
