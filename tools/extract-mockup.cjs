// One-time copy of the agreed mockup into the app (Night Shift, job 113, 23 Dec).
// node tools/extract-mockup.js "<path to Life RPG - mockup.html>"
// Writes css/look.css, js/ui.js and js/hunter.js. Stops loudly if the mockup's markers moved.
// After the first copy these files are edited by hand: do not run it again over them
// unless you mean to start again from the mockup (it refuses when the files exist, unless --force).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const src = process.argv[2];
const force = process.argv.includes('--force');
if (!src) { console.error('usage: node tools/extract-mockup.js <mockup.html> [--force]'); process.exit(2); }
const html = fs.readFileSync(src, 'utf8');
const root = path.join(__dirname, '..');

function between(a, b, from) {
  const i = html.indexOf(a, from || 0);
  if (i < 0) { throw new Error('marker not found: ' + a); }
  const j = html.indexOf(b, i + a.length);
  if (j < 0) { throw new Error('end marker not found: ' + b); }
  return { text: html.slice(i + a.length, j), end: j + b.length };
}

const style = between('<style>', '</style>');
const classic = between('<script>\n/* ================= icons', '</script>');
const modScript = between('<script type="module">', '</script>', classic.end);
if (!/window\.Hero = \{/.test(modScript.text)) { throw new Error('module script has no window.Hero'); }
if (!/function initState\(\)/.test(classic.text)) { throw new Error('classic script has no initState'); }

const out = {
  'css/look.css': '/* Copied from the agreed mockup by tools/extract-mockup.js */\n' + style.text,
  'js/ui.js': '/* Copied from the agreed mockup by tools/extract-mockup.js, then made real by hand */\n/* ================= icons' + classic.text,
  'js/hunter.js': '/* Copied from the agreed mockup by tools/extract-mockup.js, then made real by hand */\n' + modScript.text
};
for (const f in out) {
  const p = path.join(root, f);
  if (fs.existsSync(p) && !force) { throw new Error(f + ' exists; use --force to overwrite'); }
}
for (const f in out) { fs.writeFileSync(path.join(root, f), out[f]); console.log('wrote', f, out[f].length, 'chars'); }
const hash = crypto.createHash('sha256').update(html).digest('hex');
fs.writeFileSync(path.join(root, 'tools', 'mockup-source.txt'), 'Copied ' + new Date().toISOString() + ' from the mockup with sha256 ' + hash + '\n');
console.log('mockup sha256', hash);
