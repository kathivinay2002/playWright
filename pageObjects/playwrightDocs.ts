import type { Locator, Page } from '@playwright/test';
import { devConfigs } from '../configs/devConfigs';
import { BasePage } from './base';

function isDevUrlName(urlName: string): urlName is keyof typeof devConfigs.urls {
  return Object.hasOwn(devConfigs.urls, urlName);
}

export class PlaywrightDocsPage extends BasePage {
  private readonly linkByName: (name: string) => Locator;

  constructor(page: Page) {
    super(page);
    this.linkByName = (name) => page.getByRole('link', { name });
  }

  async open(urlName: string): Promise<void> {
    if (!isDevUrlName(urlName)) {
      throw new Error(`Unknown Dev URL "${urlName}" in the feature Examples table.`);
    }

    await this.page.goto(devConfigs.urls[urlName]);
  }

  async clickLink(name: string): Promise<void> {
    await this.linkByName(name).click();
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }
}
