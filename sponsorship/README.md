# Sponsorship Opportunities booklet

8-page US Letter booklet in the green-felt design, built from `Golf_and_Games_Sponsorship_Levels_2026.xlsx`.

- `sponsorship-opportunities.pdf`: print/email PDF (vector text, fonts embedded, felt at 300 dpi). 8 pages, so it can be printed as a saddle-stitched booklet.
- `pages/page-1.png` … `page-8.png`: page images (1632 × 2112) for email or social.
- `contact-sheet.png`: all pages at a glance.

Pages: 1 cover · 2 Title and Shirt sponsors · 3–6 golf sponsorships, then mahjong sponsorships · 7 registration fees and how to reserve · 8 back cover with contacts and GMJF.

## Updating
1. Edit the levels in `src/levels.json` (or re-extract from the spreadsheet).
2. Run `node src/build.js`. It rebuilds the PDF and PNGs, and fails if any golf sponsorship is left off a page.

## Notes
- The photo is the temporary placeholder; replace `assets/event-photo-faded.png` once the licensed stock photo arrives (the fade is baked into the PNG so the PDF keeps it).
- Prices, quantities, registrations and benefits are exactly as in the spreadsheet.
