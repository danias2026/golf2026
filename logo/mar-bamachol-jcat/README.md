# MAR — BAMACHOL + JCAT combined logo

Layout: MAR (larger) on top, centered → full-width rule → `BAMACHOL [separator] JCAT`.
Three separator options: `&`, `+`, `|`. Each comes in black and white, as SVG (vector) and 3000px transparent PNG, in `out/`.

## How the shapes were kept exact
Nothing was retyped. MAR, the star, the rule, JCAT, BAMACHOL and the `|` were cut out of the two original files in `src/` and traced to vectors (`build.py`). They were only scaled and moved, never redrawn.
- Bottom row: BAMACHOL and JCAT are scaled to the same cap height. Spacing around the separator matches the spacing around the `|` in the original BAMACHOL logo.
- `+` is made from two bars as thick as the letters' own stems.
- `&` does **not** appear in either original, so it is a stand-in. `out/` uses option B (a heavy upright &, squeezed to the letters' width and weight). All four options are in `out/ampersand-options/` and `ampersand-options.png`. To match exactly, send the original font file or a sample `&` from it.

Rebuild: `python3 build.py && node render.js`
