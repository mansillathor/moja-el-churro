// Une la compilación en un solo HTML que se abre con doble clic
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const dir = 'dist-unico/assets/';
const lee = ext => readFileSync(dir + readdirSync(dir).find(f => f.endsWith(ext)));
const fuente = `data:font/woff2;base64,${lee('.woff2').toString('base64')}`;
const css = lee('.css').toString().replace(/url\([^)]*\.woff2[^)]*\)/g, () => `url(${fuente})`);
const js = lee('.js').toString().replace(/<\/script/gi, '<\\/script');
let html = readFileSync('dist-unico/index.html', 'utf8')
  .replace(/\s*<script type="module"[^>]*><\/script>/, '')
  .replace(/\s*<link rel="stylesheet"[^>]*>/, () => `\n<style>${css}</style>`)
  .replace('</body>', () => `<script type="module">${js}</script>\n</body>`);
writeFileSync('moja-el-churro.html', html);
