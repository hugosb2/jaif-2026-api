-- Fim do pódio: o evento passa a publicar só o quadro de medalhas e o placar,
-- ambos derivados das partidas. A galeria é o novo cadastro de imagens.

DROP TABLE "Podium";

CREATE TABLE "GalleryImage" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "caption" TEXT,
    "mimeType" TEXT NOT NULL DEFAULT 'image/jpeg',
    "dataUrl" TEXT NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE INDEX "GalleryImage_createdAt_idx" ON "GalleryImage"("createdAt");
