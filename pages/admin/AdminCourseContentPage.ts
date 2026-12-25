import { By, WebElement } from 'selenium-webdriver';
import { BasePage } from '../BasePage';

export type ContentType = 'LECTURE' | 'ASSIGNMENT' | 'QUIZ' | 'READING_MATERIAL' | 'ANNOUNCEMENT' | 'OTHER';

export interface ContentFormData {
  title?: string;
  contentType?: ContentType;
  description?: string;
  content?: string;
}

/** /admin/courses/{courseId}/content — list, create, edit, delete, publish toggle. */
export class AdminCourseContentPage extends BasePage {
  async open(courseId: number): Promise<void> {
    await this.goto(`/admin/courses/${courseId}/content`);
  }

  /**
   * Rows carry `data-testid="content-row-{numeric id}"`, unknown before
   * creation — matched by title text instead (a `<strong>`, like
   * AdminCoursesPage's course-code rows).
   */
  private contentRowLocator(title: string): By {
    return By.xpath(`//tr[td/strong[normalize-space()="${title}"]]`);
  }

  private async findContentRow(title: string): Promise<WebElement> {
    return this.wait.located(this.contentRowLocator(title));
  }

  private async waitForListPage(): Promise<void> {
    await this.wait.located(By.css('[data-testid="create-content-button"]'));
  }

  /**
   * The `Short Description` field's `id` differs between the create form
   * (`#description`) and the edit form (`#contentDescription`) — a real
   * inconsistency in the app's own templates. `fillByLabel` (finds the
   * field via its `<label>`, like Playwright's `getByLabel`) sidesteps it
   * entirely instead of special-casing both ids per form.
   */
  private async fillForm(data: ContentFormData): Promise<void> {
    if (data.title !== undefined) await this.fillByLabel('Title', data.title);
    if (data.contentType) await this.selectByLabel('Content Type', data.contentType);
    if (data.description !== undefined) await this.fillByLabel('Short Description', data.description);
    if (data.content !== undefined) await this.fillByLabel('Content', data.content);
  }

  async createContent(courseId: number, data: Required<Pick<ContentFormData, 'title' | 'contentType'>> & ContentFormData): Promise<void> {
    await this.open(courseId);
    await this.waitAndClick(By.css('[data-testid="create-content-button"]'));
    await this.wait.located(By.css('[data-testid="content-form"]'));
    await this.fillForm(data);
    await this.waitAndClick(By.css('[data-testid="content-form-submit"]'));
    await this.waitForListPage();
  }

  async editContent(courseId: number, title: string, data: ContentFormData): Promise<void> {
    await this.open(courseId);
    const row = await this.findContentRow(title);
    await this.click(await row.findElement(By.css('[data-testid^="edit-content-"]')));
    await this.wait.located(By.css('[data-testid="content-form"]'));
    await this.fillForm(data);
    await this.waitAndClick(By.css('[data-testid="content-form-submit"]'));
    await this.waitForListPage();
  }

  /** Native `confirm()` dialog, same pattern as AdminCoursesPage.deleteCourse. */
  async deleteContent(courseId: number, title: string): Promise<void> {
    await this.open(courseId);
    const row = await this.findContentRow(title);
    await this.click(await row.findElement(By.css('[data-testid^="delete-content-"]')));
    await this.wait.acceptAlert();
    await this.wait.replaced(row);
  }

  /** A plain POST form submit, no confirm dialog — the row's own id survives the reload, its DOM node doesn't. */
  async togglePublish(courseId: number, title: string): Promise<void> {
    await this.open(courseId);
    const row = await this.findContentRow(title);
    await this.click(await row.findElement(By.css('[data-testid^="toggle-publish-content-"]')));
    await this.wait.replaced(row);
  }

  async expectContentVisible(title: string): Promise<void> {
    await this.wait.visible(this.contentRowLocator(title));
  }

  async expectContentHidden(title: string): Promise<void> {
    await this.wait.gone(this.contentRowLocator(title));
  }

  async getContentRowText(title: string): Promise<string> {
    const row = await this.findContentRow(title);
    return row.getText();
  }
}
