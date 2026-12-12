/**
 * 生成站内搜索索引：扫描 docs/ 下全部 Markdown，写出 static/search-index.json。
 * 构建脚本（npm run build）会先跑本文件，所以 Vercel 部署时索引自动更新。
 * 搜索本身是纯前端子串匹配，对中文友好，不需要额外依赖。
 */
const fs = require('fs');
const path = require('path');

const DOCS_DIR = path.join(__dirname, '..', 'docs');
const OUT_FILE = path.join(__dirname, '..', 'static', 'search-index.json');

function readCategoryLabels(dir) {
  const labels = {};
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (!entry.isDirectory()) continue;
    const catFile = path.join(dir, entry.name, '_category_.json');
    if (fs.existsSync(catFile)) {
      try {
        labels[entry.name] = JSON.parse(fs.readFileSync(catFile, 'utf8')).label || entry.name;
      } catch {
        labels[entry.name] = entry.name;
      }
    } else {
      labels[entry.name] = entry.name;
    }
  }
  return labels;
}

function stripMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/[*_~<>]/g, '')
    .replace(/:::\w*.*$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (/\.(md|mdx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const labels = readCategoryLabels(DOCS_DIR);
const files = walk(DOCS_DIR, []).sort();
const index = [];

for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8');
  const body = raw.replace(/^---[\s\S]*?---\s*/, '');
  const titleMatch = body.match(/^#\s+(.+)$/m);
  const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/');
  const withoutExt = rel.replace(/\.(md|mdx)$/, '');
  const parts = withoutExt.split('/');
  const urlPath = '/docs/' + parts.map(encodeURIComponent).join('/');
  const title = titleMatch ? titleMatch[1].trim() : parts[parts.length - 1];
  const category = parts.length > 1 ? labels[parts[0]] || parts[0] : '本站';
  const text = stripMarkdown(body.replace(/^#\s+.+$/m, ''));
  index.push({
    title,
    url: urlPath,
    category,
    excerpt: text.slice(0, 180),
  });
}

fs.mkdirSync(path.dirname(OUT_FILE), {recursive: true});
fs.writeFileSync(
  OUT_FILE,
  JSON.stringify({generatedAt: new Date().toISOString(), count: index.length, items: index}, null, 2),
);
console.log(`搜索索引已生成：${index.length} 篇 -> static/search-index.json`);
