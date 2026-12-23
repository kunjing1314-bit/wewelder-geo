# AGENTS.md — Codex / GPT / Kimi 协作约定

本文件给任何进入本仓库的 AI agent（OpenAI Codex、ChatGPT、Kimi、Claude 等）作为入口说明。

## 仓库用途
- 维护 wewelder.com 的 SEO/GEO 内容和静态站源码。
- 站源在 `08_企业知识库/`，由 `08_企业知识库/site/tools/build.mjs` 构建到 `08_企业知识库/dist/`。
- 生产站点 `https://geo.wewelder.com/` 部署在 **Cloudflare Pages**（项目名 `wewelder-geo`），不在 GitHub Pages。
- 域名 `wewelder.com` 主站保持现状；本仓库只管 geo 子站和文档。

## 目录速查
| 路径 | 用途 | 谁可以改 |
|---|---|---|
| `08_企业知识库/kb/entries/` | 知识条目源（Markdown front-matter） | agent 可编辑 |
| `08_企业知识库/kb/sources/` | 每条知识对应的来源快照（txt/json） | agent 可追加，不覆盖 |
| `08_企业知识库/kb/catalog.json` | 件号目录（Binzel / Kemppi / Trafimet / Fronius 等） | 脚本生成，agent 别手改 |
| `08_企业知识库/kb/_catalog_cache/` | harvest_catalog.mjs 的 HTML 缓存 | 脚本生成 |
| `08_企业知识库/site/` | 静态站源（index.html、styles.css、app.js、各 knowledge-*.html） | agent 可编辑 |
| `08_企业知识库/site/tools/` | 构建脚本 build.mjs / harvest_catalog.mjs / check.mjs / intake.mjs | agent 可编辑 |
| `08_企业知识库/form/intake.html` | 业务同事用的录入表单 | agent 可编辑 |
| `08_企业知识库/dist/` | build.mjs 输出（**gitignore 忽略**） | 由 build 生成 |
| `docs/` | 给业务/审核同事看的文档 | agent 可编辑 |
| `01_落地页上线/` | 上线状态记录 | agent 追加 |
| `02_核心页面/` | 现有站 SEO 页面源 | agent 可编辑 |
| `03_关键词/` `04_外链/` `05_竞品/` `06_运营节奏/` `07_GEO与AI引用/` | SEO 运营资产 | agent 可编辑 |

## 构建 & 验证
```powershell
cd 08_企业知识库
node site/tools/build.mjs           # 重建 dist/
node site/tools/check.mjs           # 结构校验
node site/tools/check_kb.mjs        # 知识条目一致性
# 重新采集目录（要联网，耗时长）
node site/tools/harvest_catalog.mjs
```

## 部署（当前用 Cloudflare Pages）
```powershell
cd 08_企业知识库
node site/tools/build.mjs
npx wrangler@latest pages deploy dist --project-name wewelder-geo --branch main --commit-dirty=true
```
部署需要 `CF_API_TOKEN` 和 `CF_ACCOUNT_ID=7e9df11ec5905d8348710808056ff3de`。

## 写作 / 改动规则
1. **改任何 knowledge-*.html 后必须跑 `node site/tools/check.mjs`**，它校验 JSON-LD、内链、canonical。
2. **不要编造事实**：公司档案、占地、员工数、成立时间等必须是来源可溯的；没数据的字段写 `待确认`，不要瞎填。
3. **不改 `catalog.json`**，它由 harvest_catalog.mjs 重新生成。
4. **不要把 `dist/` 提交到 git**（已在 .gitignore）。
5. **不要把任何 token / API key / wrangler-account.json 提交到 git**（已在 .gitignore）。
6. 新增/修改 kb/entries/*.md 时，必须配一个 kb/sources/ 同名快照。
7. 涉及认证 / 域名 / 部署的改动，先问人类维护者再执行。

## 同步机制
- **单向同步**：GitHub 仓库是源（source of truth）。任何 agent 改完 push 到 `main`，本地或其他 agent 用 `git pull` 拉。
- **触发部署**：本仓库的 `.github/workflows/deploy.yml` 在 push 到 `main` 时自动跑 build + wrangler pages deploy。Codex / GPT 改完 push 即上线。
- **本地 agent**：DSH / Claude Code / Codex CLI 在本机跑 `git pull` → 改 → `git push`，就走完闭环。

## 联系人
- 业务：sales@wewelder.com
- 技术：kunjing1314-bit（GitHub）
