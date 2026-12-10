#!/usr/bin/env node
// Teste de carga da API JAIF 2026 usando apenas recursos nativos do Node.
//
// Uso:
//   node backend/scripts/loadtest.mjs
//   node backend/scripts/loadtest.mjs --url http://localhost:3001 --levels 1,10,50,100,200 --duration 10
//   node backend/scripts/loadtest.mjs --scenario admin --levels 10,50,100
//   node backend/scripts/loadtest.mjs --scenario write --levels 5,10,25 --duration 5
//
// Cenários:
//   public (padrão)  GET /api/health, /api/public/schedule, /api/public/results e /api/public/campuses
//   admin            login + leituras do painel (/api/admin/*)
//   write            login + cria/edita/remove uma partida no SQLite
//
// A carga é fechada: cada "concorrência" é um worker que mantém uma requisição em voo
// por vez, reutilizando conexões (keep-alive). Use um banco SQLite temporário
// (DATABASE_URL) ao testar o cenário "write", pois ele altera os dados.

import http from "node:http";
import https from "node:https";
import fs from "node:fs";

const args = process.argv.slice(2);

function option(name, fallback) {
  const index = args.indexOf("--" + name);
  if (index === -1) return fallback;
  const value = args[index + 1];
  return value && !value.startsWith("--") ? value : fallback;
}

function has(name) {
  return args.includes("--" + name);
}

if (has("help")) {
  const help = [
    "Teste de carga da API JAIF 2026",
    "",
    "Opções:",
    "  --url <base>        URL da API (padrão: http://localhost:3001)",
    "  --levels <lista>    concorrências separadas por vírgula (padrão: 1,5,10,25,50,100,200,400,800)",
    "  --duration <s>      duração de cada nível em segundos (padrão: 10)",
    "  --warmup <s>        aquecimento antes dos níveis (padrão: 3)",
    "  --connect-warmup <s> pré-abre as conexões de cada nível por N s antes de medir (padrão: 0)",
    "  --scenario <nome>   public | admin | write (padrão: public)",
    "  --slo-p95 <ms>      meta de p95 para sugerir a concorrência segura (padrão: 300)",
    "  --json <arquivo>    grava o resultado completo em JSON",
    "  --help              mostra esta ajuda",
    "",
    "Credenciais (cenários admin/write): ADMIN_EMAIL e ADMIN_PASSWORD do ambiente.",
  ];
  console.log(help.join("\n"));
  process.exit(0);
}

const BASE = (option("url", process.env.API_URL || "http://localhost:3001")).replace(/\/+$/, "");
const BASE_URL = new URL(BASE);
const TRANSPORT = BASE_URL.protocol === "https:" ? https : http;
const SCENARIO = option("scenario", "public");
const DURATION_S = Number(option("duration", "10"));
const WARMUP_S = Number(option("warmup", "3"));
const CONNECT_WARMUP_S = Number(option("connect-warmup", "0"));
const SLO_P95 = Number(option("slo-p95", "300"));
const JSON_OUT = option("json", "");
const LEVELS = option("levels", "1,5,10,25,50,100,200,400,800")
  .split(",")
  .map((value) => Number.parseInt(value.trim(), 10))
  .filter((value) => Number.isInteger(value) && value > 0);

if (LEVELS.length === 0) {
  console.error("Nenhum nível de concorrência válido em --levels.");
  process.exit(1);
}
if (!(DURATION_S > 0) || !(WARMUP_S >= 0) || !(CONNECT_WARMUP_S >= 0)) {
  console.error("--duration deve ser > 0 e --warmup/--connect-warmup devem ser >= 0.");
  process.exit(1);
}

const EMAIL = process.env.ADMIN_EMAIL || "admin@jaifbaiano.edu.br";
const PASSWORD = process.env.ADMIN_PASSWORD || "jaif2026";

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

