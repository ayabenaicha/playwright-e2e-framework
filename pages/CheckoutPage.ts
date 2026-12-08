import { type Locator, type Page } from '@playwright/test';

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutPage {
  readonly error: Locator;
  readonly confirmationTitle: Locator;
  readonly orderId: Locator;
  readonly orderTotal: Locator;

  constructor(private readonly page: Page) {
    this.error = page.getByTestId('checkout-error');
    this.confirmationTitle = page.getByTestId('confirmation-title');
    this.orderId = page.getByTestId('order-id');
    this.orderTotal = page.getByTestId('order-total');
  }

  async fill(customer: Customer) {
    await this.page.getByTestId('first-name').fill(customer.firstName);
    await this.page.getByTestId('last-name').fill(customer.lastName);
    await this.page.getByTestId('postal-code').fill(customer.postalCode);
  }

  async confirm() {
    await this.page.getByTestId('confirm-order').click();
  }
}
