// Publish a root-level verification file (BingSiteAuth.xml or google*.html) to geo.wewelder.com.
// Usage:
//   $env:CLOUDFLARE_API_TOKEN = "..."   # Pages Write token
//   node 05_外包对照\_publish_verify_file.mjs C:\path\to\BingSiteAuth.xml
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const token = process.env.CLOUDFLARE_API_TOKEN || process.env.CF_API_TOKEN;
if (!token) throw new Error('Set CLOUDFLARE_API_TOKEN first.');
const src = process.argv[2];
if (!src || !fs.existsSync(src)) throw new Error('Usage: node _publish_verify_file.mjs <source-file> [dest-name]');
const destName = process.argv[3] || path.basename(src);
const stage = 'C:\\Users\\Administrator\\Desktop\\SEO&GEO\\geo-wewelder_20261204\\geo-wewelder\\site_publish17';
const dest = path.join(stage, destName);
fs.copyFileSync(src, dest);
console.log(`copied -> ${dest}`);

const r = spawnSync('npx', ['wrangler', 'pages', 'deploy', '.', '--project-name=wewelder-geo', '--branch=main', '--commit-dirty=true'], {
  cwd: stage,
  env: { ...process.env, CLOUDFLARE_API_TOKEN: token, CI: '1' },
  encoding: 'utf8',
  timeout: 240000,
});
console.log((r.stdout || '').slice(-2000));
console.error((r.stderr || '').slice(-2000));
if (r.status !== 0) process.exit(r.status || 1);

// Verify the file is served from the canonical host.
const url = `https://geo.wewelder.com/${destName}`;
const res = await fetch(url, { redirect: 'follow' });
const text = await res.text();
console.log(JSON.stringify({ url, status: res.status, contentType: res.headers.get('content-type'), head: text.slice(0, 300) }, null, 2));
