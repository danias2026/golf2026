// Builds website/golf/index.html: the Golf & Games Classic page design for marjcc.org/golf.
// Prices, quantities and benefits come from ../../../sponsorship/src/levels.json (same data as the sponsorship package).
// Usage: node src/build.js   (then node src/render.js for previews)
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../sponsorship/src/levels.json'), 'utf8'));
const ST = JSON.parse(fs.readFileSync(path.join(__dirname, 'status.json'), 'utf8'));
const SOLD = new Set(ST.soldOut || []);

// Two separate links. The sponsorship link is confirmed; replace REGISTER with the registration form link when there is one.
const SPONSOR = 'https://JCCAventura.givingfuel.com/golf-and-games-classic';
const REGISTER = 'https://JCCAventura.givingfuel.com/golf-and-games-classic';
const GIVE = SPONSOR;
const PDF = 'assets/golf-and-games-classic-2027-sponsorship-package.pdf';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => '$' + Number(n).toLocaleString('en-US');
const EVENT = '<span class="nowrap">Golf&nbsp;&amp;&nbsp;Games&nbsp;Classic</span>';
const nb = (s) => esc(s).replace(/Golf &amp; Games Classic/g, EVENT);
const regs = (r) => { const m = String(r ?? '').match(/^(\d+)\s*\((.+)\)$/); if (m) return `${m[1]} registrations (${m[2].toLowerCase()})`; return r && String(r) !== '0' ? `${r} registrations` : ''; };

// Sponsorship cards (accordion of benefits). Signature levels are shown first and larger.
const signature = ['Title Sponsor', 'Shirt Sponsor', 'Presenting Sponsors'];
const sCard = (s, kind) => {
  const tags = [s.qty ? `${s.qty} available` : '', regs(s.registrations) ? 'Includes ' + regs(s.registrations) : ''].filter(Boolean);
  return `<article class="sp ${signature.includes(s.name) ? 'sig' : ''}${SOLD.has(s.name) ? ' is-sold' : ''}" data-kind="${kind}" data-price="${s.price}">
    <div class="sp-top"><h4>${nb(s.name)}</h4><div class="sp-price">${money(s.price)}</div></div>
    ${SOLD.has(s.name) ? '<p class="sold">Sold out</p>' : ''}
    ${tags.length ? `<p class="sp-tags">${tags.map(esc).join(' &middot; ')}</p>` : ''}
    <details${signature.includes(s.name) ? ' open' : ''}><summary>Benefits <span aria-hidden="true">(${s.benefits.length})</span></summary>
      <ul>${s.benefits.map((b) => `<li>${nb(b)}</li>`).join('')}</ul></details>
    ${SOLD.has(s.name) ? '' : `<a class="sp-cta" href="${SPONSOR}" target="_blank" rel="noopener">Become a sponsor <span aria-hidden="true">&rarr;</span></a>`}
  </article>`;
};
const golf = [...D.golf].sort((a, b) => b.price - a.price);
const sponsorCards = golf.map((s) => sCard(s, 'golf')).join('') + D.mahjong.map((s) => sCard(s, 'mahjong')).join('');

const regCards = D.registration.map((r) => {
  const [game, ...rest] = r.name.split(' · ');
  return `<article class="reg">
    <p class="reg-game">${esc(game)}</p><h4>${esc(rest.join(' · '))}</h4>
    <div class="reg-price">${money(r.price)}</div>
    <p class="reg-meta">${Number(r.players)} player${Number(r.players) === 1 ? '' : 's'}${r.includes ? ' &middot; ' + esc(r.includes) : ''}</p>
    <a class="btn btn-sm" href="${REGISTER}" target="_blank" rel="noopener">Register</a>
  </article>`;
}).join('');

