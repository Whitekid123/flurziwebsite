// Run after npm run build. Uses only local servers and fresh test credentials.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { spawn, execFileSync } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

let mode = "partial";
const calls = [];
const upstream = createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const id = url.pathname.slice(1);
  calls.push({id, query: url.search, token: req.headers.authorization, cookie: req.headers.cookie});
  if (mode === "offline" || (mode === "partial" && id === "flurzi360")) {
    res.writeHead(503).end("private error");
    return;
  }
  if (mode === "slow" && id === "flurzi360") return;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({
    id: mode === "partial" && id === "flurzirush" ? "endnovel" : id,
    status: "current", asOf: new Date().toISOString(), privateField: "private",
    metrics: { uniqueVisitors: 100, newRegistrations: 0, organicVisits: 12, privateField: 9 },
    previous: { organicVisits: 10 }, trafficSources: null,
    countries: [{label:"Canada", share:0.1, privateField:3},{label:"Ghana",share:0.9}],
    insights: { activated: 0, privateField: 1 },
    trends: { organicVisits: [2,2,2,2,2,1,1] },
  }));
});
await new Promise(resolve => upstream.listen(0,"127.0.0.1",resolve));
const password = randomBytes(24).toString("hex");
const settings = execFileSync(process.execPath, ["scripts/hq-access.mjs"], {input: password, encoding:"utf8"});
const env = {...process.env, ...Object.fromEntries(settings.trim().split("\n").map(line => line.split("=")))};
delete env.VERCEL;
for (const id of ["flurzirush","endnovel","flurzi360"]) {
  const prefix = "HQ_" + id.toUpperCase();
  env[prefix + "_URL"] = "http://127.0.0.1:" + upstream.address().port + "/" + id;
  env[prefix + "_TOKEN"] = id + "-test";
}
const port = "3194";
const origin = "http://127.0.0.1:" + port;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",port],
  {env, stdio:"inherit"});
let browser;
try {
  for (let attempt=0; attempt<50; attempt++) {
    if (server.exitCode !== null) throw Error("Local HQ test server exited");
    if (await fetch(origin + "/dashboard").then(r=>r.ok,()=>false)) break;
    await delay(200);
  }
  assert.equal(server.exitCode, null);
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  const page = await browser.newPage({baseURL:origin});
  const request = (query="") => page.request.get("/api/hq/analytics" + query);
  assert.equal((await request()).status(),401);
  assert.equal(calls.length,0);
  await page.goto("/dashboard");
  await page.locator("#password").fill(password);
  await page.locator("form button").click();
  await page.locator(".executive").getByText("0",{exact:true}).waitFor();
  const partial = await request("?period=month&platform=android");
  assert.equal(partial.status(),200);
  assert.match(partial.headers()["cache-control"], /no-store/);
  const body = await partial.json();
  assert.deepEqual(body.products.map(p=>p.id),["endnovel"]);
  assert(!JSON.stringify(body).includes("private"));
  const [report] = body.products;
  assert.equal(report.metrics.conversionRate,0);
  assert.equal(report.metrics.organicGrowthRate,0.2);
  assert.equal(report.countries[0].label,"Ghana");
  assert.deepEqual(report.trends,{});
  assert(calls.slice(-3).every(c=>c.query==="?period=month&platform=android"));
  assert(calls.every(c=>c.token==="Bearer "+c.id+"-test" && !c.cookie));
  const before = calls.length;
  for (const query of ["?period=year","?platform=unknown","?period=day&period=week"]) {
    assert.equal((await request(query)).status(),400);
  }
  assert.equal(calls.length,before);
  mode = "ready";
  const full = await (await request()).json();
  assert.equal(full.products.length,3);
  assert.equal(full.products[0].trends.organicVisits.length,7);
  mode = "offline";
  assert.equal((await request()).status(),502);
  mode = "slow";
  assert.equal((await (await request()).json()).products.length,2);
  console.log("HQ reporting checks passed");
} finally {
  server.kill();
  upstream.close();
  upstream.closeAllConnections();
  await browser?.close();
}
