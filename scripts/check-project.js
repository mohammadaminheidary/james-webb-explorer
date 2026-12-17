const { existsSync, readFileSync, readdirSync } = require('node:fs');
const { dirname, extname, resolve } = require('node:path');
const { execFileSync } = require('node:child_process');

const root = resolve(__dirname, '..');
const cssPath = resolve(root, 'assets/css/index.css');
const htmlFiles = [
  resolve(root, 'index.html'),
  ...readdirSync(resolve(root, 'pages'), { withFileTypes: true })
    .filter((entry) => entry.isFile() && extname(entry.name) === '.html')
    .map((entry) => resolve(root, 'pages', entry.name)),
];
let referenceCount = 0;

function checkReference(reference, sourceFile) {
  if (/^(?:#|\/\/|[a-z][a-z\d+.-]*:)/i.test(reference)) return;
  const pathname = reference.split(/[?#]/, 1)[0];
  if (!pathname) return;
  const target = resolve(dirname(sourceFile), decodeURIComponent(pathname));
  if (!existsSync(target)) throw new Error(`Missing reference in ${sourceFile}: ${reference}`);
  referenceCount++;
}

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  for (const [, reference] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    checkReference(reference, file);
  }
  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (!/\bsrc\s*=/i.test(attributes) && body.trim()) {
      throw new Error(`Move inline JavaScript to a .js file: ${file}`);
    }
  }
}

const css = readFileSync(cssPath, 'utf8');
for (const [, reference] of css.matchAll(/url\(["']?([^)"']+)["']?\)/g)) {
  checkReference(reference, cssPath);
}
if (!css.includes('.fixed') || !css.includes('.key-background')) {
  throw new Error('Tailwind output is missing expected styles');
}

const jsDirectory = resolve(root, 'assets/js');
for (const file of readdirSync(jsDirectory)) {
  if (extname(file) !== '.js') continue;
  const source = resolve(jsDirectory, file);
  execFileSync(process.execPath, ['--check', source]);
  const javascript = readFileSync(source, 'utf8');
  for (const [, reference] of javascript.matchAll(/^\s*import\s+(?:[^'";]+?\sfrom\s+)?['"](\.[^'"]+)['"]/gm)) {
    checkReference(reference, source);
  }
}
console.log(`Project check passed: ${htmlFiles.length} HTML files, ${referenceCount} local references and JavaScript syntax.`);
