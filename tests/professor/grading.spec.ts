import { expect } from 'chai';
import { openSession, closeSession } from '../../utils/session';
import { ProfessorCoursesPage } from '../../pages/professor/ProfessorCoursesPage';
import { ProfessorGradingPage } from '../../pages/professor/ProfessorGradingPage';
import { prepareDownloadDir } from '../../utils/downloads';
import { course } from '../../utils/test-data';

describe('Professor grading', () => {
  let professorCoursesPage: ProfessorCoursesPage;
  let professorGradingPage: ProfessorGradingPage;

  beforeEach(async () => {
    const driver = await openSession('professor');
    await prepareDownloadDir(driver);

    professorCoursesPage = new ProfessorCoursesPage(driver);
    professorGradingPage = new ProfessorGradingPage(driver);
  });

  afterEach(async () => {
    await closeSession();
  });

  // Reads MATH201's roster, deliberately separate from CS101 below, which
  // grades away CS101's first available student — sharing one course
  // between "reads a pre-seeded grade" and "grades away first available"
  // caused real, repeated failures in the Playwright reference suite (see
  // its README Suite Health note).
  it('shows a pre-seeded grade for a still-active enrollment', async () => {
    await professorCoursesPage.open();
    await professorCoursesPage.manageStudents(course.math201);
    await professorGradingPage.expectCurrentGrade('Petrovic', 3);
  });

  it('grading a student completes their enrollment and removes them from the active roster', async () => {
    await professorCoursesPage.open();
    await professorCoursesPage.manageStudents(course.cs101);

    const gradedStudent = await professorGradingPage.gradeFirstAvailableStudent(5);
    await professorGradingPage.expectNotInRoster(gradedStudent);
  });

  it('exports the course roster as a CSV download', async () => {
    await professorCoursesPage.open();
    await professorCoursesPage.manageStudents(course.cs101);

    const filename = await professorGradingPage.exportCsv();
    expect(filename.toLowerCase()).to.include('.csv');
  });
});
