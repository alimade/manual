# AlimadeM2 用户手册

本仓库存放面向服主、版本制作者、脚本作者与运维人员的 AlimadeM2 对外用户手册，基于 **Fumadocs + Next.js (App Router)** 构建并部署在 **Vercel**。

- **线上地址**：https://alimadem2.vercel.app
- **Vercel 归属**：Org `alimadem2` / Project `alimadem2`
- **AI 友好端点**：`/llms.txt`、`/llms-full.txt`、任意页面 `/<路径>.md`（如 `/ai-skill.md`）

## 环境要求

- Node.js `>= 22.15.0`（推荐 22.x / 24.x）
- `pnpm`
- 发布线上需安装 Vercel CLI（`npm i -g vercel`）并登录 `alimadem2` 账号

## 快速开始

```bash
# 首次安装依赖
pnpm install

# 本地热更新预览（自动同步根目录 MDX 与静态资源）
pnpm dev

# 修改文档后运行静态与类型门禁校验
pnpm check

# 完整本地生产构建
pnpm build
```

## 一键发布到 Vercel

发布脚本 [scripts/deploy.mjs](scripts/deploy.mjs) 内置 **文档门禁 → 类型检查 → 本地生产构建 → `alimadem2` Org 防误发校验 → Vercel 部署 → 线上冒烟验收** 全链路：

```bash
# 仅跑全套本地校验与 Org 权限检查（不上传）
pnpm deploy:check

# 发布预览链接（不影响线上生产地址）
pnpm deploy:preview

# 发布到生产环境（https://alimadem2.vercel.app）并自动冒烟验收
pnpm deploy:prod
```

> 若提示当前 Vercel CLI 未登录到 `alimadem2` Org，请先执行 `vercel logout && vercel login` 切换至 `alimadem2` 账号后再重新执行发布命令。

## 目录与维护约定

- **文档与资源真源**：直接编辑根目录与业务子目录下的 `.mdx`、`docs.json`、`images/`、`data/`、`downloads/`、`logo/`、`favicon.svg`。
- **生成目录（勿手改）**：`content/`、`public/`、`.next/`、`.source/` 由 `scripts/sync-docs.mjs` 自动生成且已忽略提交。
- **写作与审核细则**：详见 [AGENTS.md](AGENTS.md)；对外更新日志（`changelog.mdx`）请配合 `alimadem2-docs-changelog` Skill 维护。
