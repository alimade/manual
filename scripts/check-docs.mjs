import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.next',
  '.source',
  '.git',
  '.vercel',
  'app',
  'components',
  'content',
  'lib',
  'public',
  'scripts',
  'skills',
  'images',
  'data',
  'downloads',
  'logo',
]);

const errors = [];
const warnings = [];

function walkMdx(dir, isRoot = false, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    if (isRoot && EXCLUDED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMdx(full, false, acc);
    } else if (entry.isFile() && entry.name.endsWith('.mdx')) {
      acc.push(full);
    }
  }
  return acc;
}

function collectNavPages(entries, acc = []) {
  for (const entry of entries) {
    if (typeof entry === 'string') {
      acc.push(entry);
    } else if (entry && Array.isArray(entry.pages)) {
      collectNavPages(entry.pages, acc);
    }
  }
  return acc;
}

// 1. Validate docs.json syntax & navigation entries
const docsJsonPath = path.join(projectRoot, 'docs.json');
let docsConfig = null;
try {
  docsConfig = JSON.parse(fs.readFileSync(docsJsonPath, 'utf8'));
} catch (err) {
  errors.push(`docs.json 解析失败: ${err instanceof Error ? err.message : String(err)}`);
}

const navPages = new Set();
if (docsConfig) {
  const tabs = docsConfig.navigation?.tabs ?? [];
  for (const tab of tabs) {
    for (const group of tab.groups ?? []) {
      for (const pageId of collectNavPages(group.pages ?? [])) {
        if (navPages.has(pageId)) {
          warnings.push(`docs.json 中存在重复导航项: ${pageId}`);
        }
        navPages.add(pageId);
        const target = path.join(projectRoot, `${pageId}.mdx`);
        if (!fs.existsSync(target)) {
          errors.push(`docs.json 引用的页面不存在: ${pageId}.mdx`);
        }
      }
    }
  }
}

// 2. Validate every MDX file: encoding (no UTF-8 BOM), frontmatter, asset links
const mdxFiles = walkMdx(projectRoot, true);
const mdxPageIds = new Set();

for (const file of mdxFiles) {
  const rel = path.relative(projectRoot, file).replace(/\\/g, '/');
  const pageId = rel.replace(/\.mdx$/, '');
  mdxPageIds.add(pageId);

  const rawBuf = fs.readFileSync(file);
  if (rawBuf.length >= 3 && rawBuf[0] === 0xef && rawBuf[1] === 0xbb && rawBuf[2] === 0xbf) {
    errors.push(`${rel}: 检测到 UTF-8 BOM，必须使用 UTF-8 无 BOM 编码`);
  }

  const content = rawBuf.toString('utf8');
  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    errors.push(`${rel}: 缺少合法的 YAML frontmatter`);
  } else {
    const fm = fmMatch[1];
    if (!/^\s*title\s*:/m.test(fm)) {
      errors.push(`${rel}: frontmatter 缺少必填字段 title`);
    }
    if (!/^\s*description\s*:/m.test(fm)) {
      errors.push(`${rel}: frontmatter 缺少必填字段 description`);
    }
  }

  // Check referenced static assets under /images/, /data/, /downloads/
  const assetRefs = content.matchAll(/(?:src|href|data-csv)="(\/(?:images|data|downloads)\/[^"]+)"|\]\((\/(?:images|data|downloads)\/[^)]+)\)/g);
  for (const m of assetRefs) {
    const assetRel = (m[1] || m[2]).replace(/^\//, '');
    const assetPath = path.join(projectRoot, assetRel);
    if (!fs.existsSync(assetPath)) {
      errors.push(`${rel}: 引用的静态资源不存在 /${assetRel}`);
    }
  }
}

// Warn on unindexed MDX pages
for (const pageId of mdxPageIds) {
  if (!navPages.has(pageId)) {
    warnings.push(`未加入 docs.json 导航的页面: ${pageId}.mdx`);
  }
}

if (warnings.length > 0) {
  console.warn(`[check-docs] 警告 (${warnings.length}):`);
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error(`[check-docs] 校验失败 (${errors.length} 项错误):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `[check-docs] OK: ${mdxFiles.length} 篇 MDX、${navPages.size} 条 docs.json 导航项与静态资源引用全部校验通过`,
);
