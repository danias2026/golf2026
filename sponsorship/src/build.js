// Sponsorship Opportunities booklet (8 pages, US Letter) in the green-felt design.
// Content comes from levels.json (extracted from Golf_and_Games_Sponsorship_Levels_2026.xlsx).
// Usage: node src/build.js   -> sponsorship-opportunities.pdf + pages/page-N.png
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'levels.json'), 'utf8'));
const OUT = path.resolve(__dirname, '..');
const A = '../assets/';

const money = (n) => '$' + Number(n).toLocaleString('en-US');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nb = (s) => esc(s).replace(/Golf &amp; Games Classic/g, '<span class="nowrap">Golf&nbsp;&amp;&nbsp;Games&nbsp;Classic</span>');
const byName = (list, n) => { const x = list.find((s) => s.name === n); if (!x) throw new Error('missing ' + n); return x; };

function meta(s) {
  const parts = [];
  if (s.qty) parts.push(`${s.qty} available`);
  const r = String(s.registrations ?? '').trim();
  const m = r.match(/^(\d+)\s*\((.+)\)$/);
  if (m) parts.push(`Includes ${m[1]} registrations (${m[2].toLowerCase()})`);
  else if (r && r !== '0') parts.push(`Includes ${r} registration${r === '1' ? '' : 's'}`);
  return parts.join(' &nbsp;•&nbsp; ');
}
function card(s, opts = {}) {
  const cls = ['card'].concat(opts.wide ? ['wide'] : []).join(' ');
  return `<div class="${cls}">
    <div class="head"><div class="name">${nb(s.name)}</div><div class="price">${money(s.price)}</div></div>
    ${meta(s) ? `<div class="meta">${meta(s)}</div>` : ''}
    <ul class="ben">${s.benefits.map((b) => `<li>${nb(b)}</li>`).join('')}</ul>
  </div>`;
}
const G = (n) => byName(D.golf, n), M = (n) => byName(D.mahjong, n);
const running = (n) => `<div class="run">Golf &amp; Games Classic &nbsp;•&nbsp; Sponsorship Opportunities</div>
  <div class="foot"><span>Friday, March 12, 2027 &nbsp;•&nbsp; Miami Beach Golf Club</span><span>${n}</span></div>`;
const section = (t, sub) => `<div class="sec"><div class="sec-t">${t}</div>${sub ? `<div class="sec-s">${sub}</div>` : ''}</div>`;
const contacts = `<div class="contact"><div class="lbl">For more information, please contact:</div>
  <div>MARJCC: Roxana Markus &ndash; RoxanaM@marjcc.org</div><div>MBJCC: Karen Sepsenwol &ndash; karen@mbjcc.org</div></div>`;

// Every golf sponsorship must appear exactly once.
const golfPages = [
  ['Title Sponsor', 'Shirt Sponsor'],
  ['Presenting Sponsors', 'Golf Bag Sponsor', 'Lunch Sponsor', 'Awards Sponsor'],
  ['All-Day Hospitality Lounge Sponsor', 'Hole-In-One Sponsor', 'Closest to the Pin Sponsor', 'Longest Drive Sponsor', 'Bazooka Launcher Hole Sponsor', 'Putting Green Sponsor'],
  ['Golf Score Card Sponsor', 'Golf Ball Sponsor', 'The Sweet Spot Candy Cart', 'Exclusive Tee Sponsor', 'Hosting Sponsor', 'Cigar and Whiskey Lounge'],
  ['Driving Range Sponsor', 'Super Cart Sponsor', 'Tee Sponsor (4 per hole)'],
];
const used = golfPages.flat();
const missing = D.golf.map((s) => s.name).filter((n) => !used.includes(n));
if (missing.length || used.length !== D.golf.length) throw new Error('Golf levels not all placed: ' + missing.join(', '));

