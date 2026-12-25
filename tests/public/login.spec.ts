import { expect } from 'chai';
import { WebDriver } from 'selenium-webdriver';
import { openSession, closeSession } from '../../utils/session';
import { LoginPage } from '../../pages/LoginPage';

describe('Login page', () => {
  let driver: WebDriver;
  let loginPage: LoginPage;

  beforeEach(async () => {
    driver = await openSession();
    loginPage = new LoginPage(driver);
    await loginPage.open();
  });

  afterEach(async () => {
    await closeSession();
  });

  it('shows username, password, and submit fields', async () => {
    expect(await driver.findElement({ css: '#username' }).isDisplayed()).to.be.true;
    expect(await driver.findElement({ css: '#password' }).isDisplayed()).to.be.true;
    expect(await driver.findElement({ css: 'button[type=submit]' }).isDisplayed()).to.be.true;
  });

  it('shows an error on invalid credentials', async () => {
    await loginPage.login('wronguser', 'wrongpassword');
    const errorMessage = await loginPage.getErrorMessage();
    expect(errorMessage).to.include('Invalid username or password');
  });

  it('redirects an unauthenticated visit to a protected route to /login', async () => {
    await loginPage.goto('/admin/courses');
    await loginPage.waitForUrlContains('/login');
    expect(await driver.getCurrentUrl()).to.include('/login');
  });
});
