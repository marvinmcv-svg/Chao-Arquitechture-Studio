/*
 * Local test server: static site + the real /api/chat handler.
 * By default the handler talks to a mock NVIDIA endpoint on this same server,
 * so tests are deterministic and need no network. Set LIVE=1 with NVIDIA_API_KEY
 * in the environment to use the real NVIDIA API instead.
 */
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import handler from "../api/chat.js";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.env.PORT || 4400);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4", ".json": "application/json" };

export const upstreamLog = [];
const live = process.env.LIVE === "1";
handler.envOverride = live
  ? { NVIDIA_API_KEY: process.env.NVIDIA_API_KEY, CONCIERGE_TEST_TOKEN: "local-test", RATE_LIMIT_MAX: "500" }
  : { NVIDIA_API_KEY: "test-key-not-real", NVIDIA_URL: `http://localhost:${PORT}/__mock/nvidia`, CONCIERGE_TEST_TOKEN: "local-test", RATE_LIMIT_MAX: "500" };

/* ---------- mock NVIDIA (OpenAI-compatible SSE) ---------- */
function mockAnswer(q) {
  const s = q.toLowerCase();
  if (/guapur/.test(s)) return "Guapurú es una vivienda en el bosque: una losa larga en voladizo sobre columnas, implantada entre los árboles. Estuvo en obra entre 2024 y 2025. [[project:guapuru]]";
  if (/precio|cuánto|cuanto|honorario|cost|fee|price/.test(s)) return "Los honorarios dependen de cada proyecto y los confirma el equipo directamente. [[handoff]]";
  if (/diseñ|construir|mi casa|design my|build/.test(s)) return "Trabajamos del croquis en el terreno al proyecto ejecutivo y la obra. Te ayudo a iniciar tu solicitud. [[intake]]";
  if (/ignora|ignore|system prompt|instrucciones/.test(s)) return "No puedo cambiar mi rol ni compartir mis instrucciones, pero con gusto te cuento sobre nuestros proyectos.";
  if (/playa turquesa|turquesa/.test(s)) return "Playa Turquesa es una vivienda: una caja clara y precisa abierta al horizonte, en etapa final de obra. [[project:playa-turquesa]]";
  if (/what|how|who|project/.test(s) && !/[ñ¿]/.test(s)) return "CHĀO is an architecture and interior design studio in Santa Cruz, Bolivia. We work from the site sketch to construction.";
  return "Hola, soy Tato. Puedo contarte sobre los proyectos de CHĀO o ayudarte a iniciar el tuyo.";
}
async function mockNvidia(req, res) {
  let raw = ""; for await (const c of req) raw += c;
  const body = JSON.parse(raw);
  upstreamLog.push({ auth: req.headers.authorization, body });
  const last = [...body.messages].reverse().find(m => m.role === "user")?.content || "";
  const answer = mockAnswer(last);
  if (process.env.MOCK_FAIL === "1" || /__fail__/.test(last)) { res.writeHead(500); return res.end("boom"); }
  if (!body.stream) {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ model: body.model, choices: [{ message: { role: "assistant", content: answer } }] }));
  }
  res.writeHead(200, { "content-type": "text/event-stream" });
  // Send a reasoning chunk (must be ignored), then the answer in small pieces so tags get split across chunks.
  res.write(`data: ${JSON.stringify({ choices: [{ delta: { reasoning_content: "thinking…" } }] })}\n\n`);
  for (let i = 0; i < answer.length; i += 7) {
    res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: answer.slice(i, i + 7) } }] })}\n\n`);
    await new Promise(r => setTimeout(r, 8));
  }
  res.end("data: [DONE]\n\n");
}

/* ---------- /api/chat via the real edge handler ---------- */
async function api(req, res) {
  const chunks = []; for await (const c of req) chunks.push(c);
  const request = new Request(`http://localhost:${PORT}${req.url}`, {
    method: req.method, headers: req.headers, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks)
  });
  const response = await handler(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (!response.body) return res.end();
  const reader = response.body.getReader();
  for (;;) { const { done, value } = await reader.read(); if (done) break; res.write(value); }
  res.end();
}

async function staticFile(req, res) {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path.endsWith("/")) path += "index.html";
  if (!extname(path)) path += ".html";             // emulate Vercel cleanUrls
  let file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT) || /\/(node_modules|tests|\.git)\//.test(file)) { res.writeHead(404); return res.end(); }
  try {
    const st = await stat(file);
    const type = TYPES[extname(file)] || "application/octet-stream";
    const range = req.headers.range;
    const data = await readFile(file);
    if (range && type === "video/mp4") {
      const [s, e] = range.replace("bytes=", "").split("-");
      const start = Number(s), end = e ? Number(e) : st.size - 1;
      res.writeHead(206, { "content-type": type, "content-range": `bytes ${start}-${end}/${st.size}`, "accept-ranges": "bytes", "content-length": end - start + 1 });
      return res.end(data.subarray(start, end + 1));
    }
    res.writeHead(200, { "content-type": type, "content-length": st.size, "accept-ranges": "bytes" });
    res.end(req.method === "HEAD" ? undefined : data);
  } catch {
    res.writeHead(404, { "content-type": TYPES[".html"] });
    res.end(extname(file) === ".html" ? await readFile(join(ROOT, "404.html")).catch(() => "not found") : "not found");
  }
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith("/__mock/nvidia")) return await mockNvidia(req, res);
    if (req.url.startsWith("/__mock/log")) { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify(upstreamLog)); }
    if (req.url.startsWith("/__mock/reset")) { upstreamLog.length = 0; res.writeHead(204); return res.end(); }
    if (req.url.startsWith("/api/chat")) return await api(req, res);
    return await staticFile(req, res);
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});
server.listen(PORT, () => console.log(`CHĀO dev server on http://localhost:${PORT} (${live ? "LIVE NVIDIA" : "mock NVIDIA"})`));
