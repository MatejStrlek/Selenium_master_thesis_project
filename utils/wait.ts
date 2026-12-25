import { By, error, until, WebDriver, WebElement } from 'selenium-webdriver';
import { DEFAULT_TIMEOUT } from './env';

/** selenium-webdriver polls every 200 ms by default. */
const POLL_INTERVAL = 50;

/**
 * Every explicit wait of the suite. All of them share one timeout and one
 * polling interval, and an element replaced while it is being checked counts
 * as "not yet" instead of failing the test.
 */
export class Wait {
  constructor(private readonly driver: WebDriver) {}

  async until<T>(condition: () => Promise<T>, message: string): Promise<T> {
    return this.driver.wait(
      async () => {
        try {
          return await condition();
        } catch (e) {
          if (e instanceof error.StaleElementReferenceError) return false as T;
          throw e;
        }
      },
      DEFAULT_TIMEOUT,
      message,
      POLL_INTERVAL,
    ) as Promise<T>;
  }

  async located(locator: By): Promise<WebElement> {
    const [element] = await this.until(async () => {
      const found = await this.driver.findElements(locator);
      return found.length > 0 && found;
    }, `Expected ${locator} to be present`) as WebElement[];
    return element;
  }

  async visible(locator: By): Promise<WebElement> {
    return this.until(async () => {
      const [element] = await this.driver.findElements(locator);
      return element && (await element.isDisplayed()) && element;
    }, `Expected ${locator} to be visible`) as Promise<WebElement>;
  }

  async shown(element: WebElement): Promise<void> {
    await this.until(() => element.isDisplayed(), 'Expected the element to be visible');
  }

  async gone(locator: By): Promise<void> {
    await this.until(
      async () => (await this.driver.findElements(locator)).length === 0,
      `Expected ${locator} to be gone`,
    );
  }

  /** Waits until the page that contained `element` has been replaced. */
  async replaced(element: WebElement): Promise<void> {
    await this.driver.wait(until.stalenessOf(element), DEFAULT_TIMEOUT, 'Expected the page to change', POLL_INTERVAL);
  }

  async urlContains(fragment: string): Promise<void> {
    await this.until(
      async () => (await this.driver.getCurrentUrl()).includes(fragment),
      `Expected the URL to contain "${fragment}"`,
    );
  }

  async acceptAlert(): Promise<void> {
    const alert = await this.driver.wait(until.alertIsPresent(), DEFAULT_TIMEOUT, 'Expected a dialog', POLL_INTERVAL);
    await alert.accept();
  }
}
