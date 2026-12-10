import * as CampusModel from "../../models/campus.model.js";
import { ApiError, parseId } from "../../utils/http.js";
import { adminCampus, standingDetail } from "../../views/campus.view.js";
import { currentMedals, medalsMode, saveMode } from "../../services/medals.js";

function parseMedal(value, label) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > 999) {
    throw new ApiError(400, "Valor de medalha inválido.", [
      label + " precisa ser um número inteiro entre 0 e 999.",
    ]);
  }
  return number;
}

export async function standingsIndex(req, res) {
  const id = parseId(req.params.id);
  const campus = await CampusModel.findById(id);
  if (!campus) throw new ApiError(404, "Delegação não encontrada.");
  const { rows } = await currentMedals();
  const medals = rows.filter((row) => row.campusId === campus.id);
  const counter = { gold: 0, silver: 0, bronze: 0 };
  for (const row of medals) {
    counter.gold += row.gold;
    counter.silver += row.silver;
    counter.bronze += row.bronze;
  }
  res.json({ standing: { ...standingDetail({ ...campus, ...counter }), medals } });
}

// Em modo automático o quadro vem do placar; em modo manual é editável.
export async function setStanding(req, res) {
  const mode = await medalsMode();
  if (mode !== "manual") {
    throw new ApiError(
      409,
      "O quadro de medalhas está em modo automático.",
      ["Ative o modo manual em Resultados para digitar as medalhas."]
    );
  }
  const id = parseId(req.params.id);
  const campus = await CampusModel.findById(id);
  if (!campus) throw new ApiError(404, "Delegação não encontrada.");

  const gold = parseMedal(req.body?.gold, "Ouro");
  const silver = parseMedal(req.body?.silver, "Prata");
  const bronze = parseMedal(req.body?.bronze, "Bronze");
  const updated = await CampusModel.setMedals(id, { gold, silver, bronze });
  res.json({ campus: adminCampus(updated) });
}

export async function setMode(req, res) {
  const mode = String(req.body?.mode ?? "");
  if (mode !== "auto" && mode !== "manual") {
    throw new ApiError(400, "Modo inválido.", ['Use "auto" ou "manual".']);
  }
  const saved = await saveMode(mode);
  res.json({ mode: saved });
}

export async function results(req, res) {
  const [campuses, medals] = await Promise.all([CampusModel.list(), currentMedals()]);
  const byName = new Map(medals.rows.map((row) => [row.campus, row]));
  res.json({
    mode: medals.mode,
    campuses: campuses.map((campus) => {
      const row = byName.get(campus.name);
      return adminCampus({
        ...campus,
        gold: row ? row.gold : 0,
        silver: row ? row.silver : 0,
        bronze: row ? row.bronze : 0,
      });
    }),
    standings: medals.rows,
  });
}
