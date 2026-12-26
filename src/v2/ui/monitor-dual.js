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

    let pgmWrap = document.getElementById('vcDualProgramWrap');
    if (!pgmWrap) {
      pgmWrap = document.createElement('div');
      pgmWrap.id = 'vcDualProgramWrap';
      pgmWrap.className = 'hidden vc-dual-program-wrap';
      pgmWrap.innerHTML = `
        <div class="vc-dual-label vc-dual-label-pgm">
          <span class="vc-dual-dot-pgm"></span>
          <span>PROGRAM • ON AIR</span>
        </div>
        <div id="vcDualProgramViewport" class="relative w-full aspect-video rounded-lg overflow-hidden border border-rose-500/45 bg-black">
          <div id="vcDualProgramVirtualStage" class="pointer-events-none" style="position:absolute;top:0;left:0;width:1920px;height:1080px;transform-origin:top left;"></div>
        </div>
      `;
      const mainVp = document.getElementById('stagePreviewViewport');
      if (mainVp && mainVp.parentElement) {
        mainVp.insertAdjacentElement('afterend', pgmWrap);
      }
    }
    return pgmWrap;
  }

  function syncDualMonitorLayout(s) {
    const pgmWrap = ensureDualMonitorUi();
    const toggleBtn = document.getElementById('btnToggleDualMonitor');
    const previewVp = document.getElementById('stagePreviewViewport');
    const dualOn = Boolean(s?.dualMonitorMode);

    if (toggleBtn) {
      toggleBtn.textContent = dualOn ? 'Dual ✓' : 'Dual';
      toggleBtn.className = dualOn
        ? 'px-2 py-0.5 rounded text-[10px] font-semibold border border-emerald-500/50 bg-emerald-500/15 text-emerald-300 transition'
        : 'px-2 py-0.5 rounded text-[10px] font-semibold border border-white/10 bg-white/[0.05] text-zinc-300 hover:text-white transition';
    }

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
    } else if (!dualOn && unregProgram) {
      unregProgram();
      unregProgram = null;
      if (V2.videoDeck) V2.videoDeck.disposeAllVideosIn(pgmStage);
      if (pgmStage) pgmStage.innerHTML = '';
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
