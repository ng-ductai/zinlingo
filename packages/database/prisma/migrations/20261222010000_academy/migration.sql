CREATE TABLE "LearnerProfile" (
 "userId" TEXT PRIMARY KEY REFERENCES "User"("id") ON DELETE CASCADE,
 "name" TEXT NOT NULL, "level" TEXT NOT NULL CHECK ("level" IN ('A1','A2','B1','B2','C1','C2')),
 "goal" TEXT NOT NULL, "minutes" INTEGER NOT NULL CHECK ("minutes" BETWEEN 5 AND 120)
);
CREATE TABLE "LessonRun" (
 "id" TEXT PRIMARY KEY,
 "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
 "lesson" TEXT NOT NULL, "answers" JSONB NOT NULL,
 "steps" INTEGER NOT NULL CHECK ("steps" BETWEEN 1 AND 3 AND jsonb_array_length("answers")="steps"),
 "score" INTEGER NOT NULL CHECK ("score" BETWEEN 0 AND "steps"),
 "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "LessonRun_userId_updatedAt_idx" ON "LessonRun"("userId","updatedAt");
CREATE UNIQUE INDEX "one_incomplete" ON "LessonRun"("userId","lesson") WHERE "steps"<3;
