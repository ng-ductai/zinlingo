BEGIN;
CREATE TABLE "PlatformSettings" (
 id INTEGER PRIMARY KEY CHECK(id=1), "values" JSONB NOT NULL,
 locked TEXT[] NOT NULL DEFAULT '{}', version INTEGER NOT NULL DEFAULT 0
);
INSERT INTO "PlatformSettings"(id,"values") VALUES(1,'{}');
CREATE TABLE "UserPreferences" (
 "userId" TEXT PRIMARY KEY REFERENCES "User"(id) ON DELETE CASCADE ON UPDATE CASCADE,
 "values" JSONB NOT NULL, version INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE "Organization" (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, "values" JSONB NOT NULL DEFAULT '{}',
 locked TEXT[] NOT NULL DEFAULT '{}'
);
CREATE TABLE "Membership" (
 "organizationId" TEXT NOT NULL REFERENCES "Organization"(id) ON DELETE CASCADE ON UPDATE CASCADE,
 "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE ON UPDATE CASCADE,
 PRIMARY KEY ("organizationId","userId")
);
CREATE INDEX "Membership_userId_idx" ON "Membership"("userId");
COMMIT;
