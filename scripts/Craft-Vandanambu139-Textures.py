"""
VakyaCast LT — Song #139 (వందనంబొనర్తుమో ప్రభో ప్రభో) Per-Word & Balanced-Couplet Texture Crafter
Generates ink-trimmed Anu 7.0 PNGs into assets/vandanambu_tex/ + metrics.json for real kinetic choreography:
- Individual word meshes for beat-by-beat kinetic impacts (ప్రభో×2, తండ్రి/తనయ, దాత/క్రీస్తు/నాథ/రక్షకా, వెండి/పసిడి)
- Balanced 2+2 sung-breath couplets for S04, S06, S08, S10, S12 (ZERO 14:1 squished lines!)
"""
import base64
import json
import subprocess
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = REPO_ROOT / "assets" / "vandanambu_tex"
OUT_DIR.mkdir(parents=True, exist_ok=True)

CONVERT_JS = Path.home() / ".gemini" / "config" / "skills" / "anu-telugu-fonts" / "scripts" / "convert_anu.js"
FONTS_DIR = Path.home() / "AppData" / "Local" / "Microsoft" / "Windows" / "Fonts"

FONT_FILES = {
    "Pragathi":    FONTS_DIR / "PRAGATHI.TTF",
    "PallaviBold": FONTS_DIR / "PALLB__.TTF",
    "Supriya":     FONTS_DIR / "SUPRIYA.TTF",
}

TEXTURES = [
    # S01 (C1 — Opening Bow: floor-mask rise + 2-beat separate ప్రభో impacts!)
    ("s01_l1.png", "Pragathi",    "వందనంబొనర్తుమో",           260),
    ("s01_w1.png", "Supriya",     "ప్రభో",                     360),
    ("s01_w2.png", "Supriya",     "ప్రభో",                     360),
    # S02 (C1 — Trinitarian 3-Beam Volumetric Spotlights: separate తండ్రి / తనయ / శుద్ధాత్ముడా!)
    ("s02_l1.png", "PallaviBold", "వందనంబు",                  260),
    ("s02_w1.png", "PallaviBold", "తండ్రి...",                 260),
    ("s02_w2.png", "PallaviBold", "తనయ..",                     260),
    ("s02_l3.png", "Supriya",     "శుద్ధాత్ముడా...",           290),
    # S03 (C1 — Closing Bow + Upward Silk Ribbon)
    ("s03_l1.png", "PallaviBold", "వందనంబు",                  250),
    ("s03_l2.png", "Supriya",     "లందుకో ప్రభో",              340),
    # S04 (V1 A — Symmetrical 2+2 Rhyming Couplet: బ్రోచియు <-> గాచియు)
    ("s04_l1.png", "PallaviBold", "ఇన్ని నాళ్ళు ధరను",         245),
    ("s04_l2.png", "PallaviBold", "మమ్ము బ్రోచియు",            245),
    ("s04_l3.png", "PallaviBold", "గన్న తండ్రి మించి",         245),
    ("s04_l4.png", "PallaviBold", "ఎపుడు గాచియు",              245),
    # S05 (V1 B — Center Hero Sandwich + Anamorphic Gold Flare)
    ("s05_l1.png", "PallaviBold", "ఎన్నలేని దీవెన లిడు",        235),
    ("s05_l2.png", "Supriya",     "నన్న యేసువా",               320),
    ("s05_l3.png", "PallaviBold", "యన్ని రెట్లు స్తోత్రములివిగో", 235),
    # S06 (V2 A — Balanced 2+2 Twilight Confession: ZERO squished line!)
    ("s06_l1.png", "PallaviBold", "ప్రాత వత్సరంపు",            245),
    ("s06_l2.png", "PallaviBold", "బాప మంతయు",                245),
    ("s06_l3.png", "PallaviBold", "బ్రీతిని మన్నించి",          245),
    ("s06_l4.png", "PallaviBold", "మమ్ము గావుము",              245),
    # S07 (V2 B — Rising Dawn Horizon + 4 SEPARATE Royal Title Impacts!)
    ("s07_l1.png", "PallaviBold", "నూత నాబ్దమునను",           240),
    ("s07_l2.png", "PallaviBold", "నీదు నీతి నొసగుమా",         240),
    ("s07_t1.png", "Supriya",     "దాత",                       280),
    ("s07_t2.png", "Supriya",     "క్రీస్తు",                  280),
    ("s07_t3.png", "Supriya",     "నాథ",                       280),
    ("s07_t4.png", "Supriya",     "రక్షకా",                    280),
    # S08 (V3 A — Balanced 2+2 Living Offering: ZERO orphan word!)
    ("s08_l1.png", "PallaviBold", "దేవ మాదు",                  245),
    ("s08_l2.png", "PallaviBold", "కాలుసేతు లెల్లను",           245),
    ("s08_l3.png", "PallaviBold", "సేవకాలి తనువు",             245),
    ("s08_l4.png", "PallaviBold", "దినములన్నియు",              245),
    # S09 (V3 B — Semantic Silver/Gold/Pearl Material Glints!)
    ("s09_w1.png", "PallaviBold", "నీ వొసంగు",                 235),
    ("s09_w2.png", "PallaviBold", "వెండి",                     235),
    ("s09_w3.png", "PallaviBold", "పసిడి",                     235),
    ("s09_l2.png", "PallaviBold", "జ్ఞానమంత నీ",               245),
    ("s09_l3.png", "Supriya",     "సేవకై యంగీకరించుమా",        285),
    # S10 (V4 A — Balanced 2+2 Harvest Wind Drift: ZERO orphan word!)
    ("s10_l1.png", "PallaviBold", "కోతకొరకు",                  240),
    ("s10_l2.png", "PallaviBold", "దాసజనము నంపుము",             240),
    ("s10_l3.png", "PallaviBold", "ఈ తరి మా లోటుపాట్లు",       235),
    ("s10_l4.png", "Supriya",     "దీర్చుము",                  275),
    # S11 (V4 B — Volumetric Solar Rays + Camera Dolly)
    ("s11_l1.png", "PallaviBold", "పాతకంబు లెల్ల మాపి",         230),
    ("s11_l2.png", "PallaviBold", "భీతి బాపుము",               230),
    ("s11_l3.png", "Supriya",     "ఖ్యాతి నొందు నీతి సూర్యుడా",  270),
    # S12 (V5 A — Balanced 2+2 Expanding Sanctuary + Camera Pullback!)
    ("s12_l1.png", "PallaviBold", "మా సభలను",                  245),
    ("s12_l2.png", "PallaviBold", "పెద్దజేసి పెంచుము",          245),
    ("s12_l3.png", "PallaviBold", "నీ సువార్త జెప్ప",          245),
    ("s12_l4.png", "Supriya",     "శక్తి నీయుము",              280),
    # S13 (V5 B — Parting Shadow Curtain + Forceful Impact + Downward Grace Waterfall!)
    ("s13_l1.png", "PallaviBold", "మోసపుచ్చు నందకార మంత",       230),
    ("s13_l2.png", "Pragathi",    "ద్రోయుము",                  280),
    ("s13_l3.png", "Supriya",     "యేసు కృపన్ గుమ్మరించుము",    275),
]


