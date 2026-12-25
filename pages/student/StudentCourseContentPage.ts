import { By, WebElement } from 'selenium-webdriver';
import { BasePage } from '../BasePage';

/**
 * /student/courses/{courseId}/content — published content list, plus the
 * single-item view page. `StudentCourseContentController` only ever shows
 * published content to students; unpublished items simply don't appear.
 */
export class StudentCourseContentPage extends BasePage {
  async open(courseId: number): Promise<void> {
    await this.goto(`/student/courses/${courseId}/content`);
  }

  /** Rows are keyed by the content's numeric id (unknown to callers) — matched by title text instead. */
  private contentRowLocator(title: string): By {
    return By.xpath(`//tr[td/strong[normalize-space()="${title}"]]`);
  }

  private async findContentRow(title: string): Promise<WebElement> {
    return this.wait.located(this.contentRowLocator(title));
  }

  async viewContent(title: string): Promise<void> {
    const row = await this.findContentRow(title);
    await this.click(await row.findElement(By.css('[data-testid^="view-content-"]')));
  }

  async expectContentVisible(title: string): Promise<void> {
    await this.wait.visible(this.contentRowLocator(title));
  }

  async expectContentHidden(title: string): Promise<void> {
    await this.wait.gone(this.contentRowLocator(title));
  }
}
