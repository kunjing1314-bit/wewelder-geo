#!/usr/bin/env node
/**
 * GEO 静态站上线验收脚本
 * 用法：
 *   node 05_外包对照/_check_geo_site.mjs https://geo.wewelder.com
 * 输出：
 *   - 控制台逐项 PASS/FAIL
 *   - 02_主站止血/GEO静态站验收_<host>_<date>.json
 *
 * 只读，不修改任何远端内容。
 */

import fs from 'node:fs';
import path from 'node:path';

const target = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https?:\/\//i.test(target)) {
  console.error('用法: node _check_geo_site.mjs https://geo.wewelder.com');
  process.exit(2);
}

const UA_BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const UA_GPT = 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot';
const UA_CLAUDE = 'Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)';

async function fetchText(url, ua = UA_BROWSER, timeoutMs = 20000, attempts = 3) {
  let last = null;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let bodyTimer;
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: ctrl.signal,
        headers: { 'user-agent': ua, 'accept': 'text/html,application/xhtml+xml,text/plain,*/*' }
      });
      const text = await Promise.race([
        res.text(),
        new Promise((_, reject) => { bodyTimer = setTimeout(() => reject(new Error('body timeout')), timeoutMs); }),
      ]);
      return { ok: true, status: res.status, finalUrl: res.url, headers: Object.fromEntries(res.headers), text };
    } catch (e) {
      last = { ok: false, status: 0, finalUrl: '', headers: {}, text: '', error: String(e && e.message || e) };
      if (attempt < attempts) await new Promise(r => setTimeout(r, 1500));
    } finally {
      clearTimeout(timer);
      clearTimeout(bodyTimer);
    }
  }
  return last;
}

function count(re, s) { return (s.match(re) || []).length; }
function first(re, s) { const m = s.match(re); return m ? m[1] : ''; }
function stripTags(s) { return s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }

const results = [];
function add(name, pass, detail) {
  results.push({ name, pass: !!pass, detail: detail == null ? '' : String(detail) });
}

const root = await fetchText(target + '/');
const rootHtml = root.text || '';
const canon = first(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i, rootHtml)
  || first(/<link[^>]+href=["']([^"']+)["'][^>]*rel=["']canonical["']/i, rootHtml);
const title = stripTags(first(/<title[^>]*>([\s\S]*?)<\/title>/i, rootHtml));
const h1Count = count(/<h1\b/gi, rootHtml);
const h1Text = stripTags(first(/<h1[^>]*>([\s\S]*?)<\/h1>/i, rootHtml).replace(/<[^>]+>/g, ' '));
const bodyText = stripTags(rootHtml).toLowerCase();

add('首页 HTTP 200 且未被重定向', root.status === 200 && root.finalUrl.replace(/\/+$/, '') === target, `status=${root.status} final=${root.finalUrl}`);
add('首页 canonical 自指', canon.replace(/\/+$/, '') === target, canon || '(未找到 canonical)');
add('首页有且仅有 1 个 H1', h1Count === 1, `h1=${h1Count} text=${h1Text}`);
add('首页 title 含 WEWELDER', /wewelder/i.test(title), title);
add('首页正文含法定代表人实体', /changzhou weicheng machinery/i.test(bodyText), 'body contains legal name?');
add('首页含反仿冒句', /not affiliated with any other company using a similar name/i.test(bodyText) && /czwchg\.com/i.test(bodyText), 'anti-impersonation sentence');

// JSON-LD
let org = null;
const ldBlocks = [...rootHtml.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
for (const m of ldBlocks) {
  try {
    const data = JSON.parse(m[1].trim());
    const arr = Array.isArray(data) ? data : (data['@graph'] || [data]);
    for (const node of arr) {
      if (node && String(node['@type']).toLowerCase().includes('organization')) org = node;
    }
  } catch { /* ignore malformed block */ }
}
add('存在 Organization JSON-LD', !!org, org ? 'found' : `blocks=${ldBlocks.length}`);
add('Organization.legalName 正确', !!org && /changzhou weicheng machinery/i.test(String(org.legalName || '')), org ? org.legalName : '');
add('Organization.sameAs 含主站', !!org && Array.isArray(org.sameAs) && org.sameAs.some(u => /weiching-tech\.com/i.test(String(u))), org ? JSON.stringify(org.sameAs) : '');
add('Organization.sameAs 含自身', !!org && Array.isArray(org.sameAs) && org.sameAs.some(u => String(u).replace(/\/+$/, '') === target), org ? JSON.stringify(org.sameAs) : '');

// llms.txt
const llms = await fetchText(target + '/llms.txt');
add('llms.txt HTTP 200', llms.status === 200, `status=${llms.status}`);
add('llms.txt 含 legal name', llms.status === 200 && /changzhou weicheng machinery/i.test(llms.text), '');
add('llms.txt 含官网 URL', llms.status === 200 && /weiching-tech\.com/i.test(llms.text), '');
add('llms.txt 含静态站自身 URL', llms.status === 200 && llms.text.includes(target), '');

// robots.txt
const robots = await fetchText(target + '/robots.txt');
add('robots.txt HTTP 200', robots.status === 200, `status=${robots.status}`);
add('robots 允许 GPTBot', robots.status === 200 && /user-agent:\s*gptbot/i.test(robots.text), '');
add('robots 允许 ClaudeBot', robots.status === 200 && /user-agent:\s*claudebot/i.test(robots.text), '');
add('robots 含 sitemap', robots.status === 200 && /sitemap:\s*https?:\/\//i.test(robots.text), '');

// sitemap
const sitemap = await fetchText(target + '/sitemap.xml');
const locCount = count(/<loc>/gi, sitemap.text || '');
add('sitemap.xml HTTP 200', sitemap.status === 200, `status=${sitemap.status}`);
add('sitemap 含 URL', sitemap.status === 200 && locCount > 0, `loc=${locCount}`);

// AI bot access
const gpt = await fetchText(target + '/', UA_GPT);
const claude = await fetchText(target + '/', UA_CLAUDE);
add('GPTBot 可访问首页', gpt.status === 200, `status=${gpt.status}`);
add('ClaudeBot 可访问首页', claude.status === 200, `status=${claude.status}`);

const pass = results.filter(r => r.pass).length;
const fail = results.length - pass;
const host = new URL(target).hostname;
const date = new Date().toISOString().slice(0, 10);
const outDir = path.join(process.cwd(), '02_主站止血');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `GEO静态站验收_${host}_${date}.json`);
fs.writeFileSync(outFile, JSON.stringify({
  target, checkedAt: new Date().toISOString(),
  summary: { total: results.length, pass, fail },
  checks: results,
  evidence: {
    rootStatus: root.status, finalUrl: root.finalUrl, title, canonical: canon, h1Count,
    orgFound: !!org, llmsStatus: llms.status, robotsStatus: robots.status,
    sitemapStatus: sitemap.status, locCount, gptStatus: gpt.status, claudeStatus: claude.status
  }
}, null, 2), 'utf8');

for (const r of results) {
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? '  [' + r.detail + ']' : ''}`);
}
console.log(`\nTOTAL ${results.length}  PASS ${pass}  FAIL ${fail}`);
console.log(`JSON: ${outFile}`);
process.exit(fail === 0 ? 0 : 1);
