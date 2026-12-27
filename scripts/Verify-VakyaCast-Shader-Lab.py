import json, os, pathlib, tempfile, time
from playwright.sync_api import sync_playwright

OUT = pathlib.Path(os.environ.get('VAKYACAST_SHADER_OUT', str(pathlib.Path(tempfile.gettempdir()) / 'vakyacast_shader_lab_audit')))
OUT.mkdir(parents=True, exist_ok=True)

STUDIO_URL = 'http://127.0.0.1:8765/bible_lower_third_studio.html'
OV_URL = 'http://127.0.0.1:8765/bible_lower_third_studio.html?mode=overlay'

SHOWCASES = [
    ('01_fluted_glass_holy_cobalt',      'fluted_glass',        'holy_cobalt',        'lift', 82,  7, 'lyrics'),
    ('02_eclipse_aura_cyan',             'eclipse_aura',        'arctic_cyan',        'lift',  0, 12, 'lyrics'),
    ('03_folded_silk_violet_glass',      'folded_silk',         'violet_glass',       'lift',  0, 14, 'bible'),
    ('04_gilded_beams_gold',             'gilded_beams',        'gilded_sanctuary',   'lift', 18, 14, 'bible'),
    ('05_starlight_cathedral_bethlehem', 'starlight_cathedral', 'bethlehem_midnight', 'lift',  0, 12, 'bible'),
    ('06_sanctuary_arch_harmony',        'sanctuary_arch',      'gilded_sanctuary',   'lift',  0, 12, 'title'),
]

