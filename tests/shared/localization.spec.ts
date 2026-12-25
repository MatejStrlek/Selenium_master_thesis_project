import { By, WebDriver } from 'selenium-webdriver';
import { openSession, closeSession } from '../../utils/session';
import { Wait } from '../../utils/wait';
import { LoginPage } from '../../pages/LoginPage';
import { DashboardPage } from '../../pages/DashboardPage';
import { StudentCoursesPage } from '../../pages/student/StudentCoursesPage';
import { AdminCoursesPage } from '../../pages/admin/AdminCoursesPage';
import { StudentCourseContentPage } from '../../pages/student/StudentCourseContentPage';
import { primaryUsers, courseId } from '../../utils/test-data';

/**
 * The language dropdown lives in the shared navbar every authenticated role
 * sees, and Spring's SessionLocaleResolver keys locale off the HTTP session,
 * not the request. Every test below therefore opens a session without a role
 * and logs in itself, in every variant: a login shared between tests (S2)
 * would leak one test's language into another.
 */
const roleCases = [
  { username: primaryUsers.admin.username, password: primaryUsers.admin.password, firstName: 'Admin' },
  { username: primaryUsers.professor.username, password: primaryUsers.professor.password, firstName: 'Milica' },
  { username: primaryUsers.student.username, password: primaryUsers.student.password, firstName: 'Sara' },
];

async function expectText(driver: WebDriver, tag: string, text: string): Promise<void> {
  await new Wait(driver).visible(By.xpath(`//${tag}[normalize-space()="${text}"]`));
}

describe('Language switching', () => {
  let driver: WebDriver;

  afterEach(async () => {
    await closeSession();
  });

  for (const { username, password, firstName } of roleCases) {
    it(`${username} sees the dashboard translated in all 3 supported languages`, async () => {
      driver = await openSession();
      const loginPage = new LoginPage(driver);
      const dashboardPage = new DashboardPage(driver);

      await loginPage.open();
      await loginPage.login(username, password);
      await loginPage.expectLoggedIn();

      await dashboardPage.open();
      await expectText(driver, 'span', `Welcome, ${firstName}!`);

      await dashboardPage.switchLanguage('hr');
      await expectText(driver, 'span', `Dobro došao, ${firstName}!`);

      await dashboardPage.switchLanguage('de');
      await expectText(driver, 'span', `Willkommen, ${firstName}!`);
    });
  }
});

describe('Language persistence', () => {
  let driver: WebDriver;

  afterEach(async () => {
    await closeSession();
  });

  it('locale persists across navigation without a ?lang= param', async () => {
    driver = await openSession();
    const loginPage = new LoginPage(driver);
    const dashboardPage = new DashboardPage(driver);
    const studentCoursesPage = new StudentCoursesPage(driver);

    await loginPage.open();
    await loginPage.login(primaryUsers.student.username, primaryUsers.student.password);
    await loginPage.expectLoggedIn();

    await dashboardPage.open();
    await dashboardPage.switchLanguage('hr');
    await expectText(driver, 'h3', 'Studentski portal');

    // Navigate to a different page with no ?lang= param.
    await studentCoursesPage.open();

    // nav.courses = "Kolegiji" in messages_hr.properties
    await expectText(driver, 'a', 'Kolegiji');
  });
});

describe('Content-bearing page localization', () => {
  let driver: WebDriver;

  afterEach(async () => {
    await closeSession();
  });

  it('admin sees the course list page translated', async () => {
    driver = await openSession();
    const loginPage = new LoginPage(driver);
    const adminCoursesPage = new AdminCoursesPage(driver);

    await loginPage.open();
    await loginPage.login(primaryUsers.admin.username, primaryUsers.admin.password);
    await loginPage.expectLoggedIn();

    await adminCoursesPage.open();

    await adminCoursesPage.switchLanguage('hr');
    await expectText(driver, 'a', 'Dodaj novi predmet');
    await expectText(driver, 'th', 'Bodovi');

    await adminCoursesPage.switchLanguage('de');
    await expectText(driver, 'a', 'Neuen Kurs hinzufügen');
    await expectText(driver, 'th', 'Credits');
  });

  it('student sees the course materials page translated', async () => {
    driver = await openSession();
    const loginPage = new LoginPage(driver);
    const studentCourseContentPage = new StudentCourseContentPage(driver);

    await loginPage.open();
    await loginPage.login(primaryUsers.student.username, primaryUsers.student.password);
    await loginPage.expectLoggedIn();

    await studentCourseContentPage.open(courseId.cs101);

    await studentCourseContentPage.switchLanguage('hr');
    await expectText(driver, 'h4', 'Materijali za kolegij');

    await studentCourseContentPage.switchLanguage('de');
    await expectText(driver, 'h4', 'Kursmaterialien');
  });
});
