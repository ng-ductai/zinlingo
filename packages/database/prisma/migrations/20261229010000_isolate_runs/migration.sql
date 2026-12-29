BEGIN;
-- Existing rows allow only one pending run per learner and lesson.
-- Keep that guarantee separately for free practice and each course.
CREATE UNIQUE INDEX "pending_practice_run"
 ON "LessonRun" ("userId", "lesson")
 WHERE "steps" < 3 AND "courseId" IS NULL;
CREATE UNIQUE INDEX "pending_course_run"
 ON "LessonRun" ("userId", "courseId", "lesson")
 WHERE "steps" < 3 AND "courseId" IS NOT NULL;
DROP INDEX "one_incomplete";
COMMIT;