const faq = [
  ['When and where is the tournament?', 'Friday, March 12, 2027 at the Miami Beach Golf Club. Schedule and times are coming soon.'],
  ['Who is playing?', 'Team MARJCC vs. Team MBJCC. Golfers compete on the course (may the best team win!) and mahjong players gather at the game tables (everyone plays together!).'],
  ['Where do the proceeds go?', 'Proceeds benefit the Security Operating Expenses at the MARJCC &amp; the MBJCC, ensuring the safety and security of both of our communities. Our goal is $100,000.'],
  ['What does a golf foursome include?', 'Registration for 4 golfers and a golf cart sign with your name or logo.'],
  ['How do I pay?', `Online, using the <a href="${REGISTER}" target="_blank" rel="noopener">Register</a> or <a href="${SPONSOR}" target="_blank" rel="noopener">Become a Sponsor</a> buttons, or by check to the Michael-Ann Russell JCC or The Galbut Family Miami Beach JCC (mailing addresses below).`],
  ['When are sponsor logos due?', 'Please send your logo (vector or high-resolution) to the MARJCC Marketing team by February 28, 2027 so we have time to order the signs.'],
];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Golf &amp; Games Classic 2027 | MARJCC vs. MBJCC</title>
<meta name="description" content="Two JCCs. One tournament. One friendly rivalry. The Golf & Games Classic: golf and mahjong, Friday, March 12, 2027 at the Miami Beach Golf Club. Register or sponsor today.">
<meta property="og:title" content="Golf & Games Classic 2027: MARJCC vs. MBJCC">
<meta property="og:description" content="Golf & mahjong, Friday, March 12, 2027 at the Miami Beach Golf Club. Register or sponsor today.">
<meta property="og:image" content="og-image.png">
<link rel="icon" href="assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital@0;1&family=Bebas+Neue&family=Poppins:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<nav class="nav" aria-label="Page">
  <div class="nav-in">
    <a class="nav-brand" href="#top" aria-label="Golf &amp; Games Classic, back to top"><img src="assets/golf-games-classic-wordmark.svg" alt="" width="120" height="30"></a>
    <ul class="nav-links">
      <li><a href="#about">About</a></li><li><a href="#impact">Impact</a></li><li><a href="#the-day">The Day</a></li><li><a href="#register">Register</a></li>
      <li><a href="#sponsor">Sponsor</a></li><li><a href="#faq">FAQ</a></li><li><a href="#contact">Contact</a></li>
    </ul>
    <div class="nav-ctas"><a class="btn btn-gold nav-cta" href="${REGISTER}" target="_blank" rel="noopener">Register</a><a class="btn nav-cta" href="${SPONSOR}" target="_blank" rel="noopener">Sponsor</a></div>
  </div>
</nav>

<main id="main">
<!-- HERO -->
<header class="hero" id="top">
  <div class="frame" aria-hidden="true"></div>
  <div class="hero-logos"><img src="assets/marjcc-white.png" alt="Michael-Ann Russell JCC" class="lg-mar"><img src="assets/mbjcc-white.png" alt="The Galbut Family Miami Beach JCC" class="lg-mb"></div>
  <p class="caps kicker">Two JCCs. One Tournament.</p>
  <h1 class="wordmark"><img src="assets/golf-games-classic-wordmark.svg" alt="Golf &amp; Games Classic" width="640" height="161"></h1>
  <p class="caps vs">MARJCC <span class="gold">vs.</span> MBJCC</p>
  <p class="caps games"><span>Golf</span><span aria-hidden="true">&bull;</span><span>Mahjong</span></p>
  <img class="hero-photo" src="assets/event-photo-faded.png" alt="Golf clubs crossed behind a golf ball, with mahjong tiles on both sides" width="1068" height="640">
  <p class="caps date">Friday <span aria-hidden="true">|</span> March 12, 2027</p>
  <p class="caps venue">Miami Beach Golf Club</p>
  <div class="hero-cta">
    <a class="btn btn-gold" href="${REGISTER}" target="_blank" rel="noopener">Register</a>
    <a class="btn" href="${SPONSOR}" target="_blank" rel="noopener">Become a Sponsor</a>
    <a class="btn btn-ghost" href="assets/golf-games-classic-2027.ics" download>Add to calendar</a>
  </div>
</header>

<!-- QUICK FACTS -->
<section class="facts" aria-label="Key facts">
  <div><span class="caps">Date</span><strong>Fri, March 12, 2027</strong></div>
  <div><span class="caps">Where</span><strong>Miami Beach Golf Club</strong></div>
  <div><span class="caps">Games</span><strong>Golf &amp; Mahjong</strong></div>
  <div><span class="caps">Goal</span><strong>$100,000</strong></div>
</section>

<!-- ABOUT -->
<section class="sec" id="about" aria-labelledby="about-h">
  <p class="caps eyebrow">About the Classic</p>
  <h2 id="about-h">Swing for Good: <em>Tee Up, Hit, and Make a Difference!</em></h2>
  <div class="two">
    <div class="prose">
      <p>The ${EVENT} is a joint celebration hosted by the Michael-Ann Russell JCC and The Galbut Family Miami Beach JCC at the Miami Beach Golf Club. It unites both communities on the course and at the game tables, all in support of the programs that make each of our JCCs thrive.</p>
      <p>On Friday, March 12, 2027, Team MARJCC takes on Team MBJCC.</p>
    </div>
    <div class="games-cards">
      <div class="gcard"><p class="caps gold">Golf</p><p class="serif">May the best team win!</p><p class="small">120 golfers expected</p></div>
      <div class="gcard"><p class="caps gold">Mahjong</p><p class="serif">Everyone plays together!</p><p class="small">80 mahjong players expected</p></div>
    </div>
  </div>
