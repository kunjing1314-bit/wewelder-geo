// Public read-only mirrors of records already visible on this site's generated HTML.
// This module reads only the public site output directory, never ../kb source files.
import {readFileSync,writeFileSync,readdirSync} from "node:fs";
import {createHash} from "node:crypto";
const origin="https://geo.wewelder.com";
const main="https://weiching-tech.com";
const readJSON=p=>JSON.parse(readFileSync(p,"utf8"));
const hash=value=>createHash("sha256").update(value).digest("hex");
const decode=s=>s.replace(/&#(x[0-9a-f]+|\d+);/gi,(_,x)=>String.fromCodePoint(x[0].toLowerCase()==="x"?parseInt(x.slice(1),16):Number(x))).replace(/&(amp|lt|gt|quot|apos|nbsp|middot|ndash|mdash|rarr|nearr|reg|times|hellip);/g,(_,n)=>({amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",middot:"·",ndash:"–",mdash:"—",rarr:"→",nearr:"↗",reg:"®",times:"×",hellip:"…"}[n]));
const text=s=>decode(s.replace(/<(?:br\b[^>]*|\/p|\/h[1-6]|\/li|\/tr|\/section|\/div|\/details|\/summary|\/ul|\/ol)>/gi,"\n").replace(/<\/t[hd]>/gi," | ").replace(/<[^>]*>/g,"")).replace(/[ \t]+/g," ").replace(/\n\s*\n+/g,"\n\n").trim();
const cleanPath=x=>x.replace(/\.html$/,"");
const urlFor=file=>origin+"/"+cleanPath(file);
function visible(file){
 const raw=readFileSync(file,"utf8"),content=raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
 if(!content||/<script\b/i.test(content[1])||/<\!--[\s\S]*?-->/i.test(content[1]))throw new Error("unverified public main content: "+file);
 const html=content[1].trim(),canonical=raw.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
 if(canonical!==urlFor(file))throw Error("canonical mismatch: "+file);
 const links=[...new Set([...html.matchAll(/href="(https:\/\/[^"]+)"/g)].map(m=>decode(m[1])))];
 const article=[...raw.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1])).find(o=>o["@type"]==="Article");
 return {canonical_url:canonical,content_html:html,content_text:text(html),content_sha256:hash(html),public_external_links:links,...(article?{published_date:article.datePublished||null,updated_date:article.dateModified||null}:{})};
}
function write(p,x){writeFileSync(p,JSON.stringify(x,null,2)+"\n","utf8")}
export function buildPublicResources(){
 const generated=new Date().toISOString().slice(0,10);
 const products=readJSON("data/product-pages.json").products;
 const records=products.map(p=>{
  const v=visible("product-"+p.slug+".html");
  return {reference:p.mpn,name:p.name,canonical_url:v.canonical_url,category:p.cardLabel,summary:p.summary,technical_specifications:p.specs,
   published_source:{url:p.sourceUrl,checked_date:p.checkedDate,scope:"Current official WEWELDER product or accessory record"},
   selection_guidance:p.selectionPoints,compatibility_limit:p.compatibilityNote,conflict_note:p.disambiguation||null,
   faq:p.faqs,technical_resources:p.knowledgeLinks.map(l=>({label:l.label,url:urlFor(l.href)})),
   commercial_note:"Main-site MOQ or lead-time values, where explicitly listed in the specification table, are published references only; actual availability, price, fit and delivery are confirmed by quotation.",
   source_page_content_sha256:v.content_sha256};
 });
 write("data/product-details.json",{schema_version:"1.0.0",generated,site:origin,source_policy:"Same product facts and limitations as the human-visible GEO pages; no extra model mapping, stock or compatibility claim.",record_count:records.length,records});
 const k=readJSON("data/knowledge.json"),custom=readJSON("data/content.json"),faq=readJSON("data/faq.json");
 const articles=k.entries.map(e=>{
   const file="knowledge-"+e.id+".html",v=visible(file);
   return {id:e.id,type:e.type,title:e.title,summary:e.description,taxonomy:e.keywords,source_provenance:{type:"published GEO knowledge page",public_page:v.canonical_url},...v};
 });
 const byGuide=new Map(custom.guides.map(g=>["guide-"+g.slug+".html",g]));
 const guides=readdirSync(".").filter(f=>/^guide-[a-z0-9-]+\.html$/.test(f)).sort().map(file=>{
   const v=visible(file),g=byGuide.get(file),raw=readFileSync(file,"utf8");
   const title=decode(raw.match(/<title>([^<]+)<\/title>/)?.[1]||file);
   const summary=decode(raw.match(/<meta name="description" content="([^"]*)">/)?.[1]||"");
   return {id:cleanPath(file),type:"technical-guide",title,summary,source_provenance:{type:"published GEO guide",public_page:v.canonical_url,...(g?.source?{published_source_note:g.source}:{})},...v};
 });
 const glossary=visible("glossary.html"),faqPage=visible("faq.html");
 write("data/technical-knowledge.json",{schema_version:"1.0.0",generated,site:origin,source_policy:"Exact visible page content. Existing source references are reproduced, not an additional independent verification or commercial commitment.",counts:{articles:articles.length,guides:guides.length,faq:faq.mainEntity.length,glossary_terms:k.glossary.terms.length},articles,guides,
  faq:{canonical_url:faqPage.canonical_url,records:faq.mainEntity.map(x=>({question:x.name,answer:x.acceptedAnswer.text})),content_sha256:faqPage.content_sha256},glossary:{canonical_url:glossary.canonical_url,terms:k.glossary.terms,content_sha256:glossary.content_sha256}});
 const entries=[
  ["product-details.json","application/json","Four source-aligned detailed product records"],
  ["technical-knowledge.json","application/json","Full public article and guide content, FAQ and glossary"],
  ["product-pages.json","application/json","Existing maintained product-page data"],
  ["reference-index.json","application/json","Reference-only OEM and GIN index; not confirmed inventory"],
  ["wch-cross-reference.json","application/json","Existing WCH mapping data"],
  ["wch-cross-reference.csv","text/csv","Existing WCH mapping CSV"],
  ["company.json","application/json","Public company identity"],
  ["content.json","application/json","Existing published guide and FAQ source"],
  ["knowledge.json","application/json","Public knowledge index and glossary"],
  ["faq.json","application/json","Public FAQ structured data"]
 ].map(([name,content_type,description])=>({path:"/data/"+name,url:origin+"/data/"+name,content_type,description}));
 entries.push({path:"/feed.xml",url:origin+"/feed.xml",content_type:"application/rss+xml",description:"Published public updates"},
  {path:"/llms.txt",url:origin+"/llms.txt",content_type:"text/plain",description:"Public site summary"});
 for(const e of entries){const data=readFileSync(e.path.slice(1));e.bytes=data.length;e.sha256=hash(data)}
 write("data/resource-manifest.json",{schema_version:"1.0.0",generated,canonical_url:origin+"/data/resource-manifest.json",site:origin,
  source_policy:"Public machine-readable representations of the same human-visible site. No hidden bot-only claims, private records, inventory or ranking promises.",
  resources:entries,canonical_pages:{products:records.map(x=>x.canonical_url),articles:articles.map(x=>x.canonical_url),guides:guides.map(x=>x.canonical_url),faq:faqPage.canonical_url,glossary:glossary.canonical_url,company:origin+"/company",reference_index:origin+"/products",knowledge_index:origin+"/knowledge"},
  primary_portal:{home:main+"/",product_catalogue:main+"/shop/",downloads:main+"/downloads/",quote:main+"/contact/#quote"}});
}
export function checkPublicResources(){
 const product=readJSON("data/product-details.json"),source=readJSON("data/product-pages.json"),technical=readJSON("data/technical-knowledge.json"),manifest=readJSON("data/resource-manifest.json");
 if(product.record_count!==source.products.length||product.records.length!==4)throw Error("public product count");
 for(let i=0;i<product.records.length;i++){
  const r=product.records[i],p=source.products[i],v=visible("product-"+p.slug+".html");
  if(r.canonical_url!==v.canonical_url||r.source_page_content_sha256!==v.content_sha256||JSON.stringify(r.technical_specifications)!==JSON.stringify(p.specs)||r.published_source.url!==p.sourceUrl||r.conflict_note!==(p.disambiguation||null))throw Error("product parity: "+p.slug);
 }
 const k=readJSON("data/knowledge.json"),faq=readJSON("data/faq.json");
 if(technical.articles.length!==k.entries.length||technical.guides.length!==readdirSync(".").filter(f=>/^guide-[a-z0-9-]+\.html$/.test(f)).length)throw Error("knowledge coverage");
 for(const r of [...technical.articles,...technical.guides]){
  const file=new URL(r.canonical_url).pathname.slice(1)+".html",v=visible(file);
  if(r.content_sha256!==v.content_sha256||r.content_html!==v.content_html||r.content_text!==v.content_text)throw Error("visible content parity: "+file);
 }
 if(JSON.stringify(technical.faq.records)!==JSON.stringify(faq.mainEntity.map(x=>({question:x.name,answer:x.acceptedAnswer.text})))||JSON.stringify(technical.glossary.terms)!==JSON.stringify(k.glossary.terms))throw Error("FAQ/glossary parity");
 for(const r of manifest.resources){
  const data=readFileSync(r.path.slice(1));if(data.length!==r.bytes||hash(data)!==r.sha256)throw Error("resource manifest hash: "+r.path);
 }
 console.log("Public resources OK:",product.record_count,"products,",technical.counts.articles,"articles,",technical.counts.guides,"guides,",technical.counts.faq,"FAQ,",technical.counts.glossary_terms,"glossary terms,",manifest.resources.length,"resource links");
}
