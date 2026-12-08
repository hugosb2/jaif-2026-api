import https from "node:https";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "https://jaifbaiano.vercel.app";
const QUICK = process.env.QUICK === "1";
const PER_WORKER = Number(process.env.PER_WORKER || 4);
const ONLY = process.env.ONLY || "";
const LEVELS_OVERRIDE = (process.env.LEVELS || "")
  .split(",")
  .map((value) => Number(value.trim()))
  .filter((value) => Number.isFinite(value) && value > 0);
const OUT = process.env.OUT || "scripts/load-test-results.json";

const scenarios = [
  {
    name: "HTML /programacao",
    path: "/programacao",
    accept: "text/html",
    levels: QUICK ? [25, 50] : [25, 50, 100, 200, 300],
    cacheBust: false,
  },
  {
    name: "API /api/public/schedule",
    path: "/api/public/schedule",
    accept: "application/json",
    levels: QUICK ? [10, 20] : [10, 25, 50, 75, 100],
    cacheBust: true,
  },
  {
    name: "API /api/public/results",
    path: "/api/public/results",
    accept: "application/json",
    levels: QUICK ? [10, 20] : [10, 25, 50, 75, 100],
    cacheBust: true,
  },
];

function percentile(sorted, p) {
  if (!sorted.length) return null;
  const index = Math.min(sorted.length - 1, Math.floor(p * sorted.length));
  return Math.round(sorted[index] * 10) / 10;
}

function get(url, agent, accept) {
  return new Promise((resolve) => {
    const started = performance.now();
    const req = https.get(
      url,
      {
        agent,
        headers: {
          "user-agent": "JAIF-load-test/1.0 (capacity check)",
          accept,
          "cache-control": "no-cache",
        },
      },
      (res) => {
        let bytes = 0;
        res.on("data", (chunk) => {
          bytes += chunk.length;
        });
        res.on("end", () => {
          resolve({
            status: res.statusCode || 0,
            ms: performance.now() - started,
            bytes,
          });
        });
        res.on("error", (error) => {
          resolve({ status: 0, ms: performance.now() - started, error: error.message });
        });
      }
    );
    req.setTimeout(20000, () => {
      req.destroy(new Error("timeout after 20s"));
    });
    req.on("error", (error) => {
      resolve({ status: 0, ms: performance.now() - started, error: error.message });
    });
  });
}

async function warmup(scenario) {
  const agent = new https.Agent({ keepAlive: true, maxSockets: 1 });
  try {
    await get(BASE + scenario.path, agent, scenario.accept);
  } finally {
    agent.destroy();
  }
}

async function runLevel(scenario, concurrency) {
  const agent = new https.Agent({
    keepAlive: true,
    maxSockets: concurrency,
    maxFreeSockets: concurrency,
  });
  const total = Math.min(concurrency * PER_WORKER, 1200);
  const results = [];
  let next = 0;
  const started = performance.now();

  async function worker() {
    while (true) {
      const index = next++;
      if (index >= total) return;
      const suffix = scenario.cacheBust
        ? "?load=" + Date.now() + "-" + index + "-" + Math.random().toString(36).slice(2)
        : "";
      results.push(await get(BASE + scenario.path + suffix, agent, scenario.accept));
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const elapsedMs = performance.now() - started;
  agent.destroy();

  const latencies = results.map((item) => item.ms).sort((a, b) => a - b);
  const statuses = {};
  for (const item of results) statuses[item.status] = (statuses[item.status] || 0) + 1;
  const ok = results.filter((item) => item.status >= 200 && item.status < 400).length;
  const errors = results
    .filter((item) => item.status === 0)
    .slice(0, 3)
    .map((item) => item.error);

  return {
    scenario: scenario.name,
    concurrency,
    requests: total,
    elapsed_ms: Math.round(elapsedMs),
    rps: Math.round((total / (elapsedMs / 1000)) * 10) / 10,
    ok_pct: Math.round((ok / total) * 1000) / 10,
    p50_ms: percentile(latencies, 0.5),
    p95_ms: percentile(latencies, 0.95),
    p99_ms: percentile(latencies, 0.99),
    max_ms: percentile(latencies, 1),
    statuses,
    errors,
  };
}

const allResults = [];
const summary = [];

const activeScenarios = scenarios
  .filter((scenario) => !ONLY || scenario.name.toLowerCase().includes(ONLY.toLowerCase()))
  .map((scenario) => ({
    ...scenario,
    levels: LEVELS_OVERRIDE.length ? LEVELS_OVERRIDE : scenario.levels,
  }));

for (const scenario of activeScenarios) {
  console.log("\n=== " + scenario.name + " ===");
  await warmup(scenario);
  let lastClean = null;
  let stopped = false;

  for (const concurrency of scenario.levels) {
    if (stopped) break;
    const result = await runLevel(scenario, concurrency);
    allResults.push(result);
    console.log(JSON.stringify(result));
    if (result.ok_pct >= 95) lastClean = result;
    if (result.ok_pct < 95 || result.statuses["429"]) {
      stopped = true;
      console.log("Stopping this scenario: degraded success rate or rate limiting.");
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  summary.push({
    scenario: scenario.name,
    highest_clean_concurrency: lastClean ? lastClean.concurrency : null,
    highest_clean_p95_ms: lastClean ? lastClean.p95_ms : null,
  });
}

const output = {
  tested_at: new Date().toISOString(),
  base_url: BASE,
  per_worker_requests: PER_WORKER,
  summary,
  results: allResults,
};

fs.writeFileSync(OUT, JSON.stringify(output, null, 2));
console.log("\n=== SUMMARY ===");
console.log(JSON.stringify(summary, null, 2));
console.log("Raw results: " + OUT);
