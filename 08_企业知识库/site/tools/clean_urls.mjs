import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://geo.wewelder.com';

export function cleanUrls(text) {
  let s = text;
  s = s.replaceAll(`${SITE}/index.html`, `${SITE}/`);
  s = s.replace(new RegExp(`${SITE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/([A-Za-z0-9._-]+)\\.html`, 'g'), `${SITE}/$1`);
  s = s.replaceAll('href="index.html"', 'href="/"');
  s = s.replaceAll("href='index.html'", "href='/'");
  s = s.replace(/href=(["'])([^"']+)\1/g, (attribute, quote, href) => {
    // Only local references are clean URLs. Official WEWELDER product and
    // third-party evidence URLs may legitimately require their .html suffix.
    if (/^(?:[a-z]+:|\/\/)/i.test(href)) return attribute;
    return `href=${quote}${href.replace(/\.html(?=$|[?#])/, "")}${quote}`;
  });
  s = s.replace(/action=(["'])([^"']+)\1/g, (attribute, quote, action) => {
    if (/^(?:[a-z]+:|\/\/)/i.test(action)) return attribute;
    return `action=${quote}${action.replace(/\.html(?=$|[?#])/, "")}${quote}`;
  });
  return s;
}

export function runCleanUrls(dir = '.') {
  const pages = fs.readdirSync(dir).filter((f) => f.endsWith('.html') && f !== '404.html');
  for (const f of pages) {
    const filePath = path.join(dir, f);
    const before = fs.readFileSync(filePath, 'utf8');
    const after = cleanUrls(before);
    if (before !== after) fs.writeFileSync(filePath, after, 'utf8');
  }

  // sitemap + llms + feed
  for (const f of ['sitemap.xml', 'llms.txt', 'feed.xml']) {
    const filePath = path.join(dir, f);
    if (!fs.existsSync(filePath)) continue;
    const before = fs.readFileSync(filePath, 'utf8');
    const after = cleanUrls(before);
    if (before !== after) fs.writeFileSync(filePath, after, 'utf8');
  }
  return pages.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const count = runCleanUrls('.');
  console.log('cleaned pages:', count);
}
