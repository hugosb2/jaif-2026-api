import * as GalleryModel from "../../models/gallery.model.js";
import { recordAudit } from "../../services/audit.js";
import { ApiError, ensureValid, integerField, parseId, readBody, trimmed } from "../../utils/http.js";
import { galleryView } from "../../views/gallery.view.js";

const MAX_BYTES = 4 * 1024 * 1024;
const IMAGE_DATA_URL = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/;

function imageField(value, details) {
  if (typeof value !== "string" || !value.trim()) {
    details.push("Selecione uma imagem para publicar.");
    return null;
  }
  const match = IMAGE_DATA_URL.exec(value.trim());
  if (!match) {
    details.push("Formato de imagem inválido. Use PNG, JPG, WEBP ou GIF.");
    return null;
  }
  const bytes = Math.floor((match[2].replace(/\s/g, "").length * 3) / 4);
  if (bytes > MAX_BYTES) {
    details.push("A imagem deve ter no máximo 4 MB.");
    return null;
  }
  const mimeType = "image/" + (match[1] === "jpg" ? "jpeg" : match[1]);
  return { mimeType, dataUrl: value.trim() };
}

export async function index(req, res) {
  const images = await GalleryModel.list();
  res.json({ images: images.map(galleryView) });
}

export async function create(req, res) {
  const body = readBody(req);
  const details = [];
  const title = trimmed(body.title, "Título", details, { min: 2, max: 120 });
  const caption = trimmed(body.caption, "Legenda", details, { min: 0, max: 240, required: false });
  const image = imageField(body.image, details);
  const width = body.width === undefined || body.width === null || body.width === "" ? null : integerField(body.width, "Largura", details, { min: 1, max: 20000, nullable: true });
  const height = body.height === undefined || body.height === null || body.height === "" ? null : integerField(body.height, "Altura", details, { min: 1, max: 20000, nullable: true });
  ensureValid(details);

  const saved = await GalleryModel.create({
    title,
    caption,
    mimeType: image.mimeType,
    dataUrl: image.dataUrl,
    width,
    height,
  });
  await recordAudit(req, {
    action: "created",
    entity: "gallery",
    entityId: saved.id,
    summary: "Publicou a imagem \"" + saved.title + "\" na galeria",
    metadata: { title: saved.title, mimeType: saved.mimeType },
  });
  res.status(201).json({ image: galleryView(saved) });
}

export async function destroy(req, res) {
  const id = parseId(req.params.id);
  const existing = await GalleryModel.findById(id);
  if (!existing) throw new ApiError(404, "Imagem não encontrada.");
  const removed = await GalleryModel.remove(id);
  if (!removed) throw new ApiError(404, "Imagem não encontrada.");
  await recordAudit(req, {
    action: "deleted",
    entity: "gallery",
    entityId: existing.id,
    summary: "Removeu a imagem \"" + existing.title + "\" da galeria",
    metadata: { title: existing.title },
  });
  res.status(204).end();
}
