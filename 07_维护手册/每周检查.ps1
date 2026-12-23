# 每周 GEO 站检查（2026-12-04 建立）
# 用法：powershell -ExecutionPolicy Bypass -File "07_维护手册/每周检查.ps1"
$ErrorActionPreference = 'Continue'
$root = 'C:\Users\Administrator\Desktop\SEO&GEO'
$site = 'https://geo.wewelder.com'
$fail = 0

function Section($t) { Write-Host "`n== $t ==" -ForegroundColor Cyan }
function Check($ok, $name, $detail = '') {
  if ($ok) { Write-Host "PASS  $name  $detail" -ForegroundColor Green }
  else { Write-Host "FAIL  $name  $detail" -ForegroundColor Red; $script:fail++ }
}

Section '22 项基础验收'
Push-Location $root
node '05_外包对照\_check_geo_site.mjs' $site
if ($LASTEXITCODE -ne 0) { $fail++ }

Section '75 项深度验收'
node '05_外包对照\_audit_geo_live.mjs' $site
if ($LASTEXITCODE -ne 0) { $fail++ }
Pop-Location

Section '内部文件必须 404'
$blocked = @(
  '/tools/build.mjs',
  '/tools/check.mjs',
  '/tools/clean_urls.mjs',
  '/tools/make_images.py',
  '/DEMO_%E5%86%85%E5%AE%B9%E4%B8%8E%E7%BB%B4%E6%8A%A4%E6%B8%85%E5%8D%95.md'
)
foreach ($p in $blocked) {
  $code = curl.exe -sS -o NUL -w '%{http_code}' "$site$p"
  Check ($code -eq '404') "内部文件 $p" "status=$code"
}

Section '核心页面必须 200'
$pages = @('/', '/guides', '/faq', '/contact', '/guide-mig-torch-consumables', '/guide-mig-torch-selection', '/guide-welding-consumable-compatibility')
foreach ($p in $pages) {
  $code = curl.exe -sS -o NUL -w '%{http_code}' "$site$p"
  Check ($code -eq '200') "页面 $p" "status=$code"
}

Section 'sitemap'
$sm = curl.exe -sS "$site/sitemap.xml"
$locCount = ([regex]::Matches($sm, '<loc>')).Count
Check ($locCount -ge 16) 'sitemap 至少 16 条' "loc=$locCount"
Check ($sm -notmatch '/tools/|DEMO_|thank-you|error') 'sitemap 不含内部/错误页'

Write-Host "`n==== 周检结果 ====" -ForegroundColor Cyan
if ($fail -eq 0) { Write-Host '全部通过' -ForegroundColor Green; exit 0 }
else { Write-Host "失败项: $fail" -ForegroundColor Red; exit 1 }
