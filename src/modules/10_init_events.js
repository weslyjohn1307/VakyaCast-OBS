    // ============================================================================
    // 8. INITIALIZATION & EVENT LISTENERS
    // ============================================================================
    function syncUiControlsFromState() {
      const setVal = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined && val !== null) el.value = String(val); };
      const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = Boolean(val); };
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

      setVal('selectPrimaryLang', state.lang);
      setVal('selectScreenPosition', state.position);
      setVal('selectAnimStyle', state.animStyle);
      setVal('selectFontFamily', state.fontFamily);
      setVal('selectFontWeight', state.fontWeight);
      setVal('selectAutoHide', state.autoHideSeconds);
      setVal('rangeBadgeScale', state.scalePercent);
      setTxt('scaleValueLabel', `${state.scalePercent}%`);
      setChk('chkShowBibleIcon', state.showBibleIcon);
      setChk('chkInstantLiveOnPick', state.instantLiveOnPick);
      setVal('selectHighlightColor', state.highlightColor);
      setChk('chkAppendClauseLetter', state.appendClauseLetter);

      // Full-Screen & Bible Scene Overlay controls
      setVal('selectFsLayout', state.fsLayout);
      setVal('selectFsBackdrop', state.fsBackdrop);
      setVal('selectFsTexture', state.fsTexture || 'fine_grain');
      setVal('selectFsBgBlend', state.fsBgBlend || 'normal');
      setVal('rangeFsShaderSpeed', state.fsShaderSpeed ?? 32);
      setTxt('fsShaderSpeedLabel', (state.fsShaderSpeed ?? 32) === 0 ? 'Paused' : `${state.fsShaderSpeed ?? 32}%`);
      setVal('rangeFsShaderScale', state.fsShaderScale || 100);
      setTxt('fsShaderScaleLabel', `${((state.fsShaderScale || 100) / 100).toFixed(1)}x`);
      setVal('selectFsGpuTier', state.fsGpuTier || 'balanced');
      setChk('chkFsBpmSync', Boolean(state.fsBpmSync));
      setTxt('btnTapBpm', `${state.fsBpm || 74} Tap`);
      setVal('selectLyricsKineticStyle', state.lyricsKineticStyle || 'sanctuary_breath');
      const pauseBtn = document.getElementById('btnToggleMotionPause');
      if (pauseBtn) {
        pauseBtn.textContent = state.fsMotionPaused ? 'Resume Motion' : 'Pause Motion';
        pauseBtn.className = state.fsMotionPaused
          ? 'px-2 py-1 rounded-md bg-amber-500/20 text-amber-200 border border-amber-400/40 text-[10px] font-semibold transition'
          : 'px-2 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 border border-white/10 text-[10px] font-medium transition';
      }
      setVal('rangeFsDimmer', state.fsDimmer ?? 24);
      setTxt('fsDimmerLabel', `${state.fsDimmer ?? 24}%`);
      setVal('rangeFsBgBlur', state.fsBgBlur || 0);
      setTxt('fsBgBlurLabel', `${state.fsBgBlur || 0}px`);
      setVal('rangeFsScale', state.fsScalePercent);
      setTxt('fsScaleValueLabel', `${state.fsScalePercent}%`);
      setChk('chkTypoAutoFitBible', state.typoAutoFit !== false);
      setVal('selectTypoMarginBible', state.typoSafeMargin || 5);
      setVal('rangeTypoLhBible', Math.round((parseFloat(state.typoLineHeight) || 1.44) * 100));
      setVal('rangeTypoTrackBible', Math.round((parseFloat(state.typoTracking) ?? -0.01) * 100));
      setChk('chkObsBibleAutoSwitch', state.obsBibleAutoSwitch);
      setVal('obsBibleSceneInput', state.obsBibleScene);
      setVal('selectBibleOverlayLayout', state.bibleOverlayLayout);
      setVal('rangeBibleSplitWidth', state.bibleSplitWidth);
      setTxt('bibleSplitWidthLabel', `${state.bibleSplitWidth}%`);

      // Picture / Book Overlay & OBS WebSocket controls
      setVal('mediaTitleInput', state.mediaTitle);
      setVal('mediaSubtitleInput', state.mediaSubtitle);
      setVal('mediaQuoteTextarea', state.mediaQuoteText || '');
      setVal('mediaPointLabelInput', state.mediaPointLabel || 'POINT 1');
      setVal('selectMediaLayout', state.mediaLayout);
      setVal('selectMediaFitMode', state.mediaFitMode);
      setVal('selectMediaFocalPos', state.mediaFocalPos);
      setVal('rangeMediaSplitWidth', state.mediaSplitWidth);
      setTxt('mediaSplitWidthLabel', `${state.mediaSplitWidth}%`);
      setVal('rangeMediaZoom', state.mediaZoom || 100);
      setTxt('mediaZoomLabel', `${state.mediaZoom || 100}%`);
      setChk('chkMediaShowCaption', state.mediaShowCaption);
      setChk('chkMediaStagedPreview', state.mediaStagedPreview);
      // Sync Message Title Block controls from state
      setVal('mtSeriesInput', state.titleSeries || '');
      setVal('mtTitleInput', state.titleText || '');
      setVal('mtSubtitleInput', state.titleSubtitle || '');
      setVal('mtScriptureInput', state.titleScripture || '');
      setVal('mtSpeakerInput', state.titleSpeaker || '');
      setVal('mtRoleInput', state.titleRole || '');
      setVal('selectTitleFormat', state.titleFormat || 'lt_cinematic');
      setVal('selectTitleMotion', state.titleMotion || 'broadcast_mask');
      setVal('selectTitleHoldMode', state.titleHoldMode || 'auto');
      setVal('selectTitleHoldSeconds', String(state.titleHoldSeconds || 8));
      setVal('selectTitlePosition', state.titlePosition || 'bottom-left');
      setVal('rangeTitleScale', state.titleScalePercent || 100);
      setTxt('titleScaleLabel', `${state.titleScalePercent || 100}%`);
      setVal('rangeFsFlutedGlass', state.fsFlutedGlass ?? 82);
      setTxt('fsFlutedGlassLabel', `${state.fsFlutedGlass ?? 82}%`);
      setVal('rangeFsFlutedPanes', state.fsFlutedPanes ?? 7);
      setTxt('fsFlutedPanesLabel', String(state.fsFlutedPanes ?? 7));
      setVal('rangeFsDustAmount', state.fsDustAmount ?? 48);
      setTxt('fsDustAmountLabel', `${state.fsDustAmount ?? 48}%`);
      setVal('rangeFsBloomAmount', state.fsBloomAmount ?? 60);
      setTxt('fsBloomAmountLabel', `${state.fsBloomAmount ?? 60}%`);
      setVal('rangeFsChromatic', state.fsChromatic ?? 20);
      setTxt('fsChromaticLabel', `${state.fsChromatic ?? 20}%`);
      setVal('rangeFsGrainAmount', state.fsGrainAmount ?? 28);
      setTxt('fsGrainAmountLabel', `${state.fsGrainAmount ?? 28}%`);
      setChk('chkObsAutoSwitchScene', state.obsAutoSwitchScene);
      setVal('obsCameraSceneInput', state.obsCameraScene);
      setVal('obsPictureSceneInput', state.obsPictureScene);

      // Sync active Theme card border
      document.querySelectorAll('.theme-preset-btn').forEach(btn => {
        const isSelected = btn.getAttribute('data-theme') === state.theme;
        btn.classList.toggle('border-amber-500', isSelected);
        btn.classList.toggle('border-slate-800', !isSelected);
      });
      const curMotif = state.seasonalMotif || 'none';
      document.querySelectorAll('.seasonal-motif-btn').forEach(btn => {
        const isActive = (btn.getAttribute('data-motif') || 'none') === curMotif;
        btn.classList.toggle('ring-1', isActive);
        btn.classList.toggle('ring-amber-400', isActive);
        btn.classList.toggle('border-amber-400/80', isActive);
        btn.classList.toggle('bg-amber-500/15', isActive);
        btn.classList.toggle('border-white/10', !isActive);
        btn.classList.toggle('bg-white/[0.04]', !isActive);
      });
      setChk('chkSeasonalCornerAccent', Boolean(state.seasonalCornerAccent));
      setChk('chkThemeLinkShader', state.themeLinkShader !== false);
      setChk('chkThemeLinkShaderGlobal', state.themeLinkShader !== false);
      const headerDot = document.getElementById('globalThemeHeaderDot');
      if (headerDot) {
        const activeThemeObj = resolveEffectiveBroadcastTheme(state);
        if (activeThemeObj.isLightPalette || isEffectiveLightTheme(state)) {
          headerDot.style.background = '#f8f5ec';
          headerDot.style.boxShadow = '0 0 0 1px rgba(255,255,255,0.45)';
        } else {
          headerDot.style.background = activeThemeObj.badgeColor || '#fbbf24';
          headerDot.style.boxShadow = 'none';
        }
      }
      document.querySelectorAll('.global-quick-theme-btn').forEach(btn => {
        const isActive = btn.getAttribute('data-theme') === state.theme;
        btn.classList.toggle('ring-1', isActive);
        btn.classList.toggle('ring-amber-400', isActive);
      });
      document.querySelectorAll('.seasonal-pack-btn').forEach(btn => {
        const pkKey = btn.getAttribute('data-seasonal-pack');
        const pk = SEASONAL_PACK_PRESETS[pkKey];
        let isActive = false;
        if (pk) {
          const sameThemeAndMotif = state.theme === pk.theme && state.seasonalMotif === pk.seasonalMotif;
          isActive = pk.fsBackdropSource === 'media'
            ? (sameThemeAndMotif && state.fsBackdropSource === 'media' && state.fsCustomBgUrl === pk.fsCustomBgUrl)
            : (sameThemeAndMotif && state.fsBackdropSource === pk.fsBackdropSource);
        } else {
          isActive = (curMotif === 'none' && !String(state.theme || '').startsWith('xmas_'));
        }
        btn.classList.toggle('ring-1', isActive);
        btn.classList.toggle('ring-amber-400', isActive);
      });
    }

    window.__vcStudioBootReady = false;
    let studioBootDismissPending = false;

    function dismissStudioBootLoader() {
      if (window.__vcStudioBootReady !== true) {
        studioBootDismissPending = true;
        document.getElementById('vcStudioBootLoader')?.setAttribute('data-pref-hydration', 'pending');
        return;
      }
      const el = document.getElementById('vcStudioBootLoader');
      if (!el || el.dataset.dismissed === '1') return;
      studioBootDismissPending = false;
      el.setAttribute('data-pref-hydration', 'ready');
      el.dataset.dismissed = '1';
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      setTimeout(() => { if (el.parentNode) el.remove(); }, 220);
    }

    function setBootStatus(msg) {
      const st = document.getElementById('vcBootStatusText');
      if (st) st.textContent = msg;
    }

    function loadExternalScriptAsync(src) {
      return new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.head.appendChild(s);
      });
    }

    let _fullBibleBundlesPromise = null;

    function ensureFullBibleBundlesLoaded() {
      if (_fullBibleBundlesPromise) return _fullBibleBundlesPromise;
      const promises = [];
      if (!window.VAKYACAST_OFFLINE_TELUGU_BIBLE) {
        promises.push(loadExternalScriptAsync('bibles/telugu_ov_bundle.js').then(() => {
          hydrateOfflineBibleBundles();
          if (typeof renderVerseWorkbench === 'function') renderVerseWorkbench();
          if (typeof renderChapterVerseFeed === 'function') renderChapterVerseFeed(true);
          if (typeof renderStagePreview === 'function') renderStagePreview();
        }));
      }
      if (!window.VAKYACAST_OFFLINE_ENGLISH_BIBLE) {
        promises.push(loadExternalScriptAsync('bibles/english_kjv_bundle.js').then(() => {
          hydrateOfflineBibleBundles();
          if (typeof renderVerseWorkbench === 'function') renderVerseWorkbench();
          if (typeof renderChapterVerseFeed === 'function') renderChapterVerseFeed(true);
          if (typeof renderStagePreview === 'function') renderStagePreview();
        }));
      }
      _fullBibleBundlesPromise = Promise.allSettled(promises);
      return _fullBibleBundlesPromise;
    }

    function scheduleIdleBibleBundles() {
      const kickoff = () => { ensureFullBibleBundlesLoaded(); };
      if (typeof requestIdleCallback === 'function') {
        setTimeout(() => requestIdleCallback(kickoff, { timeout: 2500 }), 1600);
      } else {
        setTimeout(kickoff, 1800);
      }
    }

    function loadOfflineDataBundlesAsync() {
      // Load 1.1MB Songbook async right away; defer 14.3MB full-Bible search bundles to browser idle (single active book loads in <15ms!)
      const pSongs = !window.VAKYACAST_OFFLINE_SONGS
        ? loadExternalScriptAsync('songs/songs_church_bundle.js').then(() => {
            if (typeof window.__vcHydrateLazySongs === 'function') window.__vcHydrateLazySongs();
          })
        : Promise.resolve();
      scheduleIdleBibleBundles();
      return pSongs;
    }

    function initApp() {
      const params = new URLSearchParams(window.location.search);
      const mode = (params.get('mode') || 'studio').toLowerCase();
      if (mode !== 'overlay' && mode !== 'stage') {
        setBootStatus('Preparing Studio…');
        // Non-blocking async load of 15.5MB offline Bible/Song bundles AFTER Studio paints (0 MB on OBS Overlay!)
        setTimeout(() => { loadOfflineDataBundlesAsync(); }, 0);
      }
      // 1. Hydrate any already-present offline Bible bundles
      hydrateOfflineBibleBundles();

      // 2. Load saved queue, custom book names & synchronous preferences from localStorage
      const savedQueue = safeGetStorage(STORAGE_KEY_QUEUE);
      state.queue = Array.isArray(savedQueue) && savedQueue.length ? savedQueue : DEFAULT_QUEUE.slice();

      const savedCustomBooks = safeGetStorage(STORAGE_KEY_CUSTOM_BOOKS);
      if (savedCustomBooks && typeof savedCustomBooks === 'object') {
        state.customBookNames = savedCustomBooks;
      } else {
        BIBLE_BOOKS.forEach(b => { state.customBookNames[b.id] = b.te; });
      }

      const savedPrefsSync = safeGetStorage(STORAGE_KEY_PREFS);
      if (savedPrefsSync) {
        applyPrefsObjectToState(savedPrefsSync);
      }
      // Run v1 -> v2 schema migration guard unconditionally so all new fields have deterministic defaults
      if (window.VakyaCastV2?.schema) {
        window.VakyaCastV2.schema.migrateState(state);
      }
      // Register live runtime accessors so decoupled v2 modules never depend on global.state lexical scoping
      if (window.VakyaCastV2) {
        window.VakyaCastV2.getState = () => state;
        window.VakyaCastV2.getObsProgramScene = () => obsCurrentProgramScene;
        window.VakyaCastV2.getVerseText = (bookId, ch, vs, ve, wc, langKey) => (typeof getCombinedVerseText === 'function' ? getCombinedVerseText(bookId, ch, vs, ve, wc, langKey) : '');
        window.VakyaCastV2.sendObsRequest = (type, data) => (typeof sendObsWsRequest === 'function' ? sendObsWsRequest(type, data) : undefined);
      }

      // Dedicated Rear Stage Confidence Display (?mode=stage) for worship leaders & band
      if (mode === 'stage') {
        const savedStageState = safeGetStorage(STORAGE_KEY_STATE);
        if (savedStageState) applySyncedPayload(savedStageState);
        if (window.VakyaCastV2?.stageConfidence) {
          window.VakyaCastV2.stageConfidence.startStageConfidenceMode(() => getLiveRenderState());
        }
      }
      // Safe Cold-Boot Policy (M-02 / ADR-004): OBS Refresh NEVER flashes stale localStorage live on Program TV!
      else if (mode === 'overlay') {
        const savedOverlayState = safeGetStorage(STORAGE_KEY_STATE);
        if (savedOverlayState) {
          applySyncedPayload(savedOverlayState);
        }
        state.isLive = false;
        state.mediaIsLive = false;
        state.lyricsIsLive = false;
        state.titlePhase = 'idle';
        enableFullscreenOverlayMode(false);
        // Lock live overlay output to the IDENTICAL 1920x1080 virtual coordinate frame as Studio Monitor!
        const ovRoot = document.getElementById('pureOverlayRoot');
        const ovAnchor = document.getElementById('pureOverlayAnchor');
        if (ovRoot && ovAnchor && window.VakyaCastV2?.virtualStage) {
          window.VakyaCastV2.virtualStage.registerVirtualStage(ovRoot, ovAnchor, 'contain');
        }
      } else {
        state.isLive = false;
        state.mediaIsLive = false;
        state.lyricsIsLive = false;
        state.titlePhase = 'idle';
        state._mtPreviewActive = false;
        if (mode === 'dock') {
          document.body.classList.add('dock-compact-mode');
        }
        syncUiControlsFromState();
        if (window.VakyaCastV2?.dualMonitor) {
          window.VakyaCastV2.dualMonitor.syncDualMonitorLayout(state);
        }
        // Lock preference writes until both IndexedDB & local HTTP Bridge (/prefs) finish hydrating so cold boot NEVER clobbers saved prefs!
        bootPrefsHydrationLocked = true;
        Promise.allSettled([
          loadSavedPreferencesAsync(),
          fetchBridgeWithFallback('/prefs', { mode: 'cors', cache: 'no-store' })
            .then(hit => (hit && hit.res ? hit.res.json() : null))
            .catch(() => null)
        ]).then((results) => {
          const idbPrefs = results[0].status === 'fulfilled' ? results[0].value : null;
          const remotePrefs = results[1].status === 'fulfilled' ? results[1].value : null;
          let bestPrefs = savedPrefsSync || null;
          [idbPrefs, remotePrefs].forEach((cand) => {
            if (cand && cand.savedAt && (!bestPrefs || !bestPrefs.savedAt || cand.savedAt > bestPrefs.savedAt)) {
              bestPrefs = cand;
            }
          });
          if (bestPrefs && bestPrefs !== savedPrefsSync) {
            applyPrefsObjectToState(bestPrefs);
            safeSetStorage(STORAGE_KEY_PREFS, bestPrefs);
            syncUiControlsFromState();
            if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
            renderAll();
          }
        }).finally(() => {
          bootPrefsHydrationLocked = false;
          window.__vcStudioBootReady = true;
          if (studioBootDismissPending) dismissStudioBootLoader();
        });
        loadMediaDeckFromIndexedDB().then((deckItems) => {
          if (Array.isArray(deckItems)) {
            state.mediaDeck = deckItems;
            if (typeof renderMediaDeckAndPresets === 'function') renderMediaDeckAndPresets();
          }
        });
        // Connect native OBS WebSocket 5.x for automated Center Stage ↔ Book Overlay switching
        initObsWebSocket(false);
        // Keep 1:1 1920x1080 virtual preview stage locked to exact 16:9 viewport width across window/dock resizes
        syncPreviewVirtualStageScale();
        window.addEventListener('resize', syncPreviewVirtualStageScale);
        const vpObsEl = document.getElementById('stagePreviewViewport');
        if (vpObsEl && typeof ResizeObserver !== 'undefined') {
          new ResizeObserver(syncPreviewVirtualStageScale).observe(vpObsEl);
        }
      }
      if (mode === 'overlay' || mode === 'stage') {
        bootPrefsHydrationLocked = false;
        window.__vcStudioBootReady = true;
      }

      // Listen for incoming BroadcastChannel / storage / postMessage sync
      if (bcChannel) {
        bcChannel.onmessage = (ev) => {
          if (ev && ev.data) applySyncedPayload(ev.data);
        };
      }
      window.addEventListener('storage', (ev) => {
        if (ev.key === STORAGE_KEY_STATE && ev.newValue) {
          try {
            applySyncedPayload(JSON.parse(ev.newValue));
          } catch (e) {}
        }
      });
      window.addEventListener('message', (ev) => {
        if (ev.data && ev.data.type === 'VAKYACAST_SYNC' && ev.data.payload) {
          applySyncedPayload(ev.data.payload);
        }
      });

      // Instant Push via Bridge Server-Sent Events (/events) on receivers (?mode=overlay|stage),
      // with automatic /state fallback polling ONLY when SSE is disconnected!
      const isBridgeReceiver = (mode === 'overlay' || mode === 'stage');
      let lastBridgeTimestamp = 0;
      let sseConnected = false;
      let bridgePollDelayMs = isBridgeReceiver ? 0 : 1200;
      let bridgePollTimer = null;

      const startReceiverSse = () => {
        if (!isBridgeReceiver || typeof EventSource === 'undefined') return;
        try {
          const base = typeof getBridgeBaseUrl === 'function' ? getBridgeBaseUrl() : 'http://127.0.0.1:8765';
          const es = new EventSource(`${base}/events`);
          es.onopen = () => {
            sseConnected = true;
            const badge = document.getElementById('syncChannelBadge');
            if (badge) badge.textContent = 'Chrome ↔ OBS Bridge Active (SSE)';
          };
          es.onmessage = (ev) => {
            try {
              const data = JSON.parse(ev.data);
              if (data && data.timestamp && data.timestamp > lastBridgeTimestamp) {
                lastBridgeTimestamp = data.timestamp;
                applySyncedPayload(data);
              }
            } catch (_) {}
          };
          es.onerror = () => {
            sseConnected = false;
          };
        } catch (_) {
          sseConnected = false;
        }
      };

      const scheduleBridgePoll = () => {
        if (bridgePollTimer) clearTimeout(bridgePollTimer);
        bridgePollTimer = setTimeout(async () => {
          // When SSE is actively connected on a receiver, only do a calm 5s health/catch-up check instead of 120ms polling!
          if (isBridgeReceiver && sseConnected && lastBridgeTimestamp > 0) {
            bridgePollDelayMs = 5000;
            scheduleBridgePoll();
            return;
          }
          const hit = await fetchBridgeWithFallback('/state', { method: 'GET', mode: 'cors', cache: 'no-store', timeoutMs: 2000 });
          const badge = document.getElementById('syncChannelBadge');
          if (hit && hit.res) {
            bridgePollDelayMs = isBridgeReceiver ? (sseConnected ? 5000 : 180) : 2000;
            if (badge) badge.textContent = sseConnected ? 'Chrome ↔ OBS Bridge Active (SSE)' : 'Chrome ↔ OBS Bridge Active';
            try {
              const data = await hit.res.json();
              if (data && data.timestamp && data.timestamp > lastBridgeTimestamp) {
                lastBridgeTimestamp = data.timestamp;
                if (isBridgeReceiver) {
                  applySyncedPayload(data);
                }
              }
            } catch (e) {}
          } else {
            if (badge && badge.textContent.includes('Bridge Active')) {
              badge.textContent = 'Bridge Offline (Local Only)';
            }
            bridgePollDelayMs = bridgePollDelayMs < 1500 ? 1500 : 3500;
          }
          scheduleBridgePoll();
        }, bridgePollDelayMs);
      };
      if (isBridgeReceiver) startReceiverSse();
      if (window.location.port === '8765' || isBridgeReceiver || mode === 'dock') {
        scheduleBridgePoll();
      }

      // Quick Command Omnibox (Unobstructed — updates Selected Reference Preview directly)
      const quickInput = document.getElementById('quickCommandInput');
      if (quickInput) {
        quickInput.addEventListener('input', () => {
          const parsed = parseQuickCommand(quickInput.value);
          if (parsed) {
            state.bookId = parsed.book.id;
            state.chapter = parsed.chapter;
            state.verseStart = parsed.verseStart;
            state.verseEnd = parsed.verseEnd;
            state.wholeChapter = Boolean(parsed.wholeChapter);
            state.customOverride = '';
            state.biblePageIndex = 0;
            renderAll();
          }
        });
        quickInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            const parsed = parseQuickCommand(quickInput.value);
            if (parsed) {
              state.bookId = parsed.book.id;
              state.chapter = parsed.chapter;
              state.verseStart = parsed.verseStart;
              state.verseEnd = parsed.verseEnd;
              state.wholeChapter = Boolean(parsed.wholeChapter);
              state.customOverride = '';
              state.biblePageIndex = 0;
            }
            if (e.shiftKey) {
              addCurrentToQueue();
            } else {
              // Preview-First Safety: Quick Search Enter stages in Preview cleanly!
              setNavStep('read');
              renderAll();
              showToast(`Staged in Preview: ${getFormattedCitation()} (Press Enter or Go Live to Air)`);
              quickInput.blur();
            }
          } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            quickInput.blur();
            hideLowerThird();
          }
        });
      }

      // Header Buttons
      document.getElementById('btnToggleLiveHeader').addEventListener('click', toggleLiveState);
      document.getElementById('btnPanicHide').addEventListener('click', hideLowerThird);
      document.getElementById('btnPresentNow').addEventListener('click', presentLive);
      document.getElementById('btnAddToQueue').addEventListener('click', addCurrentToQueue);
      document.getElementById('vcStudioBootLoader')?.setAttribute('data-controls-ready', 'true');

      const btnDockCompact = document.getElementById('btnToggleDockCompact');
      if (!document.body.dataset.dockView) {
        document.body.dataset.dockView = 'live';
      }
      function updateDockButtonVisual() {
        const isCompact = document.body.classList.contains('dock-compact-mode');
        if (btnDockCompact) {
          btnDockCompact.innerHTML = isCompact
            ? '<span>Full Studio View</span><span class="text-[10px] text-zinc-400">16:9</span>'
            : '<span>Dock Compact View</span><span class="text-[10px] text-zinc-500">OBS</span>';
        }
      }
      updateDockButtonVisual();
      if (btnDockCompact) {
        btnDockCompact.addEventListener('click', () => {
          document.body.classList.toggle('dock-compact-mode');
          updateDockButtonVisual();
          showToast(document.body.classList.contains('dock-compact-mode') ? 'OBS Dock View Active' : 'Full Studio View Active');
        });
      }

      // Calm Header Tools Popover Menu
      const btnToolsMenu = document.getElementById('btnToolsMenuToggle');
      const toolsPopover = document.getElementById('toolsPopoverMenu');
      if (btnToolsMenu && toolsPopover) {
        btnToolsMenu.addEventListener('click', (e) => {
          e.stopPropagation();
          toolsPopover.classList.toggle('hidden');
          document.getElementById('globalThemePopoverMenu')?.classList.add('hidden');
        });
        toolsPopover.addEventListener('click', () => {
          toolsPopover.classList.add('hidden');
        });
        document.addEventListener('click', (e) => {
          if (!toolsPopover.classList.contains('hidden') && !toolsPopover.contains(e.target) && e.target !== btnToolsMenu) {
            toolsPopover.classList.add('hidden');
          }
        });
      }

      // Progressive Disclosure: Collapsible Verse Workbench Drawer (Click or Press H)
      const btnToggleWb = document.getElementById('btnToggleWorkbenchDrawer');
      const wbBody = document.getElementById('workbenchDrawerBody');
      const wbChev = document.getElementById('workbenchChevron');
      function toggleWorkbenchDrawer(forceOpen) {
        if (!wbBody) return;
        const willOpen = typeof forceOpen === 'boolean' ? forceOpen : wbBody.classList.contains('hidden');
        wbBody.classList.toggle('hidden', !willOpen);
        if (wbChev) wbChev.style.transform = willOpen ? 'rotate(90deg)' : '';
      }
      if (btnToggleWb) {
        btnToggleWb.addEventListener('click', () => toggleWorkbenchDrawer());
      }
      document.addEventListener('keydown', (e) => {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (document.body.dataset.workspace !== 'bible') return;
        if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'h' || e.key === 'H')) {
          e.preventDefault();
          toggleWorkbenchDrawer();
        }
      });

      // Load persisted 40-item History from localStorage on boot
      loadPersistedHistory();

      // 4-Step Navigator Tab Buttons & Live Chapter Feed Controls
      document.querySelectorAll('.nav-step-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          setNavStep(btn.getAttribute('data-nav-step') || 'read');
        });
      });
      document.getElementById('btnOpenChapterFeedFromVerses')?.addEventListener('click', () => {
        setNavStep('read');
      });
      const btnFeedEn = document.getElementById('btnToggleFeedEnglish');
      if (btnFeedEn) {
        btnFeedEn.addEventListener('click', () => {
          state.feedShowEnglish = !state.feedShowEnglish;
          btnFeedEn.className = state.feedShowEnglish
            ? 'px-2 py-1 rounded-md text-[11px] font-semibold bg-white text-zinc-950 border border-white transition'
            : 'px-2 py-1 rounded-md text-[11px] font-medium bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/[0.08] transition';
          renderChapterVerseFeed(false);
        });
      }
      const feedFilterInput = document.getElementById('chapterFeedFilterInput');
      if (feedFilterInput) {
        feedFilterInput.addEventListener('input', (e) => {
          state.feedFilterQuery = e.target.value || '';
          renderChapterVerseFeed(false);
        });
      }

      // Fast 3-Box Tab-Jump Bar: Book → Tab → Chapter → Tab → Verse → Enter = BOOM LIVE
      const jbInput = document.getElementById('jumpBookInput');
      const jcInput = document.getElementById('jumpChInput');
      const jvInput = document.getElementById('jumpVerseInput');

      function resolveJumpBookQuery(raw) {
        const q = String(raw || '').trim().toLowerCase();
        if (!q) return getBookById(state.bookId);
        const exact = BIBLE_BOOKS.find(b =>
          b.te.toLowerCase() === q ||
          b.te_full.toLowerCase() === q ||
          b.en.toLowerCase() === q ||
          b.aliases.some(a => a.toLowerCase() === q)
        );
        if (exact) return exact;
        return BIBLE_BOOKS.find(b =>
          b.te.toLowerCase().startsWith(q) ||
          b.en.toLowerCase().startsWith(q) ||
          b.aliases.some(a => a.toLowerCase().startsWith(q))
        ) || BIBLE_BOOKS.find(b =>
          b.te.toLowerCase().includes(q) ||
          b.en.toLowerCase().includes(q) ||
          b.aliases.some(a => a.toLowerCase().includes(q))
        ) || getBookById(state.bookId);
      }

      function executeJumpBar(goLiveNow) {
        const book = resolveJumpBookQuery(jbInput ? jbInput.value : '');
        const maxCh = book.verses.length;
        const chNum = Math.min(Math.max(1, parseInt((jcInput ? jcInput.value : ''), 10) || 1), maxCh);
        const maxV = book.verses[chNum - 1] || 50;
        const vRaw = String(jvInput ? jvInput.value : '').trim();

        state.bookId = book.id;
        state.chapter = chNum;
        state.customOverride = '';
        state.selectedTeWordIndices = [];
        state.selectedEnWordIndices = [];
        state.activeClauseIndex = -1;

        if (!vRaw) {
          state.wholeChapter = true;
          state.verseStart = null;
          state.verseEnd = null;
        } else {
          const rangeMatch = vRaw.match(/^(\d+)\s*[-–to:]+\s*(\d+)$/i);
          state.wholeChapter = false;
          if (rangeMatch) {
            const v1 = Math.min(Math.max(1, parseInt(rangeMatch[1], 10)), maxV);
            const v2 = Math.min(Math.max(v1, parseInt(rangeMatch[2], 10)), maxV);
            state.verseStart = v1;
            state.verseEnd = v2 > v1 ? v2 : null;
          } else {
            const v1 = Math.min(Math.max(1, parseInt(vRaw, 10) || 1), maxV);
            state.verseStart = v1;
            state.verseEnd = null;
          }
        }

        state.feedFilterQuery = '';
        if (feedFilterInput) feedFilterInput.value = '';
        setNavStep('read');
        if (goLiveNow) {
          presentLive();
        } else {
          renderAll();
        }
      }

      if (jbInput && jcInput && jvInput) {
        jbInput.addEventListener('focus', () => jbInput.select());
        jcInput.addEventListener('focus', () => jcInput.select());
        jvInput.addEventListener('focus', () => jvInput.select());

        jbInput.addEventListener('keydown', (e) => {
          if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault();
            const matched = resolveJumpBookQuery(jbInput.value);
            state.bookId = matched.id;
            jbInput.value = getBookDisplayName(matched, state.lang);
            jcInput.focus();
            jcInput.select();
          } else if (e.key === 'Enter') {
            e.preventDefault();
            const matched = resolveJumpBookQuery(jbInput.value);
            state.bookId = matched.id;
            jbInput.value = getBookDisplayName(matched, state.lang);
            jcInput.focus();
            jcInput.select();
          }
        });

        jcInput.addEventListener('keydown', (e) => {
          if ((e.key === 'Tab' && !e.shiftKey) || e.key === ' ' || e.key === ':') {
            e.preventDefault();
            jvInput.focus();
            jvInput.select();
          } else if (e.key === 'Enter') {
            e.preventDefault();
            executeJumpBar(true);
            jcInput.blur();
          }
        });

        jvInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            executeJumpBar(true);
            jvInput.blur();
          }
        });
      }
      document.getElementById('btnJumpBarGoLive')?.addEventListener('click', () => executeJumpBar(true));

      // Same-book fast jump (G → Chapter) & Quick-Back History (Alt+Z)
      document.addEventListener('keydown', (e) => {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        if (document.body.dataset.workspace !== 'bible') return;
        if (e.altKey && (e.key === 'z' || e.key === 'Z')) {
          e.preventDefault();
          if (state.history.length > 1) {
            const prev = state.history[1];
            state.bookId = prev.bookId;
            state.chapter = prev.chapter;
            state.verseStart = prev.verseStart;
            state.verseEnd = prev.verseEnd;
            state.wholeChapter = Boolean(prev.wholeChapter || !prev.verseStart);
            state.customOverride = '';
            setNavStep('read');
            renderAll();
            showToast(`Loaded previous: ${getFormattedCitation()} (Press Enter to Air)`);
          }
          return;
        }
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'g' || e.key === 'G')) {
          e.preventDefault();
          if (jcInput) { jcInput.focus(); jcInput.select(); }
          return;
        }
        // Multi-Verse Bible Page Keyboard Stepping (PageUp/PageDown or Alt+Up/Down)
        const pgMeta = window.VakyaCastV2?._lastBiblePagination;
        if (pgMeta && pgMeta.total > 1) {
          const isNextPg = e.key === 'PageDown' || (e.altKey && e.key === 'ArrowDown');
          const isPrevPg = e.key === 'PageUp' || (e.altKey && e.key === 'ArrowUp');
          if (isNextPg || isPrevPg) {
            e.preventDefault();
            const cur = Math.max(0, parseInt(state.biblePageIndex, 10) || 0);
            state.biblePageIndex = isNextPg
              ? Math.min(pgMeta.total - 1, cur + 1)
              : Math.max(0, cur - 1);
            renderStagePreview();
            if (state.isLive) broadcastStateToOverlays();
            showToast(`Bible Page ${state.biblePageIndex + 1} / ${pgMeta.total}`);
          }
        }
      });

      // Set initial 4-Step Navigator view to Live Chapter Feed
      setNavStep(state.navStep || 'read');

      // OBS Dock Focused View Switcher (Live | History | Queue | Media | Look)
      document.querySelectorAll('.dock-nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-dock-target') || 'live';
          document.body.dataset.dockView = target;
          document.querySelectorAll('.dock-nav-btn').forEach(b => {
            const active = b.getAttribute('data-dock-target') === target;
            b.className = active
              ? 'dock-nav-btn flex-1 py-1.5 rounded-lg text-xs font-semibold bg-white text-zinc-950 transition'
              : 'dock-nav-btn flex-1 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white transition';
          });
          if (target === 'history') document.getElementById('rightTabHistory')?.click();
          if (target === 'queue') document.getElementById('rightTabQueue')?.click();
          if (target === 'media') document.getElementById('rightTabMedia')?.click();
          if (target === 'style') document.getElementById('rightTabStyle')?.click();
        });
      });

      // Pop-out Standalone Overlay Window
      document.getElementById('btnPopoutOverlay').addEventListener('click', () => {
        const url = new URL(window.location.href);
        url.searchParams.set('mode', 'overlay');
        popoutWindowRef = window.open(url.toString(), 'VakyaCastOverlayWindow', 'width=1280,height=720,menubar=no,toolbar=no,location=no,status=no');
        showToast('Opened Overlay Window');
        setTimeout(broadcastStateToOverlays, 400);
      });

      // Modals
      const obsModal = document.getElementById('obsSetupModal');
      const hotkeysModal = document.getElementById('hotkeysModal');
      document.getElementById('btnOpenObsModal').addEventListener('click', () => obsModal.classList.remove('hidden'));
      document.getElementById('btnCloseObsModal').addEventListener('click', () => obsModal.classList.add('hidden'));
      document.getElementById('btnOpenHotkeysModal').addEventListener('click', () => hotkeysModal.classList.remove('hidden'));
      document.getElementById('btnCloseHotkeysModal').addEventListener('click', () => hotkeysModal.classList.add('hidden'));

      document.getElementById('btnSwitchModeStudio').addEventListener('click', () => {
        disableFullscreenOverlayMode();
        obsModal.classList.add('hidden');
      });
      document.getElementById('btnSwitchModeOverlayTest').addEventListener('click', () => {
        obsModal.classList.add('hidden');
        enableFullscreenOverlayMode(true);
      });
      document.getElementById('btnExitOverlayTest').addEventListener('click', () => {
        disableFullscreenOverlayMode();
      });

      // Language & Bilingual Controls
      document.getElementById('selectPrimaryLang').addEventListener('change', (e) => {
        state.lang = e.target.value;
        state.customOverride = '';
        renderAll();
      });
      document.getElementById('btnToggleBilingual').addEventListener('click', () => {
        state.showBilingual = !state.showBilingual;
        renderAll();
      });

      // Custom Manual Citation Override
      document.getElementById('customCitationInput').addEventListener('input', (e) => {
        state.customOverride = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('customCitationInput').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          presentLive();
        }
      });

      // Copy Reference Button
      document.getElementById('btnCopyReference').addEventListener('click', () => {
        const text = state.customOverride || getFormattedCitation();
        const temp = document.createElement('textarea');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
          showToast(`Copied: ${text}`);
        } catch (err) {}
        document.body.removeChild(temp);
      });

      // Whole Chapter & Verse / Range Steppers
      document.getElementById('btnSelectWholeChapter').addEventListener('click', activateWholeChapterMode);
      document.getElementById('btnWholeChapterGridTop').addEventListener('click', activateWholeChapterMode);
      document.getElementById('btnPrevVerse').addEventListener('click', () => stepVerse(-1));
      document.getElementById('btnNextVerse').addEventListener('click', () => stepVerse(1));
      document.getElementById('btnRangeShrink').addEventListener('click', () => stepRangeEnd(-1));
      document.getElementById('btnRangeExpand').addEventListener('click', () => stepRangeEnd(1));
      document.getElementById('btnClearRange').addEventListener('click', () => {
        state.wholeChapter = false;
        if (!state.verseStart) state.verseStart = 1;
        state.verseEnd = null;
        state.customOverride = '';
        renderAll();
      });

      // OBS Auto-Setup Buttons & Clipboard Helpers
      function copyTextHelper(txt, label) {
        const temp = document.createElement('textarea');
        temp.value = txt;
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
          showToast(`Copied ${label}`);
        } catch (err) {}
        document.body.removeChild(temp);
      }

      document.getElementById('btnCopyDockUrl').addEventListener('click', () => {
        const el = document.getElementById('generatedDockUrlCode');
        copyTextHelper(el ? el.textContent : 'file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=dock', 'OBS Dock URL');
      });

      document.getElementById('btnCopyOverlayUrl').addEventListener('click', () => {
        const el = document.getElementById('generatedOverlayUrlCode');
        copyTextHelper(el ? el.textContent : 'file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=overlay', 'OBS Overlay URL');
      });

      document.getElementById('btnDownloadBatSetup').addEventListener('click', () => {
        const batLines = [
          '@echo off',
          'title VakyaCast LT - Automatic OBS & Standalone Setup',
          'echo ========================================================',
          'echo   VakyaCast Bible Lower-Third - Automatic OBS Installer',
          'echo ========================================================',
          'set "TARGET_DIR=C:\\OBS-VakyaCast"',
          'if not exist "%TARGET_DIR%" mkdir "%TARGET_DIR%"',
          'if exist "%~dp0bible_lower_third_studio.html" (',
          '  copy /Y "%~dp0bible_lower_third_studio.html" "%TARGET_DIR%\\bible_lower_third_studio.html" >nul',
          ')',
          'echo ^<!DOCTYPE html^>^<html^>^<head^>^<meta http-equiv="refresh" content="0; url=bible_lower_third_studio.html?mode=dock"^>^</head^>^<body^>^</body^>^</html^> > "%TARGET_DIR%\\obs_dock.html"',
          'echo ^<!DOCTYPE html^>^<html^>^<head^>^<meta http-equiv="refresh" content="0; url=bible_lower_third_studio.html?mode=overlay"^>^</head^>^<body^>^</body^>^</html^> > "%TARGET_DIR%\\obs_overlay.html"',
          'echo file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=dock| clip',
          'echo.',
          'echo [SUCCESS] Installed to C:\\OBS-VakyaCast\\',
          'echo [CLIPBOARD] Copied OBS Dock URL to your Clipboard!',
          'echo   1. In OBS: Docks -> Custom Browser Docks -> Paste URL (Ctrl+V)',
          'echo   2. In OBS Scene: Add Browser Source (1920x1080) -> file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=overlay',
          'echo.',
          'pause'
        ].join('\r\n');
        const blob = new Blob([batLines], { type: 'application/octet-stream' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'Setup-VakyaCast-OBS.bat';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Downloaded Setup-VakyaCast-OBS.bat');
      });

      document.getElementById('btnDownloadBridgeBat').addEventListener('click', () => {
        const bridgeBatLines = [
          '@echo off',
          'title VakyaCast Cross-Browser HTTP Sync Bridge (Port 8765)',
          'echo ====================================================================',
          'echo   VakyaCast Cross-Browser Bridge (Port 8765)',
          'echo   Operate in Chrome/Edge/Firefox -^> Live Update in OBS Browser Source',
          'echo ====================================================================',
          'echo.',
          'echo Starting VakyaCast Bridge-Server.ps1 on http://127.0.0.1:8765 ...',
          'start "" "http://127.0.0.1:8765/bible_lower_third_studio.html"',
          'if exist "%~dp0Bridge-Server.ps1" (',
          '  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Bridge-Server.ps1"',
          ') else if exist "C:\\OBS-VakyaCast\\Bridge-Server.ps1" (',
          '  powershell -NoProfile -ExecutionPolicy Bypass -File "C:\\OBS-VakyaCast\\Bridge-Server.ps1"',
          ') else (',
          '  echo [ERROR] Bridge-Server.ps1 not found. Run Setup-VakyaCast-OBS.bat first.',
          ')',
          'pause'
        ].join('\r\n');
        const blob = new Blob([bridgeBatLines], { type: 'application/octet-stream' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'Start-Browser-To-OBS-Bridge.bat';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Downloaded Start-Browser-To-OBS-Bridge.bat');
      });

      document.getElementById('btnDownloadObsSceneJson').addEventListener('click', () => {
        const obsSceneConfig = {
          name: 'VakyaCast Bible Lower-Third Scene',
          sources: [
            {
              id: 'browser_source',
              name: 'Bible Lower-Third Overlay (1080p)',
              settings: {
                url: 'file:///C:/OBS-VakyaCast/bible_lower_third_studio.html?mode=overlay',
                is_local_file: false,
                width: 1920,
                height: 1080,
                fps: 60,
                shutdown: false
              }
            }
          ]
        };
        const blob = new Blob([JSON.stringify(obsSceneConfig, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'VakyaCast-OBS-Scene-Import.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Downloaded VakyaCast-OBS-Scene-Import.json');
      });
      document.getElementById('btnQuickRangePlus5').addEventListener('click', () => stepRangeEnd(5));
      document.getElementById('btnQuickRangePlus10').addEventListener('click', () => stepRangeEnd(10));

      // Direct Numeric Inputs
      document.getElementById('numChapterInput').addEventListener('change', (e) => {
        selectChapter(parseInt(e.target.value, 10) || 1);
      });
      document.getElementById('numVerseStartInput').addEventListener('change', (e) => {
        const raw = e.target.value.trim();
        if (!raw) {
          activateWholeChapterMode();
          return;
        }
        const book = getBookById(state.bookId);
        const maxV = book.verses[state.chapter - 1] || 50;
        state.wholeChapter = false;
        state.verseStart = Math.min(Math.max(1, parseInt(raw, 10) || 1), maxV);
        if (state.verseEnd && state.verseEnd <= state.verseStart) {
          state.verseEnd = null;
        }
        state.customOverride = '';
        renderAll();
      });
      document.getElementById('numVerseEndInput').addEventListener('change', (e) => {
        const raw = e.target.value.trim();
        if (!raw) {
          state.verseEnd = null;
        } else {
          const book = getBookById(state.bookId);
          const maxV = book.verses[state.chapter - 1] || 50;
          const val = Math.min(Math.max(state.verseStart + 1, parseInt(raw, 10) || state.verseStart), maxV);
          state.verseEnd = val > state.verseStart ? val : null;
        }
        state.customOverride = '';
        renderAll();
      });

      document.getElementById('chkInstantLiveOnPick').addEventListener('change', (e) => {
        state.instantLiveOnPick = e.target.checked;
      });

      // Book Filter Tabs & Search
      const setTestamentTab = (filter) => {
        state.testamentFilter = filter;
        const allBtn = document.getElementById('tabFilterAll');
        const otBtn = document.getElementById('tabFilterOT');
        const ntBtn = document.getElementById('tabFilterNT');
        [allBtn, otBtn, ntBtn].forEach(b => {
          b.className = 'px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-400 hover:text-white';
        });
        const activeBtn = filter === 'OT' ? otBtn : filter === 'NT' ? ntBtn : allBtn;
        activeBtn.className = 'px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950';
        renderBookList();
      };
      document.getElementById('tabFilterAll').addEventListener('click', () => setTestamentTab('ALL'));
      document.getElementById('tabFilterOT').addEventListener('click', () => setTestamentTab('OT'));
      document.getElementById('tabFilterNT').addEventListener('click', () => setTestamentTab('NT'));

      document.getElementById('bookFilterInput').addEventListener('input', (e) => {
        state.bookSearchQuery = e.target.value;
        renderBookList();
      });

      document.getElementById('btnToggleRangeClickMode').addEventListener('click', () => {
        state.rangeClickMode = !state.rangeClickMode;
        state.awaitingRangeSecondClick = false;
        renderAll();
      });

      // Stage Background Preview Switchers
      const viewport = document.getElementById('stagePreviewViewport');
      const decor = document.getElementById('stageSimOverlayDecor');
      document.getElementById('bgBtnWorship').addEventListener('click', () => {
        viewport.className = 'relative w-full aspect-video rounded-lg overflow-hidden border border-slate-700/80 stage-worship-sim shadow-inner';
        decor.classList.remove('hidden');
      });
      document.getElementById('bgBtnChecker').addEventListener('click', () => {
        viewport.className = 'relative w-full aspect-video rounded-lg overflow-hidden border border-slate-700/80 stage-checkerboard shadow-inner';
        decor.classList.add('hidden');
      });
      document.getElementById('bgBtnGreen').addEventListener('click', () => {
        viewport.className = 'relative w-full aspect-video rounded-lg overflow-hidden border border-slate-700/80 bg-[#00ff00] shadow-inner';
        decor.classList.add('hidden');
      });

      // Right Panel Tabs (History [Priority Default] | Queue | Look & Motion | Media | Books)
      const tabHistory = document.getElementById('rightTabHistory');
      const tabQueue = document.getElementById('rightTabQueue');
      const tabStyle = document.getElementById('rightTabStyle');
      const tabMedia = document.getElementById('rightTabMedia');
      const tabCustom = document.getElementById('rightTabCustomLang');
      const panelHistory = document.getElementById('panelHistory');
      const panelQueue = document.getElementById('panelQueue');
      const panelStyle = document.getElementById('panelStyle');
      const panelMedia = document.getElementById('panelMedia');
      const panelLyrics = document.getElementById('panelLyrics');
      const panelCustom = document.getElementById('panelCustomLang');

      function activateRightTab(which) {
        activeRightTabName = which;
        [tabHistory, tabQueue, tabStyle, tabMedia, tabCustom].forEach(t => {
          if (t) t.className = 'px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-zinc-400 hover:text-white transition';
        });
        [panelHistory, panelQueue, panelStyle, panelMedia, panelLyrics, panelCustom].forEach(p => {
          if (p) p.classList.add('hidden');
        });

        if (which === 'history') {
          if (tabHistory) tabHistory.className = 'px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-zinc-950 transition';
          if (panelHistory) panelHistory.classList.remove('hidden');
        } else if (which === 'queue') {
          if (tabQueue) tabQueue.className = 'px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-zinc-950 transition';
          if (panelQueue) panelQueue.classList.remove('hidden');
        } else if (which === 'style') {
          if (tabStyle) tabStyle.className = 'px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-zinc-950 transition';
          if (panelStyle) panelStyle.classList.remove('hidden');
        } else if (which === 'media') {
          if (tabMedia) tabMedia.className = 'px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-zinc-950 transition';
          if (panelMedia) panelMedia.classList.remove('hidden');
        } else if (which === 'lyrics') {
          if (panelLyrics) panelLyrics.classList.remove('hidden');
        } else {
          if (tabCustom) tabCustom.className = 'px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-zinc-950 transition';
          if (panelCustom) panelCustom.classList.remove('hidden');
          renderCustomBookNamesEditor();
        }
        renderStagePreview();
      }
      // Top-Level Workspace Switcher (Bible | Media | Lyrics — Completely Separated)
      let lastBibleRightTab = 'history';
      function setWorkspace(ws) {
        const nextWs = ws === 'media' ? 'media' : (ws === 'lyrics' ? 'lyrics' : 'bible');
        if (nextWs !== 'lyrics' && typeof restoreGlobalLyricsBaselineIfOverridden === 'function') {
          if (restoreGlobalLyricsBaselineIfOverridden()) {
            syncStyleControls();
          }
        }
        document.body.dataset.workspace = nextWs;
        document.getElementById('footerHintsBible')?.classList.toggle('hidden', nextWs !== 'bible');
        document.getElementById('footerHintsMedia')?.classList.toggle('hidden', nextWs !== 'media');
        document.getElementById('footerHintsLyrics')?.classList.toggle('hidden', nextWs !== 'lyrics');
        document.querySelectorAll('.ws-switch-btn').forEach(b => {
          const active = b.getAttribute('data-ws-target') === nextWs;
          b.className = active
            ? 'ws-switch-btn px-2.5 py-1 rounded-md text-xs font-semibold bg-white text-zinc-950 transition'
            : 'ws-switch-btn px-2.5 py-1 rounded-md text-xs font-medium text-zinc-400 hover:text-white transition';
        });
        if (nextWs === 'media') {
          if (activeRightTabName !== 'media' && activeRightTabName !== 'lyrics') lastBibleRightTab = activeRightTabName;
          activateRightTab('media');
        } else if (nextWs === 'lyrics') {
          if (activeRightTabName !== 'media' && activeRightTabName !== 'lyrics') lastBibleRightTab = activeRightTabName;
          activateRightTab('lyrics');
        } else {
          activateRightTab((lastBibleRightTab === 'media' || lastBibleRightTab === 'lyrics') ? 'history' : lastBibleRightTab);
        }
      }
      document.body.dataset.workspace = 'bible';
      document.querySelectorAll('.ws-switch-btn').forEach(btn => {
        btn.addEventListener('click', () => setWorkspace(btn.getAttribute('data-ws-target')));
      });

      if (tabHistory) tabHistory.addEventListener('click', () => activateRightTab('history'));
      tabQueue.addEventListener('click', () => activateRightTab('queue'));
      tabStyle.addEventListener('click', () => activateRightTab('style'));
      tabMedia.addEventListener('click', () => activateRightTab('media'));
      tabCustom.addEventListener('click', () => activateRightTab('custom'));

      // Wire Phase 9 Lower-Third Presentation Mode Buttons
      document.querySelectorAll('.lt-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.ltDisplayMode = btn.getAttribute('data-lt-mode') || 'ref_te';
          renderAll();
          showToast(`Lower-Third Mode: ${btn.textContent.trim()}`);
        });
      });

      // Wire Phase 9 Interactive Verse Workbench Controls
      document.getElementById('btnWorkbenchModeHighlight').addEventListener('click', () => {
        state.workbenchActionMode = 'highlight';
        renderAll();
        showToast('Workbench Mode: Highlight Selected Words in Full Verse');
      });
      document.getElementById('btnWorkbenchModePartOnly').addEventListener('click', () => {
        state.workbenchActionMode = 'part_only';
        renderAll();
        showToast('Workbench Mode: Present Part-Verse Only');
      });
      document.getElementById('selectHighlightColor').addEventListener('change', (e) => {
        state.highlightColor = e.target.value;
        renderAll();
      });
      document.getElementById('btnClearWordSelection').addEventListener('click', () => {
        state.selectedTeWordIndices = [];
        state.selectedEnWordIndices = [];
        state.activeClauseIndex = -1;
        renderAll();
        showToast('Reset to Full Verse');
      });
      document.getElementById('chkAppendClauseLetter').addEventListener('change', (e) => {
        state.appendClauseLetter = e.target.checked;
        renderAll();
      });
      document.getElementById('btnPrevClause').addEventListener('click', () => stepClause(-1));
      document.getElementById('btnNextClause').addEventListener('click', () => stepClause(1));

      // Wire Separated Concordance Search (Ctrl+F)
      const concCard = document.getElementById('concordanceSearchCard');
      const concInput = document.getElementById('concordanceQueryInput');
      const headerConcInput = document.getElementById('headerConcordanceTriggerInput');

      function openConcordanceSearch(initialQuery = '') {
        concCard.classList.remove('hidden');
        if (initialQuery) {
          concInput.value = initialQuery;
        }
        concInput.focus();
        runConcordanceSearch(concInput.value || 'ప్రేమించెను');
      }

      document.getElementById('btnToggleConcordanceDrawer').addEventListener('click', () => {
        if (concCard.classList.contains('hidden')) {
          openConcordanceSearch(headerConcInput.value);
        } else {
          concCard.classList.add('hidden');
        }
      });
      document.getElementById('btnCloseConcordancePanel').addEventListener('click', () => {
        concCard.classList.add('hidden');
      });
      headerConcInput.addEventListener('focus', () => {
        concCard.classList.remove('hidden');
        runConcordanceSearch(headerConcInput.value || concInput.value || 'ప్రేమించెను');
      });
      headerConcInput.addEventListener('input', (e) => {
        concCard.classList.remove('hidden');
        concInput.value = e.target.value;
        runConcordanceSearch(e.target.value);
      });
      concInput.addEventListener('input', (e) => {
        headerConcInput.value = e.target.value;
        runConcordanceSearch(e.target.value);
      });
      document.getElementById('btnRunConcordanceSearch').addEventListener('click', () => {
        runConcordanceSearch(concInput.value);
      });
      document.getElementById('selectConcordanceScope').addEventListener('change', () => {
        runConcordanceSearch(concInput.value);
      });
      document.getElementById('selectConcordanceVersion').addEventListener('change', () => {
        runConcordanceSearch(concInput.value);
      });
      document.querySelectorAll('.conc-quick-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const q = chip.getAttribute('data-conc-chip') || '';
          concInput.value = q;
          headerConcInput.value = q;
          runConcordanceSearch(q);
        });
      });

      // Wire Full Bible Database Sync Modal & Importer
      const bibleSyncModal = document.getElementById('bibleSyncModal');
      document.getElementById('btnOpenBibleSyncModal').addEventListener('click', () => {
        updateBibleDbStatusBadge();
        bibleSyncModal.classList.remove('hidden');
      });
      document.getElementById('btnCloseBibleSyncModal').addEventListener('click', () => {
        bibleSyncModal.classList.add('hidden');
      });

      document.getElementById('btnSyncAll66BooksNow').addEventListener('click', async () => {
        const bar = document.getElementById('bibleSyncProgressBar');
        const statusTxt = document.getElementById('bibleSyncStatusText');
        let completed = 0;
        for (const b of BIBLE_BOOKS) {
          if (statusTxt) statusTxt.textContent = `Syncing (${completed + 1}/66): ${b.te} (${b.en})...`;
          await ensureBookLoaded(b.id);
          completed++;
          if (bar) bar.style.width = `${Math.round((completed / 66) * 100)}%`;
        }
        if (statusTxt) statusTxt.textContent = `Completed offline sync for all 66 Books in IndexedDB (VakyaCastBibleDB_v1).`;
        showToast('Synced 66 Books to Offline IndexedDB');
        renderAll();
      });

      document.getElementById('inputImportBibleFiles').addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        let importedCount = 0;
        for (const file of files) {
          try {
            const text = await file.text();
            if (file.name.toLowerCase().endsWith('.json')) {
              const json = JSON.parse(text);
              // Case 1: aruljohn per-book JSON ({ book: ..., chapters: [...] })
              if (json && Array.isArray(json.chapters)) {
                const bookName = typeof json.book === 'object' ? (json.book.english || json.book.telugu) : json.book;
                const matched = findBestMatchingBook(bookName || file.name.replace(/\.json$/i, ''));
                const parsed = normalizeAruljohnJson(json);
                if (matched && parsed) {
                  const isTelugu = typeof json.book === 'object' || /[\u0C00-\u0C7F]/.test(text.slice(0, 1500));
                  await saveBookToIndexedDB(isTelugu ? 'te' : 'en', matched.id, parsed);
                  importedCount++;
                }
              } else if (json && Array.isArray(json.Book)) {
                // Case 2: godlytalias/Bible-Database single-file JSON ({ Book: [{ Chapter: [{ Verse: [...] }] }] })
                const isTelugu = /[\u0C00-\u0C7F]/.test(text.slice(0, 2000));
                const langKey = isTelugu ? 'te' : 'en';
                for (let bIdx = 0; bIdx < Math.min(66, json.Book.length); bIdx++) {
                  const bObj = json.Book[bIdx];
                  const chMap = {};
                  if (Array.isArray(bObj.Chapter)) {
                    bObj.Chapter.forEach((cObj, cIdx) => {
                      chMap[cIdx + 1] = {};
                      if (Array.isArray(cObj.Verse)) {
                        cObj.Verse.forEach((vObj, vIdx) => {
                          chMap[cIdx + 1][vIdx + 1] = String(vObj.Verse || '').trim();
                        });
                      }
                    });
                  }
                  await saveBookToIndexedDB(langKey, bIdx + 1, chMap);
                  importedCount++;
                }
              }
            }
          } catch (err) {}
        }
        updateBibleDbStatusBadge();
        renderAll();
        showToast(`Imported ${importedCount} Bible book dataset(s)`);
      });

      document.getElementById('btnDownloadOfflineBibleFetcherBat').addEventListener('click', () => {
        const bat = [
          '@echo off',
          'title Download Full 66-Book Telugu OV (BSI) & English KJV JSONs',
          'set "BIBLE_DIR=C:\\OBS-VakyaCast\\bibles"',
          'if not exist "%BIBLE_DIR%\\telugu_ov" mkdir "%BIBLE_DIR%\\telugu_ov"',
          'if not exist "%BIBLE_DIR%\\english_kjv" mkdir "%BIBLE_DIR%\\english_kjv"',
          'echo Downloading Telugu OV (BSI) & English KJV repositories...',
          'powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest -Uri \'https://github.com/aruljohn/Bible-telugu/archive/refs/heads/main.zip\' -OutFile \'%BIBLE_DIR%\\telugu_ov.zip\'; Expand-Archive -Force \'%BIBLE_DIR%\\telugu_ov.zip\' \'%BIBLE_DIR%\\telugu_ov\'; Invoke-WebRequest -Uri \'https://github.com/aruljohn/Bible-kjv/archive/refs/heads/master.zip\' -OutFile \'%BIBLE_DIR%\\english_kjv.zip\'; Expand-Archive -Force \'%BIBLE_DIR%\\english_kjv.zip\' \'%BIBLE_DIR%\\english_kjv\'"',
          'echo [DONE] Saved all 66 Telugu OV (BSI) and English KJV JSON books into C:\\OBS-VakyaCast\\bibles\\',
          'pause'
        ].join('\r\n');
        const blob = new Blob([bat], { type: 'application/octet-stream' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'Download-Full-Bibles-Offline.bat';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('Downloaded Download-Full-Bibles-Offline.bat');
      });

      // Wire Font Studio Controls (Local PC Font Scanner, .TTF/.OTF Loader, Weight)
      document.getElementById('selectFontWeight').addEventListener('change', (e) => {
        state.fontWeight = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('btnScanLocalPcFonts').addEventListener('click', async () => {
        if (typeof window.queryLocalFonts !== 'function') {
          showToast('Use Chrome/Edge or Load .TTF/.OTF file directly');
          return;
        }
        try {
          const fonts = await window.queryLocalFonts();
          const selectEl = document.getElementById('selectFontFamily');
          const seen = new Set();
          fonts.forEach(f => {
            if (!seen.has(f.family)) {
              seen.add(f.family);
              const opt = document.createElement('option');
              opt.value = 'custom_pc:' + f.family;
              opt.textContent = 'PC: ' + f.family;
              selectEl.appendChild(opt);
            }
          });
          showToast(`Loaded ${seen.size} Local PC Fonts`);
        } catch (err) {
          showToast('Local Font permission declined; use Load .TTF/.OTF');
        }
      });
      document.getElementById('inputCustomFontFile').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const buf = await file.arrayBuffer();
          const familyName = 'CustomUploadedFont_' + Date.now();
          const face = new FontFace(familyName, buf);
          await face.load();
          document.fonts.add(face);
          state.customFontFamilyName = familyName;
          renderStagePreview();
          broadcastStateToOverlays();
          showToast(`Loaded Font: ${file.name}`);
        } catch (err) {
          showToast('Could not parse font file');
        }
      });

      // Presentation Mode Switcher (Lower-Third | Scene Overlay | Full Screen)
      function setPresentationMode(nextMode) {
        state.presentationMode = (nextMode === 'full_screen' || nextMode === 'scene_overlay') ? nextMode : 'lower_third';
        renderAll();
        const labelMap = {
          lower_third: 'Mode: Lower-Third Overlay',
          scene_overlay: 'Mode: Bible Scene Overlay (OBS Auto-Switch)',
          full_screen: 'Mode: Full-Screen Church TV Slide'
        };
        showToast(labelMap[state.presentationMode]);
      }
      document.getElementById('btnPresModeLowerThird')?.addEventListener('click', () => setPresentationMode('lower_third'));
      document.getElementById('btnPresModeSceneOverlay')?.addEventListener('click', () => setPresentationMode('scene_overlay'));
      document.getElementById('btnPresModeFullScreen')?.addEventListener('click', () => setPresentationMode('full_screen'));

      // Bible Scene Overlay Controls
      document.getElementById('chkObsBibleAutoSwitch')?.addEventListener('change', (e) => {
        state.obsBibleAutoSwitch = e.target.checked;
        scheduleSavePreferences();
      });
      document.getElementById('obsBibleSceneInput')?.addEventListener('input', (e) => {
        state.obsBibleScene = e.target.value.trim() || 'Book Overlay';
        scheduleSavePreferences();
      });
      document.getElementById('selectBibleOverlayLayout')?.addEventListener('change', (e) => {
        state.bibleOverlayLayout = e.target.value;
        renderAll();
      });
      document.getElementById('rangeBibleSplitWidth')?.addEventListener('input', (e) => {
        state.bibleSplitWidth = parseInt(e.target.value, 10) || 44;
        const lbl = document.getElementById('bibleSplitWidthLabel');
        if (lbl) lbl.textContent = `${state.bibleSplitWidth}%`;
        renderStagePreview();
        broadcastStateToOverlays();
      });

      // Full-Screen Style Controls, Sanctuary Backdrop Lab & Profile Backup
      document.getElementById('selectFsLayout')?.addEventListener('change', (e) => {
        state.fsLayout = e.target.value;
        renderAll();
        scheduleSavePreferences();
      });
      document.getElementById('selectFsBackdrop')?.addEventListener('change', (e) => {
        state.fsBackdrop = e.target.value;
        renderAll();
        scheduleSavePreferences();
      });
      document.querySelectorAll('.fs-bgsrc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsBackdropSource = btn.getAttribute('data-bg-src') || 'shader';
          if (state.fsBackdropSource === 'media') refreshBridgeBackgroundsList();
          renderAll();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.fs-refpos-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsRefPosition = btn.getAttribute('data-ref-pos') || 'top';
          renderAll();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.fs-shader-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsShaderPreset = btn.getAttribute('data-shader') || 'holy_cobalt';
          state.fsBackdropSource = 'shader';
          syncUiControlsFromState();
          if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
          renderAll();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.fs-engine-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const engKey = btn.getAttribute('data-shader-engine') || 'fluted_glass';
          state.fsShaderEngine = engKey;
          state.fsBackdropSource = 'shader';
          const def = window.VakyaCastShaderEngine && window.VakyaCastShaderEngine.ENGINES[engKey];
          if (def) {
            state.fsFlutedGlass = def.defaultFluted;
            state.fsFlutedPanes = def.defaultPanes;
          }
          syncUiControlsFromState();
          if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
          renderAll();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.fs-energy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsEnergy = btn.getAttribute('data-fs-energy') || 'lift';
          if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
          renderAll();
          scheduleSavePreferences();
        });
      });
      document.getElementById('btnToggleOpticalFinish')?.addEventListener('click', () => {
        const body = document.getElementById('opticalFinishBody');
        const chev = document.getElementById('opticalFinishChevron');
        if (!body) return;
        const willOpen = body.classList.contains('hidden');
        body.classList.toggle('hidden', !willOpen);
        if (chev) chev.style.transform = willOpen ? 'rotate(90deg)' : '';
      });
      [
        ['rangeFsFlutedGlass', 'fsFlutedGlass', 'fsFlutedGlassLabel', '%'],
        ['rangeFsFlutedPanes', 'fsFlutedPanes', 'fsFlutedPanesLabel', ''],
        ['rangeFsDustAmount', 'fsDustAmount', 'fsDustAmountLabel', '%'],
        ['rangeFsBloomAmount', 'fsBloomAmount', 'fsBloomAmountLabel', '%'],
        ['rangeFsChromatic', 'fsChromatic', 'fsChromaticLabel', '%'],
        ['rangeFsGrainAmount', 'fsGrainAmount', 'fsGrainAmountLabel', '%']
      ].forEach(([elId, key, lblId, unit]) => {
        document.getElementById(elId)?.addEventListener('input', (e) => {
          state[key] = parseInt(e.target.value, 10) || 0;
          const lbl = document.getElementById(lblId);
          if (lbl) lbl.textContent = `${state[key]}${unit}`;
          const optSum = document.getElementById('opticalFinishSummary');
          if (optSum) optSum.textContent = `Glass ${state.fsFlutedGlass ?? 82}% / Dust ${state.fsDustAmount ?? 48}%`;
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });
      document.getElementById('rangeFsShaderSpeed')?.addEventListener('input', (e) => {
        state.fsShaderSpeed = parseInt(e.target.value, 10) || 0;
        const lbl = document.getElementById('fsShaderSpeedLabel');
        if (lbl) lbl.textContent = state.fsShaderSpeed === 0 ? 'Paused' : `${state.fsShaderSpeed}%`;
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('rangeFsShaderScale')?.addEventListener('input', (e) => {
        state.fsShaderScale = parseInt(e.target.value, 10) || 100;
        const lbl = document.getElementById('fsShaderScaleLabel');
        if (lbl) lbl.textContent = `${(state.fsShaderScale / 100).toFixed(1)}x`;
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('selectFsTexture')?.addEventListener('change', (e) => {
        state.fsTexture = e.target.value || 'none';
        if (state.fsTexture === 'xmas_manger_silhouette' && (parseInt(state.fsTextureOpacity, 10) || 0) < 16) {
          state.fsTextureOpacity = 20;
        }
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('selectFsBgBlend')?.addEventListener('change', (e) => {
        state.fsBgBlend = e.target.value || 'normal';
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('selectFsGpuTier')?.addEventListener('change', (e) => {
        state.fsGpuTier = e.target.value || 'balanced';
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('btnToggleMotionPause')?.addEventListener('click', () => {
        state.fsMotionPaused = !state.fsMotionPaused;
        syncUiControlsFromState();
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('chkFsBpmSync')?.addEventListener('change', (e) => {
        state.fsBpmSync = Boolean(e.target.checked);
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      const tapTempoMeter = window.VakyaCastV2?.lyricsKinetic?.createTapTempoMeter?.();
      document.getElementById('btnTapBpm')?.addEventListener('click', () => {
        if (!tapTempoMeter) return;
        const measured = tapTempoMeter(Date.now());
        if (measured && measured.bpm) {
          state.fsBpm = measured.bpm;
          state.fsBpmSync = true;
          syncUiControlsFromState();
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        }
      });
      document.getElementById('selectLyricsKineticStyle')?.addEventListener('change', (e) => {
        state.lyricsKineticStyle = e.target.value || 'sanctuary_breath';
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('rangeFsDimmer')?.addEventListener('input', (e) => {
        state.fsDimmer = parseInt(e.target.value, 10) || 0;
        const lbl = document.getElementById('fsDimmerLabel');
        if (lbl) lbl.textContent = `${state.fsDimmer}%`;
        renderAll();
        scheduleSavePreferences();
      });
      document.getElementById('rangeFsBgBlur')?.addEventListener('input', (e) => {
        state.fsBgBlur = parseInt(e.target.value, 10) || 0;
        const lbl = document.getElementById('fsBgBlurLabel');
        if (lbl) lbl.textContent = `${state.fsBgBlur}px`;
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });

      // Portable Image / Video Background Loader (IndexedDB for ANY PC + Bridge ./backgrounds/ auto-discovery)
      function sampleImageLuminance(imgSrc) {
        return new Promise((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            try {
              const c = document.createElement('canvas');
              c.width = 24; c.height = 14;
              const ctx = c.getContext('2d');
              ctx.drawImage(img, 0, 0, 24, 14);
              const d = ctx.getImageData(0, 0, 24, 14).data;
              let sum = 0, cnt = 0;
              for (let i = 0; i < d.length; i += 4) {
                const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
                sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
                cnt++;
              }
              resolve(cnt ? (sum / cnt) : 0.2);
            } catch (_) { resolve(0.2); }
          };
          img.onerror = () => resolve(0.2);
          img.src = imgSrc;
        });
      }

      async function refreshBridgeBackgroundsList() {
        const listEl = document.getElementById('fsBgMediaList');
        if (!listEl) return;
        let apiBase = typeof getBridgeBaseUrl === 'function' ? getBridgeBaseUrl() : 'http://127.0.0.1:8765';
        let items = null;
        try {
          const hit = await fetchBridgeWithFallback('/backgrounds-list', { mode: 'cors', cache: 'no-store', timeoutMs: 2500 });
          if (hit && hit.res) {
            apiBase = hit.base;
            items = await hit.res.json();
          }
        } catch (_) {}
        if (!Array.isArray(items)) {
          listEl.innerHTML = '<span class="text-zinc-500">Bridge offline — use Upload Image / MP4 / WebM (saved offline), or start HTTP Bridge to auto-load ./backgrounds/.</span>';
          return;
        }
        if (!items.length) {
          listEl.innerHTML = '<span class="text-zinc-500">Drop .mp4 / .webm / .jpg into C:\\OBS-VakyaCast\\backgrounds\\ then click Refresh.</span>';
          return;
        }
        listEl.innerHTML = items.map((it) => {
          const relUrl = String(it.url || '');
          const isActiveBg = state.fsCustomBgUrl === relUrl || state.fsCustomBgUrl === (apiBase + relUrl);
          return `
            <button type="button" data-bg-rel="${escapeHtml(relUrl)}" data-bg-url="${escapeHtml(apiBase + relUrl)}" data-bg-kind="${escapeHtml(it.kind)}" class="fs-bridge-bg-chip px-2 py-0.5 rounded ${isActiveBg ? 'bg-white text-zinc-950 border-white font-semibold' : 'bg-white/[0.06] hover:bg-white/[0.15] border-white/10 text-zinc-200'} border truncate max-w-[165px] transition" title="${escapeHtml(it.name)} (portable across Bridge & OBS)">
              ${it.kind === 'video' ? '▶ ' : '▣ '}${escapeHtml(it.name)}
            </button>
          `;
        }).join('');
        listEl.querySelectorAll('.fs-bridge-bg-chip').forEach(chip => {
          chip.addEventListener('click', async () => {
            // Store portable relative /backgrounds/... path so reopening via localhost, 127.0.0.1, OR file:// works seamlessly!
            state.fsCustomBgUrl = chip.getAttribute('data-bg-rel') || chip.getAttribute('data-bg-url') || '';
            state.fsCustomBgKind = chip.getAttribute('data-bg-kind') || 'image';
            state.fsBackdropSource = 'media';
            if (state.fsCustomBgKind === 'image') {
              const lum = await sampleImageLuminance(resolveSanctuaryBgUrl(state.fsCustomBgUrl));
              state.fsCustomBgLum = lum;
              if (lum > 0.35 && state.fsDimmer < 55) state.fsDimmer = 58;
            } else {
              state.fsCustomBgLum = 0.25;
              if (state.fsDimmer < 40) state.fsDimmer = 45;
            }
            syncUiControlsFromState();
            renderAll();
            scheduleSavePreferences();
            refreshBridgeBackgroundsList();
            showToast(`Backdrop: ${chip.textContent.trim()}`);
          });
        });
      }
      // Auto-scan portable ./backgrounds/ folder on boot when media backdrop mode is active
      setTimeout(() => { if (state.fsBackdropSource === 'media') refreshBridgeBackgroundsList(); }, 600);
      document.getElementById('btnRefreshBridgeBgs')?.addEventListener('click', () => {
        state.fsBackdropSource = 'media';
        refreshBridgeBackgroundsList();
      });

      document.getElementById('inputFsCustomBgFile')?.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const isVid = file.type.startsWith('video/') || /\.(mp4|webm)$/i.test(file.name);
        if (isVid) {
          // Upload straight to Async Bridge ./backgrounds/ so OBS ?mode=overlay receives the REAL file (zero dead blob: URLs!)
          let uploadedUrl = '';
          if (window.VakyaCastV2?.videoDeck) {
            const up = await window.VakyaCastV2.videoDeck.uploadBackgroundFile(file);
            if (up && up.ok && up.url) {
              uploadedUrl = up.url;
            }
          }
          if (uploadedUrl) {
            state.fsCustomBgUrl = uploadedUrl;
            if (window.VakyaCastV2?.rules) window.VakyaCastV2.rules.clearMediaBroken(uploadedUrl);
            showToast(`Saved Video to ./backgrounds/ (Shared with OBS): ${file.name}`);
          } else {
            state.fsCustomBgUrl = URL.createObjectURL(file);
            showToast(`Loaded Local Video (Start Port 8765 Bridge to share with OBS): ${file.name}`);
          }
          state.fsCustomBgKind = 'video';
          state.fsCustomBgLum = 0.25;
          if (state.fsDimmer < 42) state.fsDimmer = 45;
          state.fsBackdropSource = 'media';
          try { await idbPutSetting('fs_custom_bg_blob_v1', { blob: file, kind: 'video', name: file.name, bridgeUrl: uploadedUrl }); } catch (_) {}
        } else {
          const optimized = await compressAndNormalizeImage(file, 1920, 0.86);
          if (!optimized) return;
          const lum = await sampleImageLuminance(optimized);
          state.fsCustomBgUrl = optimized;
          state.fsCustomBgKind = 'image';
          state.fsCustomBgLum = lum;
          if (lum > 0.35 && state.fsDimmer < 55) state.fsDimmer = 58;
          state.fsBackdropSource = 'media';
          try { await idbPutSetting('fs_custom_bg_blob_v1', { dataUrl: optimized, kind: 'image', lum, name: file.name }); } catch (_) {}
          showToast(`Loaded Backdrop Image (Auto-Contrast Checked)`);
        }
        syncUiControlsFromState();
        renderAll();
        scheduleSavePreferences();
        e.target.value = '';
      });

      // Hydrate portable IndexedDB custom background on boot (works on any PC without Bridge)
      (async () => {
        try {
          const savedBg = await idbGetSetting('fs_custom_bg_blob_v1');
          if (savedBg && !state.fsCustomBgUrl) {
            if (savedBg.kind === 'video' && savedBg.blob instanceof Blob) {
              state.fsCustomBgUrl = URL.createObjectURL(savedBg.blob);
              state.fsCustomBgKind = 'video';
            } else if (savedBg.dataUrl) {
              state.fsCustomBgUrl = savedBg.dataUrl;
              state.fsCustomBgKind = 'image';
              if (typeof savedBg.lum === 'number') state.fsCustomBgLum = savedBg.lum;
            }
            if (state.fsBackdropSource === 'media') renderAll();
          }
        } catch (_) {}
      })();

      document.getElementById('rangeFsScale')?.addEventListener('input', (e) => {
        state.fsScalePercent = parseInt(e.target.value, 10) || 100;
        const lbl = document.getElementById('fsScaleValueLabel');
        if (lbl) lbl.textContent = `${state.fsScalePercent}%`;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('btnExportSettingsProfile')?.addEventListener('click', () => {
        const exportObj = {
          version: 2,
          exportedAt: new Date().toISOString(),
          prefs: extractPersistablePrefs(),
          queue: state.queue,
          customBookNames: state.customBookNames
        };
        const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'vakyacast_settings_profile.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Exported Settings Profile (.json)');
      });
      document.getElementById('inputImportSettingsProfile')?.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const obj = JSON.parse(await file.text());
          if (obj.prefs) applyPrefsObjectToState(obj.prefs);
          if (Array.isArray(obj.queue) && obj.queue.length) {
            state.queue = obj.queue;
            safeSetStorage(STORAGE_KEY_QUEUE, state.queue);
          }
          if (obj.customBookNames && typeof obj.customBookNames === 'object') {
            state.customBookNames = obj.customBookNames;
            safeSetStorage(STORAGE_KEY_CUSTOM_BOOKS, state.customBookNames);
          }
          syncUiControlsFromState();
          renderAll();
          showToast('Imported Settings Profile Successfully!');
        } catch (err) {
          showToast('Invalid profile JSON file');
        }
        e.target.value = '';
      });

      // Wire Picture / Book Overlay Split-Screen Presenter Controls & Slide Deck
      function showPictureOnAir() {
        if (bootPrefsHydrationLocked) return;
        if (state.mediaType === 'title') {
          playMessageTitleSequence(false);
          return;
        }
        // Declarative RulesEngine Mutual Exclusion (allows Media Split alongside Bible LT or Lyrics LT Picture!)
        stopMessageTitleHard();
        const ml = state.mediaLayout || 'split_right_full';
        const isFullM = state.mediaType === 'map' || ml === 'center_spotlight' || ml === 'full_screen_media';
        if (window.VakyaCastV2?.store) {
          window.VakyaCastV2.store.dispatch('ON_AIR_TRANSITION', { surface: isFullM ? 'media_full' : 'media_split' }, state);
        } else {
          state.isLive = false;
          state.lyricsIsLive = false;
          state.mediaIsLive = true;
        }
        if (!state.isLive) clearAutoHideTimers();
        state.mediaTitle = (document.getElementById('mediaTitleInput')?.value || '').trim();
        state.mediaSubtitle = (document.getElementById('mediaSubtitleInput')?.value || '').trim();
        const qEl = document.getElementById('mediaQuoteTextarea');
        if (qEl) state.mediaQuoteText = qEl.value.trim();
        const pEl = document.getElementById('mediaPointLabelInput');
        if (pEl) state.mediaPointLabel = pEl.value.trim() || 'POINT 1';
        // Broadcast & OBS Scene Switch FIRST (0ms head start before full Studio DOM rebuild!)
        broadcastStateToOverlays();
        if (state.obsAutoSwitchScene && obsWsConnected && (state.mediaLayout === 'split_right_full' || state.mediaLayout === 'split_left_full')) {
          const picScene = (state.obsPictureScene || 'Book Overlay').trim();
          if (picScene) obsSwitchToScene(picScene);
        }
        renderAll._skipBroadcastOnce = true;
        renderAll();
        const airLabel = state.mediaType === 'quote' ? 'Quote Card' : state.mediaType === 'point' ? 'Sermon Point' : (state.mediaTitle || 'Visual Slide');
        showToast(`Media ON AIR: ${airLabel}`);
      }

      function hidePictureOffAir(shouldReturnCamera = true) {
        if (state.mediaType === 'title' && (state.titlePhase !== 'idle' || state.mediaIsLive)) {
          closeMessageTitleSequence(false);
          return;
        }
        const wasLive = state.mediaIsLive;
        const switchBackPic = () => {
          if (shouldReturnCamera && state.obsAutoSwitchScene && obsWsConnected && (wasLive || obsCurrentProgramScene === state.obsPictureScene)) {
            const camScene = (state.obsCameraScene || 'Center Stage').trim();
            if (camScene) obsSwitchToScene(camScene);
          }
        };
        let alreadySent = false;
        const commitHide = () => {
          if (!alreadySent) {
            state.mediaIsLive = false;
            alreadySent = true;
            broadcastStateToOverlays();
            switchBackPic();
          }
          renderAll._skipBroadcastOnce = true;
          renderAll();
          if (wasLive && !state.mediaIsLive) showToast('Picture Hidden → Returned to Camera');
        };
        const mNode = document.querySelector('#previewVirtual1080Stage .media-overlay-wrapper.media-visible');
        if (wasLive && mNode && window.VakyaCastV2?.compositor?.fadeOutAndClear) {
          // Broadcast Hide & return camera immediately while Studio preview fades out
          state.mediaIsLive = false;
          alreadySent = true;
          broadcastStateToOverlays();
          switchBackPic();
          window.VakyaCastV2.compositor.fadeOutAndClear(mNode, commitHide, 180, false);
        } else {
          commitHide();
        }
      }

      function togglePictureLive() {
        if (state.mediaIsLive) {
          hidePictureOffAir(true);
        } else {
          showPictureOnAir();
        }
      }

      let activeDeckStepIndex = -1;

      function loadSlideItemIntoStage(item, autoAir = false) {
        if (!item) return;
        state.mediaType = item.mediaType || 'picture';
        if (item.mediaType === 'title') {
          state.titleSeries = item.titleSeries || '';
          state.titleText = item.titleText || item.title || '';
          state.titleSubtitle = item.titleSubtitle || item.subtitle || '';
          state.titleScripture = item.titleScripture || '';
          state.titleSpeaker = item.titleSpeaker || '';
          state.titleRole = item.titleRole || '';
          if (item.titleFormat) state.titleFormat = item.titleFormat;
          if (item.titleMotion) state.titleMotion = item.titleMotion;
          if (item.titleHoldMode) state.titleHoldMode = item.titleHoldMode;
          if (item.titleHoldSeconds) state.titleHoldSeconds = item.titleHoldSeconds;
          if (item.titlePosition) state.titlePosition = item.titlePosition;
          if (item.titleScalePercent) state.titleScalePercent = item.titleScalePercent;
          syncUiControlsFromState();
          if (autoAir) {
            playMessageTitleSequence(false);
          } else {
            renderAll();
            showToast(`Staged Title: ${state.titleText}`);
          }
          return;
        }
        state.mediaTitle = item.title || '';
        state.mediaSubtitle = item.subtitle || '';
        state.mediaQuoteText = item.quoteText || '';
        state.mediaPointLabel = item.pointLabel || 'POINT 1';
        state.mediaImageSrc = item.imageSrc || item.svgDataUri || '';
        if (item.layout) state.mediaLayout = item.layout;
        if (item.fitMode) state.mediaFitMode = item.fitMode;
        if (item.focalPos) state.mediaFocalPos = item.focalPos;
        if (item.zoom) state.mediaZoom = item.zoom;
        syncUiControlsFromState();
        if (autoAir) {
          showPictureOnAir();
        } else {
          renderAll();
          showToast(`Staged: ${state.mediaTitle || (state.mediaType === 'quote' ? 'Quote Card' : 'Slide')}`);
        }
      }

      function setMediaType(type) {
        const nextType = ['picture', 'quote', 'point', 'map', 'title'].includes(type) ? type : 'picture';
        if (state.mediaType === 'title' && nextType !== 'title') {
          stopMessageTitleHard();
        }
        state.mediaType = nextType;
        const titleEl = document.getElementById('mediaTitleInput');
        const subEl = document.getElementById('mediaSubtitleInput');
        if (nextType === 'quote') {
          if (titleEl) titleEl.placeholder = 'Author Name (e.g. John Wesley, Charles Spurgeon)...';
          if (subEl) subEl.placeholder = 'Context / Year (e.g. 1703–1791 or Sermon on the Mount)...';
        } else if (nextType === 'point') {
          if (titleEl) titleEl.placeholder = 'Sermon Point Headline (Telugu or English)...';
          if (subEl) subEl.placeholder = 'Supporting Note or Reference (optional)...';
        } else if (nextType === 'map') {
          if (titleEl) titleEl.placeholder = 'Map / Place Title (e.g. Paul’s Missionary Journeys)...';
          if (subEl) subEl.placeholder = 'Context (e.g. Acts 13–28)...';
          state.mediaLayout = 'full_screen_media';
          state.mediaFitMode = 'contain_blur';
          state.mediaSearchSource = 'commons';
        } else {
          if (titleEl) titleEl.placeholder = 'Headline / Name (e.g. John Wesley)...';
          if (subEl) subEl.placeholder = 'Sub-text / Role or Years (e.g. Missionary & Preacher • 1703–1791)...';
        }
        syncUiControlsFromState();
        renderAll();
        scheduleSavePreferences();
      }

      function stepMediaDeck(delta) {
        const list = (state.mediaDeck && state.mediaDeck.length) ? state.mediaDeck : SERMON_MEDIA_PRESETS;
        if (!list.length) return;
        activeDeckStepIndex = (activeDeckStepIndex + delta + list.length) % list.length;
        loadSlideItemIntoStage(list[activeDeckStepIndex], Boolean(state.mediaIsLive));
      }

      function renderMediaDeckAndPresets() {
        const mediaGallery = document.getElementById('mediaPresetGallery');
        if (!mediaGallery) return;
        const deckCards = (state.mediaDeck || []).map((item, idx) => {
          const isTxt = item.mediaType === 'quote' || item.mediaType === 'point' || item.mediaType === 'title';
          const badgeLbl = item.mediaType === 'title' ? 'TITLE' : (item.mediaType === 'quote' ? 'QUOTE' : escapeHtml(item.pointLabel || 'POINT'));
          const bodyLbl = item.mediaType === 'title' ? (item.titleText || item.title) : (item.mediaType === 'quote' ? (item.quoteText || item.title) : item.title);
          const thumbHtml = isTxt
            ? `<div class="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gradient-to-br from-zinc-900 to-zinc-950">
                 <span class="text-[9px] uppercase tracking-widest text-amber-400 font-semibold">${badgeLbl}</span>
                 <span class="text-[10px] text-zinc-200 line-clamp-2 mt-0.5 leading-snug">${escapeHtml(bodyLbl)}</span>
               </div>`
            : `<img src="${escapeHtml(item.imageSrc)}" alt="${escapeHtml(item.title)}" class="w-full h-full object-contain" />`;
          return `
          <div class="relative group rounded-lg bg-[#0b0b0e] border border-white/10 hover:border-white/30 p-1.5 flex flex-col gap-1 transition">
            <button type="button" data-deck-idx="${idx}" class="deck-item-btn text-left flex flex-col gap-1 w-full" title="Click to Stage • Double-Click to Air (Alt+Shift+${idx + 1})">
              <div class="relative w-full aspect-video rounded overflow-hidden bg-[#121216]">
                ${thumbHtml}
                <span class="absolute top-1 left-1 px-1.5 rounded bg-black/80 text-[9px] tabular-nums font-semibold text-zinc-200">${idx + 1}</span>
              </div>
              <span class="text-[11px] font-medium text-zinc-200 truncate">${escapeHtml(item.title || 'Slide ' + (idx + 1))}</span>
            </button>
            <button type="button" data-deck-remove="${idx}" class="deck-remove-btn absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-black/80 hover:bg-rose-600 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition" title="Remove from Deck">✕</button>
          </div>
        `;
        }).join('');

        const presetCards = SERMON_MEDIA_PRESETS.map((p, idx) => `
          <button type="button" data-media-preset="${idx}" class="media-preset-card p-1.5 rounded-lg bg-[#0b0b0e] border border-white/[0.08] hover:border-white/25 text-left flex flex-col gap-1 transition" title="Click to Stage • Double-Click to Air">
            <div class="w-full aspect-video rounded overflow-hidden bg-[#121216]">
              <img src="${escapeHtml(p.svgDataUri)}" alt="${escapeHtml(p.title)}" class="w-full h-full object-contain" />
            </div>
            <span class="text-[11px] font-medium text-zinc-300 truncate">${escapeHtml(p.title)}</span>
          </button>
        `).join('');

        mediaGallery.innerHTML = deckCards + presetCards;

        mediaGallery.querySelectorAll('.deck-item-btn').forEach(btn => {
          const idx = parseInt(btn.getAttribute('data-deck-idx'), 10);
          btn.addEventListener('click', () => loadSlideItemIntoStage(state.mediaDeck[idx], false));
          btn.addEventListener('dblclick', () => loadSlideItemIntoStage(state.mediaDeck[idx], true));
        });
        mediaGallery.querySelectorAll('.deck-remove-btn').forEach(btn => {
          btn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            const idx = parseInt(btn.getAttribute('data-deck-remove'), 10);
            state.mediaDeck.splice(idx, 1);
            saveMediaDeckToIndexedDB();
            renderMediaDeckAndPresets();
          });
        });
        mediaGallery.querySelectorAll('.media-preset-card').forEach(btn => {
          const idx = parseInt(btn.getAttribute('data-media-preset'), 10);
          btn.addEventListener('click', () => loadSlideItemIntoStage(SERMON_MEDIA_PRESETS[idx], false));
          btn.addEventListener('dblclick', () => loadSlideItemIntoStage(SERMON_MEDIA_PRESETS[idx], true));
        });
      }
      window.renderMediaDeckAndPresets = renderMediaDeckAndPresets;
      renderMediaDeckAndPresets();

      document.getElementById('btnPresentMediaNow')?.addEventListener('click', showPictureOnAir);
      document.getElementById('btnHideMediaNow')?.addEventListener('click', () => hidePictureOffAir(true));
      document.getElementById('mediaTitleInput')?.addEventListener('input', (e) => {
        state.mediaTitle = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('mediaSubtitleInput')?.addEventListener('input', (e) => {
        state.mediaSubtitle = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('selectMediaLayout')?.addEventListener('change', (e) => {
        state.mediaLayout = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('selectMediaFitMode')?.addEventListener('change', (e) => {
        state.mediaFitMode = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('selectMediaFocalPos')?.addEventListener('change', (e) => {
        state.mediaFocalPos = e.target.value;
        renderAll();
      });
      document.getElementById('rangeMediaSplitWidth')?.addEventListener('input', (e) => {
        state.mediaSplitWidth = parseInt(e.target.value, 10) || 34;
        const lbl = document.getElementById('mediaSplitWidthLabel');
        if (lbl) lbl.textContent = `${state.mediaSplitWidth}%`;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('chkMediaShowCaption')?.addEventListener('change', (e) => {
        state.mediaShowCaption = e.target.checked;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('chkMediaStagedPreview')?.addEventListener('change', (e) => {
        state.mediaStagedPreview = e.target.checked;
        renderStagePreview();
        scheduleSavePreferences();
      });
      document.getElementById('chkObsAutoSwitchScene')?.addEventListener('change', (e) => {
        state.obsAutoSwitchScene = e.target.checked;
        scheduleSavePreferences();
      });
      document.getElementById('obsCameraSceneInput')?.addEventListener('input', (e) => {
        state.obsCameraScene = e.target.value.trim() || 'Center Stage';
        scheduleSavePreferences();
      });
      document.getElementById('obsPictureSceneInput')?.addEventListener('input', (e) => {
        state.obsPictureScene = e.target.value.trim() || 'Book Overlay';
        scheduleSavePreferences();
      });
      document.getElementById('btnObsJumpCamera')?.addEventListener('click', () => {
        if (obsSwitchToScene(state.obsCameraScene || 'Center Stage')) {
          showToast(`OBS → ${state.obsCameraScene}`);
        } else {
          showToast('OBS WebSocket not connected (port 4455)');
        }
      });
      document.getElementById('btnObsJumpPicture')?.addEventListener('click', () => {
        if (obsSwitchToScene(state.obsPictureScene || 'Book Overlay')) {
          showToast(`OBS → ${state.obsPictureScene}`);
        } else {
          showToast('OBS WebSocket not connected (port 4455)');
        }
      });
      document.getElementById('btnObsWsReconnect')?.addEventListener('click', () => {
        initObsWebSocket(true);
        showToast('Reconnecting to OBS WebSocket :4455…');
      });

      document.getElementById('btnMediaDeckPrev')?.addEventListener('click', () => stepMediaDeck(-1));
      document.getElementById('btnMediaDeckNext')?.addEventListener('click', () => stepMediaDeck(1));

      // Message Title Block Controls & Playable Preview / Replay Buttons
      document.getElementById('btnPreviewPlayTitle')?.addEventListener('click', () => playMessageTitleSequence(true));
      document.getElementById('btnReplayTitle')?.addEventListener('click', () => playMessageTitleSequence(!state.mediaIsLive));
      ['mtSeriesInput', 'mtTitleInput', 'mtSubtitleInput', 'mtScriptureInput', 'mtSpeakerInput', 'mtRoleInput'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => {
          readTitleInputsIntoState();
          renderStagePreview();
          scheduleSavePreferences();
        });
      });
      document.getElementById('selectTitleFormat')?.addEventListener('change', (e) => {
        state.titleFormat = e.target.value;
        syncUiControlsFromState();
        renderAll();
      });
      document.getElementById('selectTitleMotion')?.addEventListener('change', (e) => {
        state.titleMotion = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('selectTitleHoldMode')?.addEventListener('change', (e) => {
        state.titleHoldMode = e.target.value;
        syncUiControlsFromState();
        renderAll();
      });
      document.getElementById('selectTitleHoldSeconds')?.addEventListener('change', (e) => {
        state.titleHoldSeconds = parseInt(e.target.value, 10) || 8;
        syncUiControlsFromState();
        renderAll();
      });
      document.getElementById('selectTitlePosition')?.addEventListener('change', (e) => {
        state.titlePosition = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });
      document.getElementById('rangeTitleScale')?.addEventListener('input', (e) => {
        state.titleScalePercent = parseInt(e.target.value, 10) || 100;
        const lbl = document.getElementById('titleScaleLabel');
        if (lbl) lbl.textContent = `${state.titleScalePercent}%`;
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      });

      document.querySelectorAll('.media-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          setMediaType(btn.getAttribute('data-media-type') || 'picture');
        });
      });
      document.querySelectorAll('.media-submode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          applyMediaSubMode(btn.getAttribute('data-submode') || 'role_years');
        });
      });
      document.querySelectorAll('.media-src-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.mediaSearchSource = btn.getAttribute('data-search-src') || 'smart';
          renderAll();
          scheduleSavePreferences();
        });
      });
      document.getElementById('mediaQuoteTextarea')?.addEventListener('input', (e) => {
        state.mediaQuoteText = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('mediaPointLabelInput')?.addEventListener('input', (e) => {
        state.mediaPointLabel = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('rangeMediaZoom')?.addEventListener('input', (e) => {
        state.mediaZoom = parseInt(e.target.value, 10) || 100;
        const lbl = document.getElementById('mediaZoomLabel');
        if (lbl) lbl.textContent = `${state.mediaZoom}%`;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('btnToggleMediaConfigDrawer')?.addEventListener('click', () => {
        const body = document.getElementById('mediaConfigDrawerBody');
        const chev = document.getElementById('mediaConfigChevron');
        if (!body) return;
        const willOpen = body.classList.contains('hidden');
        body.classList.toggle('hidden', !willOpen);
        if (chev) chev.style.transform = willOpen ? 'rotate(90deg)' : 'rotate(0deg)';
      });

      document.getElementById('btnPinMediaToDeck')?.addEventListener('click', () => {
        if (state.mediaType === 'title') {
          readTitleInputsIntoState();
          state.mediaDeck.push({
            mediaType: 'title',
            title: state.titleText || `Title ${state.mediaDeck.length + 1}`,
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
            imageSrc: ''
          });
          saveMediaDeckToIndexedDB();
          renderMediaDeckAndPresets();
          showToast(`Pinned Message Title to Deck (#${state.mediaDeck.length})`);
          return;
        }
        const isTxt = state.mediaType === 'quote' || state.mediaType === 'point';
        if (!isTxt && !state.mediaImageSrc) return;
        state.mediaDeck.push({
          mediaType: state.mediaType || 'picture',
          title: (state.mediaTitle || '').trim() || `Slide ${state.mediaDeck.length + 1}`,
          subtitle: (state.mediaSubtitle || '').trim(),
          quoteText: (state.mediaQuoteText || '').trim(),
          pointLabel: (state.mediaPointLabel || 'POINT 1').trim(),
          imageSrc: isTxt ? '' : state.mediaImageSrc,
          layout: state.mediaLayout,
          fitMode: state.mediaFitMode,
          focalPos: state.mediaFocalPos,
          zoom: state.mediaZoom || 100
        });
        saveMediaDeckToIndexedDB();
        renderMediaDeckAndPresets();
        showToast(`Pinned to Slide Deck (#${state.mediaDeck.length})`);
      });
      document.getElementById('btnClearMediaDeck')?.addEventListener('click', () => {
        state.mediaDeck = [];
        saveMediaDeckToIndexedDB();
        renderMediaDeckAndPresets();
        showToast('Cleared Sermon Slide Deck');
      });

      async function ingestImageFileOptimized(file, labelSource = 'Image') {
        if (!file) return;
        const optimized = await compressAndNormalizeImage(file, 1440, 0.88);
        if (!optimized) return;
        // Auto-detect portrait vs landscape to pick the cleanest TV framing automatically
        try {
          const dims = await new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve({ w: img.naturalWidth || 0, h: img.naturalHeight || 0 });
            img.onerror = () => resolve({ w: 0, h: 0 });
            img.src = optimized;
          });
          if (dims.w > 0 && dims.h > 0) {
            if (dims.w > dims.h * 1.15) {
              state.mediaFitMode = 'contain_blur';
            } else {
              state.mediaFitMode = 'cover';
              state.mediaFocalPos = 'top';
            }
          }
        } catch (_) {}
        if (state.mediaType === 'quote' || state.mediaType === 'point') {
          state.mediaType = 'picture';
        }
        state.mediaImageSrc = optimized;
        activateRightTab('media');
        syncUiControlsFromState();
        renderAll();
        showToast(`Staged ${labelSource} (Optimized for Broadcast)`);
      }

      document.getElementById('inputMediaUploadFile')?.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) ingestImageFileOptimized(file, file.name);
        e.target.value = '';
      });

      // Drag & Drop support directly on the Picture Staging Dropzone
      const dropZone = document.getElementById('mediaDropZone');
      if (dropZone) {
        dropZone.addEventListener('dragover', (e) => {
          e.preventDefault();
          dropZone.classList.add('border-amber-400', 'bg-amber-500/10');
        });
        dropZone.addEventListener('dragleave', () => {
          dropZone.classList.remove('border-amber-400', 'bg-amber-500/10');
        });
        dropZone.addEventListener('drop', (e) => {
          e.preventDefault();
          dropZone.classList.remove('border-amber-400', 'bg-amber-500/10');
          const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (file && file.type && file.type.startsWith('image/')) {
            ingestImageFileOptimized(file, file.name);
          }
        });
      }

      // Church-Native Christian Heritage Dictionary (Replaces dry secular Wikipedia jargon like 'clergyman' / 'divine')
      const CHURCH_HERITAGE_BIOS = {
        'john wesley': { role: 'Missionary & Preacher', years: '1703–1791' },
        'william carey': { role: 'Missionary to India', years: '1761–1834' },
        'c. t. studd': { role: 'Missionary', years: '1860–1931' },
        'charles studd': { role: 'Missionary', years: '1860–1931' },
        'hudson taylor': { role: 'Missionary to China', years: '1832–1905' },
        'amy carmichael': { role: 'Missionary to India', years: '1867–1951' },
        'sadhu sundar singh': { role: 'Indian Evangelist', years: '1889–1929' },
        'bakht singh': { role: 'Indian Evangelist & Bible Teacher', years: '1903–2000' },
        'pandita ramabai': { role: 'Indian Christian Reformer', years: '1858–1922' },
        'charles spurgeon': { role: 'Preacher & Author', years: '1834–1892' },
        'charles haddon spurgeon': { role: 'Preacher & Author', years: '1834–1892' },
        'george müller': { role: 'Man of Faith', years: '1805–1898' },
        'george muller': { role: 'Man of Faith', years: '1805–1898' },
        'dwight l. moody': { role: 'Evangelist', years: '1837–1899' },
        'd. l. moody': { role: 'Evangelist', years: '1837–1899' },
        'martin luther': { role: 'Reformer & Bible Translator', years: '1483–1546' },
        'john bunyan': { role: 'Preacher & Author', years: '1628–1688' },
        'fanny crosby': { role: 'Hymn Writer', years: '1820–1915' },
        'john newton': { role: 'Pastor & Hymn Writer', years: '1725–1807' },
        'corrie ten boom': { role: 'Christian Witness & Author', years: '1892–1983' },
        'jim elliot': { role: 'Missionary', years: '1927–1956' },
        'billy graham': { role: 'Evangelist', years: '1918–2018' },
        'a. w. tozer': { role: 'Pastor & Author', years: '1897–1963' },
        'watchman nee': { role: 'Bible Teacher & Author', years: '1903–1972' },
        'leonard ravenhill': { role: 'Revival Preacher', years: '1907–1994' },
        'jonathan edwards': { role: 'Revival Preacher', years: '1703–1758' },
        'david brainerd': { role: 'Missionary', years: '1718–1747' },
        'adoniram judson': { role: 'Missionary to Burma', years: '1788–1850' },
        'gladys aylward': { role: 'Missionary to China', years: '1902–1970' },
        'j. wilbur chapman': { role: 'Evangelist', years: '1859–1918' }
      };

      function extractLifeYears(text) {
        const m = String(text || '').match(/(\d{4})\s*[–—-]\s*(\d{4})/);
        return m ? `${m[1]}–${m[2]}` : '';
      }

      function normalizeChurchBio(title, rawDesc, rawExtract) {
        const key = String(title || '').trim().toLowerCase().replace(/\s*\([^)]*\)\s*/g, '');
        if (CHURCH_HERITAGE_BIOS[key]) {
          return CHURCH_HERITAGE_BIOS[key];
        }
        const years = extractLifeYears(rawDesc) || extractLifeYears(rawExtract);
        let role = String(rawDesc || '')
          .replace(/\(?\d{4}\s*[–—-]\s*\d{4}\)?/g, '')
          .replace(/\b(anglican|english|british|scottish|american|german|welsh|irish|dutch)\s+/gi, '')
          .replace(/\b(clergyman|cleric|ecclesiastic|divine|vicar|curate|rector|presbyter)\b/gi, 'Preacher')
          .replace(/\b(hymnographer|hymnodist)\b/gi, 'Hymn Writer')
          .replace(/\b(theologian)\b/gi, 'Bible Teacher')
          .replace(/\b(minister)\b/gi, 'Pastor')
          .replace(/\s+/g, ' ')
          .replace(/^[,;\s-]+|[,;\s-]+$/g, '')
          .trim();
        if (role) role = role.charAt(0).toUpperCase() + role.slice(1);
        return { role: role || '', years: years || '' };
      }

      function formatChurchSubtitle(role, years, mode) {
        if (mode === 'none') return '';
        if (mode === 'years') return years || role || '';
        if (role && years) return `${role} • ${years}`;
        return role || years || '';
      }

      function applyMediaSubMode(mode) {
        state.mediaSubMode = mode;
        state.mediaShowCaption = true;
        const formatted = formatChurchSubtitle(state.mediaRawRole, state.mediaRawYears, mode);
        state.mediaSubtitle = formatted;
        const subEl = document.getElementById('mediaSubtitleInput');
        if (subEl) subEl.value = formatted;
        document.querySelectorAll('.media-submode-btn').forEach(b => {
          const active = b.getAttribute('data-submode') === mode;
          b.className = active
            ? 'media-submode-btn px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white text-zinc-950 transition'
            : 'media-submode-btn px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.04] text-zinc-400 hover:text-white transition';
        });
        renderStagePreview();
        broadcastStateToOverlays();
      }
