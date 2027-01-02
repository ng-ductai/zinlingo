CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE "CampusSession" (
 id text PRIMARY KEY,
 org text NOT NULL,
 branch text NOT NULL,
 FOREIGN KEY(org,branch) REFERENCES "Branch"("organizationId",id),
 class text NOT NULL REFERENCES "Classroom"(id),
 contract text NOT NULL REFERENCES "TeachingContract"(id),
 teacher text NOT NULL REFERENCES "User"(id),
 room text NOT NULL,
 starts timestamptz NOT NULL,
 ends timestamptz NOT NULL CHECK(ends>starts),
 cancelled boolean NOT NULL DEFAULT false,
 revision int NOT NULL DEFAULT 1,
 EXCLUDE USING gist(branch WITH =,room WITH =,tstzrange(starts,ends,'[)') WITH &&) WHERE (NOT cancelled),
 EXCLUDE USING gist(org WITH =,teacher WITH =,tstzrange(starts,ends,'[)') WITH &&) WHERE (NOT cancelled),
 EXCLUDE USING gist(class WITH =,tstzrange(starts,ends,'[)') WITH &&) WHERE (NOT cancelled)
);
CREATE INDEX session_calendar ON "CampusSession"(branch,starts);
CREATE TABLE "ScheduleAction" (
 org text NOT NULL, branch text NOT NULL, actor text NOT NULL, token text NOT NULL,
 FOREIGN KEY(org,branch) REFERENCES "Branch"("organizationId",id),
 payload jsonb NOT NULL, result jsonb NOT NULL,
 seq bigint GENERATED ALWAYS AS IDENTITY,
 created timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(branch,actor,token)
);
CREATE INDEX action_rate ON "ScheduleAction"(branch,actor,created);
CREATE INDEX action_version ON "ScheduleAction"(branch,seq);
DO $$
DECLARE item text;
BEGIN
 FOREACH item IN ARRAY ARRAY['CampusSession','ScheduleAction'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',item);
 EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY',item);
 EXECUTE format('CREATE POLICY scope ON %I USING (org=current_setting(''campus.org'',true) AND branch=current_setting(''campus.branch'',true))',item);
 END LOOP;
END $$;
