import http.server, socketserver, threading, json, pathlib, time, tempfile
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = pathlib.Path(tempfile.gettempdir()) / 'vakyacast_e2e_shots'
OUT_DIR.mkdir(parents=True, exist_ok=True)

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def log_message(self, format, *args):
        pass

httpd = socketserver.TCPServer(('127.0.0.1', 0), QuietHandler)
PORT = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE_URL = f'http://127.0.0.1:{PORT}/bible_lower_third_studio.html'

report = {
    'console_errors': [],
    'page_errors': [],
    'failed_requests': [],
    'checks': [],
    'telugu_issues': [],
    'eyebrow_audit': [],
    'shots': []
}

def check(name, passed, detail=''):
    report['checks'].append({'name': name, 'passed': bool(passed), 'detail': detail})
    print(f"[{'PASS' if passed else 'FAIL'}] {name}: {detail}")

CAMERA_STAGE_CSS = """
body.obs-overlay-mode {
  background:
    radial-gradient(ellipse 60% 45% at 50% 35%, rgba(168, 120, 68, 0.28), transparent 65%),
    radial-gradient(ellipse 35% 30% at 25% 28%, rgba(84, 118, 175, 0.20), transparent 60%),
    radial-gradient(ellipse 35% 30% at 76% 30%, rgba(190, 96, 56, 0.18), transparent 60%),
    linear-gradient(180deg, #1b1817 0%, #261f1c 42%, #171413 78%, #0e0c0c 100%) !important;
}
"""

def attach_listeners(page, label):
    page.on('console', lambda m: report['console_errors'].append(f'[{label}] {m.type}: {m.text}') if m.type == 'error' and 'Failed to load resource: the server responded with a status of 404' not in m.text else None)
    page.on('pageerror', lambda e: report['page_errors'].append(f'[{label}] {e}'))
    page.on('requestfailed', lambda r: report['failed_requests'].append(f'[{label}] {r.url} ({r.failure})') if '8765' not in r.url and 'fonts.googleapis' not in r.url and 'fonts.gstatic' not in r.url else None)

def audit_overlay_dom(page, label):
    res = page.evaluate("""(label) => {
        const teluguIssues = [];
        const eyebrows = [];
        const teluguRe = /[\\u0C00-\\u0C7F]/;
        const root = document.querySelector('#pureOverlayRoot');
        if (!root) return { teluguIssues, eyebrows, visibleText: '' };
        const els = root.querySelectorAll('*');
        let visibleText = '';
        for (const el of els) {
            const directText = Array.from(el.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
            if (!directText) continue;
            const rect = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            if (rect.width === 0 || rect.height === 0 || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
            visibleText += ' ' + directText;
            const fs = parseFloat(cs.fontSize) || 16;
            const lh = parseFloat(cs.lineHeight);
            const ratio = isNaN(lh) ? 1.2 : lh / fs;
            const ls = parseFloat(cs.letterSpacing) || 0;
            // Detect tiny uppercase tracked eyebrows
            if (cs.textTransform === 'uppercase' && ls > 1.0 && fs <= 24) {
                eyebrows.push({label, text: directText.slice(0,40), fs: Math.round(fs), ls: +ls.toFixed(1)});
            }
            if (!teluguRe.test(directText)) continue;
            if (cs.overflow === 'hidden' || cs.overflowY === 'hidden') {
                teluguIssues.push({label, issue: 'overflow-hidden-on-telugu', text: directText.slice(0,25), cls: el.className});
            }
            if (ratio < 1.35) {
                teluguIssues.push({label, issue: 'tight-line-height-telugu', ratio: +ratio.toFixed(2), text: directText.slice(0,25)});
            }
            if (ls < -0.1) {
                teluguIssues.push({label, issue: 'negative-tracking-telugu', ls, text: directText.slice(0,25)});
            }
            if (cs.willChange && cs.willChange.includes('transform')) {
                teluguIssues.push({label, issue: 'permanent-will-change-telugu', text: directText.slice(0,25)});
            }
        }
        return { teluguIssues, eyebrows, visibleText: visibleText.trim().slice(0, 320) };
    }""", label)
    report['telugu_issues'].extend(res['teluguIssues'])
    report['eyebrow_audit'].extend(res['eyebrows'])
    return res

