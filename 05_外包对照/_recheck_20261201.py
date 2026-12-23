# -*- coding: utf-8 -*-
"""2026-12-01 独立复核：只读取证，不沿用旧脚本结论。"""
import urllib.request, urllib.error, urllib.parse
import re, json, gzip, sys, html as ihtml, collections, concurrent.futures, time
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
OUT = Path(r'C:\Users\Administrator\Desktop\SEO&GEO\05_外包对照')
BASE = 'https://www.weiching-tech.com'
UA = {'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
      'Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language':'en-US,en;q=0.9','Accept-Encoding':'gzip, deflate'}

def iri_to_uri(url):
    p=urllib.parse.urlsplit(url)
    return urllib.parse.urlunsplit((p.scheme,p.netloc,urllib.parse.quote(urllib.parse.unquote(p.path),safe='/%:@'),urllib.parse.quote(urllib.parse.unquote(p.query),safe='=&?/:@,+'),''))

def fetch(url, timeout=30):
    u=iri_to_uri(url); started=time.time()
    try:
        req=urllib.request.Request(u,headers=UA)
        with urllib.request.urlopen(req,timeout=timeout) as r:
            raw=r.read(); enc=r.headers.get('Content-Encoding','')
            if 'gzip' in enc: raw=gzip.decompress(raw)
            return {'url':url,'request_url':u,'status':r.status,'final_url':r.url,'bytes':len(raw),
                    'content_type':r.headers.get('Content-Type',''),'x_robots':r.headers.get('X-Robots-Tag',''),
                    'text':raw.decode('utf-8','ignore'),'seconds':round(time.time()-started,2)}
    except urllib.error.HTTPError as e:
        raw=e.read()
        return {'url':url,'request_url':u,'status':e.code,'final_url':e.url,'bytes':len(raw),
                'content_type':e.headers.get('Content-Type',''),'x_robots':e.headers.get('X-Robots-Tag',''),
                'text':raw.decode('utf-8','ignore'),'seconds':round(time.time()-started,2)}
    except Exception as e:
        return {'url':url,'request_url':u,'status':0,'error':repr(e),'bytes':0,'text':'','seconds':round(time.time()-started,2)}

def clean(s): return re.sub(r'\s+',' ',ihtml.unescape(re.sub(r'<[^>]+>',' ',s or ''))).strip()
def attr(tag,name):
    m=re.search(r'\b'+re.escape(name)+r'\s*=\s*["\']([^"\']*)',tag,re.I)
    return ihtml.unescape(m.group(1)).strip() if m else ''
def meta(text,name):
    for t in re.findall(r'<meta\b[^>]*>',text,re.I):
        if attr(t,'name').lower()==name.lower() or attr(t,'property').lower()==name.lower(): return attr(t,'content')
    return ''
