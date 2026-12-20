#!/usr/bin/env node
/* ============================================================
   build-single.mjs — bundle the whole site into one HTML file
   Usage:
     node build-single.mjs                 → dist/pahadi-to-bihar.html + sibling audio
     node build-single.mjs --embed-audio   → audio inlined as base64 (truly single file)
   ============================================================ */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const args = new Set(process.argv.slice(2));
const EMBED_AUDIO = args.has('--embed-audio');
const OUT_DIR = join(ROOT, 'dist');
const OUT_FILE = join(OUT_DIR, 'pahadi-to-bihar.html');

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const safeScript = (js) => js.replace(/<\/script/gi, '<\\/script');

let html = read('index.html');

/* ---------- 1. inline CSS ---------- */
const cssLink = /<link\s+rel="stylesheet"\s+href="css\/style\.css(?:\?[^"]*)?"\s*\/?>/;
if (!cssLink.test(html)) throw new Error('css/style.css <link> not found in index.html');
const css = read('css/style.css');
html = html.replace(cssLink, () => '<style>\n' + css + '\n</style>');

/* ---------- 2. inline JS ---------- */
const scriptRe = /<script\s+src="(js\/[^"?]+)(?:\?[^"]*)?"\s*><\/script>/g;
let audioEmbedded = false;
let inlined = 0;
html = html.replace(scriptRe, (m, rel) => {
  let js = read(rel);
  if (rel === 'js/config.js' && EMBED_AUDIO) {
    const audioPath = join(ROOT, 'assets/music/jhumi-jhumi.m4a');
    if (!existsSync(audioPath)) throw new Error('audio file missing: ' + audioPath);
    const b64 = readFileSync(audioPath).toString('base64');
    const before = js;
    js = js.replace(/"assets\/music\/jhumi-jhumi\.m4a"/, JSON.stringify('data:audio/mp4;base64,' + b64));
    if (js === before) throw new Error('audioSrc not found in js/config.js');
    audioEmbedded = true;
  }
  inlined++;
  return '<script>\n/* ---- ' + rel + ' ---- */\n' + safeScript(js) + '\n</script>';
});
if (inlined < 5) throw new Error('expected to inline the site scripts, only found ' + inlined);

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT_FILE, html, 'utf8');

/* ---------- 3. audio asset ---------- */
const audioSrc = join(ROOT, 'assets/music/jhumi-jhumi.m4a');
if (EMBED_AUDIO && audioEmbedded) {
  console.log('audio   : embedded as base64 data URI');
} else if (existsSync(audioSrc)) {
  mkdirSync(join(OUT_DIR, 'assets/music'), { recursive: true });
  copyFileSync(audioSrc, join(OUT_DIR, 'assets/music/jhumi-jhumi.m4a'));
  console.log('audio   : dist/assets/music/jhumi-jhumi.m4a (sibling asset)');
} else {
  console.warn('audio   : assets/music/jhumi-jhumi.m4a not found — fallback synth will play');
}

/* ---------- 3b. video assets (sibling copies for dist) ---------- */
const videoSrc = join(ROOT, 'assets/video');
if (existsSync(videoSrc)) {
  mkdirSync(join(OUT_DIR, 'assets/video'), { recursive: true });
  ['birthday-video.mp4', 'birthday-poster.jpg'].forEach(function (f) {
    if (existsSync(join(videoSrc, f))) copyFileSync(join(videoSrc, f), join(OUT_DIR, 'assets/video', f));
  });
  console.log('video   : dist/assets/video/ (sibling assets)');
}

const kb = (n) => (n / 1024).toFixed(1) + ' KB';
console.log('scripts : ' + inlined + ' inlined');
console.log('css     : ' + kb(Buffer.byteLength(css)) + ' inlined');
console.log('output  : ' + OUT_FILE.replace(ROOT + '/', '') + ' (' + kb(statSync(OUT_FILE).size) + ')');
