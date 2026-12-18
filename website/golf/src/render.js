// Renders desktop and mobile previews of the page. Usage: node src/render.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const url = 'file://' + path.resolve(__dirname, '../index.html');
  for (const [name, w, h] of [['preview-desktop', 1440, 900], ['preview-mobile', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await p.goto(url, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 0) console.log(name, 'horizontal overflow', over, 'px');
    await p.screenshot({ path: path.resolve(__dirname, '..', name + '.png'), fullPage: true }); await p.close();
  }
  await b.close(); console.log('rendered previews');
})();
