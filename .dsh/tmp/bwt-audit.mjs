const targets = [
  ['HTTP499-1', 'https://www.weiching-tech.com/products/M350-08-12mm-All-Purpose-Torch-Liner-4m.html'],
  ['HTTP499-2', 'https://www.weiching-tech.com/category/CascadeItem5015c170bdb8.html'],
  ['HTTP499-3', 'https://www.weiching-tech.com/products/T3W-Water-Cooled-TIG-Torch-4m.html'],
  ['METADESC-1', 'https://www.weiching-tech.com/category/all.html'],
  ['METADESC-2', 'https://www.weiching-tech.com/news/885888718345424915.html'],
  ['TITLE-LONG-1', 'https://www.weiching-tech.com/products/TIG-Welding-Torch-Control-Cable-Plug-8pin.html?skuId=699592720720674861'],
  ['TITLE-LONG-2', 'https://www.weiching-tech.com/products/TIG-Welding-Torch-Control-Cable-Plug-8pin.html'],
  ['TITLE-LONG-3', 'https://www.weiching-tech.com/news/Welding-Test-Equipment-Reliable-Solutions-from-Changzhou-Weicheng-Machinery.html'],
  ['TITLE-LONG-4', 'https://www.weiching-tech.com/news/what-is-a-mig-welder-a-complete-guide-from-changzhou-weicheng-machinery.html'],
  ['HOME', 'https://www.weiching-tech.com/'],
];

function decode(s) {
  return s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}

for (const [label, url] of targets) {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36' } });
    const html = await res.text();
    const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleM ? decode(titleM[1]) : '';
    const descM = html.match(/<meta[^>]+name=["']description["'][^>]*>/i);
    let desc = '';
    if (descM) { const c = descM[0].match(/content=["']([\s\S]*?)["']/i); desc = c ? decode(c[1]) : '(empty)'; }
    const h1s = [...html.matchAll(/<h1[\s>]/gi)].length;
    const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]);
    const noAlt = imgs.filter(t => !/\balt\s*=/i.test(t)).length;
    console.log(JSON.stringify({ label, status: res.status, finalUrl: res.url, ms: Date.now() - t0, bytes: Buffer.byteLength(html), title, titleLen: title.length, hasDesc: !!descM, descLen: desc.length, desc: desc.slice(0, 160), h1s, imgs: imgs.length, imgNoAlt: noAlt }));
  } catch (e) {
    console.log(JSON.stringify({ label, url, error: String(e && e.message || e) }));
  }
}

for (const u of ['https://www.weiching-tech.com/robots.txt', 'https://www.weiching-tech.com/sitemap.xml', 'https://www.weiching-tech.com/llms.txt', 'https://www.weiching-tech.com/BingSiteAuth.xml', 'https://weiching-tech.com/']) {
  try {
    const r = await fetch(u, { redirect: 'manual' });
    const txt = r.status === 200 ? (await r.text()).slice(0, 400) : '';
    console.log(JSON.stringify({ probe: u, status: r.status, location: r.headers.get('location'), bytes: r.headers.get('content-length'), head: txt.replace(/\s+/g, ' ').slice(0, 200) }));
  } catch (e) {
    console.log(JSON.stringify({ probe: u, error: String(e && e.message || e) }));
  }
}
