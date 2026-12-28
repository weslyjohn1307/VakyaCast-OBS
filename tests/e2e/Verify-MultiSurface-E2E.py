#!/usr/bin/env python3
"""
VakyaCast LT — Real 4-Surface Multi-Tab Browser E2E & Decoder/GPU Leak Soak (Tier 4)

Drives real Chromium tabs simultaneously against the live Async Bridge (:8765):
  1. Studio (1440x900)           -> http://127.0.0.1:8765/bible_lower_third_studio.html
  2. Congregation TV (1920x1080) -> ...?mode=overlay
  3. Rear Stage (1920x1080)      -> ...?mode=stage
  4. Compact OBS Dock (460x800)  -> ...?mode=dock

Verifies REAL rendered DOM & state (never regex alone):
  - I-1 Zero-Flash Overlay Cold Boot
  - I-6 Preview-First Safety (passive click does NOT hijack ?mode=overlay)
  - I-2 0ms Bible Present -> Overlay & Stage live propagation
  - I-4 Strict 3-Screen Audience Firewall (ZERO C1/V1, [2/4], 'Next:', '▪ End' on ?mode=overlay; present on ?mode=stage)
  - I-2 Atomic Escape Panic Clear (overlay returns to hidden Idle)
  - I-5 6-Cycle Present/Hide Video Decoder Leak Soak (0 active playing <video> decoders off-air)
  - M3 Responsive Layout (zero horizontal overflow on Studio 1440x900 & OBS Dock 460x800)
  - Zero console errors, zero uncaught page errors, zero HTTP 404s
"""
import json
import os
import pathlib
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

BASE = "http://127.0.0.1:8765"
STUDIO_URL = f"{BASE}/bible_lower_third_studio.html"
OVERLAY_URL = f"{STUDIO_URL}?mode=overlay"
STAGE_URL = f"{STUDIO_URL}?mode=stage"
DOCK_URL = f"{STUDIO_URL}?mode=dock"
VQA_DIR = pathlib.Path(os.environ["VAKYACAST_VQA_DIR"]) if os.environ.get("VAKYACAST_VQA_DIR") else None
if VQA_DIR:
    VQA_DIR.mkdir(parents=True, exist_ok=True)


def snap(page, filename: str):
    if VQA_DIR:
        page.screenshot(path=str(VQA_DIR / filename))

failures = []


def check(name: str, ok: bool, detail: str = ""):
    print(f"[{'PASS' if ok else 'FAIL'}] {name}" + (f" :: {detail}" if detail else ""), flush=True)
    if not ok:
        failures.append(f"{name}: {detail}")


def post_sync(payload: dict):
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE}/sync",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=3) as r:
        return r.status


def reset_bridge_idle():
    post_sync({
        "isLive": False,
        "lyricsIsLive": False,
        "mediaIsLive": False,
        "titlePhase": "idle",
        "timestamp": int(time.time() * 1000),
    })


def get_bridge_prefs():
    with urllib.request.urlopen(f"{BASE}/prefs", timeout=3) as r:
        return json.loads(r.read().decode("utf-8"))


def post_bridge_prefs(payload: dict):
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE}/prefs",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=3) as r:
        return r.status


def overlay_visible_plates(overlay_page):
    return overlay_page.evaluate("""() => {
      const root = document.getElementById('pureOverlayRoot');
      if (!root) return { visibleCount: 0, text: '' };
      const candidates = root.querySelectorAll('.lt-wrapper, .fs-wrapper, .media-overlay-wrapper, .mt-overlay-wrapper');
      let visibleCount = 0;
      const texts = [];
      for (const el of candidates) {
        const cs = getComputedStyle(el);
        const hiddenCls = el.classList.contains('lt-hidden') || el.classList.contains('fs-hidden') || el.classList.contains('media-hidden');
        if (!hiddenCls && cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity || '1') > 0.05) {
          visibleCount++;
          texts.push((el.innerText || '').trim());
        }
      }
      return { visibleCount, text: texts.join(' | ') };
    }""")


