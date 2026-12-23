import fs from 'node:fs';
const sm=fs.readFileSync('02_主站止血/GSC/sitemap_20261201.xml','utf8');
const locs=[...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(u=>/Plugs|Switches|TIG-Welding-Torch/i.test(u));
console.log(locs.join('\n'));
