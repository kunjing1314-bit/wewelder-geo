const u = 'https://www.weiching-tech.com/products/TIG-Welding-Torch-Control-Cable-Plug-8pin.html?skuId=699592720720674861';
const h = await (await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } })).text();
const c = h.match(/<link[^>]+rel=["']canonical["'][^>]*>/i);
const t = h.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
console.log('canonical:', c && c[0]);
console.log('title:', t && t[1].trim());
