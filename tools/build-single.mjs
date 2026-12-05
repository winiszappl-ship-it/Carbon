// Buduje carbon.html – całą aplikację w jednym pliku (CSS, JS i ikony w środku).
// Taki plik działa po otwarciu prosto z dysku (file://), gdzie przeglądarki
// blokują ładowanie osobnych modułów JS.
//
// Użycie:  node tools/build-single.mjs

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');

// Kolejność: najpierw moduły bez zależności, na końcu app.js.
const MODULES = ['data', 'body', 'charts', 'calc', 'level', 'sports', 'app'];

/** Zamienia moduł ES na funkcję zwracającą jego eksporty (prosty bundler dla stylu tego projektu). */
function wrap(name) {
  let src = read(`js/${name}.js`);
  const exported = [];
  src = src.replace(/^import\s*\{([^}]+)\}\s*from\s*'\.\/(\w+)\.js';\s*$/gm,
    (_, names, mod) => `const {${names}} = __m.${mod};`);
  src = src.replace(/^export\s+(const|let|function|async function|class)\s+([A-Za-z_$][\w$]*)/gm, (_, kind, id) => {
    exported.push(id);
    return `${kind} ${id}`;
  });
  if (/^\s*(import|export)\s/m.test(src)) throw new Error(`Nieobsługiwana składnia import/export w js/${name}.js`);
  return `__m.${name} = (() => {\n${src}\nreturn { ${exported.join(', ')} };\n})();`;
}

const bundle = `(() => {\n'use strict';\nconst __m = {};\n${MODULES.map(wrap).join('\n\n')}\n})();`;

const svg = read('icons/icon.svg');
const svgData = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const png192 = `data:image/png;base64,${readFileSync(join(root, 'icons/icon-192.png')).toString('base64')}`;

let html = read('index.html');
html = html
  .replace(/<link rel="manifest"[^>]*>\s*/, '')
  .replace(/<link rel="icon"[^>]*>/, `<link rel="icon" href="${svgData}" type="image/svg+xml">`)
  .replace(/<link rel="apple-touch-icon"[^>]*>/, `<link rel="apple-touch-icon" href="${png192}">`)
  .replace(/<link rel="stylesheet" href="css\/styles\.css[^"]*">/, () => `<style>\n${read('css/styles.css')}\n</style>`)
  .replace(/src="icons\/icon\.svg"/g, `src="${svgData}"`)
  .replace(/<script type="module" src="js\/app\.js[^"]*"><\/script>/, () => `<script>\n${bundle.replace(/<\/script/gi, '<\\/script')}\n</script>`)
  .replace('<head>', '<head>\n  <!-- Wersja jednoplikowa – wygenerowana przez tools/build-single.mjs. Nie edytuj ręcznie. -->');

writeFileSync(join(root, 'carbon.html'), html);
console.log(`carbon.html: ${(html.length / 1024).toFixed(0)} KB`);
