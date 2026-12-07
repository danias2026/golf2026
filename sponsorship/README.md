# Sponsorship Opportunities booklet

12-page US Letter sponsorship package in the green-felt design, built from `Golf_and_Games_Sponsorship_Levels_2026.xlsx`.

- `sponsorship-opportunities.pdf`: print/email PDF (vector text, fonts embedded, felt at 300 dpi). 12 pages, so it can be printed as a saddle-stitched booklet.
- `pages/page-1.png` … `page-12.png`: page images (1632 × 2112) for email or social.
- `contact-sheet.png`: all pages at a glance.

Pages: 1 cover · 2 about + why sponsor · 3 at a glance, audience, impact, testimonials · 4 all sponsorships at a glance · 5 Title and Shirt · 6–9 golf, then mahjong · 10 registration · 11 sponsor commitment form · 12 let's partner (contacts) + GMJF.

Gold dashed "To confirm" boxes mark facts still needed: audience numbers, what sponsorship supports, past tournaments, testimonials, payment details. Fill them in `src/build.js` (search for `tbc(`).

## Updating
1. Edit the levels in `src/levels.json` (or re-extract from the spreadsheet).
2. Run `node src/build.js`. It rebuilds the PDF and PNGs, and fails if any golf sponsorship is left off a page.

## Notes
- The photo is the temporary placeholder; replace `assets/event-photo-faded.png` once the licensed stock photo arrives (the fade is baked into the PNG so the PDF keeps it).
- Prices, quantities, registrations and benefits are exactly as in the spreadsheet.

## Review copy for Roxana
`REVIEW=1 node src/build.js` builds `review/sponsorship-opportunities-REVIEW.pdf`: the same package with sample text in place of missing information. Pink highlights = information needed; blue = please confirm. Every page carries a legend banner. Do not send this version to sponsors.
