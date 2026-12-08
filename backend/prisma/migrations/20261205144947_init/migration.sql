-- CreateTable
CREATE TABLE "Campus" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'confirmed',
    "gold" INTEGER NOT NULL DEFAULT 0,
    "silver" INTEGER NOT NULL DEFAULT 0,
    "bronze" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Match" (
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Podium" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "modality" TEXT NOT NULL,
    "modalityKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "campusId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Podium_campusId_fkey" FOREIGN KEY ("campusId") REFERENCES "Campus" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Campus_nameKey_key" ON "Campus"("nameKey");

-- CreateIndex
CREATE INDEX "Campus_name_idx" ON "Campus"("name");

-- CreateIndex
CREATE INDEX "Match_day_time_idx" ON "Match"("day", "time");

-- CreateIndex
CREATE INDEX "Podium_modality_idx" ON "Podium"("modality");

-- CreateIndex
CREATE UNIQUE INDEX "Podium_modalityKey_position_key" ON "Podium"("modalityKey", "position");
