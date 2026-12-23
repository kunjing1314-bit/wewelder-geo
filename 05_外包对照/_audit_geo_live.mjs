#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const target = (process.argv[2] || 'https://geo.wewelder.com').replace(/\/+$/, '');
const origin = new URL(target).origin;
const results = [];
const pages = [];
const add = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail: String(detail) });
const norm = (url) => url.replace(/\/+$/, '') || origin;

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const i = next++;
      if (i >= items.length) return;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

async function get(url, redirect = 'follow') {
  const started = Date.now();
  const controller = new AbortController();
  let timer = setTimeout(() => controller.abort(), 25000);
  let bodyTimer;
  try {
    const res = await fetch(url, { redirect, signal: controller.signal, headers: { 'user-agent': 'Mozilla/5.0 GEO-Acceptance/1.0' } });
    const text = await Promise.race([
      res.text(),
      new Promise((_, reject) => { bodyTimer = setTimeout(() => reject(new Error('body timeout')), 25000); }),
    ]);
    return { status: res.status, url: res.url, location: res.headers.get('location') || '', headers: Object.fromEntries(res.headers), text, ms: Date.now() - started };
  } catch (error) {
    return { status: 0, url: '', location: '', headers: {}, text: '', ms: Date.now() - started, error: error.message };
  } finally {
    clearTimeout(timer);
    clearTimeout(bodyTimer);
  }
}
const first = (re, text) => (text.match(re) || [])[1] || '';
const count = (re, text) => (text.match(re) || []).length;

const sitemap = await get(`${target}/sitemap.xml`);
const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
add('sitemap has >=16 clean URLs', sitemap.status === 200 && locs.length >= 16 && !locs.some(u => u.includes('.html')), `status=${sitemap.status} loc=${locs.length}`);
const htmlByUrl = new Map();
const internalLinks = new Map();
const assets = new Set();

await mapLimit(locs, 4, async (url) => {
  process.stderr.write(`PAGE ${url}\n`);
  const res = await get(url);
  const h = res.text;
  htmlByUrl.set(norm(url), h);
  const canonical = first(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i, h);
  const title = first(/<title>([\s\S]*?)<\/title>/i, h).trim();
  const desc = first(/<meta\s+name="description"\s+content="([^"]*)"/i, h);
  const h1 = count(/<h1\b/gi, h);
  const schemas = [];
  let schemaError = '';
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { schemas.push(JSON.parse(m[1])); } catch (e) { schemaError = e.message; }
  }
  const issues = [];
  if (res.status !== 200 || norm(res.url) !== norm(url)) issues.push(`HTTP ${res.status} final=${res.url}`);
  if (norm(canonical) !== norm(url)) issues.push(`canonical=${canonical || 'missing'}`);
  if (/name="robots" content="noindex/i.test(h)) issues.push('unexpected noindex');
  if (!title || title.length > 60) issues.push(`title length=${title.length}`);
  if (desc.length < 140 || desc.length > 155) issues.push(`description length=${desc.length}`);
  if (h1 !== 1) issues.push(`H1=${h1}`);
  if (schemaError) issues.push(`JSON-LD=${schemaError}`);
  if (!schemas.some(s => s['@type'] === 'Organization')) issues.push('Organization schema missing');
  if (/REPLACE_ME|\[20XX\]|\bTODO\b/i.test(h)) issues.push('placeholder found');
  add(`page ${new URL(url).pathname || '/'}`, issues.length === 0, issues.join('; ') || `${res.ms}ms`);
  pages.push({ url, status: res.status, ms: res.ms, title, descriptionLength: desc.length, h1, schemaTypes: schemas.map(s => s['@type']), issues });

  for (const m of h.matchAll(/href="([^"]+)"/g)) {
    const raw = m[1];
    if (/^(mailto:|tel:|javascript:)/i.test(raw)) continue;
    const u = new URL(raw, url);
    if (u.origin !== origin || u.pathname === '/cdn-cgi/l/email-protection') continue;
    if (/\.(css|png|jpg|jpeg|svg|ico|xml)$/i.test(u.pathname)) { if (!/\.xml$/i.test(u.pathname)) assets.add(u.href); continue; }
    u.hash = raw.includes('#') ? u.hash : '';
    internalLinks.set(u.href, url);
  }
  for (const m of h.matchAll(/(?:src|href)="([^"]+\.(?:js|css|png|jpg|jpeg|svg|ico))"/gi)) assets.add(new URL(m[1], url).href);
});

