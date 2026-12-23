# wewelder-geo

wewelder.com 的 GEO（Generative Engine Optimization）子站源码 + 知识库 + 表单系统。

- 生产站：**https://geo.wewelder.com/**
- 托管：**Cloudflare Pages**（项目 `wewelder-geo`）
- 技术：纯静态 HTML + JSON-LD + Node 脚本构建（无 Astro / Next 依赖）

## 目录
| 路径 | 内容 |
|---|---|
| `08_企业知识库/` | 主站源 + 知识条目 + 表单 + 构建脚本 |
| `docs/` | 给业务同事看的说明文档 |
| `01_落地页上线/` | 上线状态记录 |
| `02_核心页面/` … `07_GEO与AI引用/` | SEO 运营资产 |

详见 [AGENTS.md](./AGENTS.md)。

## 快速上手（给 Codex / GPT）
```bash
git clone git@github.com:kunjing1314-bit/wewelder-geo.git
cd wewelder-geo
cat AGENTS.md                       # 先读约定
cd 08_企业知识库
node site/tools/build.mjs
node site/tools/check.mjs
# 改完 commit + push，GitHub Actions 自动部署到 geo.wewelder.com
```

## 待确认的业务信息
见 `docs/00_README.md` 末尾。

## 凭据
- Cloudflare token / Account ID 不入库。部署用 GitHub Actions secrets：`CF_API_TOKEN`、`CF_ACCOUNT_ID`。
