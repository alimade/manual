import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

// Hard-coded deployment target guard: never deploy to personal/company teams by mistake.
const EXPECTED_SCOPE = 'alimadem2';
const EXPECTED_PROJECT = 'alimadem2';
const PROD_BASE_URL = 'https://alimadem2.vercel.app';

const args = new Set(process.argv.slice(2));
const isPreview = args.has('--preview');
const isDryRun = args.has('--dry-run') || args.has('--check-only');
const skipBuild = args.has('--skip-build');
const skipSmoke = args.has('--skip-smoke');

function run(cmd, cmdArgs, options = {}) {
  const result = spawnSync(cmd, cmdArgs, {
    cwd: projectRoot,
    stdio: options.capture ? 'pipe' : 'inherit',
    encoding: 'utf8',
    shell: process.platform === 'win32',
    ...options,
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0 && !options.allowFail) {
    const detail = options.capture ? `\n${result.stdout ?? ''}\n${result.stderr ?? ''}` : '';
    throw new Error(`命令执行失败: ${cmd} ${cmdArgs.join(' ')} (exit=${result.status})${detail}`);
  }
  return result;
}

function logStep(title) {
  console.log(`\n==> ${title}`);
}

async function verifyLiveEndpoints(baseUrl) {
  const endpoints = [
    '/',
    '/m2/config/mapinfo',
    '/m2/magics/magicdb',
    '/changelog',
    '/ai-skill.md',
    '/llms.txt',
    '/data/magics.csv',
    '/downloads/alimadem2.zip',
    `/api/search?query=${encodeURIComponent('装备发光')}`,
  ];

  for (const endpoint of endpoints) {
    const url = `${baseUrl}${endpoint}`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AlimadeM2-Docs-SmokeCheck/1.0' },
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`线上验收失败: ${url} 返回 HTTP ${res.status}`);
    }
    if (endpoint.startsWith('/api/search')) {
      const hits = JSON.parse(text);
      if (!Array.isArray(hits) || hits.length === 0) {
        throw new Error(`线上搜索验收失败: ${url} 未返回匹配结果`);
      }
      console.log(`  OK  ${res.status} ${endpoint} (hits=${hits.length}, top=${hits[0]?.url})`);
    } else {
      console.log(`  OK  ${res.status} ${endpoint} (${text.length} chars)`);
    }
  }
}

async function main() {
  console.log(
    `[deploy] Target: Vercel scope="${EXPECTED_SCOPE}", project="${EXPECTED_PROJECT}", mode=${
      isDryRun ? 'dry-run' : isPreview ? 'preview' : 'production'
    }`,
  );

  // 1. Static docs check
  logStep('1/5 校验 docs.json、frontmatter 与静态资源引用');
  run('node', ['scripts/check-docs.mjs']);

  // 2. Local sync + TypeScript check + production build
  logStep('2/5 同步文档并执行 TypeScript 类型检查');
  run('pnpm', ['run', 'types:check']);

  if (!skipBuild) {
    logStep('3/5 执行本地生产构建验证 (next build)');
    run('pnpm', ['run', 'build']);
  } else {
    logStep('3/5 跳过本地构建 (--skip-build)');
  }

  // 3. Guard Vercel login & org membership
  logStep(`4/5 校验 Vercel 登录状态与目标 Org (${EXPECTED_SCOPE})`);
  const whoami = run('vercel', ['whoami'], { capture: true, allowFail: true });
  if (whoami.status !== 0) {
    throw new Error(
      `未登录 Vercel CLI。请先执行: vercel login（需使用拥有 ${EXPECTED_SCOPE} Org 的账号）。\n${whoami.stderr ?? ''}`,
    );
  }
  const currentUser = (whoami.stdout || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .pop();
  console.log(`  当前登录账号: ${currentUser}`);

  const teamsRes = run('vercel', ['teams', 'ls'], { capture: true });
  const teamsOutput = `${teamsRes.stdout ?? ''}\n${teamsRes.stderr ?? ''}`;
  const hasExpectedOrg = new RegExp(`(^|\\s)${EXPECTED_SCOPE}(\\s|$)`, 'm').test(teamsOutput);
  if (!hasExpectedOrg) {
    throw new Error(
      `防误发布拦截：当前 Vercel 账号 (${currentUser}) 不包含目标 Org "${EXPECTED_SCOPE}"！\n` +
        `请先执行 "vercel logout && vercel login" 切换到 ${EXPECTED_SCOPE} 账号后再发布。\n` +
        `当前可用团队:\n${teamsOutput}`,
    );
  }
  console.log(`  目标 Org 校验通过: ${EXPECTED_SCOPE}`);

  // Ensure local .vercel/project.json points to expected project
  const projectJsonPath = path.join(projectRoot, '.vercel', 'project.json');
  let needsLink = true;
  if (fs.existsSync(projectJsonPath)) {
    try {
      const linked = JSON.parse(fs.readFileSync(projectJsonPath, 'utf8'));
      if (linked.projectName === EXPECTED_PROJECT) {
        needsLink = false;
      }
    } catch {
      needsLink = true;
    }
  }

  if (isDryRun) {
    console.log(
      `\n[deploy] Dry-run 完成：本地校验、构建与 Vercel Org (${EXPECTED_SCOPE}) 鉴权全部通过（未实际上传）。`,
    );
    return;
  }

  if (needsLink) {
    console.log(`  自动关联 Vercel 项目 ${EXPECTED_SCOPE}/${EXPECTED_PROJECT}...`);
    run('vercel', ['link', '--yes', '--scope', EXPECTED_SCOPE, '--project', EXPECTED_PROJECT]);
  }

  // 4. Deploy to Vercel
  const deployArgs = ['--yes', '--scope', EXPECTED_SCOPE];
  if (!isPreview) {
    deployArgs.unshift('--prod');
  }
  logStep(`5/5 发布到 Vercel (${isPreview ? 'Preview' : 'Production'} -> ${EXPECTED_SCOPE}/${EXPECTED_PROJECT})`);
  const deployRes = run('vercel', deployArgs, { capture: true });
  process.stdout.write(deployRes.stdout || '');
  process.stderr.write(deployRes.stderr || '');

  // 5. Post-deploy live smoke check (production)
  if (!isPreview && !skipSmoke) {
    logStep(`线上冒烟验收 (${PROD_BASE_URL})`);
    await verifyLiveEndpoints(PROD_BASE_URL);
    console.log(`\n[deploy] 发布成功且线上验收全部通过: ${PROD_BASE_URL}`);
  } else {
    console.log('\n[deploy] 发布完成。');
  }
}

main().catch((err) => {
  console.error(`\n[deploy] 失败: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
