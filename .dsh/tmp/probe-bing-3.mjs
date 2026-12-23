import https from 'node:https';

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36' } }, (res) => {
      let d = '';
      res.setEncoding('utf8');
      res.on('data', (c) => (d += c));
      res.on('end', () => resolve(d));
    });
    req.on('error', reject);
  });
}

const html = await get('https://www.weiching-tech.com/');
const headEnd = html.indexOf('</head>');
const bodyStart = html.search(/<body[^>]*>/i);
console.log('headEnd', headEnd, 'bodyStart', bodyStart, 'len', html.length);

for (const m of html.matchAll(/<meta[^>]*msvalidate[^>]*>/gi)) {
  const idx = m.index;
  console.log('\n--- tag at', idx, '| inHead:', idx < bodyStart, '| beforeHeadEnd:', idx < headEnd);
  console.log('TAG:', m[0]);
  console.log('CONTEXT-120:', JSON.stringify(html.slice(Math.max(0, idx - 120), idx)));
  console.log('AFTER-120:', JSON.stringify(html.slice(idx + m[0].length, idx + m[0].length + 120)));
}

// Also check if 'msvalidate' appears inside script/comments only
console.log('\ncount occurrences msvalidate:', (html.match(/msvalidate/g) || []).length);
console.log('count of head tags:', (html.match(/<head[^>]*>/gi) || []).length, (html.match(/<\/head>/gi) || []).length);
console.log('count of body tags:', (html.match(/<body[^>]*>/gi) || []).length);
