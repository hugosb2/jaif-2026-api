-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Match" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "day" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "sport" TEXT NOT NULL,
    "phase" TEXT NOT NULL DEFAULT '',
    "teamA" TEXT NOT NULL,
    "teamB" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'scheduled',
    "scoreA" INTEGER,
    "scoreB" INTEGER,
    "woA" BOOLEAN NOT NULL DEFAULT false,
    "woB" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Match" ("createdAt", "day", "id", "phase", "scoreA", "scoreB", "sport", "status", "teamA", "teamB", "time", "updatedAt", "venue") SELECT "createdAt", "day", "id", "phase", "scoreA", "scoreB", "sport", "status", "teamA", "teamB", "time", "updatedAt", "venue" FROM "Match";
DROP TABLE "Match";
ALTER TABLE "new_Match" RENAME TO "Match";
CREATE INDEX "Match_day_time_idx" ON "Match"("day", "time");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
