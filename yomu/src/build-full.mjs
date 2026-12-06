import fs from 'node:fs';
import { minify } from 'terser';
const base = process.argv[2] || 'https://tkcy3.github.io/yomu/';
let rd = fs.readFileSync('node_modules/@mozilla/readability/Readability.js', 'utf8');
rd = rd.slice(0, rd.lastIndexOf('if (typeof module === "object")'));
const src = fs.readFileSync('src/full.js', 'utf8').replace('/*__READABILITY__*/', () => rd);
const out = await minify(src, { ecma: 2020, compress: { passes: 2 }, mangle: true, format: { ascii_only: true, preamble: '/* yomu - https://tkcy3.github.io/yomu/ | includes Mozilla Readability (Apache-2.0) */' } });
fs.mkdirSync('dist/site', { recursive: true });
fs.writeFileSync('dist/site/yomu.js', out.code);
// 読み込み用ブックマークレット（本体が読み込めないサイトでは知らせる）
const msg = 'このサイトでは「よむ」の本体を読み込めませんでした。「よむ軽」を使ってください';
const msgA = msg.replace(/[^\x00-\x7f]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const loaderJs = `(function(d){var s=d.createElement('script');s.src='${base}yomu.js?'+Date.now();s.onerror=function(){alert('${msgA}')};(d.head||d.documentElement).appendChild(s)})(document)`;
const loader = 'javascript:' + loaderJs.replace(/%/g,'%25').replace(/ /g,'%20').replace(/#/g,'%23').replace(/[?]/g,'%3F').replace(/"/g,'%22').replace(/</g,'%3C').replace(/>/g,'%3E').replace(/`/g,'%60');
fs.writeFileSync(base.startsWith('https://tkcy3') ? 'dist/loader.txt' : 'dist/loader.local.txt', loader);
console.log('yomu.js', out.code.length, 'loader', loader.length);
