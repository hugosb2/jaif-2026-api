import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";
import { head, put } from "@vercel/blob";

const SEED_CAMPUSES = [
  "Alagoinhas",
  "Bom Jesus da Lapa",
  "Catu",
  "Governador Mangabeira",
  "Guanambi",
  "Itaberaba",
  "Itapetinga",
  "Remanso",
  "Ribeira do Pombal",
  "Ruy Barbosa",
  "Santa Inês",
  "Santo Estêvão",
  "Senhor do Bonfim",
  "Serrinha",
  "Teixeira de Freitas",
  "Uruçuca",
  "Valença",
  "Xique-Xique",
];

const BLOB_TOKEN = (process.env.BLOB_READ_WRITE_TOKEN || "").trim();
const BLOB_PATH = (process.env.BLOB_DATA_PATH || "jaif/db.json").trim();

const EMPTY_STANDING = () => ({ gold: 0, silver: 0, bronze: 0 });
const now = () => new Date().toISOString();

function seed() {
  const timestamp = now();
  return {
    campuses: SEED_CAMPUSES.map((name, index) => ({
      id: index + 1,
      name,
      status: "pending",
      standing: EMPTY_STANDING(),
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    matches: [],
    podiums: [],
  };
}

let state = null;
let writeChain = Promise.resolve();

async function readFileState() {
  const file = path.join(config.dataDir, "db.json");
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function readBlobState() {
  try {
    const info = await head(BLOB_PATH, { token: BLOB_TOKEN });
    const source = info.downloadUrl || info.url;
    const response = await fetch(source + "?v=" + Date.now(), { cache: "no-store" });
    if (!response.ok) {
      throw new Error("Falha ao baixar os dados do Vercel Blob (" + response.status + ").");
    }
    return await response.json();
  } catch (error) {
    if (/does not exist|not found/i.test(String(error && error.message))) return null;
    throw error;
  }
}

async function persist() {
  const json = JSON.stringify(state, null, 2);
  if (BLOB_TOKEN) {
    await put(BLOB_PATH, json, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
      token: BLOB_TOKEN,
    });
    return;
  }
  await fs.mkdir(config.dataDir, { recursive: true });
  const file = path.join(config.dataDir, "db.json");
  const tmp = file + ".tmp";
  await fs.writeFile(tmp, json, "utf8");
  await fs.rename(tmp, file);
}

function queuePersist() {
  writeChain = writeChain.then(persist, persist);
  return writeChain;
}

export function flush() {
  return writeChain;
}

export async function initDb() {
  const parsed = BLOB_TOKEN ? await readBlobState() : await readFileState();
  if (parsed) {
    state = {
      campuses: Array.isArray(parsed.campuses) ? parsed.campuses : [],
      matches: Array.isArray(parsed.matches) ? parsed.matches : [],
      podiums: Array.isArray(parsed.podiums) ? parsed.podiums : [],
    };
  } else {
    state = seed();
    await persist();
  }

  state.campuses = state.campuses.map((campus) => ({
    ...campus,
    standing: { ...EMPTY_STANDING(), ...(campus.standing || {}) },
  }));
  return state;
}

function db() {
  if (!state) throw new Error("Banco de dados não inicializado.");
  return state;
}

function nextId(collection) {
  return collection.reduce((highest, item) => Math.max(highest, Number(item.id) || 0), 0) + 1;
}

export function medalTotal(standing) {
  return (standing.gold || 0) + (standing.silver || 0) + (standing.bronze || 0);
}

export function publicCampus(campus) {
  return { id: campus.id, name: campus.name, status: campus.status };
}

export function adminCampus(campus) {
  return {
    id: campus.id,
    name: campus.name,
    status: campus.status,
    standing: { ...campus.standing },
    createdAt: campus.createdAt,
    updatedAt: campus.updatedAt,
  };
}

export function podiumView(podium) {
  const campus = db().campuses.find((item) => item.id === podium.campusId);
  return {
    id: podium.id,
    modality: podium.modality,
    position: podium.position,
    campusId: podium.campusId,
    campus: campus ? campus.name : "Campus removido",
  };
}

export function listCampuses() {
  return db().campuses.slice().sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export function findCampus(id) {
  return db().campuses.find((campus) => campus.id === id) || null;
}

export function createCampus({ name, status }) {
  const timestamp = now();
  const campus = {
    id: nextId(db().campuses),
    name,
    status,
    standing: EMPTY_STANDING(),
    createdAt: timestamp,
    updatedAt: timestamp,
  };
  db().campuses.push(campus);
  queuePersist();
  return campus;
}

export function updateCampus(id, changes) {
  const campus = findCampus(id);
  if (!campus) return null;
  Object.assign(campus, changes, { updatedAt: now() });
  queuePersist();
  return campus;
}

export function campusNameTaken(name, exceptId) {
  const normalized = name.toLocaleLowerCase("pt-BR");
  return db().campuses.some(
    (campus) => campus.id !== exceptId && campus.name.toLocaleLowerCase("pt-BR") === normalized
  );
}

export function deleteCampus(id) {
  const index = db().campuses.findIndex((campus) => campus.id === id);
  if (index === -1) return false;
  db().campuses.splice(index, 1);
  db().podiums = db().podiums.filter((podium) => podium.campusId !== id);
  queuePersist();
  return true;
}

export function setStanding(id, values) {
  const campus = findCampus(id);
  if (!campus) return null;
  campus.standing = { ...values };
  campus.updatedAt = now();
  queuePersist();
  return campus;
}

export function listMatches() {
  const dayOrder = { "09/11": 0, "10/11": 1, "11/11": 2 };
  return db()
    .matches.slice()
    .sort((a, b) => {
      const dayDelta = (dayOrder[a.day] ?? 9) - (dayOrder[b.day] ?? 9);
      if (dayDelta !== 0) return dayDelta;
      return String(a.time).localeCompare(String(b.time));
    });
}

export function findMatch(id) {
  return db().matches.find((match) => match.id === id) || null;
}

export function createMatch(values) {
  const timestamp = now();
  const match = { id: nextId(db().matches), ...values, createdAt: timestamp, updatedAt: timestamp };
  db().matches.push(match);
  queuePersist();
  return match;
}

export function updateMatch(id, values) {
  const match = findMatch(id);
  if (!match) return null;
  Object.assign(match, values, { updatedAt: now() });
  queuePersist();
  return match;
}

export function deleteMatch(id) {
  const index = db().matches.findIndex((match) => match.id === id);
  if (index === -1) return false;
  db().matches.splice(index, 1);
  queuePersist();
  return true;
}

export function listPodiums() {
  return db()
    .podiums.map(podiumView)
    .sort((a, b) => a.modality.localeCompare(b.modality, "pt-BR") || a.position - b.position);
}

export function podiumGroups() {
  const groups = new Map();
  for (const podium of listPodiums()) {
    let group = groups.get(podium.modality);
    if (!group) {
      group = { modality: podium.modality, places: [] };
      groups.set(podium.modality, group);
    }
    group.places.push({ position: podium.position, campusId: podium.campusId, campus: podium.campus });
  }
  return [...groups.values()]
    .map((group) => ({
      ...group,
      places: group.places.sort((a, b) => a.position - b.position),
    }))
    .sort((a, b) => a.modality.localeCompare(b.modality, "pt-BR"));
}

export function upsertPodium({ modality, position, campusId }) {
  const normalized = modality.trim();
  const existing = db().podiums.find(
    (podium) =>
      podium.modality.toLocaleLowerCase("pt-BR") === normalized.toLocaleLowerCase("pt-BR") &&
      podium.position === position
  );
  if (existing) {
    existing.campusId = campusId;
    existing.modality = normalized;
    existing.updatedAt = now();
    queuePersist();
    return podiumView(existing);
  }
  const podium = {
    id: nextId(db().podiums),
    modality: normalized,
    position,
    campusId,
    createdAt: now(),
  };
  db().podiums.push(podium);
  queuePersist();
  return podiumView(podium);
}

export function deletePodium(id) {
  const index = db().podiums.findIndex((podium) => podium.id === id);
  if (index === -1) return false;
  db().podiums.splice(index, 1);
  queuePersist();
  return true;
}

export function standings() {
  return listCampuses()
    .filter((campus) => medalTotal(campus.standing) > 0)
    .map((campus) => ({
      campusId: campus.id,
      campus: campus.name,
      gold: campus.standing.gold,
      silver: campus.standing.silver,
      bronze: campus.standing.bronze,
      total: medalTotal(campus.standing),
    }))
    .sort(
      (a, b) =>
        b.gold - a.gold ||
        b.silver - a.silver ||
        b.bronze - a.bronze ||
        a.campus.localeCompare(b.campus, "pt-BR")
    );
}

export function summary() {
  const data = db();
  return {
    summary: {
      matches: data.matches.length,
      campuses: data.campuses.length,
      medals: data.campuses.reduce((total, campus) => total + medalTotal(campus.standing), 0),
      podiums: data.podiums.length,
    },
    recentMatches: data.matches
      .slice()
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 5)
      .map((match) => ({
        id: match.id,
        day: match.day,
        time: match.time,
        sport: match.sport,
        teamA: match.teamA,
        teamB: match.teamB,
        status: match.status,
      })),
  };
}
