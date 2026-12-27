/**
 * VakyaCast Surface — Operator Studio (2-Up Dual Monitor, Inspector & Live A11y Announcer)
 * (src/surfaces/studio/index.js)
 */
import { escapeHtml, disposeAllVideosIn } from '../../core/dom-guards.js';

export function createStudioSurfaceApi(getV2) {
  let unregProgram = null;
  let lastAnnounced = '';

  function announceLiveStatus(message) {
    if (typeof document === 'undefined' || !message || message === lastAnnounced) return;
    lastAnnounced = message;
    let region = document.getElementById('vcA11yLiveRegion');
    if (!region) {
      region = document.createElement('div');
      region.id = 'vcA11yLiveRegion';
      region.className = 'vc-sr-only';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    region.textContent = message;
  }

  function ensureDualMonitorUi() {
    const V2 = typeof getV2 === 'function' ? getV2() : {};
    const card = document.getElementById('stagePreviewCard');
    const headerRow = card?.querySelector(':scope > div:first-child');
    if (!card || !headerRow) return null;

    let toggleBtn = document.getElementById('btnToggleDualMonitor');
    if (!toggleBtn) {
      toggleBtn = document.createElement('button');
      toggleBtn.id = 'btnToggleDualMonitor';
      toggleBtn.type = 'button';
      toggleBtn.className = 'px-2 py-0.5 rounded text-[10px] font-semibold border border-white/10 bg-white/[0.05] text-zinc-300 hover:text-white transition';
      toggleBtn.title = 'Toggle Side-by-Side Preview (Staged) & Program (On-Air) Monitor';
      toggleBtn.textContent = 'Dual';
      toggleBtn.addEventListener('click', () => {
        const s = typeof V2.getState === 'function' ? V2.getState() : globalThis.state;
        if (!s) return;
        s.dualMonitorMode = !s.dualMonitorMode;
        syncDualMonitorLayout(s);
        if (typeof globalThis.renderStagePreview === 'function') globalThis.renderStagePreview();
        if (typeof globalThis.scheduleSavePreferences === 'function') globalThis.scheduleSavePreferences();
      });
      const syncBadge = document.getElementById('syncChannelBadge');
      if (syncBadge && syncBadge.parentElement) syncBadge.parentElement.appendChild(toggleBtn);
      else headerRow.appendChild(toggleBtn);
    }

    let gridWrap = document.getElementById('vcMonitorsGrid');
    const mainVp = document.getElementById('stagePreviewViewport');
    if (!gridWrap && mainVp && mainVp.parentElement) {
      gridWrap = document.createElement('div');
      gridWrap.id = 'vcMonitorsGrid';
      gridWrap.className = 'vc-monitors-grid';

      const prevCell = document.createElement('div');
      prevCell.id = 'vcDualPreviewWrap';
      prevCell.className = 'vc-dual-cell';
      prevCell.innerHTML = `
        <div id="vcDualPreviewLabel" class="hidden vc-dual-label vc-dual-label-pvw">
          <span class="vc-dual-dot-pvw"></span>
          <span>PREVIEW (STAGED)</span>
        </div>
      `;
      mainVp.insertAdjacentElement('beforebegin', gridWrap);
      prevCell.appendChild(mainVp);
      gridWrap.appendChild(prevCell);
    }

    let pgmWrap = document.getElementById('vcDualProgramWrap');
    if (!pgmWrap && gridWrap) {
      pgmWrap = document.createElement('div');
      pgmWrap.id = 'vcDualProgramWrap';
      pgmWrap.className = 'hidden vc-dual-cell vc-dual-program-wrap';
      pgmWrap.innerHTML = `
        <div class="vc-dual-label vc-dual-label-pgm">
          <span class="vc-dual-dot-pgm"></span>
          <span>PROGRAM (ON AIR)</span>
        </div>
        <div id="vcDualProgramViewport" class="relative w-full aspect-video rounded-lg overflow-hidden border border-rose-500/45 bg-black">
          <div id="vcDualProgramVirtualStage" class="pointer-events-none" style="position:absolute;top:0;left:0;width:1920px;height:1080px;transform-origin:top left;"></div>
        </div>
      `;
      gridWrap.appendChild(pgmWrap);
    }
    return pgmWrap;
  }

  function syncDualMonitorLayout(s) {
    const V2 = typeof getV2 === 'function' ? getV2() : {};
    const pgmWrap = ensureDualMonitorUi();
    const gridWrap = document.getElementById('vcMonitorsGrid');
    const pvwLabel = document.getElementById('vcDualPreviewLabel');
    const toggleBtn = document.getElementById('btnToggleDualMonitor');
    const previewVp = document.getElementById('stagePreviewViewport');
    const dualOn = Boolean(s?.dualMonitorMode);

    if (toggleBtn) {
      toggleBtn.textContent = dualOn ? 'Dual ✓' : 'Dual';
      toggleBtn.setAttribute('aria-pressed', String(dualOn));
      toggleBtn.className = dualOn
        ? 'px-2 py-0.5 rounded text-[10px] font-semibold border border-emerald-500/50 bg-emerald-500/15 text-emerald-300 transition'
        : 'px-2 py-0.5 rounded text-[10px] font-semibold border border-white/10 bg-white/[0.05] text-zinc-300 hover:text-white transition';
    }

    if (gridWrap) gridWrap.classList.toggle('vc-monitors-dual-active', dualOn);
    if (pvwLabel) pvwLabel.classList.toggle('hidden', !dualOn);
    if (!pgmWrap) return;
    pgmWrap.classList.toggle('hidden', !dualOn);
    if (previewVp) previewVp.classList.toggle('vc-preview-staged-ring', dualOn);

    const pgmVp = document.getElementById('vcDualProgramViewport');
    const pgmStage = document.getElementById('vcDualProgramVirtualStage');
    if (dualOn && pgmVp && pgmStage && V2.virtualStage) {
      if (!unregProgram) unregProgram = V2.virtualStage.registerVirtualStage(pgmVp, pgmStage, 'contain');
      else V2.virtualStage.applyScale(pgmVp, pgmStage, 'contain');
      requestAnimationFrame(() => {
        if (typeof globalThis.syncPreviewVirtualStageScale === 'function') globalThis.syncPreviewVirtualStageScale();
        if (V2.virtualStage) V2.virtualStage.syncAll();
      });
    } else if (!dualOn && unregProgram) {
      unregProgram();
      unregProgram = null;
      disposeAllVideosIn(pgmStage);
      if (pgmStage) pgmStage.innerHTML = '';
      requestAnimationFrame(() => {
        if (typeof globalThis.syncPreviewVirtualStageScale === 'function') globalThis.syncPreviewVirtualStageScale();
      });
    }
  }

  function renderProgramMonitor(updateStageFn) {
    const V2 = typeof getV2 === 'function' ? getV2() : {};
    const s = typeof V2.getState === 'function' ? V2.getState() : globalThis.state;
    if (!s?.dualMonitorMode) return;
    const pgmStage = document.getElementById('vcDualProgramVirtualStage');
    if (pgmStage && typeof updateStageFn === 'function') updateStageFn(pgmStage, true);
  }

  function updateGlobalInspectorStatus(s) {
    if (!s) return;
    const V2 = typeof getV2 === 'function' ? getV2() : {};

    // Accessibility announcement for On-Air status changes (M3 + WCAG 2.2)
    if (s.lyricsIsLive) announceLiveStatus(`Lyrics on air: ${s.lyricsTitle || 'Worship Song'}`);
    else if (s.mediaIsLive) announceLiveStatus(`Media on air: ${s.mediaTitle || s.mediaType || 'Slide'}`);
    else if (s.isLive) announceLiveStatus('Scripture on air');
    else announceLiveStatus('Broadcast off air');

    let bar = document.getElementById('vcMediaHealthBanner');
    if (!bar) {
      const stageCard = document.getElementById('stagePreviewCard');
      if (!stageCard) return;
      bar = document.createElement('div');
      bar.id = 'vcMediaHealthBanner';
      bar.className = 'hidden vc-media-health-banner';
      stageCard.appendChild(bar);
    }

    if (s.mediaHealthStatus === 'fallback_shader' && s.mediaHealthMessage) {
      bar.classList.remove('hidden');
      bar.innerHTML = `<span class="vc-health-dot"></span><span class="truncate">${escapeHtml(s.mediaHealthMessage)}</span>`;
    } else {
      bar.classList.add('hidden');
      bar.textContent = '';
    }

    let pagerBar = document.getElementById('vcBiblePagerBar');
    const pgMeta = V2._lastBiblePagination;
    if (pgMeta && pgMeta.total > 1 && (s.presentationMode || 'lower_third') !== 'lower_third' && !s.lyricsIsLive) {
      if (!pagerBar) {
        const stageCard = document.getElementById('stagePreviewCard');
        if (!stageCard) return;
        pagerBar = document.createElement('div');
        pagerBar.id = 'vcBiblePagerBar';
        pagerBar.className = 'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[11px] text-zinc-300';
        pagerBar.innerHTML = `
          <span id="vcBiblePagerLabel" class="font-medium vc-tabular"></span>
          <div class="flex items-center gap-1">
            <button id="btnVcBiblePagePrev" type="button" class="px-2 py-0.5 rounded bg-white/[0.07] hover:bg-white/[0.15] border border-white/10 text-white font-semibold">◀ Prev</button>
            <button id="btnVcBiblePageNext" type="button" class="px-2 py-0.5 rounded bg-white/[0.07] hover:bg-white/[0.15] border border-white/10 text-white font-semibold">Next ▶</button>
          </div>
        `;
        stageCard.appendChild(pagerBar);
        pagerBar.querySelector('#btnVcBiblePagePrev')?.addEventListener('click', () => {
          const st = typeof V2.getState === 'function' ? V2.getState() : null;
          if (!st || !V2._lastBiblePagination) return;
          st.biblePageIndex = Math.max(0, (st.biblePageIndex || 0) - 1);
          if (typeof globalThis.renderStagePreview === 'function') globalThis.renderStagePreview();
          if (st.isLive && typeof globalThis.broadcastStateToOverlays === 'function') globalThis.broadcastStateToOverlays();
        });
        pagerBar.querySelector('#btnVcBiblePageNext')?.addEventListener('click', () => {
          const st = typeof V2.getState === 'function' ? V2.getState() : null;
          if (!st || !V2._lastBiblePagination) return;
          st.biblePageIndex = Math.min(V2._lastBiblePagination.total - 1, (st.biblePageIndex || 0) + 1);
          if (typeof globalThis.renderStagePreview === 'function') globalThis.renderStagePreview();
          if (st.isLive && typeof globalThis.broadcastStateToOverlays === 'function') globalThis.broadcastStateToOverlays();
        });
      }
      pagerBar.classList.remove('hidden');
      const lbl = pagerBar.querySelector('#vcBiblePagerLabel');
      if (lbl) lbl.textContent = `Verses ${pgMeta.range} — Page ${pgMeta.idx + 1} of ${pgMeta.total}`;
    } else if (pagerBar) {
      pagerBar.classList.add('hidden');
    }
  }

  return {
    dualMonitor: { ensureDualMonitorUi, syncDualMonitorLayout, renderProgramMonitor },
    inspector: { updateGlobalInspectorStatus, announceLiveStatus }
  };
}
