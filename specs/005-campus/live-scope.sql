-- Disposable fixture with minimal existing tables. Run only from check.sh.
\set ON_ERROR_STOP on
BEGIN;
CREATE TABLE "Organization" (id text PRIMARY KEY);
CREATE TABLE "Branch" (id text PRIMARY KEY, "organizationId" text REFERENCES "Organization");
\ir ../../packages/database/prisma/migrations/20261231010000_campus/migration.sql
\ir ../../packages/database/prisma/migrations/20261231020000_entities/migration.sql
INSERT INTO "Organization" (id) VALUES ('alpha'), ('beta');
INSERT INTO "Branch" VALUES ('a1','alpha'),('a2','alpha'),('b1','beta');
CREATE ROLE campus_app NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO campus_app;
GRANT SELECT, INSERT ON "CampusResource" TO campus_app;
SET LOCAL ROLE campus_app;
SET LOCAL campus.org='alpha';
SET LOCAL campus.branch='a1';
INSERT INTO "CampusResource" VALUES ('alpha','a1','one','job');
DO $$ BEGIN
 IF (SELECT count(*) FROM "CampusResource")<>1 THEN RAISE EXCEPTION 'own resource missing'; END IF;
 BEGIN INSERT INTO "CampusResource" VALUES ('beta','b1','two','job'); RAISE EXCEPTION 'tenant leak';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SET LOCAL campus.branch='a2';
DO $$ BEGIN
 IF EXISTS(SELECT FROM "CampusResource") THEN RAISE EXCEPTION 'branch leak'; END IF;
END $$;
SET LOCAL campus.org='beta';
SET LOCAL campus.branch='b1';
DO $$ BEGIN
 IF EXISTS(SELECT FROM "CampusResource") THEN RAISE EXCEPTION 'tenant leak'; END IF;
END $$;
RESET ROLE;
INSERT INTO "LegalEntity" VALUES ('alpha','vn','Example','VN','123','VND');
DO $$ BEGIN
 BEGIN INSERT INTO "BranchAssignment" VALUES ('beta','b1','vn',1,'vi-VN','UTC','test',now());
 RAISE EXCEPTION 'foreign entity accepted';
 EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
ROLLBACK;
