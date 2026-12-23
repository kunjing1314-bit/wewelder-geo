import fs from 'node:fs';
const html = fs.readFileSync('C:/Users/Administrator/Desktop/SEO&GEO/.dsh/tmp/homepage.html', 'utf8');
const terms = ['GTM-KW85DVD5', 'waiRx8vW8zM5dLPDu9HLNt44kvF4EpCqBjaRppJ2P_Y', 'thirdPartyCodeHead', 'thirdPartyCodeBody', '7283DAE08766D3738554EEAD489993C1', '0E4F436DD61DCE56D3677562FEACBB87'];
for (const t of terms) {
  let idx = -1; const hits = [];
  while ((idx = html.indexOf(t, idx + 1)) !== -1) hits.push(idx);
  console.log(t, '->', hits.length, 'hits at', hits.slice(0, 8));
}
// find metaContents context
const i = html.indexOf('"metaContents"');
console.log('\nmetaContents at', i);
console.log(JSON.stringify(html.slice(i - 600, i + 600)));