def convert_anu(font_name: str, text: str) -> str:
    res = subprocess.run(
        ["node", str(CONVERT_JS), "--font", font_name, "--json", text],
        capture_output=True, text=True, encoding="utf-8"
    )
    if res.returncode != 0:
        raise RuntimeError(f"convert_anu failed: {res.stderr}")
    return json.loads(res.stdout)["pua"]


def trim_ink(path: Path, pad: int = 8) -> tuple[int, int]:
    img = Image.open(path).convert("RGBA")
    bbox = img.getbbox()
    if bbox:
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(img.width, bbox[2] + pad)
        y1 = min(img.height, bbox[3] + pad)
        img = img.crop((x0, y0, x1, y1))
        img.save(path, optimize=True)
    return img.width, img.height


def main():
    b64 = {k: base64.b64encode(v.read_bytes()).decode("ascii") for k, v in FONT_FILES.items()}
    metrics = {}
    with sync_playwright() as p:
        b = p.chromium.launch(headless=True)
        pg = b.new_page(viewport={"width": 3800, "height": 900})
        for fname, font_name, te, px in TEXTURES:
            pua = (
                convert_anu(font_name, te)
                .replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
            )
            html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: 'A_{font_name}'; src: url('data:font/ttf;base64,{b64[font_name]}') format('truetype'); }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
html, body {{ background: transparent; width: 3800px; height: 900px; display: flex; align-items: center; justify-content: center; }}
#t {{
  display: inline-block; font-family: 'A_{font_name}', serif; font-size: {px}px;
  line-height: 1.42; padding: 0.24em 0.18em; white-space: nowrap; color: #FFFFFF; -webkit-font-smoothing: antialiased;
}}
</style></head><body><div id="t">{pua}</div></body></html>"""
            pg.set_content(html)
            ok = pg.evaluate(f"async () => {{ await document.fonts.ready; return document.fonts.check('{px}px \"A_{font_name}\"'); }}")
            assert ok, f"Font failed: {font_name}"
            out = OUT_DIR / fname
            pg.locator("#t").screenshot(path=str(out), omit_background=True)
            w, h = trim_ink(out, pad=8)
            metrics[fname] = [w, h]
            print(f"OK {fname:11s} | {w:4d}x{h:3d}")
        b.close()
    (OUT_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    total_kb = sum(f.stat().st_size for f in OUT_DIR.glob("*.png")) / 1024
    print(f"ALL_{len(TEXTURES)}_TEXTURES_OK | total={total_kb:.1f} KB")


if __name__ == "__main__":
    main()
