import https from 'node:https';

const TARGET = 'https://www.weiching-tech.com/';

function get(url, ua) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'user-agent': ua, accept: 'text/html,*/*' } }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: d }));
    });
    req.on('error', reject);
    req.setTimeout(25000, () => req.destroy(new Error('timeout')));
  });
}

const UAS = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  bingbot: 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
  bingPreview: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36 Edge/116.0.1938.81',
};

for (const [name, ua] of Object.entries(UAS)) {
  try {
    const r = await get(TARGET, ua);
    const b = r.body;
    console.log('==', name, 'status', r.status, 'len', b.length, 'server', r.headers.server, 'x-cache', r.headers['x-cache'] || '-');
    const ms = b.match(/<meta[^>]*msvalidate[^>]*>/gi);
    console.log('  msvalidate:', ms ? JSON.stringify(ms) : 'NONE');
    console.log('  canonical:', (b.match(/<link[^>]*rel=["']canonical["'][^>]*>/i) || ['none'])[0]);
    console.log('  title:', ((b.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || 'none').trim().slice(0, 100));
    const headIdx = b.search(/<head[^>]*>/i);
    const bodyIdx = b.search(/<body[^>]*>/i);
    console.log('  head@', headIdx, 'body@', bodyIdx);
    const i = b.indexOf('msvalidate');
    console.log('  msvalidate index:', i, i > -1 ? 'inHead=' + (i < bodyIdx) : '');
    const bing = b.match(/bing[^"'<> ]*/gi);
    console.log('  bing mentions:', bing ? bing.slice(0, 8).join(' | ') : 'none');
    console.log('  longMeta count:', (b.match(/<meta/gi) || []).length);
  } catch (e) {
    console.log('==', name, 'ERR', e.message);
  }
}
