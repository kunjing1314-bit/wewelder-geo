const urls = [
  'https://www.weiching-tech.com/',
  'https://www.weiching-tech.com/about-us.html',
  'https://www.weiching-tech.com/category/Contact-Tip.html',
  'https://www.weiching-tech.com/category/Liner.html',
  'https://www.weiching-tech.com/category/MIG-Torch.html',
  'https://www.weiching-tech.com/category/Nozzle.html',
  'https://www.weiching-tech.com/category/Plasma.html',
  'https://www.weiching-tech.com/category/TIG-Torch.html',
  'https://www.weiching-tech.com/support.html'
];

for (const u of urls) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 25000);
  try {
    const r = await fetch(u, { method: 'GET', redirect: 'follow', signal: ac.signal, headers: { 'user-agent': 'Mozilla/5.0 WEWELDER-linkcheck' } });
    const body = await r.text();
    const h1 = (body.match(/<h1[\s>]/gi) || []).length;
    const title = (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
    console.log(`${r.status} final=${r.url} bytes=${body.length} h1=${h1} title="${title.trim().slice(0, 80)}" <= ${u}`);
  } catch (e) {
    console.log(`ERR ${e.name}: ${e.message} <= ${u}`);
  } finally {
    clearTimeout(t);
  }
}