</section>

<!-- IMPACT -->
<section class="sec band" id="impact" aria-labelledby="impact-h">
  <p class="caps eyebrow">Your Impact</p>
  <h2 id="impact-h">Keeping both of our communities safe</h2>
  <div class="impact">
    <p class="lead">Proceeds from the event will benefit the Security Operating Expenses at the MARJCC &amp; the MBJCC, ensuring the safety and security of both of our communities.</p>
    <div class="goal"><span class="caps">Our goal</span><strong>$100,000</strong></div>
  </div>
  <p class="history">Over the years, we have welcomed thousands of participants and raised support for multiple causes such as Parkinson&rsquo;s, scholarships for special needs camps, and security.</p>
</section>

<!-- THE DAY -->
<section class="sec" id="the-day" aria-labelledby="day-h">
  <p class="caps eyebrow">What you need to know</p>
  <h2 id="day-h">The Day</h2>
  <div class="day">
    <div class="dcard"><p class="caps gold">Date &amp; time</p><p class="serif big">Friday, March 12, 2027</p><p>Schedule and tee times coming soon.</p></div>
    <div class="dcard"><p class="caps gold">Location</p><p class="serif big">Miami Beach Golf Club</p><p>Golf on the course; mahjong at the game tables.</p></div>
    <div class="dcard"><p class="caps gold">Golf tournament format</p><ul class="ticks"><li>4-Person Scramble Format (Men/Women)</li><li>2 Flights Determined by Handicap</li><li>Champion and Runner-Up Trophies in Each Flight</li></ul></div>
    <div class="dcard"><p class="caps gold">Tournament committee</p>${(ST.committee || []).length ? `<ul class="ticks">${ST.committee.map((c) => `<li><strong>${esc(c.role)}:</strong> ${esc(c.names)}</li>`).join('')}</ul>` : '<p>Committee chairs coming soon.</p>'}</div>
  </div>
  <p class="soon">More details and sponsorship information coming soon!</p>
</section>

<!-- REGISTER -->
<section class="sec" id="register" aria-labelledby="register-h">
  <p class="caps eyebrow">Play in the tournament</p>
  <h2 id="register-h">Registration</h2>
  <div class="regs">${regCards}</div>
</section>

<!-- SPONSOR -->
<section class="sec" id="sponsor" aria-labelledby="sponsor-h">
  <p class="caps eyebrow">Sponsorship opportunities</p>
  <h2 id="sponsor-h">Become a Sponsor</h2>
  <p class="intro">${D.golf.length + D.mahjong.length} ways to put your name in front of two JCC communities, from ${money(Math.min(...[...D.golf, ...D.mahjong].map((x) => x.price)))} to ${money(Math.max(...[...D.golf, ...D.mahjong].map((x) => x.price)))}. Many sponsorships include golf foursomes or mahjong tables for your guests.</p>
  <div class="sp-tools">
    <div class="filters" role="group" aria-label="Show sponsorships">
      <button type="button" class="chip on" data-f="all" aria-pressed="true">All</button>
      <button type="button" class="chip" data-f="golf" aria-pressed="false">Golf</button>
      <button type="button" class="chip" data-f="mahjong" aria-pressed="false">Mahjong</button>
      <button type="button" class="chip" data-f="u5000" aria-pressed="false">Under $5,000</button>
    </div>
    <a class="btn btn-ghost btn-sm" href="${PDF}" target="_blank" rel="noopener">Download the sponsorship package (PDF)</a>
  </div>
  <div class="sps">${sponsorCards}</div>
  <p class="note">Sponsor logos are due to the MARJCC Marketing team by <strong>February 28, 2027</strong> so we have time to order the signs.</p>
  <div class="center"><a class="btn btn-gold" href="${SPONSOR}" target="_blank" rel="noopener">Become a sponsor</a></div>
</section>

