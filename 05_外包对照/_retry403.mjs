import fs from 'node:fs';
const rows=fs.readFileSync('02_主站止血/产品页全量一致性_20261201.csv','utf8').split(/\r?\n/).filter(Boolean).slice(1);
const targets=rows.map(l=>{const m=l.match(/^"(\d+)","([^"]*)","([^"]*)",/); if(!m)return null; return (m[3]==='403'||m[3]==='ERR')?{url:m[2],status:m[3]}:null;}).filter(Boolean);
console.error('targets='+targets.length);
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
const out=[];
for(const t of targets){
  await new Promise(r=>setTimeout(r,2500));
  const ctl=new AbortController(); const timer=setTimeout(()=>ctl.abort(),25000);
  try{ const r=await fetch(t.url,{headers:{'user-agent':UA,'accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8','accept-language':'en-US,en;q=0.9','cache-control':'no-cache'},signal:ctl.signal}); const h=await r.text(); out.push({url:t.url,first:t.status,retry:r.status,bytes:h.length,title:(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').trim()}); }
  catch(e){ out.push({url:t.url,first:t.status,retry:'ERR',error:String(e?.name||e)}); }
  finally{clearTimeout(timer);}
}
fs.writeFileSync('02_主站止血/产品页403复测_20261201.json',JSON.stringify({count:out.length,out},null,2),'utf8');
const g={}; for(const o of out)g[o.retry]=(g[o.retry]||0)+1; console.log(JSON.stringify(g)); console.log(out.map(o=>o.retry+' '+o.url).join('\n'));
