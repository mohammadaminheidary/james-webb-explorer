import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const html = readFileSync('index.html', 'utf8');
const css = readFileSync('assets/style/index.css', 'utf8');
const references = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map(([, value]) => value)
  .filter(value => !value.startsWith('#') && !value.includes('://'));
for (const reference of references) {
  if (!existsSync(resolve(reference))) throw new Error(`Missing file: ${reference}`);
}
for (const [, reference] of css.matchAll(/url\(["']?([^)"']+)["']?\)/g)) {
  if (reference.startsWith('data:') || reference.includes('://')) continue;
  if (!existsSync(resolve('assets/style', reference))) throw new Error(`Missing CSS asset: ${reference}`);
}
if (!css.includes('.fixed') || !css.includes('.key-background')) {
  throw new Error('Tailwind output is missing expected styles');
}
console.log(`Project check passed: ${references.length} HTML references and CSS assets.`);
