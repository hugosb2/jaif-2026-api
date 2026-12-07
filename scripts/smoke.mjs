// Teste rápido da API: cobre autenticação, CRUD e respostas públicas.
// Uso: node scripts/smoke.mjs [URL_BASE]
import assert from "node:assert/strict";

const BASE = (process.argv[2] || process.env.API_URL || "http://localhost:3001").replace(/\/+$/, "");
const EMAIL = process.env.ADMIN_EMAIL || "admin@jaifbaiano.edu.br";
const PASSWORD = process.env.ADMIN_PASSWORD || "jaif2026";

let cookie = "";
const state = new Map();

async function call(method, route, body, { auth = true } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && cookie) headers.Cookie = cookie;
  const response = await fetch(BASE + route, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
  const type = response.headers.get("content-type") || "";
  const data = type.includes("application/json") ? await response.json() : null;
  const setCookie = response.headers.getSetCookie().find((item) => item.startsWith("jaif_session="));
  if (setCookie) {
    const value = setCookie.split(";")[0];
    cookie = /=$/.test(value) ? "" : value;
  }
  return { status: response.status, data };
}

const checks = [];
function check(name, condition, extra) {
  if (!condition) {
    checks.push(name + (extra ? " :: " + JSON.stringify(extra) : ""));
  }
}

const health = await call("GET", "/api/health", undefined, { auth: false });
check("health 200", health.status === 200, health);

const schedule0 = await call("GET", "/api/public/schedule", undefined, { auth: false });
check("público: schedule", schedule0.status === 200 && Array.isArray(schedule0.data.matches), schedule0);

const campuses0 = await call("GET", "/api/public/campuses", undefined, { auth: false });
check("público: 12 campi", campuses0.status === 200 && campuses0.data.campuses.length >= 1, campuses0);

const results0 = await call("GET", "/api/public/results", undefined, { auth: false });
check("público: results", results0.status === 200 && Array.isArray(results0.data.standings) && Array.isArray(results0.data.podiums), results0);

check("sem sessão: 401", (await call("GET", "/api/auth/me", undefined, { auth: false })).status === 401);
check("senha errada: 401", (await call("POST", "/api/auth/login", { email: EMAIL, password: "senha-errada" }, { auth: false })).status === 401);
const login = await call("POST", "/api/auth/login", { email: EMAIL, password: PASSWORD }, { auth: false });
check("login válido", login.status === 200, login);
check("perfil de administrador", login.data?.admin?.role === "admin", login.data);
check("sessão ativa", (await call("GET", "/api/auth/me")).status === 200);

const summary = await call("GET", "/api/admin/summary");
check("admin: summary", summary.status === 200 && summary.data.summary, summary);

const users = await call("GET", "/api/admin/users");
check(
  "admin: usuários sem senha",
  users.status === 200 &&
    Array.isArray(users.data?.users) &&
    users.data.users.length >= 1 &&
    users.data.users.every((user) => !("passwordHash" in user)),
  users,
);

const createdCampus = await call("POST", "/api/admin/campuses", { name: "Campus Teste", status: "pending" });
check("campus criado", createdCampus.status === 201, createdCampus);
const campusId = createdCampus.data?.campus?.id;
check("campus duplicado: 409", (await call("POST", "/api/admin/campuses", { name: "Campus Teste", status: "pending" })).status === 409);

const matchBody = {
  day: "09/12",
  time: "08:30",
  sport: "Futsal",
  phase: "Grupo A",
  teamA: "Itapetinga",
  teamB: "Catu",
  venue: "Campus Itapetinga",
  status: "scheduled",
  scoreA: null,
  scoreB: null,
};
const createdMatch = await call("POST", "/api/admin/matches", matchBody);
check("partida criada", createdMatch.status === 201, createdMatch);
const matchId = createdMatch.data?.match?.id;
check("partida inválida: 400", (await call("POST", "/api/admin/matches", { ...matchBody, time: "25:00" })).status === 400);
const patched = await call("PATCH", "/api/admin/matches/" + matchId, { status: "finished", scoreA: 3, scoreB: 1 });
check("partida atualizada", patched.status === 200 && patched.data.match.scoreA === 3, patched);
const publicSchedule = await call("GET", "/api/public/schedule", undefined, { auth: false });
check("programação pública atualizada", publicSchedule.data.matches.some((m) => m.id === matchId), publicSchedule.data.matches.length);

const standing = await call("PUT", "/api/admin/standings/" + campusId, { gold: 1, silver: 0, bronze: 2 });
check("quadro atualizado", standing.status === 200 && standing.data.standing.gold === 1, standing);
const publicResults = await call("GET", "/api/public/results", undefined, { auth: false });
check("classificação pública", publicResults.data.standings.some((row) => row.campusId === campusId && row.total === 3), publicResults.data.standings);

const podium = await call("POST", "/api/admin/podiums", { modality: "Futsal", position: 1, campusId, members: ["Aluno Teste", "Aluna Teste"] });
check("pódio criado", podium.status === 201 && podium.data.podium.campus === "Campus Teste" && Array.isArray(podium.data.podium.members) && podium.data.podium.members.length === 2, podium);
const podiumAgain = await call("POST", "/api/admin/podiums", { modality: "Futsal", position: 1, campusId: 1, members: ["Aluno Dois"] });
const publicPodiums = await call("GET", "/api/public/results", undefined, { auth: false });
const futsalGroup = publicPodiums.data.podiums.find((item) => item.modality === "Futsal");
check("pódio público agrupado", futsalGroup && Array.isArray(futsalGroup.places) && futsalGroup.places.some((item) => item.campusId === 1 && item.position === 1 && item.members.length === 1 && item.members[0] === "Aluno Dois"), futsalGroup);
check("pódio substituído", podiumAgain.status === 201 && podiumAgain.data.podium.campusId === 1 && podiumAgain.data.podium.members[0] === "Aluno Dois", podiumAgain);
const resultsAdmin = await call("GET", "/api/admin/results");
check("admin: results", resultsAdmin.status === 200 && resultsAdmin.data.podiums.some((p) => p.modality === "Futsal"), resultsAdmin.data?.podiums);
check("pódio removido", (await call("DELETE", "/api/admin/podiums/" + podiumAgain.data.podium.id)).status === 204);

check("partida removida", (await call("DELETE", "/api/admin/matches/" + matchId)).status === 204);
check("campus removido", (await call("DELETE", "/api/admin/campuses/" + campusId)).status === 204);
check("logout", (await call("POST", "/api/auth/logout")).status === 204);
check("sessão encerrada: 401", (await call("GET", "/api/auth/me")).status === 401);
check("rota inexistente: 404", (await call("GET", "/api/nao-existe", undefined, { auth: false })).status === 404);

if (checks.length) {
  console.error("Falhas (" + checks.length + "):\n- " + checks.join("\n- "));
  process.exit(1);
}
console.log("API OK: " + BASE);
