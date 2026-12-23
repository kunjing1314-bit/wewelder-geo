const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
const r = await fetch('https://html.duckduckgo.com/html/?q=site%3Aweiching-tech.com&kl=us-en', { headers: { 'user-agent': UA } });
const t = await r.text();
console.log('ddg status', r.status, 'bytes', t.length);
const titles = [...t.matchAll(/result__a[^>]*>([\s\S]{0,160}?)<\/a>/g)].slice(0, 8).map(m => m[1].replace(/<[^>]+>/g, '').trim());
console.log('titles:', JSON.stringify(titles, null, 0));
console.log('noResults:', /No results|没有找到/.test(t));