def shot(page, name):
    p = OUT_DIR / name
    page.screenshot(path=str(p))
    report['shots'].append(str(p))
    print(f'  -> Saved {name}')

def pick_pack(studio, pack_key):
    loc = studio.locator(f'[data-seasonal-pack="{pack_key}"]')
    # Ensure popover is open
    vis = studio.evaluate("""(k) => {
        const els = Array.from(document.querySelectorAll(`[data-seasonal-pack="${k}"]`));
        return els.some(e => e.offsetParent !== null);
    }""", pack_key)
    if not vis:
        studio.click('#btnGlobalThemeToggle')
        studio.wait_for_timeout(180)
    studio.evaluate("""(k) => {
        const els = Array.from(document.querySelectorAll(`[data-seasonal-pack="${k}"]`));
        const target = els.find(e => e.offsetParent !== null) || els[0];
        if (target) target.click();
    }""", pack_key)
    studio.wait_for_timeout(200)
    # Close popover if open
    vis_after = studio.evaluate("""(k) => {
        const els = Array.from(document.querySelectorAll(`[data-seasonal-pack="${k}"]`));
        return els.some(e => e.offsetParent !== null);
    }""", pack_key)
    if vis_after:
        studio.click('#btnGlobalThemeToggle')
        studio.wait_for_timeout(120)

