ALTER TABLE "User" ADD COLUMN "verifiedEmail" TEXT UNIQUE, ADD COLUMN "googleSubject" TEXT UNIQUE;
CREATE TABLE "IdentityChallenge" (
 "digest" TEXT PRIMARY KEY,
 "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "purpose" TEXT NOT NULL,
 "email" TEXT NOT NULL,
 "expires" TIMESTAMP(3) NOT NULL,
 UNIQUE ("userId","purpose")
);
