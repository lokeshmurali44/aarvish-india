import {createServer} from 'vite';
import {renderToString} from 'react-dom/server';
import {createElement} from 'react';
import {writeFile} from 'node:fs/promises';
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
} finally {await server.close();}
