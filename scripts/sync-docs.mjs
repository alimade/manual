import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const targetContentDir = path.join(projectRoot, 'content', 'docs');
const targetPublicDir = path.join(projectRoot, 'public');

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

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return 0;
  fs.mkdirSync(dest, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      count += copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
      count++;
    }
  }
  return count;
}

function transformMdxForFumadocs(content) {
  // 1. Transform <div data-csv="..."></div> into <CsvSheet ... />
  let out = content.replace(/<div\b([\s\S]*?data-csv=[\s\S]*?)>\s*<\/div>/g, (_match, attrs) => {
    const getAttr = (name) => {
      const m = attrs.match(new RegExp(`${name}="([^"]*)"`));
      return m ? m[1] : undefined;
    };
    const src = getAttr('data-csv');
    if (!src) return _match;
    const title = getAttr('data-title');
    const filename = getAttr('data-filename');
    const freezeCols = getAttr('data-freeze-cols');
    const maxHeight = getAttr('data-max-height');

    const props = [`src="${src}"`];
    if (title) props.push(`title="${title}"`);
    if (filename) props.push(`filename="${filename}"`);
    if (freezeCols) props.push(`freezeCols={${Number(freezeCols)}}`);
    if (maxHeight) props.push(`maxHeight={${Number(maxHeight)}}`);
    return `<CsvSheet ${props.join(' ')} />`;
  });

  // 2. Transform raw JSX <img ... /> outside fenced code blocks into <ZoomImage ... />
  const lines = out.split('\n');
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim().startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && /<img\b/.test(lines[i])) {
      lines[i] = lines[i].replace(/<img\b/g, '<ZoomImage');
    }
  }
  return lines.join('\n');
}

function syncMdxFiles(srcDir, destDir, isRoot = false) {
  fs.mkdirSync(destDir, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    if (isRoot && EXCLUDED_DIRS.has(entry.name)) continue;

    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      count += syncMdxFiles(srcPath, destPath, false);
    } else if (entry.isFile() && entry.name.endsWith('.mdx')) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      const content = fs.readFileSync(srcPath, 'utf8');
      fs.writeFileSync(destPath, transformMdxForFumadocs(content), 'utf8');
      count++;
    }
  }
  return count;
}

// 1. Sync MDX pages from repository root into content/docs
fs.rmSync(targetContentDir, { recursive: true, force: true });
const mdxCount = syncMdxFiles(projectRoot, targetContentDir, true);

// 2. Sync static assets into public/
fs.mkdirSync(targetPublicDir, { recursive: true });
let assetCount = 0;
for (const dirName of ['images', 'data', 'downloads', 'logo']) {
  const src = path.join(projectRoot, dirName);
  const dest = path.join(targetPublicDir, dirName);
  fs.rmSync(dest, { recursive: true, force: true });
  assetCount += copyDirRecursive(src, dest);
}

const faviconSrc = path.join(projectRoot, 'favicon.svg');
if (fs.existsSync(faviconSrc)) {
  fs.copyFileSync(faviconSrc, path.join(targetPublicDir, 'favicon.svg'));
  assetCount++;
}

console.log(`[sync-docs] Synced ${mdxCount} MDX pages and ${assetCount} static assets`);
