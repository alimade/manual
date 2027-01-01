# 用户文档维护与发布规则（.docs/AGENTS.md）

`.docs` 是面向服主、脚本作者和运维使用者的对外用户手册，不是源码实现文档。
站点基于 **Fumadocs + Next.js (App Router)** 构建，部署在 **Vercel `alimadem2` Org**（项目：`alimadem2/alimadem2`，生产地址：`https://alimadem2.vercel.app`）。

## 1. 内容定位

- 站在使用者角度写：说明“能做什么、怎么配置、怎么写脚本、效果如何验证”。
- 避免源码视角：不要写类名、函数名、字段名、源码路径、调用栈和内部实现细节。
- 避免历史阶段描述：不要使用“第一批/第二批/第一阶段”这类开发过程词，用户文档只描述当前可用能力。
- 功能说明优先写可观察行为：参数含义、输入输出、边界、示例和常见误区。
- 复杂公式要通俗化：优先解释结果和直觉，再给必要的简化公式。

## 2. 真源目录与构建边界（严禁改错目录）

- **唯一源码真源（直接在此编辑并提交 Git）**：
  - 文档正文：仓库根及业务子目录（`getting-started/`、`m2/`、`gates/`、`ops/`、`gamecenter/`、`dlq2024/` 等）下的 `.mdx` 文件（**UTF-8 无 BOM + LF**）。
  - 导航索引：`docs.json`。
  - 静态资源：`images/`、`data/`、`downloads/`、`logo/`、`favicon.svg`。
  - 站点应用源码：`app/`、`components/`、`lib/`、`scripts/`、`next.config.mjs`、`vercel.json`、`package.json`。
- **构建生成目录（已 `.gitignore`，严禁手动编辑）**：
  - `content/`、`public/`、`.next/`、`.source/`、`.vercel/`、`.env.local`、`node_modules/`。
  - 执行 `pnpm dev`、`pnpm check`、`pnpm build` 或发布脚本时，`scripts/sync-docs.mjs` 会自动把真源同步到 `content/docs/` 与 `public/`。

## 3. 文档结构、组件与前端红线

- 新功能文档优先放到对应业务目录：
  - 引擎脚本：`m2/scripts/`
  - 技能魔法：`m2/magics/`
  - 通用示例：`m2/examples/`
  - 登陆器：`dlq2024/`
- 每个 `.mdx` 文件必须包含合法 frontmatter：
  - `title`（必填）
  - `description`（必填）
  - 需要宽表格或较长内容时可保留 `mode: "wide"`。
- 标题层级保持清晰：页面标题由 frontmatter 提供，正文从 `##` 开始。
- 支持的扩展 MDX 组件（已在 `components/mdx.tsx` 全局注册，无需手动 `import`）：
  - 提示框：`<Note>`、`<Tip>`、`<Warning>`
  - 步骤与折叠：`<Steps>` / `<Step title="...">`、`<AccordionGroup>` / `<Accordion title="...">`
  - 时间轴与图框：`<Update label="YYYY-MM-DD">`、`<Frame caption="...">`
  - 在线电子表格：`<CsvSheet src="/data/xxx.csv" title="..." filename="..." freezeCols={2} maxHeight={600} />`（同时兼容原有 `<div data-csv="..."></div>` 写法）
  - 图片展示：正文图片自动按原图比例克制展示（`max-width: min(100%, 820px)`、`max-height: 540px`）并支持点击放大看原图。
- **固定 UI 与路由约定（修改站点样式时禁止破坏）**：
  - 纯白背景（`#ffffff`）+ 绿色强调色（`#16A34A`）；
  - 满屏宽屏两栏布局（左侧导航贴屏左、正文占满剩余全部宽度，不启用右侧常驻 TOC 列）；
  - 右上角固定悬浮大纲弹窗（`components/floating-outline.tsx`）；
  - 页面标题下方不显示 `Copy Markdown` / `打开 Markdown 原文` 按钮条；
  - 保留全站 AI 端点：`/llms.txt`、`/llms-full.txt` 与任意页面 `/<path>.md`（尤其是 `/ai-skill.md`）；
  - `next.config.mjs` 必须保留 `agentRules: false`，禁止 Next.js 覆写本 `AGENTS.md`。

## 4. `docs.json` 索引

- 新增、移动或删除页面时，必须同步维护 `docs.json`（左侧导航树由 `lib/source.ts` 直接按 `docs.json` 分组与顺序生成）。
- 页面路径不写扩展名，例如 `m2/scripts/elements`。
- 页面要放到用户预期能找到的位置，不按源码模块归类。

## 5. 写作风格

- 使用简体中文，句子短，结论明确。
- 避免内部缩写；必须使用时先解释。
- 表格用于参数、编号、对照关系；代码块用于脚本和配置示例并标明语言类型。
- 对有坑的地方直接提示（如变量编号与元素编号起始位差异）。

## 6. 校验、本地预览与 Vercel 一键发布

需安装 **Node.js >= 22.15** 与 **pnpm**（发布需安装并登录 Vercel CLI）。

```bash
cd .docs

# 1. 本地热更新预览（默认 http://localhost:3000，可加 -- -p 3099 指定端口）
pnpm dev

# 2. 修改文档后的静态 + 类型门禁（必跑：校验 docs.json、frontmatter、资源引用与 TS）
pnpm check

# 3. 完整本地生产构建验证
pnpm build

# 4. 发布前演练（跑全量门禁 + 本地构建 + Vercel Org 防呆校验，不上传）
pnpm deploy:check

# 5. 发布预览版（生成临时预览链接，不覆盖线上）
pnpm deploy:preview

# 6. 发布生产版（强校验 alimadem2 Org + 本地门禁构建 + 部署 + 线上 9 项冒烟验收）
pnpm deploy:prod
```

### 发布防误操作红线

- **目标唯一锁定**：生产与预览均只允许部署到 Vercel **`alimadem2` Org** 下的 **`alimadem2`** 项目（`scripts/deploy.mjs` 内置硬校验）。
- **严禁发布到个人或公司团队**（如 `cary-yu`、`crimson-education`）。若执行 `pnpm deploy:prod` 时提示当前账号不含 `alimadem2` Org，请先执行 `vercel logout && vercel login` 切回 `alimadem2` 账号后再发布。
- `.docs` 是独立 Git 工作区（`git@github.com:alimade/manual.git`），提交信息必须使用**简体中文**；若遇到 `dubious ownership`，使用临时参数：
  - `git -c safe.directory='<.docs 绝对路径>' -C '<.docs 绝对路径>' status --short`
  - `git -c safe.directory='<.docs 绝对路径>' -C '<.docs 绝对路径>' diff --check -- <paths>`

## 7. 变更记录

- `.docs` 用户手册默认不维护单独内部开发 changelog。
- 对外产品更新日志统一维护在 `.docs/changelog.mdx`，仅在用户明确要求时通过仓库级 Skill `alimadem2-docs-changelog` 更新与脱敏校验。
