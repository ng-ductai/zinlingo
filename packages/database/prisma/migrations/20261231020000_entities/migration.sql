CREATE TABLE "LegalEntity" (
 "organizationId" text NOT NULL REFERENCES "Organization"(id) ON DELETE RESTRICT,
 id text NOT NULL, name text NOT NULL, country text NOT NULL CHECK(country ~ '^[A-Z]{2}$'),
 registration text NOT NULL, currency text NOT NULL CHECK(currency ~ '^[A-Z]{3}$'),
 PRIMARY KEY("organizationId",id), UNIQUE("organizationId",country,registration)
);
CREATE TABLE "BranchAssignment" (
 "organizationId" text NOT NULL, "branchId" text NOT NULL, "entityId" text NOT NULL,
 version integer NOT NULL, locale text NOT NULL, timezone text NOT NULL,
 "changedBy" text NOT NULL, "changedAt" timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY("organizationId","branchId",version),
 FOREIGN KEY("organizationId","branchId") REFERENCES "Branch"("organizationId",id) ON DELETE RESTRICT,
 FOREIGN KEY("organizationId","entityId") REFERENCES "LegalEntity"("organizationId",id) ON DELETE RESTRICT
);