await mapLimit([...internalLinks], 8, async ([raw, from]) => {
  const u = new URL(raw);
  const anchor = u.hash;
  u.hash = '';
  const cached = htmlByUrl.get(norm(u.href));
  const res = cached ? { status: 200, url: u.href, text: cached } : await get(u.href);
  let ok = res.status === 200 && norm(res.url) === norm(u.href);
  let detail = `${res.status} <- ${from}${cached ? ' (cached html)' : ''}`;
  if (anchor && ok) {
    const targetHtml = cached || htmlByUrl.get(norm(u.href)) || res.text;
    const id = anchor.slice(1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!new RegExp(`id="${id}"`).test(targetHtml)) { ok = false; detail += ` missing ${anchor}`; }
  }
  add(`internal link ${u.pathname}${anchor}`, ok, detail);
});
await mapLimit([...assets], 6, async (url) => {
  const res = await get(url);
  add(`asset ${new URL(url).pathname}`, res.status === 200, `status=${res.status}`);
});

const faq = await get(`${target}/faq`);
const faqDetails = count(/<details\b/gi, faq.text);
let faqSchemaCount = 0;
for (const m of faq.text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
  try { const s = JSON.parse(m[1]); if (s['@type'] === 'FAQPage') faqSchemaCount = (s.mainEntity || []).length; } catch {}
}
add('FAQ visible and schema counts are 38', faq.status === 200 && faqDetails === 38 && faqSchemaCount === 38, `details=${faqDetails} schema=${faqSchemaCount}`);

const llms = await get(`${target}/llms.txt`);
const expectedGuides = ['guide-mig-torch-consumables', 'guide-mig-torch-selection', 'guide-welding-consumable-compatibility'];
add('llms has GEO host and all new clean guide URLs', llms.status === 200 && llms.text.includes(target) && !llms.text.includes('https://www.wewelder.com') && expectedGuides.every(g => llms.text.includes(`${target}/${g}`)) && !llms.text.includes('.html'), `status=${llms.status}`);

for (const slug of ['guides', ...expectedGuides]) {
  const res = await get(`${target}/${slug}.html`, 'manual');
  add(`legacy HTML redirect ${slug}.html`, res.status === 308 && (res.location === `/${slug}` || res.location === `${target}/${slug}`), `status=${res.status} location=${res.location}`);
}
const missing = await get(`${target}/__geo_acceptance_missing_20261204__`);
add('unknown URL returns real 404', missing.status === 404, `status=${missing.status}`);

const root = await get(`${target}/`);
for (const header of ['content-security-policy', 'x-frame-options', 'x-content-type-options']) add(`security header ${header}`, !!root.headers[header], root.headers[header] || 'missing');
const csp = root.headers['content-security-policy'] || '';
add('CSP allows required Cloudflare Insights endpoints', csp.includes("script-src 'self' https://static.cloudflareinsights.com") && csp.includes("connect-src 'self' https://cloudflareinsights.com"), csp);

for (const url of [`${target}/tools/build.mjs`, `${target}/tools/check.mjs`, `${target}/tools/clean_urls.mjs`, `${target}/tools/make_images.py`, `${target}/DEMO_%E5%86%85%E5%AE%B9%E4%B8%8E%E7%BB%B4%E6%8A%A4%E6%B8%85%E5%8D%95.md`, `${target}/.wrangler/cache/pages.json`]) {
  const res = await get(url);
  add(`private artifact not public ${decodeURIComponent(new URL(url).pathname)}`, res.status === 404, `status=${res.status}`);
}
for (const host of ['https://wewelder.com/', 'https://www.wewelder.com/']) {
  const res = await get(host, 'manual');
  add(`brand redirect ${new URL(host).hostname}`, res.status === 301 && /https:\/\/www\.weiching-tech\.com\/?/.test(res.location), `status=${res.status} location=${res.location}`);
}

const pass = results.filter(r => r.pass).length;
const fail = results.length - pass;
const report = { target, checkedAt: new Date().toISOString(), summary: { total: results.length, pass, fail }, pages, checks: results };
const outDir = path.join(process.cwd(), '02_主站止血');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'GEO静态站深度诊断_geo.wewelder.com_2026-12-04.json');
fs.writeFileSync(outFile, JSON.stringify(report, null, 2));
for (const r of results.filter(r => !r.pass)) console.log(`FAIL ${r.name} [${r.detail}]`);
console.log(`TOTAL ${results.length} PASS ${pass} FAIL ${fail}`);
console.log(`JSON ${outFile}`);
process.exitCode = fail ? 1 : 0;
