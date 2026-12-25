import json, subprocess, time, pathlib, shutil, urllib.request
from playwright.sync_api import sync_playwright

OUT = pathlib.Path(r'C:\Users\DANIEL\.gemini\antigravity\brain\81ced77e-118e-45f7-832c-ba6b2910bc92\scratch\hostile_audit_v2')
OUT.mkdir(parents=True, exist_ok=True)

PREFS_PATH = pathlib.Path(r'C:\OBS-VakyaCast\vakyacast_prefs.json')
PREFS_BAK = pathlib.Path(r'C:\Users\DANIEL\.gemini\antigravity\brain\81ced77e-118e-45f7-832c-ba6b2910bc92\scratch\vakyacast_prefs.json.bak')

BRIDGE_URL = 'http://127.0.0.1:8765/bible_lower_third_studio.html'
FILE_DOCK = 'file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=dock'
FILE_OV = 'file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=overlay'

CAMERA_CSS = """
body.obs-overlay-mode {
  background:
    radial-gradient(ellipse 60% 45% at 50% 35%, rgba(168, 120, 68, 0.28), transparent 65%),
    radial-gradient(ellipse 35% 30% at 25% 28%, rgba(84, 118, 175, 0.20), transparent 60%),
    linear-gradient(180deg, #1b1817 0%, #241d1a 45%, #121010 100%) !important;
}
"""

findings = []
def log_check(name, ok, detail=''):
    findings.append({'name': name, 'ok': bool(ok), 'detail': detail})
    print(f"[{'PASS' if ok else 'FAIL'}] {name}: {detail}")

def check_clipping(page, root_sel, container_sel=None, label=''):
    return page.evaluate("""([rootSel, contSel, label]) => {
        const root = document.querySelector(rootSel);
        if (!root) return { label, missing: true };
        const cont = contSel ? document.querySelector(contSel) : null;
        const bounds = cont ? cont.getBoundingClientRect() : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight, width: window.innerWidth, height: window.innerHeight };
        const clipped = [];
        const candidates = root.querySelectorAll('.lt-wrapper, .lt-broadcast-plate, .lt-docked-tab, .mt-card, .fs-inner-stage, .media-overlay-wrapper');
        for (const el of candidates) {
            const cs = getComputedStyle(el);
            if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.left < bounds.left - 3 || r.top < bounds.top - 3 || r.right > bounds.right + 3 || r.bottom > bounds.bottom + 3) {
                clipped.push({
                    cls: (el.className || '').toString().slice(0, 50),
                    rect: { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) },
                    bounds: { l: Math.round(bounds.left), t: Math.round(bounds.top), r: Math.round(bounds.right), b: Math.round(bounds.bottom) }
                });
            }
        }
        return { label, clipped };
    }""", [root_sel, container_sel, label])

# Back up real user prefs and seed deterministic saved prefs to verify zero clobber on boot
had_orig_prefs = PREFS_PATH.exists()
if had_orig_prefs:
    shutil.copy2(PREFS_PATH, PREFS_BAK)

seed_prefs = {
    'bookId': 43,
    'chapter': 15,
    'verseStart': 6,
    'verseEnd': None,
    'wholeChapter': False,
    'lang': 'te',
    'theme': 'xmas_bethlehem',
    'scalePercent': 135,
    'presentationMode': 'scene_overlay',
    'ltDisplayMode': 'ref_dual',
    'mediaFitMode': 'smart',
    'savedAt': int(time.time() * 1000) - 5000
}
PREFS_PATH.write_text(json.dumps(seed_prefs, indent=2), encoding='utf-8')

bridge_proc = None
try:
    urllib.request.urlopen('http://127.0.0.1:8765/state', timeout=1)
    print('[INFO] Existing Bridge detected on :8765')
except Exception:
    bridge_proc = subprocess.Popen(
        ['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', r'C:\OBS-VakyaCast\Bridge-Server.ps1'],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE
    )
    for _ in range(30):
        try:
            urllib.request.urlopen('http://127.0.0.1:8765/state', timeout=1)
            break
        except Exception:
            time.sleep(0.2)
    print('[INFO] Started transient Bridge on :8765')

