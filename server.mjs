// Lune demo site: serves the page from public/ and the AI receptionist at
// POST /api/chat (a text/event-stream of chat events).
//   npm install
//   npm start            -> http://localhost:4173

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { createCalendar } from "./lib/calendar.mjs";
import { createReceptionist } from "./lib/receptionist.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
try { process.loadEnvFile(path.join(here, ".env")); } catch { /* no .env: use the environment */ }

const PORT = Number(process.env.PORT || 4173);
const PUBLIC = path.join(here, "public");
// One "tenant" per demo: Lune (data/salon.json, the main page) plus private demos built on
// real businesses' public menus (data/demos/<slug>.json, served at /d/<slug>).
function makeTenant(data) {
  const calendar = createCalendar(data);
  return { salon: data, calendar, receptionist: createReceptionist(data, calendar) };
}
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const tenants = new Map([["lune", makeTenant(readJson(path.join(here, "data", "salon.json")))]]);
const DEMOS = path.join(here, "data", "demos");
if (fs.existsSync(DEMOS)) {
  for (const f of fs.readdirSync(DEMOS).filter((x) => x.endsWith(".json")).sort()) {
    const slug = f.slice(0, -5);
    if (/^[a-z0-9-]{2,40}$/.test(slug)) tenants.set(slug, makeTenant(readJson(path.join(DEMOS, f))));
  }
}
const { salon, receptionist } = tenants.get("lune");
// ?b=<slug> picks a demo; no ?b= means Lune. Unknown slug -> null.
function tenantOf(req) {
  const b = new URL(req.url, "http://x").searchParams.get("b");
  return b ? tenants.get(b) || null : tenants.get("lune");
}

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg",
  ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".ico": "image/x-icon",
};

// A small per-visitor limit so a public demo can't run up the API bill.
const LIMIT = { windowMs: 15 * 60 * 1000, max: 40 };
// A cap on AI replies per Doha day for the whole site, so a public link can't drain the API balance.
// Haiku 5.5 costs roughly 0.2 US cents per reply, so 300 a day is at most about 60 cents.
const DAILY_MAX = Number(process.env.LUNE_DAILY_CHAT_LIMIT || 300);
const daily = { day: "", count: 0 };
function underDailyCap() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: salon.timezone }).format(new Date());
  if (daily.day !== today) { daily.day = today; daily.count = 0; }
  return ++daily.count <= DAILY_MAX;
}
// Behind a host's proxy (Render), the last X-Forwarded-For entry is the one the proxy added.
function clientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  return (xff ? xff.split(",").pop().trim() : "") || req.socket.remoteAddress;
}
setInterval(() => { const now = Date.now(); for (const [ip, l] of hits) if (!l.some((t) => now - t < LIMIT.windowMs)) hits.delete(ip); }, 10 * 60 * 1000).unref();
const hits = new Map();
function allowed(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < LIMIT.windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length <= LIMIT.max;
}

function readBody(req, max = 32 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > max) { reject(new Error("too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function validHistory(body) {
  const msgs = body?.messages;
  if (!Array.isArray(msgs) || msgs.length === 0 || msgs.length > 30) return null;
  const clean = [];
  for (const m of msgs) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    const content = m.content.trim().slice(0, 1000);
    if (!content) continue;
    const last = clean[clean.length - 1];
    if (last && last.role === m.role) last.content += "\n" + content; // keep roles alternating
    else clean.push({ role: m.role, content });
  }
  while (clean.length && clean[0].role !== "user") clean.shift();
  if (!clean.length || clean[clean.length - 1].role !== "user") return null;
  return clean.slice(-20);
}

async function handleChat(req, res) {
  const tenant = tenantOf(req);
  if (!tenant) { res.writeHead(404, { "Content-Type": "application/json" }); return res.end(JSON.stringify({ error: "not_found" })); }
  const ip = clientIp(req);
  if (!allowed(ip)) {
    res.writeHead(429, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "rate_limited" }));
  }
  let history;
  try { history = validHistory(JSON.parse(await readBody(req))); } catch { history = null; }
  if (!history) {
    res.writeHead(400, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "bad_request" }));
  }

  res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache", Connection: "keep-alive" });
  const emit = (event) => res.write(`data: ${JSON.stringify(event)}\n\n`);
  if (!underDailyCap()) { emit({ type: "error", code: "daily" }); return res.end(); }
  try {
    await tenant.receptionist.respond(history, emit);
    emit({ type: "done" });
  } catch (err) {
    let code = "server";
    if (err instanceof Anthropic.AuthenticationError) code = "auth";
    else if (err instanceof Anthropic.RateLimitError) code = "busy";
    else if (err instanceof Anthropic.APIError) code = "api";
    else if (/credential|api key|apiKey|authToken/i.test(String(err?.message))) code = "auth";
    console.error(`[chat] ${code}:`, err?.message || err);
    emit({ type: "error", code });
  }
  res.end();
}

