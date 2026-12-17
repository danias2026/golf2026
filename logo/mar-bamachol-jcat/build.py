"""Build the MAR | BAMACHOL & JCAT combined logo.

Every letter and the star are traced straight from the two original logo
files in src/ (no retyping, no substitute font): the pixels are cut out,
upscaled and vectorised with potrace, then placed in a new layout.

  MAR + rule ...... src/mar-jcat-original.png
  JCAT ............ src/mar-jcat-original.png
  BAMACHOL, "|" ... src/mar-bamachol-original.png
  "+" ............. built from the letters' own stem thickness
  "&" ............. NOT in either original (see README) - Bebas Neue,
                    thickened to the letters' stem weight, as a stand-in

Run:  python3 build.py   (needs: pillow numpy potracer fonttools playwright)
"""
import os
import numpy as np
from PIL import Image
import potrace
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "src")
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
UP = 4  # upscale before tracing, for smooth edges


def mask(path):
    return np.array(Image.open(path).convert("RGBA"))[..., 3]


def trace(alpha, keep):
    """alpha: uint8 array, keep: bool array of pixels belonging to the piece.
    Returns (svg path d, (x0, y0, x1, y1) bbox in source pixels)."""
    a = np.where(keep, alpha, 0).astype(np.uint8)
    ys, xs = np.where(a > 128)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    pad = 2
    crop = a[y0 - pad:y1 + pad, x0 - pad:x1 + pad]
    big = Image.fromarray(crop).resize((crop.shape[1] * UP, crop.shape[0] * UP), Image.LANCZOS)
    bm = potrace.Bitmap(np.array(big) <= 127)
    plist = bm.trace(turdsize=8, alphamax=0.55, opticurve=True, opttolerance=0.2)
    ox, oy = x0 - pad, y0 - pad

    def p(pt):
        return f"{pt.x / UP + ox:.3f},{pt.y / UP + oy:.3f}"

    d = []
    for curve in plist:
        d.append("M" + p(curve.start_point))
        for seg in curve.segments:
            if seg.is_corner:
                d.append("L" + p(seg.c) + "L" + p(seg.end_point))
            else:
                d.append("C" + p(seg.c1) + " " + p(seg.c2) + " " + p(seg.end_point))
        d.append("Z")
    return "".join(d), (x0, y0, x1, y1)


# ---------- cut the pieces out of the originals ----------
a1 = mask(os.path.join(SRC, "mar-jcat-original.png"))      # 1080x1080
a2 = mask(os.path.join(SRC, "mar-bamachol-original.png"))  # 672x131
H1, W1 = a1.shape
yy, xx = np.mgrid[0:H1, 0:W1]

# star tip pokes below the rule into the JCAT row (x 498-510, y 558-566)
tip = (yy >= 561) & (yy <= 566) & (xx >= 496) & (xx <= 512)
star_l = 485 + (yy - 531) * 0.75  # star edges interpolated across the rule rows
star_r = 524 - (yy - 531) * 0.75
rule_only = (yy >= 532) & (yy <= 534) & ((xx < np.floor(star_l)) | (xx > np.ceil(star_r)))  # rule redrawn as one clean bar
top_keep = ((yy < 561) | tip) & ~rule_only
jcat_keep = (yy >= 561) & ~tip
top_d, top_bb = trace(a1, top_keep)
jcat_d, jcat_bb = trace(a1, jcat_keep)

H2, W2 = a2.shape
yy2, xx2 = np.mgrid[0:H2, 0:W2]
bam_d, bam_bb = trace(a2, xx2 >= 260)

# reference measurements (source pixels)
RULE_Y0, RULE_Y1 = 532, 535                # rule rows in original 1
DIV = dict(x=238, w=1, y0=30, y1=101)      # the "|" in original 2

# check JCAT cap from the data
col = np.where(a1[561:, 610] > 128)[0] + 561
JCAT_CAP = (int(col.min()), int(col.max()) + 1)  # T stem column
colb = np.where(a2[:, 278] > 128)[0]
BAM_CAP = (int(colb.min()), int(colb.max()) + 1)  # B stem column
print("caps", JCAT_CAP, BAM_CAP)
GAP_RATIO = 33 / (BAM_CAP[1] - BAM_CAP[0])   # space around "|" in original 2
STEM_RATIO = 16 / (BAM_CAP[1] - BAM_CAP[0])  # B stem width / cap height

# ---------- the "&" (stand-in, see README) ----------
font = TTFont(os.path.join(HERE, "..", "wordmark", "src", "BebasNeue-Regular.ttf"))
gs = font.getGlyphSet()
amp_name = font.getBestCmap()[ord("&")]
pen = SVGPathPen(gs)
gs[amp_name].draw(pen)
bp = BoundsPen(gs)
gs[amp_name].draw(bp)
amp_bounds = bp.bounds  # font units, y up
cap_units = font["OS/2"].sCapHeight


