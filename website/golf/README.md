# Golf & Games Classic 2027: page design for marjcc.org/golf

A design for the event page on the MARJCC website, in this year's green-felt brand. Nothing here changes the live website; hand it to whoever manages marjcc.org.

- `index.html`, `styles.css`, `main.js`, `assets/`: the page.
- `preview.html`: the same page as one self-contained file (open it in any browser).
- `preview-desktop.png`, `preview-mobile.png`: full-page screenshots.

## Sections
Sticky menu with a Register & Sponsor button · hero (flyer layout) with Register & Sponsor, Add to calendar, Google Calendar · key facts · About (Swing for Good) · Your Impact ($100,000 goal) · The Day (date, location, golf tournament format, committee) · Registration (4 options) · Become a Sponsor (24 levels, filters, benefits that expand, package PDF, logo deadline) · Our Sponsors (logo wall) · Testimonials · How to Pay (online + checks) · FAQ · Contacts · footer with GMJF last. On phones a Register & Sponsor button stays at the bottom of the screen.

## Updating
- Prices, quantities and benefits come from `../../sponsorship/src/levels.json` (same data as the sponsorship package).
- `src/status.json`: mark levels as sold out, add sponsor logos (files in `assets/sponsors/`), and list the tournament committee.
- Then run `node src/build.js && node src/preview.js && node src/render.js`.

## Links used
- Register and sponsor online: https://JCCAventura.givingfuel.com/golf-and-games-classic
- Last year's page used separate igfn.us forms for registering and sponsoring; this design uses the givingfuel link for both. Swap in separate links if there are any.