const pages = [];
// 1. Cover
pages.push(`<div class="page cover">
  <img class="host l" src="${A}marjcc-white.png" alt="MARJCC"><img class="host r" src="${A}mbjcc-white.png" alt="MBJCC">
  <div class="kicker">Two JCCs. One Tournament.</div>
  <img class="wm" src="${A}golf-games-classic-wordmark.svg" alt="Golf &amp; Games Classic">
  <div class="vs">MARJCC <span class="gold">vs.</span> MBJCC</div>
  <div class="rule r1"></div><div class="games">Golf &nbsp;•&nbsp; Mahjong</div><div class="rule r2"></div>
  <img class="photo" src="${A}event-photo-faded.png" alt="">
  <div class="big">Sponsorship</div><div class="big2">Opportunities</div>
  <div class="date">Friday &nbsp;|&nbsp; March 12, 2027</div>
  <div class="venue">Miami Beach Golf Club</div>
</div>`);
// 2. Title & Shirt
pages.push(`<div class="page">${running(2)}${section('Golf Sponsorships', 'Signature Sponsors')}
  <div class="stack">${card(G('Title Sponsor'), { wide: true })}${card(G('Shirt Sponsor'), { wide: true })}</div></div>`);
// 3-5
pages.push(`<div class="page">${running(3)}${section('Golf Sponsorships')}<div class="grid">${golfPages[1].map((n) => card(G(n))).join('')}</div></div>`);
pages.push(`<div class="page dense">${running(4)}${section('Golf Sponsorships')}<div class="grid">${golfPages[2].map((n) => card(G(n))).join('')}</div></div>`);
pages.push(`<div class="page dense">${running(5)}${section('Golf Sponsorships')}<div class="grid">${golfPages[3].map((n) => card(G(n))).join('')}</div></div>`);
// 6. Remaining golf + mahjong
pages.push(`<div class="page p6">${running(6)}${section('Golf Sponsorships')}<div class="blk b1">${golfPages[4].map((n) => card(G(n))).join('')}</div>
  <div class="sec2"><div class="sec-t">Mahjong Sponsorships</div><div class="sec-s">Everyone plays together!</div></div><div class="blk b2">${D.mahjong.map((s) => card(s)).join('')}</div></div>`);
// 7. Registration + how to reserve
const regRows = D.registration.map((r) => `<tr><td class="rn">${esc(r.name).replace(' · ', ' &nbsp;&middot;&nbsp; ')}</td><td class="rp">${Number(r.players)} player${Number(r.players) === 1 ? '' : 's'}</td><td class="ri">${r.includes ? esc(r.includes) : ''}</td><td class="rv">${money(r.price)}</td></tr>`).join('');
pages.push(`<div class="page">${running(7)}${section('Registration', 'Play in the tournament')}
  <table class="reg">${regRows}</table>
  <div class="reserve">
    <div class="sec-t" style="font-size:34px">Reserve Your Sponsorship</div>
    <p class="lead">Team MARJCC vs. Team MBJCC. Golf: May the best team win! Mahjong: Everyone plays together!</p>
    ${contacts}
  </div></div>`);
// 8. Back cover
pages.push(`<div class="page back">
  <img class="wm2" src="${A}golf-games-classic-wordmark-kicker.svg" alt="Two JCCs. One Tournament. Golf &amp; Games Classic">
  <div class="vs" style="top:430px">MARJCC <span class="gold">vs.</span> MBJCC</div>
  <div class="closing">Two communities.<br>One unforgettable day!</div>
  <div class="date" style="top:690px">Friday &nbsp;|&nbsp; March 12, 2027</div>
  <div class="venue" style="top:738px">Miami Beach Golf Club</div>
  <div style="position:absolute;left:0;right:0;top:810px">${contacts}</div>
  <img class="gmjf" src="${A}gmjf-logo-white.png" alt="Greater Miami Jewish Federation">
</div>`);

