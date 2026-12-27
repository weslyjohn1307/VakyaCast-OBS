/* ============================================================================
 * VakyaCast v2 Unified Stage Look & Missing-Media Health Bar
 * One calm contextual bar across Bible / Media / Lyrics showing:
 *  - Active global link state (Linked vs Custom Override)
 *  - Actionable amber fallback banner whenever a background video is missing
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};

  function updateGlobalInspectorStatus(s) {
    if (!s) return;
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
      bar.innerHTML = `<span class="vc-health-dot"></span><span class="truncate">${s.mediaHealthMessage}</span>`;
    } else {
      bar.classList.add('hidden');
      bar.textContent = '';
    }

    // Contextual Multi-Verse Bible Page Stepper (appears ONLY when a range spans 2+ pages!)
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
          <span id="vcBiblePagerLabel" class="font-medium tabular-nums"></span>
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
          if (typeof global.renderStagePreview === 'function') global.renderStagePreview();
          if (st.isLive && typeof global.broadcastStateToOverlays === 'function') global.broadcastStateToOverlays();
        });
        pagerBar.querySelector('#btnVcBiblePageNext')?.addEventListener('click', () => {
          const st = typeof V2.getState === 'function' ? V2.getState() : null;
          if (!st || !V2._lastBiblePagination) return;
          st.biblePageIndex = Math.min(V2._lastBiblePagination.total - 1, (st.biblePageIndex || 0) + 1);
          if (typeof global.renderStagePreview === 'function') global.renderStagePreview();
          if (st.isLive && typeof global.broadcastStateToOverlays === 'function') global.broadcastStateToOverlays();
        });
      }
      pagerBar.classList.remove('hidden');
      const lbl = pagerBar.querySelector('#vcBiblePagerLabel');
      if (lbl) lbl.textContent = `Verses ${pgMeta.range} — Page ${pgMeta.idx + 1} of ${pgMeta.total}`;
    } else if (pagerBar) {
      pagerBar.classList.add('hidden');
    }
  }

  V2.inspector = {
    updateGlobalInspectorStatus
  };
})(typeof window !== 'undefined' ? window : globalThis);
