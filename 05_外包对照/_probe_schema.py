# -*- coding: utf-8 -*-
import urllib.request, re, json, gzip, sys
sys.stdout.reconfigure(encoding='utf-8')
BASE='https://www.weiching-tech.com'
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36','Accept':'text/html,*/*','Accept-Language':'en-US,en;q=0.9','Accept-Encoding':'gzip, deflate'}
def get(u):
    r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=25)
    d=r.read()
    if r.headers.get('Content-Encoding')=='gzip': d=gzip.decompress(d)
    return d.decode('utf-8','ignore')
for path in ['/', '/category/MIG-Torch.html', '/products/S75-Plasma-Consumables.html', '/about-us.html', '/support.html']:
    h=get(BASE+path)
    print('\n===== %s =====' % path)
    # h1 tags
    h1s=re.findall(r'<h1[^>]*>(.*?)</h1>', h, re.S|re.I)
    print('h1 tags=%d' % len(h1s))
    for x in h1s[:8]:
        t=re.sub(r'<[^>]+>','',x); t=re.sub(r'\s+',' ',t).strip()
        print('   h1:', t[:120])
    # ld+json blocks
    blocks=re.findall(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S|re.I)
    print('ld+json blocks=%d' % len(blocks))
    for b in blocks:
        try:
            o=json.loads(b.strip())
        except Exception as e:
            print('   [unparsable]', str(e)[:60], b.strip()[:80]); continue
        def types(x):
            if isinstance(x,list): return [types(i) for i in x]
            if isinstance(x,dict):
                t=x.get('@type')
                return t
            return type(x).__name__
        print('   block:', types(o))
        if isinstance(o,dict) and o.get('@type')=='Organization':
            print('      name=',o.get('name'),'| url=',o.get('url'),'| sameAs=',o.get('sameAs'))
    # Organization string occurrences (raw, may be inside config)
    print('raw "Organization" occurrences=%d' % h.count('Organization'))
