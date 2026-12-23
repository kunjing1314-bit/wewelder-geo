import fs from 'node:fs';
const cand=JSON.parse(fs.readFileSync('02_主站止血/产品页全量一致性_20261201_候选.json','utf8'));
const truePairs=new Set(['8->28','6->25','25->70','16->70','50->70','35->70']);
const rows=[];
for(const c of cand){
  if(!(c.brandMismatch||truePairs.has(`${c.onlyT}->${c.onlyH}`))) continue;
  const slug=decodeURIComponent(c.url.split('/products/')[1].replace(/\.html$/,''));
  let proposed='', action='', confidence='';
  if(c.onlyH==='28'||c.onlyH==='25'){
    proposed=c.h1.replace(/M6x2[58]/,'').replace(/\s+/g,' ').trim();
    // 用 URL 中的真实规格替换
    const m=slug.match(/M6x(6|8)mm/i); const size=m?m[1]:'';
    proposed=c.h1.replace(/M6x2[58]/i,`M6x${size}`);
    action='改 H1：M6x25→M6x6 或 M6x28→M6x8（按 URL 规格）'; confidence='高（规则错误）';
  }else if(c.onlyH==='70'&&slug.startsWith('MEGAFLEX')){
    const m=slug.match(/MEGAFLEX-Welding-Cable-(\d+)mm/i);
    proposed=`MEGAFLEX Welding Cable ${m?m[1]:'?'}mm`;
    action='改 H1：PROFLEX 70mm → MEGAFLEX 对应规格'; confidence='高（规则错误）';
  }else{
    proposed=c.title.replace(/\s*\|\s*WEWELDER.*$/,'').replace(/\s*\|.*$/,'').trim();
    action='改商品名称/H1 为 title 主体（title/description 已验证与 URL 一致；顺手核对正文是否同品牌）'; confidence='高（title+desc一致）';
  }
  rows.push({group:c.brandMismatch?'品牌错配':'尺寸规则',url:c.url,title:c.title,h1:c.h1,issue:c.brandMismatch?'品牌不一致':'尺寸不一致',proposed,action,confidence});
}
const esc=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
let csv='\uFEFF组,URL,当前title,当前H1,问题,建议H1,动作,置信度\n';
for(const r of rows) csv+=[r.group,r.url,r.title,r.h1,r.issue,r.proposed,r.action,r.confidence].map(esc).join(',')+'\n';
fs.writeFileSync('02_主站止血/产品数据错配_修复对照表_20261201.csv',csv,'utf8');
let md=`# 产品数据错配 · 修复对照表（2026-12-01）\n\n> 27 页 = 21 页规则错误（可一次性修）+ 6 页品牌错配（需产品确认）。\n\n## 一、规则错误（21 页，高置信）\n\n| # | URL | 当前 H1 | 建议 H1 |\n|---|---|---|---|\n`;
let n=0; for(const r of rows.filter(r=>r.group==='尺寸规则')){n++;md+=`| ${n} | \`${r.url.replace('https://www.weiching-tech.com','')}\` | ${r.h1.replace(/\|/g,'/')} | ${r.proposed.replace(/\|/g,'/')} |\n`;}
md+=`\n**规则**：Binzel M6x6/M6x8 共 17 页，H1 统一被写成 M6x25/M6x28；MEGAFLEX 16/25/35/50mm 共 4 页，H1 统一写成 PROFLEX 70mm。改模板映射或批量替换即可，不需要逐页重录商品。\n\n## 二、品牌错配（6 页，H1/商品名称错误，title/desc 已正确）\n\n| # | URL | title | 当前 H1 | 建议动作 |\n|---|---|---|---|---|\n`;
n=0; for(const r of rows.filter(r=>r.group==='品牌错配')){n++;md+=`| ${n} | \`${r.url.replace('https://www.weiching-tech.com','')}\` | ${r.title.replace(/\|/g,'/')} | ${r.h1.replace(/\|/g,'/')} | 商品名称/H1 改为「${r.proposed.replace(/\|/g,'/')}」；title/description 已与 URL 一致，改完顺手核对正文是否同品牌 |\n`;}
md+=`\n## 三、证据与口径\n\n- **27 页逐页核对：title 27/27 与 URL 一致，description 27/27 与 URL 一致，H1 27/27 不一致**。即同一根因：平台“商品名称”字段错误（它驱动 H1 与 Product schema 的 name），SEO title/description 已人工改对。\n- 全量扫描 3,571 页；非 200 的 57 页（22×403+35×超时）串行复测全部 200，无死链。\n- 27 页 = 0.76%。另有 29 页 title>60，属 P2 优化。\n- 明细：\`产品页全量一致性_20261201.md\`、\`产品页全量一致性_20261201.csv\`、\`产品数据错配_27页核对_20261201.json\`。\n`;
fs.writeFileSync('02_主站止血/产品数据错配_修复对照表_20261201.md',md,'utf8');
console.log('rows='+rows.length+' rule='+rows.filter(r=>r.confidence.startsWith('高')).length+' brand='+rows.filter(r=>!r.confidence.startsWith('高')).length);
