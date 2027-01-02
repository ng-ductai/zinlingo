ALTER TABLE "Classroom"
 ADD COLUMN "courseId" text REFERENCES "Course"(id),
 ADD COLUMN syllabus jsonb,
 ADD COLUMN capacity integer CHECK(capacity > 0),
 ADD COLUMN "opensAt" timestamptz,
 ADD COLUMN "closesAt" timestamptz,
 ADD CONSTRAINT valid_term CHECK (
 num_nonnulls("courseId", syllabus, capacity, "opensAt", "closesAt") = 0 OR
 (num_nonnulls("courseId", syllabus, capacity, "opensAt", "closesAt") = 5 AND "opensAt" < "closesAt"));
CREATE TABLE "WaitEntry" (
 id serial PRIMARY KEY,
 "classroomId" text NOT NULL REFERENCES "Classroom"(id) ON DELETE CASCADE,
 "userId" text NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
 UNIQUE ("classroomId","userId")
);
