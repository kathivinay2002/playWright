import type { Locator, Page } from '@playwright/test';
import { UI_ASSERTION_TIMEOUT_MS } from '../constants/uiConstants';
import { BasePage } from './base';

export class AboutUsPage extends BasePage {
  private readonly leftPaneItems: Locator;
  private readonly mainHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.leftPaneItems = page.locator('.tab-slider--nav .nav-tabs > li');
    this.mainHeading = page.getByRole('heading', { level: 1 });
  }

  async getLeftPaneItemNames(): Promise<string[]> {
    await this.leftPaneItems.first().waitFor({
      state: 'visible',
      timeout: UI_ASSERTION_TIMEOUT_MS,
    });
    const itemNames = await this.leftPaneItems.allTextContents();
    return itemNames.map((name) => name.trim()).filter(Boolean);
  }

  async clickLeftPaneItem(name: string): Promise<void> {
    await this.leftPaneItems.getByText(name, { exact: true }).click();
  }

  getMainHeading(): Locator {
    return this.mainHeading;
  }

  async getMainHeadingText(): Promise<string> {
    return (await this.mainHeading.textContent())?.trim() ?? 'not found';
  }
}
