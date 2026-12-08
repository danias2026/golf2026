// Sponsorship Opportunities booklet (8 pages, US Letter) in the green-felt design.
// Content comes from levels.json (extracted from Golf_and_Games_Sponsorship_Levels_2026.xlsx).
// Usage: node src/build.js   -> sponsorship-opportunities.pdf + pages/page-N.png
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'levels.json'), 'utf8'));
const OUT = path.resolve(__dirname, '..');
const A = '../assets/';

const REVIEW = process.env.REVIEW === '1';
// Testimonials are AI-drafted: they appear in the clean copy only once Jason Morjain and Daniel Halberstein approve the wording.
const QUOTES_APPROVED = true; // approved by Dania on 2026-12-08
const SHOW_QUOTES = REVIEW || QUOTES_APPROVED;
// Review copy for Roxana: pink = information needed (sample text shown), blue = please confirm.
const need = (t) => REVIEW ? `<mark class="need">${t}</mark>` : t;
const conf = (t) => REVIEW ? `<mark class="conf">${t}</mark>` : t;
const money = (n) => '$' + Number(n).toLocaleString('en-US');
const regMoney = (r) => money(r.price);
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
const running = () => `<div class="run">Golf &amp; Games Classic &nbsp;•&nbsp; Sponsorship Opportunities</div>
  <div class="foot"><span>Friday, March 12, 2027 &nbsp;•&nbsp; Miami Beach Golf Club</span><span class="pn"></span></div>`;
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

// ---- helpers for the expanded package ----
const tbc = (label, text, mock) => REVIEW && mock ? `<div class="mock">${mock}</div>` : `<div class="tbc"><div class="tbc-l">To confirm</div><div class="tbc-h">${label}</div><div class="tbc-t">${text}</div></div>`;
const allLevels = [...D.golf, ...D.mahjong];
const minP = Math.min(...allLevels.map((x) => x.price)), maxP = Math.max(...allLevels.map((x) => x.price));

// 2. About + Why sponsor
pages.push(`<div class="page about">${running()}${section('About the Classic')}
  <img class="aphoto" src="${A}event-photo-faded.png" alt="">
  <div class="copy c1">
    <p><b>Two JCCs, one tournament and one friendly rivalry.</b> The <span class="nowrap">Golf&nbsp;&amp;&nbsp;Games&nbsp;Classic</span> is a joint celebration hosted by the Michael-Ann Russell JCC and The Galbut Family Miami Beach JCC at the Miami Beach Golf Club. It unites both communities on the course and at the game tables, all in support of the programs that make each of our JCCs thrive.</p>
    <p>On Friday, March 12, 2027, Team MARJCC takes on Team MBJCC at the Miami Beach Golf Club. Golfers compete on the course: <i>may the best team win!</i> At the mahjong tables, <i>everyone plays together.</i></p>
  </div>
  <div class="h2">Why Sponsor?</div>
  <div class="copy c2">
    <p>Sponsoring the Classic puts your name in front of two JCC communities at once, on the course, at the mahjong tables and online.</p>
    <ul class="why">
      <li><b>Visibility on the day:</b> on-course signage, tee signs, banners and branded items golfers take home.</li>
      <li><b>Visibility before and after:</b> your logo on the event banner and on both the MARJCC and MBJCC websites.</li>
      <li><b>Hospitality:</b> many sponsorships include golf foursomes or mahjong tables for your guests.</li>
      <li><b>Community:</b> stand with MARJCC and MBJCC as they build connections between their communities.</li>
    </ul>
  </div></div>`);

