/*
  Warnings:

  - You are about to drop the column `student` on the `Podium` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Podium" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "modality" TEXT NOT NULL,
    "modalityKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "campusId" INTEGER NOT NULL,
    "members" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Podium_campusId_fkey" FOREIGN KEY ("campusId") REFERENCES "Campus" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Podium" ("campusId", "createdAt", "id", "modality", "modalityKey", "position", "updatedAt") SELECT "campusId", "createdAt", "id", "modality", "modalityKey", "position", "updatedAt" FROM "Podium";
DROP TABLE "Podium";
ALTER TABLE "new_Podium" RENAME TO "Podium";
CREATE INDEX "Podium_modality_idx" ON "Podium"("modality");
CREATE UNIQUE INDEX "Podium_modalityKey_position_key" ON "Podium"("modalityKey", "position");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
