import { By, WebElement } from 'selenium-webdriver';
import { BasePage } from '../BasePage';

/** /student/courses — courses available to enroll in. */
export class StudentCoursesPage extends BasePage {
  async open(): Promise<void> {
    await this.goto('/student/courses');
  }

  private courseRowLocator(courseCode: string): By {
    return By.xpath(`//tr[td/strong[normalize-space()="${courseCode}"]]`);
  }

  async findCourseRow(courseCode: string): Promise<WebElement> {
    return this.wait.located(this.courseRowLocator(courseCode));
  }

  async enroll(courseCode: string): Promise<void> {
    const row = await this.findCourseRow(courseCode);
    await this.click(await row.findElement(By.css('[data-testid^="enroll-course-"]')));
  }
}
