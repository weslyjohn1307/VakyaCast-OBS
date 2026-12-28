    // ============================================================================
    // 5. SYNCHRONIZATION ENGINE (BROADCASTCHANNEL + LOCALSTORAGE + POPOUT)
    // ============================================================================
    const STORAGE_KEY_HISTORY = 'vakyacast_lt_history_v1';

    function snapshotStagedProgram() {
      return {
        bookId: state.bookId,
        chapter: state.chapter,
        verseStart: state.verseStart,
        verseEnd: state.verseEnd,
        wholeChapter: Boolean(state.wholeChapter),
        customOverride: state.customOverride || '',
        selectedTeWordIndices: Array.isArray(state.selectedTeWordIndices) ? state.selectedTeWordIndices.slice() : [],
        selectedEnWordIndices: Array.isArray(state.selectedEnWordIndices) ? state.selectedEnWordIndices.slice() : [],
        activeClauseIndex: typeof state.activeClauseIndex === 'number' ? state.activeClauseIndex : -1,
        biblePageIndex: Math.max(0, parseInt(state.biblePageIndex, 10) || 0)
      };
    }

    function isStagedMatchingLive() {
      if (!state.liveProgram) return true;
      const lp = state.liveProgram;
      return lp.bookId === state.bookId &&
        lp.chapter === state.chapter &&
        Boolean(lp.wholeChapter) === Boolean(state.wholeChapter) &&
        (Boolean(state.wholeChapter) || (lp.verseStart === state.verseStart && lp.verseEnd === state.verseEnd)) &&
        (lp.customOverride || '') === (state.customOverride || '');
    }

    function getLiveRenderState() {
      const params = new URLSearchParams(window.location.search);
      const isPureOverlay = (params.get('mode') || '').toLowerCase() === 'overlay';
      if (isPureOverlay || !state.isLive || !state.liveProgram) {
        return state;
      }
      // Merge active ON-AIR verse snapshot with live style/theme/layout/media controls.
      // CRITICAL FIX: If the operator is editing Highlights or Clauses on the SAME verse that is ON AIR,
      // apply those live immediately instead of freezing the stale snapshot!
      const merged = Object.assign({}, state, state.liveProgram);
      if (isStagedMatchingLive()) {
        merged.selectedTeWordIndices = Array.isArray(state.selectedTeWordIndices) ? state.selectedTeWordIndices.slice() : [];
        merged.selectedEnWordIndices = Array.isArray(state.selectedEnWordIndices) ? state.selectedEnWordIndices.slice() : [];
        merged.activeClauseIndex = typeof state.activeClauseIndex === 'number' ? state.activeClauseIndex : -1;
        merged.biblePageIndex = Math.max(0, parseInt(state.biblePageIndex, 10) || 0);
      }
      return merged;
    }

    function getPreviewRenderState() {
      // Studio Preview ALWAYS shows the operator's currently STAGED verse, highlights, clauses, theme & mode!
      // On-Air OBS Overlay (?mode=overlay) continues to receive strictly getLiveRenderState().
      return state;
    }

    function loadPersistedHistory() {
      const saved = safeGetStorage(STORAGE_KEY_HISTORY, null);
      if (Array.isArray(saved) && saved.length) {
        state.history = saved.slice(0, 40);
      }
    }

    function savePersistedHistory() {
      safeSetStorage(STORAGE_KEY_HISTORY, (state.history || []).slice(0, 40));
    }

    let _lastSentSyncTs = 0;

    function broadcastStateToOverlays() {
      // Never allow a read-only ?mode=overlay instance to overwrite live state
      const params = new URLSearchParams(window.location.search);
      if ((params.get('mode') || '').toLowerCase() === 'overlay' && !document.getElementById('btnExitOverlayTest')?.offsetParent) {
        return;
      }

      // Persist all operator settings safely across OBS restarts
      scheduleSavePreferences();

      const liveSrc = getLiveRenderState();
      const syncedBase = (window.VakyaCastV2?.schema?.pickStateKeys)
        ? window.VakyaCastV2.schema.pickStateKeys(state)
        : {};
      const payload = Object.assign(syncedBase, {
        bookId: liveSrc.bookId,
        chapter: liveSrc.chapter,
        verseStart: liveSrc.verseStart,
        verseEnd: liveSrc.verseEnd,
        wholeChapter: Boolean(liveSrc.wholeChapter),
        customOverride: liveSrc.customOverride,
        isLive: state.isLive,
        lang: state.lang,
        showBilingual: state.showBilingual,
        theme: state.theme,
        position: state.position,
        animStyle: state.animStyle,
        fontFamily: state.fontFamily,
        fontWeight: state.fontWeight,
        customFontFamilyName: state.customFontFamilyName,
        scalePercent: state.scalePercent,
        showBibleIcon: state.showBibleIcon,
        ltDisplayMode: state.ltDisplayMode,
        presentationMode: state.presentationMode,
        fsLayout: state.fsLayout,
        fsBackdrop: state.fsBackdrop,
        fsBackdropSource: state.fsBackdropSource,
        fsShaderPreset: state.fsShaderPreset,
        fsShaderEngine: state.fsShaderEngine,
        fsShaderMotion: state.fsShaderMotion,
        fsEnergy: state.fsEnergy,
        fsFlutedGlass: state.fsFlutedGlass,
        fsFlutedPanes: state.fsFlutedPanes,
        fsDustAmount: state.fsDustAmount,
        fsBloomAmount: state.fsBloomAmount,
        fsChromatic: state.fsChromatic,
        fsGrainAmount: state.fsGrainAmount,
        fsShaderSpeed: state.fsShaderSpeed,
        fsShaderScale: state.fsShaderScale,
        fsGpuTier: state.fsGpuTier || 'balanced',
        fsMotionPaused: Boolean(state.fsMotionPaused),
        fsBpmSync: Boolean(state.fsBpmSync),
        fsBpm: state.fsBpm || 74,
        lyricsKineticStyle: state.lyricsKineticStyle || 'sanctuary_breath',
        fsTexture: state.fsTexture,
        seasonalMotif: state.seasonalMotif,
        seasonalCornerAccent: Boolean(state.seasonalCornerAccent),
        themeLinkShader: state.themeLinkShader !== false,
        classicBackupPrefs: state.classicBackupPrefs,
        fsTextureOpacity: state.fsTextureOpacity,
        fsDimmer: state.fsDimmer,
        fsBgBlur: state.fsBgBlur,
        fsBgBlend: state.fsBgBlend || 'normal',
        fsRefPosition: state.fsRefPosition,
        fsCustomBgUrl: (state.fsCustomBgUrl && !state.fsCustomBgUrl.startsWith('blob:')) ? state.fsCustomBgUrl : '',
        fsCustomBgKind: state.fsCustomBgKind,
        fsCustomBgLum: state.fsCustomBgLum,
        fsScalePercent: state.fsScalePercent,
        bibleOverlayLayout: state.bibleOverlayLayout,
        bibleSplitWidth: state.bibleSplitWidth,
        workbenchActionMode: state.workbenchActionMode,
        highlightColor: state.highlightColor,
        selectedTeWordIndices: liveSrc.selectedTeWordIndices,
        selectedEnWordIndices: liveSrc.selectedEnWordIndices,
        activeClauseIndex: liveSrc.activeClauseIndex,
        appendClauseLetter: state.appendClauseLetter,
        mediaIsLive: state.mediaIsLive,
        mediaType: state.mediaType,
        mediaTitle: state.mediaTitle,
        mediaSubtitle: state.mediaSubtitle,
        mediaQuoteText: state.mediaQuoteText,
        mediaPointLabel: state.mediaPointLabel,
        mediaZoom: state.mediaZoom,
        mediaImageSrc: state.mediaImageSrc,
        mediaLayout: state.mediaLayout,
        mediaFitMode: state.mediaFitMode,
        mediaFocalPos: state.mediaFocalPos,
        mediaSplitWidth: state.mediaSplitWidth,
        mediaShowCaption: state.mediaShowCaption,
        titleSeries: state.titleSeries,
        titleText: state.titleText,
        titleSubtitle: state.titleSubtitle,
        titleScripture: state.titleScripture,
        titleSpeaker: state.titleSpeaker,
        titleRole: state.titleRole,
        titleFormat: state.titleFormat,
        titleMotion: state.titleMotion,
        titleHoldMode: state.titleHoldMode,
        titleHoldSeconds: state.titleHoldSeconds,
        titlePosition: state.titlePosition,
        titleScalePercent: state.titleScalePercent,
        titlePhase: state.titlePhase || 'idle',
        titlePlayNonce: state.titlePlayNonce || 0,
        titleCloseAt: state.titleCloseAt || 0,
        lyricsIsLive: Boolean(state.lyricsIsLive),
        lyricsClearText: Boolean(state.lyricsClearText),
        lyricsMode: state.lyricsMode,
        lyricsSongId: state.lyricsSongId,
        lyricsSlideIdx: state.lyricsSlideIdx,
        lyricsTitle: state.lyricsTitle,
        lyricsSongNum: state.lyricsSongNum,
        lyricsSection: state.lyricsSection,
        lyricsText: state.lyricsText,
        lyricsNextLine: state.lyricsNextLine,
        lyricsLang: state.lyricsLang,
        lyricsShowHeader: Boolean(state.lyricsShowHeader),
        lyricsShowNextCue: Boolean(state.lyricsShowNextCue),
        lyricsStripChords: Boolean(state.lyricsStripChords),
        lyricsHideRepeatCues: Boolean(state.lyricsHideRepeatCues),
        lyricsAlign: state.lyricsAlign,
        lyricsScalePercent: state.lyricsScalePercent,
        lyricsFontFamily: state.lyricsFontFamily || 'ramabhadra',
        lyricsHeroFontFamily: state.lyricsHeroFontFamily || 'suranna',
        lyricsTextEffect: state.lyricsTextEffect || 'distance_crisp',
        lyricsEditorialDual: Boolean(state.lyricsEditorialDual),
        typoAutoFit: Boolean(state.typoAutoFit),
        typoSafeMargin: state.typoSafeMargin,
        typoLineHeight: state.typoLineHeight,
        typoTracking: state.typoTracking,
        lyricsLtStyle: state.lyricsLtStyle,
        lyricsLtMaxLines: state.lyricsLtMaxLines,
        lyricsSubStepIdx: state.lyricsSubStepIdx || 0,
        lyricsDensityMode: state.lyricsDensityMode || 'auto',
        lyricsSectionBadgeMode: state.lyricsSectionBadgeMode || 'pill',
        lyricsShowRepeatBadges: state.lyricsShowRepeatBadges !== false,
        lyricsShowProgressStrip: state.lyricsShowProgressStrip !== false,
        lyricsShowBilingual: state.lyricsShowBilingual !== false,
        lyricsStageShowChords: state.lyricsStageShowChords !== false,
        bibleAutoPaginate: state.bibleAutoPaginate !== false,
        biblePageIndex: state.biblePageIndex || 0,
        bibleVersesPerPage: state.bibleVersesPerPage || 2,
        liveVerseTextKey: `${liveSrc.bookId}:${liveSrc.chapter}:${liveSrc.verseStart || 0}:${liveSrc.verseEnd || 0}:${liveSrc.wholeChapter ? 1 : 0}`,
        liveVerseTextTe: (typeof getCombinedVerseText === 'function')
          ? getCombinedVerseText(liveSrc.bookId, liveSrc.chapter, liveSrc.verseStart, liveSrc.verseEnd, liveSrc.wholeChapter, 'te')
          : '',
        liveVerseTextEn: (typeof getCombinedVerseText === 'function')
          ? getCombinedVerseText(liveSrc.bookId, liveSrc.chapter, liveSrc.verseStart, liveSrc.verseEnd, liveSrc.wholeChapter, 'en')
          : '',
        timestamp: (_lastSentSyncTs = Math.max(Date.now(), _lastSentSyncTs + 1))
      });

      safeSetStorage(STORAGE_KEY_STATE, payload);

      if (bcChannel) {
        try {
          bcChannel.postMessage(payload);
        } catch (e) {}
      }

      if (popoutWindowRef && !popoutWindowRef.closed) {
        try {
          popoutWindowRef.postMessage({ type: 'VAKYACAST_SYNC', payload }, '*');
        } catch (e) {}
      }

      // Cross-Browser Bridge Sync: coalesced single in-flight POST /sync so slider drags NEVER flood the Bridge!
      queueBridgeSyncPayload(payload);
    }

    let _bridgeSyncInFlight = false;
    let _bridgeSyncPendingJson = null;
    function queueBridgeSyncPayload(payload) {
      try {
        _bridgeSyncPendingJson = JSON.stringify(payload);
      } catch (_) { return; }
      if (_bridgeSyncInFlight) return;
      flushBridgeSyncQueue();
    }
    async function flushBridgeSyncQueue() {
      if (_bridgeSyncInFlight || _bridgeSyncPendingJson === null) return;
      _bridgeSyncInFlight = true;
      const bodyStr = _bridgeSyncPendingJson;
      _bridgeSyncPendingJson = null;
      try {
        const hit = await fetchBridgeWithFallback('/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: bodyStr,
          mode: 'cors',
          cache: 'no-store',
          timeoutMs: 2500
        });
        const badge = document.getElementById('syncChannelBadge');
        if (hit && hit.res && hit.res.ok) {
          if (badge) badge.textContent = 'Chrome ↔ OBS Bridge Active';
        } else if (badge && badge.textContent.includes('Bridge Active')) {
          badge.textContent = 'Bridge Offline (Local Only)';
        }
      } catch (_) {
        const badge = document.getElementById('syncChannelBadge');
        if (badge && badge.textContent.includes('Bridge Active')) {
          badge.textContent = 'Bridge Offline (Local Only)';
        }
      } finally {
        _bridgeSyncInFlight = false;
        if (_bridgeSyncPendingJson !== null) {
          setTimeout(flushBridgeSyncQueue, 16);
        }
      }
    }
