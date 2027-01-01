ALTER TABLE "Organization" ADD COLUMN "campusSuspended" boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX "Branch_organizationId_id_key" ON "Branch"("organizationId",id);
CREATE TABLE "CampusResource" (
 "organizationId" text NOT NULL, "branchId" text NOT NULL,
 "resourceKey" text NOT NULL, kind text NOT NULL CHECK(kind IN ('cache','file','job')),
 PRIMARY KEY ("organizationId","branchId",kind,"resourceKey"),
 FOREIGN KEY ("organizationId","branchId") REFERENCES "Branch"("organizationId",id) ON DELETE RESTRICT
);
ALTER TABLE "CampusResource" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CampusResource" FORCE ROW LEVEL SECURITY;
CREATE POLICY campus_scope ON "CampusResource"
 USING ("organizationId"=current_setting('campus.org',true) AND "branchId"=current_setting('campus.branch',true))
 WITH CHECK ("organizationId"=current_setting('campus.org',true) AND "branchId"=current_setting('campus.branch',true));
