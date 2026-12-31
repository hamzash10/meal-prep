// After changing a shell asset or a dish image, run node tools/refresh-cache.mjs.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = name => readFileSync(join(root, name));
const hash = (content, length = 10) => createHash('sha256').update(content).digest('hex').slice(0,length);
const source = read('sw.js').toString();
const keys = Object.keys(JSON.parse(source.match(/const CORE = (\{[^;]*\});/)[1]));
const icons = JSON.parse(read('manifest.webmanifest')).icons.map(icon => icon.src);
const core = [...new Set([...keys.filter(name => !name.startsWith('icons/')), 'kitchen.css',
  'icons/tomato-32.png', 'icons/tomato-180.png', ...icons])];
// Retain the existing warm-up order. Only new images need appending.
const prior = Object.keys(JSON.parse(source.match(/const IMGS = (\{[^;]*\});/)[1]));
const images = new Set(['cut','food'].flatMap(dir => readdirSync(join(root, dir)).filter(name => name.endsWith('.webp')).sort().map(name => dir + '/' + name)));
const pictures = prior.filter(name => images.delete(name)).concat([...images]);
const manifest = names => '{\n' + names.map(name => JSON.stringify(name) + ': "' + hash(read(name)) + '"').join(',\n') + '\n}';
const maps = 'const CORE = ' + manifest(core) + ';\nconst IMGS = ' + manifest(pictures) + ';';
const worker = source.replace(/const VERSION = '[^']+';[\s\S]*?const IMGS = [^;]*;/,
  "const VERSION = '" + hash(maps,12) + "';\n" + maps);
if (source !== worker) writeFileSync(join(root,'sw.js'),worker);
console.log('Cache ' + hash(maps,12) + ' — ' + core.length + ' core files, ' + pictures.length + ' illustrations.');
