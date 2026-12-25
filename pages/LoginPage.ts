import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private usernameInput = By.css('#username');
  private passwordInput = By.css('#password');
  private submitButton = By.css('button[type=submit]');
  private errorAlert = By.css('[data-testid="login-error"]');

  async open(): Promise<void> {
    await this.goto('/login');
  }

  async login(username: string, password: string): Promise<void> {
    await this.driver.findElement(this.usernameInput).sendKeys(username);
    await this.driver.findElement(this.passwordInput).sendKeys(password);
    await this.driver.findElement(this.submitButton).click();
  }

  async getErrorMessage(): Promise<string> {
    const alert = await this.wait.located(this.errorAlert);
    await this.wait.shown(alert);
    return alert.getText();
  }

  async expectLoggedIn(): Promise<void> {
    await this.waitForUrlContains('/dashboard');
  }
}