function jsonRequest(path, { method = "GET", body, headers = {}, agent } = {}) {
  return new Promise((resolve) => {
    const started = process.hrtime.bigint();
    const payload = body === undefined ? null : JSON.stringify(body);
    const requestHeaders = { Accept: "application/json", ...headers };
    if (payload !== null) {
      requestHeaders["Content-Type"] = "application/json";
      requestHeaders["Content-Length"] = Buffer.byteLength(payload);
    }
    const req = TRANSPORT.request(
      {
        protocol: BASE_URL.protocol,
        hostname: BASE_URL.hostname,
        port: BASE_URL.port || (BASE_URL.protocol === "https:" ? 443 : 80),
        path,
        method,
        headers: requestHeaders,
        agent,
      },
      (res) => {
        res.resume();
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            ok: res.statusCode >= 200 && res.statusCode < 300,
            ms: Number(process.hrtime.bigint() - started) / 1e6,
          });
        });
      }
    );
    req.setTimeout(15000, () => req.destroy(new Error("timeout")));
    req.on("error", (error) => {
      resolve({
        status: 0,
        ok: false,
        ms: Number(process.hrtime.bigint() - started) / 1e6,
        error: error.code || error.message,
      });
    });
    req.end(payload);
  });
}

async function fetchJson(path, options = {}) {
  const response = await fetch(BASE + path, {
    ...options,
    headers: { Accept: "application/json", "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: response.status, data, headers: response.headers };
}

async function login() {
  const response = await fetchJson("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  if (response.status !== 200) {
    throw new Error("Login falhou (" + response.status + "): " + JSON.stringify(response.data));
  }
  const setCookie = response.headers.getSetCookie();
  const cookie = setCookie.map((item) => item.split(";")[0]).join("; ");
  if (!cookie) throw new Error("Login não retornou cookie de sessão.");
  return { cookie, admin: response.data && response.data.admin };
}

function pick(routes) {
  let total = 0;
  for (const route of routes) total += route.weight;
  let value = Math.random() * total;
  for (const route of routes) {
    value -= route.weight;
    if (value <= 0) return route;
  }
  return routes[routes.length - 1];
}

const PUBLIC_ROUTES = [
  { weight: 35, path: "/api/public/schedule", label: "schedule" },
  { weight: 35, path: "/api/public/results", label: "results" },
  { weight: 25, path: "/api/public/campuses", label: "campuses" },
  { weight: 5, path: "/api/health", label: "health" },
];

const ADMIN_ROUTES = [
  { weight: 25, path: "/api/admin/summary", label: "summary" },
  { weight: 30, path: "/api/admin/matches", label: "matches" },
  { weight: 20, path: "/api/admin/campuses", label: "campuses" },
  { weight: 20, path: "/api/admin/results", label: "results" },
  { weight: 5, path: "/api/admin/gallery", label: "gallery" },
];

// ---------------------------------------------------------------------------
// Cenários
// ---------------------------------------------------------------------------

async function buildScenario(name) {
  if (name === "public") {
    return {
      label: "leitura pública",
      makeRequest: () => {
        const route = pick(PUBLIC_ROUTES);
        return { path: route.path, method: "GET", headers: {} };
      },
    };
  }

  const { cookie } = await login();
  const headers = { Cookie: cookie };

  if (name === "admin") {
    return {
      label: "leitura do painel (autenticado)",
      makeRequest: () => {
        const route = pick(ADMIN_ROUTES);
        return { path: route.path, method: "GET", headers };
      },
    };
  }

  if (name === "write") {
    const createdResponse = await fetchJson("/api/admin/matches", {
      method: "POST",
      headers,
      body: JSON.stringify({
        day: "10/12",
        time: "08:00",
        sport: "Futsal",
        phase: "Carga",
        teamA: "Carga A",
        teamB: "Carga B",
        venue: "Ambiente de teste",
        status: "scheduled",
      }),
    });
    if (createdResponse.status !== 201) {
      throw new Error("Não foi possível criar partida para o teste: " + createdResponse.status);
    }
    const matchId = createdResponse.data.match.id;
    return {
      label: "escrita no painel (PATCH partida #" + matchId + ")",
      makeRequest: (index) => ({
        path: "/api/admin/matches/" + matchId,
        method: "PATCH",
        headers,
        body: { scoreA: index % 5, scoreB: (index + 1) % 5 },
      }),
      teardown: async () => {
        await fetchJson("/api/admin/matches/" + matchId, { method: "DELETE", headers });
      },
    };
  }

  throw new Error("Cenário desconhecido: " + name + " (use public, admin ou write).");
}

// ---------------------------------------------------------------------------
// Execução
// ---------------------------------------------------------------------------

function percentile(sorted, value) {
  if (sorted.length === 0) return 0;
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil((value / 100) * sorted.length) - 1));
  return sorted[index];
}

function formatMs(value) {
  return value.toFixed(1);
}

function createAgent(level) {
  return new TRANSPORT.Agent({
    keepAlive: true,
    maxSockets: level,
    maxFreeSockets: level,
    timeout: 30000,
  });
}

async function runStage(level, durationMs, scenario, counters, agent) {
  const deadline = Date.now() + durationMs;
  const latencies = [];
  const statuses = new Map();
  const errors = new Map();
  let completed = 0;
  const cpuBefore = process.cpuUsage();
  const startedAt = process.hrtime.bigint();

  async function worker() {
    while (Date.now() < deadline) {
      const request = scenario.makeRequest(counters.requests++);
      const result = await jsonRequest(request.path, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        agent,
      });
      completed += 1;
      latencies.push(result.ms);
      if (result.error) {
        errors.set(result.error, (errors.get(result.error) || 0) + 1);
      } else {
        const key = String(result.status);
        statuses.set(key, (statuses.get(key) || 0) + 1);
      }
    }
  }

  await Promise.all(Array.from({ length: level }, () => worker()));
  const elapsedSeconds = Number(process.hrtime.bigint() - startedAt) / 1e9;
  const cpu = process.cpuUsage(cpuBefore);

  latencies.sort((a, b) => a - b);
  const total = latencies.length;
  const failures = [...statuses.entries()].reduce(
    (sum, [status, count]) => sum + (Number(status) >= 200 && Number(status) < 300 ? 0 : count),
    0
  ) + [...errors.values()].reduce((sum, count) => sum + count, 0);

  return {
    level,
    requests: completed,
    rps: completed / elapsedSeconds,
    durationSeconds: elapsedSeconds,
    latency: {
      avg: total ? latencies.reduce((sum, value) => sum + value, 0) / total : 0,
      p50: percentile(latencies, 50),
      p90: percentile(latencies, 90),
      p95: percentile(latencies, 95),
      p99: percentile(latencies, 99),
      max: total ? latencies[total - 1] : 0,
    },
    failures,
    failureRate: completed ? failures / completed : 0,
    statuses: Object.fromEntries([...statuses.entries()].sort()),
    errors: Object.fromEntries([...errors.entries()].sort()),
    generatorCpuCores: (cpu.user + cpu.system) / 1e6 / elapsedSeconds,
  };
}

