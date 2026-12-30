    // ============================================================================
    // 6. UI RENDER FUNCTIONS
    // ============================================================================
    function renderAll() {
      const autoFormatted = getFormattedCitation();
      const inputEl = document.getElementById('customCitationInput');
      if (inputEl && document.activeElement !== inputEl) {
        inputEl.value = state.customOverride || autoFormatted;
      }

      const parallelEl = document.getElementById('englishParallelLabel');
      if (parallelEl) {
        parallelEl.textContent = `English: ${getEnglishParallelCitation()}`;
      }

      const chInput = document.getElementById('numChapterInput');
      const vStartInput = document.getElementById('numVerseStartInput');
      const vEndInput = document.getElementById('numVerseEndInput');
      const currentBook = getBookById(state.bookId);
      const maxCh = currentBook.verses.length;
      const maxV = currentBook.verses[state.chapter - 1] || 50;

      if (chInput && document.activeElement !== chInput) {
        chInput.max = maxCh;
        chInput.value = state.chapter;
      }
      if (vStartInput && document.activeElement !== vStartInput) {
        vStartInput.max = maxV;
        vStartInput.value = state.wholeChapter ? '' : (state.verseStart || 1);
        vStartInput.placeholder = state.wholeChapter ? 'All' : '1';
      }
      if (vEndInput && document.activeElement !== vEndInput) {
        vEndInput.max = maxV;
        vEndInput.value = (!state.wholeChapter && state.verseEnd) ? state.verseEnd : '';
      }

      const btnWholeCh = document.getElementById('btnSelectWholeChapter');
      if (btnWholeCh) {
        btnWholeCh.className = state.wholeChapter
          ? 'px-2.5 py-1.5 rounded-lg text-xs font-extrabold border border-amber-400 bg-amber-500 text-slate-950 shadow-sm transition'
          : 'px-2.5 py-1.5 rounded-lg text-xs font-bold border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 transition';
      }

      const btnWholeChTop = document.getElementById('btnWholeChapterGridTop');
      const badgeWholeCh = document.getElementById('wholeChBadgePreview');
      if (badgeWholeCh) {
        badgeWholeCh.textContent = `${state.chapter}వ అధ్యాయము`;
      }
      if (btnWholeChTop) {
        btnWholeChTop.className = state.wholeChapter
          ? 'w-full py-1.5 px-2.5 rounded-lg text-xs font-extrabold flex items-center justify-between bg-amber-500 text-slate-950 border border-amber-400 shadow-sm transition telugu-font-sans'
          : 'w-full py-1.5 px-2.5 rounded-lg text-xs font-bold flex items-center justify-between bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 transition telugu-font-sans';
      }

      // Update Live Header & Status Pill
      const btnLiveHeader = document.getElementById('btnToggleLiveHeader');
      const headerLiveText = document.getElementById('headerLiveText');
      const headerLiveDot = document.getElementById('headerLiveDot');
      const liveStatusPill = document.getElementById('liveStatusPill');

      if (state.isLive) {
        const syncedLive = isStagedMatchingLive();
        const liveRefText = state.liveProgram
          ? (state.liveProgram.customOverride || getFormattedCitation(state.liveProgram.bookId, state.liveProgram.chapter, state.liveProgram.verseStart, state.liveProgram.verseEnd, state.lang, state.liveProgram.wholeChapter))
          : getFormattedCitation();
        btnLiveHeader.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-1.5 transition border border-rose-400/50 bg-rose-600 hover:bg-rose-500 text-white on-air-glow';
        headerLiveText.textContent = 'ON AIR';
        headerLiveDot.className = 'w-2 h-2 rounded-full bg-white animate-ping';
        if (syncedLive) {
          liveStatusPill.className = 'text-[10px] font-semibold px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/30';
          liveStatusPill.textContent = '● ON AIR';
        } else {
          liveStatusPill.className = 'text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white text-zinc-950';
          liveStatusPill.textContent = `PREVIEW • TV: ${liveRefText}`;
        }
      } else {
        btnLiveHeader.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide flex items-center gap-1.5 transition border border-white/15 bg-white hover:bg-zinc-200 text-zinc-950';
        headerLiveText.textContent = 'GO LIVE';
        headerLiveDot.className = 'w-2 h-2 rounded-full bg-zinc-950';
        liveStatusPill.className = 'text-[10px] font-medium uppercase px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-400 border border-white/[0.08]';
        liveStatusPill.textContent = 'STANDBY';
      }

      // Bilingual Button State
      const btnBilingual = document.getElementById('btnToggleBilingual');
      if (btnBilingual) {
        btnBilingual.textContent = state.showBilingual ? 'Sub-label: ON' : 'Sub-label: OFF';
        btnBilingual.className = state.showBilingual
          ? 'px-2 py-1 rounded-lg text-[11px] font-semibold bg-white text-zinc-950 border border-white transition'
          : 'px-2 py-1 rounded-lg text-[11px] font-medium bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border border-white/[0.08] transition';
      }

      // Range Click Button State
      const btnRangeMode = document.getElementById('btnToggleRangeClickMode');
      if (btnRangeMode) {
        btnRangeMode.textContent = state.rangeClickMode ? 'Range: ON' : 'Range: OFF';
        btnRangeMode.className = state.rangeClickMode
          ? 'px-2 py-0.5 rounded text-[10px] font-semibold border border-white/20 bg-white/15 text-white transition'
          : 'px-2 py-0.5 rounded text-[10px] font-medium border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition';
      }

      // Update 3-Mode Presentation Switcher (Lower-Third | Scene Overlay | Full Screen) + Contextual Controls
      const pm = state.presentationMode || 'lower_third';
      document.querySelectorAll('.pres-mode-btn').forEach(btn => {
        const active = btn.getAttribute('data-pres-mode') === pm;
        btn.className = active
          ? 'pres-mode-btn px-2 py-1 rounded-md text-[11px] font-semibold bg-white text-zinc-950 transition'
          : 'pres-mode-btn px-2 py-1 rounded-md text-[11px] font-medium text-zinc-400 hover:text-white transition';
      });

      // Contextual / Conditional UI Visibility (Hide Irrelevant Controls Automatically!)
      const isLt = pm === 'lower_third';
      const isSceneOv = pm === 'scene_overlay';
      const isFs = pm === 'full_screen';
      const noVerseBody = state.ltDisplayMode === 'ref_only' || Boolean(state.wholeChapter);

      document.getElementById('wrapScreenPosition')?.classList.toggle('hidden', !isLt);
      document.getElementById('styleGroupLowerThird')?.classList.toggle('hidden', !isLt);
      document.getElementById('wrapShowBibleIcon')?.classList.toggle('hidden', !(isLt && state.ltDisplayMode === 'ref_only'));
      document.getElementById('styleGroupSceneOverlay')?.classList.toggle('hidden', !isSceneOv);
      document.getElementById('wrapBibleSplitWidth')?.classList.toggle('hidden', (state.bibleOverlayLayout || 'split_right') === 'transparent_full');
      // Backdrop Lab & Motion is ALWAYS visible across Lower-Third, Scene Overlay & Full-Screen!
      document.getElementById('styleGroupFullScreen')?.classList.remove('hidden');
      document.getElementById('wrapFsLayoutRow')?.classList.toggle('hidden', !isFs);
      document.getElementById('pureBlackHintNote')?.classList.toggle('hidden', state.fsBackdrop !== 'pure_black');

      // Contextual Sanctuary Backdrop Lab Visibility & Live WCAG AAA Contrast Meter
      const fsSrc = state.fsBackdropSource || 'shader';
      document.getElementById('fsBgPanelShader')?.classList.toggle('hidden', fsSrc !== 'shader');
      document.getElementById('fsBgPanelMedia')?.classList.toggle('hidden', fsSrc !== 'media');
      document.getElementById('fsBgPanelSolid')?.classList.toggle('hidden', fsSrc !== 'solid');
      const lockRefPos = state.fsLayout === 'frosted_card' || state.fsLayout === 'anchored_bar';
      document.getElementById('wrapFsRefPosition')?.classList.toggle('hidden', lockRefPos);

      document.querySelectorAll('.fs-bgsrc-btn').forEach(btn => {
        const active = btn.getAttribute('data-bg-src') === fsSrc;
        btn.className = active
          ? 'fs-bgsrc-btn px-2 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
          : 'fs-bgsrc-btn px-2 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
      });
      const rPos = state.fsRefPosition || 'top';
      document.querySelectorAll('.fs-refpos-btn').forEach(btn => {
        const active = btn.getAttribute('data-ref-pos') === rPos;
        btn.className = active
          ? 'fs-refpos-btn flex-1 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
          : 'fs-refpos-btn flex-1 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
      });
      const activePalKey = window.VakyaCastShaderEngine ? window.VakyaCastShaderEngine.resolvePaletteKey(state.fsShaderPreset) : (state.fsShaderPreset || 'holy_cobalt');
      document.querySelectorAll('.fs-shader-btn, .global-shader-btn').forEach(btn => {
        const active = btn.getAttribute('data-shader') === activePalKey;
        btn.classList.toggle('border-white', active);
        btn.classList.toggle('ring-1', active);
        btn.classList.toggle('ring-white/60', active);
        btn.classList.toggle('border-white/10', !active);
      });
      const engKey = window.VakyaCastShaderEngine ? window.VakyaCastShaderEngine.resolveEngineKey(state.fsShaderEngine, state.fsShaderMotion) : (state.fsShaderEngine || 'fluted_glass');
      document.querySelectorAll('.fs-engine-btn, .global-engine-btn').forEach(btn => {
        const active = btn.getAttribute('data-shader-engine') === engKey;
        const baseCls = btn.classList.contains('global-engine-btn') ? 'global-engine-btn' : 'fs-engine-btn';
        btn.className = active
          ? `${baseCls} py-1 px-1.5 rounded text-[10px] font-semibold bg-white text-zinc-950 truncate transition`
          : `${baseCls} py-1 px-1.5 rounded text-[10px] font-medium bg-white/[0.05] text-zinc-300 hover:text-white truncate transition`;
      });
      const nrgKey = state.fsEnergy || 'lift';
      document.querySelectorAll('.fs-energy-btn, .global-energy-btn').forEach(btn => {
        const active = btn.getAttribute('data-fs-energy') === nrgKey;
        const baseCls = btn.classList.contains('global-energy-btn') ? 'global-energy-btn' : 'fs-energy-btn';
        btn.className = active
          ? `${baseCls} py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition`
          : `${baseCls} py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition`;
      });
      const optSum = document.getElementById('opticalFinishSummary');
      if (optSum) {
        optSum.textContent = `Glass ${state.fsFlutedGlass ?? 82}% / Dust ${state.fsDustAmount ?? 48}%`;
      }
      const contrastBadge = document.getElementById('fsContrastBadge');
      if (contrastBadge && typeof computeEffectiveContrastRatio === 'function') {
        const ratio = computeEffectiveContrastRatio(state);
        if (ratio >= 7.0) {
          contrastBadge.textContent = `AAA ${ratio.toFixed(1)}:1 ✓`;
          contrastBadge.className = 'text-[10px] tabular-nums font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
        } else if (ratio >= 4.5) {
          contrastBadge.textContent = `AA ${ratio.toFixed(1)}:1 — Raise Dimmer`;
          contrastBadge.className = 'text-[10px] tabular-nums font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/35';
        } else {
          contrastBadge.textContent = `Low ${ratio.toFixed(1)}:1 — Raise Dimmer`;
          contrastBadge.className = 'text-[10px] tabular-nums font-semibold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40';
        }
      }
      document.getElementById('verseWorkbenchCard')?.classList.toggle('hidden', noVerseBody);
      document.getElementById('composerClauseStepGroup')?.classList.toggle('hidden', noVerseBody);
      document.getElementById('btnToggleBilingual')?.classList.toggle('hidden', state.lang === 'en');
      const mediaSplitRow = document.getElementById('wrapMediaSplitWidth');
      if (mediaSplitRow) {
        const isMediaSplit = state.mediaLayout === 'split_right_full' || state.mediaLayout === 'split_left_full';
        mediaSplitRow.classList.toggle('hidden', !isMediaSplit);
      }

      // Contextual Media Studio Visibility (Picture | Quote | Sermon Point | Map | Message Title)
      const mType = state.mediaType || 'picture';
      const isTitleCard = mType === 'title';
      const isTextCard = mType === 'quote' || mType === 'point';
      document.getElementById('mediaTitleBlockGroup')?.classList.toggle('hidden', !isTitleCard);
      document.getElementById('mediaTitleConfigGroup')?.classList.toggle('hidden', !isTitleCard);
      document.getElementById('mediaStandardLayoutGroup')?.classList.toggle('hidden', isTitleCard);
      document.getElementById('mediaStandardOptionsRow')?.classList.toggle('hidden', isTitleCard);
      document.getElementById('mediaDropZone')?.classList.toggle('hidden', isTitleCard);

      // Workspace-Aware Footer Shortcuts
      const curWs = document.body.dataset.workspace || 'bible';
      document.getElementById('footerHintsBible')?.classList.toggle('hidden', curWs !== 'bible');
      document.getElementById('footerHintsMedia')?.classList.toggle('hidden', curWs !== 'media');
      document.getElementById('footerHintsLyrics')?.classList.toggle('hidden', curWs !== 'lyrics');
      document.getElementById('mediaTextCardGroup')?.classList.toggle('hidden', !isTextCard);
      document.getElementById('wrapMediaPointLabel')?.classList.toggle('hidden', mType !== 'point');
      document.getElementById('wrapMediaQuoteText')?.classList.toggle('hidden', mType !== 'quote');
      document.getElementById('wrapMediaDropThumb')?.classList.toggle('hidden', isTextCard || isTitleCard);
      document.getElementById('mediaImageSourceGroup')?.classList.toggle('hidden', isTextCard || isTitleCard);
      document.getElementById('wrapMediaZoom')?.classList.toggle('hidden', isTextCard || isTitleCard);
      document.getElementById('wrapMediaSubModePills')?.classList.toggle('hidden', isTextCard || isTitleCard);
      document.getElementById('btnPreviewPlayTitle')?.classList.toggle('hidden', !isTitleCard);
      document.getElementById('btnReplayTitle')?.classList.toggle('hidden', !isTitleCard);
      document.getElementById('titleTimelineProgressWrap')?.classList.toggle('hidden', !isTitleCard);
      document.getElementById('wrapTitleHoldSeconds')?.classList.toggle('hidden', (state.titleHoldMode || 'auto') !== 'auto');
      document.getElementById('wrapTitlePosition')?.classList.toggle('hidden', (state.titleFormat || 'lt_cinematic') === 'full_bumper' || (state.titleFormat || 'lt_cinematic') === 'center_card');
      const btnAir = document.getElementById('btnPresentMediaNow');
      const btnHide = document.getElementById('btnHideMediaNow');
      if (btnAir && btnHide) {
        if (isTitleCard) {
          btnAir.textContent = '▶ Play Title';
          btnAir.title = 'Play Opening → Hold → Closure ON AIR (Alt+P)';
          btnHide.textContent = 'Close';
          btnHide.title = 'Play Closure Animation & Hide (Esc)';
        } else {
          btnAir.textContent = '▶ Show On Air (Alt+P)';
          btnAir.title = 'Show On Air & Switch OBS Scene (Hotkey: Alt+P)';
          btnHide.textContent = 'Hide';
          btnHide.title = 'Hide & Return to Center Stage';
        }
      }

      // Update Media Type Switcher active pills
      document.querySelectorAll('.media-type-btn').forEach(btn => {
        const active = btn.getAttribute('data-media-type') === mType;
        btn.className = active
          ? 'media-type-btn px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-zinc-950 transition'
          : 'media-type-btn px-2.5 py-1 rounded-md text-[11px] font-medium text-zinc-400 hover:text-white transition';
      });
      // Update Sub-text format pills
      const mSubMode = state.mediaSubMode || 'role_years';
      document.querySelectorAll('.media-submode-btn').forEach(btn => {
        const active = btn.getAttribute('data-submode') === mSubMode;
        btn.className = active
          ? 'media-submode-btn px-2 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
          : 'media-submode-btn px-2 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
      });
      // Update Image Source pills
      const mSrc = state.mediaSearchSource || 'smart';
      document.querySelectorAll('.media-src-btn').forEach(btn => {
        const active = btn.getAttribute('data-search-src') === mSrc;
        btn.className = active
          ? 'media-src-btn px-2 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
          : 'media-src-btn px-2 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
      });
      // Update Media Config Drawer Summary Badge
      const cfgBadge = document.getElementById('mediaConfigSummaryBadge');
      if (cfgBadge) {
        const layoutShort = {
          split_right_full: `Right Split ${state.mediaSplitWidth || 34}%`,
          split_left_full: `Left Split ${state.mediaSplitWidth || 34}%`,
          full_screen_media: 'Full-Screen TV',
          slide_right: 'Right Card',
          slide_left: 'Left Card',
          news_ots: 'OTS Box',
          center_spotlight: 'Spotlight'
        }[state.mediaLayout || 'split_right_full'] || 'Split';
        const zoomTxt = (state.mediaZoom && state.mediaZoom > 100 && !isTextCard) ? ` • ${state.mediaZoom}%` : '';
        const sceneTxt = state.obsAutoSwitchScene ? ` • ${state.obsPictureScene || 'Book Overlay'}` : '';
        if (isTitleCard) {
          const fmtLbl = { lt_cinematic: 'Lower-Third', lt_split_ribbon: 'Split Ribbon', center_card: 'Glass Card', full_bumper: 'Full Bumper' }[state.titleFormat || 'lt_cinematic'] || 'Lower-Third';
          const holdLbl = (state.titleHoldMode || 'auto') === 'auto' ? `Auto ${state.titleHoldSeconds || 8}s` : 'Manual Hold';
          cfgBadge.textContent = `${fmtLbl} • ${holdLbl}`;
        } else {
          cfgBadge.textContent = isTextCard ? `Broadcast Card${sceneTxt}` : `${layoutShort}${zoomTxt}${sceneTxt}`;
        }
      }

      // Update Picture / Title Live Status Pill & Staged Thumbnail
      const mediaPill = document.getElementById('mediaLiveStatusPill');
      if (mediaPill) {
        if (isTitleCard && state.titlePhase && state.titlePhase !== 'idle') {
          const phaseTxt = state.titlePhase === 'opening' ? '● OPENING' : (state.titlePhase === 'closing' ? '● CLOSING' : '● HOLDING');
          const prefix = state._mtPreviewActive && !state.mediaIsLive ? 'PREVIEW ' : '';
          mediaPill.textContent = prefix + phaseTxt;
          mediaPill.className = state.mediaIsLive
            ? 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/50 animate-pulse'
            : 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/40';
        } else if (state.mediaIsLive) {
          mediaPill.textContent = '● ON AIR';
          mediaPill.className = 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/50 animate-pulse';
        } else {
          mediaPill.textContent = '○ OFF AIR';
          mediaPill.className = 'px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/[0.05] text-zinc-400 border border-white/[0.08]';
        }
      }
      const stagedThumb = document.getElementById('stagedMediaThumb');
      if (stagedThumb && state.mediaImageSrc) {
        stagedThumb.src = state.mediaImageSrc;
        stagedThumb.style.objectPosition = state.mediaFocalPos === 'top' ? 'center top' : state.mediaFocalPos === 'bottom' ? 'center bottom' : 'center center';
      }

      // Update Lower-Third Mode Buttons (Calm Monochrome Active Pill)
      document.querySelectorAll('.lt-mode-btn').forEach(btn => {
        const m = btn.getAttribute('data-lt-mode');
        if (m === state.ltDisplayMode) {
          btn.className = 'lt-mode-btn px-2.5 py-1 rounded-lg text-xs font-semibold border border-white bg-white text-zinc-950 transition';
        } else {
          btn.className = 'lt-mode-btn px-2.5 py-1 rounded-lg text-xs font-medium border border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/[0.08] transition';
        }
      });

      // Update Collapsed Workbench Summary Badge
      const wbSummary = document.getElementById('workbenchSummaryBadge');
      if (wbSummary) {
        const teCnt = (state.selectedTeWordIndices || []).length;
        const enCnt = (state.selectedEnWordIndices || []).length;
        if (teCnt || enCnt) {
          const modeLbl = state.workbenchActionMode === 'part_only' ? 'Slice' : 'Highlight';
          wbSummary.textContent = `${modeLbl}: ${Math.max(teCnt, enCnt)}w`;
          wbSummary.className = 'text-[11px] px-2 py-0.5 rounded-md bg-white text-zinc-950 font-semibold';
        } else if (typeof state.activeClauseIndex === 'number' && state.activeClauseIndex >= 0) {
          const letter = String.fromCharCode(97 + state.activeClauseIndex);
          wbSummary.textContent = `Part ${letter}`;
          wbSummary.className = 'text-[11px] px-2 py-0.5 rounded-md bg-white text-zinc-950 font-semibold';
        } else {
          wbSummary.textContent = 'Full Verse';
          wbSummary.className = 'text-[11px] px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-400 border border-white/[0.07]';
        }
      }

      // Update Workbench Action Mode Buttons
      const btnModeHl = document.getElementById('btnWorkbenchModeHighlight');
      const btnModePart = document.getElementById('btnWorkbenchModePartOnly');
      if (btnModeHl && btnModePart) {
        if (state.workbenchActionMode === 'part_only') {
          btnModePart.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold border border-sky-400 bg-sky-500 text-slate-950 transition';
          btnModeHl.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-700 bg-slate-800 text-slate-300 hover:text-white transition';
        } else {
          btnModeHl.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold border border-amber-500 bg-amber-500/20 text-amber-300 transition';
          btnModePart.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-700 bg-slate-800 text-slate-300 hover:text-white transition';
        }
      }

      // Ensure active book is loaded in background (skip redundant re-render if already in memory)
      if (!memoryBibleBooksCache.te[state.bookId] || !memoryBibleBooksCache.en[state.bookId]) {
        ensureBookLoaded(state.bookId).then(() => {
          renderVerseWorkbench();
          renderChapterVerseFeed(true);
          renderStagePreview();
        });
      }

      syncJumpBarFromState();
      renderBookList();
      renderChapterGrid();
      renderVerseGrid();
      renderChapterVerseFeed(true);
      renderVerseWorkbench();
      renderStagePreview();
      renderQueueAndHistory();
      if (!renderAll._skipBroadcastOnce) broadcastStateToOverlays();
      renderAll._skipBroadcastOnce = false;
    }

    function renderVerseWorkbench() {
      const teContainer = document.getElementById('teluguWordTokensContainer');
      const enContainer = document.getElementById('englishWordTokensContainer');
      const clauseContainer = document.getElementById('clauseChipsContainer');
      const teBadge = document.getElementById('teSelectionCountBadge');
      const enBadge = document.getElementById('enSelectionCountBadge');
      if (!teContainer || !enContainer || !clauseContainer) return;

      const teText = getCombinedVerseText(state.bookId, state.chapter, state.verseStart, state.verseEnd, state.wholeChapter, 'te');
      const enText = getCombinedVerseText(state.bookId, state.chapter, state.verseStart, state.verseEnd, state.wholeChapter, 'en');

      const teWords = teText.split(/\s+/).filter(Boolean);
      const enWords = enText.split(/\s+/).filter(Boolean);
      const teClauses = splitVerseIntoClauses(teText);

      // Render Clause Chips (Full Verse, Part a, Part b, Part c...)
      let clauseHtml = `
        <button type="button" data-clause-idx="-1" class="clause-chip-btn px-2 py-0.5 rounded text-[11px] font-bold border transition ${
          state.activeClauseIndex === -1 && !state.selectedTeWordIndices.length && !state.selectedEnWordIndices.length
            ? 'bg-amber-500 text-slate-950 border-amber-400'
            : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
        }">
          Full Verse
        </button>
      `;
      teClauses.forEach((cl) => {
        const isClActive = state.activeClauseIndex === cl.index;
        clauseHtml += `
          <button type="button" data-clause-idx="${cl.index}" class="clause-chip-btn px-2 py-0.5 rounded text-[11px] vc-tabular font-bold border transition ${
            isClActive
              ? 'bg-sky-400 text-slate-950 border-sky-300'
              : 'bg-slate-900 text-sky-300 border-slate-700 hover:border-sky-500/50'
          }" title="${escapeHtml(cl.text)}">
            Part ${cl.letter} (${cl.endWordIdx - cl.startWordIdx + 1}w)
          </button>
        `;
      });
      clauseContainer.innerHTML = clauseHtml;

      clauseContainer.querySelectorAll('.clause-chip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-clause-idx'), 10);
          selectClauseByIndex(idx);
        });
      });

      // Render Telugu Word Tokens
      const teSelSet = new Set(state.selectedTeWordIndices);
      teContainer.innerHTML = teWords.map((w, idx) => {
        const isSelected = teSelSet.has(idx);
        return `
          <button
            type="button"
            data-te-word-idx="${idx}"
            class="te-word-chip px-1.5 py-0.5 rounded text-xs sm:text-sm font-semibold transition border ${
              isSelected
                ? 'bg-amber-500 text-slate-950 border-amber-300 font-extrabold shadow-sm'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-800'
            }"
          >${escapeHtml(w)}</button>
        `;
      }).join('');

      teContainer.querySelectorAll('.te-word-chip').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(btn.getAttribute('data-te-word-idx'), 10);
          toggleWordSelection('te', idx, e.shiftKey);
        });
      });

      // Render English Word Tokens
      const enSelSet = new Set(state.selectedEnWordIndices);
      enContainer.innerHTML = enWords.map((w, idx) => {
        const isSelected = enSelSet.has(idx);
        return `
          <button
            type="button"
            data-en-word-idx="${idx}"
            class="en-word-chip px-1.5 py-0.5 rounded text-xs font-medium transition border ${
              isSelected
                ? 'bg-sky-400 text-slate-950 border-sky-300 font-bold shadow-sm'
                : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 border-slate-800'
            }"
          >${escapeHtml(w)}</button>
        `;
      }).join('');

      enContainer.querySelectorAll('.en-word-chip').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt(btn.getAttribute('data-en-word-idx'), 10);
          toggleWordSelection('en', idx, e.shiftKey);
        });
      });

      if (teBadge) {
        teBadge.textContent = state.selectedTeWordIndices.length
          ? `${state.selectedTeWordIndices.length}/${teWords.length} words (${state.workbenchActionMode === 'part_only' ? 'Part Only' : 'Highlighted'})`
          : 'Full Verse';
      }
      if (enBadge) {
        enBadge.textContent = state.selectedEnWordIndices.length
          ? `${state.selectedEnWordIndices.length}/${enWords.length} words (${state.workbenchActionMode === 'part_only' ? 'Part Only' : 'Highlighted'})`
          : 'Full Verse';
      }
    }

    function toggleWordSelection(langKey, wordIdx, isShiftHeld) {
      const arrKey = langKey === 'te' ? 'selectedTeWordIndices' : 'selectedEnWordIndices';
      const current = state[arrKey].slice();
      state.activeClauseIndex = -1;

      if (isShiftHeld && current.length > 0) {
        const lastIdx = current[current.length - 1];
        const start = Math.min(lastIdx, wordIdx);
        const end = Math.max(lastIdx, wordIdx);
        const rangeSet = new Set(current);
        for (let i = start; i <= end; i++) rangeSet.add(i);
        state[arrKey] = Array.from(rangeSet).sort((a, b) => a - b);
      } else {
        const pos = current.indexOf(wordIdx);
        if (pos >= 0) {
          current.splice(pos, 1);
        } else {
          current.push(wordIdx);
        }
        state[arrKey] = current.sort((a, b) => a - b);
      }

      // Sync highlights into active liveProgram when highlighting the same ON-AIR verse
      if (state.isLive && state.liveProgram && isStagedMatchingLive()) {
        state.liveProgram[arrKey] = state[arrKey].slice();
        state.liveProgram.activeClauseIndex = -1;
      }

      if (state.ltDisplayMode === 'ref_only') {
        state.ltDisplayMode = langKey === 'en' ? 'ref_en' : 'ref_te';
      }
      renderAll();
    }

    function selectClauseByIndex(clauseIdx) {
      const teText = getCombinedVerseText(state.bookId, state.chapter, state.verseStart, state.verseEnd, state.wholeChapter, 'te');
      const enText = getCombinedVerseText(state.bookId, state.chapter, state.verseStart, state.verseEnd, state.wholeChapter, 'en');
      const teClauses = splitVerseIntoClauses(teText);
      const enClauses = splitVerseIntoClauses(enText);

      if (clauseIdx < 0 || !teClauses.length) {
        state.activeClauseIndex = -1;
        state.selectedTeWordIndices = [];
        state.selectedEnWordIndices = [];
        renderAll();
        return;
      }

      const safeTeIdx = Math.min(clauseIdx, teClauses.length - 1);
      const safeEnIdx = Math.min(clauseIdx, Math.max(0, enClauses.length - 1));
      state.activeClauseIndex = safeTeIdx;

      const teCl = teClauses[safeTeIdx];
      const teIndices = [];
      if (teCl) {
        for (let i = teCl.startWordIdx; i <= teCl.endWordIdx; i++) teIndices.push(i);
      }
      state.selectedTeWordIndices = teIndices;

      const enCl = enClauses[safeEnIdx];
      const enIndices = [];
      if (enCl) {
        for (let i = enCl.startWordIdx; i <= enCl.endWordIdx; i++) enIndices.push(i);
      }
      state.selectedEnWordIndices = enIndices;

      if (state.isLive && state.liveProgram && isStagedMatchingLive()) {
        state.liveProgram.activeClauseIndex = state.activeClauseIndex;
        state.liveProgram.selectedTeWordIndices = state.selectedTeWordIndices.slice();
        state.liveProgram.selectedEnWordIndices = state.selectedEnWordIndices.slice();
      }
      if (state.ltDisplayMode === 'ref_only') {
        state.ltDisplayMode = 'ref_te';
      }
      renderAll();
    }

    function stepClause(delta) {
      const teText = getCombinedVerseText(state.bookId, state.chapter, state.verseStart, state.verseEnd, state.wholeChapter, 'te');
      const teClauses = splitVerseIntoClauses(teText);
      if (!teClauses.length) return;
      let nextIdx = state.activeClauseIndex + delta;
      if (nextIdx < -1) nextIdx = teClauses.length - 1;
      if (nextIdx >= teClauses.length) nextIdx = -1;
      selectClauseByIndex(nextIdx);
      const label = nextIdx === -1 ? 'Full Verse' : `Part ${String.fromCharCode(97 + nextIdx)}`;
      showToast(`Clause Stepper: ${label}`);
    }

    // Full-Bible Concordance Search Engine (Searches Cached 66 Books + Built-in Corpus + Phonetic Telugu)
    function runConcordanceSearch(rawQuery) {
      const resultsEl = document.getElementById('concordanceResultsList');
      const countEl = document.getElementById('concordanceResultCount');
      if (!resultsEl) return;

      const qRaw = String(rawQuery || '').trim();
      if (!qRaw) {
        resultsEl.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">Type any Telugu word (e.g. <span class="text-amber-300">ప్రేమించెను</span>, <span class="text-amber-300">ద్రాక్షావల్లి</span>), English KJV phrase (<span class="text-sky-300">abide in me</span>), or phonetic Tanglish (<span class="text-emerald-300">preminchenu</span>, <span class="text-emerald-300">kaapari</span>).</div>`;
        if (countEl) countEl.textContent = '0 matches';
        return;
      }

      const scope = (document.getElementById('selectConcordanceScope')?.value) || 'ALL';
      const verFilter = (document.getElementById('selectConcordanceVersion')?.value) || 'BOTH';

      // Expand phonetic Tanglish terms if present
      const qLower = qRaw.toLowerCase();
      const mappedTeluguTerm = PHONETIC_TE_KEYWORDS[qLower] || null;
      const isExactPhrase = qRaw.startsWith('"') && qRaw.endsWith('"') && qRaw.length > 2;
      const cleanQuery = isExactPhrase ? qRaw.slice(1, -1).trim().toLowerCase() : qLower;
      const tokens = isExactPhrase ? [cleanQuery] : cleanQuery.split(/\s+/).filter(Boolean);

      // Build unified searchable verse map (combining BUILTIN_BIBLE_CORPUS and memoryBibleBooksCache)
      const candidateKeys = new Set(Object.keys(BUILTIN_BIBLE_CORPUS));
      for (const bId of Object.keys(memoryBibleBooksCache.te)) {
        const chs = memoryBibleBooksCache.te[bId] || {};
        for (const ch of Object.keys(chs)) {
          for (const v of Object.keys(chs[ch])) {
            candidateKeys.add(`${bId}:${ch}:${v}`);
          }
        }
      }
      for (const bId of Object.keys(memoryBibleBooksCache.en)) {
        const chs = memoryBibleBooksCache.en[bId] || {};
        for (const ch of Object.keys(chs)) {
          for (const v of Object.keys(chs[ch])) {
            candidateKeys.add(`${bId}:${ch}:${v}`);
          }
        }
      }

      const matches = [];
      for (const key of candidateKeys) {
        const [bStr, cStr, vStr] = key.split(':');
        const bId = parseInt(bStr, 10);
        const cNum = parseInt(cStr, 10);
        const vNum = parseInt(vStr, 10);
        const book = getBookById(bId);
        if (!book) continue;
        if (scope === 'OT' && book.testament !== 'OT') continue;
        if (scope === 'NT' && book.testament !== 'NT') continue;
        if (scope === 'BOOK' && bId !== state.bookId) continue;

        const teText = (memoryBibleBooksCache.te[bId]?.[cNum]?.[vNum]) || (BUILTIN_BIBLE_CORPUS[key]?.te) || '';
        const enText = (memoryBibleBooksCache.en[bId]?.[cNum]?.[vNum]) || (BUILTIN_BIBLE_CORPUS[key]?.en) || '';

        const hayTe = verFilter === 'EN' ? '' : teText.toLowerCase();
        const hayEn = verFilter === 'TE' ? '' : enText.toLowerCase();
        const combinedHay = `${hayTe} ${hayEn}`;

        let matched = tokens.every(t => combinedHay.includes(t));
        if (!matched && mappedTeluguTerm && hayTe.includes(mappedTeluguTerm)) {
          matched = true;
        }

        if (matched) {
          matches.push({ bookId: bId, chapter: cNum, verse: vNum, te: teText, en: enText });
          if (matches.length >= 80) break;
        }
      }

      if (countEl) countEl.textContent = `${matches.length} verse${matches.length === 1 ? '' : 's'}`;

      if (!matches.length) {
        resultsEl.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">No loaded verses matched "<strong>${escapeHtml(qRaw)}</strong>". Click <strong>Bible DB (OV+KJV)</strong> in the top bar to sync all 66 books offline!</div>`;
        return;
      }

      const highlightSearchSnippet = (text) => {
        let safe = escapeHtml(text);
        const highlightTerms = mappedTeluguTerm ? [...tokens, mappedTeluguTerm] : tokens;
        highlightTerms.forEach(term => {
          if (!term) return;
          const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const re = new RegExp(`(${escapedTerm})`, 'giu');
          safe = safe.replace(re, '<mark class="bg-amber-500/35 text-amber-200 px-1 rounded font-bold">$1</mark>');
        });
        return safe;
      };

      resultsEl.innerHTML = matches.map((m, idx) => {
        const refTe = getFormattedCitation(m.bookId, m.chapter, m.verse, null, 'te', false);
        const refEn = getEnglishParallelCitation(m.bookId, m.chapter, m.verse, null, false);
        return `
          <div class="p-2.5 hover:bg-slate-900/90 transition flex flex-col gap-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="text-xs font-extrabold text-amber-400">${escapeHtml(refTe)}</span>
                <span class="text-[11px] vc-tabular text-slate-400">${escapeHtml(refEn)}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <button type="button" data-conc-load="${idx}" class="conc-load-btn px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-sky-300 border border-slate-700">
                  Load in Workbench
                </button>
                <button type="button" data-conc-present="${idx}" class="conc-present-btn px-2.5 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-[11px] font-bold text-slate-950">
                  ▶ Present Ref+Verse
                </button>
              </div>
            </div>
            ${m.te ? `<div class="text-xs text-slate-100 leading-relaxed">${highlightSearchSnippet(m.te)}</div>` : ''}
            ${m.en ? `<div class="text-[11px] text-slate-400 leading-snug">${highlightSearchSnippet(m.en)}</div>` : ''}
          </div>
        `;
      }).join('');

      resultsEl.querySelectorAll('.conc-load-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = matches[parseInt(btn.getAttribute('data-conc-load'), 10)];
          if (!item) return;
          state.bookId = item.bookId;
          state.chapter = item.chapter;
          state.verseStart = item.verse;
          state.verseEnd = null;
          state.wholeChapter = false;
          state.customOverride = '';
          state.selectedTeWordIndices = [];
          state.selectedEnWordIndices = [];
          state.activeClauseIndex = -1;
          renderAll();
          showToast(`Loaded ${getFormattedCitation()} into Workbench`);
        });
      });

      resultsEl.querySelectorAll('.conc-present-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = matches[parseInt(btn.getAttribute('data-conc-present'), 10)];
          if (!item) return;
          state.bookId = item.bookId;
          state.chapter = item.chapter;
          state.verseStart = item.verse;
          state.verseEnd = null;
          state.wholeChapter = false;
          state.customOverride = '';
          state.selectedTeWordIndices = [];
          state.selectedEnWordIndices = [];
          state.activeClauseIndex = -1;
          if (state.ltDisplayMode === 'ref_only') state.ltDisplayMode = 'ref_te';
          presentLive();
        });
      });
    }

    function getBookDivisionDotColor(id) {
      if (id <= 5) return '#f59e0b';      // Law (Pentateuch)
      if (id <= 17) return '#10b981';     // OT History
      if (id <= 22) return '#38bdf8';     // Poetry & Wisdom
      if (id <= 39) return '#a78bfa';     // Prophets
      if (id <= 43) return '#f43f5e';     // Gospels
      if (id === 44) return '#fb923c';    // Acts
      if (id <= 65) return '#60a5fa';     // Epistles
      return '#facc15';                   // Revelation
    }

    function setNavStep(step) {
      const valid = ['books', 'chapters', 'verses', 'read'];
      state.navStep = valid.includes(step) ? step : 'read';
      const panes = {
        books: document.getElementById('navPaneBooks'),
        chapters: document.getElementById('navPaneChapters'),
        verses: document.getElementById('navPaneVerses'),
        read: document.getElementById('navPaneRead')
      };
      Object.entries(panes).forEach(([k, el]) => {
        if (el) el.classList.toggle('hidden', k !== state.navStep);
      });
      document.querySelectorAll('.nav-step-btn').forEach(btn => {
        const active = btn.getAttribute('data-nav-step') === state.navStep;
        btn.className = active
          ? 'nav-step-btn px-2.5 py-1 rounded-md text-xs font-semibold bg-white text-zinc-950 transition'
          : 'nav-step-btn px-2.5 py-1 rounded-md text-xs font-medium text-zinc-400 hover:text-white transition';
      });
      if (state.navStep === 'read') {
        renderChapterVerseFeed(true);
      }
    }

    function syncJumpBarFromState() {
      const book = getBookById(state.bookId);
      const jb = document.getElementById('jumpBookInput');
      const jc = document.getElementById('jumpChInput');
      const jv = document.getElementById('jumpVerseInput');
      if (jb && document.activeElement !== jb) {
        jb.value = getBookDisplayName(book, state.lang);
      }
      if (jc && document.activeElement !== jc) {
        jc.value = String(state.chapter || 1);
      }
      if (jv && document.activeElement !== jv) {
        jv.value = state.wholeChapter ? '' : (state.verseEnd ? `${state.verseStart}-${state.verseEnd}` : String(state.verseStart || 1));
      }
    }

    function renderBookList() {
      const container = document.getElementById('bookListContainer');
      if (!container) return;

      const q = (state.bookSearchQuery || '').trim().toLowerCase();
      const filtered = BIBLE_BOOKS.filter(b => {
        if (state.testamentFilter !== 'ALL' && b.testament !== state.testamentFilter) return false;
        if (!q) return true;
        return (
          b.te.toLowerCase().includes(q) ||
          b.te_full.toLowerCase().includes(q) ||
          b.en.toLowerCase().includes(q) ||
          b.hi.toLowerCase().includes(q) ||
          b.ta.toLowerCase().includes(q) ||
          String(b.id) === q ||
          b.aliases.some(a => a.toLowerCase().includes(q))
        );
      });

      container.innerHTML = filtered.map(b => {
        const isSelected = b.id === state.bookId;
        const primaryName = getBookDisplayName(b, state.lang);
        const dotColor = getBookDivisionDotColor(b.id);
        return `
          <button
            type="button"
            data-book-id="${b.id}"
            title="${escapeHtml(b.te_full)} (${escapeHtml(b.en)})"
            class="book-item-btn px-2 py-1.5 rounded-md text-left flex items-center gap-1.5 transition border ${
              isSelected
                ? 'bg-white text-zinc-950 border-white font-semibold'
                : 'bg-[#121216] hover:bg-white/[0.08] text-zinc-200 border-white/[0.07]'
            }"
          >
            <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background: ${isSelected ? '#09090b' : dotColor};"></span>
            <span class="text-xs telugu-font-sans leading-snug break-words min-w-0">${escapeHtml(primaryName)}</span>
          </button>
        `;
      }).join('');

      container.querySelectorAll('.book-item-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const newBookId = parseInt(btn.getAttribute('data-book-id'), 10);
          selectBook(newBookId);
          setNavStep('chapters');
        });
      });
    }

    function renderChapterGrid() {
      const container = document.getElementById('chapterGridContainer');
      const countLabel = document.getElementById('chapterCountLabel');
      if (!container) return;

      const book = getBookById(state.bookId);
      const totalChapters = book.verses.length;
      if (countLabel) countLabel.textContent = `${state.chapter}/${totalChapters}`;

      let html = '';
      for (let c = 1; c <= totalChapters; c++) {
        const isSelected = c === state.chapter;
        html += `
          <button
            type="button"
            data-chapter="${c}"
            class="chapter-cell-btn py-2 rounded-lg text-xs font-semibold tabular-nums transition border ${
              isSelected
                ? 'bg-white text-zinc-950 border-white'
                : 'bg-[#121216] hover:bg-white/[0.08] text-zinc-300 border-white/[0.07]'
            }"
          >
            ${c}
          </button>
        `;
      }
      container.innerHTML = html;

      container.querySelectorAll('.chapter-cell-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const ch = parseInt(btn.getAttribute('data-chapter'), 10);
          selectChapter(ch);
          setNavStep('verses');
        });
      });
    }

    function renderVerseGrid() {
      const container = document.getElementById('verseGridContainer');
      const countLabel = document.getElementById('verseCountLabel');
      if (!container) return;

      const book = getBookById(state.bookId);
      const totalVerses = book.verses[state.chapter - 1] || 30;
      if (countLabel) countLabel.textContent = `(${totalVerses})`;

      let html = '';
      for (let v = 1; v <= totalVerses; v++) {
        const isStart = !state.wholeChapter && v === state.verseStart;
        const isEnd = !state.wholeChapter && state.verseEnd && v === state.verseEnd;
        const isInRange = !state.wholeChapter && state.verseEnd && v > state.verseStart && v < state.verseEnd;

        let cellClass = 'bg-[#121216] hover:bg-white/[0.08] text-zinc-300 border-white/[0.07]';
        if (isStart || isEnd) {
          cellClass = 'bg-white text-zinc-950 border-white font-bold';
        } else if (isInRange) {
          cellClass = 'bg-white/20 text-white border-white/30 font-semibold';
        }

        html += `
          <button
            type="button"
            data-verse="${v}"
            class="verse-cell-btn py-2 rounded-lg text-xs tabular-nums transition border ${cellClass}"
          >
            ${v}
          </button>
        `;
      }
      container.innerHTML = html;

      container.querySelectorAll('.verse-cell-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const v = parseInt(btn.getAttribute('data-verse'), 10);
          handleVerseCellClick(v, e.shiftKey);
          if (!e.shiftKey && !state.awaitingRangeSecondClick) {
            setNavStep('read');
          }
        });
      });
    }

    function renderChapterVerseFeed(autoScroll = false) {
      const container = document.getElementById('chapterVerseFeedContainer');
      const titleEl = document.getElementById('chapterFeedTitleLabel');
      if (!container) return;

      const book = getBookById(state.bookId);
      const totalVerses = book.verses[state.chapter - 1] || 30;
      if (titleEl) {
        titleEl.textContent = `${getBookDisplayName(book, state.lang)} ${state.chapter} (${book.en} ${state.chapter})`;
      }

      const q = (state.feedFilterQuery || '').trim().toLowerCase();
      const lp = state.isLive ? state.liveProgram : null;
      const rows = [];

      for (let v = 1; v <= totalVerses; v++) {
        const teText = getRawSingleVerseText(state.bookId, state.chapter, v, 'te');
        const enText = getRawSingleVerseText(state.bookId, state.chapter, v, 'en');
        if (q && !teText.toLowerCase().includes(q) && !enText.toLowerCase().includes(q) && String(v) !== q) {
          continue;
        }
        const isSelected = !state.wholeChapter && (
          v === state.verseStart ||
          (state.verseEnd && v >= state.verseStart && v <= state.verseEnd)
        );
        const isLiveVerse = Boolean(
          lp && lp.bookId === state.bookId && lp.chapter === state.chapter &&
          !lp.wholeChapter && (v === lp.verseStart || (lp.verseEnd && v >= lp.verseStart && v <= lp.verseEnd))
        );

        rows.push(`
          <div
            data-feed-verse="${v}"
            class="feed-verse-row group flex items-start gap-2 px-2.5 py-2 rounded-lg border cursor-pointer transition ${
              isSelected
                ? 'bg-white/[0.11] border-white/30'
                : 'bg-[#111114] hover:bg-white/[0.05] border-white/[0.06]'
            }"
          >
            <div class="flex flex-col items-center gap-1 shrink-0 pt-0.5 w-11">
              <span class="text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded ${
                isSelected ? 'bg-white text-zinc-950' : 'bg-white/[0.06] text-zinc-400'
              }">${state.chapter}:${v}</span>
              ${isLiveVerse ? '<span class="text-[9px] font-bold text-rose-400 tracking-wide">● LIVE</span>' : ''}
            </div>
            <div class="flex-1 min-w-0 flex flex-col gap-1">
              <div class="text-[13px] text-zinc-100 telugu-font-sans leading-relaxed">${escapeHtml(teText)}</div>
              ${state.feedShowEnglish ? `<div class="text-xs text-zinc-400 leading-snug">${escapeHtml(enText)}</div>` : ''}
            </div>
            <button
              type="button"
              data-feed-play="${v}"
              class="feed-play-btn shrink-0 px-2 py-1 rounded-md text-[11px] font-semibold bg-white/[0.06] hover:bg-rose-600 text-zinc-300 hover:text-white border border-white/[0.08] transition"
              title="Present ${state.chapter}:${v} ON AIR immediately"
            >
              ▶
            </button>
          </div>
        `);
      }

      container.innerHTML = rows.length
        ? rows.join('')
        : `<div class="text-center py-8 text-xs text-zinc-500">No matching verses in ${escapeHtml(book.en)} ${state.chapter}.</div>`;

      container.querySelectorAll('.feed-verse-row').forEach(row => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('.feed-play-btn')) return;
          const v = parseInt(row.getAttribute('data-feed-verse'), 10);
          handleVerseCellClick(v, e.shiftKey);
        });
        row.addEventListener('dblclick', (e) => {
          if (e.target.closest('.feed-play-btn')) return;
          const v = parseInt(row.getAttribute('data-feed-verse'), 10);
          state.wholeChapter = false;
          state.verseStart = v;
          state.verseEnd = null;
          state.customOverride = '';
          presentLive();
        });
      });

      container.querySelectorAll('.feed-play-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const v = parseInt(btn.getAttribute('data-feed-play'), 10);
          state.wholeChapter = false;
          if (!(state.verseEnd && v >= state.verseStart && v <= state.verseEnd)) {
            state.verseStart = v;
            state.verseEnd = null;
          }
          state.customOverride = '';
          presentLive();
        });
      });

      if (autoScroll && !state.wholeChapter && state.verseStart) {
        const activeRow = container.querySelector(`[data-feed-verse="${state.verseStart}"]`);
        if (activeRow) {
          // Scroll ONLY inside the feed container — NEVER scroll window under the sticky header!
          const containerRect = container.getBoundingClientRect();
          const rowRect = activeRow.getBoundingClientRect();
          const delta = (rowRect.top - containerRect.top) - Math.max(0, (container.clientHeight - activeRow.clientHeight) / 2);
          container.scrollTop = Math.max(0, container.scrollTop + delta);
        }
      }
    }

    function playFullScreenGsapMotion(fsRoot, animStyle) {
      if (!fsRoot || typeof gsap === 'undefined' || !fsRoot.classList.contains('fs-visible')) return;
      if (fsRoot.getAttribute('data-fs-mode') === 'lyrics' && window.VakyaCastV2?.lyricsKinetic) {
        window.VakyaCastV2.lyricsKinetic.playKineticLyricsEntrance(fsRoot, {
          preset: state.lyricsKineticStyle || 'sanctuary_breath',
          section: state.lyricsSection || '',
          bpmSync: Boolean(state.fsBpmSync),
          bpm: state.fsBpm || 74,
          motionPaused: Boolean(state.fsMotionPaused)
        });
        return;
      }
      const refEl = fsRoot.querySelector('.fs-stage-ref');
      const divEl = fsRoot.querySelector('.fs-stage-divider');
      const verseEl = fsRoot.querySelector('.fs-stage-verse');
      const targets = [refEl, divEl, verseEl].filter(Boolean);
      if (!targets.length) return;
      gsap.killTweensOf(targets);

      const mode = (animStyle === 'sanctuary_dissolve' || animStyle === 'pop' || animStyle === 'spring_island')
        ? 'sanctuary_dissolve'
        : ((animStyle === 'editorial_wipe' || animStyle === 'wipe' || animStyle === 'laser_draw')
          ? 'editorial_wipe'
          : 'broadcast_mask');

      const tl = gsap.timeline();
      if (mode === 'sanctuary_dissolve') {
        if (refEl) tl.fromTo(refEl, { opacity: 0, scale: 0.99 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'power2.out', clearProps: 'transform' }, 0);
        if (divEl) tl.fromTo(divEl, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.22, ease: 'power2.out' }, 0.03);
        if (verseEl) tl.fromTo(verseEl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out', clearProps: 'transform' }, 0.05);
      } else if (mode === 'editorial_wipe') {
        // Vertical -0.35em bleed guarantees Telugu ottulu & dirgham are NEVER clipped even mid-wipe
        if (refEl) tl.fromTo(refEl, { opacity: 0, clipPath: 'inset(-0.35em 100% -0.35em 0)' }, { opacity: 1, clipPath: 'inset(-0.35em -0.1em -0.35em -0.1em)', duration: 0.44, ease: 'power3.out', clearProps: 'clipPath' }, 0);
        if (divEl) tl.fromTo(divEl, { scaleX: 0 }, { scaleX: 1, duration: 0.44, ease: 'power3.out' }, 0.08);
        if (verseEl) tl.fromTo(verseEl, { opacity: 0, clipPath: 'inset(-0.35em 100% -0.35em 0)' }, { opacity: 1, clipPath: 'inset(-0.35em -0.1em -0.35em -0.1em)', duration: 0.50, ease: 'power3.out', clearProps: 'clipPath' }, 0.14);
      } else {
        // Broadcast Rise (Default): Zero-Clip Vertical Glide (Never clips Telugu ascenders/ottulu)
        if (refEl) tl.fromTo(refEl, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.40, ease: 'power3.out', clearProps: 'transform' }, 0);
        if (divEl) tl.fromTo(divEl, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.44, ease: 'power3.out' }, 0.08);
        if (verseEl) tl.fromTo(verseEl, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.46, ease: 'power3.out', clearProps: 'transform' }, 0.13);
      }
    }

    // Playable Message Title Block GSAP Engine (Opening → Hold → Closure + 100% Offline CSS Fallback)
    const mtContainerPlayMeta = new WeakMap();
    const mtActiveTimelines = new WeakMap();
    let mtHoldTimerId = null;
    let mtOpenTimerId = null;
    let mtCloseTimerId = null;
    let mtProgressRafId = null;
    let mtHoldStartTs = 0;
    let mtHoldTotalMs = 8000;

    function clearMessageTitleTimers() {
      if (mtHoldTimerId) { clearTimeout(mtHoldTimerId); mtHoldTimerId = null; }
      if (mtOpenTimerId) { clearTimeout(mtOpenTimerId); mtOpenTimerId = null; }
      if (mtCloseTimerId) { clearTimeout(mtCloseTimerId); mtCloseTimerId = null; }
      if (mtProgressRafId) { cancelAnimationFrame(mtProgressRafId); mtProgressRafId = null; }
    }

    function setTitleProgressBar(pct, active = false) {
      const fill = document.getElementById('titleTimelineProgressFill');
      if (!fill) return;
      fill.style.width = `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`;
      fill.style.opacity = active ? '1' : '0.35';
    }

    function startTitleHoldCountdownBar(totalMs) {
      mtHoldStartTs = performance.now();
      mtHoldTotalMs = Math.max(1000, totalMs);
      const tick = () => {
        if (state.titlePhase !== 'holding') return;
        const elapsed = performance.now() - mtHoldStartTs;
        const pct = Math.min(100, (elapsed / mtHoldTotalMs) * 100);
        setTitleProgressBar(pct, true);
        const rem = Math.max(0, (mtHoldTotalMs - elapsed) / 1000);
        const pill = document.getElementById('mediaLiveStatusPill');
        if (pill && state.mediaType === 'title') {
          const pfx = state._mtPreviewActive && !state.mediaIsLive ? 'PREVIEW ' : '';
          pill.textContent = `${pfx}● HOLD ${rem.toFixed(1)}s`;
        }
        if (elapsed < mtHoldTotalMs) {
          mtProgressRafId = requestAnimationFrame(tick);
        }
      };
      mtProgressRafId = requestAnimationFrame(tick);
    }

    function playMessageTitleGsapMotion(mtRoot, phase, motionStyle, onCompleteCb) {
      if (!mtRoot) { if (onCompleteCb) onCompleteCb(); return; }
      const prevTl = mtActiveTimelines.get(mtRoot);
      if (prevTl) { try { prevTl.kill(); } catch (e) {} }

      const card = mtRoot.querySelector('.mt-card');
      const spine = mtRoot.querySelector('.mt-spine');
      const divider = mtRoot.querySelector('.mt-divider');
      const eyebrow = mtRoot.querySelector('.mt-eyebrow');
      const title = mtRoot.querySelector('.mt-title');
      const subtitle = mtRoot.querySelector('.mt-subtitle');
      const scripture = mtRoot.querySelector('.mt-scripture');
      const speaker = mtRoot.querySelector('.mt-speaker');
      const targets = [card, spine, divider, eyebrow, title, subtitle, scripture, speaker].filter(Boolean);

      // Offline CSS fallback if GSAP CDN is unavailable inside offline OBS
      if (typeof gsap === 'undefined') {
        if (phase === 'holding') {
          mtRoot.classList.remove('mt-hidden');
          mtRoot.classList.add('mt-visible');
          mtRoot.style.opacity = '1';
          mtRoot.style.visibility = 'visible';
          targets.forEach(el => { el.style.opacity = '1'; el.style.transform = ''; el.style.clipPath = ''; });
          return;
        }
        if (phase === 'closing') {
          mtRoot.classList.remove('mt-visible');
          mtRoot.classList.add('mt-hidden');
          setTimeout(() => { if (onCompleteCb) onCompleteCb(); }, 380);
        } else {
          mtRoot.classList.remove('mt-hidden');
          mtRoot.classList.add('mt-visible');
          setTimeout(() => { if (onCompleteCb) onCompleteCb(); }, 420);
        }
        return;
      }

      gsap.killTweensOf(targets);
      gsap.killTweensOf(mtRoot);
      const isBumper = mtRoot.getAttribute('data-mt-format') === 'full_bumper';
      const isCard = mtRoot.getAttribute('data-mt-format') === 'center_card';
      const tl = gsap.timeline({ onComplete: () => { if (onCompleteCb) onCompleteCb(); } });
      mtActiveTimelines.set(mtRoot, tl);

      if (phase === 'holding') {
        // Safety guarantee: on HOLD every single node MUST be 100% opaque & unclipped!
        gsap.set(mtRoot, { opacity: 1, visibility: 'visible' });
        gsap.set(targets, { opacity: 1, clearProps: 'transform,clipPath' });
        return;
      }

      if (phase === 'closing') {
        // Reverse Closure Choreography (~0.85s) — graceful broadcast exit
        if (speaker || scripture) tl.to([speaker, scripture].filter(Boolean), { opacity: 0, y: 6, duration: 0.24, ease: 'power2.in' }, 0);
        if (subtitle) tl.to(subtitle, { opacity: 0, y: 6, duration: 0.24, ease: 'power2.in' }, 0.05);
        if (title) {
          if (motionStyle === 'editorial_wipe') {
            tl.to(title, { opacity: 0, clipPath: 'inset(-0.35em 100% -0.35em 0)', duration: 0.30, ease: 'power3.in' }, 0.10);
          } else {
            tl.to(title, { opacity: 0, y: 10, duration: 0.30, ease: 'power3.in' }, 0.10);
          }
        }
        if (eyebrow) tl.to(eyebrow, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0.20);
        if (divider) tl.to(divider, { scaleX: 0, opacity: 0, duration: 0.28, ease: 'power3.inOut' }, 0.24);
        if (spine) tl.to(spine, isCard ? { scaleX: 0, opacity: 0, duration: 0.28, ease: 'power3.inOut' } : { scaleY: 0, opacity: 0, duration: 0.28, ease: 'power3.inOut' }, 0.26);
        if (card) tl.to(card, { opacity: 0, y: isCard ? 12 : 16, duration: 0.34, ease: 'power2.in' }, 0.38);
        tl.to(mtRoot, { opacity: 0, duration: isBumper ? 0.42 : 0.32, ease: 'power2.in' }, 0.42);
        return;
      }

      // Opening Choreography (~1.15s) — Series → Title → Subtitle/Scripture → Speaker
      gsap.set(mtRoot, { opacity: 1 });
      if (card) {
        tl.fromTo(card,
          { opacity: 0, y: isCard ? 16 : 22 },
          { opacity: 1, y: 0, duration: 0.40, ease: 'power3.out', clearProps: 'transform' },
          0
        );
      } else if (isBumper) {
        tl.fromTo(mtRoot, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0);
      }
      if (spine) {
        tl.fromTo(spine,
          isCard ? { scaleX: 0, opacity: 0 } : { scaleY: 0, opacity: 0 },
          isCard ? { scaleX: 1, opacity: 1, duration: 0.42, ease: 'power3.out' } : { scaleY: 1, opacity: 1, duration: 0.42, ease: 'power3.out' },
          0.08
        );
      }
      if (divider) tl.fromTo(divider, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.42, ease: 'power3.out' }, 0.14);
      if (eyebrow) tl.fromTo(eyebrow, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', clearProps: 'transform' }, 0.18);
      if (title) {
        if (motionStyle === 'sanctuary_dissolve') {
          tl.fromTo(title, { opacity: 0, scale: 0.985 }, { opacity: 1, scale: 1, duration: 0.50, ease: 'power2.out', clearProps: 'transform' }, 0.26);
        } else if (motionStyle === 'editorial_wipe') {
          // Bleed-safe vertical -0.35em guarantees Telugu diacritics & ottulu never clip!
          tl.fromTo(title, { opacity: 0, clipPath: 'inset(-0.35em 100% -0.35em 0)' }, { opacity: 1, clipPath: 'inset(-0.35em -0.1em -0.35em -0.1em)', duration: 0.54, ease: 'power3.out', clearProps: 'clipPath' }, 0.26);
        } else {
          tl.fromTo(title, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.52, ease: 'power3.out', clearProps: 'transform' }, 0.26);
        }
      }
      if (subtitle) tl.fromTo(subtitle, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.40, ease: 'power2.out', clearProps: 'transform' }, 0.44);
      if (scripture) tl.fromTo(scripture, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out', clearProps: 'transform' }, 0.52);
      if (speaker) tl.fromTo(speaker, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out', clearProps: 'transform' }, 0.62);
    }

    function readTitleInputsIntoState() {
      const g = id => document.getElementById(id);
      if (g('mtSeriesInput')) state.titleSeries = g('mtSeriesInput').value.trim();
      if (g('mtTitleInput')) state.titleText = g('mtTitleInput').value.trim() || 'Message Title';
      if (g('mtSubtitleInput')) state.titleSubtitle = g('mtSubtitleInput').value.trim();
      if (g('mtScriptureInput')) state.titleScripture = g('mtScriptureInput').value.trim();
      if (g('mtSpeakerInput')) state.titleSpeaker = g('mtSpeakerInput').value.trim();
      if (g('mtRoleInput')) state.titleRole = g('mtRoleInput').value.trim();
    }

    function stopMessageTitleHard() {
      clearMessageTitleTimers();
      state.titlePhase = 'idle';
      state.titleCloseAt = 0;
      state._mtPreviewActive = false;
      setTitleProgressBar(0, false);
    }

    function playMessageTitleSequence(isPreviewOnly = false) {
      readTitleInputsIntoState();
      clearMessageTitleTimers();
      state.mediaType = 'title';
      if (!isPreviewOnly) {
        // Strict mutual exclusion on air
        state.isLive = false;
        state.lyricsIsLive = false;
        clearAutoHideTimers();
        state.mediaIsLive = true;
        state._mtPreviewActive = false;
      } else {
        state._mtPreviewActive = true;
      }
      state.titlePhase = 'opening';
      state.titlePlayNonce = (state.titlePlayNonce || 0) + 1;
      const holdMsForDeadline = (state.titleHoldMode || 'auto') === 'auto'
        ? Math.max(3, parseInt(state.titleHoldSeconds, 10) || 8) * 1000
        : 0;
      state.titleCloseAt = holdMsForDeadline ? (Date.now() + 1150 + holdMsForDeadline) : 0;
      setTitleProgressBar(0, true);
      if (!isPreviewOnly) broadcastStateToOverlays();
      renderAll._skipBroadcastOnce = true;
      renderAll();

      // Advance to Holding phase after Opening (~1.15s) — only refresh stage/controls, never rebuild 66 books/feed!
      mtOpenTimerId = setTimeout(() => {
        if (state.titlePhase !== 'opening') return;
        state.titlePhase = 'holding';
        if (typeof syncUiControlsFromState === 'function') syncUiControlsFromState();
        if (!isPreviewOnly) broadcastStateToOverlays();
        renderStagePreview();
        if (holdMsForDeadline > 0) {
          startTitleHoldCountdownBar(holdMsForDeadline);
          mtHoldTimerId = setTimeout(() => {
            if (state.titlePhase === 'holding') closeMessageTitleSequence(false);
          }, holdMsForDeadline);
        } else {
          setTitleProgressBar(100, true);
        }
      }, 1150);

      showToast(isPreviewOnly ? 'Previewing Title sequence (Off-Air)' : `Title ON AIR: ${state.titleText}`);
    }

    function closeMessageTitleSequence(instant = false) {
      const wasActive = state.titlePhase !== 'idle' || (state.mediaType === 'title' && state.mediaIsLive);
      clearMessageTitleTimers();
      if (!wasActive) return;
      if (instant) {
        state.titlePhase = 'idle';
        state._mtPreviewActive = false;
        if (state.mediaType === 'title') state.mediaIsLive = false;
        setTitleProgressBar(0, false);
        renderAll();
        return;
      }
      state.titlePhase = 'closing';
      state.titleCloseAt = 0;
      setTitleProgressBar(100, false);
      renderStagePreview();
      broadcastStateToOverlays();
      if (typeof syncUiControlsFromState === 'function') syncUiControlsFromState();
      mtCloseTimerId = setTimeout(() => {
        state.titlePhase = 'idle';
        state._mtPreviewActive = false;
        if (state.mediaType === 'title') state.mediaIsLive = false;
        setTitleProgressBar(0, false);
        renderAll();
      }, 880);
    }

    // True Two-Way Binary-Search Broadcast Auto-Fit Engine (<2ms synchronous before paint — fills Safe TV Box cleanly!)
    function autoFitFullScreenStage(container) {
      if (!container) return;

      // A. Lower-Third Lyrics Two-Way 2D Auto-Fit (VakyaCastV2.autofit2d)
      const ltTarget = container.querySelector('[data-autofit-target="lyrics_lt"]');
      if (ltTarget && state.typoAutoFit !== false) {
        const ltWrap = container.querySelector('.lt-wrapper');
        const wrapW = ltWrap ? ltWrap.clientWidth : 0;
        const wrapH = ltWrap ? ltWrap.clientHeight : 0;
        if (wrapW > 120 && wrapH > 80) {
          const zoom = parseFloat(ltTarget.getAttribute('data-autofit-zoom')) || 1;
          const lineCount = parseInt(ltTarget.getAttribute('data-autofit-lines'), 10) || 2;
          const availW = ltTarget.clientWidth || wrapW * 0.90;
          const maxBandH = wrapH * (lineCount <= 2 ? 0.21 : 0.27);
          const scaleRatio = wrapW / 1920;
          if (window.VakyaCastV2?.autofit2d) {
            window.VakyaCastV2.autofit2d.fitLyricsTarget(ltTarget, ltTarget, availW, maxBandH, {
              lineCount, scaleRatio, zoom, isLowerThird: true,
              isTelugu: /[\u0C00-\u0C7F]/.test(ltTarget.textContent || '')
            });
          } else {
            ltTarget.style.fontSize = Math.max(10, 44 * scaleRatio * zoom).toFixed(1) + 'px';
          }
        }
        return;
      }

      const fsRoot = container.querySelector('.fs-wrapper[data-fs-root="1"]');
      const inner = fsRoot ? fsRoot.querySelector('.fs-inner-stage') : null;
      if (!fsRoot || !inner) return;
      inner.style.transform = '';

      const rootW = fsRoot.clientWidth;
      const rootH = fsRoot.clientHeight;
      if (rootW < 100 || rootH < 60) return;

      const cs = window.getComputedStyle(fsRoot);
      const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      const availW = Math.max(80, rootW - padX);
      const availH = Math.max(60, rootH - padY);
      const scaleRatio = rootW / 1920;

      // B. Full-Screen & Split Overlay Lyrics 2D Balanced-Phrase Auto-Fit
      const lyrTarget = inner.querySelector('[data-autofit-target="lyrics"]');
      if (lyrTarget && state.typoAutoFit !== false) {
        const lineCount = parseInt(lyrTarget.getAttribute('data-autofit-lines'), 10) || 2;
        const zoom = parseFloat(lyrTarget.getAttribute('data-autofit-zoom')) || 1;
        const isSplit = lyrTarget.getAttribute('data-autofit-split') === '1';
        const isEditorialDual = lyrTarget.getAttribute('data-autofit-editorial') === '1';
        if (window.VakyaCastV2?.autofit2d) {
          window.VakyaCastV2.autofit2d.fitLyricsTarget(lyrTarget, inner, availW, availH, {
            lineCount, scaleRatio: isSplit ? Math.min(1, rootW / 960) : scaleRatio, zoom,
            isSplit, isEditorialDual, isTelugu: /[\u0C00-\u0C7F]/.test(lyrTarget.textContent || '')
          });
        }
      }

      // C. Full-Screen Bible Two-Way Auto-Fit (grows short verses boldly, shrinks long multi-verse ranges cleanly!)
      const bibleTarget = inner.querySelector('[data-autofit-target="bible"]');
      if (bibleTarget && state.typoAutoFit !== false) {
        const nodes = Array.from(bibleTarget.querySelectorAll('[data-autofit-node="1"]'));
        if (nodes.length) {
          const zoom = parseFloat(bibleTarget.getAttribute('data-autofit-zoom')) || 1;
          const ceilPx = (nodes.length > 1 ? 82 : 112) * scaleRatio * zoom;
          let lo = Math.max(11, 22 * scaleRatio);
          let hi = Math.max(lo + 4, ceilPx);
          for (let i = 0; i < 8; i++) {
            const mid = (lo + hi) * 0.5;
            nodes.forEach((n, idx) => {
              n.style.fontSize = (idx === 1 ? mid * 0.80 : mid).toFixed(1) + 'px';
            });
            if (inner.scrollHeight <= availH) lo = mid; else hi = mid;
          }
          // M-01 Mandate: Reference MUST ALWAYS remain visibly larger (>= 1.18x) than the Verse body!
          const refPrimaryEl = inner.querySelector('.fs-stage-ref > span:first-child') || inner.querySelector('.fs-stage-ref');
          let refPx = refPrimaryEl ? (parseFloat(window.getComputedStyle(refPrimaryEl).fontSize) || 0) : 0;
          let versePx = lo;
          if (refPrimaryEl && refPx > 0) {
            const targetRefPx = Math.max(refPx, Math.min(124 * scaleRatio, versePx * 1.20));
            refPrimaryEl.style.fontSize = `${targetRefPx.toFixed(1)}px`;
            refPx = targetRefPx;
            if (versePx > refPx / 1.16) {
              versePx = refPx / 1.18;
            }
          }
          nodes.forEach((n, idx) => {
            n.style.fontSize = (idx === 1 ? versePx * 0.80 : versePx).toFixed(1) + 'px';
          });
          // Re-verify vertical fit after boosting reference so zero lines clip
          if (inner.scrollHeight > availH && refPrimaryEl) {
            const shrink = Math.max(0.62, (availH / inner.scrollHeight) * 0.98);
            refPrimaryEl.style.fontSize = `${(refPx * shrink).toFixed(1)}px`;
            nodes.forEach((n, idx) => {
              n.style.fontSize = ((idx === 1 ? versePx * 0.80 : versePx) * shrink).toFixed(1) + 'px';
            });
          }
        }
      }

      // Final safety guard: never clip bottom even on extreme custom fonts
      if (availH > 40 && inner.scrollHeight > availH) {
        const ratio = Math.max(0.52, +(availH / inner.scrollHeight).toFixed(3));
        inner.style.transform = `scale(${ratio})`;
      }
    }

    const overlayFirstPaintDone = new WeakSet();
    function updateStageContainer(container, isFullOverlay) {
      if (!container) return;
      const isFirstOverlayPaint = Boolean(isFullOverlay && !overlayFirstPaintDone.has(container));
      if (isFullOverlay) overlayFirstPaintDone.add(container);
      // Preview Monitor (!isFullOverlay) shows STAGED verse/highlights/clauses immediately (even while off-air or while another verse is live).
      // Pure OBS Overlay (isFullOverlay) ALWAYS renders the strict ON-AIR state (getLiveRenderState()).
      const renderSrc = isFullOverlay ? getLiveRenderState() : getPreviewRenderState();
      const html = buildLowerThirdMarkup(renderSrc, isFullOverlay);
      const lyricsActive = Boolean(renderSrc.lyricsIsLive) || (!isFullOverlay && document.body.dataset.workspace === 'lyrics' && !renderSrc.isLive && !renderSrc.mediaIsLive);
      const isTitleActive = renderSrc.mediaType === 'title' && (Boolean(renderSrc.mediaIsLive) || (!isFullOverlay && document.body.dataset.workspace === 'media' && !renderSrc.isLive && !renderSrc.lyricsIsLive));
      const isFullScreen = !isTitleActive && (lyricsActive
        ? ((renderSrc.lyricsMode || 'full_screen') === 'full_screen' || (renderSrc.lyricsMode || 'full_screen') === 'scene_overlay')
        : ((renderSrc.presentationMode || 'lower_third') === 'full_screen' || (renderSrc.presentationMode || 'lower_third') === 'scene_overlay'));
      // Strict persistent DOM guard: only reuse existingFs when BOTH active mode matches (prevents stale LYRICS badge leaking into Media/Bible!)
      const existingFs = (isFullScreen && !isTitleActive) ? container.querySelector('.fs-wrapper[data-fs-root="1"]') : null;
      const existingIsLyrics = Boolean(existingFs && existingFs.getAttribute('data-fs-mode') === 'lyrics');
      const canReuseFs = Boolean(existingFs && (existingIsLyrics === lyricsActive));

      if (isFullScreen && canReuseFs) {
        const wasVisible = existingFs.classList.contains('fs-visible');
        const tpl = document.createElement('template');
        tpl.innerHTML = html;
        const nextFs = tpl.content.querySelector('.fs-wrapper[data-fs-root="1"]');
        const nextMedia = tpl.content.querySelector('.media-overlay-wrapper');

        if (nextFs) {
          // CRITICAL GUARD: Remove any stale Message Title overlay (z-30) so it NEVER freezes on top of Quote/Bible!
          const staleMt = container.querySelector('.mt-overlay-wrapper[data-mt-root="1"]');
          if (staleMt) staleMt.remove();
          // Sync sibling Staged Preview badge (so LYRICS PREVIEW • OFF AIR disappears immediately when going ON AIR!)
          const existingStagedBadge = container.querySelector(':scope > .vc-staged-preview-badge');
          const nextStagedBadge = tpl.content.querySelector('.vc-staged-preview-badge');
          if (existingStagedBadge && !nextStagedBadge) {
            existingStagedBadge.remove();
          } else if (!existingStagedBadge && nextStagedBadge) {
            container.insertBefore(nextStagedBadge, existingFs);
          } else if (existingStagedBadge && nextStagedBadge && existingStagedBadge.outerHTML !== nextStagedBadge.outerHTML) {
            existingStagedBadge.replaceWith(nextStagedBadge);
          }
          // Sync Media Overlay cleanly without disturbing persistent WebGL Quote/Point canvas or Full-Screen backdrop
          const existingMedia = container.querySelector('.media-overlay-wrapper');
          if (existingMedia && nextMedia) {
            if (existingMedia.getAttribute('data-media-root') === '1' && nextMedia.getAttribute('data-media-root') === '1') {
              existingMedia.className = nextMedia.className;
              existingMedia.style.cssText = nextMedia.style.cssText;
              const exMBg = existingMedia.querySelector('.fs-backdrop-layer');
              const nxMBg = nextMedia.querySelector('.fs-backdrop-layer');
              if (exMBg && nxMBg) {
                if (exMBg.getAttribute('data-bg-key') !== nxMBg.getAttribute('data-bg-key')) {
                  if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(exMBg);
                  exMBg.replaceWith(nxMBg);
                }
              } else if (exMBg && !nxMBg) {
                if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(exMBg);
                exMBg.remove();
              } else if (!exMBg && nxMBg) {
                existingMedia.insertBefore(nxMBg, existingMedia.firstChild);
              }
              const exMBadge = existingMedia.querySelector('.vc-media-staged-badge');
              const nxMBadge = nextMedia.querySelector('.vc-media-staged-badge');
              if (exMBadge && !nxMBadge) exMBadge.remove();
              else if (!exMBadge && nxMBadge) existingMedia.insertBefore(nxMBadge, existingMedia.querySelector('.media-card-inner'));
              const exMIn = existingMedia.querySelector('.media-card-inner');
              const nxMIn = nextMedia.querySelector('.media-card-inner');
              if (exMIn && nxMIn && exMIn.getAttribute('data-media-content-key') !== nxMIn.getAttribute('data-media-content-key')) {
                exMIn.replaceWith(nxMIn);
              }
            } else if (existingMedia.outerHTML !== nextMedia.outerHTML) {
              existingMedia.replaceWith(nextMedia);
            }
          } else if (existingMedia && !nextMedia) {
            if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(existingMedia);
            existingMedia.remove();
          } else if (!existingMedia && nextMedia) {
            container.insertBefore(nextMedia, existingFs);
          }

          // Update Full-Screen wrapper classes & styles IN PLACE so fade-out & verse swaps NEVER blink!
          existingFs.className = nextFs.className;
          existingFs.style.cssText = nextFs.style.cssText;
          if (nextFs.getAttribute('data-vc-139-webgl') === '1') {
            existingFs.setAttribute('data-vc-139-webgl', '1');
            existingFs.setAttribute('data-vc-139-slide', nextFs.getAttribute('data-vc-139-slide') || '0');
            existingFs.setAttribute('data-vc-139-energy', nextFs.getAttribute('data-vc-139-energy') || 'calm');
            existingFs.setAttribute('data-vc-139-clear', nextFs.getAttribute('data-vc-139-clear') || '0');
          } else {
            existingFs.removeAttribute('data-vc-139-webgl');
            existingFs.removeAttribute('data-vc-139-slide');
            existingFs.removeAttribute('data-vc-139-energy');
            existingFs.removeAttribute('data-vc-139-clear');
          }

          // Sync Sanctuary Backdrop Layer via single-slot BackdropController (zero stacked layers, zero WebGL leaks!)
          const nextBg = nextFs.querySelector('.fs-backdrop-layer');
          if (window.VakyaCastV2?.backdropController?.mountOrUpdateBackdrop) {
            window.VakyaCastV2.backdropController.mountOrUpdateBackdrop(existingFs, nextBg || null);
          } else {
            const existingBg = existingFs.querySelector(':scope > .fs-backdrop-layer:not([data-bg-dying="1"])');
            if (existingBg && nextBg && existingBg.getAttribute('data-bg-key') !== nextBg.getAttribute('data-bg-key')) {
              if (window.VakyaCastShaderEngine?.disposeAllIn) window.VakyaCastShaderEngine.disposeAllIn(existingBg);
              existingBg.replaceWith(nextBg);
            } else if (existingBg && !nextBg) {
              if (window.VakyaCastShaderEngine?.disposeAllIn) window.VakyaCastShaderEngine.disposeAllIn(existingBg);
              existingBg.remove();
            } else if (!existingBg && nextBg) {
              existingFs.insertBefore(nextBg, existingFs.firstChild);
            }
          }

          // Sync Plane 2 contrast scrim (.vc-139-contrast-scrim <-> .vc-lyric-center-scrim)
          const exScrim = existingFs.querySelector(':scope > .vc-139-contrast-scrim, :scope > .vc-lyric-center-scrim');
          const nxScrim = nextFs.querySelector(':scope > .vc-139-contrast-scrim, :scope > .vc-lyric-center-scrim');
          if (exScrim && nxScrim && exScrim.className !== nxScrim.className) {
            exScrim.replaceWith(nxScrim);
          } else if (exScrim && !nxScrim) {
            exScrim.remove();
          } else if (!exScrim && nxScrim) {
            existingFs.insertBefore(nxScrim, existingFs.querySelector('.fs-inner-stage'));
          }

          // Sync Plane 4 foreground gold dust video (.vc-139-fg-dust) with deterministic ADR-005 decoder disposal
          const exDust = existingFs.querySelector(':scope > .vc-139-fg-dust');
          const nxDust = nextFs.querySelector(':scope > .vc-139-fg-dust');
          if (exDust && nxDust) {
            if (exDust.getAttribute('src') !== nxDust.getAttribute('src')) {
              if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeVideoElement(exDust);
              exDust.replaceWith(nxDust);
            }
          } else if (exDust && !nxDust) {
            if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeVideoElement(exDust);
            exDust.remove();
          } else if (!exDust && nxDust) {
            existingFs.appendChild(nxDust);
          }

          // Replace inner stage when content/layout changed & fire crisp GSAP broadcast motion
          const existingInner = existingFs.querySelector('.fs-inner-stage');
          const nextInner = nextFs.querySelector('.fs-inner-stage');
          let contentChanged = false;
          if (existingInner && nextInner) {
            const prevKey = existingInner.getAttribute('data-fs-content-key');
            const nextKey = nextInner.getAttribute('data-fs-content-key');
            if (prevKey !== nextKey || (!nextKey && existingInner.innerHTML !== nextInner.innerHTML)) {
              existingInner.replaceWith(nextInner);
              contentChanged = true;
            }
          } else if (nextInner) {
            existingFs.appendChild(nextInner);
            contentChanged = true;
          }

          autoFitFullScreenStage(container);
          syncAllBackdropLayers(container, renderSrc);
          syncVandanambuWebGL(container, isFullOverlay);
          if (window.VakyaCastV2?.compositor) {
            window.VakyaCastV2.compositor.applyPlane3SafeRect(container, renderSrc);
            window.VakyaCastV2.compositor.updatePlane4Hud(container, isFullOverlay, renderSrc);
          }
          const nowVisible = existingFs.classList.contains('fs-visible');
          if (nowVisible && (!wasVisible || contentChanged)) {
            playFullScreenGsapMotion(existingFs, state.animStyle);
          }
          return;
        }
      }

      // Persistent DOM guard for VISIBLE Live WebGL Quote / Sermon Point Cards (zero blink when morphing shaders/text; never traps Full-Screen -> Lower-Third transitions!)
      const existingMediaCard = !isFullScreen && !isTitleActive && !container.querySelector('.fs-wrapper[data-fs-root="1"]') && !container.querySelector('.mt-overlay-wrapper[data-mt-root="1"]')
        ? container.querySelector('.media-overlay-wrapper.media-visible[data-media-root="1"]')
        : null;
      if (existingMediaCard && (renderSrc.mediaType === 'quote' || renderSrc.mediaType === 'point')) {
        const tplMc = document.createElement('template');
        tplMc.innerHTML = html;
        const nextMediaCard = tplMc.content.querySelector('.media-overlay-wrapper[data-media-root="1"]');
        if (nextMediaCard && nextMediaCard.classList.contains('media-visible')) {
          existingMediaCard.className = nextMediaCard.className;
          existingMediaCard.style.cssText = nextMediaCard.style.cssText;
          const exBg = existingMediaCard.querySelector('.fs-backdrop-layer');
          const nxBg = nextMediaCard.querySelector('.fs-backdrop-layer');
          if (exBg && nxBg) {
            if (exBg.getAttribute('data-bg-key') !== nxBg.getAttribute('data-bg-key')) {
              if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(exBg);
              exBg.replaceWith(nxBg);
            }
          } else if (exBg && !nxBg) {
            if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(exBg);
            exBg.remove();
          } else if (!exBg && nxBg) {
            existingMediaCard.insertBefore(nxBg, existingMediaCard.firstChild);
          }
          const exMBadge = existingMediaCard.querySelector('.vc-media-staged-badge');
          const nxMBadge = nextMediaCard.querySelector('.vc-media-staged-badge');
          if (exMBadge && !nxMBadge) exMBadge.remove();
          else if (!exMBadge && nxMBadge) existingMediaCard.insertBefore(nxMBadge, existingMediaCard.querySelector('.media-card-inner'));
          const exIn = existingMediaCard.querySelector('.media-card-inner');
          const nxIn = nextMediaCard.querySelector('.media-card-inner');
          if (exIn && nxIn && exIn.getAttribute('data-media-content-key') !== nxIn.getAttribute('data-media-content-key')) {
            exIn.replaceWith(nxIn);
          }
          // Replace all non-media siblings cleanly so outer positioned Lower-Third shells & floor scrims always stay exact
          Array.from(container.children).forEach(ch => {
            if (ch !== existingMediaCard) ch.remove();
          });
          Array.from(tplMc.content.children).forEach(ch => {
            if (ch !== nextMediaCard) container.appendChild(ch);
          });
          syncAllBackdropLayers(container, renderSrc);
          return;
        }
      }

      // Persistent DOM guard for Playable Message Title Block (zero blink across Opening → Hold → Closure!)
      const existingMt = container.querySelector('.mt-overlay-wrapper[data-mt-root="1"]');
      if (existingMt && (renderSrc.mediaType === 'title') && !lyricsActive && !renderSrc.isLive) {
        const tplMt = document.createElement('template');
        tplMt.innerHTML = html;
        const nextMt = tplMt.content.querySelector('.mt-overlay-wrapper[data-mt-root="1"]');
        if (nextMt && existingMt.getAttribute('data-mt-key') === nextMt.getAttribute('data-mt-key')) {
          existingMt.setAttribute('data-mt-phase', nextMt.getAttribute('data-mt-phase') || 'idle');
          const curPhase = renderSrc.titlePhase || 'idle';
          const curNonce = renderSrc.titlePlayNonce || 0;
          const meta = mtContainerPlayMeta.get(container) || { nonce: -1, phase: 'idle' };
          if (curPhase === 'opening' && curNonce !== meta.nonce) {
            existingMt.className = nextMt.className;
            mtContainerPlayMeta.set(container, { nonce: curNonce, phase: 'opening' });
            playMessageTitleGsapMotion(existingMt, 'opening', renderSrc.titleMotion || 'broadcast_mask');
          } else if (curPhase === 'holding' && meta.phase !== 'holding') {
            existingMt.className = nextMt.className;
            mtContainerPlayMeta.set(container, { nonce: curNonce, phase: 'holding' });
            playMessageTitleGsapMotion(existingMt, 'holding', renderSrc.titleMotion || 'broadcast_mask');
          } else if (curPhase === 'closing' && meta.phase !== 'closing') {
            mtContainerPlayMeta.set(container, { nonce: curNonce, phase: 'closing' });
            playMessageTitleGsapMotion(existingMt, 'closing', renderSrc.titleMotion || 'broadcast_mask');
          } else if (curPhase === 'idle' && meta.phase !== 'idle') {
            existingMt.className = nextMt.className;
            mtContainerPlayMeta.set(container, { nonce: curNonce, phase: 'idle' });
          } else {
            existingMt.className = nextMt.className;
          }
          syncAllBackdropLayers(container, renderSrc);
          return;
        }
      }

      // Persistent backdrop guard for Lower-Thirds (Bible LT & Lyrics LT) so verse/lyric steps NEVER tear down active <video> or WebGL2 shaders!
      const preservedLtBg = (!isFullScreen && !isTitleActive)
        ? container.querySelector('.lt-wrapper .fs-backdrop-layer[data-bg-key]')
        : null;
      if (preservedLtBg) {
        const tplLt = document.createElement('template');
        tplLt.innerHTML = html;
        const nextLtBg = tplLt.content.querySelector('.lt-wrapper .fs-backdrop-layer[data-bg-key]');
        if (nextLtBg && preservedLtBg.getAttribute('data-bg-key') === nextLtBg.getAttribute('data-bg-key')) {
          const prevLtWrap = preservedLtBg.closest('.lt-wrapper');
          const nextLtWrap = nextLtBg.closest('.lt-wrapper');
          const prevLtParent = preservedLtBg.parentElement;
          const nextLtParent = nextLtBg.parentElement;
          if (prevLtWrap && nextLtWrap && prevLtParent && nextLtParent && prevLtParent.className === nextLtParent.className) {
            // Detach live backdrop layer, replace container safely, and re-insert live backdrop in place (0ms decoder/shader restart!)
            preservedLtBg.remove();
            if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(container);
            container.innerHTML = html;
            const freshLtBg = container.querySelector('.lt-wrapper .fs-backdrop-layer[data-bg-key]');
            if (freshLtBg && freshLtBg.getAttribute('data-bg-key') === preservedLtBg.getAttribute('data-bg-key')) {
              freshLtBg.replaceWith(preservedLtBg);
            } else {
              if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(preservedLtBg);
              if (window.VakyaCastShaderEngine?.disposeAllIn) window.VakyaCastShaderEngine.disposeAllIn(preservedLtBg);
            }
            syncAllBackdropLayers(container, renderSrc);
            if (window.VakyaCastV2?.compositor) {
              window.VakyaCastV2.compositor.applyPlane3SafeRect(container, renderSrc);
              window.VakyaCastV2.compositor.updatePlane4Hud(container, isFullOverlay, renderSrc);
            }
            return;
          }
        }
      }

      // Explicitly dispose any outgoing <video> decoders & WebGL contexts before full DOM replace (zero GPU/context leaks!)
      destroyVandanambuWebGL(container);
      if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(container);
      if (window.VakyaCastShaderEngine?.disposeAllIn) window.VakyaCastShaderEngine.disposeAllIn(container);
      container.innerHTML = html;
      const mtRoot = container.querySelector('.mt-overlay-wrapper[data-mt-root="1"]');
      if (mtRoot) {
        const curPhase = renderSrc.titlePhase || 'idle';
        const curNonce = renderSrc.titlePlayNonce || 0;
        const meta = mtContainerPlayMeta.get(container) || { nonce: -1, phase: 'idle' };
        if (curPhase === 'opening' && curNonce !== meta.nonce) {
          mtContainerPlayMeta.set(container, { nonce: curNonce, phase: 'opening' });
          playMessageTitleGsapMotion(mtRoot, 'opening', renderSrc.titleMotion || 'broadcast_mask');
        } else if (curPhase === 'holding') {
          mtContainerPlayMeta.set(container, { nonce: curNonce, phase: 'holding' });
          playMessageTitleGsapMotion(mtRoot, 'holding', renderSrc.titleMotion || 'broadcast_mask');
        } else if (curPhase === 'closing' && meta.phase !== 'closing') {
          mtContainerPlayMeta.set(container, { nonce: curNonce, phase: 'closing' });
          playMessageTitleGsapMotion(mtRoot, 'closing', renderSrc.titleMotion || 'broadcast_mask');
        } else {
          mtContainerPlayMeta.set(container, { nonce: curNonce, phase: curPhase });
        }
      }
      if (isFullScreen) {
        autoFitFullScreenStage(container);
        const fsRoot = container.querySelector('.fs-wrapper[data-fs-root="1"]');
        if (fsRoot && fsRoot.classList.contains('fs-visible') && !isFirstOverlayPaint) {
          playFullScreenGsapMotion(fsRoot, state.animStyle);
        }
      } else if (lyricsActive) {
        autoFitFullScreenStage(container);
      }
      // UNIVERSAL BACKDROP SYNC: Activates WebGL Shaders & Loop Videos in EVERY mode (Full-Screen, Scene Overlay, Lower-Third, Quote/Point, Lyrics & Message Title!)
      syncAllBackdropLayers(container, renderSrc);
      syncVandanambuWebGL(container, isFullOverlay);
      if (window.VakyaCastV2?.compositor) {
        window.VakyaCastV2.compositor.applyPlane3SafeRect(container, renderSrc);
        window.VakyaCastV2.compositor.updatePlane4Hud(container, isFullOverlay, renderSrc);
      }
    }

    const vc139Controllers = new WeakMap();
    let vc139ScriptPromise = null;

    function resolveVandanambuBaseUrl() {
      try {
        if (window.location && /^https?:/i.test(window.location.protocol)) {
          return window.location.origin;
        }
        // On file:/// (OBS Browser Source on Church PC), load via local Bridge (CORS *) to avoid file:/// WebGL texture taint
        return 'http://127.0.0.1:8765';
      } catch (_) {
        return 'http://127.0.0.1:8765';
      }
    }

    function loadVandanambuWebGLScript() {
      if (window.VakyaCastVandanambuWebGL?.mount) return Promise.resolve(window.VakyaCastVandanambuWebGL);
      if (vc139ScriptPromise) return vc139ScriptPromise;
      vc139ScriptPromise = new Promise((resolve) => {
        const s = document.createElement('script');
        const base = resolveVandanambuBaseUrl();
        s.src = (base ? `${base}/vendor/vandanambu_139_webgl.js` : 'vendor/vandanambu_139_webgl.js');
        s.async = true;
        s.onload = () => resolve(window.VakyaCastVandanambuWebGL || null);
        s.onerror = () => { vc139ScriptPromise = null; resolve(null); };
        document.head.appendChild(s);
      });
      return vc139ScriptPromise;
    }

    function destroyVandanambuWebGL(container) {
      if (!container) return;
      const entry = vc139Controllers.get(container);
      if (entry) {
        try { entry.ctrl.destroy(); } catch (_) {}
        try {
          if (entry.fsEl && entry.fsEl.isConnected) {
            const bgLayer = entry.fsEl.querySelector(':scope > .fs-backdrop-layer');
            if (bgLayer) bgLayer.style.visibility = '';
            const inner = entry.fsEl.querySelector('.fs-inner-stage');
            if (inner) inner.style.opacity = '';
          }
        } catch (_) {}
        vc139Controllers.delete(container);
      }
    }

    function syncVandanambuWebGL(container, isFullOverlay) {
      if (!container) return;
      const fsEl = container.querySelector('.fs-wrapper[data-fs-root="1"][data-vc-139-webgl="1"]');
      const isStageView = Boolean(typeof IS_STAGE_MODE !== 'undefined' ? IS_STAGE_MODE : /[?&]mode=stage\b/i.test(window.location?.search || ''));
      const isOverlayView = Boolean(typeof IS_OVERLAY_MODE !== 'undefined' ? IS_OVERLAY_MODE : /[?&]mode=overlay\b/i.test(window.location?.search || ''));
      const shouldRun = Boolean(fsEl && fsEl.classList.contains('fs-visible') && !isStageView && (!isOverlayView || isFullOverlay));
      if (!shouldRun) {
        destroyVandanambuWebGL(container);
        return;
      }
      const slideIdx = Math.max(0, Math.min(12, parseInt(fsEl.getAttribute('data-vc-139-slide') || '0', 10) || 0));
      const energyVal = fsEl.getAttribute('data-vc-139-energy') || 'calm';
      const clearVal = fsEl.getAttribute('data-vc-139-clear') === '1';
      const existing = vc139Controllers.get(container);
      if (existing && existing.fsEl === fsEl) {
        if (existing.slideIdx !== slideIdx) {
          existing.slideIdx = slideIdx;
          existing.ctrl.setSlide(slideIdx);
        }
        if (existing.ctrl.setEnergy) existing.ctrl.setEnergy(energyVal);
        if (existing.ctrl.setClearText) existing.ctrl.setClearText(clearVal);
        const inner = fsEl.querySelector('.fs-inner-stage');
        if (inner) inner.style.opacity = '0';
        return;
      }
      destroyVandanambuWebGL(container);
      loadVandanambuWebGLScript().then((api) => {
        const liveFs = container.querySelector('.fs-wrapper[data-fs-root="1"][data-vc-139-webgl="1"]');
        if (!api || !api.mount) {
          // Graceful fallback if Bridge is offline on file:///: show crisp HTML lyrics!
          if (liveFs) {
            const innerFb = liveFs.querySelector('.fs-inner-stage');
            if (innerFb) innerFb.style.opacity = '1';
          }
          return;
        }
        if (!liveFs || !liveFs.isConnected || !liveFs.classList.contains('fs-visible')) return;
        const curExisting = vc139Controllers.get(container);
        const curSlide = Math.max(0, Math.min(12, parseInt(liveFs.getAttribute('data-vc-139-slide') || '0', 10) || 0));
        const curEnergy = liveFs.getAttribute('data-vc-139-energy') || 'calm';
        const curClear = liveFs.getAttribute('data-vc-139-clear') === '1';
        if (curExisting && curExisting.fsEl === liveFs) {
          if (curExisting.slideIdx !== curSlide) {
            curExisting.slideIdx = curSlide;
            curExisting.ctrl.setSlide(curSlide);
          }
          if (curExisting.ctrl.setEnergy) curExisting.ctrl.setEnergy(curEnergy);
          if (curExisting.ctrl.setClearText) curExisting.ctrl.setClearText(curClear);
          return;
        }
        destroyVandanambuWebGL(container);
        // Dispose redundant DOM video inside liveFs so GPU only decodes inside WebGL!
        if (window.VakyaCastV2?.videoDeck) window.VakyaCastV2.videoDeck.disposeAllVideosIn(liveFs);
        const bgLayer = liveFs.querySelector(':scope > .fs-backdrop-layer');
        if (bgLayer) bgLayer.style.visibility = 'hidden';
        const inner = liveFs.querySelector('.fs-inner-stage');
        if (inner) inner.style.opacity = '0';
        const ctrl = api.mount(liveFs, { isPreview: !isFullOverlay, baseUrl: resolveVandanambuBaseUrl() });
        if (ctrl) {
          ctrl.setSlide(curSlide);
          if (ctrl.setEnergy) ctrl.setEnergy(curEnergy);
          if (ctrl.setClearText) ctrl.setClearText(curClear);
          vc139Controllers.set(container, { fsEl: liveFs, ctrl, slideIdx: curSlide });
        }
      });
    }

    function syncPreviewVirtualStageScale() {
      const vp = document.getElementById('stagePreviewViewport');
      const vStage = document.getElementById('previewVirtual1080Stage');
      if (vp && vStage) {
        if (window.VakyaCastV2?.virtualStage) {
          window.VakyaCastV2.virtualStage.applyScale(vp, vStage, 'contain');
        } else {
          const w = vp.clientWidth;
          if (w > 60) vStage.style.transform = `scale(${(w / 1920).toFixed(5)})`;
        }
      }
      if (window.VakyaCastV2?.virtualStage) window.VakyaCastV2.virtualStage.syncAll();
    }

    let _stageRenderRafId = 0;
    let _stageRenderPendingBroadcast = false;

    function scheduleStageRender(shouldBroadcast = false) {
      if (shouldBroadcast) _stageRenderPendingBroadcast = true;
      if (_stageRenderRafId) return;
      _stageRenderRafId = requestAnimationFrame(() => {
        _stageRenderRafId = 0;
        const doBroadcast = _stageRenderPendingBroadcast;
        _stageRenderPendingBroadcast = false;
        renderStagePreview();
        if (doBroadcast) broadcastStateToOverlays();
      });
    }

    function renderStagePreview() {
      syncPreviewVirtualStageScale();
      const vStage = document.getElementById('previewVirtual1080Stage') || document.getElementById('previewLowerThirdMount');
      if (vStage && !document.body.classList.contains('vc-stage-confidence-mode')) {
        updateStageContainer(vStage, false);
      }
      // DUAL MONITOR PROGRAM PREVIEW (only renders when user toggles Dual mode ON!)
      if (window.VakyaCastV2?.dualMonitor) {
        window.VakyaCastV2.dualMonitor.renderProgramMonitor(updateStageContainer);
      }
      // FIX HIDDEN DOUBLE-RENDER GPU/VIDEO LEAK:
      // Mount #pureOverlayAnchor ONLY when ?mode=overlay (or Fullscreen Overlay Test) is actually visible!
      const pureOverlayRoot = document.getElementById('pureOverlayRoot');
      const pureOverlayAnchor = document.getElementById('pureOverlayAnchor');
      if (pureOverlayAnchor && pureOverlayRoot && !pureOverlayRoot.classList.contains('hidden')) {
        updateStageContainer(pureOverlayAnchor, true);
      }
      // Rear Stage Confidence Display (?mode=stage)
      if (document.body.classList.contains('vc-stage-confidence-mode') && window.VakyaCastV2?.stageConfidence) {
        window.VakyaCastV2.stageConfidence.renderStageConfidence(getLiveRenderState());
      }
      if (window.VakyaCastV2?.obsTally) {
        window.VakyaCastV2.obsTally.renderTallyIndicator(state);
      }
    }

    function loadItemIntoPreview(item) {
      if (!item) return;
      state.bookId = item.bookId;
      state.chapter = item.chapter;
      state.verseStart = item.verseStart;
      state.verseEnd = item.verseEnd;
      state.wholeChapter = Boolean(item.wholeChapter || !item.verseStart);
      state.customOverride = '';
      state.selectedTeWordIndices = [];
      state.selectedEnWordIndices = [];
      state.activeClauseIndex = -1;
      state.biblePageIndex = 0;
      setNavStep('read');
      renderAll();
      showToast(`Loaded in Preview: ${getFormattedCitation()} (Enter to Air)`);
    }

    function formatHistoryTime(ts) {
      if (!ts) return '';
      try {
        return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      } catch (e) {
        return '';
      }
    }

    function renderQueueAndHistory() {
      const qContainer = document.getElementById('queueListContainer');
      if (qContainer) {
        if (!state.queue.length) {
          qContainer.innerHTML = `<div class="col-span-2 text-center py-6 text-xs text-zinc-500">Queue is empty. Click "+ Queue" or press Shift+Enter to pin verses for the service.</div>`;
        } else {
          qContainer.innerHTML = state.queue.map((item, idx) => {
            const isItemWhole = Boolean(item.wholeChapter || !item.verseStart);
            const label = getFormattedCitation(item.bookId, item.chapter, item.verseStart, item.verseEnd, state.lang, isItemWhole);
            const enLabel = getEnglishParallelCitation(item.bookId, item.chapter, item.verseStart, item.verseEnd, isItemWhole);
            const isCurrent = item.bookId === state.bookId && item.chapter === state.chapter && Boolean(state.wholeChapter) === isItemWhole && (isItemWhole || (item.verseStart === state.verseStart && item.verseEnd === state.verseEnd));

            return `
              <div class="flex items-center justify-between gap-1.5 p-2 rounded-lg border transition ${
                isCurrent ? 'bg-white/[0.11] border-white/30' : 'bg-[#111114] border-white/[0.07] hover:border-white/20'
              }">
                <button
                  type="button"
                  data-queue-preview="${idx}"
                  class="queue-preview-btn flex-1 text-left min-w-0"
                  title="Click to Preview • ▶ or Alt+${idx + 1} to Present Live"
                >
                  <div class="flex items-center gap-1.5">
                    ${idx < 9 ? `<span class="text-[10px] tabular-nums px-1.5 py-0.5 rounded bg-white/[0.07] text-zinc-300 shrink-0">Alt+${idx + 1}</span>` : ''}
                    <span class="text-xs font-semibold text-zinc-100 telugu-font-sans leading-snug break-words">${escapeHtml(label)}</span>
                  </div>
                  <div class="text-[10px] text-zinc-500 mt-0.5">${escapeHtml(enLabel)}</div>
                </button>
                <div class="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    data-queue-play="${idx}"
                    class="queue-play-btn px-2 py-1 rounded-md text-[10px] font-semibold bg-white/[0.06] hover:bg-rose-600 text-zinc-300 hover:text-white border border-white/[0.08] transition"
                    title="Present ON AIR (Alt+${idx + 1})"
                  >
                    ▶
                  </button>
                  <button
                    type="button"
                    data-queue-remove="${idx}"
                    class="queue-remove-btn text-zinc-500 hover:text-rose-400 px-1 py-1 text-xs"
                    title="Remove from Queue"
                  >
                    ✕
                  </button>
                </div>
              </div>
            `;
          }).join('');

          qContainer.querySelectorAll('.queue-preview-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              const idx = parseInt(btn.getAttribute('data-queue-preview'), 10);
              loadItemIntoPreview(state.queue[idx]);
            });
          });
          qContainer.querySelectorAll('.queue-play-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const idx = parseInt(btn.getAttribute('data-queue-play'), 10);
              fireQueueSlot(idx);
            });
          });
          qContainer.querySelectorAll('.queue-remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              const idx = parseInt(btn.getAttribute('data-queue-remove'), 10);
              state.queue.splice(idx, 1);
              safeSetStorage(STORAGE_KEY_QUEUE, state.queue);
              renderQueueAndHistory();
            });
          });
        }
      }

      const hContainer = document.getElementById('historyChipsContainer');
      if (hContainer) {
        if (!state.history.length) {
          hContainer.innerHTML = `<div class="text-center py-8 text-xs text-zinc-500">No verses presented yet. Verses you air appear here automatically.</div>`;
        } else {
          const lp = state.isLive ? state.liveProgram : null;
          hContainer.innerHTML = state.history.map((item, idx) => {
            const isItemWhole = Boolean(item.wholeChapter || !item.verseStart);
            const label = getFormattedCitation(item.bookId, item.chapter, item.verseStart, item.verseEnd, state.lang, isItemWhole);
            const enLabel = getEnglishParallelCitation(item.bookId, item.chapter, item.verseStart, item.verseEnd, isItemWhole);
            const snippetRaw = isItemWhole
              ? ''
              : getRawSingleVerseText(item.bookId, item.chapter, item.verseStart, 'te');
            const snippet = snippetRaw.length > 78 ? snippetRaw.slice(0, 78) + '…' : snippetRaw;
            const timeStr = formatHistoryTime(item.presentedAt);
            const isStaged = item.bookId === state.bookId && item.chapter === state.chapter && Boolean(state.wholeChapter) === isItemWhole && (isItemWhole || (item.verseStart === state.verseStart && item.verseEnd === state.verseEnd));
            const isLiveRow = Boolean(lp && lp.bookId === item.bookId && lp.chapter === item.chapter && Boolean(lp.wholeChapter) === isItemWhole && (isItemWhole || (lp.verseStart === item.verseStart && lp.verseEnd === item.verseEnd)));

            return `
              <div
                data-hist-idx="${idx}"
                class="hist-row-item flex items-start justify-between gap-2 px-2.5 py-2 rounded-lg border cursor-pointer transition ${
                  isStaged ? 'bg-white/[0.10] border-white/30' : 'bg-[#111114] hover:bg-white/[0.05] border-white/[0.07]'
                }"
                title="Click to load in Preview • Double-click or ▶ to Present ON AIR"
              >
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-xs font-semibold text-zinc-100 telugu-font-sans">${escapeHtml(label)}</span>
                    <span class="text-[10px] text-zinc-500">${escapeHtml(enLabel)}</span>
                    ${isLiveRow ? '<span class="text-[9px] font-bold text-rose-400">● ON AIR</span>' : ''}
                    ${timeStr ? `<span class="text-[10px] text-zinc-600 ml-auto tabular-nums">${escapeHtml(timeStr)}</span>` : ''}
                  </div>
                  ${snippet ? `<div class="text-[11px] text-zinc-400 telugu-font-sans mt-0.5 leading-snug">${escapeHtml(snippet)}</div>` : ''}
                </div>
                <button
                  type="button"
                  data-hist-play="${idx}"
                  class="hist-play-btn shrink-0 px-2 py-1 rounded-md text-[10px] font-semibold bg-white/[0.06] hover:bg-rose-600 text-zinc-300 hover:text-white border border-white/[0.08] transition mt-0.5"
                  title="Present ON AIR immediately"
                >
                  ▶
                </button>
              </div>
            `;
          }).join('');

          hContainer.querySelectorAll('.hist-row-item').forEach(row => {
            row.addEventListener('click', (e) => {
              if (e.target.closest('.hist-play-btn')) return;
              const idx = parseInt(row.getAttribute('data-hist-idx'), 10);
              loadItemIntoPreview(state.history[idx]);
            });
            row.addEventListener('dblclick', (e) => {
              if (e.target.closest('.hist-play-btn')) return;
              const idx = parseInt(row.getAttribute('data-hist-idx'), 10);
              const item = state.history[idx];
              if (item) {
                loadItemIntoPreview(item);
                presentLive();
              }
            });
          });

          hContainer.querySelectorAll('.hist-play-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const idx = parseInt(btn.getAttribute('data-hist-play'), 10);
              const item = state.history[idx];
              if (item) {
                loadItemIntoPreview(item);
                presentLive();
              }
            });
          });
        }
      }
    }

    function renderCustomBookNamesEditor() {
      const container = document.getElementById('customBooksEditorList');
      if (!container) return;

      container.innerHTML = BIBLE_BOOKS.map(b => {
        const val = state.customBookNames[b.id] || b.te;
        return `
          <div class="flex items-center justify-between gap-2 py-1 px-2">
            <span class="text-[11px] text-slate-400 w-36 truncate">${String(b.id).padStart(2, '0')}. ${escapeHtml(b.en)}</span>
            <input
              type="text"
              data-custom-book-id="${b.id}"
              value="${escapeHtml(val)}"
              class="custom-book-input flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white focus:border-amber-500 outline-none telugu-font-sans"
            />
          </div>
        `;
      }).join('');
    }
