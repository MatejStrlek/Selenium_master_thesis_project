import { expect } from 'chai';
import { openSession, closeSession } from '../../utils/session';
import { AdminCoursesPage } from '../../pages/admin/AdminCoursesPage';

describe('Admin course management', () => {
  let adminCoursesPage: AdminCoursesPage;

  // Course codes created by the current test, deleted in afterEach so a
  // leftover course never breaks the next run (the seed DB only resets on
  // container restart, and course codes must be unique).
  const createdCourseCodes: string[] = [];

  beforeEach(async () => {
    adminCoursesPage = new AdminCoursesPage(await openSession('admin'));
    await adminCoursesPage.open();
  });

  afterEach(async () => {
    for (const code of createdCourseCodes.splice(0)) {
      await adminCoursesPage.open();
      await adminCoursesPage.deleteCourse(code);
    }
    await closeSession();
  });

  it('lists seeded courses', async () => {
    await adminCoursesPage.expectCourseVisible('CS101');
  });

  it('creates a new course', async () => {
    await adminCoursesPage.createCourse({
      courseCode: 'TEST101',
      courseName: 'New Verification Course',
      credits: 3,
    });
    createdCourseCodes.push('TEST101');

    await adminCoursesPage.expectCourseVisible('TEST101');
  });

  it('edits an existing course', async () => {
    await adminCoursesPage.createCourse({
      courseCode: 'TEST102',
      courseName: 'Editable Course',
      credits: 3,
    });
    createdCourseCodes.push('TEST102');

    await adminCoursesPage.open();
    await adminCoursesPage.editCourse('TEST102', { courseName: 'Renamed Course' });

    const rowText = await adminCoursesPage.getCourseRowText('TEST102');
    expect(rowText).to.include('Renamed Course');
  });

  it('deletes a course', async () => {
    await adminCoursesPage.createCourse({
      courseCode: 'TEST103',
      courseName: 'Deletable Course',
      credits: 3,
    });

    await adminCoursesPage.open();
    await adminCoursesPage.deleteCourse('TEST103');

    await adminCoursesPage.expectCourseHidden('TEST103');
  });
});
