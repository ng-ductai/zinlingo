CREATE TABLE "Course" (
 "id" TEXT PRIMARY KEY, "locale" TEXT NOT NULL, "slug" TEXT NOT NULL,
 "title" TEXT NOT NULL, "revision" INTEGER NOT NULL DEFAULT 1,
 "chapters" JSONB NOT NULL
);
CREATE UNIQUE INDEX "Course_locale_slug_key" ON "Course" ("locale","slug");
CREATE TABLE "Enrollment" (
 "courseId" TEXT NOT NULL REFERENCES "Course"("id") ON UPDATE CASCADE,
 "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "revision" INTEGER NOT NULL, "chapters" JSONB NOT NULL,
 "exemptions" TEXT[] DEFAULT ARRAY[]::TEXT[],
 PRIMARY KEY ("userId","courseId")
);
ALTER TABLE "LessonRun" ADD COLUMN "courseId" TEXT;
