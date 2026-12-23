#!/usr/bin/env node
/**
 * 采集 cnaweld.com 的公开产品目录（WooCommerce Store API）。
 *
 * 目的：把「CNA 物料编号 + 产品分类」变成知识库里的结构化数据，
 * 供 catalog 页、data/catalog.json 与内容采集表的默认值使用。
 *
 * 用法（在 08_企业知识库/site 下）：
 *   node tools/harvest_catalog.mjs            # 采分类 + 全部产品，写 ../kb/catalog.json
 *   node tools/harvest_catalog.mjs --dry-run  # 只打印统计，不写文件
 *   node tools/harvest_catalog.mjs --refresh  # 忽略 kb/_catalog_cache/ 的缓存重新采
 *
 * 接口慢或有超时：每个叶子分类的结果单独缓存在 kb/_catalog_cache/<分类 id>.json，
 * 中断后重跑会从缓存续，不会从头再来。
 *
 * 注意：
 * - 本机沙箱里只有 node 原生 fetch 能出网，且必须先 ipv4first，否则 IPv6 会超时。
 * - 只取 sku / name / category，不取价格、图片、库存。
 * - 采到的是「源站公开的目录事实」，落库前仍需人工确认这些件号是否属于我们可对外的范围。
 */
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

const HERE = fileURLToPath(new URL(".", import.meta.url));
const OUT = fileURLToPath(new URL("../../kb/catalog.json", import.meta.url));
const CACHE_DIR = fileURLToPath(new URL("../../kb/_catalog_cache/", import.meta.url));
const DRY = process.argv.includes("--dry-run");
const REFRESH = process.argv.includes("--refresh");
const BASE = "https://cnaweld.com/index.php?rest_route=";
const UA = { "user-agent": "Mozilla/5.0 (compatible; WEWELDER-KB/1.0; +https://geo.wewelder.com)" };
const PER_PAGE = 100;

async function getJSON(path, tries = 5) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(BASE + path, { headers: UA, signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw lastErr;
}

const say = (s) => console.log(s);

async function main() {
  mkdirSync(CACHE_DIR, { recursive: true });
  const catFile = CACHE_DIR + "_categories.json";
  let cats;
  if (existsSync(catFile) && !REFRESH) {
    cats = JSON.parse(readFileSync(catFile, "utf8"));
    say(`分类：用缓存（${cats.length} 个）`);
  } else {
    say("采分类…");
    cats = await getJSON("/wc/store/products/categories&per_page=100");
    writeFileSync(catFile, JSON.stringify(cats), "utf8");
  }
  const parents = new Set(cats.filter((c) => c.parent).map((c) => c.parent));
  const leaves = cats.filter((c) => !parents.has(c.id));
  const roots = cats.filter((c) => !c.parent);
  const nameOf = new Map(cats.map((c) => [c.id, c.name]));
  say(`  分类 ${cats.length} 个：根 ${roots.length}，叶子 ${leaves.length}`);

  const products = [];
  const seen = new Set();
  let pageCount = 0;
  let fromCache = 0;

  for (const leaf of leaves) {
    const file = CACHE_DIR + leaf.id + ".json";
    let batchProducts;
    if (existsSync(file) && !REFRESH) {
      batchProducts = JSON.parse(readFileSync(file, "utf8"));
      fromCache++;
    } else {
      batchProducts = [];
      let page = 1;
      while (true) {
        pageCount++;
        const batch = await getJSON(
          `/wc/store/products&per_page=${PER_PAGE}&page=${page}&category=${leaf.id}&_fields=id,name,sku`
        );
        for (const p of batch) {
          if (!p.sku) continue;
          batchProducts.push({ sku: p.sku, name: p.name });
        }
        if (batch.length < PER_PAGE) break;
        page++;
        if (page > 40) break;
      }
      writeFileSync(file, JSON.stringify(batchProducts), "utf8");
    }
    let got = 0;
    for (const p of batchProducts) {
      if (seen.has(p.sku)) continue;
      seen.add(p.sku);
      products.push({
        sku: p.sku,
        name: p.name,
        family: nameOf.get(leaf.parent) || leaf.name,
        sub: leaf.name,
      });
      got++;
    }
    say(`  ${leaf.name}: +${got}（累计 ${products.length}${fromCache ? `，${fromCache} 个子类来自缓存` : ""}）`);
  }

  products.sort((a, b) => (a.family + a.sub + a.sku).localeCompare(b.family + b.sub + b.sku));

  const families = roots.map((r) => ({
    name: r.name,
    slug: r.slug,
    description: (r.description || "").replace(/<\/?[^>]+>/g, "").trim(),
    count: r.count,
    subs: leaves
      .filter((c) => c.parent === r.id)
      .map((c) => ({ name: c.name, slug: c.slug, count: c.count }))
      .sort((a, b) => b.count - a.count),
  }));

  const bySub = {};
  for (const p of products) {
    const k = p.family + " / " + p.sub;
    bySub[k] = (bySub[k] || 0) + 1;
  }

  const out = {
    version: 1,
    generated: new Date().toISOString().slice(0, 10),
    source: "https://cnaweld.com",
    note:
      "Part numbers and category names are published by the CNAWELD catalogue and used here for compatibility identification only. Third-party brand names belong to their owners.",
    stats: {
      categories: cats.length,
      families: families.length,
      skus: products.length,
      byCategory: bySub,
    },
    families,
    products,
  };

  say(`\n合计：${families.length} 个家族 / ${products.length} 个件号 / ${pageCount} 次请求`);
  for (const f of families) say(`  ${f.name}: ${f.subs.length} 子类，声明 ${f.count}，采到 ${products.filter((p) => p.family === f.name).length}`);

  if (DRY) {
    say("\n--dry-run：没有写文件");
    return;
  }
  writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n", "utf8");
  say(`\n已写 ${OUT}`);
}

main().catch((e) => {
  console.error("采集失败：", e.message);
  process.exit(1);
});
