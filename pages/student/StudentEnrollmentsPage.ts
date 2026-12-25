import { By, WebElement } from 'selenium-webdriver';
import { BasePage } from '../BasePage';

/** /student/courses/my-courses — the student's active enrollments. */
export class StudentEnrollmentsPage extends BasePage {
  async open(): Promise<void> {
    await this.goto('/student/courses/my-courses');
  }

  /** Course code is a plain `<td>` here (no `<strong>`), unlike the available-courses list. */
  private enrollmentRowLocator(courseCode: string): By {
    return By.xpath(`//tr[td[normalize-space()="${courseCode}"]]`);
  }

  private async findEnrollmentRow(courseCode: string): Promise<WebElement> {
    return this.wait.located(this.enrollmentRowLocator(courseCode));
  }

  /** Native `confirm()` dialog, same pattern as the admin/professor delete flows. */
  async drop(courseCode: string): Promise<void> {
    const row = await this.findEnrollmentRow(courseCode);
    await this.click(await row.findElement(By.css('[data-testid^="drop-enrollment-"]')));
    await this.wait.acceptAlert();
    await this.wait.replaced(row);
  }

  async expectEnrolled(courseCode: string): Promise<void> {
    await this.wait.visible(this.enrollmentRowLocator(courseCode));
  }

  async expectNotEnrolled(courseCode: string): Promise<void> {
    await this.wait.gone(this.enrollmentRowLocator(courseCode));
  }
}