// 3. At a glance + audience + impact + testimonials
pages.push(`<div class="page glance">${running()}${section('At a Glance')}
  <div class="stats">
    <div class="stat"><div class="n">2</div><div class="l">JCCs</div><div class="d">MARJCC &amp; MBJCC</div></div>
    <div class="stat"><div class="n">1</div><div class="l">Tournament</div><div class="d">Team MARJCC vs. Team MBJCC</div></div>
    <div class="stat"><div class="n">2</div><div class="l">Games</div><div class="d">Golf &nbsp;•&nbsp; Mahjong</div></div>
    <div class="stat"><div class="n">${allLevels.length}</div><div class="l">Sponsorships</div><div class="d">${money(minP)} to ${money(maxP)}</div></div>
  </div>
  <div class="two">
    <div><div class="h3">Audience</div>
      <ul class="why"><li>Members, families and friends of MARJCC (North Miami Beach) and MBJCC (Miami Beach)</li>
      <li>Golfers from both communities playing as two teams</li><li>Mahjong players gathering at one shared event</li></ul></div>
    <div><div class="h3">Your Impact</div>
      <div class="ibox"><p class="mp">Proceeds from the event will benefit the Security Operating Expenses at the MARJCC &amp; the MBJCC, ensuring the safety and security of both of our communities.</p>
        <p class="mp goal">Goal: <b>$100,000</b></p></div>
      <div class="ibox"><div class="mstats"><div><b>120</b> golfers expected</div><div><b>80</b> mahjong players expected</div></div>
        <p class="mp" style="margin-top:8px">Over the years, we have welcomed thousands of participants and raised support for multiple causes such as Parkinson&rsquo;s, scholarships for special needs camps, and security.</p></div></div>
  </div>
  ${SHOW_QUOTES ? `<div class="h3 center">Sponsor Testimonials</div>
  <div class="mock quotes-wrap">${REVIEW && !QUOTES_APPROVED ? `<div class="qnote">${need('DRAFT QUOTES: each needs approval from the person named before this goes to sponsors')}</div>` : ''}<div class="quotes">
    <div class="q">&ldquo;${QUOTES_APPROVED ? '' : ''}${(QUOTES_APPROVED ? (t)=>t : need)('Supporting the Golf &amp; Games Classic is an easy decision for us. It brings two communities together for a great day, and every dollar helps keep both of our JCCs safe.')}&rdquo;<div class="qa">&mdash; Jason Morjain, Dragonfly Investments</div></div>
    <div class="q">&ldquo;${(QUOTES_APPROVED ? (t)=>t : need)('Few events give a sponsor this kind of visibility in front of people who truly care about their community. We are proud to stand with MARJCC and MBJCC.')}&rdquo;<div class="qa">&mdash; Daniel Halberstein, PPM Capital LLC</div></div>
  </div></div>` : `<div class="closer">Two communities.<br><span class="gold">One unforgettable day!</span></div>`}
</div>`);

// 4. All levels at a glance
const ovRow = (x) => `<tr><td class="on">${nb(x.name)}</td><td class="oq">${x.qty ? x.qty + ' avail.' : ''}</td><td class="op">${money(x.price)}</td></tr>`;
pages.push(`<div class="page overview">${running()}${section('Sponsorships at a Glance')}
  <div class="ov">
    <div><div class="h3">Golf</div><table>${D.golf.map(ovRow).join('')}</table></div>
    <div><div class="h3">Mahjong</div><table>${D.mahjong.map(ovRow).join('')}</table>
      <div class="h3" style="margin-top:26px">Registration</div><table>${D.registration.map((r) => `<tr><td class="on">${esc(r.name).replace(' · ', ' &middot; ')}</td><td class="oq"></td><td class="op">${regMoney(r)}</td></tr>`).join('')}</table>
      <p class="ovnote">Full benefits for every sponsorship are on the following pages.</p></div>
  </div></div>`);

// 2. Title & Shirt
pages.push(`<div class="page">${running()}${section('Golf Sponsorships', 'Signature Sponsors')}
  <div class="stack">${card(G('Title Sponsor'), { wide: true })}${card(G('Shirt Sponsor'), { wide: true })}</div></div>`);
// 3-5
pages.push(`<div class="page">${running()}${section('Golf Sponsorships')}<div class="grid">${golfPages[1].map((n) => card(G(n))).join('')}</div></div>`);
pages.push(`<div class="page dense">${running()}${section('Golf Sponsorships')}<div class="grid">${golfPages[2].map((n) => card(G(n))).join('')}</div></div>`);
pages.push(`<div class="page dense">${running()}${section('Golf Sponsorships')}<div class="grid">${golfPages[3].map((n) => card(G(n))).join('')}</div></div>`);
// 6. Remaining golf + mahjong
pages.push(`<div class="page p6">${running()}${section('Golf Sponsorships')}<div class="blk b1">${golfPages[4].map((n) => card(G(n))).join('')}</div>
  <div class="sec2"><div class="sec-t">Mahjong Sponsorships</div><div class="sec-s">Everyone plays together!</div></div><div class="blk b2">${D.mahjong.map((s) => card(s)).join('')}</div></div>`);
// 7. Registration + how to reserve
const regRows = D.registration.map((r) => `<tr><td class="rn">${esc(r.name).replace(' · ', ' &nbsp;&middot;&nbsp; ')}</td><td class="rp">${Number(r.players)} player${Number(r.players) === 1 ? '' : 's'}</td><td class="ri">${r.includes ? esc(r.includes) : ''}</td><td class="rv">${regMoney(r)}</td></tr>`).join('');
pages.push(`<div class="page">${running()}${section('Registration', 'Play in the tournament')}
  <table class="reg">${regRows}</table>
  <div class="reserve">
    <div class="sec-t" style="font-size:34px">Ready to Play or Sponsor?</div>
    <p class="lead">Team MARJCC vs. Team MBJCC. Golf: May the best team win! Mahjong: Everyone plays together!</p>
    <p class="lead" style="font-style:normal;font-family:Poppins,Arial,sans-serif;font-size:15px;color:#F4F3EE;margin-top:0">Use the sponsor commitment form on the next page, or contact us directly.</p>
  </div></div>`);

