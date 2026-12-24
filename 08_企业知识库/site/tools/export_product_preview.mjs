/* Export one built product page as a portable, offline-openable HTML preview.
 * Usage: node tools/export_product_preview.mjs <built-page.html> <output.html>
 * Navigation remains on the public GEO site; local styles, scripts and images
 * are embedded so the product evidence and layout survive file:// opening.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE = "https://geo.wewelder.com/";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const inputName = process.argv[2];
const outputName = process.argv[3];
if (!inputName || !outputName || inputName.includes("..") || path.basename(inputName) !== inputName) {
  throw new Error("Usage: node tools/export_product_preview.mjs <built-page.html> <output.html>");
}
const input = path.join(ROOT, inputName);
if (!existsSync(input)) throw new Error(`Built page not found: ${inputName}`);
let html = readFileSync(input, "utf8");
const mime = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml" };
const assetPath = (url) => { const clean = String(url).split(/[?#]/, 1)[0]; return path.join(ROOT, ...clean.split("/")); };

html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (tag, url) => {
  if (/^(?:https?:|data:|\/)/i.test(url)) return tag;
  const file = assetPath(url);
  if (!existsSync(file)) throw new Error(`Missing stylesheet: ${url}`);
  return `<style>\n${readFileSync(file, "utf8")}\n</style>`;
});
html = html.replace(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/g, (tag, url) => {
  if (/^(?:https?:|data:|\/)/i.test(url)) return tag;
  const file = assetPath(url);
  if (!existsSync(file)) throw new Error(`Missing script: ${url}`);
  const js = readFileSync(file, "utf8").replace(/<\/script/gi, "<\\/script");
  return `<script>\n${js}\n</script>`;
});
html = html.replace(/\bsrc="(assets\/[^"]+)"/g, (attribute, url) => {
  const clean = url.split(/[?#]/, 1)[0];
  const file = assetPath(clean);
  const type = mime[path.extname(clean).toLowerCase()];
  if (!type || !existsSync(file)) throw new Error(`Missing embeddable image: ${url}`);
  return `src="data:${type};base64,${readFileSync(file).toString("base64")}"`;
});
html = html.replace(/<link\b[^>]*rel="(?:shortcut icon|icon|apple-touch-icon)"[^>]*href="(assets\/[^"]+)"[^>]*>/g, (tag, url) => {
  const clean = url.split(/[?#]/, 1)[0];
  const file = assetPath(clean);
  const type = mime[path.extname(clean).toLowerCase()];
  if (!type || !existsSync(file)) return tag;
  return tag.replace(`href="${url}"`, `href="data:${type};base64,${readFileSync(file).toString("base64")}"`);
});
html = html.replace(/\b(href|poster)="([^"]+)"/g, (attribute, name, url) => {
  if (/^(?:[a-z]+:|#)/i.test(url) || url.startsWith("//")) return attribute;
  if (url.startsWith("/")) return `${name}="${SITE.replace(/\/$/, "")}${url}"`;
  return `${name}="${new URL(url, SITE).href}"`;
});
html = html.replace(/"(assets\/[^"]+)"/g, (_match, url) => `"${new URL(url, SITE).href}"`);
html = html.replace("</head>", "<meta name=\"generator\" content=\"WEWELDER portable product preview\">\n</head>");

const output = path.resolve(outputName);
mkdirSync(path.dirname(output), { recursive: true });
writeFileSync(output, html, "utf8");
console.log(`Portable preview: ${pathToFileURL(output).href} (${Buffer.byteLength(html)} bytes)`);
