import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "03_持续运营");
const files = [
  "初稿_MIG焊机选型指南_20261201.md",
  "初稿_TIG焊机选型指南_20261201.md",
  "初稿_MIG耗材指南_20261201.md",
];

function countWords(t) {
  return (t.split(/\s+/).filter(w => /[A-Za-z0-9'’\-]/.test(w))).length;
}
function get(label, t) {
  const m = t.match(new RegExp(`\\*\\*${label}\\*\\*[：:]\\s*(.+)`));
  return m ? m[1].trim() : "";
}
function faqCount(t) {
  const sec = t.split(/##\s*10?\.?\s*FAQ/i)[1] || t.split(/##\s*FAQ/i)[1] || "";
  return (sec.match(/\*\*.+\?\*\*/g) || []).length;
}
function h2s(t) {
  return [...t.matchAll(/^##\s+(.+)$/gm)].map(m => m[1].trim());
}
function links(t) {
  return [...new Set([...t.matchAll(/\]\((\/[^)]+)\)/g)].map(m => m[1]))];
}

const out = [];
for (const f of files) {
  const p = path.join(dir, f);
  const t = fs.readFileSync(p, "utf8");
  const title = get("Title", t);
  const meta = get("Meta description", t);
  const h1s = [...t.matchAll(/^#\s+(.+)$/gm)].map(m => m[1].trim());
  const h1 = h1s.length > 1 ? h1s[h1s.length - 1] : (h1s[0] || "");
  const h2 = h2s(t);
  const ls = links(t);
  const checked = [];
  for (const u of ls) {
    try {
      const r = await fetch("https://www.weiching-tech.com" + u, {
        method: "GET",
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36" },
        redirect: "manual",
      });
      checked.push({ url: u, status: r.status, location: r.headers.get("location") || "" });
    } catch (e) {
      checked.push({ url: u, status: 0, error: String(e.message || e) });
    }
    await new Promise(r => setTimeout(r, 300));
  }
  out.push({
    file: f,
    words: countWords(t),
    title,
    titleLen: title.length,
    metaLen: meta.length,
    h1,
    h2Count: h2.length,
    h2,
    faqCount: faqCount(t),
    links: checked,
  });
}
fs.writeFileSync(path.join(dir, "_drafts_qa_20261201.json"), JSON.stringify(out, null, 2), "utf8");
for (const r of out) {
  console.log(`\n== ${r.file} ==`);
  console.log(`words=${r.words} titleLen=${r.titleLen} metaLen=${r.metaLen} h2=${r.h2Count} faq=${r.faqCount}`);
  console.log(`H1: ${r.h1}`);
  console.log(`links: ${r.links.map(x => `${x.url} ${x.status}${x.location ? "->" + x.location : ""}`).join(" | ")}`);
}
