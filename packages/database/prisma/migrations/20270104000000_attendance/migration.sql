CREATE TABLE "AttendanceClosed" (
  org text NOT NULL, branch text NOT NULL, class text PRIMARY KEY REFERENCES "Classroom"(id),
  actor text NOT NULL, created timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(org,branch) REFERENCES "Branch"("organizationId",id)
);
CREATE TABLE "AttendanceRecord" (
  org text NOT NULL, branch text NOT NULL, session text NOT NULL REFERENCES "CampusSession"(id),
  student text NOT NULL REFERENCES "User"(id), status text NOT NULL CHECK(status IN ('PRESENT','ABSENT','LATE','EXCUSED')),
  revision int NOT NULL DEFAULT 1 CHECK(revision>0), PRIMARY KEY(session,student),
  FOREIGN KEY(org,branch) REFERENCES "Branch"("organizationId",id)
);
CREATE INDEX attendance_scope ON "AttendanceRecord"(branch,student);
CREATE TABLE "MakeupPass" (
  org text NOT NULL, branch text NOT NULL, session text NOT NULL, student text NOT NULL,
  expires timestamptz NOT NULL, used text REFERENCES "CampusSession"(id),
  PRIMARY KEY(session,student), FOREIGN KEY(session,student) REFERENCES "AttendanceRecord"(session,student),
  FOREIGN KEY(org,branch) REFERENCES "Branch"("organizationId",id)
);
CREATE INDEX makeup_target ON "MakeupPass"(used);
CREATE UNIQUE INDEX makeup_once_per_target ON "MakeupPass"(used,student) WHERE used IS NOT NULL;
CREATE TABLE "AttendanceAction" (
  org text NOT NULL, branch text NOT NULL, actor text NOT NULL, token text NOT NULL,
  seq bigint GENERATED ALWAYS AS IDENTITY,
  payload jsonb NOT NULL, result jsonb NOT NULL, created timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(branch,actor,token), FOREIGN KEY(org,branch) REFERENCES "Branch"("organizationId",id)
);
CREATE INDEX attendance_version ON "AttendanceAction"(branch,seq);
CREATE TABLE "CampusNotice" (
  id text PRIMARY KEY, org text NOT NULL, branch text NOT NULL, student text NOT NULL REFERENCES "User"(id),
  session text NOT NULL REFERENCES "CampusSession"(id), action text NOT NULL,
  created timestamptz NOT NULL DEFAULT now(), FOREIGN KEY(org,branch) REFERENCES "Branch"("organizationId",id)
);
CREATE INDEX campus_notice_student ON "CampusNotice"(branch,student,created);
DO $$
DECLARE item text;
BEGIN
 FOREACH item IN ARRAY ARRAY['AttendanceClosed','AttendanceRecord','MakeupPass','AttendanceAction','CampusNotice'] LOOP
 EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY',item);
 EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY',item);
 EXECUTE format('CREATE POLICY scope ON %I USING (org=current_setting(''campus.org'',true) AND branch=current_setting(''campus.branch'',true))',item);
 END LOOP;
END $$;
