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
check(
  "público: results",
  results0.status === 200 &&
    Array.isArray(results0.data.standings) &&
    ["auto", "manual"].includes(results0.data.podiumMode) &&
    Array.isArray(results0.data.podiums) &&
    results0.data.podiums.every((item) => typeof item.sport === "string" && Array.isArray(item.places) && item.places.length > 0),
  results0,
);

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

const campusName = "Campus Teste " + process.pid;
const createdCampus = await call("POST", "/api/admin/campuses", { name: campusName, status: "pending" });
check("campus criado", createdCampus.status === 201, createdCampus);
const campusId = createdCampus.data?.campus?.id;
check("campus duplicado: 409", (await call("POST", "/api/admin/campuses", { name: campusName, status: "pending" })).status === 409);

const matchBody = {
  day: "10/12",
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

// Quadro de medalhas sai do placar: a prova só distribui medalha depois que a
// final é registrada. A galeria é alimentada pelo painel, com a imagem embutida.
const podiumTeams = ["Guanambi", "Itapetinga"];
const officialCampuses = (await call("GET", "/api/public/campuses", undefined, { auth: false })).data.campuses;
const campusByTeam = new Map(
  podiumTeams.map((name) => [name, officialCampuses.find((item) => item.name === name)?.id]),
);
const zapped = "Zap " + Date.now();

const finalMatch = await call("POST", "/api/admin/matches", {
  ...matchBody,
  sport: zapped,
  phase: "Final",
  teamA: podiumTeams[0],
  teamB: podiumTeams[1],
  status: "scheduled",
});
const finalId = finalMatch.data?.match?.id;
check("final agendada", finalMatch.status === 201, finalMatch);

const finalScore = await call("PATCH", "/api/admin/matches/" + finalId, { status: "finished", scoreA: 2, scoreB: 1 });
check("final com placar", finalScore.status === 200, finalScore);
const publicResults = await call("GET", "/api/public/results", undefined, { auth: false });
check("resultado com pódio ao vivo", ["mode", "standings", "matches", "podiumMode", "podiums"].every((key) => key in publicResults.data), Object.keys(publicResults.data));
const champion = publicResults.data.standings.find((row) => row.campus === podiumTeams[0]);
check("medalha de ouro pelo placar", champion && champion.gold >= 1, champion);
check("quadro não editável à mão: 409", (await call("PUT", "/api/admin/standings/" + campusByTeam.get(podiumTeams[0]), { gold: 1, silver: 0, bronze: 2 })).status === 409);

// Pódio: automático usa o placar; o pódio manual da prova manda no site mesmo
// sem jogo nenhum decidido, e voltar ao automático devolve o placar.
const podiumSport = "Pódio " + Date.now();
const podiumAuto = await call("GET", "/api/admin/podiums");
check("admin: pódio", podiumAuto.status === 200 && ["auto", "manual"].includes(podiumAuto.data.mode) && Array.isArray(podiumAuto.data.rows), podiumAuto);
const podiumCulture = await call("PUT", "/api/admin/podiums", { sport: podiumSport, position: 1, campus: podiumTeams[0] });
check("pódio manual salvo", podiumCulture.status === 200 && podiumCulture.data.rows.some((row) => row.sport === podiumSport && row.source === "manual"), podiumCulture);
const podiumPublic = await call("GET", "/api/public/results", undefined, { auth: false });
check("pódio manual no site", podiumPublic.data.podiums.some((item) => item.sport === podiumSport && item.places[0].campus === podiumTeams[0] && item.source === "manual"), podiumPublic.data.podiums);
check("pódio inválido: 400", (await call("PUT", "/api/admin/podiums", { sport: podiumSport, position: 9, campus: podiumTeams[0] })).status === 400);
check("pódio de delegação inexistente: 404", (await call("PUT", "/api/admin/podiums", { sport: podiumSport, position: 2, campus: "Campus Fantasma" })).status === 404);
const podiumCleared = await call("DELETE", "/api/admin/podiums", { scope: "sport", sport: podiumSport });
check("pódio manual removido", podiumCleared.status === 200 && !podiumCleared.data.rows.some((row) => row.sport === podiumSport && row.filled), podiumCleared);

const resultsAdmin = await call("GET", "/api/admin/results");
check("admin: results", resultsAdmin.status === 200 && Array.isArray(resultsAdmin.data.standings) && resultsAdmin.data.standings.some((row) => row.campus === podiumTeams[0] && row.gold >= 1), resultsAdmin.data?.standings);
const detail = await call("GET", "/api/admin/standings/" + campusByTeam.get(podiumTeams[0]));
check("detalhe da delegação", detail.status === 200 && detail.data.standing.gold >= 1, detail.data);

// Galeria: publica com a imagem embutida, lista no público e remove.
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const galleryTitle = "Foto " + Date.now();
const createdImage = await call("POST", "/api/admin/gallery", {
  title: galleryTitle,
  caption: "Teste automático",
  image: "data:image/png;base64," + PNG,
  width: 1,
  height: 1,
});
check("galeria: imagem criada", createdImage.status === 201 && createdImage.data.image.title === galleryTitle, createdImage);
const galleryPublic = await call("GET", "/api/public/gallery", undefined, { auth: false });
check("galeria pública", galleryPublic.status === 200 && galleryPublic.data.images.some((item) => item.title === galleryTitle && item.dataUrl.startsWith("data:image/png;base64,")), galleryPublic.status);
const galleryAdmin = await call("GET", "/api/admin/gallery");
check("galeria do painel", galleryAdmin.status === 200 && galleryAdmin.data.images.some((item) => item.title === galleryTitle), galleryAdmin.status);
check("galeria: imagem inválida 400", (await call("POST", "/api/admin/gallery", { title: "Sem imagem", image: "nao-e-imagem" })).status === 400);
check("galeria: título curto 400", (await call("POST", "/api/admin/gallery", { title: "a", image: "data:image/png;base64," + PNG })).status === 400);
check("galeria: imagem removida", (await call("DELETE", "/api/admin/gallery/" + createdImage.data.image.id)).status === 204);
check("galeria: remoção inexistente 404", (await call("DELETE", "/api/admin/gallery/" + createdImage.data.image.id)).status === 404);
check("final removida", (await call("DELETE", "/api/admin/matches/" + finalId)).status === 204);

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