const css = `
@page{size:8.5in 11in;margin:0}
html,body{margin:0;background:#3A413A}
*{box-sizing:border-box}
.page{position:relative;width:816px;height:1056px;overflow:hidden;page-break-after:always;break-after:page;color:#F4F3EE;font-family:Poppins,Arial,sans-serif;
  background:url(${A}felt-letter-300dpi.jpg) center/816px 1056px no-repeat}
.page::after{content:"";position:absolute;inset:24px;border:2px solid #D8C012;pointer-events:none}
.gold{color:#DEC000}.nowrap{white-space:nowrap}
.run{position:absolute;left:0;right:0;top:40px;text-align:center;font:400 13px 'Bebas Neue',Impact,sans-serif;letter-spacing:.3em;text-indent:.3em;color:#B4BAB4}
.foot{position:absolute;left:48px;right:48px;bottom:38px;display:flex;justify-content:space-between;font:400 12px 'Bebas Neue',Impact,sans-serif;letter-spacing:.2em;color:#B4BAB4}
.sec{position:absolute;left:48px;right:48px;top:66px;text-align:center}
.sec-t{font-family:'Playfair Display',Georgia,serif;font-size:40px;color:#DEC000;line-height:1.05}
.sec-s{font:400 15px 'Bebas Neue',Impact,sans-serif;letter-spacing:.3em;text-indent:.3em;margin-top:6px;color:#F4F3EE}
.stack,.grid{position:absolute;left:52px;right:52px;top:150px;bottom:76px;display:grid;gap:16px}
.stack{grid-template-rows:1fr 1fr}
.grid{grid-template-columns:1fr 1fr;grid-auto-rows:1fr}
.card{border:1px solid rgba(216,192,18,.7);padding:18px 20px 14px;background:rgba(40,46,40,.35);min-width:0;display:flex;flex-direction:column}
.card .head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;border-bottom:1px solid rgba(244,243,238,.35);padding-bottom:8px}
.card .name{font-family:'Playfair Display',Georgia,serif;font-size:23px;line-height:1.12;color:#F4F3EE}
.card .price{font:400 34px 'Bebas Neue',Impact,sans-serif;color:#DEC000;letter-spacing:.04em;white-space:nowrap}
.card .meta{font:400 14.5px 'Bebas Neue',Impact,sans-serif;letter-spacing:.12em;color:#B4BAB4;margin-top:8px}
.card ul{list-style:none;margin:10px 0 0;padding:0}
.card li{position:relative;padding-left:15px;font-size:12.6px;line-height:1.5;margin:2px 0}
.card li::before{content:"";position:absolute;left:0;top:.62em;width:6px;height:6px;background:#DEC000;transform:rotate(45deg)}
.card.wide{padding:24px 28px 18px}
.card.wide .name{font-size:36px}.card.wide .price{font-size:54px}.card.wide .meta{font-size:18px}
.card.wide ul{columns:2;column-gap:30px;margin-top:16px}.card.wide li{font-size:14.2px;line-height:1.55;break-inside:avoid;margin:3px 0}
.dense .grid{gap:12px}.dense .card{padding:13px 16px 10px}.dense .card .head{padding-bottom:6px}
.dense .card .name{font-size:19.5px}.dense .card .price{font-size:29px}.dense .card .meta{font-size:12.5px;margin-top:6px}
.dense .card ul{margin-top:7px}.dense .card li{font-size:11.6px;line-height:1.42;margin:1px 0}
/* page 6: two blocks of three */
.p6 .blk{position:absolute;left:52px;right:52px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px}
.p6 .b1{top:150px;height:350px}.p6 .b2{top:600px;bottom:76px}
.p6 .sec2{position:absolute;left:48px;right:48px;top:516px;text-align:center}
.p6 .card{padding:14px 14px 12px}.p6 .card .head{flex-direction:column;align-items:flex-start;gap:2px}
.p6 .card .name{font-size:19px}.p6 .card .price{font-size:30px}.p6 .card .meta{font-size:13px}.p6 .card li{font-size:12px}
/* registration */
.reg{position:absolute;left:72px;right:72px;top:160px;width:672px;border-collapse:collapse}
.reg td{padding:20px 6px;border-bottom:1px solid rgba(244,243,238,.3);vertical-align:middle}
.reg tr:first-child td{border-top:1px solid rgba(216,192,18,.8)}
.reg .rn{font-family:'Playfair Display',Georgia,serif;font-size:22px;white-space:nowrap}
.reg .rp{font:400 17px 'Bebas Neue',Impact,sans-serif;letter-spacing:.14em;color:#B4BAB4;white-space:nowrap}
.reg .ri{font-size:13px;color:#F4F3EE}
.reg .rv{font:400 38px 'Bebas Neue',Impact,sans-serif;color:#DEC000;text-align:right;white-space:nowrap}
.reserve{position:absolute;left:72px;right:72px;top:640px;text-align:center}
.lead{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:19px;line-height:1.45;color:#B4BAB4;margin:14px 30px 26px}
.contact{text-align:center;font-size:16px;line-height:1.65}
.contact .lbl{font-weight:700;font-size:16px;margin-bottom:4px}
/* cover */
.cover .host{position:absolute;top:56px}.cover .host.l{left:56px;height:62px}.cover .host.r{right:56px;top:62px;height:50px}
.cover .kicker,.back .kicker{position:absolute;left:0;right:0;top:150px;text-align:center;font:400 22px 'Bebas Neue',Impact,sans-serif;letter-spacing:.34em;text-indent:.34em}
.cover .wm{position:absolute;left:128px;width:560px;top:186px}
.vs{position:absolute;left:0;right:0;top:340px;text-align:center;font:400 22px 'Bebas Neue',Impact,sans-serif;letter-spacing:.34em;text-indent:.34em}
.cover .rule{position:absolute;left:180px;right:180px;height:1.5px;background:rgba(244,243,238,.55)}.cover .r1{top:380px}.cover .r2{top:420px}
.cover .games{position:absolute;left:0;right:0;top:389px;text-align:center;font:400 22px 'Bebas Neue',Impact,sans-serif;letter-spacing:.34em;text-indent:.34em}
.cover .photo{position:absolute;left:58px;width:700px;top:430px}
.cover .big,.cover .big2{position:absolute;left:0;right:0;text-align:center;font-family:'Playfair Display',Georgia,serif;color:#F4F3EE;line-height:1}
.cover .big{top:840px;font-size:64px}.cover .big2{top:906px;font-size:64px;color:#DEC000}
.date{position:absolute;left:0;right:0;top:640px;text-align:center;font:400 34px 'Bebas Neue',Impact,sans-serif;color:#DEC000;letter-spacing:.12em;text-indent:.12em}
.venue{position:absolute;left:0;right:0;top:690px;text-align:center;font:400 22px 'Bebas Neue',Impact,sans-serif;letter-spacing:.16em;text-indent:.16em}
.cover .date{top:-999px}.cover .venue{top:-999px}
.cover .datebar{position:absolute;left:0;right:0;bottom:56px;text-align:center;font:400 22px 'Bebas Neue',Impact,sans-serif;letter-spacing:.2em;text-indent:.2em}
/* back */
.back .wm2{position:absolute;left:128px;width:560px;top:170px}
.back .closing{position:absolute;left:0;right:0;top:520px;text-align:center;font-family:'Playfair Display',Georgia,serif;font-size:44px;line-height:1.15}
.back .gmjf{position:absolute;left:358px;bottom:60px;height:48px}
`;
// cover: put date/venue as a bottom bar instead of the big absolute positions
pages[0] = pages[0].replace('<div class="date">Friday &nbsp;|&nbsp; March 12, 2027</div>\n  <div class="venue">Miami Beach Golf Club</div>',
  '<div class="datebar"><span class="gold">Friday &nbsp;|&nbsp; March 12, 2027</span> &nbsp;&nbsp;•&nbsp;&nbsp; Miami Beach Golf Club</div>');

