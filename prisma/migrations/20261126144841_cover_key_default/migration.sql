-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Game" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "aliases" TEXT NOT NULL DEFAULT '',
    "steamAppId" INTEGER,
    "cover" TEXT NOT NULL DEFAULT 'slate',
    "genre" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Game" ("aliases", "cover", "createdAt", "genre", "id", "name", "slug", "steamAppId") SELECT "aliases", "cover", "createdAt", "genre", "id", "name", "slug", "steamAppId" FROM "Game";
DROP TABLE "Game";
ALTER TABLE "new_Game" RENAME TO "Game";
CREATE UNIQUE INDEX "Game_slug_key" ON "Game"("slug");
CREATE UNIQUE INDEX "Game_steamAppId_key" ON "Game"("steamAppId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