function printHeader(scenario) {
  console.log("");
  console.log("Teste de carga · JAIF 2026");
  console.log("API: " + BASE);
  console.log("Cenário: " + scenario.label);
  console.log("Duração por nível: " + DURATION_S + "s · aquecimento: " + WARMUP_S + "s · meta p95: " + SLO_P95 + "ms");
  if (CONNECT_WARMUP_S > 0) {
    console.log("Pré-conexão por nível: " + CONNECT_WARMUP_S + "s antes de medir (evita medir a rajada inicial de TCP).");
  }
  console.log("");
  console.log(
    ["Concorrência", "Req/s", "p50", "p90", "p95", "p99", "máx", "Falhas", "CPU ger."].map((value, index) =>
      index === 0 ? value.padEnd(12) : value.padStart(9)
    ).join("")
  );
  console.log("-".repeat(88));
}

function printStage(result) {
  console.log(
    String(result.level).padEnd(12) +
      formatMs(result.rps).padStart(9) +
      formatMs(result.latency.p50).padStart(9) +
      formatMs(result.latency.p90).padStart(9) +
      formatMs(result.latency.p95).padStart(9) +
      formatMs(result.latency.p99).padStart(9) +
      formatMs(result.latency.max).padStart(9) +
      (String(result.failures) + (result.failureRate ? " (" + (result.failureRate * 100).toFixed(1) + "%)" : "")).padStart(9) +
      (result.generatorCpuCores.toFixed(2) + "c").padStart(9)
  );
}