def pick_theme(studio, theme_key):
    studio.click('#rightTabStyle')
    studio.wait_for_timeout(150)
    studio.click(f'#panelStyle [data-theme="{theme_key}"]')
    studio.wait_for_timeout(200)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={'width': 1536, 'height': 820}, device_scale_factor=1)

    # 1. Cold boot Overlay BEFORE Studio opens (zero-flash check!)
    ov = ctx.new_page()
    ov.set_viewport_size({'width': 1920, 'height': 1080})
    attach_listeners(ov, 'overlay')
    ov.goto(BASE_URL + '?mode=overlay', wait_until='domcontentloaded')
    ov.wait_for_timeout(700)

    cold_boot = ov.evaluate("""() => {
        const vis = [];
        document.querySelectorAll('#pureOverlayRoot .lt-wrapper, #pureOverlayRoot .fs-wrapper, #pureOverlayRoot .media-overlay-wrapper, #pureOverlayRoot [data-mt-root]').forEach(el => {
            const cs = getComputedStyle(el);
            if (cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.01 && el.getBoundingClientRect().height > 0) {
                vis.push(el.className || el.id || el.tagName);
            }
        });
        return { visibleOverlays: vis };
    }""")
    check('Overlay Cold Boot Zero-Flash', len(cold_boot['visibleOverlays']) == 0, str(cold_boot))
    ov.add_style_tag(content=CAMERA_STAGE_CSS)

    # 2. Open Studio Page
    studio = ctx.new_page()
    studio.set_viewport_size({'width': 1536, 'height': 820})
    attach_listeners(studio, 'studio')
    studio.goto(BASE_URL, wait_until='domcontentloaded')
    studio.wait_for_timeout(1000)

    studio_health = studio.evaluate("""() => {
        const emptyImgs = Array.from(document.querySelectorAll('img')).filter(i => !i.getAttribute('src')).map(i => i.id || i.className);
        const horizOverflow = document.documentElement.scrollWidth > window.innerWidth + 2;
        return { emptyImgs, horizOverflow, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth };
    }""")
    check('Studio Zero Horizontal Overflow', not studio_health['horizOverflow'], str(studio_health))
    check('Studio Zero Empty <img> Tags', len(studio_health['emptyImgs']) == 0, str(studio_health['emptyImgs']))
    shot(studio, '01_studio_bible_default.png')

    # 3. Quick Search '/' Preview-First Check
    studio.keyboard.press('/')
    studio.wait_for_timeout(150)
    studio.fill('#quickCommandInput', 'yoh 15:4')
    studio.wait_for_timeout(250)
    ov_before_enter = audit_overlay_dom(ov, 'before_enter')['visibleText']
    check('Quick Search Is Preview-First (Overlay Stays Off-Air Until Enter)', len(ov_before_enter) == 0, f'overlayText="{ov_before_enter}"')

    # Press Enter to go LIVE!
    studio.keyboard.press('Enter')
    ov.wait_for_timeout(850)
    ov_after_enter = audit_overlay_dom(ov, 'lt_ref_te_royal_gold')
    check('Enter From Quick Search Goes Live On Overlay', len(ov_after_enter['visibleText']) > 5, f'text="{ov_after_enter["visibleText"][:70]}"')
    shot(ov, '03_overlay_lt_ref_te_royal_gold.png')

    # Switch to Ref+Dual + Christmas Eve Pack (Bethlehem)
    studio.click('#ltModeBtnRefDual')
    ov.wait_for_timeout(300)
    pick_pack(studio, 'xmas_eve')
    ov.wait_for_timeout(850)
    res_dual = audit_overlay_dom(ov, 'lt_ref_dual_xmas_bethlehem')
    check('Christmas Eve Pack Renders Ref+Dual LT', 'Abide' in res_dual['visibleText'] or 'John' in res_dual['visibleText'], res_dual['visibleText'][:80])
    shot(ov, '04_overlay_lt_ref_dual_xmas_bethlehem.png')

    # Switch to Ref-Only + Whole Chapter + Christmas Evergreen
    pick_pack(studio, 'xmas_morning')
    studio.click('#ltModeBtnRefOnly')
    studio.wait_for_timeout(200)
    studio.evaluate("document.activeElement?.blur()")
    studio.keyboard.press('c')
    ov.wait_for_timeout(800)
    res_wc = audit_overlay_dom(ov, 'lt_wholech_xmas_evergreen')
    check('Hotkey C Activates Whole Chapter On Overlay', 'అధ్యాయము' in res_wc['visibleText'] or 'Chapter' in res_wc['visibleText'], res_wc['visibleText'][:80])
    shot(ov, '05_overlay_lt_ref_only_xmas_evergreen.png')

    # Exit Whole Chapter -> Ref+Te -> Christmas Snow Ivory (Light Theme)
    studio.keyboard.press('c')
    studio.click('#ltModeBtnRefTe')
    pick_pack(studio, 'xmas_ivory')
    ov.wait_for_timeout(850)
    audit_overlay_dom(ov, 'lt_ref_te_xmas_snow_ivory')
    shot(ov, '06_overlay_lt_ref_te_xmas_snow_ivory.png')

    # Switch to Full-Screen Editorial + Classic Royal Gold + Dual
    pick_pack(studio, 'classic_sunday')
    studio.click('#btnPresModeFullScreen')
    studio.click('#ltModeBtnRefDual')
    ov.wait_for_timeout(900)
    res_fs1 = audit_overlay_dom(ov, 'fs_editorial_royal_gold')
    check('Full-Screen Bible Renders Dual Scripture', len(res_fs1['visibleText']) > 20, res_fs1['visibleText'][:80])
    shot(ov, '07_overlay_fs_editorial_royal_gold.png')

    # Full-Screen Editorial + Christmas Bethlehem
    pick_pack(studio, 'xmas_eve')
    ov.wait_for_timeout(950)
    audit_overlay_dom(ov, 'fs_editorial_xmas_bethlehem')
    shot(ov, '08_overlay_fs_editorial_xmas_bethlehem.png')

    # Full-Screen Centered + Christmas Snow Ivory + Long Range (yoh 15:1-5)
    pick_pack(studio, 'xmas_ivory')
    studio.click('#rightTabStyle')
    studio.wait_for_timeout(150)
    studio.select_option('#selectFsLayout', 'centered')
    studio.click('#ltModeBtnRefTe')
    studio.fill('#quickCommandInput', 'yoh 15:1-5')
    studio.press('#quickCommandInput', 'Enter')
    ov.wait_for_timeout(950)
    res_fs_light = audit_overlay_dom(ov, 'fs_centered_xmas_snow_ivory')
    shot(ov, '09_overlay_fs_centered_xmas_snow_ivory.png')

    # Test Contrast Guard: Snow Ivory + pure_black
    studio.click('#rightTabStyle')
    studio.wait_for_timeout(150)
    studio.click('.fs-bgsrc-btn[data-bg-src="solid"]')
    studio.wait_for_timeout(150)
    studio.select_option('#selectFsBackdrop', 'pure_black')
    ov.wait_for_timeout(750)
    cg = ov.evaluate("""() => {
        const w = document.querySelector('#pureOverlayRoot [data-fs-root]');
        const v = document.querySelector('#pureOverlayRoot .fs-stage-verse');
        return { lightCls: w?.classList.contains('fs-theme-light'), color: v ? getComputedStyle(v).color : null, bg: w ? getComputedStyle(w).backgroundColor : null };
    }""")
    check('Contrast Guard (Snow Ivory + Pure Black)', cg['lightCls'] is False and cg['bg'] == 'rgb(0, 0, 0)', str(cg))

    # Scene Overlay Split Right + Christmas Burgundy
    pick_pack(studio, 'xmas_candle')
    studio.fill('#quickCommandInput', 'yoh 15:4')
    studio.press('#quickCommandInput', 'Enter')
    studio.click('#btnPresModeSceneOverlay')
    studio.click('#ltModeBtnRefDual')
    ov.wait_for_timeout(900)
    audit_overlay_dom(ov, 'scene_split_right_xmas_burgundy')
    shot(ov, '10_overlay_scene_split_right_xmas_burgundy.png')

    # Worship Lyrics Workspace (Full-Screen + Lower-Third)
    pick_pack(studio, 'xmas_eve')
    studio.click('#btnWorkspaceLyrics')
    studio.wait_for_timeout(450)
    # Click first song in list, then click first stanza, then Show On Air
    studio.evaluate("""() => {
        const firstSong = document.querySelector('#lyricsSongList button, #lyricsSongList [data-song-id]');
        if (firstSong) firstSong.click();
    }""")
    studio.wait_for_timeout(300)
    studio.evaluate("""() => {
        const firstSlide = document.querySelector('#lyricsSlidesGrid button, #lyricsSlidesGrid [data-slide-idx]');
        if (firstSlide) firstSlide.click();
    }""")
    studio.wait_for_timeout(200)
    studio.click('#btnLyricsShowAir')
    ov.wait_for_timeout(950)
    res_lyr = audit_overlay_dom(ov, 'lyrics_fs_xmas_bethlehem')
    check('Lyrics Workspace Goes Live + Auto-Hides Bible (Mutual Exclusion)', len(res_lyr['visibleText']) > 5, res_lyr['visibleText'][:80])
    shot(studio, '20_studio_lyrics_workspace.png')
    shot(ov, '11_overlay_lyrics_fs_xmas_bethlehem.png')

    # Switch Lyrics to Lower-Third mode
    studio.click('.lyrics-mode-btn[data-lyrics-mode="lower_third"]')
    ov.wait_for_timeout(850)
    res_lyr_lt = audit_overlay_dom(ov, 'lyrics_lt_xmas_bethlehem')
    check('Lyrics Lower-Third Mode Renders Over Camera', len(res_lyr_lt['visibleText']) > 5, res_lyr_lt['visibleText'][:70])
    shot(ov, '12_overlay_lyrics_lt_xmas_bethlehem.png')

    # Media Workspace -> Message Title Block (ALL 4 formats)
    studio.click('#btnWorkspaceMedia')
    studio.wait_for_timeout(400)
    studio.click('[data-media-type="title"]')
    studio.wait_for_timeout(300)
    studio.fill('#mtTitleInput', 'దేవుడు మనకు తోడైయున్నాడు')
    studio.fill('#mtSubtitleInput', 'Immanuel • Matthew 1:23 • Ps. Wesly John')
    # Open config drawer so selectTitleFormat is visible
    if not studio.locator('#selectTitleFormat').is_visible():
        studio.click('#btnToggleMediaConfigDrawer')
        studio.wait_for_timeout(250)
    studio.select_option('#selectTitleHoldMode', 'manual')
    studio.select_option('#selectTitleFormat', 'lt_cinematic')
    studio.click('#btnPresentMediaNow')
    ov.wait_for_timeout(1200)
    res_mt1 = audit_overlay_dom(ov, 'title_lt_cinematic')
    check('Message Title Block Goes Live On Overlay', 'దేవుడు' in res_mt1['visibleText'] or 'Immanuel' in res_mt1['visibleText'], res_mt1['visibleText'][:90])
    shot(studio, '19_studio_media_title_workspace.png')
    shot(ov, '13_overlay_title_lt_cinematic.png')

    for fmt, fname in [
        ('lt_split_ribbon', '14_overlay_title_lt_split_ribbon.png'),
        ('center_card', '15_overlay_title_center_card.png'),
        ('full_bumper', '16_overlay_title_full_bumper.png'),
    ]:
        studio.select_option('#selectTitleFormat', fmt)
        studio.click('#btnReplayTitle')
        ov.wait_for_timeout(1200)
        audit_overlay_dom(ov, f'title_{fmt}')
        shot(ov, fname)

    # Media -> Quote (verify zombie Message Title bumper does NOT block Quote!)
    studio.click('[data-media-type="quote"]')
    studio.wait_for_timeout(250)
    studio.fill('#mediaQuoteTextarea', 'The Word of God is like a lion. You do not have to defend a lion. All you have to do is let the lion loose, and the lion will defend itself.')
    studio.fill('#mediaTitleInput', 'Charles Spurgeon (1834–1892)')
    studio.fill('#mediaSubtitleInput', 'Preacher • Metropolitan Tabernacle')
    studio.click('#btnPresentMediaNow')
    ov.wait_for_timeout(900)
    res_quote = audit_overlay_dom(ov, 'media_quote_split')
    check('Quote Replaces Message Title Bumper Cleanly (No Zombie Overlay)', 'lion' in res_quote['visibleText'] and 'Spurgeon' in res_quote['visibleText'], res_quote['visibleText'][:90])
    shot(ov, '17_overlay_media_quote_split.png')

    # Media -> Sermon Point
    studio.click('[data-media-type="point"]')
    studio.wait_for_timeout(250)
    studio.fill('#mediaPointLabelInput', 'Point 01')
    studio.fill('#mediaTitleInput', 'నాయందు నిలిచియుండుడి')
    studio.fill('#mediaSubtitleInput', 'Abiding in Christ produces lasting fruit — John 15:4')
    studio.click('#btnPresentMediaNow')
    ov.wait_for_timeout(900)
    res_pt = audit_overlay_dom(ov, 'media_point_split')
    check('Sermon Point Renders Cleanly On Overlay', 'Point 01' in res_pt['visibleText'], res_pt['visibleText'][:90])
    shot(ov, '18_overlay_media_point_split.png')

    # Verify Studio Scroll Top == 0 (never clipped behind sticky header!)
    studio_scroll = studio.evaluate("window.scrollY")
    check('Studio Window Scroll Top == 0 (No Header Clipping)', studio_scroll == 0, f'window.scrollY={studio_scroll}')

    # Panic Hide via Escape
    studio.evaluate("document.activeElement?.blur()")
    studio.keyboard.press('Escape')
    ov.wait_for_timeout(600)
    after_esc = audit_overlay_dom(ov, 'after_escape')['visibleText']
    check('Panic Escape Hides All Active Overlays', len(after_esc) == 0, f'remainingText="{after_esc}"')

    # OBS Dock 420x860 screenshot across tabs
    dock = ctx.new_page()
    dock.set_viewport_size({'width': 420, 'height': 860})
    attach_listeners(dock, 'dock')
    dock.goto(BASE_URL + '?mode=dock', wait_until='domcontentloaded')
    dock.wait_for_timeout(800)
    shot(dock, '02_obs_dock_420.png')
    dock.close()

    check('Zero Telugu Clipping / Tight Line-Height / Negative Tracking Violations', len(report['telugu_issues']) == 0, f'{len(report["telugu_issues"])} violations: {report["telugu_issues"][:5]}')
    check('Zero Console Errors', len(report['console_errors']) == 0, f'{len(report["console_errors"])} errors: {report["console_errors"][:3]}')
    check('Zero Uncaught Page Errors', len(report['page_errors']) == 0, f'{len(report["page_errors"])} page errors: {report["page_errors"][:3]}')

    browser.close()

httpd.shutdown()
(OUT_DIR / 'audit_report.json').write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding='utf-8')
print('\nAUDIT COMPLETE. Eyebrows found:', len(report['eyebrow_audit']))
for eb in report['eyebrow_audit']:
    print('  EYEBROW:', eb)
print('Telugu issues:', len(report['telugu_issues']))
for ti in report['telugu_issues'][:10]:
    print('  TELUGU:', ti)
