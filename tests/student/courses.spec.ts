import { openSession, closeSession } from '../../utils/session';
import { StudentCoursesPage } from '../../pages/student/StudentCoursesPage';
import { StudentEnrollmentsPage } from '../../pages/student/StudentEnrollmentsPage';
import { course } from '../../utils/test-data';

describe('Student course enrollment', () => {
  let studentCoursesPage: StudentCoursesPage;
  let studentEnrollmentsPage: StudentEnrollmentsPage;

  beforeEach(async () => {
    const driver = await openSession('student');
    studentCoursesPage = new StudentCoursesPage(driver);
    studentEnrollmentsPage = new StudentEnrollmentsPage(driver);
  });

  afterEach(async () => {
    await closeSession();
  });

  it('can enroll in an available course', async () => {
    await studentCoursesPage.open();
    await studentCoursesPage.enroll(course.phy201);

    await studentEnrollmentsPage.open();
    await studentEnrollmentsPage.expectEnrolled(course.phy201);

    // leave the world as found, so this test is safe to re-run
    await studentEnrollmentsPage.drop(course.phy201);
  });

  it('can drop an enrolled course', async () => {
    await studentCoursesPage.open();
    await studentCoursesPage.enroll(course.eng201);

    await studentEnrollmentsPage.open();
    await studentEnrollmentsPage.expectEnrolled(course.eng201);

    await studentEnrollmentsPage.drop(course.eng201);
    await studentEnrollmentsPage.expectNotEnrolled(course.eng201);
  });
});
