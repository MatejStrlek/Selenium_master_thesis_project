import { By, WebElement } from 'selenium-webdriver';
import { BasePage } from '../BasePage';

export interface UserFormData {
  username?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: 'STUDENT' | 'PROFESSOR' | 'ADMIN';
}

/** /admin/users — list (with role filter), create, edit, delete. */
export class AdminUsersPage extends BasePage {
  async open(): Promise<void> {
    await this.goto('/admin/users');
  }

  async filterByRole(role: 'STUDENT' | 'PROFESSOR' | 'ADMIN' | ''): Promise<void> {
    await this.selectByLabel('Filter by Role', role);
    // The filter <select> auto-submits via onchange, a real page navigation —
    // wait for the table to re-render before the caller asserts on it.
    await this.wait.located(By.css('table'));
  }

  /**
   * Rows carry `data-testid="user-row-{numeric id}"`, unknown before
   * creation — matched by username text instead (a plain `<td>`).
   */
  private userRowLocator(username: string): By {
    return By.xpath(`//tr[td[normalize-space()="${username}"]]`);
  }

  private async findUserRow(username: string): Promise<WebElement> {
    return this.wait.located(this.userRowLocator(username));
  }

  /**
   * `/admin/users/register` redirects to `/dashboard` on success (not back
   * to the list) — navigates back to `/admin/users` itself once done, so
   * callers don't need to know that quirk (mirrors the Playwright repo's
   * own `AdminUsersPage.createUser()`). Waiting for that `/dashboard`
   * redirect to actually land before navigating away again is required,
   * not defensive: on Firefox, calling `this.open()` right after the
   * submit click races GeckoDriver's own click-then-navigate completion
   * timing — confirmed 100% reproducible (H6, see
   * ../../Master-thesis-final-project-code/docs/FRAMEWORK-EVALUATION-RESULTS.md) —
   * where the second navigation can start before the first redirect
   * resolves, leaving the browser stuck mid-navigation instead of on
   * `/admin/users`, so the new row is never actually there to find.
   */
  async createUser(data: Required<UserFormData>): Promise<void> {
    await this.waitAndClick(By.css('[data-testid="create-user-button"]'));
    await this.wait.located(By.css('[data-testid="user-form"]'));
    await this.fillByLabel('Username', data.username);
    await this.fillByLabel('Password', data.password);
    await this.fillByLabel('First Name', data.firstName);
    await this.fillByLabel('Last Name', data.lastName);
    await this.fillByLabel('Email', data.email);
    await this.selectByLabel('Role', data.role);
    await this.waitAndClick(By.css('[data-testid="user-form-submit"]'));
    await this.waitForUrlContains('/dashboard');
    await this.open();
  }

  /**
   * Same unguarded-redirect race as `createUser()` (see its comment) — the
   * edit form's submit also redirects (to `/admin/users`), and callers
   * immediately re-navigate to that same URL. Waiting for the form itself
   * to go stale confirms the redirect actually landed before returning,
   * found on Firefox via H6's re-verification pass (GeckoDriver's
   * click-then-navigate timing again), same as `createUser()`.
   */
  async editUser(username: string, data: Omit<UserFormData, 'username' | 'password'>): Promise<void> {
    const row = await this.findUserRow(username);
    await this.click(await row.findElement(By.css('[data-testid^="edit-user-"]')));
    const form = await this.wait.located(By.css('[data-testid="user-form"]'));
    if (data.firstName) await this.fillByLabel('First Name', data.firstName);
    if (data.lastName) await this.fillByLabel('Last Name', data.lastName);
    if (data.email) await this.fillByLabel('Email', data.email);
    if (data.role) await this.selectByLabel('Role', data.role);
    await this.waitAndClick(By.css('[data-testid="user-form-submit"]'));
    await this.wait.replaced(form);
  }

  /** Native `confirm()` dialog, same pattern as AdminCoursesPage.deleteCourse. */
  async deleteUser(username: string): Promise<void> {
    const row = await this.findUserRow(username);
    await this.click(await row.findElement(By.css('[data-testid^="delete-user-"]')));
    await this.wait.acceptAlert();
    await this.wait.replaced(row);
  }

  async expectUserVisible(username: string): Promise<void> {
    await this.wait.visible(this.userRowLocator(username));
  }

  async expectUserHidden(username: string): Promise<void> {
    await this.wait.gone(this.userRowLocator(username));
  }

  async getUserRowText(username: string): Promise<string> {
    const row = await this.findUserRow(username);
    return row.getText();
  }
}
