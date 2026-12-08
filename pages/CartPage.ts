import { type Locator, type Page } from '@playwright/test';

export class CartPage {
  readonly lines: Locator;
  readonly total: Locator;
  readonly empty: Locator;
  readonly checkout: Locator;

  constructor(private readonly page: Page) {
    this.lines = page.getByTestId('cart-line');
    this.total = page.getByTestId('cart-total');
    this.empty = page.getByTestId('empty-cart');
    this.checkout = page.getByTestId('checkout');
  }

  line(name: string) {
    return this.lines.filter({ hasText: name });
  }

  async remove(name: string) {
    await this.line(name).getByTestId('remove-line').click();
  }
}