def build(sep, mar_scale=0.62, name=None):
    CAP = 100.0  # bottom-row cap height in output units
    sb = CAP / (BAM_CAP[1] - BAM_CAP[0])
    sj = CAP / (JCAT_CAP[1] - JCAT_CAP[0])
    gap = GAP_RATIO * CAP
    stem = STEM_RATIO * CAP

    bam_w = (bam_bb[2] - bam_bb[0]) * sb
    jcat_w = (jcat_bb[2] - jcat_bb[0]) * sj

    if sep == "|":
        sep_w = DIV["w"] * sb
    elif sep == "+":
        sep_w = CAP * 0.62
    else:  # &
        sep_w = (amp_bounds[2] - amp_bounds[0]) * (CAP / cap_units) + stem * 0.35
    row_w = bam_w + gap + sep_w + gap + jcat_w

    # top block: MAR is centred, the rule spans the full row
    top_w_src = top_bb[2] - top_bb[0]
    st = row_w * mar_scale / top_w_src
    mar_w = top_w_src * st
    mar_x = (row_w - mar_w) / 2
    rule_t = (RULE_Y1 - RULE_Y0) * st
    rule_y = (RULE_Y0 - top_bb[1]) * st
    tip_bottom = (top_bb[3] - top_bb[1]) * st
    gap_below = 0.30 * CAP
    row_top = tip_bottom + gap_below

    parts = []
    # MAR (includes its own piece of rule; we extend the rule to full width)
    parts.append(f'<path transform="translate({mar_x:.3f},0) scale({st:.5f}) '
                 f'translate({-top_bb[0]},{-top_bb[1]})" d="{top_d}"/>')
    parts.append(f'<rect x="0" y="{rule_y:.3f}" width="{row_w:.3f}" height="{rule_t:.3f}"/>')

    x = 0.0
    parts.append(f'<path transform="translate({x:.3f},{row_top - (BAM_CAP[0] - bam_bb[1]) * sb:.3f}) '
                 f'scale({sb:.5f}) translate({-bam_bb[0]},{-bam_bb[1]})" d="{bam_d}"/>')
    x += bam_w + gap
    if sep == "|":
        dy0 = (DIV["y0"] - BAM_CAP[0]) * sb
        parts.append(f'<rect x="{x:.3f}" y="{row_top + dy0:.3f}" width="{sep_w:.3f}" '
                     f'height="{(DIV["y1"] - DIV["y0"]) * sb:.3f}"/>')
    elif sep == "+":
        cx, cy = x + sep_w / 2, row_top + CAP / 2
        h = sep_w / 2
        parts.append(f'<rect x="{cx - h:.3f}" y="{cy - stem / 2:.3f}" width="{2 * h:.3f}" height="{stem:.3f}"/>')
        parts.append(f'<rect x="{cx - stem / 2:.3f}" y="{cy - h:.3f}" width="{stem:.3f}" height="{2 * h:.3f}"/>')
    else:
        sw = stem * 0.35  # thicken Bebas to the letters' stem weight
        k = (CAP - sw) / (amp_bounds[3] - amp_bounds[1])
        tx = x + sw / 2 - amp_bounds[0] * k
        ty = row_top + CAP - sw / 2 + amp_bounds[1] * k
        parts.append(f'<path transform="translate({tx:.3f},{ty:.3f}) scale({k:.5f},{-k:.5f})" '
                     f'stroke="currentColor" stroke-width="{sw / k:.2f}" stroke-linejoin="miter" '
                     f'd="{pen.getCommands()}"/>')
    x += sep_w + gap
    parts.append(f'<path transform="translate({x:.3f},{row_top - (JCAT_CAP[0] - jcat_bb[1]) * sj:.3f}) '
                 f'scale({sj:.5f}) translate({-jcat_bb[0]},{-jcat_bb[1]})" d="{jcat_d}"/>')

    total_h = row_top + CAP + 0.04 * CAP  # J/C/O overshoot
    m = 0.12 * row_w
    vb = f"{-m:.2f} {-m:.2f} {row_w + 2 * m:.2f} {total_h + 2 * m:.2f}"
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" color="#000" fill="currentColor">'
           + "".join(parts) + "</svg>")
    return svg, (row_w + 2 * m, total_h + 2 * m)


variants = {
    "mar-bamachol-and-jcat": "&",
    "mar-bamachol-plus-jcat": "+",
    "mar-bamachol-bar-jcat": "|",
}
results = {}
for name, sep in variants.items():
    svg, size = build(sep)
    for color, suffix in (("#000", "black"), ("#fff", "white")):
        s = svg.replace('color="#000"', f'color="{color}"')
        with open(os.path.join(OUT, f"{name}-{suffix}.svg"), "w") as f:
            f.write(s)
    results[name] = size
print(results)
