"""Builds Figtree Round, ruby-ui's default font: Figtree with rounded corners and stroke ends.

Ported from the portfolio's scripts/round-figtree.py. The radius r is a fraction of each weight's
stem width. Composite glyphs (accented letters) keep referencing their rounded base glyphs.

ruby-ui sets in-between weights (450, 550, 650, 750), so those are cut from Figtree's variable
font with overlaps removed; the rest come from the static TTFs, as on the portfolio. Two methods:

- open: shrinks each glyph by r and grows it back with round joins. Gives true circular
  corners, but r must stay well under half a stem, or thin strokes vanish and Skia's
  stroker leaves inverted contours behind as holes.
- corner: cuts each outer corner back along both edges and bridges it with a curve. Each
  cut takes at most half of its edge, so it holds up at large radii, where stroke ends
  turn into near semicircles.

Needs: pip install fonttools skia-pathops brotli
Source: the fonts/ folder of https://github.com/erikdkennedy/figtree
Usage:
  python sketch/tools/round-figtree.py <figtree>/fonts projects/ui/fonts/figtree-round --radius 0.45 --method corner
"""

import argparse
import math
from pathlib import Path

import pathops
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import skPathFromGlyph
from fontTools.varLib.instancer import OverlapMode, instantiateVariableFont

# Weight → static TTF style, or None to cut it from the variable font.
WEIGHTS = {300: "Light", 400: "Regular", 450: None, 500: "Medium", 550: None, 600: "SemiBold",
           650: None, 700: "Bold", 750: None, 800: "ExtraBold", 900: "Black"}
FAMILY = "Figtree Round"


def stroked(path, radius):
    outline = pathops.Path(path)
    outline.stroke(radius * 2, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    # Round joins come out as conics, which boolean ops and TrueType can't hold.
    outline.convertConicsToQuads(0.25)
    return outline


def opened(path, radius):
    path = pathops.simplify(path, clockwise=True)
    shrunk = pathops.op(path, stroked(path, radius), pathops.PathOp.DIFFERENCE, clockwise=True)
    return pathops.op(shrunk, stroked(shrunk, radius), pathops.PathOp.UNION, clockwise=True)


# Turns of less than this many degrees count as smooth points, not corners.
CORNER_ANGLE = 15


def cornered(glyph, glyf, radius):
    coordinates, end_points, flags = glyph.getCoordinates(glyf)
    pen = TTGlyphPen(glyphSet=None)
    start = 0
    for end in end_points:
        points = [(*coordinates[i], flags[i] & 1) for i in range(start, end + 1)]
        start = end + 1
        rounded_points = []
        for i, (x, y, on_curve) in enumerate(points):
            before, after = points[i - 1], points[(i + 1) % len(points)]
            incoming = (x - before[0], y - before[1])
            outgoing = (after[0] - x, after[1] - y)
            length_in, length_out = math.hypot(*incoming), math.hypot(*outgoing)
            turn = 0
            if length_in and length_out:
                cosine = (incoming[0] * outgoing[0] + incoming[1] * outgoing[1]) / (length_in * length_out)
                turn = math.degrees(math.acos(max(-1, min(1, cosine))))
            # TrueType keeps the fill on the right of the path, so a right turn is an outer corner.
            right_turn = incoming[0] * outgoing[1] - incoming[1] * outgoing[0] < 0
            if not on_curve or turn < CORNER_ANGLE or not right_turn:
                rounded_points.append((x, y, on_curve))
                continue
            cut = min(radius, length_in / 2, length_out / 2)
            rounded_points += [
                (x - incoming[0] / length_in * cut, y - incoming[1] / length_in * cut, 1),
                (x, y, 0),
                (x + outgoing[0] / length_out * cut, y + outgoing[1] / length_out * cut, 1),
            ]
        draw_contour(pen, rounded_points)
    return pen.glyph()


def draw_contour(pen, points):
    first = next(i for i, point in enumerate(points) if point[2])
    points = points[first:] + points[:first]
    pen.moveTo(points[0][:2])
    off_curve = []
    for x, y, on_curve in points[1:] + points[:1]:
        if not on_curve:
            off_curve.append((x, y))
        elif off_curve:
            pen.qCurveTo(*off_curve, (x, y))
            off_curve = []
        else:
            pen.lineTo((x, y))
    if off_curve:
        pen.qCurveTo(*off_curve, points[0][:2])
    pen.closePath()


def tt_glyph(path):
    pen = TTGlyphPen(glyphSet=None)
    path.draw(Cu2QuPen(pen, max_err=1.0, reverse_direction=False))
    glyph = pen.glyph()
    glyph.recalcBounds(glyfTable=None)
    return glyph


def stem_width(font):
    glyph_set = font.getGlyphSet()
    name = font.getBestCmap()[ord("l")]
    bounds = skPathFromGlyph(name, glyph_set).bounds
    return bounds[2] - bounds[0]


def rename(font, style):
    full = f"{FAMILY} {style}"
    postscript = f"{FAMILY.replace(' ', '')}-{style.replace(' ', '')}"
    for record in font["name"].names:
        text = record.toUnicode()
        if record.nameID in (1, 16):
            record.string = text.replace("Figtree", FAMILY)
        elif record.nameID in (3, 4):
            record.string = full if record.nameID == 4 else f"{postscript};reazn"
        elif record.nameID == 6:
            record.string = postscript


def build(font, style, destination, radius, method):
    glyph_set = font.getGlyphSet()
    glyf, hmtx = font["glyf"], font["hmtx"]

    def rounded(name):
        if method == "corner":
            return cornered(glyf[name], glyf, radius)
        return tt_glyph(opened(skPathFromGlyph(name, glyph_set), radius))

    # Read every outline before writing, so no glyph is rounded twice.
    new_glyphs = {name: rounded(name) for name in font.getGlyphOrder() if glyf[name].numberOfContours > 0}
    for name, glyph in new_glyphs.items():
        glyph.recalcBounds(glyfTable=None)
        glyf[name] = glyph
        hmtx[name] = (hmtx[name][0], glyph.xMin)
    for name in font.getGlyphOrder():
        glyf[name].removeHinting()
    for table in ("fpgm", "prep", "cvt ", "hdmx", "LTSH", "VDMX"):
        if table in font:
            del font[table]

    rename(font, style)
    font.flavor = "woff2"
    font.save(destination)


def source(fonts_dir, weight, style):
    if style:
        return TTFont(fonts_dir / "ttf" / f"Figtree-{style}.ttf")
    variable = TTFont(fonts_dir / "variable" / "Figtree[wght].ttf")
    return instantiateVariableFont(variable, {"wght": weight}, overlap=OverlapMode.REMOVE)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("fonts_dir", type=Path, help="the fonts/ folder of the Figtree repository")
    parser.add_argument("out_dir", type=Path)
    parser.add_argument("--radius", type=float, default=0.2, help="corner radius as a fraction of the stem width")
    parser.add_argument("--method", choices=["open", "corner"], default="open")
    args = parser.parse_args()
    args.out_dir.mkdir(parents=True, exist_ok=True)
    for weight, style in WEIGHTS.items():
        font = source(args.fonts_dir, weight, style)
        radius = stem_width(font) * args.radius
        name = f"FigtreeRound-{weight}.woff2"
        build(font, style or str(weight), args.out_dir / name, radius, args.method)
        print(f"{name}: radius {radius:.0f}")


if __name__ == "__main__":
    main()
