/**
 * preview_server.mjs - local preview of ../dist with clean-URL fallback,
 * mirroring how Cloudflare Pages serves the site.
 *
 *   node tools/preview_server.mjs [port]
 *   -> http://127.0.0.1:8788/
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../dist");
const PORT = Number(process.argv[2] || 8788);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function resolve(urlPath) {
  let p = decodeURIComponent(urlPath.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const direct = path.join(ROOT, p);
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  const html = direct + ".html";
  if (existsSync(html)) return html;
  const index = path.join(direct, "index.html");
  if (existsSync(index)) return index;
  return null;
}

createServer((req, res) => {
  const file = resolve(req.url || "/");
  if (!file) {
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    const nf = resolve("/404");
    res.end(nf ? readFileSync(nf) : "404");
    return;
  }
  const type = TYPES[path.extname(file)] || "application/octet-stream";
  res.writeHead(200, { "content-type": type, "cache-control": "no-store" });
  res.end(readFileSync(file));
}).listen(PORT, "127.0.0.1", () => {
  console.log(`preview: http://127.0.0.1:${PORT}/  (root ${ROOT})`);
});