const html = `<!doctype html><html><head><meta charset="utf-8"><title>Golf &amp; Games Classic: Sponsorship Opportunities</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital@0;1&family=Bebas+Neue&family=Poppins:wght@400;600;700&display=swap">
<style>${css}</style></head><body>${pages.join('\n')}</body></html>`;
fs.writeFileSync(path.join(__dirname, 'booklet.html'), html);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.join(__dirname, 'booklet.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
  await p.waitForTimeout(400);
  // Overflow check: every card/table/block must sit inside its page above the footer.
  const problems = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('.page').forEach((pg, i) => {
      const pr = pg.getBoundingClientRect();
      pg.querySelectorAll('.card,.reg,.reserve,.contact,.closing,.datebar,.big2,.grid,.stack,.blk').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > pr.bottom - 64 && !el.closest('.cover')) out.push(`page ${i + 1}: ${el.className} bottom ${Math.round(r.bottom - pr.top)}`);
        if (el.scrollHeight > el.clientHeight + 2 && el.classList.contains('card')) out.push(`page ${i + 1}: card overflow`);
      });
    });
    return out;
  });
  if (problems.length) console.log('LAYOUT WARNINGS:\n' + problems.join('\n'));
  fs.mkdirSync(path.join(OUT, 'pages'), { recursive: true });
  const n = await p.locator('.page').count();
  for (let i = 0; i < n; i++) await p.locator('.page').nth(i).screenshot({ path: path.join(OUT, 'pages', `page-${i + 1}.png`) });
  await p.pdf({ path: path.join(OUT, 'sponsorship-opportunities.pdf'), width: '8.5in', height: '11in', printBackground: true });
  await b.close();
  console.log('pages:', n);
})();
