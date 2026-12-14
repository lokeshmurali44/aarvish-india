import {createServer} from 'vite';
import {renderToString} from 'react-dom/server';
import {createElement} from 'react';
import {writeFile,mkdir} from 'node:fs/promises';
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false},appType:'custom'});
try {
  const {App}=await server.ssrLoadModule('/src/App.jsx');
  const markup=renderToString(createElement(App));
  await writeFile('index.html',`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="./src/style.css">
<title>Aarvish India | Indian Spices &amp; Superfoods for Trade</title>
<meta name="description" content="Explore Aarvish India’s cardamom, pepper, moringa and nutrition products for bulk trade.">
<link rel="icon" type="image/png" sizes="32x32" href="./favicon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="./favicon-192.png"><link rel="apple-touch-icon" href="./apple-touch-icon.png">

</head>
<body><div id="app">${markup}</div><script type="module" src="./src/main.js"></script></body></html>`);
  // Product pages: each lives in its own folder (cardamom/index.html), one level below the home page.
  const {pages}=await server.ssrLoadModule('/src/product-pages.js');
  const {ProductPage}=await server.ssrLoadModule('/src/ProductPage.jsx');
  const {assets}=await server.ssrLoadModule('/src/catalogue.js');
  const esc=text=>text.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  for (const page of Object.values(pages)) {
    assets.root='../';
    const pageMarkup=renderToString(createElement(ProductPage,{page}));
    assets.root='./';
    await mkdir(page.id,{recursive:true});
    await writeFile(page.id+'/index.html',`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="../src/style.css"><link rel="stylesheet" href="../src/product-page.css">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta property="og:title" content="${esc(page.title)}"><meta property="og:description" content="${esc(page.description)}"><meta property="og:type" content="website">
<link rel="icon" type="image/png" sizes="32x32" href="../favicon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="../favicon-192.png"><link rel="apple-touch-icon" href="../apple-touch-icon.png">
</head>
<body><div id="app" data-page="${page.id}">${pageMarkup}</div><script type="module" src="../src/product.js"></script></body></html>`);
  }
} finally {await server.close();}
