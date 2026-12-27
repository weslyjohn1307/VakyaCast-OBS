/* ============================================================================
 * VakyaCast v2 Dual Preview (Staged / Green) + Program (On-Air / Red) Monitor
 * Gives operators true broadcast switcher confidence inside Studio Monitor!
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};
  let unregProgram = null;

  function ensureDualMonitorUi() {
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
        const s = typeof V2.getState === 'function' ? V2.getState() : global.state;
        if (!s) return;
        s.dualMonitorMode = !s.dualMonitorMode;
        syncDualMonitorLayout(s);
        if (typeof global.renderStagePreview === 'function') global.renderStagePreview();
        if (typeof global.scheduleSavePreferences === 'function') global.scheduleSavePreferences();
      });
      const syncBadge = document.getElementById('syncChannelBadge');
      if (syncBadge && syncBadge.parentElement) {
        syncBadge.parentElement.appendChild(toggleBtn);
      } else {
        headerRow.appendChild(toggleBtn);
      }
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
    const pgmWrap = ensureDualMonitorUi();
    const gridWrap = document.getElementById('vcMonitorsGrid');
    const pvwLabel = document.getElementById('vcDualPreviewLabel');
    const toggleBtn = document.getElementById('btnToggleDualMonitor');
    const previewVp = document.getElementById('stagePreviewViewport');
    const dualOn = Boolean(s?.dualMonitorMode);

    if (toggleBtn) {
      toggleBtn.textContent = dualOn ? 'Dual ✓' : 'Dual';
      toggleBtn.className = dualOn
        ? 'px-2 py-0.5 rounded text-[10px] font-semibold border border-emerald-500/50 bg-emerald-500/15 text-emerald-300 transition'
        : 'px-2 py-0.5 rounded text-[10px] font-semibold border border-white/10 bg-white/[0.05] text-zinc-300 hover:text-white transition';
    }

    if (gridWrap) gridWrap.classList.toggle('vc-monitors-dual-active', dualOn);
    if (pvwLabel) pvwLabel.classList.toggle('hidden', !dualOn);
    if (!pgmWrap) return;
    pgmWrap.classList.toggle('hidden', !dualOn);
    if (previewVp) {
      previewVp.classList.toggle('vc-preview-staged-ring', dualOn);
    }

    const pgmVp = document.getElementById('vcDualProgramViewport');
    const pgmStage = document.getElementById('vcDualProgramVirtualStage');
    if (dualOn && pgmVp && pgmStage && V2.virtualStage) {
      if (!unregProgram) {
        unregProgram = V2.virtualStage.registerVirtualStage(pgmVp, pgmStage, 'contain');
      } else {
        V2.virtualStage.applyScale(pgmVp, pgmStage, 'contain');
      }
      // Also rescale preview stage immediately after switching 1-col -> 2-col width!
      requestAnimationFrame(() => {
        if (typeof global.syncPreviewVirtualStageScale === 'function') global.syncPreviewVirtualStageScale();
        if (V2.virtualStage) V2.virtualStage.syncAll();
      });
    } else if (!dualOn && unregProgram) {
      unregProgram();
      unregProgram = null;
      if (V2.videoDeck) V2.videoDeck.disposeAllVideosIn(pgmStage);
      if (pgmStage) pgmStage.innerHTML = '';
      requestAnimationFrame(() => {
        if (typeof global.syncPreviewVirtualStageScale === 'function') global.syncPreviewVirtualStageScale();
      });
    }
  }

  function renderProgramMonitor(updateStageFn) {
    const s = typeof V2.getState === 'function' ? V2.getState() : global.state;
    if (!s?.dualMonitorMode) return;
    const pgmStage = document.getElementById('vcDualProgramVirtualStage');
    if (pgmStage && typeof updateStageFn === 'function') {
      updateStageFn(pgmStage, true);
    }
  }

  V2.dualMonitor = {
    ensureDualMonitorUi,
    syncDualMonitorLayout,
    renderProgramMonitor
  };
})(typeof window !== 'undefined' ? window : globalThis);
