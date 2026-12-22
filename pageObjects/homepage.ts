import type { Locator, Page } from '@playwright/test';
import { BasePage } from './base';

export class HomepagePage extends BasePage {
  private readonly cardHeadingByName: (name: string) => Locator;

  constructor(page: Page) {
    super(page);
    this.cardHeadingByName = (name) =>
      page.getByRole('heading', { name, exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async clickCard(name: string): Promise<void> {
    await this.cardHeadingByName(name).click();
  }
}
