BEGIN;
CREATE TABLE "ContextCard" (
 id TEXT PRIMARY KEY,
 "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE ON UPDATE CASCADE,
 edition TEXT NOT NULL, segment INTEGER NOT NULL, en TEXT NOT NULL,
 vi TEXT NOT NULL, example TEXT NOT NULL,
 due TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 memory TEXT, revision INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX "ContextCard_userId_edition_segment_en_key" ON "ContextCard" ("userId",edition,segment,en);
CREATE INDEX "ContextCard_userId_due_idx" ON "ContextCard" ("userId",due);
CREATE TABLE "ContextReview" (
 "cardId" TEXT NOT NULL REFERENCES "ContextCard"(id) ON DELETE CASCADE ON UPDATE CASCADE,
 revision INTEGER NOT NULL, rating INTEGER NOT NULL CHECK (rating BETWEEN 0 AND 3),
 due TIMESTAMP(3) NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY ("cardId",revision)
);
COMMIT;
