ALTER TABLE "Seat" ADD COLUMN "pausedUntil" timestamptz;
ALTER TABLE "CampusStudent" ADD COLUMN "userId" text REFERENCES "User"(id) ON DELETE RESTRICT;
CREATE UNIQUE INDEX "CampusStudent_organizationId_userId_key" ON "CampusStudent"("organizationId","userId");
CREATE TABLE "TeachingContract" (
 id text PRIMARY KEY, "branchId" text NOT NULL REFERENCES "Branch"(id),
 "userId" text NOT NULL REFERENCES "User"(id), duty text NOT NULL CHECK(duty IN ('TEACHER','ASSISTANT')),
 starts date NOT NULL, ends date NOT NULL, CHECK (ends>=starts),
 UNIQUE("branchId","userId",duty,starts)
);
CREATE TABLE "TeachingSlot" (
 id text PRIMARY KEY, "contractId" text NOT NULL REFERENCES "TeachingContract"(id),
 "classroomId" text NOT NULL REFERENCES "Classroom"(id), day date NOT NULL,
 UNIQUE("contractId","classroomId",day)
);
CREATE TABLE "PeopleEvent" (
 id text PRIMARY KEY, "branchId" text NOT NULL REFERENCES "Branch"(id),
 actor text NOT NULL, action text NOT NULL, detail jsonb NOT NULL,
 at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX "PeopleEvent_branchId_at_idx" ON "PeopleEvent"("branchId",at);