<!-- OUR SPONSORS -->
<section class="sec" id="our-sponsors" aria-labelledby="ours-h">
  <p class="caps eyebrow">Thank you</p>
  <h2 id="ours-h">Our Sponsors</h2>
  <div class="wall">${(ST.sponsors || []).map((x) => `<div class="tile"><img src="assets/sponsors/${esc(x.file)}" alt="${esc(x.name)}"></div>`).join('')}
    ${Array.from({ length: Math.max(0, 4 - (ST.sponsors || []).length) }, () => `<a class="tile empty" href="${SPONSOR}" target="_blank" rel="noopener"><span>Your logo here</span><small>Become a sponsor</small></a>`).join('')}</div>
</section>

<!-- TESTIMONIALS -->
<section class="sec band" aria-labelledby="quotes-h">
  <p class="caps eyebrow">Sponsor testimonials</p>
  <h2 id="quotes-h" class="sr">Sponsor testimonials</h2>
  <div class="quotes">
    <figure><blockquote>&ldquo;Supporting the ${EVENT} is an easy decision for us. It brings two communities together for a great day, and every dollar helps keep both of our JCCs safe.&rdquo;</blockquote><figcaption>Jason Morjain, Dragonfly Investments</figcaption></figure>
    <figure><blockquote>&ldquo;Few events give a sponsor this kind of visibility in front of people who truly care about their community. We are proud to stand with MARJCC and MBJCC.&rdquo;</blockquote><figcaption>Daniel Halberstein, PPM Capital LLC</figcaption></figure>
  </div>
</section>

<!-- PAY -->
<section class="sec" id="pay" aria-labelledby="pay-h">
  <p class="caps eyebrow">Payment</p>
  <h2 id="pay-h">How to Pay</h2>
  <div class="pay">
    <div class="paycard"><p class="caps gold">Online</p><p>Register to play or become a sponsor securely online.</p><div class="paybtns"><a class="btn btn-gold btn-sm" href="${REGISTER}" target="_blank" rel="noopener">Register</a><a class="btn btn-sm" href="${SPONSOR}" target="_blank" rel="noopener">Become a Sponsor</a></div></div>
    <div class="paycard"><p class="caps gold">By check</p><p>Make checks payable to either:</p>
      <div class="checks">
        <address><strong>Michael-Ann Russell JCC</strong><br>18900 NE 25th Avenue<br>North Miami Beach, FL 33180<br>Attn: Roxana Markus</address>
        <address><strong>The Galbut Family Miami Beach JCC</strong><br>4221 Pine Tree Dr<br>Miami Beach, FL 33140<br>Attn: Karen Sepsenwol</address>
      </div></div>
  </div>
</section>

<!-- FAQ -->
<section class="sec" id="faq" aria-labelledby="faq-h">
  <p class="caps eyebrow">Questions</p>
  <h2 id="faq-h">FAQ</h2>
  <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
</section>

<!-- CONTACT -->
<section class="sec band" id="contact" aria-labelledby="contact-h">
  <p class="caps eyebrow">Let&rsquo;s partner</p>
  <h2 id="contact-h">For more information, please contact</h2>
  <div class="contacts">
    <div class="person"><p class="caps gold">MARJCC</p><p class="name">Roxana Markus</p><p class="role">Chief Development Officer</p>
      <p><a href="mailto:RoxanaM@marjcc.org">RoxanaM@marjcc.org</a></p><p><a href="tel:+13059324200,189">305-932-4200 x189</a></p></div>
    <div class="person"><p class="caps gold">MBJCC</p><p class="name">Karen Sepsenwol</p><p class="role">Development Director</p>
      <p><a href="mailto:karen@mbjcc.org">karen@mbjcc.org</a></p><p><a href="tel:+13055343206,214">305-534-3206 x214</a></p></div>
  </div>
  <p class="closing serif">Two communities. <span class="gold">One unforgettable day!</span></p>
</section>
</main>

<footer class="foot">
  <p class="caps">${EVENT} &nbsp;&bull;&nbsp; Miami Beach Golf Club &nbsp;&bull;&nbsp; March 12, 2027</p>
  <p class="addr">MARJCC &middot; 18900 NE 25th Avenue, North Miami Beach, FL 33180 &nbsp;|&nbsp; MBJCC &middot; 4221 Pine Tree Dr, Miami Beach, FL 33140</p>
  <img src="assets/gmjf-logo-white.png" alt="Greater Miami Jewish Federation" class="gmjf">
</footer>

<div class="mobile-cta"><a class="btn btn-gold" href="${REGISTER}" target="_blank" rel="noopener">Register</a><a class="btn btn-dark" href="${SPONSOR}" target="_blank" rel="noopener">Sponsor</a></div>
<script src="main.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log('built index.html with', D.golf.length + D.mahjong.length, 'sponsorships and', D.registration.length, 'registration options');
