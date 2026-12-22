import type { Locator, Page } from '@playwright/test';

export class BasePage {
  protected readonly headingByName: (name: string) => Locator;

  constructor(protected readonly page: Page) {
    this.headingByName = (name) =>
      this.page.getByRole('heading', { name, exact: true });
  }

  getHeading(name: string): Locator {
    return this.headingByName(name);
  }

  getPathname(): string {
    return new URL(this.page.url()).pathname;
  }
}