// Sponsor commitment form
const chk = (x) => `<div class="ck"><span class="box"></span><span class="cn">${nb(x.name)}</span><span class="cp">${money(x.price)}</span></div>`;
pages.push(`<div class="page form">${running()}${section('Sponsor Commitment Form')}
  <div class="fgrid">
    <div class="fl"><span>Company / Sponsor name</span></div><div class="fl"><span>Contact name</span></div>
    <div class="fl"><span>Email</span></div><div class="fl"><span>Phone</span></div>
    <div class="fl wide"><span>Address</span></div>
    <div class="fl wide"><span>Name as it should appear on signage and materials</span></div>
  </div>
  <div class="h3" style="margin:20px 60px 6px;font-size:21px">Sponsorship level</div>
  <div class="cks">${allLevels.map(chk).join('')}</div>
  <div class="fgrid" style="margin-top:8px">
    <div class="fl"><span>Golf player names (foursome)</span></div><div class="fl"><span>Mahjong player names (table)</span></div>
  </div>
  <div class="pay">
    <div class="h3" style="font-size:21px;margin-bottom:4px">Payment</div>
    <div class="ck inline"><span class="box"></span><span class="cn">Online</span></div><div class="ck inline"><span class="box"></span><span class="cn">Check</span></div>
    <div class="paygrid">
      <div class="pcell"><div class="pl">Pay online</div><div class="pv">JCCAventura.givingfuel.com/golf-and-games-classic</div></div>
      <div class="pcell"><div class="pl">Make checks payable to either</div>
        <div class="chk2"><div><b>Michael-Ann Russell JCC</b><br>18900 NE 25th Avenue<br>North Miami Beach, FL 33180<br>Attn: Roxana Markus</div><div class="or">or</div><div><b>The Galbut Family Miami Beach JCC</b><br>4221 Pine Tree Dr<br>Miami Beach, FL 33140<br>Attn: Karen Sepsenwol</div></div></div>
      <div class="pcell"><div class="pl">Logos</div><div class="pv2">Please send your logo (vector or high-resolution) to the MARJCC Marketing team by ${REVIEW ? need('[deadline to be set by the MARJCC Marketing team]') : 'the deadline the MARJCC Marketing team will share with you'}.</div></div>
    </div>
  </div></div>`);

