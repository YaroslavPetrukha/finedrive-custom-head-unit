#!/bin/sh
# Makes site/fonts/*.woff2 and site/fonts/fonts.css from the full OFL fonts. Needs: pip install fonttools brotli
#   site/tools/fonts.sh FOLDER            Manrope[wght].ttf, Unbounded[wght].ttf, NotoSansKR[wght].ttf from github.com/google/fonts
#   site/tools/fonts.sh --check [DIST]    fails when a built page has a letter that its fonts do not hold
# The Korean subsets hold only the letters in use: run again after changing Korean text, then --check.
set -e
exec python3 - "$(cd "$(dirname "$0")/../.." && pwd)" "$@" <<'PY'
import collections, html, pathlib, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from fontTools.ttLib import TTFont

root = pathlib.Path(sys.argv[1]); site = root / "site"; out = site / "fonts"
args = sys.argv[2:]
KOREAN = re.compile("[\u1100-\u11ff\u3000-\u303f\u3130-\u318f\uac00-\ud7a3]")


def read(*globs):
    return "".join(p.read_text("utf8") for g in globs for p in sorted(root.glob(g)) if "dist" not in p.relative_to(root).parts)


def cmap(*names):
    return {chr(c) for n in names for c in TTFont(out / n).getBestCmap()}


def check(dist):
    pages = sorted(p for p in dist.rglob("*") if p.suffix in (".html", ".js") and "demo" not in p.relative_to(dist).parts)
    if not any(p.suffix == ".html" for p in pages):
        sys.exit(f"No pages in {dist}: run node site/build.mjs first")
    text = cmap("manrope-latin.woff2", "manrope-cyrillic.woff2")
    fonts = {"ko": text | cmap("kr-page.woff2"), "": text | cmap("kr-used.woff2")}
    bad = 0
    for p in pages:
        s = p.read_text("utf8")
        # site.js holds the Korean demo, which takes the page file (see the end of site/src/home.css).
        ko = p.suffix == ".js" or re.search(r'<html[^>]*\blang="?ko', s)
        if p.suffix == ".html":
            s = re.sub(r"<(script|style)\b.*?</\1>|<!--.*?-->", " ", s, flags=re.S)
            s = html.unescape(re.sub(r"<[^>]+>", " ", s))
        lost = sorted({c for c in s if (KOREAN.match(c) or "\u0400" <= c <= "\u052f" or (p.suffix == ".html" and ord(c) > 160)) and c not in fonts["ko" if ko else ""]})
        if lost:
            bad += 1
            print(f"{p.relative_to(dist)}: no letter for {' '.join(f'{c} U+{ord(c):04X}' for c in lost)}")
    if bad:
        sys.exit("Fonts: letters missing. Run site/tools/fonts.sh FOLDER again, or add the sign to its list.")
    print(f"Fonts: every letter of {len(pages)} files is covered")


if args[:1] == ["--check"]:
    check(pathlib.Path(args[1]) if len(args) > 1 else site / "dist")
    sys.exit()
if len(args) != 1:
    sys.exit("Usage: site/tools/fonts.sh FOLDER | --check [DIST]")
src = pathlib.Path(args[0])

LATIN = "U+0020-007E,U+00A0-00FF,U+2010-2026,U+2032-2033,U+2190-2193,U+2212"
CYRILLIC = "U+0400-045F,U+0490-0491,U+02BC"
DISPLAY = "U+0020-007E,U+00A0,U+00AB,U+00B0,U+00B7,U+00BB,U+2013-2014,U+2018-201E,U+2026,U+2212"
KR = "U+3000-303F,U+3130-318F,U+AC00-D7A3"
korean = lambda s: "".join(sorted(set(KOREAN.findall(s)) | set("한국어")))
code = read("site/src/**/*", "site/lib/*.mjs", "site/build.mjs") if (site / "src").exists() else ""
# The 404 page is in English and links to the Korean page by its heading.
headings = "".join(re.findall(r"^# .*", read("content/ko/*.md"), re.M))
used = korean(code + headings + read("content/en/*.md", "content/uk/*.md", "site/strings/en.json", "site/strings/uk.json"))
page = korean(used + code + read("content/ko/*.md", "site/strings/ko.json", "site/media.json", "demo/*.js", "demo/strings/*.js", "demo/*.html") + "년월일요화수목금토")
JOBS = [  # family, source, weights in use, file, letters, unicode-range
    ("Manrope", "Manrope[wght].ttf", "500:600", "manrope-latin.woff2", LATIN),
    ("Manrope", "Manrope[wght].ttf", "500:600", "manrope-cyrillic.woff2", CYRILLIC),
    ("Unbounded", "Unbounded[wght].ttf", "300:400", "unbounded-latin.woff2", DISPLAY),
    ("Unbounded", "Unbounded[wght].ttf", "300:400", "unbounded-cyrillic.woff2", CYRILLIC),
    ("FD KR", "NotoSansKR[wght].ttf", "500:600", "kr-used.woff2", used),
    ("FD KR Page", "NotoSansKR[wght].ttf", "500:600", "kr-page.woff2", page),
]