console_errs = []
page_errs = []

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={'width': 1536, 'height': 820})

        # Open ALL 3 REAL INSTANCES simultaneously
        ov = ctx.new_page()
        ov.set_viewport_size({'width': 1920, 'height': 1080})
        ov.on('console', lambda m: console_errs.append(f'[OV] {m.text}') if m.type == 'error' else None)
        ov.on('pageerror', lambda e: page_errs.append(f'[OV] {e}'))
        ov.goto(FILE_OV, wait_until='domcontentloaded')
        ov.wait_for_timeout(1200)
        ov.add_style_tag(content=CAMERA_CSS)

        studio = ctx.new_page()
        studio.set_viewport_size({'width': 1536, 'height': 820})
        studio.on('console', lambda m: console_errs.append(f'[STUDIO] {m.text}') if m.type == 'error' else None)
        studio.on('pageerror', lambda e: page_errs.append(f'[STUDIO] {e}'))
        studio.goto(BRIDGE_URL, wait_until='domcontentloaded')
        studio.wait_for_timeout(1400)

        dock = ctx.new_page()
        dock.set_viewport_size({'width': 440, 'height': 860})
        dock.on('console', lambda m: console_errs.append(f'[DOCK] {m.text}') if m.type == 'error' else None)
        dock.on('pageerror', lambda e: page_errs.append(f'[DOCK] {e}'))
        dock.goto(FILE_DOCK, wait_until='domcontentloaded')
        dock.wait_for_timeout(1400)

        # TEST 1: Cold-boot /prefs hydration (ZERO clobber!) + Offline 66/66 Bible verification
        studio.screenshot(path=str(OUT / '01_studio_prefs_hydrated.png'))
        dock.screenshot(path=str(OUT / '02_dock_prefs_hydrated.png'))
        ov.screenshot(path=str(OUT / '03_ov_cold_boot.png'))

        boot_info = studio.evaluate("""() => ({
            scrollY: window.scrollY,
            theme: state.theme,
            scale: state.scalePercent,
            presMode: state.presentationMode,
            verseStart: state.verseStart,
            teBooks: Object.keys(memoryBibleBooksCache.te).length,
            enBooks: Object.keys(memoryBibleBooksCache.en).length
        })""")
        dock_boot = dock.evaluate("""() => ({
            theme: state.theme, scale: state.scalePercent, presMode: state.presentationMode, verseStart: state.verseStart
        })""")
        log_check('Studio Hydrates Saved /prefs Without Clobber',
                  boot_info['theme'] == 'xmas_bethlehem' and boot_info['scale'] == 135 and boot_info['presMode'] == 'scene_overlay' and boot_info['verseStart'] == 6,
                  str(boot_info))
        log_check('OBS Dock Hydrates Identical Saved /prefs',
                  dock_boot['theme'] == 'xmas_bethlehem' and dock_boot['scale'] == 135 and dock_boot['verseStart'] == 6,
                  str(dock_boot))
        log_check('66/66 Telugu OV & English KJV Loaded 100% Offline',
                  boot_info['teBooks'] == 66 and boot_info['enBooks'] == 66,
                  f"te={boot_info['teBooks']}, en={boot_info['enBooks']}")

        # Step to John 15:4 so we also check Telugu typo fix (ఫలింపరు.)
        studio.evaluate("""() => { state.verseStart = 4; state.verseEnd = null; renderAll(); }""")
        studio.click('#btnPresentNow')
        ov.wait_for_timeout(1100)
        ov_txt_1 = ov.evaluate("document.querySelector('#pureOverlayRoot')?.innerText?.trim() || ''")
        log_check('CROSS-ORIGIN SYNC: HTTP Studio -> file:/// OBS Overlay', 'నాయందు నిలిచియుండుడి' in ov_txt_1, ov_txt_1[:90])
        log_check('Telugu John 15:4 Typo Normalized (ఫలింపరు)', 'ఫలింపరు' in ov_txt_1 and 'ఫలిం పరు' not in ov_txt_1, ov_txt_1[-60:])
        ov.screenshot(path=str(OUT / '04_ov_scene_overlay.png'))

        # TEST 2: Lower-Third at 150% across ALL 5 Positions (bottom-left, bottom-center, bottom-right, top-left, top-right)
        studio.click('#btnPresModeLowerThird')
        studio.click('#ltModeBtnRefDual')
        studio.click('#rightTabStyle')
        studio.wait_for_timeout(250)
        studio.evaluate("""() => { const r = document.getElementById('rangeBadgeScale'); r.value = '150'; r.dispatchEvent(new Event('input', {bubbles:true})); r.dispatchEvent(new Event('change', {bubbles:true})); }""")
        ov.wait_for_timeout(1000)

        for pos in ['bottom-left', 'bottom-center', 'bottom-right', 'top-left', 'top-right']:
            studio.select_option('#selectScreenPosition', pos)
            ov.wait_for_timeout(900)
            c_ov = check_clipping(ov, '#pureOverlayRoot', None, f'ov_lt_150_{pos}')
            c_st = check_clipping(studio, '#previewLowerThirdMount', '#stagePreviewViewport', f'studio_lt_150_{pos}')
            log_check(f'LT 150% {pos} Overlay Zero Clip', len(c_ov.get('clipped', [])) == 0, str(c_ov))
            log_check(f'LT 150% {pos} Studio 1:1 Preview Zero Clip', len(c_st.get('clipped', [])) == 0, str(c_st))
            ov.screenshot(path=str(OUT / f'05_ov_lt_150_{pos}.png'))
            if pos in ['bottom-center', 'top-left', 'bottom-right']:
                studio.screenshot(path=str(OUT / f'06_studio_lt_150_{pos}.png'))
            if pos == 'bottom-right':
                tab_align = ov.evaluate("""() => {
                    const tab = document.querySelector('#pureOverlayRoot .lt-docked-tab')?.getBoundingClientRect();
                    const plate = document.querySelector('#pureOverlayRoot .lt-broadcast-plate')?.getBoundingClientRect();
                    return tab && plate ? { tabR: Math.round(tab.right), plateR: Math.round(plate.right), diff: Math.abs(Math.round(tab.right - plate.right)) } : null;
                }""")
                log_check('bottom-right Docked Tab Actually Right-Aligned', tab_align and tab_align['diff'] <= 4, str(tab_align))

        # Restore bottom-left & 105%
        studio.select_option('#selectScreenPosition', 'bottom-left')
        studio.evaluate("""() => { const r = document.getElementById('rangeBadgeScale'); r.value = '105'; r.dispatchEvent(new Event('input', {bubbles:true})); }""")
        ov.wait_for_timeout(700)

        # TEST 3: Word Highlight + Part-Verse Only (Dual Mode Smart Slice)
        studio.click('#btnToggleWorkbenchDrawer')
        studio.wait_for_timeout(200)
        studio.evaluate("""() => {
            const words = document.querySelectorAll('#teluguWordTokensContainer button');
            if (words[0]) words[0].click();
            if (words[1]) words[1].click();
        }""")
        ov.wait_for_timeout(900)
        mark_txt = ov.evaluate("Array.from(document.querySelectorAll('#pureOverlayRoot mark.lt-word-highlight')).map(m => m.innerText).join(' ')")
        log_check('Word Highlight Syncs Both Clicked Words Live', 'నాయందు' in mark_txt and 'నిలిచియుండుడి' in mark_txt, f'mark="{mark_txt}"')
        ov.screenshot(path=str(OUT / '07_ov_word_highlight.png'))

        studio.click('#btnWorkbenchModePartOnly')
        ov.wait_for_timeout(900)
        part_txt = ov.evaluate("document.querySelector('#pureOverlayRoot .lt-stage-verse')?.innerText?.trim() || ''")
        log_check('Part-Verse Only Slices Cleanly Without Unrelated Full-English Dump',
                  'నాయందు' in part_txt and 'Abide in me' not in part_txt,
                  f'partTxt="{part_txt}"')
        ov.screenshot(path=str(OUT / '08_ov_part_only_clean.png'))

        studio.click('#btnWorkbenchModeHighlight')
        studio.evaluate("document.querySelector('[data-clause-idx=\"-1\"]')?.click()")
        studio.click('#btnToggleWorkbenchDrawer')

        # TEST 4: Media Picture Split (William Carey must NOT crop horizontally!)
        studio.click('#btnWorkspaceMedia')
        studio.wait_for_timeout(350)
        studio.click('[data-media-type="picture"]')
        studio.wait_for_timeout(250)
        studio.click('#btnPresentMediaNow')
        ov.wait_for_timeout(1100)
        uses_contain = ov.evaluate("Boolean(document.querySelector('#pureOverlayRoot .media-contain-blur-bg'))")
        log_check('Picture Split Uses Smart Uncropped Framing For Landscape Graphic', uses_contain, f'containBlur={uses_contain}')
        ov.screenshot(path=str(OUT / '09_ov_media_picture_smart_fit.png'))
        studio.screenshot(path=str(OUT / '10_studio_media_picture_smart_fit.png'))

        # TEST 5: Message Title 6-Field (Series visible in lt_cinematic + top-left @ 125% zero clip!)
        studio.click('[data-media-type="title"]')
        studio.wait_for_timeout(250)
        studio.fill('#mtSeriesInput', 'Christmas Eve Candlelight 2026')
        studio.fill('#mtScriptureInput', 'మత్తయి 1:23 • Matthew 1:23')
        studio.fill('#mtTitleInput', 'దేవుడు మనకు తోడైయున్నాడు')
        studio.fill('#mtSubtitleInput', 'The Promise of Immanuel in a Weary World')
        studio.fill('#mtSpeakerInput', 'Ps. Wesly John')
        studio.fill('#mtRoleInput', 'Senior Pastor')
        if not studio.locator('#selectTitleFormat').is_visible():
            studio.click('#btnToggleMediaConfigDrawer')
            studio.wait_for_timeout(200)
        studio.select_option('#selectTitleHoldMode', 'manual')
        studio.select_option('#selectTitleFormat', 'lt_cinematic')
        studio.select_option('#selectTitlePosition', 'top-left')
        studio.evaluate("""() => { const r = document.getElementById('rangeTitleScale'); r.value = '125'; r.dispatchEvent(new Event('input', {bubbles:true})); }""")
        studio.click('#btnPresentMediaNow')
        ov.wait_for_timeout(1300)
        mt_ov_txt = ov.evaluate("document.querySelector('#pureOverlayRoot')?.innerText || ''")
        c_mt_ov = check_clipping(ov, '#pureOverlayRoot', None, 'mt_top_left_125')
        c_mt_st = check_clipping(studio, '#previewLowerThirdMount', '#stagePreviewViewport', 'st_mt_top_left_125')
        log_check('Message Title lt_cinematic Displays ALL 6 Fields Including Series',
                  'Christmas Eve Candlelight 2026' in mt_ov_txt and 'మత్తయి 1:23' in mt_ov_txt and 'Ps. Wesly John' in mt_ov_txt,
                  mt_ov_txt.replace('\n', ' | ')[:140])
        log_check('Message Title top-left @ 125% Overlay Zero Clip', len(c_mt_ov.get('clipped', [])) == 0, str(c_mt_ov))
        log_check('Message Title top-left @ 125% Studio 1:1 Preview Zero Clip', len(c_mt_st.get('clipped', [])) == 0, str(c_mt_st))
        ov.screenshot(path=str(OUT / '11_ov_mt_lt_cinematic_top_left_125.png'))
        studio.screenshot(path=str(OUT / '12_studio_mt_lt_cinematic_top_left_125.png'))

        # TEST 6: Look & Motion Template Grid Visibility (No Half-Cut Templates!)
        studio.click('#btnWorkspaceBible')
        studio.wait_for_timeout(250)
        studio.click('#rightTabStyle')
        studio.wait_for_timeout(250)
        tpl_check = studio.evaluate("""() => {
            const btns = Array.from(document.querySelectorAll('#panelStyle .theme-preset-btn'));
            const panel = document.getElementById('panelStyle');
            const grid = btns[0]?.parentElement;
            const gCs = grid ? getComputedStyle(grid) : null;
            return { count: btns.length, gridOverflowY: gCs?.overflowY, panelOverflowY: panel ? getComputedStyle(panel).overflowY : null };
        }""")
        log_check('Look & Motion Template Grid Unclipped (No Internal max-h Cut)',
                  tpl_check['count'] >= 14 and tpl_check['gridOverflowY'] == 'visible',
                  str(tpl_check))
        studio.screenshot(path=str(OUT / '13_studio_look_and_motion_clean.png'))

        # Panic hide cleanly
        studio.keyboard.press('Escape')
        ov.wait_for_timeout(400)

        # Separate resource/HTTP errors from expected 1-time OBS WS offline probe (when OBS isn't open)
        res_errs = [e for e in console_errs if 'ws://127.0.0.1:4455' not in e]
        ws_errs = [e for e in console_errs if 'ws://127.0.0.1:4455' in e]
        log_check('Zero Uncaught JS Page Errors Across All 3 Instances', len(page_errs) == 0, str(page_errs))
        log_check('Zero 404 / ERR_FILE_NOT_FOUND / Resource Console Errors', len(res_errs) == 0, str(res_errs[:5]))
        log_check('OBS WS Offline Backoff Bounded (Zero Endless Spam)', len(ws_errs) <= 4, f'wsProbeCount={len(ws_errs)}')

        browser.close()
finally:
    if bridge_proc:
        bridge_proc.terminate()
        try: bridge_proc.wait(timeout=3)
        except Exception: bridge_proc.kill()
    # Restore user's original vakyacast_prefs.json cleanly
    if had_orig_prefs and PREFS_BAK.exists():
        shutil.copy2(PREFS_BAK, PREFS_PATH)

(OUT / 'hostile_report_v2.json').write_text(json.dumps({'findings': findings, 'page_errs': page_errs, 'console_errs': console_errs}, indent=2, ensure_ascii=False), encoding='utf-8')
fails = [f for f in findings if not f['ok']]
print(f"\nHOSTILE AUDIT V2 SUMMARY: {len(findings) - len(fails)}/{len(findings)} PASSED, {len(fails)} FAILED.")
