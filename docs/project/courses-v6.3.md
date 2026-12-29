# Zinlingo V6.3 – Sprint 1

Apply both Prisma migrations (20261229000000_courses and 20261229010000_isolate_runs) before rolling out the API. Existing LessonRun records remain independent practice. Roll back application binaries first and keep both indexes and the new schema. Reintroducing the old unique index can fail after learners start parallel runs.

## Studio
Open Studio → Khóa học. Enter the study locale (independent of UI), title and a lowercase slug. Add chapters and published lessons. Set prerequisites within the same course. Saving submits the entire ordered list with its revision. On conflict, refresh the list and reselect the course before editing. The locale and slug are immutable. Grant or revoke an exemption with the enrolled username and target lesson key. Exemption allows access without awarding completion.

## Learn
Sign in and open the course tab or /?course=en/english-a1 after creating that course. Enrollment pins the chapter structure, lesson keys and prerequisites. Titles and active lesson content can change. A withdrawn lesson remains in the denominator and appears as unavailable. Restore it before expecting affected learners to finish. Free practice does not grant course progress.

## Verification
Run pnpm check, pnpm build, node --test tests/unit/*.test.mjs and node scripts/boundaries.mjs. Set COURSE_TEST_DATABASE_URL to a migrated disposable PostgreSQL database with the original A1 and A2 sample editions and run node tests/integration/courses.cjs. The script creates fixture accounts and courses. Discard that database after testing.

- LINGO-76 — same slug across two locales succeeds, duplicate within one locale fails.
- LINGO-77 — reorder chapters, reload, reject stale writes with HTTP 409.
- LINGO-78 — reject a cycle, deny a locked lesson, grant and revoke a waiver, then complete the prerequisite.
- LINGO-79 — after adding a fourth lesson verify old progress 2/3, new progress 0/4, then finish the old enrollment. An unfinished free-practice run must stay independent.
