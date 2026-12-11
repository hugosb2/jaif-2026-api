import * as MatchModel from "../models/match.model.js";
import * as PodiumEntryModel from "../models/podium-entry.model.js";
import * as SettingModel from "../models/setting.model.js";
import { collator } from "../utils/text.js";
import { scoredPlaces } from "./scoring.js";

const MODE_KEY = "podium.mode";
export const PODIUM_MODES = ["auto", "manual"];

export async function podiumMode() {
  const value = await SettingModel.get(MODE_KEY);
  return value === "manual" ? "manual" : "auto";
}

export async function saveMode(mode) {
  await SettingModel.set(MODE_KEY, mode === "manual" ? "manual" : "auto");
  return podiumMode();
}

// Converte as linhas manuais de uma prova em lista de colocações (1º, 2º, 3º).
function manualPlacesOf(entries) {
  const places = [];
  for (const position of [1, 2, 3]) {
    const entry = entries.find((item) => item.position === position);
    if (entry) places.push({ position, campus: entry.campus });
  }
  return places.length > 0 ? places : null;
}

function groupBySport(entries) {
  const map = new Map();
  for (const entry of entries) {
    if (!map.has(entry.sport)) map.set(entry.sport, []);
    map.get(entry.sport).push(entry);
  }
  return map;
}

// Lista de provas do evento (uma por modalidade agendada na programação).
export async function eventSports() {
  const sports = new Set(
    (await MatchModel.list()).map((match) => String(match.sport ?? "")).filter(Boolean)
  );
  return [...sports].sort(collator.compare);
}

// Colocações de todas as provas conforme o modo escolhido no painel.
export async function currentPlaces() {
  const mode = await podiumMode();
  const [matches, entries] = await Promise.all([MatchModel.list(), PodiumEntryModel.list()]);
  const computed = new Map(scoredPlaces(matches).map((result) => [result.sport, result.places]));
  const manual = groupBySport(entries);
  const sports = [...new Set([...computed.keys(), ...manual.keys()])].sort(collator.compare);
  const places = [];
  for (const sport of sports) {
    const manualPlaces = manual.has(sport) ? manualPlacesOf(manual.get(sport)) : null;
    if (manualPlaces) places.push({ sport, places: manualPlaces, source: "manual" });
    else if (mode === "auto" && computed.has(sport)) places.push({ sport, places: computed.get(sport), source: "auto" });
  }
  return { mode, places };
}

// Pódio de uma prova isolada: { sport, places, source } (ou null).
export async function sportPodium(sport) {
  const { places } = await currentPlaces();
  return places.find((result) => result.sport === sport) ?? null;
}

// Painel: todas as provas do evento com o pódio que vai ao site e de onde ele
// vem (o placar ou a organização), para saber o que ainda falta informar.
// Provas informadas à mão entram na lista mesmo fora da programação.
export async function podiumOverview() {
  const [{ mode, places }, event] = await Promise.all([currentPlaces(), eventSports()]);
  const sports = [...new Set([...event, ...places.map((result) => result.sport)])].sort(collator.compare);
  const bySport = new Map(places.map((result) => [result.sport, result]));
  return {
    mode,
    rows: sports.map((sport) => {
      const result = bySport.get(sport) ?? null;
      return {
        sport,
        filled: Boolean(result),
        source: result?.source ?? null,
        places: result?.places ?? [],
      };
    }),
  };
}

export function setPlace({ sport, position, campus }) {
  return PodiumEntryModel.setEntry({ sport, position, campus });
}

// Define o pódio manual de várias provas de uma delegação de uma vez. Linhas que
// conflitam com outra delegação (mesma prova e colocação) são descartadas: o
// pódio manual aceita uma equipe por colocação, como o automático.
export async function setCampus(campus, entries) {
  const taken = (await PodiumEntryModel.list()).filter(
    (row) => row.campus !== campus && entries.some((entry) => entry.sport === row.sport && entry.position === row.position)
  );
  const unique = entries.filter(
    (entry) => !taken.some((row) => row.sport === entry.sport && row.position === entry.position)
  );
  await PodiumEntryModel.replace(campus, unique);
  return { saved: unique.length, skipped: entries.length - unique.length };
}

export function clearSport(sport) {
  return PodiumEntryModel.removeBySport(sport);
}

export function clearCampus(campus) {
  return PodiumEntryModel.replace(campus, []);
}