async function main() {
  const scenario = await buildScenario(SCENARIO);
  printHeader(scenario);

  try {
    const counters = { requests: 0 };
    if (WARMUP_S > 0) {
      const agent = createAgent(Math.min(10, LEVELS[0]));
      const warmup = await runStage(Math.min(10, LEVELS[0]), WARMUP_S * 1000, scenario, counters, agent);
      agent.destroy();
      console.log("Aquecimento: " + warmup.requests + " requisições, " + formatMs(warmup.rps) + " req/s");
    }

    const results = [];
    for (const level of LEVELS) {
      const agent = createAgent(level);
      if (CONNECT_WARMUP_S > 0) {
        const pre = await runStage(level, CONNECT_WARMUP_S * 1000, scenario, counters, agent);
        console.log(
          "Pré-conexão " + level + ": " + pre.requests + " requisições em " + formatMs(pre.durationSeconds) + "s (" + formatMs(pre.rps) + " req/s)"
        );
      }
      const result = await runStage(level, DURATION_S * 1000, scenario, counters, agent);
      agent.destroy();
      results.push(result);
      printStage(result);
      if (level !== LEVELS[LEVELS.length - 1]) await new Promise((resolve) => setTimeout(resolve, 500));
    }

    console.log("");
    const best = results.reduce((winner, result) => (!winner || result.rps > winner.rps ? result : winner), null);
    const safe = results.filter(
      (result) =>
        result.failureRate <= 0.01 &&
        result.latency.p95 <= SLO_P95 &&
        (!best || result.rps >= best.rps * 0.85)
    );
    const maxLevel = results[results.length - 1];

    if (safe.length) {
      const recommended = safe[safe.length - 1];
      console.log(
        "Concorrência segura (p95 ≤ " + SLO_P95 + "ms e falhas ≤ 1%): " +
          recommended.level + " simultâneas · " + formatMs(recommended.rps) + " req/s · p95 " + formatMs(recommended.latency.p95) + "ms"
      );
    } else {
      console.log("Nenhum nível ficou dentro da meta de p95 ≤ " + SLO_P95 + "ms.");
    }
    if (best) {
      console.log("Maior vazão observada: " + formatMs(best.rps) + " req/s com " + best.level + " simultâneas (p95 " + formatMs(best.latency.p95) + "ms).");
    }
    if (maxLevel.failures > 0) {
      console.log("Falhas no nível mais alto (" + maxLevel.level + "): " + maxLevel.failures + " · " + JSON.stringify(maxLevel.errors));
    } else {
      console.log("Nenhuma falha de rede ou HTTP no nível mais alto (" + maxLevel.level + " simultâneas).");
    }
    if (maxLevel.generatorCpuCores > 0.8) {
      console.log("Atenção: o gerador usou " + maxLevel.generatorCpuCores.toFixed(2) + " núcleos; ele pode estar limitando a medição.");
    }
    console.log("");

    if (JSON_OUT) {
      fs.writeFileSync(
        JSON_OUT,
        JSON.stringify({ base: BASE, scenario: scenario.label, durationSeconds: DURATION_S, sloP95: SLO_P95, results }, null, 2)
      );
      console.log("Resultado em JSON: " + JSON_OUT);
    }
  } finally {
    if (scenario.teardown) await scenario.teardown();
  }
}

main().catch((error) => {
  console.error("Falha no teste de carga: " + (error && error.message ? error.message : error));
  process.exit(1);
});