// Booking from the chat's booking card (no AI call needed).
async function handleBook(req, res) {
  const ip = clientIp(req);
  const send = (code, body) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };
  if (!allowed(ip)) return send(429, { ok: false, error: "rate_limited" });
  let b;
  try { b = JSON.parse(await readBody(req, 4096)); } catch { return send(400, { ok: false, error: "bad_request" }); }
  const name = typeof b?.name === "string" ? b.name.trim().replace(/\s+/g, " ").slice(0, 40) : "";
  const ok = name && /^\d{4}-\d{2}-\d{2}$/.test(b.date) && /^\d{2}:\d{2}$/.test(b.time) && typeof b.service === "string" && typeof b.staff === "string";
  const tenant = tenantOf(req);
  if (!ok || !tenant) return send(400, { ok: false, error: "bad_request" });
  const r = tenant.calendar.book({ serviceId: b.service, date: b.date, time: b.time, staffId: b.staff, name });
  send(r.ok ? 200 : 409, r);
}

function serveStatic(req, res) {
  const url = new URL(req.url, "http://x");
  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";
  const demo = rel.match(/^\/d\/([a-z0-9-]+)(\/salon\.json)?\/?$/);
  if (demo) {
    const t = demo[1] !== "lune" && tenants.get(demo[1]);
    const head = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "no-cache" };
    if (!t) { res.writeHead(404, { "Content-Type": "text/plain", ...head }); return res.end("Not found"); }
    if (demo[2]) { res.writeHead(200, { "Content-Type": TYPES[".json"], ...head }); return res.end(JSON.stringify(t.salon)); }
    return fs.readFile(path.join(PUBLIC, "demo.html"), (err, data) => {
      res.writeHead(err ? 500 : 200, { "Content-Type": TYPES[".html"], ...head });
      res.end(err ? "Error" : data);
    });
  }
  if (rel === "/salon.json") {
    res.writeHead(200, { "Content-Type": TYPES[".json"], "Cache-Control": "no-cache" });
    return res.end(JSON.stringify(salon));
  }
  const file = path.resolve(PUBLIC, "." + rel);
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
}

http.createServer((req, res) => {
  const route = new URL(req.url, "http://x").pathname;
  if (req.method === "POST" && route === "/api/chat") return void handleChat(req, res);
  if (req.method === "GET" && route === "/api/slots") {
    const q = new URL(req.url, "http://x").searchParams;
    const date = q.get("date") || "";
    const t = tenantOf(req);
    const ok = t && /^\d{4}-\d{2}-\d{2}$/.test(date) && t.salon.services.some((s) => s.id === q.get("service"));
    res.writeHead(ok ? 200 : 400, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(ok ? t.calendar.availability(q.get("service"), date, null) : { error: "bad_request" }));
  }
  if (req.method === "POST" && route === "/api/book") return void handleBook(req, res);
  if (req.method === "GET" && req.url === "/api/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ ok: true, model: receptionist.model }));
  }
  if (req.method === "GET" || req.method === "HEAD") return serveStatic(req, res);
  res.writeHead(405); res.end();
}).listen(PORT, () => {
  console.log(`Lune demo running at http://localhost:${PORT}  (model: ${receptionist.model}, demos: ${[...tenants.keys()].filter((k) => k !== "lune").join(", ") || "none"})`);
});
