    // ============================================================================
    // 2C. FULL 66-BOOK BIBLE ENGINE (ZERO-CORS OFFLINE BUNDLES + INDEXEDDB v2)
    // ============================================================================
    const memoryBibleBooksCache = {
      te: {}, // bookId -> { chapterNum: { verseNum: text } }
      en: {}  // bookId -> { chapterNum: { verseNum: text } }
    };
    const pendingBookFetches = {};
    let idbInstance = null;

    function openBibleIndexedDB() {
      return new Promise((resolve) => {
        if (idbInstance) return resolve(idbInstance);
        if (typeof indexedDB === 'undefined') return resolve(null);
        try {
          const req = indexedDB.open('VakyaCastBibleDB_v1', 2);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('books')) {
              db.createObjectStore('books', { keyPath: 'key' });
            }
            if (!db.objectStoreNames.contains('settings')) {
              db.createObjectStore('settings', { keyPath: 'key' });
            }
            if (!db.objectStoreNames.contains('media_deck')) {
              db.createObjectStore('media_deck', { keyPath: 'key' });
            }
          };
          req.onsuccess = (e) => {
            idbInstance = e.target.result;
            resolve(idbInstance);
          };
          req.onerror = () => resolve(null);
        } catch (err) {
          resolve(null);
        }
      });
    }

    function hydrateOfflineBibleBundles() {
      let teCount = 0;
      let enCount = 0;
      if (window.VAKYACAST_OFFLINE_BIBLE_TE && typeof window.VAKYACAST_OFFLINE_BIBLE_TE === 'object') {
        Object.keys(window.VAKYACAST_OFFLINE_BIBLE_TE).forEach((k) => {
          const id = parseInt(k, 10);
          if (id >= 1 && id <= 66) {
            memoryBibleBooksCache.te[id] = window.VAKYACAST_OFFLINE_BIBLE_TE[k];
            teCount++;
          }
        });
      }
      if (window.VAKYACAST_OFFLINE_BIBLE_EN && typeof window.VAKYACAST_OFFLINE_BIBLE_EN === 'object') {
        Object.keys(window.VAKYACAST_OFFLINE_BIBLE_EN).forEach((k) => {
          const id = parseInt(k, 10);
          if (id >= 1 && id <= 66) {
            memoryBibleBooksCache.en[id] = window.VAKYACAST_OFFLINE_BIBLE_EN[k];
            enCount++;
          }
        });
      }
      updateBibleDbStatusBadge();
      return { teCount, enCount };
    }

    // Persistent Preferences Engine (Dual-Layer: localStorage + IndexedDB)
    function extractPersistablePrefs() {
      const payload = {
        bookId: state.bookId,
        chapter: state.chapter,
        verseStart: state.verseStart,
        verseEnd: state.verseEnd,
        wholeChapter: Boolean(state.wholeChapter),
        lang: state.lang,
        showBilingual: Boolean(state.showBilingual),
        rangeClickMode: Boolean(state.rangeClickMode),
        instantLiveOnPick: Boolean(state.instantLiveOnPick),
        theme: state.theme,
        position: state.position,
        animStyle: state.animStyle,
        fontFamily: state.fontFamily,
        fontWeight: state.fontWeight,
        customFontFamilyName: state.customFontFamilyName,
        autoHideSeconds: state.autoHideSeconds,
        scalePercent: state.scalePercent,
        showBibleIcon: Boolean(state.showBibleIcon),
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
        appendClauseLetter: Boolean(state.appendClauseLetter),
        mediaTitle: state.mediaTitle,
        mediaSubtitle: state.mediaSubtitle,
        mediaType: state.mediaType,
        mediaSubMode: state.mediaSubMode,
        mediaZoom: state.mediaZoom,
        mediaSearchSource: state.mediaSearchSource,
        mediaLayout: state.mediaLayout,
        mediaFitMode: state.mediaFitMode,
        mediaFocalPos: state.mediaFocalPos,
        mediaSplitWidth: state.mediaSplitWidth,
        mediaShowCaption: Boolean(state.mediaShowCaption),
        mediaStagedPreview: Boolean(state.mediaStagedPreview),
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
        lyricsMode: state.lyricsMode,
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
        lyricsSongOverrides: (state.lyricsSongOverrides && typeof state.lyricsSongOverrides === 'object') ? state.lyricsSongOverrides : {},
        typoAutoFit: Boolean(state.typoAutoFit),
        typoSafeMargin: state.typoSafeMargin,
        typoLineHeight: state.typoLineHeight,
        typoTracking: state.typoTracking,
        lyricsLtStyle: state.lyricsLtStyle,
        lyricsLtMaxLines: state.lyricsLtMaxLines,
        lyricsDensityMode: state.lyricsDensityMode || 'auto',
        lyricsSectionBadgeMode: state.lyricsSectionBadgeMode || 'pill',
        lyricsShowRepeatBadges: state.lyricsShowRepeatBadges !== false,
        lyricsShowProgressStrip: state.lyricsShowProgressStrip !== false,
        lyricsShowBilingual: state.lyricsShowBilingual !== false,
        lyricsStageShowChords: state.lyricsStageShowChords !== false,
        bibleAutoPaginate: state.bibleAutoPaginate !== false,
        bibleVersesPerPage: state.bibleVersesPerPage || 2,
        dualMonitorMode: Boolean(state.dualMonitorMode),
        lyricsAgenda: Array.isArray(state.lyricsAgenda) ? state.lyricsAgenda : [],
        obsAutoSwitchScene: Boolean(state.obsAutoSwitchScene),
        obsCameraScene: state.obsCameraScene,
        obsPictureScene: state.obsPictureScene,
        obsBibleAutoSwitch: Boolean(state.obsBibleAutoSwitch),
        obsBibleScene: state.obsBibleScene,
        obsWsUrl: state.obsWsUrl,
        obsWsPassword: state.obsWsPassword,
        savedAt: Date.now()
      };
      // Zero-Bleed Isolation: NEVER persist a single song's temporary override (e.g. #139 Special Showcase) into global defaults!
      if (typeof getGlobalLyricsBaseline === 'function') {
        const base = getGlobalLyricsBaseline();
        if (base && state.lyricsSongId && state.lyricsSongOverrides && state.lyricsSongOverrides[state.lyricsSongId]) {
          Object.keys(base).forEach((k) => {
            if (base[k] !== undefined && Object.prototype.hasOwnProperty.call(payload, k)) {
              payload[k] = base[k];
            }
          });
        }
      }
      return payload;
    }

    function normalizeAnimStyle(val) {
      if (val === 'broadcast_mask' || val === 'sanctuary_dissolve' || val === 'editorial_wipe') return val;
      if (val === 'spring_island' || val === 'pop') return 'sanctuary_dissolve';
      if (val === 'wipe' || val === 'laser_draw') return 'editorial_wipe';
      return 'broadcast_mask';
    }

    function applyPrefsObjectToState(prefs) {
      if (!prefs || typeof prefs !== 'object') return;
      const keys = [
        'bookId', 'chapter', 'verseStart', 'verseEnd', 'wholeChapter', 'lang',
        'showBilingual', 'rangeClickMode', 'instantLiveOnPick', 'theme', 'position',
        'animStyle', 'fontFamily', 'fontWeight', 'customFontFamilyName', 'autoHideSeconds',
        'scalePercent', 'showBibleIcon', 'ltDisplayMode', 'presentationMode',
        'fsLayout', 'fsBackdrop', 'fsBackdropSource', 'fsShaderPreset', 'fsShaderEngine', 'fsShaderMotion', 'fsEnergy', 'fsFlutedGlass', 'fsFlutedPanes', 'fsDustAmount', 'fsBloomAmount', 'fsChromatic', 'fsGrainAmount', 'fsShaderSpeed', 'fsShaderScale', 'fsGpuTier', 'fsMotionPaused', 'fsBpmSync', 'fsBpm', 'lyricsKineticStyle',
        'fsTexture', 'seasonalMotif', 'seasonalCornerAccent', 'themeLinkShader', 'classicBackupPrefs', 'fsTextureOpacity', 'fsDimmer', 'fsBgBlur', 'fsBgBlend', 'fsRefPosition',
        'fsCustomBgUrl', 'fsCustomBgKind', 'fsCustomBgLum', 'fsScalePercent', 'obsBibleAutoSwitch', 'obsBibleScene',
        'bibleOverlayLayout', 'bibleSplitWidth', 'workbenchActionMode',
        'highlightColor', 'appendClauseLetter', 'mediaTitle', 'mediaSubtitle',
        'mediaType', 'mediaSubMode', 'mediaZoom', 'mediaSearchSource',
        'mediaLayout', 'mediaFitMode', 'mediaFocalPos', 'mediaSplitWidth',
        'mediaShowCaption', 'mediaStagedPreview',
        'titleSeries', 'titleText', 'titleSubtitle', 'titleScripture', 'titleSpeaker', 'titleRole',
        'titleFormat', 'titleMotion', 'titleHoldMode', 'titleHoldSeconds', 'titlePosition', 'titleScalePercent',
        'lyricsMode', 'lyricsShowHeader',
        'lyricsShowNextCue', 'lyricsStripChords', 'lyricsHideRepeatCues', 'lyricsAlign', 'lyricsScalePercent', 'lyricsFontFamily', 'lyricsHeroFontFamily', 'lyricsTextEffect', 'lyricsEditorialDual', 'lyricsSongOverrides', 'typoAutoFit', 'typoSafeMargin', 'typoLineHeight', 'typoTracking', 'lyricsLtStyle', 'lyricsLtMaxLines', 'lyricsDensityMode', 'lyricsSectionBadgeMode', 'lyricsShowRepeatBadges', 'lyricsShowProgressStrip', 'lyricsShowBilingual', 'lyricsStageShowChords', 'bibleAutoPaginate', 'bibleVersesPerPage', 'dualMonitorMode', 'lyricsAgenda',
        'obsAutoSwitchScene',
        'obsCameraScene', 'obsPictureScene', 'obsWsUrl', 'obsWsPassword'
      ];
      keys.forEach((k) => {
        if (prefs[k] !== undefined) state[k] = prefs[k];
      });
      // Self-healing Zero-Bleed Sanitizer: never hydrate #139-private video/kinetic keys into global church defaults
      if (typeof state.fsCustomBgUrl === 'string' && state.fsCustomBgUrl.includes('/backgrounds/vandanambu/vc_139_')) {
        state.fsCustomBgUrl = '';
        if (state.fsBackdropSource === 'media') state.fsBackdropSource = 'shader';
      }
      if (state.lyricsKineticStyle === 'vandanambu_kinetic') state.lyricsKineticStyle = 'sanctuary_breath';
      state.lyricsLayoutVariant = '';
      state.lyricsFgOverlayUrl = '';
      state.animStyle = normalizeAnimStyle(state.animStyle);
      if (state.obsBibleScene === 'Bible Overlay') {
        state.obsBibleScene = state.obsPictureScene || 'Book Overlay';
      }
    }

    // Unified Cross-Origin Bridge Resolver (prefers same-origin :8765 -> 127.0.0.1 -> localhost, zero IPv6 stall!)
    let _resolvedBridgeBase = '';
    function getBridgeCandidates() {
      if (window.location.port === '8765') return [window.location.origin];
      if (_resolvedBridgeBase) return [_resolvedBridgeBase, _resolvedBridgeBase.includes('127.0.0.1') ? 'http://localhost:8765' : 'http://127.0.0.1:8765'];
      return ['http://127.0.0.1:8765', 'http://localhost:8765'];
    }
    function getBridgeBaseUrl() {
      if (window.location.port === '8765') return window.location.origin;
      return _resolvedBridgeBase || 'http://127.0.0.1:8765';
    }
    async function fetchBridgeWithFallback(path, opts = {}) {
      const candidates = getBridgeCandidates();
      const timeoutMs = typeof opts.timeoutMs === 'number' ? opts.timeoutMs : 2500;
      const fetchOpts = Object.assign({}, opts);
      delete fetchOpts.timeoutMs;
      for (const base of candidates) {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => { try { controller.abort(); } catch (_) {} }, timeoutMs) : null;
        try {
          const reqOpts = controller ? Object.assign({}, fetchOpts, { signal: controller.signal }) : fetchOpts;
          const res = await fetch(base + path, reqOpts);
          if (timer) clearTimeout(timer);
          if (res && res.ok) {
            _resolvedBridgeBase = base;
            return { res, base };
          }
        } catch (err) {
          if (timer) clearTimeout(timer);
        }
      }
      return null;
    }

    let bootPrefsHydrationLocked = true;
    function scheduleSavePreferences() {
      const params = new URLSearchParams(window.location.search);
      if ((params.get('mode') || '').toLowerCase() === 'overlay') return;
      if (bootPrefsHydrationLocked) return;
      if (prefsSaveTimerId) clearTimeout(prefsSaveTimerId);
      prefsSaveTimerId = setTimeout(async () => {
        const prefs = extractPersistablePrefs();
        safeSetStorage(STORAGE_KEY_PREFS, prefs);
        // Mirror preferences across OBS Dock (file://) ↔ Chrome Bridge (127.0.0.1:8765)
        fetchBridgeWithFallback('/prefs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(prefs),
          mode: 'cors'
        }).catch(() => {});
        const db = await openBibleIndexedDB();
        if (db && db.objectStoreNames.contains('settings')) {
          try {
            const tx = db.transaction('settings', 'readwrite');
            tx.objectStore('settings').put({ key: 'user_prefs_v2', data: prefs });
          } catch (e) { console.warn('[VakyaCast] IDB prefs save failed:', e); }
        }
      }, 140);
    }

    async function loadSavedPreferencesAsync() {
      const fromLs = safeGetStorage(STORAGE_KEY_PREFS);
      const db = await openBibleIndexedDB();
      let fromIdb = null;
      if (db && db.objectStoreNames.contains('settings')) {
        fromIdb = await new Promise((resolve) => {
          try {
            const tx = db.transaction('settings', 'readonly');
            const req = tx.objectStore('settings').get('user_prefs_v2');
            req.onsuccess = () => resolve(req.result && req.result.data ? req.result.data : null);
            req.onerror = () => resolve(null);
          } catch (e) { resolve(null); }
        });
      }
      if (fromLs && fromIdb) {
        return (fromIdb.savedAt || 0) > (fromLs.savedAt || 0) ? fromIdb : fromLs;
      }
      return fromLs || fromIdb || null;
    }

    async function saveMediaDeckToIndexedDB() {
      const db = await openBibleIndexedDB();
      if (!db || !db.objectStoreNames.contains('media_deck')) return;
      try {
        const tx = db.transaction('media_deck', 'readwrite');
        tx.objectStore('media_deck').put({ key: 'sunday_deck_v1', items: state.mediaDeck || [] });
      } catch (e) {}
    }

    async function loadMediaDeckFromIndexedDB() {
      const db = await openBibleIndexedDB();
      if (!db || !db.objectStoreNames.contains('media_deck')) return [];
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('media_deck', 'readonly');
          const req = tx.objectStore('media_deck').get('sunday_deck_v1');
          req.onsuccess = () => resolve(req.result && Array.isArray(req.result.items) ? req.result.items : []);
          req.onerror = () => resolve([]);
        } catch (e) { resolve([]); }
      });
    }

    // Smart Client-Side Image Optimizer (<250KB WebP/JPEG for Zero-Lag Sync)
    function compressAndNormalizeImage(sourceBlobOrDataUrl, maxDim = 1440, quality = 0.88) {
      return new Promise((resolve) => {
        const handleDataUrl = (rawUrl) => {
          if (!rawUrl || rawUrl.startsWith('data:image/svg+xml')) return resolve(rawUrl);
          const img = new Image();
          img.onload = () => {
            try {
              let w = img.naturalWidth || img.width;
              let h = img.naturalHeight || img.height;
              if (!w || !h) return resolve(rawUrl);
              if (w > maxDim || h > maxDim) {
                const ratio = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * ratio);
                h = Math.round(h * ratio);
              }
              const canvas = document.createElement('canvas');
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, w, h);
              const compressed = canvas.toDataURL('image/jpeg', quality);
              resolve(compressed.length < rawUrl.length ? compressed : rawUrl);
            } catch (e) {
              resolve(rawUrl);
            }
          };
          img.onerror = () => resolve(rawUrl);
          img.src = rawUrl;
        };

        if (typeof sourceBlobOrDataUrl === 'string') {
          handleDataUrl(sourceBlobOrDataUrl);
        } else {
          const reader = new FileReader();
          reader.onload = () => handleDataUrl(String(reader.result || ''));
          reader.onerror = () => resolve('');
          reader.readAsDataURL(sourceBlobOrDataUrl);
        }
      });
    }

    // ============================================================================
    // 2D. NATIVE OBS WEBSOCKET 5.x CLIENT (CONTROL DECK ONLY — AUTO-SWITCH SCENES)
    // ============================================================================
    let obsWs = null;
    let obsWsConnected = false;
    let obsWsReconnectTimer = null;
    let obsCurrentProgramScene = '';
    let obsAvailableScenes = [];
    let obsWsReqCounter = 1;

    function updateObsWsUiPill(text, colorClass) {
      const pill = document.getElementById('obsWsStatusPill');
      if (!pill) return;
      pill.textContent = text;
      pill.className = `px-2 py-0.5 rounded-md text-[10px] vc-tabular font-semibold border ${colorClass}`;
    }

    async function computeObsWsAuth(password, salt, challenge) {
      const enc = new TextEncoder();
      const hash1Buf = await crypto.subtle.digest('SHA-256', enc.encode(password + salt));
      const hash1B64 = btoa(String.fromCharCode(...new Uint8Array(hash1Buf)));
      const hash2Buf = await crypto.subtle.digest('SHA-256', enc.encode(hash1B64 + challenge));
      return btoa(String.fromCharCode(...new Uint8Array(hash2Buf)));
    }

    function sendObsWsRequest(requestType, requestData = {}) {
      if (!obsWs || obsWs.readyState !== WebSocket.OPEN || !obsWsConnected) return false;
      const reqId = `vc_${obsWsReqCounter++}`;
      try {
        obsWs.send(JSON.stringify({
          op: 6,
          d: { requestType, requestId: reqId, requestData }
        }));
        return true;
      } catch (e) {
        return false;
      }
    }

    function obsSwitchToScene(sceneName) {
      if (!sceneName || !obsWsConnected) return false;
      // Avoid redundant scene switches that re-trigger OBS Fade transitions
      if (obsCurrentProgramScene && obsCurrentProgramScene === sceneName) return true;
      return sendObsWsRequest('SetCurrentProgramScene', { sceneName });
    }

    let obsWsRetryAttempts = 0;
    function initObsWebSocket(manualTrigger = false) {
      const params = new URLSearchParams(window.location.search);
      if ((params.get('mode') || '').toLowerCase() === 'overlay') return; // Overlay is strictly read-only
      if (manualTrigger) obsWsRetryAttempts = 0;

      if (obsWsReconnectTimer) {
        clearTimeout(obsWsReconnectTimer);
        obsWsReconnectTimer = null;
      }
      if (obsWs) {
        try { obsWs.close(); } catch (e) {}
        obsWs = null;
      }
      obsWsConnected = false;
      updateObsWsUiPill('OBS WS: Connecting…', 'bg-slate-900 text-slate-400 border-slate-700');

      try {
        obsWs = new WebSocket(state.obsWsUrl || 'ws://127.0.0.1:4455');
      } catch (e) {
        updateObsWsUiPill('OBS WS: Offline', 'bg-slate-900 text-slate-500 border-slate-800');
        return;
      }

      obsWs.onmessage = async (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          // op 0: Hello
          if (msg.op === 0 && msg.d) {
            const identifyData = { rpcVersion: 1 };
            if (msg.d.authentication && state.obsWsPassword) {
              identifyData.authentication = await computeObsWsAuth(
                state.obsWsPassword,
                msg.d.authentication.salt,
                msg.d.authentication.challenge
              );
            }
            obsWs.send(JSON.stringify({ op: 1, d: identifyData }));
          }
          // op 2: Identified
          else if (msg.op === 2) {
            obsWsConnected = true;
            obsWsRetryAttempts = 0;
            updateObsWsUiPill('● OBS Connected', 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40');
            sendObsWsRequest('GetSceneList');
          }
          // op 7: RequestResponse
          else if (msg.op === 7 && msg.d && msg.d.requestType === 'GetSceneList' && msg.d.responseData) {
            obsCurrentProgramScene = msg.d.responseData.currentProgramSceneName || '';
            obsAvailableScenes = (msg.d.responseData.scenes || []).map(s => s.sceneName);
            const dl = document.getElementById('obsSceneListDatalist');
            if (dl) {
              dl.innerHTML = obsAvailableScenes.map(n => `<option value="${escapeHtml(n)}"></option>`).join('');
            }
            if (obsCurrentProgramScene) {
              updateObsWsUiPill(`● OBS: ${obsCurrentProgramScene}`, 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40');
              if (window.VakyaCastV2?.obsTally) window.VakyaCastV2.obsTally.checkProgramSceneTally(obsCurrentProgramScene);
            }
          }
          // op 5: Event (CurrentProgramSceneChanged)
          else if (msg.op === 5 && msg.d && msg.d.eventType === 'CurrentProgramSceneChanged' && msg.d.eventData) {
            obsCurrentProgramScene = msg.d.eventData.sceneName || '';
            updateObsWsUiPill(`● OBS: ${obsCurrentProgramScene}`, 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40');
            if (window.VakyaCastV2?.obsTally) window.VakyaCastV2.obsTally.checkProgramSceneTally(obsCurrentProgramScene);
          }
          else if (window.VakyaCastV2?.obsTally && window.VakyaCastV2.obsTally.handleObsMessage(msg, state)) {
            // Handled real OBS scene item visibility tally update
          }
        } catch (err) {}
      };

      obsWs.onclose = (ev) => {
        obsWsConnected = false;
        if (ev && ev.code === 4009) {
          // OBS WebSocket 5.x Authentication Failed — alert operator instead of silently retrying forever!
          updateObsWsUiPill('OBS WS: Auth Required', 'bg-amber-500/20 text-amber-300 border-amber-500/50');
          console.warn('[VakyaCast] OBS WebSocket authentication failed (4009). Check password.');
          return;
        }
        updateObsWsUiPill('○ OBS WS: Standby', 'bg-slate-900 text-slate-500 border-slate-800');
        // Smart exponential backoff: stop spamming console when OBS isn't open (user can click ↻ anytime)
        obsWsRetryAttempts++;
        if (obsWsRetryAttempts <= 2) {
          const delayMs = obsWsRetryAttempts === 1 ? 15000 : 35000;
          obsWsReconnectTimer = setTimeout(() => initObsWebSocket(false), delayMs);
        }
      };

      obsWs.onerror = () => {
        obsWsConnected = false;
      };
    }

    async function saveBookToIndexedDB(langKey, bookId, chaptersMap) {
      memoryBibleBooksCache[langKey][bookId] = chaptersMap;
      const db = await openBibleIndexedDB();
      if (!db) return;
      try {
        const tx = db.transaction('books', 'readwrite');
        tx.objectStore('books').put({ key: `${langKey}_${bookId}`, lang: langKey, bookId, chapters: chaptersMap });
      } catch (e) {}
    }

    async function loadBookFromIndexedDB(langKey, bookId) {
      if (memoryBibleBooksCache[langKey][bookId]) {
        return memoryBibleBooksCache[langKey][bookId];
      }
      const db = await openBibleIndexedDB();
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('books', 'readonly');
          const req = tx.objectStore('books').get(`${langKey}_${bookId}`);
          req.onsuccess = () => {
            if (req.result && req.result.chapters) {
              memoryBibleBooksCache[langKey][bookId] = req.result.chapters;
              resolve(req.result.chapters);
            } else {
              resolve(null);
            }
          };
          req.onerror = () => resolve(null);
        } catch (e) {
          resolve(null);
        }
      });
    }

    function normalizeAruljohnJson(jsonObj) {
      if (!jsonObj || !Array.isArray(jsonObj.chapters)) return null;
      const map = {};
      for (const chObj of jsonObj.chapters) {
        const chNum = parseInt(chObj.chapter, 10);
        if (!chNum) continue;
        map[chNum] = {};
        if (Array.isArray(chObj.verses)) {
          for (const vObj of chObj.verses) {
            const vNum = parseInt(vObj.verse, 10);
            if (vNum && vObj.text) {
              map[chNum][vNum] = String(vObj.text).trim();
            }
          }
        }
      }
      return map;
    }

    async function ensureBookLoaded(bookId) {
      const book = getBookById(bookId);
      if (!book) return;
      if (memoryBibleBooksCache.te[bookId] && memoryBibleBooksCache.en[bookId]) return;
      const fetchKey = `book_${bookId}`;
      if (pendingBookFetches[fetchKey]) return pendingBookFetches[fetchKey];

      pendingBookFetches[fetchKey] = (async () => {
        const cachedTe = await loadBookFromIndexedDB('te', bookId);
        const cachedEn = await loadBookFromIndexedDB('en', bookId);

        const teFileName = book.id === 22 ? 'Song of Songs' : book.en;
        const enFileName = (book.id === 22 ? 'SongofSolomon' : book.en.replace(/\s+/g, ''));

        if (!cachedTe) {
          try {
            const teBridge = getBridgeBaseUrl() + '/bibles/telugu_ov/' + encodeURIComponent(teFileName) + '.json';
            const teRemote = 'https://raw.githubusercontent.com/aruljohn/Bible-telugu/main/' + encodeURIComponent(teFileName) + '.json';
            let resTe = await fetch(teBridge).catch(() => null);
            if (!resTe || !resTe.ok) resTe = await fetch(teRemote).catch(() => null);
            if (resTe && resTe.ok) {
              const dataTe = await resTe.json();
              const parsedTe = normalizeAruljohnJson(dataTe);
              if (parsedTe) await saveBookToIndexedDB('te', bookId, parsedTe);
            }
          } catch (err) { console.warn('[VakyaCast] Telugu book load error:', bookId, err); }
        }

        if (!cachedEn) {
          try {
            const enBridge = getBridgeBaseUrl() + '/bibles/english_kjv/' + encodeURIComponent(enFileName) + '.json';
            const enRemote = 'https://raw.githubusercontent.com/aruljohn/Bible-kjv/master/' + encodeURIComponent(enFileName) + '.json';
            let resEn = await fetch(enBridge).catch(() => null);
            if (!resEn || !resEn.ok) resEn = await fetch(enRemote).catch(() => null);
            if (resEn && resEn.ok) {
              const dataEn = await resEn.json();
              const parsedEn = normalizeAruljohnJson(dataEn);
              if (parsedEn) await saveBookToIndexedDB('en', bookId, parsedEn);
            }
          } catch (err) { console.warn('[VakyaCast] English book load error:', bookId, err); }
        }
        updateBibleDbStatusBadge();
      })();

      await pendingBookFetches[fetchKey];
      delete pendingBookFetches[fetchKey];
    }

    function updateBibleDbStatusBadge() {
      const teLoadedCount = Object.keys(memoryBibleBooksCache.te).length;
      const enLoadedCount = Object.keys(memoryBibleBooksCache.en).length;
      const headerBadge = document.getElementById('headerBibleDbStatus');
      const modalBadge = document.getElementById('bibleCacheStatsBadge');
      if (headerBadge) {
        if (teLoadedCount >= 66 && enLoadedCount >= 66) {
          headerBadge.textContent = '(66/66 Offline)';
        } else {
          headerBadge.textContent = teLoadedCount > 0 ? `(${teLoadedCount}/66 Cached)` : `(OV+KJV)`;
        }
      }
      if (modalBadge) {
        modalBadge.textContent = `Telugu OV: ${teLoadedCount}/66 Books • English KJV: ${enLoadedCount}/66 Books (Local Offline Ready)`;
      }
    }

    function normalizeTeluguVerseTypography(text, langKey) {
      if (langKey !== 'te' || !text) return text;
      return String(text).replace(/ఫలిం పరు/g, 'ఫలింపరు');
    }

    function getRawSingleVerseText(bookId, chapter, verse, langKey) {
      const chMap = memoryBibleBooksCache[langKey] && memoryBibleBooksCache[langKey][bookId];
      if (chMap && chMap[chapter] && chMap[chapter][verse]) {
        return normalizeTeluguVerseTypography(chMap[chapter][verse], langKey);
      }
      const key = `${bookId}:${chapter}:${verse}`;
      if (BUILTIN_BIBLE_CORPUS[key] && BUILTIN_BIBLE_CORPUS[key][langKey]) {
        return normalizeTeluguVerseTypography(BUILTIN_BIBLE_CORPUS[key][langKey], langKey);
      }
      const book = getBookById(bookId);
      if (langKey === 'te') {
        return `${book.te_full || book.te} ${chapter}:${verse} — పరిశుద్ధ గ్రంథము (O.V. Bible BSI) వాక్యభాగము`;
      }
      return `${book.en} ${chapter}:${verse} — King James Version (KJV) Scripture`;
    }

    function getCombinedVerseText(bookId, chapter, verseStart, verseEnd, wholeChapter, langKey) {
      // 0-Bundle Receiver Fast Path (?mode=overlay / ?mode=stage): use pre-resolved verse text from /sync!
      const reqKey = `${bookId}:${chapter}:${verseStart || 0}:${verseEnd || 0}:${wholeChapter ? 1 : 0}`;
      if (state.liveVerseTextKey === reqKey) {
        const isEn = langKey === 'en';
        const syncedTxt = isEn ? state.liveVerseTextEn : state.liveVerseTextTe;
        if (syncedTxt && syncedTxt.length > 0 && !memoryBibleBooksCache[isEn ? 'en' : 'te'][bookId]) {
          return syncedTxt;
        }
      }
      if (wholeChapter || !verseStart) {
        // For whole chapter mode, show Verse 1 as chapter opening preview
        return getRawSingleVerseText(bookId, chapter, 1, langKey);
      }
      if (!verseEnd || verseEnd <= verseStart) {
        return getRawSingleVerseText(bookId, chapter, verseStart, langKey);
      }
      const parts = [];
      const maxSpan = Math.min(verseEnd, verseStart + 5); // Keep lower-third readable for multi-verse ranges
      for (let v = verseStart; v <= maxSpan; v++) {
        parts.push(`(${v}) ` + getRawSingleVerseText(bookId, chapter, v, langKey));
      }
      if (verseEnd > maxSpan) {
        parts.push('…');
      }
      return parts.join(' ');
    }

    // Split a verse into natural clauses (Part a, Part b, Part c, Part d) at punctuation boundaries
    function splitVerseIntoClauses(rawText) {
      const words = String(rawText || '').trim().split(/\s+/).filter(Boolean);
      if (!words.length) return [];
      const clauses = [];
      let currentStart = 0;
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        const isLast = i === words.length - 1;
        const hasPunct = /[,;:—–.!?;]$/.test(w);
        if ((hasPunct && (i - currentStart >= 2)) || isLast) {
          clauses.push({
            index: clauses.length,
            letter: String.fromCharCode(97 + clauses.length), // 'a', 'b', 'c', 'd'
            startWordIdx: currentStart,
            endWordIdx: i,
            text: words.slice(currentStart, i + 1).join(' ')
          });
          currentStart = i + 1;
        }
      }
      if (currentStart < words.length) {
        clauses.push({
          index: clauses.length,
          letter: String.fromCharCode(97 + clauses.length),
          startWordIdx: currentStart,
          endWordIdx: words.length - 1,
          text: words.slice(currentStart).join(' ')
        });
      }
      return clauses;
    }

    // Format verse HTML for the Lower-Third according to Highlight Mode vs Part-Verse-Only Mode
    function buildProcessedVerseOverlayHtml(bookId, chapter, verseStart, verseEnd, wholeChapter, langKey, renderState) {
      const fullText = getCombinedVerseText(bookId, chapter, verseStart, verseEnd, wholeChapter, langKey);
      const words = fullText.split(/\s+/).filter(Boolean);
      const selectedIndices = langKey === 'te'
        ? (Array.isArray(renderState.selectedTeWordIndices) ? renderState.selectedTeWordIndices : [])
        : (Array.isArray(renderState.selectedEnWordIndices) ? renderState.selectedEnWordIndices : []);

      // Check if a clause index is active and no manual words override it
      let activeIndices = selectedIndices.slice();
      if (!activeIndices.length && typeof renderState.activeClauseIndex === 'number' && renderState.activeClauseIndex >= 0) {
        const clauses = splitVerseIntoClauses(fullText);
        const targetClause = clauses[renderState.activeClauseIndex] || clauses[clauses.length - 1];
        if (targetClause) {
          for (let idx = targetClause.startWordIdx; idx <= targetClause.endWordIdx; idx++) {
            activeIndices.push(idx);
          }
        }
      }

      if (!activeIndices.length) {
        return { html: escapeHtml(fullText), charLength: fullText.length, isPartial: false };
      }

      const selectedSet = new Set(activeIndices);
      const actionMode = renderState.workbenchActionMode || 'highlight';
      const hlClass = `lt-word-highlight lt-hl-${renderState.highlightColor || 'gold'}`;

      if (actionMode === 'part_only') {
        // REQUIREMENT 3: Present Part-Verse Only (Slices only the selected words/clause!)
        const minIdx = Math.min(...activeIndices);
        const maxIdx = Math.max(...activeIndices);
        const prefixEllipsis = minIdx > 0 ? '<span class="opacity-60 mr-1">…</span>' : '';
        const pickedWords = words.filter((_, i) => selectedSet.has(i));
        let rawPart = pickedWords.join(' ');
        const hasMoreAfter = maxIdx < words.length - 1;
        if (hasMoreAfter) {
          rawPart = rawPart.replace(/[\.,;:—–]+$/, '');
        }
        const suffixEllipsis = hasMoreAfter ? '<span class="opacity-60 ml-0.5">…</span>' : '';
        return {
          html: `${prefixEllipsis}${escapeHtml(rawPart)}${suffixEllipsis}`,
          charLength: rawPart.length,
          isPartial: true
        };
      }

      // REQUIREMENT 2: Part-of-Verse Highlighting inside the Full Verse
      const outTokens = [];
      let inHighlightRun = false;
      let currentRun = [];

      for (let i = 0; i < words.length; i++) {
        const isSel = selectedSet.has(i);
        if (isSel) {
          currentRun.push(escapeHtml(words[i]));
          inHighlightRun = true;
        } else {
          if (inHighlightRun && currentRun.length) {
            outTokens.push(`<mark class="${hlClass}">${currentRun.join(' ')}</mark>`);
            currentRun = [];
            inHighlightRun = false;
          }
          outTokens.push(escapeHtml(words[i]));
        }
      }
      if (currentRun.length) {
        outTokens.push(`<mark class="${hlClass}">${currentRun.join(' ')}</mark>`);
      }

      return {
        html: outTokens.join(' '),
        charLength: fullText.length,
        isPartial: false
      };
    }
