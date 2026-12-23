# -*- coding: utf-8 -*-
"""对照组起跑线：30 锁定页实测 + 产品型号词统计"""
import urllib.request, re, json, gzip, sys, collections
sys.stdout.reconfigure(encoding='utf-8')

BASE = 'https://www.weiching-tech.com'
UA = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate',
}

def get(url, timeout=25):
    req = urllib.request.Request(url, headers=UA)
    r = urllib.request.urlopen(req, timeout=timeout)
    data = r.read()
    if r.headers.get('Content-Encoding') == 'gzip':
        data = gzip.decompress(data)
    return r.status, data.decode('utf-8', 'ignore'), len(data)

# 1) sitemap
st, sm, n = get(BASE + '/sitemap.xml', 40)
locs = re.findall(r'<loc>(.*?)</loc>', sm)
print('SITEMAP status=%s bytes=%s locs=%d' % (st, n, len(locs)))

products = [u for u in locs if '/products/' in u]
cats = [u for u in locs if '/category/' in u]

# 2) 选 30 锁定页
home = BASE + '/'
cat_pick, seen = [], set()
for u in cats:
    slug = u.rsplit('/', 1)[-1].replace('.html', '')
    base_key = re.sub(r'-\d+$', '', slug)
    if base_key in seen:
        continue
    seen.add(base_key)
    cat_pick.append(u)
    if len(cat_pick) >= 6:
        break

prod_pick = []
step = max(1, len(products) // 15)
for i in range(0, len(products), step):
    prod_pick.append(products[i])
    if len(prod_pick) >= 15:
        break

extra = [BASE + '/about-us.html', BASE + '/contact-us.html', BASE + '/support.html',
         BASE + '/news.html', BASE + '/llms.txt', BASE + '/robots.txt',
         BASE + '/thank-you.html', BASE + '/error.html']
lock30 = [home] + cat_pick + prod_pick + extra
print('LOCK_PAGES=%d' % len(lock30))

rows = []
for u in lock30:
    try:
        st, html, nb = get(u)
    except Exception as e:
        rows.append((u, 'ERR:%s' % e, 0, '', 0, 0, False))
        continue
    title = ''
    m = re.search(r'<title[^>]*>(.*?)</title>', html, re.S | re.I)
    if m:
        title = re.sub(r'\s+', ' ', m.group(1)).strip()[:90]
    h1 = len(re.findall(r'<h1[\s>]', html, re.I))
    ld = len(re.findall(r'application/ld\+json', html, re.I))
    has_org = '"Organization"' in html
    rows.append((u.replace(BASE, ''), str(st), nb, title, h1, ld, has_org))

print('\n=== 30 锁定页实测 ===')
print('url|status|bytes|title|h1|ldjson|Organization')
for r in rows:
    print('|'.join(str(x) for x in r))

# 3) 产品型号词统计（用于 400 词池）
stop = set('style torch torches welding mig tig plasma auto robotic consumables spare parts product products page new'.split())
freq = collections.Counter()
for u in products:
    slug = u.rsplit('/', 1)[-1].replace('.html', '').lower()
    words = [w for w in slug.split('-') if w and w not in stop and not w.isdigit()]
    if words:
        phrase = ' '.join(words)
        freq[phrase] += 1
top = freq.most_common(120)
print('\n=== 型号词候选 TOP120（slug 去停用词后） ===')
for p, c in top:
    print('%d\t%s' % (c, p))

json.dump({'locs': len(locs), 'products': len(products), 'cats': len(cats),
           'lock30': rows, 'top_model_words': top},
          open(r'C:\Users\Administrator\Desktop\SEO&GEO\05_外包对照\_baseline_raw.json', 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)
print('\nWROTE _baseline_raw.json')
