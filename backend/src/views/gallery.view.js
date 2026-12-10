function iso(value) {
  return value instanceof Date ? value.toISOString() : value;
}

// A imagem viaja embutida (data URL) para o acervo ficar junto do banco, sem
// depender de disco compartilhado em produção.
export function galleryView(image) {
  return {
    id: image.id,
    title: image.title,
    caption: image.caption || "",
    mimeType: image.mimeType,
    dataUrl: image.dataUrl,
    width: image.width,
    height: image.height,
    createdAt: iso(image.createdAt),
  };
}

// Lista pública: por enquanto a mesma projeção, só ordenada pela mais recente.
export function galleryListView(images) {
  return images.map(galleryView);
}
