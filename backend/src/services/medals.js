// Quadro de medalhas: pode ser automático (calculado pelo placar) ou manual
// (números digitados no painel e guardados na própria delegação).
import * as CampusModel from "../models/campus.model.js";
import * as MatchModel from "../models/match.model.js";
import * as SettingModel from "../models/setting.model.js";
import { scoredMedals, scoredPlaces } from "./scoring.js";

const MODE_KEY = "medals.mode";
export const MEDAL_MODES = ["auto", "manual"];

export async function medalsMode() {
  const value = await SettingModel.get(MODE_KEY);
  return value === "manual" ? "manual" : "auto";
}

export async function saveMode(mode) {
  await SettingModel.set(MODE_KEY, mode === "manual" ? "manual" : "auto");
  return medalsMode();
}

// Automático: ouro, prata e bronze saem do resultado de cada prova.
export async function computedMedals() {
  const [campuses, matches] = await Promise.all([CampusModel.list(), MatchModel.list()]);
  const idByName = {};
  for (const campus of campuses) idByName[campus.name] = campus.id;
  return scoredMedals(scoredPlaces(matches)).map((row) => ({
    ...row,
    campusId: idByName[row.campus] ?? null,
  }));
}

// Manual: usa os números guardados em cada delegação.
export async function manualMedals() {
  const campuses = await CampusModel.standings();
  return campuses.map((campus) => ({
    campus: campus.name,
    campusId: campus.id,
    gold: campus.gold,
    silver: campus.silver,
    bronze: campus.bronze,
    total: campus.gold + campus.silver + campus.bronze,
  }));
}

export async function currentMedals() {
  const mode = await medalsMode();
  return { mode, rows: mode === "manual" ? await manualMedals() : await computedMedals() };
}
