import https from 'node:https';
import http from 'node:http';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function fetchUrl(url, ua = UA, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('http:') ? http : https;
    const req = lib.get(url, { headers: { 'user-agent': ua, accept: 'text/html,*/*' } }, (res) => {
      let d = '';
      res.setEncoding('utf8');
      res.on('data', (c) => (d += c));
      res.on('end', async () => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && maxRedirects > 0) {
          const next = new URL(res.headers.location, url).href;
          try { resolve(await fetchUrl(next, ua, maxRedirects - 1)); } catch (e) { reject(e); }
        } else {
          resolve({ url, status: res.statusCode, headers: res.headers, body: d });
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(25000, () => req.destroy(new Error('timeout')));
  });
}

const urls = [
  'https://www.weiching-tech.com/',
  'https://weiching-tech.com/',
  'http://www.weiching-tech.com/',
  'http://weiching-tech.com/',
  'https://www.weiching-tech.com/?msclkid=test',
];

for (const u of urls) {
  try {
    const r = await fetchUrl(u);
    const b = r.body;
    console.log('==', u, '->', r.url, 'status', r.status, 'len', b.length);
    const all = [...b.matchAll(/<meta[^>]*msvalidate\.01[^>]*>/gi)].map((m) => m[0]);
    console.log('  tags:', all.length, JSON.stringify(all));
    console.log('  x-cache:', r.headers['x-cache'] || '-', '| location:', r.headers.location || '-');
  } catch (e) {
    console.log('==', u, 'ERR', e.message);
  }
}

// detailed head dump of homepage
const r = await fetchUrl('https://www.weiching-tech.com/');
const b = r.body;
console.log('\n===== HEAD REGION =====');
const headEnd = b.indexOf('</head>');
console.log(b.slice(0, Math.min(headEnd + 7, 4000)));