def main():
    prior_prefs = get_bridge_prefs()
    post_bridge_prefs({
        "bookId": 43, "chapter": 15, "verseStart": 4, "verseEnd": None,
        "wholeChapter": False, "lang": "te", "savedAt": int(time.time() * 1000) + 60000
    })
    reset_bridge_idle()

    console_errors = []
    page_errors = []
    http_404s = []
    overlay_bundle_requests = []

    def attach_monitors(page, label: str):
        def on_console(m):
            if m.type != "error":
                return
            # Ignore expected optional OBS WebSocket 4455 connection refused when OBS Studio is closed
            if "ws://127.0.0.1:4455" in m.text or "ws://localhost:4455" in m.text:
                return
            console_errors.append(f"[{label}] {m.text}")
        page.on("console", on_console)
        page.on("pageerror", lambda err: page_errors.append(f"[{label}] {err}"))
        page.on("response", lambda res: http_404s.append(f"[{label}] {res.status} {res.url}") if res.status == 404 else None)
        if label == "overlay":
            page.on("request", lambda req: overlay_bundle_requests.append(req.url) if any(b in req.url for b in ("telugu_ov_bundle.js", "english_kjv_bundle.js", "songs_church_bundle.js", "tailwind-3.4.17.js")) else None)

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        try:
            ctx_studio = browser.new_context(viewport={"width": 1440, "height": 900})
            ctx_overlay = browser.new_context(viewport={"width": 1920, "height": 1080})
            ctx_stage = browser.new_context(viewport={"width": 1920, "height": 1080})
            ctx_dock = browser.new_context(viewport={"width": 460, "height": 800})

            studio = ctx_studio.new_page()
            overlay = ctx_overlay.new_page()
            stage = ctx_stage.new_page()
            dock = ctx_dock.new_page()

            # Reproduce the real startup race deterministically: local prefs point at John 3:16,
            # while the Bridge's newer saved prefs point at John 15:4 and arrive after a delay.
            studio.add_init_script("""(() => {
              localStorage.setItem('vakyacast_lt_prefs_v2', JSON.stringify({
                bookId: 43, chapter: 3, verseStart: 16, verseEnd: null,
                wholeChapter: false, lang: 'te', savedAt: 1
              }));
              const realFetch = window.fetch.bind(window);
              window.fetch = (input, init) => {
                const rawUrl = input instanceof Request ? input.url : String(input);
                const method = String(init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
                const url = new URL(rawUrl, window.location.href);
                if (url.pathname === '/prefs' && method === 'GET') {
                  return new Promise((resolve, reject) => setTimeout(() => realFetch(input, init).then(resolve, reject), 2000));
                }
                return realFetch(input, init);
              };
            })();""")

            for pg, lbl in [(studio, "studio"), (overlay, "overlay"), (stage, "stage"), (dock, "dock")]:
                attach_monitors(pg, lbl)

            # Boot Overlay & Stage first to verify zero-flash cold boot
            overlay.goto(OVERLAY_URL, wait_until="domcontentloaded")
            stage.goto(STAGE_URL, wait_until="domcontentloaded")
            dock.goto(DOCK_URL, wait_until="domcontentloaded")
            studio.goto(STUDIO_URL, wait_until="commit")

            studio.wait_for_selector("#btnPresentNow", timeout=15000)
            overlay.wait_for_selector("#pureOverlayRoot", timeout=15000)
            stage.wait_for_selector(".vc-stage-confidence-root", timeout=15000)
            dock.wait_for_selector("#btnPresentNow", timeout=15000)
            # 1. I-1 & M-02 Zero-Flash Overlay Cold Boot + Pre-Paint Studio Lock
            cold = overlay_visible_plates(overlay)
            app_root_guard = overlay.evaluate("""() => {
              const ar = document.getElementById('appRoot');
              return {
                hasGuardCls: document.documentElement.classList.contains('vc-boot-receiver'),
                appDisplay: ar ? getComputedStyle(ar).display : 'missing'
              };
            }""")
            check("I-1 Zero-Flash Overlay Cold Boot", cold["visibleCount"] == 0, f"visible_plates={cold['visibleCount']}")
            check("M-02 OBS Receiver Pre-Paint Lock (#appRoot hidden at 0ms)",
                  app_root_guard["hasGuardCls"] and app_root_guard["appDisplay"] == "none",
                  json.dumps(app_root_guard))

            # Local prefs are stale; Bridge prefs are newer. The Studio loader must remain up and block on-air.
            studio.wait_for_function("""() => {
              const loader = document.getElementById('vcStudioBootLoader');
              return loader?.dataset.controlsReady === 'true' && loader.dataset.prefHydration === 'pending';
            }""", timeout=10000)
            boot_gate = studio.evaluate("""() => {
              const loader = document.getElementById('vcStudioBootLoader');
              return Boolean(loader && loader.dataset.controlsReady === 'true'
                && loader.dataset.prefHydration === 'pending'
                && getComputedStyle(loader).display !== 'none'
                && getComputedStyle(loader).opacity !== '0');
            }""")
            studio.locator("#btnPresentNow").evaluate("button => button.click()")
            time.sleep(0.15)
            early_boot_plates = overlay_visible_plates(overlay)
            check("Startup Gate: stale local John 3:16 cannot go live before Bridge John 15:4 preferences hydrate",
                  boot_gate and early_boot_plates["visibleCount"] == 0,
                  json.dumps({"loaderVisible": boot_gate, "overlay": early_boot_plates}))
            studio.wait_for_function("""() => !document.getElementById('vcStudioBootLoader')""", timeout=10000)
            hydrated_ref = studio.locator("#customCitationInput").input_value()
            check("Startup Hydration: Bridge's newer John 15:4 preference wins before Studio unlocks",
                  "15:4" in hydrated_ref,
                  hydrated_ref)

            # 2. I-6 Preview-First Safety: passive quick-ref lookup stages preview without hijacking overlay
            studio.click("#btnPresModeLowerThird")
            time.sleep(0.15)
            studio.fill("#quickCommandInput", "john 3:16")
            time.sleep(0.35)
            after_stage = overlay_visible_plates(overlay)
            check("I-6 Preview-First Safety (passive input does NOT go live)", after_stage["visibleCount"] == 0, f"visible_plates={after_stage['visibleCount']}")

            # 3. I-2 Bible Present -> Live propagation to Overlay & Stage + M-01 Ref > Verse Check (Lower-Third)
            studio.click("#btnPresentNow")
            bible_synced = False
            bible_info = {}
            for _ in range(25):
                time.sleep(0.15)
                bible_info = overlay_visible_plates(overlay)
                if bible_info["visibleCount"] >= 1 and len(bible_info["text"]) > 2:
                    bible_synced = True
                    break
            check("I-2 Bible Present propagates to ?mode=overlay", bible_synced, f"plates={bible_info.get('visibleCount')} text={bible_info.get('text', '')[:60]}")

            lt_typo = overlay.evaluate("""() => {
              const refEl = document.querySelector('#pureOverlayRoot .lt-stage-book');
              const verseEl = document.querySelector('#pureOverlayRoot .lt-stage-verse > div > div:first-child')
                || document.querySelector('#pureOverlayRoot .lt-stage-verse');
              return {
                refPx: refEl ? parseFloat(getComputedStyle(refEl).fontSize) : 0,
                versePx: verseEl ? parseFloat(getComputedStyle(verseEl).fontSize) : 0,
                refText: (refEl?.innerText || '').trim()
              };
            }""")
            check("M-01 Lower-Third Bible Hierarchy: Reference > Verse",
                  lt_typo["refPx"] > lt_typo["versePx"] and lt_typo["versePx"] > 0,
                  f"ref={lt_typo['refPx']}px vs verse={lt_typo['versePx']}px ({lt_typo['refText']})")
            snap(studio, "01_studio_1440x900.png")
            snap(overlay, "02_overlay_bible_1920x1080.png")
            snap(dock, "05_dock_460x800.png")

            # 3b. M-01 Full-Screen Bible Hierarchy Check (Reference > Verse even after autoFit)
            studio.click("#btnPresModeFullScreen")
            fs_typo = {"refPx": 0, "versePx": 0, "refText": ""}
            for _ in range(25):
                time.sleep(0.18)
                fs_typo = overlay.evaluate("""() => {
                  const refEl = document.querySelector('#pureOverlayRoot .fs-stage-ref > span:first-child')
                    || document.querySelector('#pureOverlayRoot .fs-stage-ref');
                  const verseEl = document.querySelector('#pureOverlayRoot .fs-stage-verse [data-autofit-node="1"]');
                  return {
                    refPx: refEl ? parseFloat(getComputedStyle(refEl).fontSize) : 0,
                    versePx: verseEl ? parseFloat(getComputedStyle(verseEl).fontSize) : 0,
                    refText: (refEl?.innerText || '').trim()
                  };
                }""")
                if fs_typo["refPx"] > 0 and fs_typo["versePx"] > 0:
                    break
            check("M-01 Full-Screen Bible Hierarchy: Reference > Verse (post-autoFit)",
                  fs_typo["refPx"] > fs_typo["versePx"] and fs_typo["versePx"] > 0,
                  f"ref={fs_typo['refPx']}px vs verse={fs_typo['versePx']}px ({fs_typo['refText']})")
            snap(overlay, "02b_overlay_bible_fs_1920x1080.png")
            # Restore Lower-Third mode for calm default prefs
            studio.click("#btnPresModeLowerThird")
            time.sleep(0.2)

            # 4. I-4 Audience Screen Firewall on Bible Overlay
            bible_leaks = overlay.evaluate("""() => ({
              broadcastTagCount: document.querySelectorAll('#pureOverlayRoot .vc-broadcast-tag').length,
              stageStripCount: document.querySelectorAll('#pureOverlayRoot .vc-lyric-progress-strip').length
            })""")
            check("I-4 Audience Firewall (Bible): zero [2/4] broadcast tag on ?mode=overlay",
                  bible_leaks["broadcastTagCount"] == 0 and bible_leaks["stageStripCount"] == 0,
                  json.dumps(bible_leaks))

            # 4b. M-02 OBS Browser Source Refresh Guard (reload ?mode=overlay while idle must NEVER show Studio UI or stale plate)
            studio.keyboard.press("Escape")
            time.sleep(0.35)
            reset_bridge_idle()
            overlay.reload(wait_until="domcontentloaded")
            overlay.wait_for_selector("#pureOverlayRoot", timeout=15000)
            time.sleep(0.45)
            after_reload_guard = overlay.evaluate("""() => {
              const ar = document.getElementById('appRoot');
              return {
                hasGuardCls: document.documentElement.classList.contains('vc-boot-receiver'),
                appDisplay: ar ? getComputedStyle(ar).display : 'missing'
              };
            }""")
            after_reload_plates = overlay_visible_plates(overlay)
            check("M-02 OBS Refresh Safety: #appRoot stays display:none & 0 stale plates after reload()",
                  after_reload_guard["hasGuardCls"] and after_reload_guard["appDisplay"] == "none" and after_reload_plates["visibleCount"] == 0,
                  f"{json.dumps(after_reload_guard)} plates={after_reload_plates['visibleCount']}")

            # 5. Worship Lyrics 3-Screen Firewall (Overlay clean vs Stage confidence rich)
            studio.click("#btnWorkspaceLyrics")
            studio.wait_for_selector("#lyricsSongList button", timeout=10000)
            studio.locator("#lyricsSongList button").first.click()
            time.sleep(0.25)
            studio.click("#btnLyricsShowAir")

            lyrics_ok = False
            ov_lyrics_audit = {}
            st_lyrics_audit = {}
            for _ in range(25):
                time.sleep(0.15)
                ov_lyrics_audit = overlay.evaluate("""() => {
                  const root = document.getElementById('pureOverlayRoot');
                  const txt = (root?.innerText || '').trim();
                  return {
                    hasText: txt.length > 4,
                    hasStrip: document.querySelectorAll('#pureOverlayRoot .vc-lyric-progress-strip').length,
                    hasEndCue: txt.includes('▪ End'),
                    hasNextLabel: /(^|\\n|\\s)Next:\\s/.test(txt),
                    sample: txt.slice(0, 80)
                  };
                }""")
                st_lyrics_audit = stage.evaluate("""() => {
                  const root = document.querySelector('.vc-stage-confidence-root');
                  const mainTxt = (root?.querySelector('.vc-stage-main')?.innerText || '').trim();
                  const clockTxt = (root?.querySelector('.vc-stage-clock')?.innerText || '').trim();
                  return {
                    hasMain: mainTxt.length > 4 && !mainTxt.includes('Ready for Program'),
                    hasClock: clockTxt.length >= 4,
                    sample: mainTxt.slice(0, 60)
                  };
                }""")
                if ov_lyrics_audit["hasText"] and st_lyrics_audit["hasMain"]:
                    lyrics_ok = True
                    break

            check("I-2 Lyrics Present propagates to BOTH ?mode=overlay & ?mode=stage",
                  lyrics_ok,
                  f"ov='{ov_lyrics_audit.get('sample', '')}' | stage='{st_lyrics_audit.get('sample', '')}'")
            check("I-4 Audience Firewall (Lyrics): zero C1/V1 strip, '▪ End', or 'Next:' on ?mode=overlay",
                  ov_lyrics_audit.get("hasStrip") == 0 and not ov_lyrics_audit.get("hasEndCue") and not ov_lyrics_audit.get("hasNextLabel"),
                  json.dumps(ov_lyrics_audit, ensure_ascii=False))
            check("Rear Stage (?mode=stage): shows live lyrics + clock",
                  bool(st_lyrics_audit.get("hasMain") and st_lyrics_audit.get("hasClock")),
                  json.dumps(st_lyrics_audit, ensure_ascii=False))
            snap(overlay, "03_overlay_lyrics_1920x1080.png")
            snap(stage, "04_stage_lyrics_1920x1080.png")

            # 5b. M-08 Telugu Songbook Return-Cue Firewall (te_1 V1 contains ||దేవుని|| — MUST NEVER render [↩ దేవుని] badge on ?mode=overlay!)
            studio.fill("#lyricsSearchInput", "దేవుని స్తుతియించుడి")
            time.sleep(0.25)
            studio.locator("#lyricsSongList button").first.click()
            time.sleep(0.25)
            # Click V1 slide (index 1, contains "ఆకాశ విశాలమందు -ఆ..ఆ.. ||దేవుని||")
            v1_btn = studio.locator("#lyricsSlideGrid button").nth(1)
            v1_btn.click()
            time.sleep(0.2)
            studio.click("#btnLyricsShowAir")
            te_lyrics_ok = False
            te_ov_audit = {}
            for _ in range(25):
                time.sleep(0.15)
                te_ov_audit = overlay.evaluate("""() => {
                  const root = document.getElementById('pureOverlayRoot');
                  const txt = (root?.innerText || '').trim();
                  return {
                    hasTelugu: txt.includes('ఆకాశ') || txt.includes('బలమును'),
                    returnBadges: document.querySelectorAll('#pureOverlayRoot .vc-lyric-return-badge').length,
                    repeatBadges: document.querySelectorAll('#pureOverlayRoot .vc-lyric-repeat-badge').length,
                    broadcastTags: document.querySelectorAll('#pureOverlayRoot .vc-broadcast-tag').length,
                    hasArrow: txt.includes('↩') || txt.includes('↻'),
                    hasPipes: txt.includes('||'),
                    sample: txt.slice(0, 90)
                  };
                }""")
                if te_ov_audit.get("hasTelugu"):
                    te_lyrics_ok = True
                    break
            check("M-08 Telugu Lyrics Firewall (te_1 V1): zero [↩ దేవుని] / [↻ ×2] / section badge / raw || on ?mode=overlay",
                  te_lyrics_ok and te_ov_audit.get("returnBadges") == 0 and te_ov_audit.get("repeatBadges") == 0
                  and te_ov_audit.get("broadcastTags") == 0 and not te_ov_audit.get("hasArrow") and not te_ov_audit.get("hasPipes"),
                  json.dumps(te_ov_audit, ensure_ascii=False))
            snap(overlay, "03b_overlay_lyrics_telugu_clean_1920x1080.png")

            # 5c. M-10 Distance-First Full-Canvas Telugu Scale Check on te_1 V1 (must fill screen boldly, > 105px!)
            te_scale = overlay.evaluate("""() => {
              const target = document.querySelector('#pureOverlayRoot [data-autofit-target="lyrics"]');
              const line = document.querySelector('#pureOverlayRoot .vc-lyric-line');
              return {
                fontPx: target ? parseFloat(getComputedStyle(target).fontSize) : 0,
                lineWidthPx: line ? Math.round(line.getBoundingClientRect().width) : 0
              };
            }""")
            check("M-10 Distance-First Telugu Lyrics Auto-Fill (fills 1920x1080 boldly, >= 105px)",
                  te_scale["fontPx"] >= 105,
                  json.dumps(te_scale))

            # 5d. #139 వందనంబొనర్తుమో ప్రభో ప్రభో Special Showcase (1-click launch -> Dual-Voice Editorial + 4-Act Lighting Arc)
            studio.fill("#lyricsSearchInput", "")
            studio.click("#btnLaunchVandanambuSpecial")
            time.sleep(0.35)
            studio.click("#btnLyricsShowAir")
            vand_ok = False
            vand_audit = {}
            for _ in range(25):
                time.sleep(0.16)
                vand_audit = overlay.evaluate("""() => {
                  const lines = Array.from(document.querySelectorAll('#pureOverlayRoot .vc-lyric-line'));
                  const txt = (document.getElementById('pureOverlayRoot')?.innerText || '').trim();
                  return {
                    hasVandanam: txt.includes('వందనంబొనర్తుమో'),
                    lineCount: lines.length,
                    setupPx: lines[0] ? parseFloat(getComputedStyle(lines[0]).fontSize) : 0,
                    heroPx: lines[1] ? parseFloat(getComputedStyle(lines[1]).fontSize) : 0,
                    hasHeroCls: Boolean(lines[1]?.classList.contains('vc-lyric-hero-line')),
                    hasPipes: txt.includes('||') || txt.includes('↩')
                  };
                }""")
                if vand_audit.get("hasVandanam") and vand_audit.get("heroPx", 0) > 0:
                    vand_ok = True
                    break
            check("M-10 Special Showcase #139 Pallavi: Dual-Voice Editorial (Hero > 1.35x Setup) & zero cue slop",
                  vand_ok and vand_audit.get("heroPx", 0) > vand_audit.get("setupPx", 0) * 1.35 and not vand_audit.get("hasPipes"),
                  json.dumps(vand_audit, ensure_ascii=False))
            snap(overlay, "03c_vandanambu_pallavi_editorial_1920x1080.png")

            # Advance to Cue 5 (New Year Dawn Gold Act: "దాత క్రీస్తు నాథ రక్షకా")
            studio.locator("#lyricsSlideGrid button").nth(5).click()
            time.sleep(0.55)
            snap(overlay, "03d_vandanambu_newyear_dawngold_1920x1080.png")

            # 5e. Zero-Bleed Isolation: switching from #139 back to Song #1 MUST restore clean normal lyrics on ?mode=overlay!
            studio.fill("#lyricsSearchInput", "దేవుని స్తుతియించుడి")
            time.sleep(0.25)
            target_song = studio.locator('#lyricsSongList button[data-song-id="te_1"]')
            check("Lyrics search finds Song #1", target_song.count() == 1)
            target_song.click()
            bleed_audit = {}
            for _ in range(25):
                time.sleep(0.15)
                bleed_audit = overlay.evaluate("""() => ({
              heroCount: document.querySelectorAll('#pureOverlayRoot .vc-lyric-hero-line').length,
              bgLayerCount: document.querySelectorAll('#pureOverlayRoot .fs-backdrop-layer').length,
              text: (document.querySelector('#pureOverlayRoot')?.innerText || '').slice(0, 120)
            })""")
                if "దేవుని స్తుతియించుడి" in bleed_audit.get("text", ""):
                    break
            check("Zero-Bleed Isolation: switching from #139 to Song #1 clears Dual-Voice on ?mode=overlay",
                  bleed_audit["heroCount"] == 0 and bleed_audit["bgLayerCount"] <= 1,
                  json.dumps(bleed_audit))

            # 5f. Seamless Live Backdrop Switching Stress on ?mode=overlay (Shader -> Plain -> Shader -> Plain -> Shader)
            # Open the Background & Look <details> drawer in Lyrics Studio to click real backdrop source buttons
            studio.locator("#btnToggleLyricsLookDrawer").click()
            time.sleep(0.15)
            for bg_src in ["solid", "shader", "solid", "shader"]:
                studio.locator(f'button[data-lyr-bgsrc="{bg_src}"]').first.click()
                time.sleep(0.25)
            time.sleep(0.45)
            bg_stress = overlay.evaluate("""() => {
              const layers = document.querySelectorAll('#pureOverlayRoot .fs-backdrop-layer');
              const activeKey = layers[0]?.getAttribute('data-bg-key') || '';
              return { layerCount: layers.length, activeKey };
            }""")
            check("Live Output Backdrop Switch Stress (Shader<->Plain x4): ?mode=overlay synced cleanly with <=1 backdrop layer",
                  bg_stress["layerCount"] == 1 and bg_stress["activeKey"].startswith("shader|"),
                  json.dumps(bg_stress))
            studio.fill("#lyricsSearchInput", "")

            # 6. I-2 Atomic Escape Panic Clear
            studio.keyboard.press("Escape")
            cleared = False
            for _ in range(25):
                time.sleep(0.15)
                after_esc = overlay_visible_plates(overlay)
                if after_esc["visibleCount"] == 0:
                    cleared = True
                    break
            check("I-2 Atomic Escape clears ?mode=overlay to Idle", cleared, f"remaining_plates={after_esc['visibleCount']}")

            # 7. I-5 Rapid 6-Cycle Present/Hide Decoder Leak Soak
            studio.click("#btnWorkspaceBible")
            time.sleep(0.15)
            for _ in range(6):
                studio.click("#btnPresentNow")
                time.sleep(0.18)
                studio.keyboard.press("Escape")
                time.sleep(0.18)
            time.sleep(0.55)
            decoder_audit = overlay.evaluate("""() => {
              const vids = Array.from(document.querySelectorAll('video'));
              const activePlaying = vids.filter(v => !v.paused && Boolean(v.getAttribute('src') || v.currentSrc)).length;
              return { totalVideos: vids.length, activePlaying };
            }""")
            check("I-5 Decoder Leak Soak (6x Present/Escape): 0 active playing <video> decoders off-air",
                  decoder_audit["activePlaying"] == 0,
                  json.dumps(decoder_audit))

            # 8. M3 Responsive Zero-Overflow (Studio 1440x900 + Compact OBS Dock 460x800)
            ovf_studio = studio.evaluate("() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })")
            ovf_dock = dock.evaluate("() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth })")
            check("M3 Expanded Studio (1440x900): zero horizontal overflow", ovf_studio["sw"] <= ovf_studio["cw"] + 2, json.dumps(ovf_studio))
            check("M3 Compact OBS Dock (460x800): zero horizontal overflow", ovf_dock["sw"] <= ovf_dock["cw"] + 2, json.dumps(ovf_dock))

            # 9. Clean Runtime Telemetry & 0-Bundle Overlay Guarantee
            check("Zero 15.5MB Bible/Song bundles or Tailwind Play CDN loaded on ?mode=overlay",
                  len(overlay_bundle_requests) == 0,
                  ", ".join(overlay_bundle_requests))
            check("Zero browser console errors across all 4 surfaces", len(console_errors) == 0, "; ".join(console_errors[:5]))
            check("Zero uncaught page exceptions across all 4 surfaces", len(page_errors) == 0, "; ".join(page_errors[:5]))
            check("Zero HTTP 404 asset failures across all 4 surfaces", len(http_404s) == 0, "; ".join(http_404s[:5]))
        finally:
            browser.close()
            reset_bridge_idle()
            post_bridge_prefs(prior_prefs)

    print("=" * 68)
    if failures:
        print(f"[MULTI-SURFACE E2E FAIL] {len(failures)} check(s) failed.")
        sys.exit(1)
    print("[MULTI-SURFACE E2E OK] ALL 4-SURFACE LIVE BROWSER CHECKS PASSED (0 failures)")


if __name__ == "__main__":
    main()
