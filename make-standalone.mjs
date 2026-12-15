import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { rm } from 'node:fs/promises';
import { build } from 'vite';
// The site build splits code shared by its pages into separate files; the single preview file
// needs the home page in one piece, so it gets its own one-page build in a temporary folder.
const OUT = '.standalone-build';
await build({logLevel:'warn', build:{outDir:OUT, emptyOutDir:true, rollupOptions:{input:'index.html'}}});
let html = await readFile(join(OUT,'index.html'),'utf8');
html = html.replace(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*>/g,'');
const script = html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/);
const stylesheet = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="(\.\/assets\/[^"]+)"[^>]*>/);
const js = await readFile(join(OUT,script[1]),'utf8');
let css = await readFile(join(OUT,stylesheet[1]),'utf8');
// Fonts: embed the Latin, math and symbol files of Noto Serif and Roboto (all the site's text needs), so the
// single preview file shows the same type offline.
for (const match of [...css.matchAll(/url\((?:\.\/|\/assets\/|\.\/assets\/)?([\w-]+-(?:latin(?:-ext)?|symbols|math)-wght-normal-[\w-]+\.woff2)\)/g)]) {
  const bytes = await readFile(join(OUT,'assets',match[1]));
  css = css.split(match[0]).join('url(data:font/woff2;base64,'+bytes.toString('base64')+')');
}
// Reuse the embedded picture sources for the full-bleed banner backgrounds.
css = css.replace(/url\(\.\.\/(catalogue-[\w-]+\.(?:jpg|webp))\)/g, (_,file)=>'var(--'+file.split('.')[0]+')');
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
html = html.replace('</body>',()=>`<script>
window.aarvishImages=Object.fromEntries(Array.from(document.querySelectorAll("[data-file]"),i=>[i.dataset.file,i.src || i.srcset]));
for(const [file,url] of Object.entries(window.aarvishImages)){
  if(file.startsWith("catalogue-")) document.documentElement.style.setProperty("--"+file.split(".")[0],"url("+url+")");
}
</script><script type="module">`+js.replace(/<\/script/gi,'<\\/script')+'</script></body>');
await writeFile('Aarvish-India-Website-Preview.html',html);
await rm(OUT,{recursive:true,force:true});
