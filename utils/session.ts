import { IWebDriverOptionsCookie, WebDriver } from 'selenium-webdriver';
import { LoginPage } from '../pages/LoginPage';
import { createDriver } from './driver';
import { primaryUsers } from './test-data';
import { baseURL } from './env';
import { timed, startTest, finishTest } from './timing';

/**
 * Suite-design variants of the ablation study. Every test opens and closes
 * its browser here, so test bodies are identical in all variants.
 *
 *   S0  new browser per test, UI login per test
 *   S1  one browser per spec file (state reset between tests), UI login per test
 *   S2  as S1, but each role logs in once and its cookies are injected
 *   S3  as S2; every explicit wait goes through utils/wait.ts (this branch)
 */
const variant = process.env.VARIANT ?? 'S0';
if (!['S0', 'S1', 'S2', 'S3'].includes(variant)) throw new Error(`Unknown Selenium variant "${variant}"`);
const shareBrowser = variant !== 'S0';
const reuseLogin = variant === 'S2' || variant === 'S3';

export type Role = keyof typeof primaryUsers;

let driver: WebDriver | undefined;
let driverFile: string | undefined;
let currentFile: string | undefined;
const roleCookies = new Map<Role, IWebDriverOptionsCookie[]>();

async function quitDriver(): Promise<void> {
  const old = driver;
  driver = undefined;
  await old?.quit();
}

async function login(d: WebDriver, role: Role): Promise<void> {
  const loginPage = new LoginPage(d);
  await loginPage.open();
  const saved = roleCookies.get(role);
  if (saved) {
    // Already on the app's origin, which addCookie() requires.
    for (const cookie of saved) await d.manage().addCookie(cookie);
    return;
  }
  await loginPage.login(primaryUsers[role].username, primaryUsers[role].password);
  await loginPage.expectLoggedIn();
  if (reuseLogin) roleCookies.set(role, await d.manage().getCookies());
}

/** Returns a clean browser, logged in as `role` when one is given. */
export async function openSession(role?: Role): Promise<WebDriver> {
  const d = await timed('session', async () => {
    if (driver && driverFile !== currentFile) await quitDriver();
    driver ??= await createDriver();
    driverFile = currentFile;
    return driver;
  });
  if (role) await timed('login', () => login(d, role));
  return d;
}

/** Ends the test's session: quits the browser, or only resets it when shared. */
export async function closeSession(): Promise<void> {
  await timed('close', async () => {
    if (!driver) return;
    if (!shareBrowser) return quitDriver();
    try {
      // Cookies and storage are per origin, so make sure we are on the app's.
      if (!(await driver.getCurrentUrl()).startsWith(baseURL)) await driver.get(`${baseURL}/login`);
      await driver.executeScript('localStorage.clear(); sessionStorage.clear();');
      await driver.manage().deleteAllCookies();
    } catch {
      // Not resettable (e.g. an open dialog after a failed test): start fresh.
      await quitDriver();
    }
  });
}

export const mochaHooks = {
  beforeEach(this: Mocha.Context): void {
    currentFile = this.currentTest?.file;
    startTest(this.currentTest?.fullTitle() ?? '');
  },
  afterEach(this: Mocha.Context): void {
    finishTest();
  },
  async afterAll(): Promise<void> {
    await quitDriver();
  },
};
