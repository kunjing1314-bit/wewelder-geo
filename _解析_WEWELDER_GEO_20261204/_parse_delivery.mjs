import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve(process.cwd(), '..');
const demo = path.join(root, '_解析_DEMO');
const dep = path.join(root, '_解析_部署版');
const live = path.join(root, 'geo-wewelder_20261204', 'geo-wewelder', 'site');

const read = p => fs.readFileSync(p, 'utf8');
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex').slice(0, 12);

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const content = JSON.parse(read(path.join(demo, 'data', 'content.json')));
const faqData = JSON.parse(read(path.join(demo, 'data', 'faq.json')));
const faqList = Array.isArray(faqData) ? faqData : (faqData.faqs || []);
const guides = (content.guides || []).map(g => ({
  slug: g.slug,
  title: g.title,
  titleLen: g.title.length,
  descLen: (g.description || '').length,
  h1: g.h1,
  words: (g.body || '').split(/\s+/).filter(Boolean).length,
  faq: (g.faqs || []).length,
  related: g.related,
  date: g.date
}));

const newPages = ['guide-mig-torch-consumables.html','guide-mig-torch-selection.html','guide-welding-consumable-compatibility.html'];
const pageInfo = newPages.map(f => {
  const html = read(path.join(demo, f));
  return {
    file: f,
    title: (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]?.trim(),
    h1: [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => m[1].replace(/<[^>]+>/g, '').trim()),
    canonical: (html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i) || [])[1],
    noindex: /noindex/i.test(html),
    jsonld: (html.match(/application\/ld\+json/gi) || []).length
  };
});

const depFiles = walk(dep).filter(p => !p.includes('.wrangler')).map(p => path.relative(dep, p));
const liveFiles = walk(live).filter(p => !p.includes('.wrangler')).map(p => path.relative(live, p));
const onlyDep = depFiles.filter(f => !liveFiles.includes(f));
const onlyLive = liveFiles.filter(f => !depFiles.includes(f));
const common = depFiles.filter(f => liveFiles.includes(f));
const diffs = common.filter(f => {
  const a = path.join(dep, f), b = path.join(live, f);
  return fs.statSync(a).size !== fs.statSync(b).size || sha(a) !== sha(b);
});

const demoText = ['index.html','about.html','brand.html','products.html','quality.html','faq.html']
  .map(f => read(path.join(demo, f))).join('\n') + guides.map(g => g.title + ' ' + g.h1).join('\n');
const forbidden = {
  ISO: /\bISO\s?\d{4,5}\b/i.test(demoText),
  CE: /\bCE\b/.test(demoText),
  TUV: /\bTÜV\b|\bTUV\b/i.test(demoText),
  price: /(?:USD|EUR|RMB|CNY|\$|€|¥)\s?\d/.test(demoText),
  customer: /\b(?:customer|client)\s+(?:name|logo)\b/i.test(demoText),
  founded: /\b(?:founded|established)\s+in\s+\d{4}/i.test(demoText),
  employees: /\b\d+\s+(?:employees|workers|staff)\b/i.test(demoText)
};

console.log(JSON.stringify({
  guides,
  guideCount: guides.length,
  faqCount: faqList.length,
  faqQuestions: faqList.map(x => x.question),
  pageInfo,
  deploymentVsLive: { onlyDep, onlyLive, diffs, depCount: depFiles.length, liveCount: liveFiles.length },
  demoNoindex: pageInfo.every(p => p.noindex),
  demoCanonical: pageInfo.map(p => p.canonical),
  demoTitleLen: pageInfo.map(p => p.title?.length),
  forbidden
}, null, 2));
