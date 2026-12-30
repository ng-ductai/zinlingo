ALTER TABLE "User" ADD COLUMN "locked" BOOLEAN NOT NULL DEFAULT false;
CREATE TABLE "BranchPolicy" (
  "branchId" TEXT NOT NULL REFERENCES "Branch"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" TEXT NOT NULL,
  "showStatus" BOOLEAN NOT NULL,
  PRIMARY KEY ("branchId","name")
);
ALTER TABLE "BranchRole" ADD COLUMN "policyName" TEXT,
  ADD CONSTRAINT "BranchRole_branchId_policyName_fkey"
  FOREIGN KEY ("branchId","policyName") REFERENCES "BranchPolicy"("branchId","name") ON DELETE RESTRICT ON UPDATE NO ACTION;
