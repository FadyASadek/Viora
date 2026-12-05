import fs from 'node:fs/promises';
import path from 'node:path';

const distDir = path.resolve('dist');
const rawBase = process.env.PUBLIC_BASE_PATH || '/';
const basePath = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

async function walkHtml(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkHtml(full)));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function resolveDistTarget(href) {
  let clean = href.split('#')[0].split('?')[0];
  if (basePath !== '/' && clean.startsWith(basePath)) {
    clean = '/' + clean.slice(basePath.length);
  }
  const rel = clean.replace(/^\/+/, '');
  const candidates = [
    path.join(distDir, rel),
    path.join(distDir, rel, 'index.html'),
    path.join(distDir, `${rel}.html`),
  ];
  for (const c of candidates) {
    if (await exists(c)) return true;
  }
  return false;
}

const htmlFiles = await walkHtml(distDir);
const errors = [];
let checkedLinks = 0;

for (const file of htmlFiles) {
  const relFile = path.relative(distDir, file);
  const html = await fs.readFile(file, 'utf8');

  if (/lorem ipsum/i.test(html)) {
    errors.push(`${relFile}: contains lorem ipsum`);
  }
  if (/AggregateRating/i.test(html)) {
    errors.push(`${relFile}: contains forbidden AggregateRating`);
  }
  if (/href="#"/i.test(html)) {
    errors.push(`${relFile}: contains dead href="#"`);
  }

  if (relFile !== 'index.html') {
    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    if (h1Matches.length !== 1) {
      errors.push(`${relFile}: expected exactly 1 <h1>, found ${h1Matches.length}`);
    }
  }

  const hrefRegex = /href="([^"]+)"/gi;
  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1];
    if (
      !href ||
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('#')
    ) {
      continue;
    }
    checkedLinks += 1;
    const ok = await resolveDistTarget(href);
    if (!ok) {
      errors.push(`${relFile}: broken internal link "${href}"`);
    }
  }
}

console.log(`Checked ${htmlFiles.length} HTML pages and ${checkedLinks} internal links.`);
if (errors.length > 0) {
  console.error('Link & quality check failed:\n' + errors.map((e) => ' - ' + e).join('\n'));
  process.exit(1);
}
console.log('All internal links, H1 counts, and content checks passed!');
