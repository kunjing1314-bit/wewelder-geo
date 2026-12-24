import fs from 'node:fs';

const SITE = 'https://geo.wewelder.com';
const pages = fs.readdirSync('.').filter((f) => f.endsWith('.html') && f !== '404.html');

function cleanUrls(text) {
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
  return s;
}

for (const f of pages) {
  const before = fs.readFileSync(f, 'utf8');
  const after = cleanUrls(before);
  if (before !== after) fs.writeFileSync(f, after, 'utf8');
}

// sitemap + llms
for (const f of ['sitemap.xml', 'llms.txt', 'feed.xml']) {
  if (!fs.existsSync(f)) continue;
  const before = fs.readFileSync(f, 'utf8');
  const after = cleanUrls(before);
  if (before !== after) fs.writeFileSync(f, after, 'utf8');
}

console.log('cleaned pages:', pages.length);
