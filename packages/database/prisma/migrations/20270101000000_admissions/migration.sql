CREATE TABLE "AdmissionLead" (
  id text PRIMARY KEY, "organizationId" text NOT NULL, "branchId" text NOT NULL,
  source text NOT NULL, reference text NOT NULL, name text NOT NULL, contact text NOT NULL,
  "consentedAt" timestamptz NOT NULL DEFAULT now(), "createdBy" text NOT NULL,
  advisor text, appointment timestamptz, version integer NOT NULL DEFAULT 0,
  FOREIGN KEY ("organizationId","branchId") REFERENCES "Branch"("organizationId",id),
  UNIQUE ("organizationId","branchId",source,reference),
  UNIQUE ("organizationId","branchId",id)
);
CREATE TABLE "CampusStudent" (
  id text PRIMARY KEY, "organizationId" text NOT NULL, "branchId" text NOT NULL,
  "leadId" text NOT NULL UNIQUE, UNIQUE ("organizationId","branchId","leadId"), "createdBy" text NOT NULL, "createdAt" timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY ("organizationId","branchId","leadId") REFERENCES "AdmissionLead"("organizationId","branchId",id)
);
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['AdmissionLead','CampusStudent'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY',t);
    EXECUTE format('CREATE POLICY branch_scope ON %I USING ("organizationId"=current_setting(''campus.org'',true) AND "branchId"=current_setting(''campus.branch'',true))',t);
  END LOOP;
END $$;
