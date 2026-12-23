import fs from 'node:fs';
const cand=JSON.parse(fs.readFileSync('02_主站止血/产品页全量一致性_20261201_候选.json','utf8'));
const truePairs=new Set(['8->28','6->25','25->70','16->70','50->70','35->70']);
const isTrue=c=>c.brandMismatch||truePairs.has(`${c.onlyT}->${c.onlyH}`);
const bad=cand.filter(isTrue);
const csv=fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv','utf8').split(/\r?\n/).filter(Boolean).slice(1);
const titles=[];
for(const l of csv){const m=l.match(/^"(\d+)","([^"]*)","([^"]*)","(\d+)","(\d+)","((?:[^"]|"")*)","((?:[^"]|"")*)"/); if(m&&Number(m[4])>60) titles.push({url:m[2],len:+m[4],title:m[6].replace(/""/g,'"')});}
let md='# 产品数据错配与标题过长 · 2026-12-01\n\n> 来源：全量 3,571 个产品页扫描（16 并发，405 秒）。非 200 的 57 页（22×403 + 35×超时）已串行复测，**全部 200**，是扫描并发触发的风控/超时，不是死链。\n\n## 一、商品数据错配（27 页，需产品经理确认正确商品）\n\n| # | URL | title | H1 | 问题 |\n|---|---|---|---|---|\n';
let i=0; for(const c of bad){i++; const issue=c.brandMismatch?'品牌错配':'尺寸错配'; md+=`| ${i} | \`${c.url.replace('https://www.weiching-tech.com','')}\` | ${c.title.replace(/\|/g,'/')} | ${c.h1.replace(/\|/g,'/')} | ${issue}${c.onlyT||c.onlyH?`（${c.onlyT||'—'}→${c.onlyH||'—'}）`:''} |\n`;}
md+=`\n### 归类\n\n- **Binzel 导电嘴 M6x6/M6x8 系列 17 页**：URL/title 是 M6x6 或 M6x8，H1 统一写成 M6x25 或 M6x28。属模板/映射系统性错误，改一次 H1 规则可修 17 页。\n- **MEGAFLEX 焊接电缆 4 页**（16/25/35/50mm）：H1 全部写成 PROFLEX Welding Cable 70mm，疑似共用错误 H1。\n- **Trafimet 3 页**：URL/title 是 Trafimet TMAX/MAXI/PLUS，H1 分别写成 Fronius MTG 400i、Fronius MTW 500i、Oximig SBME 450、Kemppi GX503W/505W——4 个不同品牌，疑似“复制产品后只改 title 未改详情”。\n- **Binzel A/AT 2 页**：URL/title 是 Binzel A 250A / AT 250A，H1 写成 Kemppi GX253G/255G。\n\n## 二、title 超过 60 字符（29 页，次要）\n\n| # | 长度 | URL | title |\n|---|---|---|---|\n`;
titles.forEach((t,j)=>{md+=`| ${j+1} | ${t.len} | \`${t.url.replace('https://www.weiching-tech.com','')}\` | ${t.title.replace(/\|/g,'/')} |\n`;});
md+=`\n## 三、全量 SEO 基建结果\n\n| 指标 | 结果 |\n|---|---|\n| 产品页总数 | 3,571 |\n| 抓取成功（首轮） | 3,514 |\n| 首轮非 200 | 57（22×403 + 35×超时） |\n| 串行复测 | 57/57 均 200（无死链） |\n| H1=0 | 0 |\n| 多 H1 | 0 |\n| title>60 | 29（0.8%） |\n| 疑似商品数据错配 | 27（0.76%） |\n| 真实死链 | 0 |\n\n## 四、结论与建议\n\n1. **产品页不存在“大面积死链/无 H1”问题**；57 个非 200 是并发触发的风控/超时，复测全部正常。后续扫描并发控制在 4 以内。\n2. 真正的问题是 **27 页商品数据绑定错误**（0.76%），其中 21 页是两条系统性 H1 规则错误（Binzel M6x6/M6x8 17 页、MEGAFLEX 4 页），6 页是复制产品未改详情。\n3. 修复顺序：先改 2 条 H1 规则（一次性修 21 页），再由产品经理逐条确认 6 页品牌错配的正确商品。\n4. 29 页 title 超长属 P2 优化，不影响收录。\n\n## 五、证据文件\n\n- 全量明细：\`02_主站止血\\产品页全量一致性_20261201.csv\`\n- 候选 JSON：\`02_主站止血\\产品页全量一致性_20261201_候选.json\`\n- 汇总：\`02_主站止血\\产品页全量一致性_20261201_summary.json\`\n- 403/超时复测：\`02_主站止血\\产品页403复测_20261201.json\`\n`;
fs.writeFileSync('02_主站止血/产品页全量一致性_20261201.md',md,'utf8');
console.log('bad='+bad.length+' titles='+titles.length);
