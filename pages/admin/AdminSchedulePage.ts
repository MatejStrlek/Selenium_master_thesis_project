import { By, WebElement } from 'selenium-webdriver';
import { BasePage } from '../BasePage';

export interface ScheduleFormData {
  courseId?: number;
  dayOfWeek?: string;
  startTime?: string;
  endTime?: string;
  room?: string;
}

/** /admin/schedule — list, create, edit, delete. */
export class AdminSchedulePage extends BasePage {
  async open(): Promise<void> {
    await this.goto('/admin/schedule');
  }

  /**
   * Rows carry `data-testid="schedule-row-{numeric id}"`, unknown to a
   * caller before creation — matched by room text instead (a plain `<td>`,
   * not `<strong>`, unlike AdminCoursesPage's course-code rows).
   */
  private scheduleRowLocator(room: string): By {
    return By.xpath(`//tr[td[normalize-space()="${room}"]]`);
  }

  private async findScheduleRow(room: string): Promise<WebElement> {
    return this.wait.located(this.scheduleRowLocator(room));
  }

  private async waitForListPage(): Promise<void> {
    await this.wait.located(By.css('[data-testid="create-schedule-button"]'));
  }

  private async fillForm(data: ScheduleFormData): Promise<void> {
    if (data.courseId !== undefined) await this.selectByLabel('Course', String(data.courseId));
    if (data.dayOfWeek) await this.selectByLabel('Day of Week', data.dayOfWeek);
    if (data.startTime) await this.setValueByLabel('Start Time', data.startTime);
    if (data.endTime) await this.setValueByLabel('End Time', data.endTime);
    if (data.room) await this.fillByLabel('Room', data.room);
  }

  async createEntry(data: Required<ScheduleFormData>): Promise<void> {
    await this.waitAndClick(By.css('[data-testid="create-schedule-button"]'));
    await this.wait.located(By.css('[data-testid="schedule-form"]'));
    await this.fillForm(data);
    await this.waitAndClick(By.css('[data-testid="schedule-form-submit"]'));
    await this.waitForListPage();
  }

  async editEntry(room: string, data: ScheduleFormData): Promise<void> {
    const row = await this.findScheduleRow(room);
    await this.click(await row.findElement(By.css('[data-testid^="edit-schedule-"]')));
    await this.wait.located(By.css('[data-testid="schedule-form"]'));
    await this.fillForm(data);
    await this.waitAndClick(By.css('[data-testid="schedule-form-submit"]'));
    await this.waitForListPage();
  }

  /** Native `confirm()` dialog, same pattern as AdminCoursesPage.deleteCourse. */
  async deleteEntry(room: string): Promise<void> {
    const row = await this.findScheduleRow(room);
    await this.click(await row.findElement(By.css('[data-testid^="delete-schedule-"]')));
    await this.wait.acceptAlert();
    await this.wait.replaced(row);
  }

  async expectEntryVisible(room: string): Promise<void> {
    await this.wait.visible(this.scheduleRowLocator(room));
  }

  async expectEntryHidden(room: string): Promise<void> {
    await this.wait.gone(this.scheduleRowLocator(room));
  }
}
