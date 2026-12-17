const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 1 });
  const out = path.join(__dirname, 'out');
  for (const f of fs.readdirSync(out).filter(f => f.endsWith('.svg'))) {
    const svg = fs.readFileSync(path.join(out, f), 'utf8');
    const vb = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const W = 3000, H = Math.round(W * vb[3] / vb[2]);
    await p.setViewportSize({ width: W, height: H });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${W}" height="${H}" `)}</body></html>`);
    await p.screenshot({ path: path.join(out, f.replace('.svg', '.png')), omitBackground: true });
  }
  // preview sheet
  const names = ['mar-bamachol-and-jcat','mar-bamachol-plus-jcat','mar-bamachol-bar-jcat'];
  const cells = names.map(n => `<div style="background:#fff;padding:30px"><img src="data:image/png;base64,${fs.readFileSync(out+'/'+n+'-black.png').toString('base64')}" style="width:560px"></div><div style="background:#111;padding:30px"><img src="data:image/png;base64,${fs.readFileSync(out+'/'+n+'-white.png').toString('base64')}" style="width:560px"></div>`).join('');
  await p.setViewportSize({ width: 1280, height: 1200 });
  await p.goto('about:blank');
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#ccc">${cells}</body>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, 'preview.png'), fullPage: true });
  await b.close();
})();