results = []
errs = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={'width': 1536, 'height': 840})
    studio = ctx.new_page()
    ov = ctx.new_page()
    ov.set_viewport_size({'width': 1920, 'height': 1080})
    studio.on('pageerror', lambda e: errs.append(f'[STUDIO] {e}'))
    ov.on('pageerror', lambda e: errs.append(f'[OV] {e}'))

    ov.goto(OV_URL, wait_until='domcontentloaded')
    studio.goto(STUDIO_URL, wait_until='domcontentloaded')
    studio.wait_for_timeout(1200)

    # Ensure Full-Screen Bible and a Telugu Worship song are ready
    studio.evaluate("""() => {
        state.presentationMode = 'full_screen';
        state.ltDisplayMode = 'ref_dual';
        state.fsBackdropSource = 'shader';
        state.fsDimmer = 10;
        state.fsTexture = 'none';
        state.bookId = 43; state.chapter = 15; state.verseStart = 4; state.verseEnd = null;
        renderAll();
    }""")
    studio.click('#btnWorkspaceLyrics')
    studio.wait_for_timeout(250)
    studio.evaluate("document.querySelector('.lyrics-book-btn[data-book-filter=\"teluguSongs\"]')?.click()")
    studio.wait_for_timeout(200)
    studio.evaluate("document.querySelector('#lyricsSongList button')?.click()")
    studio.wait_for_timeout(200)
    studio.click('#btnLyricsShowAir')
    ov.wait_for_timeout(800)

    # Zero-blink canvas identity check across Calm -> Lift -> Peak
    ov.evaluate("window.__vcCanvasRef = document.querySelector('#pureOverlayRoot canvas.fs-shader-canvas');")
    studio.evaluate("""() => {
        state.fsShaderEngine = 'fluted_glass';
        state.fsShaderPreset = 'holy_cobalt';
        state.fsEnergy = 'calm';
        renderAll();
    }""")
    ov.wait_for_timeout(450)
    studio.evaluate("state.fsEnergy = 'peak'; renderAll();")
    ov.wait_for_timeout(450)
    same_canvas = ov.evaluate("window.__vcCanvasRef === document.querySelector('#pureOverlayRoot canvas.fs-shader-canvas')")
    results.append({'check': 'Zero-Blink Same WebGL Canvas Across Energy Ramp', 'ok': bool(same_canvas)})
    print(f"[{'PASS' if same_canvas else 'FAIL'}] Zero-Blink Same WebGL Canvas Across Energy Ramp: {same_canvas}")

    for fname, eng, pal, nrg, fluted, panes, mode in SHOWCASES:
        if mode == 'lyrics':
            studio.evaluate("""([eng, pal, nrg, fluted, panes]) => {
                state.isLive = false; state.mediaIsLive = false; state.lyricsIsLive = true;
                state.lyricsMode = 'full_screen';
                state.fsBackdropSource = 'shader';
                state.fsShaderEngine = eng;
                state.fsShaderPreset = pal;
                state.fsEnergy = nrg;
                state.fsFlutedGlass = fluted;
                state.fsFlutedPanes = panes;
                state.fsDimmer = 8;
                state.fsTexture = 'none';
                renderAll();
            }""", [eng, pal, nrg, fluted, panes])
        elif mode == 'bible':
            studio.evaluate("""([eng, pal, nrg, fluted, panes]) => {
                state.lyricsIsLive = false; state.mediaIsLive = false; state.isLive = true;
                state.presentationMode = 'full_screen';
                state.fsLayout = 'editorial';
                state.ltDisplayMode = 'ref_dual';
                state.fsBackdropSource = 'shader';
                state.fsShaderEngine = eng;
                state.fsShaderPreset = pal;
                state.fsEnergy = nrg;
                state.fsFlutedGlass = fluted;
                state.fsFlutedPanes = panes;
                state.fsDimmer = 8;
                state.fsTexture = 'none';
                state.liveProgram = snapshotStagedProgram();
                renderAll();
            }""", [eng, pal, nrg, fluted, panes])
        else:
            studio.evaluate("""([eng, pal, nrg, fluted, panes]) => {
                state.lyricsIsLive = false; state.isLive = false;
                state.mediaType = 'title';
                state.titleFormat = 'full_bumper';
                state.titleSeries = 'Sunday Sanctuary';
                state.titleText = 'దేవుడు మనకు తోడైయున్నాడు';
                state.titleSubtitle = 'The Presence of Immanuel';
                state.titleScripture = 'మత్తయి 1:23 • Matthew 1:23';
                state.titleSpeaker = 'Ps. Wesly John';
                state.titleRole = 'Senior Pastor';
                state.titleHoldMode = 'manual';
                state.mediaIsLive = true;
                state.titlePhase = 'holding';
                state.fsBackdropSource = 'shader';
                state.fsShaderEngine = eng;
                state.fsShaderPreset = pal;
                state.fsEnergy = nrg;
                state.fsFlutedGlass = fluted;
                state.fsFlutedPanes = panes;
                state.fsDimmer = 6;
                state.fsTexture = 'none';
                renderAll();
            }""", [eng, pal, nrg, fluted, panes])

        ov.wait_for_timeout(1200)
        st = ov.evaluate("window.__vcLastShaderStatus || null")
        ok = bool(st and st.get('ok'))
        results.append({'check': fname, 'ok': ok, 'status': st})
        print(f"[{'PASS' if ok else 'FAIL'}] {fname}: {st}")
        ov.screenshot(path=str(OUT / f'{fname}.png'))

    # Also capture Studio Shader Lab UI panel open
    studio.click('#btnWorkspaceBible')
    studio.wait_for_timeout(200)
    studio.click('#rightTabStyle')
    studio.wait_for_timeout(250)
    studio.evaluate("""() => {
        const b = document.getElementById('opticalFinishBody');
        if (b && b.classList.contains('hidden')) document.getElementById('btnToggleOpticalFinish')?.click();
        const p = document.getElementById('panelStyle');
        if (p) p.scrollTop = p.scrollHeight;
    }""")
    studio.wait_for_timeout(300)
    studio.screenshot(path=str(OUT / '08_studio_shader_lab_ui.png'))

    # Reset off-air cleanly
    studio.keyboard.press('Escape')
    browser.close()

print(f"\nSHADER LAB AUDIT: {sum(1 for r in results if r['ok'])}/{len(results)} PASSED, PageErrors={len(errs)}")
if errs:
    print("ERRORS:", errs)
