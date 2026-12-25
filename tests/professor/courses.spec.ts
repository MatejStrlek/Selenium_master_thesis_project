import { expect } from 'chai';
import { openSession, closeSession } from '../../utils/session';
import { ProfessorCoursesPage } from '../../pages/professor/ProfessorCoursesPage';
import { course, courseId } from '../../utils/test-data';

describe('Professor course list', () => {
  let professorCoursesPage: ProfessorCoursesPage;

  beforeEach(async () => {
    professorCoursesPage = new ProfessorCoursesPage(await openSession('professor'));
    await professorCoursesPage.open();
  });

  afterEach(async () => {
    await closeSession();
  });

  it('shows only courses the professor teaches', async () => {
    await professorCoursesPage.findCourseRow(course.cs101);
    const bio101Count = await professorCoursesPage.courseRowCount(course.bio101);
    expect(bio101Count).to.equal(0);
  });

  it("redirects with an unauthorized error when accessing another professor's roster", async () => {
    await professorCoursesPage.goto(`/professor/courses/${courseId.bio101}/students`);
    await professorCoursesPage.waitForUrlContains('error=unauthorized');
  });
});