def schema_nodes(text):
    out=[]; errors=[]
    for b in re.findall(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',text,re.S|re.I):
        try:
            obj=json.loads(b.strip())
            stack=[obj]
            while stack:
                n=stack.pop()
                if isinstance(n,dict):
                    if '@type' in n: out.append(n)
                    stack.extend(n.values())
                elif isinstance(n,list): stack.extend(n)
        except Exception as e: errors.append(str(e))
    return out,errors

def analyze(r):
    t=r.get('text',''); c=t.lower()
    if 'text/html' not in r.get('content_type','') and not re.search(r'<html[\s>]',t,re.I):
        return {k:r.get(k) for k in ['url','status','final_url','bytes','content_type','x_robots','error','seconds'] if k in r}
    title=clean((re.search(r'<title[^>]*>(.*?)</title>',t,re.S|re.I) or [None,''])[1]) if re.search(r'<title[^>]*>(.*?)</title>',t,re.S|re.I) else ''
    h1=[clean(x) for x in re.findall(r'<h1[^>]*>(.*?)</h1>',t,re.S|re.I)]
    canon=''; links=re.findall(r'<link\b[^>]*>',t,re.I)
    for tag in links:
        if attr(tag,'rel').lower()=='canonical': canon=attr(tag,'href')
    hreflang=[(attr(x,'hreflang'),attr(x,'href')) for x in links if attr(x,'hreflang')]
    htmltag=(re.search(r'<html\b[^>]*>',t,re.I) or [''])[0]
    nodes,schema_errors=schema_nodes(t)
    org=next((n for n in nodes if n.get('@type')=='Organization'),None)
    forms=[]
    for f in re.findall(r'<form\b[^>]*>',t,re.I): forms.append({'action':attr(f,'action'),'method':attr(f,'method')})
    hrefs=[attr(x,'href') for x in re.findall(r'<a\b[^>]*>',t,re.I)]
    return {'url':r['url'],'status':r.get('status'),'final_url':r.get('final_url'),'bytes':r.get('bytes'),
            'title':title,'title_len':len(title),'description':meta(t,'description'),'description_len':len(meta(t,'description')),
            'meta_robots':meta(t,'robots'),'x_robots':r.get('x_robots',''),'canonical':canon,'lang':attr(htmltag,'lang'),
            'hreflang':hreflang,'h1_count':len(h1),'h1':h1,'schema_types':[n.get('@type') for n in nodes],
            'schema_errors':schema_errors,'organization':org,
            'forms':forms,'contact_links':sorted(set(x for x in hrefs if any(k in x.lower() for k in ['contact','support','mailto:','wa.me','whatsapp']))),
            'has_ga4':bool(re.search(r'G-[A-Z0-9]{6,}|googletagmanager\.com/gtag/js',t)),
            'has_gtm':bool(re.search(r'GTM-[A-Z0-9]+|googletagmanager\.com/gtm\.js',t)),
            'seconds':r.get('seconds'),'error':r.get('error')}

# Endpoints and redirect behavior
endpoint_urls=[BASE+'/robots.txt',BASE+'/sitemap.xml',BASE+'/sitemap_e0d379b35abc47aa9f7f9b938eb932ec.xml',BASE+'/llms.txt',
               'http://weiching-tech.com/','https://weiching-tech.com/','http://www.weiching-tech.com/',
               'http://wewelder.com/','https://wewelder.com/','https://www.wewelder.com/']
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex: endpoints=list(ex.map(fetch,endpoint_urls))
endpoint_map={r['url']:r for r in endpoints}
robots=endpoint_map[BASE+'/robots.txt']['text']
sm=endpoint_map[BASE+'/sitemap.xml']['text']; oldsm=endpoint_map[BASE+'/sitemap_e0d379b35abc47aa9f7f9b938eb932ec.xml']['text']
locs=[ihtml.unescape(x.strip()) for x in re.findall(r'<loc>(.*?)</loc>',sm,re.S|re.I)]
oldlocs=[ihtml.unescape(x.strip()) for x in re.findall(r'<loc>(.*?)</loc>',oldsm,re.S|re.I)]
products=[u for u in locs if '/products/' in u]; cats=[u for u in locs if '/category/' in u]
sitepages=[u for u in locs if '/site-page/' in u]
# Crawl every category, deterministic 40-product sample, and conversion/utility pages.
prod_sample=[]
if products:
    idx=sorted(set(round(i*(len(products)-1)/39) for i in range(40)))
    prod_sample=[products[i] for i in idx]
extra=[BASE+p for p in ['/','/about-us.html','/support.html','/news.html','/thank-you.html','/contact-us.html','/error.html']]
crawl_urls=list(dict.fromkeys(extra+cats+prod_sample+sitepages[:5]))
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
    raw_pages=list(ex.map(fetch,crawl_urls))
pages=[analyze(r) for r in raw_pages]
# Analyze text files separately
llms=endpoint_map[BASE+'/llms.txt']['text']
text_signals={'robots':robots,'llms_bytes':len(llms.encode('utf-8')),'llms_lines':len(llms.splitlines()),
              'llms_brand_domain_lines':[x for x in llms.splitlines() if 'brand domain' in x.lower()],
              'llms_entity_lines':[x.strip() for x in llms.splitlines() if any(k in x.lower() for k in ['wewelder','not affiliated','changzhou weicheng'])][:20],
              'llms_email_lines':sorted(set(re.findall(r'[\w.+-]+@[\w.-]+',llms)))}
# Sitemap quality and old/full overlap
nonascii=[u for u in locs if any(ord(ch)>127 for ch in u)]
dup_urls=[u for u,c in collections.Counter(locs).items() if c>1]
def basecat(u): return re.sub(r'-\d+(?=\.html$)','',u.rsplit('/',1)[-1])
groups=collections.defaultdict(list)
for u in cats: groups[basecat(u)].append(u)
dup_cats={k:v for k,v in groups.items() if len(v)>1}
# Non-ASCII URL: actually fetch quoted versions to distinguish crawler bug from HTTP failure.
nonascii_tests=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    for r in ex.map(fetch,nonascii[:20]): nonascii_tests.append({k:r.get(k) for k in ['url','request_url','status','final_url','bytes','error']})

summary={'timestamp':'2026-12-01 Asia/Shanghai','sitemap':{'urls':len(locs),'products':len(products),'categories':len(cats),'site_pages':len(sitepages),
         'unique':len(set(locs)),'duplicates':len(dup_urls),'non_ascii':len(nonascii),'old_sitemap_urls':len(oldlocs),
         'old_subset_of_full':len(set(oldlocs)-set(locs))==0,'old_only_count':len(set(oldlocs)-set(locs)),
         'robots_sitemap_lines':[x for x in robots.splitlines() if x.lower().startswith('sitemap:')],
         'robots_disallow_lines':[x for x in robots.splitlines() if x.lower().startswith('disallow:')]},
         'duplicate_category_groups':len(dup_cats),'duplicate_category_extra_urls':sum(len(v)-1 for v in dup_cats.values()),
         'pages_crawled':len(pages),'text_signals':text_signals}
result={'summary':summary,'endpoints':[{k:v for k,v in r.items() if k!='text'} for r in endpoints],
        'pages':pages,'duplicate_categories':dup_cats,'nonascii_sitemap_urls':nonascii,'nonascii_tests':nonascii_tests,
        'duplicate_sitemap_urls':dup_urls}
(OUT/'_recheck_20261201_raw.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(summary,ensure_ascii=False,indent=2))
print('\nENDPOINTS')
for r in result['endpoints']: print(r.get('status'),r.get('url'),'->',r.get('final_url'),r.get('bytes'),r.get('error',''))
print('\nKEY PAGES')
for p in pages:
    if p['url'] in extra or '/category/' in p['url']:
        print(p.get('status'),p['url'].replace(BASE,''),'H1='+str(p.get('h1_count')),'title='+str(p.get('title_len')),
              'desc='+str(p.get('description_len')),'canon='+str(bool(p.get('canonical'))),'robots='+str(p.get('meta_robots')),
              'schema='+str(p.get('schema_types')),'forms='+str(len(p.get('forms',[]))))
print('\nPRODUCT AGGREGATE')
pp=[p for p in pages if '/products/' in p['url']]
for field,fn in [('http200',lambda p:p.get('status')==200),('one_h1',lambda p:p.get('h1_count')==1),('canonical',lambda p:bool(p.get('canonical'))),('meta_desc',lambda p:bool(p.get('description'))),('product_schema',lambda p:'Product' in p.get('schema_types',[]))]:
    print(field,sum(1 for p in pp if fn(p)),'/',len(pp))
print('\nNONASCII TESTS')
for r in nonascii_tests: print(r)
print('\nWROTE',OUT/'_recheck_20261201_raw.json')
