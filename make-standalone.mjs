import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
let html = await readFile('dist/index.html','utf8');
html = html.replace(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*>/g,'');
const script = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/);
const stylesheet = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="(\.\/assets\/[^"]+)"[^>]*>/);
const js = await readFile(join('dist',script[1]),'utf8');
let css = await readFile(join('dist',stylesheet[1]),'utf8');
// Fonts: embed the Latin files of Noto Serif and Roboto (all the site's text needs), so the
// single preview file shows the same type offline.
for (const match of [...css.matchAll(/url\((?:\.\/|\/assets\/|\.\/assets\/)?([\w-]+-latin(?:-ext)?-wght-normal-[\w-]+\.woff2)\)/g)]) {
  const bytes = await readFile(join('dist','assets',match[1]));
  css = css.split(match[0]).join('url(data:font/woff2;base64,'+bytes.toString('base64')+')');
}
html = html.replace(script[0],'').replace(stylesheet[0],()=>'<style>'+css+'</style>');
// Favicons: embed them too, so the single preview file shows its icon.
for(const match of [...html.matchAll(/(<link rel="(?:icon|apple-touch-icon)"[^>]*href=")\.\/([\w-]+\.png)"/g)]) {
  const bytes = await readFile(join("public",match[2]));
  html = html.replace(match[0],()=>match[1]+"data:image/png;base64,"+bytes.toString("base64")+"\"");
}
for(const match of [...html.matchAll(/(src|srcSet)="(?:\.\/)?([\w-]+\.(jpg|svg|png|webp))"/g)]) {
  const bytes = await readFile(join('public',match[2]));
  html = html.replace(match[0],()=>`data-file="${match[2]}" ${match[1]}="data:${match[3]==='svg'?'image/svg+xml':'image/'+(match[3]==='jpg'?'jpeg':match[3])};base64,${bytes.toString('base64')}"`);
}
html = html.replace('</body>',()=>'<script>window.aarvishImages=Object.fromEntries(Array.from(document.querySelectorAll("[data-file]"),i=>[i.dataset.file,i.src || i.srcset]));</script><script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>');
await writeFile('Aarvish-India-Website-Preview.html',html);