def make(job):
    _, ttf, weights, name, letters = job
    codes = letters if letters.startswith("U+") else ",".join(f"U+{ord(c):04X}" for c in letters)
    with tempfile.TemporaryDirectory() as t:
        # Letters first, weights second: the full Korean font is slow to instantiate.
        run = lambda *c: subprocess.run([sys.executable, "-m", *c], check=True, capture_output=True)
        feats = "--layout-features=kern,liga,mark,mkmk,ccmp,locl,tnum,lnum"
        run("fontTools.subset", str(src / ttf), f"--output-file={t}/a.ttf", feats, f"--unicodes={codes}")
        run("fontTools.varLib.instancer", f"{t}/a.ttf", f"wght={weights}", "-o", f"{t}/b.ttf")
        run("fontTools.subset", f"{t}/b.ttf", "--flavor=woff2", f"--output-file={out / name}", feats, "--unicodes=*")


out.mkdir(exist_ok=True)
with ThreadPoolExecutor(4) as pool:
    list(pool.map(make, JOBS))

# A fallback of the same width and height as the real font: text does not move when the font arrives.
# Arial's letter widths, in 1/2048 of the size, are measured on Liberation Sans, which has the same ones.
sample = collections.Counter(re.sub(r"[^A-Za-z\u0400-\u045f .,]", "", read("content/en/*.md", "content/uk/*.md")))


def width(font, wght=None):
    glyphs = font.getGlyphSet(location={"wght": wght} if wght else None); names = font.getBestCmap()
    return sum(glyphs[names[ord(c)]].width * n for c, n in sample.items()) / font["head"].unitsPerEm


def arial(bold):
    for d in ("/usr/share/fonts/truetype/liberation", "/usr/share/fonts/truetype/liberation2", str(src)):
        f = pathlib.Path(d) / f"LiberationSans-{'Bold' if bold else 'Regular'}.ttf"
        if f.exists():
            return TTFont(f)
    sys.exit("LiberationSans is needed to measure the fallback: apt install fonts-liberation, or put its files in FOLDER")


def fallback(family, ttf, wght, weights, bold):
    f = TTFont(src / ttf); k = width(f, wght) / width(arial(bold)); h = f["hhea"]; em = f["head"].unitsPerEm * k
    names = ["Arial Bold", "Arial-BoldMT", "Roboto Bold", "Liberation Sans Bold"] if bold else ["Arial", "ArialMT", "Roboto", "Liberation Sans"]
    pc = lambda v: f"{100 * v:.2f}%"
    return (f'@font-face{{font-family:"{family} Fallback";src:{",".join(f"""local("{n}")""" for n in names)};font-weight:{weights};'
            f"size-adjust:{pc(k)};ascent-override:{pc(h.ascent / em)};descent-override:{pc(-h.descent / em)};line-gap-override:{pc(h.lineGap / em)}}}")


css = ['''/* Made by site/tools/fonts.sh, do not edit. All three families: SIL Open Font License 1.1, see the OFL files.
   Weights held: Manrope and Korean 500-600, Unbounded 300-400.
   Text:     Manrope,"Manrope Fallback","FD KR",system-ui,sans-serif
   Headings: Unbounded,"Unbounded Fallback","FD KR",system-ui,sans-serif
   On the Korean page write "FD KR Page" in place of "FD KR". */''']
for family, _, weights, name, letters in JOBS:
    fam = f'"{family}"' if " " in family else family
    css.append(f'@font-face{{font-family:{fam};src:url({name}) format("woff2");font-weight:{weights.replace(":", " ")};font-display:swap;'
               f'unicode-range:{letters if letters.startswith("U+") else KR}}}')
css += [fallback("Manrope", "Manrope[wght].ttf", 500, "1 599", False), fallback("Manrope", "Manrope[wght].ttf", 600, "600 1000", True),
        fallback("Unbounded", "Unbounded[wght].ttf", 350, "1 1000", False)]
(out / "fonts.css").write_text("\n".join(css) + "\n", "utf8")
for f in sorted(out.glob("*.woff2")):
    print(f"{f.stat().st_size:7d}  {f.name}")
print(f"Korean letters: {len(used)} for en and uk, {len(page)} for ko")
PY
