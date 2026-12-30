CREATE TABLE "Branch" (
 "id" TEXT PRIMARY KEY,
 "organizationId" TEXT NOT NULL REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "name" TEXT NOT NULL,
 "version" INTEGER NOT NULL DEFAULT 0,
 UNIQUE ("organizationId","name")
);
CREATE TABLE "BranchRole" (
 "branchId" TEXT NOT NULL REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "role" TEXT NOT NULL CHECK ("role" IN ('BRANCH_MANAGER','TEACHER','STUDENT')),
 PRIMARY KEY ("branchId","userId")
);
CREATE INDEX "BranchRole_userId_idx" ON "BranchRole"("userId");
