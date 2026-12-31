// Make tsc's relative imports usable by Node ESM as well as browser bundlers.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
for (const name of readdirSync('dist').filter((x) => /\.(?:js|d\.ts)$/.test(x))) {
  const file = 'dist/' + name;
  writeFileSync(file, readFileSync(file, 'utf8').replace(/(from ['"]\.\/[\w-]+)(['"])/g, '$1.js$2'));
}
