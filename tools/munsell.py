# python3 tools/munsell.py colors.csv    converts the munsell column to sRGB and compares it with the canonical column. --write fills the column in.
# Needs: pip install colour-science
import csv, sys, warnings
warnings.filterwarnings('ignore')
import colour
white = colour.CCS_ILLUMINANTS['CIE 1931 2 Degree Standard Observer']['C']
def srgb(munsell):  # renotation data -> xyY under illuminant C -> D65 by Bradford -> sRGB, each channel cut to 0-1
    rgb = colour.XYZ_to_sRGB(colour.xyY_to_XYZ(colour.munsell_colour_to_xyY(munsell)), illuminant=white, chromatic_adaptation_transform='Bradford')
    return '#' + ''.join('%02X' % round(255 * min(1, max(0, c))) for c in rgb), bool((rgb < -.002).any() or (rgb > 1.002).any())
path, write = sys.argv[1], '--write' in sys.argv
rows = list(csv.DictReader(open(path, encoding='utf-8', newline=''))); wrong, outside = [], []
for r in rows:
    value, cut = srgb(r['munsell'])
    if cut: outside.append(r['name'])
    if r['canonical'] != value: wrong.append(f"{r['name']}: {r['canonical']} -> {value}"); r['canonical'] = value
if write:
    with open(path, 'w', encoding='utf-8', newline='') as f: w = csv.DictWriter(f, rows[0].keys(), lineterminator='\n'); w.writeheader(); w.writerows(rows)
print(*wrong, f'{len(rows)} names, {len(wrong)} {"written" if write else "differ"}, {len(outside)} outside sRGB: {" ".join(outside)}', sep='\n'); sys.exit(bool(wrong) and not write)
