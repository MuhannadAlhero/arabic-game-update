-- AlterTable
ALTER TABLE "Game" ADD COLUMN "imageUrl" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Update" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "gameId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summaryAr" TEXT,
    "summaryStatus" TEXT NOT NULL DEFAULT 'NONE',
    "originalText" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "size" TEXT NOT NULL DEFAULT 'MINOR',
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "publishedAt" DATETIME NOT NULL,
    "isUpcoming" BOOLEAN NOT NULL DEFAULT false,
    "externalId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Update_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Update" ("createdAt", "externalId", "gameId", "id", "isUpcoming", "originalText", "publishedAt", "size", "source", "sourceUrl", "summaryAr", "summaryStatus", "title") SELECT "createdAt", "externalId", "gameId", "id", "isUpcoming", "originalText", "publishedAt", "size", "source", "sourceUrl", "summaryAr", "summaryStatus", "title" FROM "Update";
DROP TABLE "Update";
ALTER TABLE "new_Update" RENAME TO "Update";
CREATE UNIQUE INDEX "Update_externalId_key" ON "Update"("externalId");
CREATE INDEX "Update_publishedAt_idx" ON "Update"("publishedAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
