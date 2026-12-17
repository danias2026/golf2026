const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 800 } });
  const dir = path.join(__dirname, 'out', 'ampersand-options');
  const labels = { bebas: 'A — previous (Bebas)', heavy: 'B — heavy upright', 'heavy-italic': 'C — heavy italic', classic: 'D — classic' };
  const cells = Object.keys(labels).map(k => {
    const svg = fs.readFileSync(path.join(dir, `amp-${k}.svg`), 'utf8').replace('<svg ', '<svg style="width:100%;display:block" ');
    return `<div style="background:#fff;padding:14px 20px"><div style="font:600 22px Inter,sans-serif;margin-bottom:4px">${labels[k]}</div>${svg}</div>`;
  }).join('');
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#bbb">${cells}</body>`);
  await p.screenshot({ path: path.join(__dirname, 'ampersand-options.png'), fullPage: true });
  await b.close();
})();