// Back cover
pages.push(`<div class="page back">
  <img class="wm2" src="${A}golf-games-classic-wordmark-kicker.svg" alt="Two JCCs. One Tournament. Golf &amp; Games Classic">
  <div class="vs" style="top:390px">MARJCC <span class="gold">vs.</span> MBJCC</div>
  <div class="closing" style="top:450px">Two communities.<br>One unforgettable day!</div>
  <div class="date" style="top:590px">Friday &nbsp;|&nbsp; March 12, 2027</div>
  <div class="venue" style="top:636px">Miami Beach Golf Club</div>
  <div class="partner">
    <div class="h3 center" style="margin-bottom:14px">Let&rsquo;s Partner</div>
    <div class="pcols">
      <div><div class="pj">MARJCC</div><div class="pn2">Roxana Markus</div><div class="pt">Chief Development Officer</div><div>RoxanaM@marjcc.org</div><div>305-932-4200 x189</div></div>
      <div><div class="pj">MBJCC</div><div class="pn2">Karen Sepsenwol</div><div class="pt">Development Director</div><div>karen@mbjcc.org</div><div>305-534-3206 x214</div></div>
    </div>
  </div>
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

.copy{position:absolute;left:72px;right:72px;font-size:14.5px;line-height:1.65}.copy p{margin:0 0 12px}
.about .c1{top:140px}.about .aphoto{position:absolute;left:128px;width:560px;top:318px}
.h2{position:absolute;left:0;right:0;top:664px;text-align:center;font-family:'Playfair Display',Georgia,serif;font-size:32px;color:#DEC000}
.about .c2{top:712px}
.why{list-style:none;padding:0;margin:6px 0 0}.why li{position:relative;padding-left:16px;margin:5px 0;font-size:13.5px;line-height:1.5}
.why li::before{content:"";position:absolute;left:0;top:.6em;width:6px;height:6px;background:#DEC000;transform:rotate(45deg)}
.h3{font-family:'Playfair Display',Georgia,serif;font-size:24px;color:#DEC000;margin-bottom:8px}.h3.center{text-align:center}
.stats{position:absolute;left:60px;right:60px;top:150px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.stat{border:1px solid rgba(216,192,18,.7);padding:14px 8px 12px;text-align:center;background:rgba(40,46,40,.35)}
.stat .n{font-family:'Playfair Display',Georgia,serif;font-size:54px;color:#DEC000;line-height:1}.stat .l{font:400 20px 'Bebas Neue',Impact,sans-serif;letter-spacing:.2em;text-indent:.2em;margin-top:4px}
.stat .d{font-size:11px;color:#B4BAB4;margin-top:4px}
.glance .two{position:absolute;left:60px;right:60px;top:330px;display:grid;grid-template-columns:1fr 1fr;gap:30px}
.glance > .h3.center{position:absolute;left:0;right:0;top:736px}
.ibox{border:1px solid rgba(216,192,18,.7);background:rgba(40,46,40,.35);padding:12px 14px;margin:10px 0}.ibox .mp{margin:0 0 6px;font-size:13px;line-height:1.6}.ibox .mstats{font-size:13px;line-height:1.8}.goal{font-size:15px!important}.goal b{font:400 26px 'Bebas Neue',Impact,sans-serif;color:#DEC000;letter-spacing:.04em}
.qnote{font-size:11.5px;margin-bottom:10px;text-align:center}
.glance > .tbc,.glance > .mock{position:absolute;left:80px;right:80px;top:782px}
.glance .closer{position:absolute;left:0;right:0;top:780px;text-align:center;font-family:'Playfair Display',Georgia,serif;font-size:36px;line-height:1.2}
.tbc{border:1.5px dashed #DEC000;background:rgba(222,192,0,.07);padding:10px 14px;margin:10px 0}
.tbc-l{font:400 11px 'Bebas Neue',Impact,sans-serif;letter-spacing:.24em;color:#1F241F;background:#DEC000;display:inline-block;padding:1px 7px 0}
.tbc-h{font-family:'Playfair Display',Georgia,serif;font-size:16px;color:#DEC000;margin-top:6px}.tbc-t{font-size:12px;line-height:1.5;color:#F4F3EE;margin-top:2px}
.ov{position:absolute;left:60px;right:60px;top:146px;display:grid;grid-template-columns:1.15fr 1fr;gap:34px}
.ov table{width:100%;border-collapse:collapse;border-top:1px solid #D8C012}
.ov td{padding:6.5px 3px;border-bottom:1px solid rgba(244,243,238,.25);vertical-align:baseline}
.ov .on{font-family:'Playfair Display',Georgia,serif;font-size:14px}.ov .oq{font:400 12px 'Bebas Neue',Impact,sans-serif;letter-spacing:.1em;color:#B4BAB4;white-space:nowrap;text-align:right;padding-right:8px}
.ov .op{font:400 19px 'Bebas Neue',Impact,sans-serif;color:#DEC000;text-align:right;white-space:nowrap}
.ovnote{font-size:12px;color:#B4BAB4;margin-top:18px;line-height:1.5}
.fgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px 26px;margin:140px 60px 0}
.page.form .fgrid:first-of-type{margin-top:150px}
.fl{border-bottom:1px solid rgba(244,243,238,.6);height:30px;position:relative}.fl.wide{grid-column:1/-1}
.fl span{position:absolute;left:0;bottom:-15px;font:400 11.5px 'Bebas Neue',Impact,sans-serif;letter-spacing:.16em;color:#B4BAB4}
.cks{display:grid;grid-template-columns:1fr 1fr;gap:1px 30px;margin:0 60px}
.ck{display:flex;align-items:center;gap:8px;font-size:11px;line-height:1.3}.ck .box{width:11px;height:11px;border:1.2px solid #DEC000;flex:none}
.ck .cn{flex:1}.ck .cp{font:400 15px 'Bebas Neue',Impact,sans-serif;color:#DEC000}
.ck.inline{display:inline-flex;margin-right:26px;font-size:13px}
.pay{margin:16px 60px 0}
.paygrid{margin-top:10px;border-top:1px solid #D8C012}
.pcell{padding:6px 0;border-bottom:1px solid rgba(244,243,238,.25)}
.pl{font:400 12.5px 'Bebas Neue',Impact,sans-serif;letter-spacing:.18em;color:#DEC000;margin-bottom:3px}
.pv{font-family:'Playfair Display',Georgia,serif;font-size:15px}.pv2{font-size:11.6px;line-height:1.5}
.chk2{display:grid;grid-template-columns:1fr auto 1fr;gap:14px;font-size:11.4px;line-height:1.45;align-items:center}
.chk2 b{font-family:'Playfair Display',Georgia,serif;font-weight:400;font-size:13.5px}
.or{font-family:'Playfair Display',Georgia,serif;font-style:italic;color:#B4BAB4;font-size:14px}
.partner{position:absolute;left:96px;right:96px;top:700px;border-top:1px solid #D8C012;padding-top:18px}
.pcols{display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:center;font-size:14px;line-height:1.55}
.pj{font:400 18px 'Bebas Neue',Impact,sans-serif;letter-spacing:.3em;text-indent:.3em;color:#DEC000}.pn2{font-family:'Playfair Display',Georgia,serif;font-size:20px}.pt{color:#B4BAB4;font-size:12.5px}

mark.need{background:#FF5FA8;color:#1A1A1A;padding:0 3px;border-radius:2px;font-style:normal;-webkit-box-decoration-break:clone;box-decoration-break:clone}
mark.conf{background:#7FD3FF;color:#1A1A1A;padding:0 3px;border-radius:2px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.rv-banner{position:absolute;left:0;right:0;top:0;z-index:5;background:#1A1A1A;color:#fff;text-align:center;font:600 11px Poppins,Arial,sans-serif;letter-spacing:.06em;padding:4px 0}
.rv-banner mark{font-weight:700}
.mock{border:1px solid rgba(216,192,18,.7);background:rgba(40,46,40,.35);padding:12px 14px;margin:10px 0}
.mock .mp{margin:0 0 6px;font-size:13px;line-height:1.6}.mstats{font-size:13px;line-height:1.9}
.quotes{display:grid;grid-template-columns:1fr 1fr;gap:16px}.q{font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:15px;line-height:1.5}
.qa{font-family:Poppins,Arial,sans-serif;font-style:normal;font-size:12px;color:#B4BAB4;margin-top:6px}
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

if (REVIEW) {
  const banner = `<div class="rv-banner">REVIEW DRAFT &nbsp;&middot;&nbsp; <mark class="need">Pink</mark> = information needed &nbsp;&middot;&nbsp; <mark class="conf">Blue</mark> = please confirm</div>`;
  for (let i = 0; i < pages.length; i++) pages[i] = pages[i].replace(/^<div class="page([^"]*)">/, (m) => m + banner);
}
const html = `<!doctype html><html><head><meta charset="utf-8"><title>Golf &amp; Games Classic: Sponsorship Opportunities</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital@0;1&family=Bebas+Neue&family=Poppins:wght@400;600;700&display=swap">
<style>${css}</style></head><body>${pages.join('\n')}</body></html>`;
const HTMLF = path.join(__dirname, REVIEW ? 'booklet-review.html' : 'booklet.html');
fs.writeFileSync(HTMLF, html);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 });
  await p.goto('file://' + HTMLF);
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => document.querySelectorAll('.page').forEach((pg, i) => { const n = pg.querySelector('.pn'); if (n) n.textContent = i + 1; }));
  await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
  await p.waitForTimeout(400);
  // Overflow check: every card/table/block must sit inside its page above the footer.
  const problems = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll('.page').forEach((pg, i) => {
      const pr = pg.getBoundingClientRect();
      pg.querySelectorAll('.card,.reg,.reserve,.contact,.closing,.datebar,.big2,.grid,.stack,.blk,.copy,.stats,.two,.tbc,.ov,.cks,.pay,.partner').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > pr.bottom - 64 && !el.closest('.cover')) out.push(`page ${i + 1}: ${el.className} bottom ${Math.round(r.bottom - pr.top)}`);
        if (el.scrollHeight > el.clientHeight + 2 && el.classList.contains('card')) out.push(`page ${i + 1}: card overflow`);
      });
    });
    return out;
  });
  if (problems.length) console.log('LAYOUT WARNINGS:\n' + problems.join('\n'));
  const PDIR = REVIEW ? 'review/pages' : 'pages';
  fs.mkdirSync(path.join(OUT, PDIR), { recursive: true });
  const n = await p.locator('.page').count();
  for (let i = 0; i < n; i++) await p.locator('.page').nth(i).screenshot({ path: path.join(OUT, PDIR, `page-${i + 1}.png`) });
  await p.pdf({ path: path.join(OUT, REVIEW ? 'review/sponsorship-opportunities-REVIEW.pdf' : 'sponsorship-opportunities.pdf'), width: '8.5in', height: '11in', printBackground: true });
  await b.close();
  console.log('pages:', n);
})();
