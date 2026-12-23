#!/usr/bin/env node
/**
 * Поднимает semver-версию во всех package.json монорепы, коммитит и ставит тег.
 *
 *   node scripts/bump-version.mjs <patch|minor|major>
 *   (через pnpm: pnpm release:patch | release:minor | release:major)
 *
 * Дальше:  git push --follow-tags  → CI создаст GitHub Release и соберёт образы с этой версией.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const PACKAGES = [
  'package.json',
  'apps/api/package.json',
  'apps/web/package.json',
  'packages/shared/package.json',
];

const bump = process.argv[2];
if (!['patch', 'minor', 'major'].includes(bump)) {
  console.error('Usage: node scripts/bump-version.mjs <patch|minor|major>');
  process.exit(1);
}

function nextVersion(version, type) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!m) throw new Error(`Некорректная версия: ${version}`);
  let [major, minor, patch] = m.slice(1).map(Number);
  if (type === 'major') {
    major += 1;
    minor = 0;
    patch = 0;
  } else if (type === 'minor') {
    minor += 1;
    patch = 0;
  } else {
    patch += 1;
  }
  return `${major}.${minor}.${patch}`;
}

// Чистое рабочее дерево — обязательное условие.
const dirty = execSync('git status --porcelain', { cwd: ROOT }).toString().trim();
if (dirty) {
  console.error('Рабочее дерево не чистое — закоммитьте изменения перед релизом.');
  process.exit(1);
}

const rootPkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf-8'));
const next = nextVersion(rootPkg.version, bump);
const tag = `v${next}`;

for (const rel of PACKAGES) {
  const p = join(ROOT, rel);
  const pkg = JSON.parse(readFileSync(p, 'utf-8'));
  pkg.version = next;
  writeFileSync(p, JSON.stringify(pkg, null, 2) + '\n');
  console.log(`  ${rel} → ${next}`);
}

execSync(`git add ${PACKAGES.join(' ')}`, { cwd: ROOT, stdio: 'inherit' });
execSync(`git commit -m "chore(release): ${tag}"`, { cwd: ROOT, stdio: 'inherit' });
execSync(`git tag -a ${tag} -m "${tag}"`, { cwd: ROOT, stdio: 'inherit' });

console.log(`\n✓ Версия поднята до ${next} и создан тег ${tag}.`);
console.log('  Опубликуйте:  git push --follow-tags');
