// Makes the home-screen icons (icons/*.png): the System rune, glowing blue on near-black.
// Run with Electron:  electron tools/make-icons.cjs
'use strict';
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'icons');

const PAGE = `<!doctype html><canvas id=c></canvas><script>
function draw(n) {
  var c = document.getElementById('c'); c.width = n; c.height = n;
  var x = c.getContext('2d'), s = n / 24;
  var g = x.createRadialGradient(n * .5, n * .45, n * .05, n * .5, n * .5, n * .75);
  g.addColorStop(0, '#0d2540'); g.addColorStop(1, '#02050a');
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  x.strokeStyle = 'rgba(62,198,255,.35)'; x.lineWidth = n * .012; x.strokeRect(n * .07, n * .07, n * .86, n * .86);
  x.save(); x.translate(n * .5, n * .5); x.scale(.62, .62); x.translate(-n * .5, -n * .5);
  x.lineJoin = 'round'; x.lineCap = 'round';
  [[18, 'rgba(62,198,255,.55)', 2.6], [0, '#8fe3ff', 1.8]].forEach(function (p) {
    x.shadowColor = '#3ec6ff'; x.shadowBlur = p[0] * s / 2; x.strokeStyle = p[1]; x.lineWidth = p[2] * s;
    x.beginPath(); x.moveTo(12 * s, 3 * s); x.lineTo(19 * s, 12 * s); x.lineTo(12 * s, 21 * s); x.lineTo(5 * s, 12 * s); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(12 * s, 8 * s); x.lineTo(12 * s, 16 * s); x.moveTo(9 * s, 12 * s); x.lineTo(15 * s, 12 * s); x.stroke();
  });
  x.restore();
  return c.toDataURL('image/png');
}
</script>`;

app.whenReady().then(async () => {
  const w = new BrowserWindow({ show: false, webPreferences: { offscreen: true } });
  await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(PAGE));
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, n] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
    const url = await w.webContents.executeJavaScript('draw(' + n + ')');
    fs.writeFileSync(path.join(OUT, name), Buffer.from(url.split(',')[1], 'base64'));
    console.log('made', name);
  }
  app.exit(0);
});
