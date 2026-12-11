-- CreateTable
CREATE TABLE "PodiumEntry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sport" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "campus" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE INDEX "PodiumEntry_sport_idx" ON "PodiumEntry"("sport");
