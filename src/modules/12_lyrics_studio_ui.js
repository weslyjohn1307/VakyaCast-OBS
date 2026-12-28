      // ==================== WORSHIP LYRICS STUDIO CONTROLLER (1,001 SONGS + CUSTOM SONGBOOKS + 2-PANE STUDIO + LOOK) ====================
      let lyricsCatalog = Array.isArray(window.VAKYACAST_OFFLINE_SONGS) ? window.VAKYACAST_OFFLINE_SONGS.slice() : [];
      let lyricsVerifiedOverrides = {}; // songId -> curated song object stored in IndexedDB
      let customSongBooks = [];         // [{ id: 'book_...', name: 'Carols 2025', lang: 'en' }]
      let modalEditingSongId = '';      // Isolated from live state.lyricsSongId so +SongBook / +New Song NEVER overwrites existing songs!

      let _globalLyricsBaseline = null;

      function getGlobalLyricsBaseline() {
        return _globalLyricsBaseline;
      }

      function captureGlobalLyricsBaseline() {
        const api = window.VakyaCastV2?.lyricsOverrides;
        if (!api) return;
        const snap = {};
        api.SONG_OVERRIDE_KEYS.forEach((k) => { snap[k] = state[k]; });
        snap.lyricsLayoutVariant = '';
        snap.lyricsFgOverlayUrl = '';
        _globalLyricsBaseline = snap;
      }

      let _songOverrideActive = false;

      function restoreGlobalLyricsBaselineIfOverridden() {
        const api = window.VakyaCastV2?.lyricsOverrides;
        if (!api || !_globalLyricsBaseline) return false;
        const wasOverridden = _songOverrideActive || Boolean(state.lyricsFgOverlayUrl) || Boolean(state.lyricsLayoutVariant) || (state.lyricsKineticStyle === 'vandanambu_kinetic');
        if (!wasOverridden) return false;
        api.SONG_OVERRIDE_KEYS.forEach((k) => {
          if (_globalLyricsBaseline[k] !== undefined) state[k] = _globalLyricsBaseline[k];
        });
        state.lyricsLayoutVariant = '';
        state.lyricsFgOverlayUrl = '';
        _songOverrideActive = false;
        return true;
      }

      function applyPerSongAndSlideOverrides(songId, slideOverride) {
        const api = window.VakyaCastV2?.lyricsOverrides;
        if (!api) return;
        const map = (state.lyricsSongOverrides && typeof state.lyricsSongOverrides === 'object') ? state.lyricsSongOverrides : {};
        const songOv = map[songId] || null;
        if (!_globalLyricsBaseline) captureGlobalLyricsBaseline();
        if (songOv || slideOverride) {
          const eff = api.resolveEffectiveLyricsState(_globalLyricsBaseline || state, songOv, slideOverride || null);
          api.SONG_OVERRIDE_KEYS.forEach((k) => {
            if (eff[k] !== undefined) state[k] = eff[k];
          });
          _songOverrideActive = true;
        } else if (_globalLyricsBaseline) {
          api.SONG_OVERRIDE_KEYS.forEach((k) => {
            if (_globalLyricsBaseline[k] !== undefined) state[k] = _globalLyricsBaseline[k];
          });
          state.lyricsLayoutVariant = '';
          state.lyricsFgOverlayUrl = '';
          _songOverrideActive = false;
        }
      }

      function getSongPlaybackSlides(song) {
        if (!song || !Array.isArray(song.slides)) return [];
        const songOv = (state.lyricsSongOverrides && state.lyricsSongOverrides[song.id]) || null;
        const baseSlides = (songOv && Array.isArray(songOv.customSlides) && songOv.customSlides.length)
          ? songOv.customSlides
          : song.slides;
        const seq = (!songOv?.customSlides && Array.isArray(song.sequence)) ? song.sequence.filter(Boolean) : [];
        if (!seq.length) return baseSlides;
        const expanded = [];
        seq.forEach(tok => {
          const target = String(tok).trim().toUpperCase();
          const matching = baseSlides.filter(s => String(s.label || '').toUpperCase() === target);
          if (matching.length) expanded.push(...matching);
        });
        return expanded.length ? expanded : baseSlides;
      }

      const BUILTIN_SONGBOOKS = [
        { id: 'teluguSongs', name: 'Telugu', lang: 'te' },
        { id: 'englishHymns', name: 'Eng Hymns', lang: 'en' },
        { id: 'englishChoruses', name: 'Choruses', lang: 'en' }
      ];

      function getAllSongBooks() {
        return BUILTIN_SONGBOOKS.concat(Array.isArray(customSongBooks) ? customSongBooks : []);
      }

      function renderLyricsBookFilters() {
        const bar = document.getElementById('lyricsBookFilterBar');
        const sel = document.getElementById('lyricsEditBookSelect');
        const allSongs = getMergedLyricsSongs();
        const books = getAllSongBooks();
        const bf = state.lyricsBookFilter || 'all';

        if (bar) {
          const pills = [
            { id: 'all', label: `All (${allSongs.length})` },
            ...books.map(b => ({
              id: b.id,
              label: `${b.name} (${allSongs.filter(s => s.book === b.id).length})`
            })),
            { id: 'verified', label: `✓ Verified (${allSongs.filter(s => s.verified).length})` }
          ];
          bar.innerHTML = pills.map(p => {
            const active = p.id === bf;
            return `<button type="button" data-book-filter="${escapeHtml(p.id)}" class="lyrics-book-btn px-2 py-0.5 rounded text-[10px] transition ${
              active ? 'font-semibold bg-white text-zinc-950' : (p.id === 'verified' ? 'font-medium text-emerald-400 hover:text-emerald-300' : 'font-medium text-zinc-400 hover:text-white')
            }">${escapeHtml(p.label)}</button>`;
          }).join('');
          bar.querySelectorAll('.lyrics-book-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              state.lyricsBookFilter = btn.getAttribute('data-book-filter') || 'all';
              renderLyricsBookFilters();
              renderLyricsSongList();
            });
          });
        }
        if (sel) {
          const curVal = sel.value;
          sel.innerHTML = books.map(b => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)} (${b.lang === 'te' ? 'Telugu' : 'English'})</option>`).join('');
          if (curVal && books.some(b => b.id === curVal)) sel.value = curVal;
        }
      }

      function getMergedLyricsSongs() {
        const map = new Map();
        lyricsCatalog.forEach(s => map.set(s.id, s));
        Object.values(lyricsVerifiedOverrides).forEach(s => { if (s && s.id) map.set(s.id, s); });
        return Array.from(map.values());
      }

      function getLyricsSongById(id) {
        if (!id) return null;
        if (lyricsVerifiedOverrides[id]) return lyricsVerifiedOverrides[id];
        return lyricsCatalog.find(s => s.id === id) || null;
      }
      if (window.VakyaCastV2) {
        window.VakyaCastV2.getLyricsSongById = getLyricsSongById;
      }

      function getSectionBadgeClass(label) {
        const l = String(label || 'V1').toUpperCase();
        if (l.startsWith('C')) return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
        if (l.startsWith('P')) return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
        if (l.startsWith('B')) return 'bg-violet-500/20 text-violet-300 border-violet-500/40';
        if (l.startsWith('T') || l.startsWith('R')) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
        return 'bg-white/[0.08] text-zinc-200 border-white/15';
      }

      function syncLyricsUiPills() {
        const pill = document.getElementById('lyricsLiveStatusPill');
        if (pill) {
          if (state.lyricsIsLive) {
            pill.textContent = state.lyricsClearText ? '● INTERLUDE' : '● ON AIR';
            pill.className = state.lyricsClearText
              ? 'px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/50 animate-pulse';
          } else {
            pill.textContent = '○ OFF AIR';
            pill.className = 'px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.05] text-zinc-400 border border-white/[0.08]';
          }
        }
        const showAirBtn = document.getElementById('btnLyricsShowAir');
        if (showAirBtn) {
          if (state.lyricsIsLive) {
            showAirBtn.textContent = '● On Air';
            showAirBtn.className = 'px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition';
          } else {
            showAirBtn.textContent = '▶ Show Lyrics';
            showAirBtn.className = 'px-3 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition';
          }
        }
        const m = state.lyricsMode || 'full_screen';
        document.querySelectorAll('.lyrics-mode-btn').forEach(btn => {
          const active = btn.getAttribute('data-lyrics-mode') === m;
          btn.className = active
            ? 'lyrics-mode-btn px-2 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
            : 'lyrics-mode-btn px-2 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
        });
        const dm = state.lyricsDensityMode || 'auto';
        document.querySelectorAll('.lyrics-density-btn').forEach(btn => {
          const active = btn.getAttribute('data-lyrics-density') === dm;
          btn.className = active
            ? 'lyrics-density-btn px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
            : 'lyrics-density-btn px-1.5 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
        });
        const bf = state.lyricsBookFilter || 'all';
        document.querySelectorAll('.lyrics-book-btn').forEach(btn => {
          const active = btn.getAttribute('data-book-filter') === bf;
          btn.className = active
            ? 'lyrics-book-btn px-2 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
            : 'lyrics-book-btn px-2 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
        });
        const clrBtn = document.getElementById('btnLyricsClearText');
        if (clrBtn) {
          clrBtn.className = state.lyricsClearText
            ? 'px-2.5 py-1.5 rounded-lg bg-amber-500/25 text-amber-200 border border-amber-400/50 text-[11px] font-semibold transition'
            : 'px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.10] text-zinc-300 border border-white/[0.09] text-[11px] font-medium transition';
        }
        const selF = document.getElementById('selectLyricsFont'); if (selF) selF.value = state.lyricsFontFamily || 'ramabhadra';
        const selEff = document.getElementById('selectLyricsTextEffect'); if (selEff) selEff.value = state.lyricsTextEffect || 'distance_crisp';
        const chkDual = document.getElementById('chkLyricsEditorialDual'); if (chkDual) chkDual.checked = Boolean(state.lyricsEditorialDual);
        const selKin = document.getElementById('selectLyricsKineticStyle'); if (selKin) selKin.value = state.lyricsKineticStyle || 'sanctuary_breath';
        const hasSongOv = Boolean(state.lyricsSongId && state.lyricsSongOverrides && state.lyricsSongOverrides[state.lyricsSongId]);
        const ovBadge = document.getElementById('lyricsSongLookBadge');
        if (ovBadge) {
          ovBadge.textContent = hasSongOv ? '★ Song Look Saved' : 'Global Look';
          ovBadge.className = hasSongOv ? 'text-[9px] text-amber-300 font-semibold px-1' : 'text-[9px] text-zinc-400 px-1';
        }
        const resetOvBtn = document.getElementById('btnResetSongLook');
        if (resetOvBtn) resetOvBtn.classList.toggle('hidden', !hasSongOv);
        const chkH = document.getElementById('chkLyricsShowHeader'); if (chkH) chkH.checked = Boolean(state.lyricsShowHeader);
        const chkN = document.getElementById('chkLyricsShowNextCue'); if (chkN) chkN.checked = Boolean(state.lyricsShowNextCue);
        const chkC = document.getElementById('chkLyricsStripChords'); if (chkC) chkC.checked = Boolean(state.lyricsStripChords);
        const chkR = document.getElementById('chkLyricsHideRepeatCues'); if (chkR) chkR.checked = Boolean(state.lyricsHideRepeatCues);
        const rngS = document.getElementById('rangeLyricsScale'); if (rngS) rngS.value = state.lyricsScalePercent || 100;
        const lblS = document.getElementById('lyricsScaleLabel'); if (lblS) lblS.textContent = `${state.lyricsScalePercent || 100}%`;
        const chkAfL = document.getElementById('chkTypoAutoFitLyrics'); if (chkAfL) chkAfL.checked = state.typoAutoFit !== false;
        const selMgL = document.getElementById('selectTypoMarginLyrics'); if (selMgL) selMgL.value = String(state.typoSafeMargin || 5);
        const rngLhL = document.getElementById('rangeTypoLhLyrics'); if (rngLhL) rngLhL.value = Math.round((parseFloat(state.typoLineHeight) || 1.44) * 100);
        const lblLhL = document.getElementById('typoLhLyricsLabel'); if (lblLhL) lblLhL.textContent = (parseFloat(state.typoLineHeight) || 1.44).toFixed(2);
        const rngTrL = document.getElementById('rangeTypoTrackLyrics'); if (rngTrL) rngTrL.value = Math.round((parseFloat(state.typoTracking) ?? -0.01) * 100);

        // Contextual Look & Backdrop Controls inside Lyrics (Full-Screen vs Lower-Third vs Scene Overlay)
        const isLyrFs = m === 'full_screen';
        const isLyrLt = m === 'lower_third';
        const isLyrSc = m === 'scene_overlay';
        document.getElementById('lyricsLookFullScreenGroup')?.classList.toggle('hidden', !isLyrFs && !isLyrSc);
        document.getElementById('lyricsLookLowerThirdGroup')?.classList.toggle('hidden', !isLyrLt);
        document.getElementById('lyricsLookSceneOverlayGroup')?.classList.toggle('hidden', !isLyrSc);
        const selScLay = document.getElementById('selectLyricsSceneLayout'); if (selScLay) selScLay.value = state.bibleOverlayLayout || 'split_right';
        const rngScW = document.getElementById('rangeLyricsSplitWidth'); if (rngScW) rngScW.value = state.bibleSplitWidth || 44;
        const lblScW = document.getElementById('lyricsSplitWidthLabel'); if (lblScW) lblScW.textContent = `${state.bibleSplitWidth || 44}%`;

        const fsSrc = state.fsBackdropSource || 'shader';
        document.getElementById('lyricsBgSubShader')?.classList.toggle('hidden', fsSrc !== 'shader');
        document.getElementById('lyricsBgSubMedia')?.classList.toggle('hidden', fsSrc !== 'media');
        document.querySelectorAll('.lyr-bgsrc-btn').forEach(btn => {
          const active = btn.getAttribute('data-lyr-bgsrc') === fsSrc;
          btn.className = active
            ? 'lyr-bgsrc-btn px-2 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
            : 'lyr-bgsrc-btn px-2 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
        });
        const lyrPalKey = window.VakyaCastShaderEngine ? window.VakyaCastShaderEngine.resolvePaletteKey(state.fsShaderPreset) : (state.fsShaderPreset || 'holy_cobalt');
        document.querySelectorAll('.lyr-shader-btn').forEach(btn => {
          const active = btn.getAttribute('data-lyr-shader') === lyrPalKey;
          btn.classList.toggle('border-white', active);
          btn.classList.toggle('ring-1', active);
          btn.classList.toggle('ring-white/60', active);
          btn.classList.toggle('border-white/10', !active);
        });
        const lyrEngKey = window.VakyaCastShaderEngine ? window.VakyaCastShaderEngine.resolveEngineKey(state.fsShaderEngine, state.fsShaderMotion) : (state.fsShaderEngine || 'fluted_glass');
        document.querySelectorAll('.lyr-engine-btn').forEach(btn => {
          const active = btn.getAttribute('data-lyr-engine') === lyrEngKey;
          btn.className = active
            ? 'lyr-engine-btn py-1 rounded text-[10px] font-semibold bg-white text-zinc-950 truncate transition'
            : 'lyr-engine-btn py-1 rounded text-[10px] font-medium bg-white/[0.05] text-zinc-300 hover:text-white truncate transition';
        });
        const lyrNrgKey = state.fsEnergy || 'lift';
        document.querySelectorAll('.lyr-energy-btn').forEach(btn => {
          const active = btn.getAttribute('data-lyr-energy') === lyrNrgKey;
          btn.className = active
            ? 'lyr-energy-btn py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
            : 'lyr-energy-btn py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
        });

        const selTex = document.getElementById('selectLyricsTexture'); if (selTex) selTex.value = state.fsTexture || 'fine_grain';
        const rngDim = document.getElementById('rangeLyricsDimmer'); if (rngDim) rngDim.value = state.fsDimmer ?? 24;
        const rngSpd = document.getElementById('rangeLyricsSpeed'); if (rngSpd) rngSpd.value = state.fsShaderSpeed ?? 32;
        const selLtSt = document.getElementById('selectLyricsLtStyle'); if (selLtSt) selLtSt.value = state.lyricsLtStyle || 'cinema_band';
        const selLtMl = document.getElementById('selectLyricsLtMaxLines'); if (selLtMl) selLtMl.value = String(state.lyricsLtMaxLines || 2);
        const selAnim = document.getElementById('selectLyricsAnimStyle'); if (selAnim) selAnim.value = state.animStyle || 'broadcast_mask';

        // Update Contrast Badge & Summary Badge inside Lyrics Look Drawer
        const lyrContrast = document.getElementById('lyricsContrastBadge');
        if (lyrContrast && typeof computeEffectiveContrastRatio === 'function') {
          const r = computeEffectiveContrastRatio(state);
          lyrContrast.textContent = r >= 7.0 ? `AAA ${r.toFixed(1)}:1 ✓` : `AA ${r.toFixed(1)}:1`;
          lyrContrast.className = r >= 7.0
            ? 'text-[10px] tabular-nums font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
            : 'text-[10px] tabular-nums font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/35';
        }
        const sumBadge = document.getElementById('lyricsLookSummaryBadge');
        if (sumBadge) {
          if (isLyrLt) {
            const ltLbl = { cinema_band: 'Cinema Band', frosted_bar: 'Frosted Bar', solid_strip: 'Solid Strip' }[state.lyricsLtStyle || 'cinema_band'] || 'Cinema Band';
            sumBadge.textContent = `${ltLbl} / Max ${state.lyricsLtMaxLines || 2}L`;
          } else {
            const pName = resolveShaderPresetObj(state.fsShaderPreset).name;
            const eKey = window.VakyaCastShaderEngine ? window.VakyaCastShaderEngine.resolveEngineKey(state.fsShaderEngine, state.fsShaderMotion) : 'fluted_glass';
            const eName = (window.VakyaCastShaderEngine && window.VakyaCastShaderEngine.ENGINES[eKey]?.label) || 'Fluted Glass';
            const nName = { calm: 'Calm', lift: 'Lift', peak: 'Peak' }[state.fsEnergy || 'lift'] || 'Lift';
            const modeTag = isLyrSc ? 'Split / ' : '';
            sumBadge.textContent = fsSrc === 'media' ? `${modeTag}Custom Image/Video` : (fsSrc === 'solid' ? `${modeTag}Solid Backdrop` : `${modeTag}${pName} / ${eName} (${nName})`);
          }
        }

        // Update Sub-Step indicator badge across ALL modes (Lower-Third maxLines OR Full-Screen/Split 2L/4L density!)
        const subBadge = document.getElementById('lyricsLtSubStepBadge');
        if (subBadge) {
          const cleanTxt = state.lyricsStripChords ? stripChordProTags(state.lyricsText || '') : (state.lyricsText || '');
          const chunks = getActiveLyricsChunksForText(cleanTxt);
          if (chunks.length > 1) {
            const prefix = isLyrLt ? 'LT' : (state.lyricsDensityMode || 'auto').toUpperCase();
            subBadge.textContent = `${prefix} ${(state.lyricsSubStepIdx || 0) + 1}/${chunks.length}`;
            subBadge.classList.remove('hidden');
          } else {
            subBadge.classList.add('hidden');
          }
        }
      }

      function getActiveLyricsChunksForText(rawText) {
        const clean = state.lyricsStripChords ? stripChordProTags(rawText || '') : (rawText || '');
        if ((state.lyricsMode || 'full_screen') === 'lower_third') {
          return getLowerThirdSubChunks(clean, state.lyricsLtMaxLines || 2);
        }
        const dm = state.lyricsDensityMode || 'auto';
        if (dm !== 'auto' && window.VakyaCastV2?.lyricsCues?.chunkByDensity) {
          return window.VakyaCastV2.lyricsCues.chunkByDensity(clean, dm);
        }
        const lines = clean.split('\n').map(l => l.trim()).filter(Boolean);
        return lines.length ? [lines] : [[]];
      }

      function applyActiveLyricsSlide(song, slideIdx, autoAir = false, subStepIdx = 0) {
        if (!song) return;
        const switchingSong = song.id !== state.lyricsSongId;
        const playSlides = getSongPlaybackSlides(song);
        if (!playSlides.length) return;
        const idx = Math.max(0, Math.min(playSlides.length - 1, slideIdx));
        const curSlide = playSlides[idx];
        const nextSlide = playSlides[idx + 1];
        if (switchingSong || curSlide.override) {
          applyPerSongAndSlideOverrides(song.id, curSlide.override || null);
        }
        state.lyricsSongId = song.id;
        state.lyricsSlideIdx = idx;
        state.lyricsSubStepIdx = Math.max(0, subStepIdx || 0);
        state.lyricsTitle = song.title || '';
        state.lyricsSongNum = song.num || '';
        state.lyricsLang = song.lang || (song.book === 'teluguSongs' ? 'te' : 'en');
        state.lyricsSection = curSlide.label || 'V1';
        state.lyricsText = curSlide.text || '';
        state.lyricsNextLine = nextSlide ? ((nextSlide.text || '').split('\n')[0] || '') : '';
        if (autoAir) {
          showLyricsOnAir();
        } else {
          renderLyricsSlideGrid();
          syncLyricsUiPills();
          renderStagePreview();
          if (state.lyricsIsLive) broadcastStateToOverlays();
        }
      }

      function showLyricsOnAir() {
        if (window.__vcStudioBootReady !== true) return;
        // Declarative RulesEngine Mutual Exclusion (allows Lyrics LT + Media Split Picture simultaneously!)
        const lMode = state.lyricsMode || 'full_screen';
        const targetSurface = lMode === 'lower_third' ? 'lyrics_lt' : 'lyrics_fs';
        if (window.VakyaCastV2?.store) {
          window.VakyaCastV2.store.dispatch('ON_AIR_TRANSITION', { surface: targetSurface }, state);
          if (!state.mediaIsLive) stopMessageTitleHard();
        } else {
          stopMessageTitleHard();
          state.isLive = false;
          state.mediaIsLive = false;
          state.lyricsIsLive = true;
        }
        clearAutoHideTimers();
        state.lyricsClearText = false;
        if (!state.lyricsSongId && lyricsCatalog.length) {
          const firstTe = lyricsCatalog.find(s => s.book === 'teluguSongs') || lyricsCatalog[0];
          applyActiveLyricsSlide(firstTe, 0, false);
        }
        // Broadcast & OBS Scene Switch FIRST (0ms head start before full Studio DOM rebuild!)
        broadcastStateToOverlays();
        if (state.lyricsMode === 'scene_overlay' && state.obsBibleAutoSwitch && typeof obsWsConnected !== 'undefined' && obsWsConnected) {
          const ovScene = (state.obsBibleScene || state.obsPictureScene || 'Book Overlay').trim();
          if (ovScene && typeof obsSwitchToScene === 'function') obsSwitchToScene(ovScene);
        }
        syncLyricsUiPills();
        renderAll._skipBroadcastOnce = true;
        renderAll();
        showToast(`Lyrics ON AIR: ${state.lyricsTitle || 'Worship Slide'}`);
      }

      function hideLyricsOffAir(shouldReturnCamera = true) {
        const wasLive = state.lyricsIsLive;
        const wasSceneOv = wasLive && state.lyricsMode === 'scene_overlay';
        const switchBackLyr = () => {
          if (shouldReturnCamera && wasSceneOv && state.obsBibleAutoSwitch && typeof obsWsConnected !== 'undefined' && obsWsConnected) {
            const camScene = (state.obsCameraScene || 'Center Stage').trim();
            if (camScene && typeof obsSwitchToScene === 'function') obsSwitchToScene(camScene);
          }
        };
        let alreadySent = false;
        const commitHide = () => {
          if (!alreadySent) {
            state.lyricsIsLive = false;
            state.lyricsClearText = false;
            alreadySent = true;
            broadcastStateToOverlays();
            switchBackLyr();
          }
          syncLyricsUiPills();
          renderAll._skipBroadcastOnce = true;
          renderAll();
          if (wasLive && !state.lyricsIsLive) showToast('Lyrics Hidden (OFF AIR)');
        };
        const lNode = document.querySelector('#previewVirtual1080Stage .fs-wrapper.fs-visible[data-fs-mode="lyrics"], #previewVirtual1080Stage .lt-wrapper.lt-visible');
        if (wasLive && lNode && window.VakyaCastV2?.compositor?.fadeOutAndClear) {
          // Broadcast Hide & return camera immediately while Studio preview fades out
          state.lyricsIsLive = false;
          state.lyricsClearText = false;
          alreadySent = true;
          broadcastStateToOverlays();
          switchBackLyr();
          window.VakyaCastV2.compositor.fadeOutAndClear(lNode, commitHide, 180, false);
        } else {
          commitHide();
        }
      }

      function stepLyricsSlide(delta) {
        const song = getLyricsSongById(state.lyricsSongId);
        const playSlides = getSongPlaybackSlides(song);
        if (!song || !playSlides.length) return;
        state.lyricsClearText = false;
        // Universal Sub-Stepping across ALL modes (Lower-Third maxLines AND Full-Screen / Split 2L & 4L density!)
        const chunks = getActiveLyricsChunksForText(state.lyricsText || '');
        const curSub = state.lyricsSubStepIdx || 0;
        if (delta > 0 && curSub + 1 < chunks.length) {
          applyActiveLyricsSlide(song, state.lyricsSlideIdx, false, curSub + 1);
          return;
        }
        if (delta < 0 && curSub > 0) {
          applyActiveLyricsSlide(song, state.lyricsSlideIdx, false, curSub - 1);
          return;
        }
        const nextIdx = Math.max(0, Math.min(playSlides.length - 1, (state.lyricsSlideIdx || 0) + delta));
        let targetSub = 0;
        if (delta < 0 && nextIdx !== state.lyricsSlideIdx) {
          const prevChunks = getActiveLyricsChunksForText(playSlides[nextIdx].text || '');
          targetSub = Math.max(0, prevChunks.length - 1);
        }
        applyActiveLyricsSlide(song, nextIdx, false, targetSub);
      }

      function jumpLyricsToSection(sectionPrefix) {
        const song = getLyricsSongById(state.lyricsSongId);
        if (!song || !song.slides) return;
        const target = String(sectionPrefix || 'C1').toUpperCase();
        let idx = song.slides.findIndex(s => String(s.label || '').toUpperCase() === target);
        if (idx < 0) idx = song.slides.findIndex(s => String(s.label || '').toUpperCase().startsWith(target[0]));
        if (idx >= 0) {
          state.lyricsClearText = false;
          applyActiveLyricsSlide(song, idx, false);
          showToast(`Jumped → ${song.slides[idx].label}`);
        }
      }

      function loadSongIntoLyricsEditor(song) {
        if (!song) return;
        modalEditingSongId = song.id || '';
        const tEl = document.getElementById('lyricsEditTitleInput'); if (tEl) tEl.value = song.title || '';
        const nEl = document.getElementById('lyricsEditNumInput'); if (nEl) nEl.value = song.num || '';
        const bEl = document.getElementById('lyricsEditBookSelect'); if (bEl) bEl.value = song.book || 'teluguSongs';
        const seqEl = document.getElementById('lyricsEditSequenceInput'); if (seqEl) seqEl.value = Array.isArray(song.sequence) ? song.sequence.join(' ') : '';
        const keyEl = document.getElementById('lyricsEditKeyInput'); if (keyEl) keyEl.value = song.musicalKey || '';
        const tagEl = document.getElementById('lyricsEditTagsInput'); if (tagEl) tagEl.value = Array.isArray(song.tags) ? song.tags.join(', ') : '';
        const ta = document.getElementById('lyricsVideoPsalmTextarea'); if (ta) ta.value = formatSlidesToVideoPsalm(song.slides || []);
        const delBtn = document.getElementById('btnLyricsDeleteOrReset');
        if (delBtn) {
          const isInBase = lyricsCatalog.some(b => b.id === song.id);
          const hasOverride = Boolean(lyricsVerifiedOverrides[song.id]);
          if (hasOverride) {
            delBtn.textContent = isInBase ? 'Reset to Original' : 'Delete Song';
            delBtn.classList.remove('hidden');
          } else {
            delBtn.classList.add('hidden');
          }
        }
      }

      function renderLyricsSlideGrid() {
        const song = getLyricsSongById(state.lyricsSongId);
        const titleEl = document.getElementById('lyricsActiveSongTitle');
        const verEl = document.getElementById('lyricsVerifiedBadge');
        const jumpEl = document.getElementById('lyricsSectionJumpBar');
        const gridEl = document.getElementById('lyricsSlideGrid');
        if (!gridEl) return;

        if (!song) {
          if (titleEl) titleEl.textContent = 'Select a song above';
          if (verEl) verEl.classList.add('hidden');
          if (jumpEl) jumpEl.innerHTML = '';
          gridEl.innerHTML = '<div class="col-span-3 text-center py-6 text-zinc-500 text-[11px]">Pick any hymn, chorus, or Telugu song to view its musical slides.</div>';
          return;
        }

        const bookObj = getAllSongBooks().find(b => b.id === song.book);
        const bookShort = song.book === 'teluguSongs' ? 'TE' : song.book === 'englishHymns' ? 'HYMN' : song.book === 'englishChoruses' ? 'CHORUS' : (bookObj ? bookObj.name.slice(0, 10) : 'BOOK');
        const keySuffix = song.musicalKey ? ` • Key ${song.musicalKey}` : '';
        if (titleEl) titleEl.textContent = `${bookShort} #${song.num || '—'} • ${song.title}${keySuffix}`;
        if (verEl) verEl.classList.toggle('hidden', !song.verified);

        const playSlides = getSongPlaybackSlides(song);
        const seenSections = [];
        const labelTotals = {};
        playSlides.forEach((s, idx) => {
          const lbl = String(s.label || 'V1').toUpperCase();
          labelTotals[lbl] = (labelTotals[lbl] || 0) + 1;
          if (!seenSections.some(x => x.lbl === lbl)) seenSections.push({ lbl, idx });
        });

        if (jumpEl) {
          jumpEl.innerHTML = seenSections.map(sec => `
            <button type="button" data-jump-idx="${sec.idx}" class="lyrics-jump-btn px-1.5 py-0.5 rounded border text-[10px] font-semibold transition ${getSectionBadgeClass(sec.lbl)} hover:brightness-125">
              ${escapeHtml(sec.lbl)}
            </button>
          `).join('');
          jumpEl.querySelectorAll('.lyrics-jump-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              state.lyricsClearText = false;
              applyActiveLyricsSlide(song, parseInt(btn.getAttribute('data-jump-idx'), 10), false);
            });
          });
        }

        if (!gridEl.dataset.vcSlideDelegated) {
          gridEl.dataset.vcSlideDelegated = '1';
          gridEl.addEventListener('click', (e) => {
            const card = e.target.closest('.lyrics-slide-card');
            if (!card) return;
            const curSong = getLyricsSongById(state.lyricsSongId);
            if (!curSong) return;
            const idx = parseInt(card.getAttribute('data-slide-idx'), 10);
            state.lyricsClearText = false;
            card.blur();
            applyActiveLyricsSlide(curSong, idx, false);
          });
          gridEl.addEventListener('dblclick', (e) => {
            const card = e.target.closest('.lyrics-slide-card');
            if (!card) return;
            const curSong = getLyricsSongById(state.lyricsSongId);
            if (!curSong) return;
            const idx = parseInt(card.getAttribute('data-slide-idx'), 10);
            state.lyricsClearText = false;
            card.blur();
            applyActiveLyricsSlide(curSong, idx, true);
          });
        }

        const renderSig = `${song.id}|${playSlides.length}|${state.lyricsStripChords ? '1' : '0'}|${(song.slides || []).map(x => x.text).join('\u0001').length}`;
        if (gridEl.dataset.vcRenderSig === renderSig && gridEl.querySelectorAll('.lyrics-slide-card').length === playSlides.length) {
          gridEl.querySelectorAll('.lyrics-slide-card').forEach(card => {
            const idx = parseInt(card.getAttribute('data-slide-idx'), 10);
            const isActive = idx === state.lyricsSlideIdx;
            card.className = `lyrics-slide-card text-left p-2 rounded-lg border transition flex flex-col gap-1 ${
              isActive
                ? 'bg-white/[0.10] border-white text-white shadow-sm'
                : 'bg-[#09090b] border-white/[0.08] hover:border-white/25 text-zinc-300'
            }`;
          });
          return;
        }
        gridEl.dataset.vcRenderSig = renderSig;

        const labelSeenSoFar = {};
        gridEl.innerHTML = playSlides.map((s, idx) => {
          const lbl = String(s.label || 'V1').toUpperCase();
          labelSeenSoFar[lbl] = (labelSeenSoFar[lbl] || 0) + 1;
          const totalForLbl = labelTotals[lbl] || 1;
          const partSuffix = totalForLbl > 1 ? ` ${labelSeenSoFar[lbl]}/${totalForLbl}` : '';
          const isActive = idx === state.lyricsSlideIdx;
          const displayTxt = state.lyricsStripChords ? stripChordProTags(s.text) : s.text;
          return `
            <button type="button" data-slide-idx="${idx}" class="lyrics-slide-card text-left p-2 rounded-lg border transition flex flex-col gap-1 ${
              isActive
                ? 'bg-white/[0.10] border-white text-white shadow-sm'
                : 'bg-[#09090b] border-white/[0.08] hover:border-white/25 text-zinc-300'
            }">
              <div class="flex items-center justify-between gap-1">
                <span class="px-1.5 py-0.2 rounded border text-[9px] font-semibold tabular-nums ${getSectionBadgeClass(lbl)}">${escapeHtml(lbl + partSuffix)}</span>
                <span class="text-[9px] text-zinc-500 tabular-nums">${idx + 1}/${playSlides.length}</span>
              </div>
              <div class="text-[11px] leading-snug whitespace-pre-line line-clamp-3 telugu-font-sans">${escapeHtml(displayTxt)}</div>
            </button>
          `;
        }).join('');
      }

      function renderLyricsAgenda() {
        const el = document.getElementById('lyricsAgendaList');
        if (!el) return;
        const ids = Array.isArray(state.lyricsAgenda) ? state.lyricsAgenda : [];
        if (!ids.length) {
          el.innerHTML = '<span class="text-[10px] text-zinc-500 p-1">Pin worship songs here</span>';
          return;
        }
        el.innerHTML = ids.map((id, idx) => {
          const song = getLyricsSongById(id);
          if (!song) return '';
          const active = id === state.lyricsSongId;
          return `
            <div class="flex items-center justify-between gap-1 px-1.5 py-1 rounded ${active ? 'bg-white text-zinc-950 font-semibold' : 'bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]'}">
              <button type="button" data-agenda-id="${escapeHtml(id)}" class="lyrics-agenda-item flex-1 text-left text-[10px] truncate telugu-font-sans">
                ${idx + 1}. #${escapeHtml(song.num || '')} ${escapeHtml(song.title)}
              </button>
              <button type="button" data-agenda-up="${idx}" class="lyrics-agenda-up text-[9px] opacity-60 hover:opacity-100 px-0.5" title="Move Up">↑</button>
              <button type="button" data-agenda-del="${idx}" class="lyrics-agenda-del text-[10px] opacity-60 hover:opacity-100 px-0.5" title="Remove">✕</button>
            </div>
          `;
        }).join('');
        el.querySelectorAll('.lyrics-agenda-item').forEach(btn => {
          btn.addEventListener('click', () => {
            const s = getLyricsSongById(btn.getAttribute('data-agenda-id'));
            if (s) {
              loadSongIntoLyricsEditor(s);
              applyActiveLyricsSlide(s, 0, false);
              renderLyricsAgenda();
            }
          });
        });
        el.querySelectorAll('.lyrics-agenda-up').forEach(btn => {
          btn.addEventListener('click', () => {
            const i = parseInt(btn.getAttribute('data-agenda-up'), 10);
            if (i > 0) {
              const tmp = state.lyricsAgenda[i - 1];
              state.lyricsAgenda[i - 1] = state.lyricsAgenda[i];
              state.lyricsAgenda[i] = tmp;
              renderLyricsAgenda();
              scheduleSavePreferences();
            }
          });
        });
        el.querySelectorAll('.lyrics-agenda-del').forEach(btn => {
          btn.addEventListener('click', () => {
            state.lyricsAgenda.splice(parseInt(btn.getAttribute('data-agenda-del'), 10), 1);
            renderLyricsAgenda();
            scheduleSavePreferences();
          });
        });
      }

      function renderLyricsSongList() {
        const listEl = document.getElementById('lyricsSongList');
        if (!listEl) return;
        const q = (document.getElementById('lyricsSearchInput')?.value || '').trim().toLowerCase();
        const filter = state.lyricsBookFilter || 'all';
        const allSongs = getMergedLyricsSongs();

        const filtered = allSongs.filter(s => {
          if (filter === 'verified' && !s.verified) return false;
          if (filter !== 'all' && filter !== 'verified' && s.book !== filter) return false;
          if (!q) return true;
          if (String(s.num || '').toLowerCase() === q) return true;
          if ((s.title || '').toLowerCase().includes(q)) return true;
          if ((s.id || '').toLowerCase().includes(q)) return true;
          if (Array.isArray(s.tags) && s.tags.some(t => String(t).toLowerCase().includes(q))) return true;
          if (s.musicalKey && String(s.musicalKey).toLowerCase() === q) return true;
          return (s.slides || []).some(sl => (sl.text || '').toLowerCase().includes(q));
        });

        const capped = filtered.slice(0, 60);
        if (!capped.length) {
          listEl.innerHTML = '<div class="text-[10px] text-zinc-500 p-2 text-center">No matching songs. Click "+ New Song" to add one.</div>';
          return;
        }
        listEl.innerHTML = capped.map(s => {
          const active = s.id === state.lyricsSongId;
          const tag = s.book === 'teluguSongs' ? 'TE' : s.book === 'englishHymns' ? 'HYMN' : 'CH';
          return `
            <button type="button" data-song-id="${escapeHtml(s.id)}" class="lyrics-song-row w-full text-left px-2 py-1 rounded flex items-center justify-between gap-2 transition ${
              active ? 'bg-white text-zinc-950 font-semibold' : 'hover:bg-white/[0.06] text-zinc-200'
            }">
              <span class="truncate text-[11px] telugu-font-sans">
                <span class="tabular-nums opacity-70 mr-1">${tag} #${escapeHtml(s.num || '—')}</span>${escapeHtml(s.title)}
              </span>
              <span class="text-[9px] shrink-0 ${s.verified ? (active ? 'text-emerald-700 font-bold' : 'text-emerald-400') : 'opacity-45'}">${s.verified ? '✓' : (s.slides?.length || 1) + 's'}</span>
            </button>
          `;
        }).join('');

        listEl.querySelectorAll('.lyrics-song-row').forEach(row => {
          row.addEventListener('click', () => {
            const s = getLyricsSongById(row.getAttribute('data-song-id'));
            if (s) {
              loadSongIntoLyricsEditor(s);
              applyActiveLyricsSlide(s, 0, false);
              renderLyricsSongList();
              renderLyricsAgenda();
            }
          });
        });
      }

      document.getElementById('btnLyricsShowAir')?.addEventListener('click', showLyricsOnAir);
      document.getElementById('btnLyricsHideAir')?.addEventListener('click', () => hideLyricsOffAir(true));
      document.getElementById('btnLyricsPrevSlide')?.addEventListener('click', () => stepLyricsSlide(-1));
      document.getElementById('btnLyricsNextSlide')?.addEventListener('click', () => stepLyricsSlide(1));
      document.getElementById('btnLyricsClearText')?.addEventListener('click', () => {
        state.lyricsClearText = !state.lyricsClearText;
        syncLyricsUiPills();
        renderStagePreview();
        broadcastStateToOverlays();
        showToast(state.lyricsClearText ? 'Interlude: Lyrics Cleared (Backdrop Kept)' : 'Lyrics Restored');
      });

      document.querySelectorAll('.lyrics-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.lyricsMode = btn.getAttribute('data-lyrics-mode') || 'full_screen';
          syncLyricsUiPills();
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });

      document.querySelectorAll('.lyrics-book-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.lyricsBookFilter = btn.getAttribute('data-book-filter') || 'all';
          syncLyricsUiPills();
          renderLyricsSongList();
        });
      });

      document.getElementById('lyricsSearchInput')?.addEventListener('input', renderLyricsSongList);
      document.getElementById('btnLyricsPinAgenda')?.addEventListener('click', () => {
        if (!state.lyricsSongId) return;
        if (!Array.isArray(state.lyricsAgenda)) state.lyricsAgenda = [];
        if (!state.lyricsAgenda.includes(state.lyricsSongId)) {
          state.lyricsAgenda.push(state.lyricsSongId);
          renderLyricsAgenda();
          scheduleSavePreferences();
          showToast('Added to Sunday Worship Agenda');
        }
      });
      document.getElementById('btnLyricsClearAgenda')?.addEventListener('click', () => {
        state.lyricsAgenda = [];
        renderLyricsAgenda();
        scheduleSavePreferences();
      });

      document.getElementById('btnToggleLyricsLookDrawer')?.addEventListener('click', () => {
        const body = document.getElementById('lyricsLookDrawerBody');
        const chev = document.getElementById('lyricsLookChevron');
        if (!body) return;
        const willOpen = body.classList.contains('hidden');
        body.classList.toggle('hidden', !willOpen);
        if (chev) chev.style.transform = willOpen ? 'rotate(90deg)' : 'rotate(0deg)';
      });

      // Direct Contextual Look, Backdrop, Motion, Animation & Lower-Third Controls inside Lyrics
      document.querySelectorAll('.lyr-bgsrc-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsBackdropSource = btn.getAttribute('data-lyr-bgsrc') || 'shader';
          if (state.fsBackdropSource === 'media' && state.fsCustomBgUrl && window.VakyaCastV2?.rules?.clearMediaBroken) {
            window.VakyaCastV2.rules.clearMediaBroken(state.fsCustomBgUrl);
          }
          if (!state.lyricsSongOverrides?.[state.lyricsSongId]) captureGlobalLyricsBaseline();
          syncLyricsUiPills();
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.lyr-shader-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsShaderPreset = btn.getAttribute('data-lyr-shader') || 'holy_cobalt';
          state.fsBackdropSource = 'shader';
          if (!state.lyricsSongOverrides?.[state.lyricsSongId]) captureGlobalLyricsBaseline();
          syncUiControlsFromState();
          syncLyricsUiPills();
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.lyr-engine-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const engKey = btn.getAttribute('data-lyr-engine') || 'fluted_glass';
          state.fsShaderEngine = engKey;
          state.fsBackdropSource = 'shader';
          const def = window.VakyaCastShaderEngine && window.VakyaCastShaderEngine.ENGINES[engKey];
          if (def) {
            state.fsFlutedGlass = def.defaultFluted;
            state.fsFlutedPanes = def.defaultPanes;
          }
          if (!state.lyricsSongOverrides?.[state.lyricsSongId]) captureGlobalLyricsBaseline();
          syncUiControlsFromState();
          syncLyricsUiPills();
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.lyr-energy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsEnergy = btn.getAttribute('data-lyr-energy') || 'lift';
          if (!state.lyricsSongOverrides?.[state.lyricsSongId]) captureGlobalLyricsBaseline();
          syncLyricsUiPills();
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });
      document.getElementById('selectLyricsTexture')?.addEventListener('change', (e) => {
        state.fsTexture = e.target.value || 'none';
        renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('rangeLyricsDimmer')?.addEventListener('input', (e) => {
        state.fsDimmer = parseInt(e.target.value, 10) || 0;
        syncLyricsUiPills(); renderAll(); scheduleSavePreferences();
      });
      document.getElementById('rangeLyricsSpeed')?.addEventListener('input', (e) => {
        state.fsShaderSpeed = parseInt(e.target.value, 10) || 0;
        renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('selectLyricsLtStyle')?.addEventListener('change', (e) => {
        state.lyricsLtStyle = e.target.value || 'cinema_band';
        syncLyricsUiPills(); renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('selectLyricsLtMaxLines')?.addEventListener('change', (e) => {
        state.lyricsLtMaxLines = parseInt(e.target.value, 10) || 2;
        state.lyricsSubStepIdx = 0;
        syncLyricsUiPills(); renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('selectLyricsAnimStyle')?.addEventListener('change', (e) => {
        state.animStyle = normalizeAnimStyle(e.target.value);
        syncUiControlsFromState(); renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('inputLyricsCustomBgFile')?.addEventListener('change', (e) => {
        // Reuse the exact same portable IndexedDB + auto-contrast background loader!
        const targetInput = document.getElementById('inputFsCustomBgFile');
        if (targetInput && e.target.files && e.target.files.length) {
          const dt = new DataTransfer();
          dt.items.add(e.target.files[0]);
          targetInput.files = dt.files;
          targetInput.dispatchEvent(new Event('change'));
        }
        e.target.value = '';
      });
      document.getElementById('btnLyricsScanBgFolder')?.addEventListener('click', () => {
        refreshBridgeBackgroundsList();
        showToast('Scanned ./backgrounds/ — pick image/video or Upload above');
      });
      // v2 Live Lyrics Density Switcher (Auto | 2L | 4L) & Rear Stage Confidence Monitor
      document.querySelectorAll('.lyrics-density-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const d = btn.getAttribute('data-lyrics-density') || 'auto';
          state.lyricsDensityMode = d;
          state.lyricsSubStepIdx = 0;
          document.querySelectorAll('.lyrics-density-btn').forEach(b => {
            const act = b.getAttribute('data-lyrics-density') === d;
            b.className = act
              ? 'lyrics-density-btn px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white text-zinc-950 transition'
              : 'lyrics-density-btn px-1.5 py-0.5 rounded text-[10px] font-medium text-zinc-400 hover:text-white transition';
          });
          syncLyricsUiPills();
          renderStagePreview();
          if (state.lyricsIsLive) broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });
      document.getElementById('btnOpenStageConfidence')?.addEventListener('click', () => {
        const u = new URL(window.location.href);
        u.searchParams.set('mode', 'stage');
        window.open(u.toString(), 'VakyaCastStageMonitor', 'width=1280,height=720');
      });

      // 2-Pane Song & Custom SongBook Studio Modal
      function renderLyricsModalLivePreview() {
        const ta = document.getElementById('lyricsVideoPsalmTextarea');
        const box = document.getElementById('lyricsModalLivePreview');
        const cntEl = document.getElementById('lyricsModalSlideCount');
        if (!ta || !box) return;
        const slides = parseVideoPsalmText(ta.value || '');
        if (cntEl) cntEl.textContent = `${slides.length} slide${slides.length === 1 ? '' : 's'}`;
        if (!slides.length) {
          box.innerHTML = '<div class="text-[11px] text-zinc-500 p-3 text-center">Type or paste lyrics on the left to preview slides live.</div>';
          return;
        }
        const maxLt = state.lyricsLtMaxLines || 2;
        box.innerHTML = slides.map((s, idx) => {
          const lnCount = (s.text || '').split('\n').filter(Boolean).length;
          const ltInfo = lnCount <= maxLt
            ? `<span class="text-emerald-400">✓ ${lnCount}L</span>`
            : `<span class="text-sky-300">${lnCount}L → ${Math.ceil(lnCount / maxLt)} LT steps</span>`;
          return `
            <div class="p-2 rounded-lg bg-[#141418] border border-white/[0.08] flex flex-col gap-1">
              <div class="flex items-center justify-between text-[10px]">
                <span class="px-1.5 rounded border font-semibold ${getSectionBadgeClass(s.label)}">${escapeHtml(s.label)}</span>
                <span class="tabular-nums">${ltInfo}</span>
              </div>
              <div class="text-[11px] text-zinc-200 whitespace-pre-line leading-snug telugu-font-sans">${escapeHtml(s.text)}</div>
            </div>
          `;
        }).join('');
      }

      function openLyricsStudioModal(mode = 'edit') {
        const modal = document.getElementById('lyricsSongStudioModal');
        const newBookBar = document.getElementById('lyricsNewBookInlineBar');
        const delBtn = document.getElementById('btnLyricsDeleteOrReset');
        if (!modal) return;
        renderLyricsBookFilters();
        if (newBookBar) newBookBar.classList.toggle('hidden', mode !== 'new_book');
        if (mode === 'new_song' || mode === 'new_book') {
          // ALWAYS isolate a fresh song ID so +SongBook or +New Song NEVER overwrites an existing song (like te_1)!
          modalEditingSongId = 'custom_' + Date.now();
          const tEl = document.getElementById('lyricsEditTitleInput'); if (tEl) tEl.value = '';
          const nEl = document.getElementById('lyricsEditNumInput'); if (nEl) nEl.value = '';
          const seqEl = document.getElementById('lyricsEditSequenceInput'); if (seqEl) seqEl.value = '';
          const keyEl = document.getElementById('lyricsEditKeyInput'); if (keyEl) keyEl.value = '';
          const tagEl = document.getElementById('lyricsEditTagsInput'); if (tagEl) tagEl.value = '';
          const ta = document.getElementById('lyricsVideoPsalmTextarea'); if (ta) ta.value = 'C1\n\n\nV1\n';
          if (delBtn) delBtn.classList.add('hidden');
          const bf = state.lyricsBookFilter;
          const sel = document.getElementById('lyricsEditBookSelect');
          if (sel && bf && bf !== 'all' && bf !== 'verified') sel.value = bf;
        } else if (mode === 'edit') {
          const cur = getLyricsSongById(state.lyricsSongId);
          if (cur) loadSongIntoLyricsEditor(cur);
        }
        renderLyricsModalLivePreview();
        modal.classList.remove('hidden');
        if (mode === 'new_book') document.getElementById('inputNewSongBookName')?.focus();
        else if (mode === 'new_song') document.getElementById('lyricsEditTitleInput')?.focus();
      }

      document.getElementById('btnLyricsNewSong')?.addEventListener('click', () => openLyricsStudioModal('new_song'));
      document.getElementById('btnLyricsOpenEditModal')?.addEventListener('click', () => openLyricsStudioModal('edit'));
      document.getElementById('btnLyricsNewBook')?.addEventListener('click', () => openLyricsStudioModal('new_book'));
      document.getElementById('btnCloseLyricsModal')?.addEventListener('click', () => {
        document.getElementById('lyricsSongStudioModal')?.classList.add('hidden');
      });
      document.getElementById('lyricsVideoPsalmTextarea')?.addEventListener('input', renderLyricsModalLivePreview);

      document.getElementById('btnConfirmCreateSongBook')?.addEventListener('click', async () => {
        const nameEl = document.getElementById('inputNewSongBookName');
        const langEl = document.getElementById('selectNewSongBookLang');
        const name = (nameEl?.value || '').trim();
        if (!name) return;
        const id = 'book_' + Date.now();
        customSongBooks.push({ id, name, lang: langEl?.value || 'te' });
        try { await idbPutSetting('vakyacast_custom_songbooks_v1', customSongBooks); } catch (_) {}
        state.lyricsBookFilter = id;
        renderLyricsBookFilters();
        const sel = document.getElementById('lyricsEditBookSelect'); if (sel) sel.value = id;
        if (nameEl) nameEl.value = '';
        document.getElementById('lyricsNewBookInlineBar')?.classList.add('hidden');
        showToast(`Created SongBook: ${name}`);
      });

      document.querySelectorAll('.lyr-ins-sec').forEach(btn => {
        btn.addEventListener('click', () => {
          const ta = document.getElementById('lyricsVideoPsalmTextarea');
          if (!ta) return;
          const sec = btn.getAttribute('data-ins-sec') || 'V1';
          const prefix = ta.value.trim() ? '\n\n' : '';
          ta.value = ta.value.replace(/\s+$/, '') + `${prefix}${sec}\n`;
          ta.focus();
          renderLyricsModalLivePreview();
        });
      });

      document.getElementById('btnLyricsAutoFormat2Line')?.addEventListener('click', () => {
        const ta = document.getElementById('lyricsVideoPsalmTextarea');
        if (!ta || !ta.value.trim()) return;
        const parsed = parseVideoPsalmText(ta.value);
        const out = [];
        parsed.forEach(s => {
          const chunks = getLowerThirdSubChunks(s.text, 2);
          chunks.forEach(c => out.push({ label: s.label, text: c.join('\n') }));
        });
        ta.value = formatSlidesToVideoPsalm(out);
        renderLyricsModalLivePreview();
        showToast(`Formatted into ${out.length} clean 2-line slides`);
      });

      document.getElementById('btnLyricsSaveVerified')?.addEventListener('click', async () => {
        const title = (document.getElementById('lyricsEditTitleInput')?.value || '').trim();
        const num = (document.getElementById('lyricsEditNumInput')?.value || '').trim();
        const book = document.getElementById('lyricsEditBookSelect')?.value || 'teluguSongs';
        const seqRaw = (document.getElementById('lyricsEditSequenceInput')?.value || '').trim();
        const musicalKey = (document.getElementById('lyricsEditKeyInput')?.value || '').trim();
        const tagsRaw = (document.getElementById('lyricsEditTagsInput')?.value || '').trim();
        const rawVp = document.getElementById('lyricsVideoPsalmTextarea')?.value || '';
        const slides = parseVideoPsalmText(rawVp);
        if (!slides.length) {
          showToast('Add at least one lyric slide before saving');
          return;
        }
        const songId = modalEditingSongId || ('custom_' + Date.now());
        const isInBase = lyricsCatalog.some(b => b.id === songId);
        const bookObj = getAllSongBooks().find(b => b.id === book);
        const sequence = seqRaw ? seqRaw.split(/[\s,]+/).map(x => x.trim().toUpperCase()).filter(Boolean) : [];
        const tags = tagsRaw ? tagsRaw.split(',').map(x => x.trim()).filter(Boolean) : [];
        const savedSong = {
          id: songId,
          book,
          num: num || '—',
          lang: bookObj ? bookObj.lang : (book === 'teluguSongs' ? 'te' : 'en'),
          title: title || (slides[0].text.split('\n')[0] || 'Untitled Song').slice(0, 64),
          sequence,
          musicalKey,
          tags,
          isCustom: !isInBase,
          updatedAt: Date.now(),
          verified: true,
          slides
        };
        lyricsVerifiedOverrides[songId] = savedSong;
        try { await idbPutSetting('vakyacast_verified_songs_v1', lyricsVerifiedOverrides); } catch (_) {}
        applyActiveLyricsSlide(savedSong, 0, false);
        renderLyricsBookFilters();
        renderLyricsSongList();
        renderLyricsAgenda();
        document.getElementById('lyricsSongStudioModal')?.classList.add('hidden');
        showToast(`Saved ✓ Verified: ${savedSong.title}`);
      });

      document.getElementById('btnLyricsDeleteOrReset')?.addEventListener('click', async () => {
        const id = modalEditingSongId;
        if (!id || !lyricsVerifiedOverrides[id]) return;
        const isInBase = lyricsCatalog.some(b => b.id === id);
        delete lyricsVerifiedOverrides[id];
        try { await idbPutSetting('vakyacast_verified_songs_v1', lyricsVerifiedOverrides); } catch (_) {}
        const fallback = isInBase ? getLyricsSongById(id) : (getMergedLyricsSongs()[0] || null);
        if (fallback) applyActiveLyricsSlide(fallback, 0, false);
        renderLyricsBookFilters();
        renderLyricsSongList();
        renderLyricsAgenda();
        document.getElementById('lyricsSongStudioModal')?.classList.add('hidden');
        showToast(isInBase ? 'Reset song to original Song Book.xlsx version' : 'Deleted custom song');
      });

      document.getElementById('btnLyricsAgendaPrev')?.addEventListener('click', () => {
        const ids = Array.isArray(state.lyricsAgenda) ? state.lyricsAgenda : [];
        if (!ids.length) return;
        const idx = ids.indexOf(state.lyricsSongId);
        const nextIdx = idx <= 0 ? ids.length - 1 : idx - 1;
        const s = getLyricsSongById(ids[nextIdx]);
        if (s) { loadSongIntoLyricsEditor(s); applyActiveLyricsSlide(s, 0, false); renderLyricsAgenda(); }
      });
      document.getElementById('btnLyricsAgendaNext')?.addEventListener('click', () => {
        const ids = Array.isArray(state.lyricsAgenda) ? state.lyricsAgenda : [];
        if (!ids.length) return;
        const idx = ids.indexOf(state.lyricsSongId);
        const nextIdx = (idx + 1) % ids.length;
        const s = getLyricsSongById(ids[nextIdx]);
        if (s) { loadSongIntoLyricsEditor(s); applyActiveLyricsSlide(s, 0, false); renderLyricsAgenda(); }
      });
      document.getElementById('selectLyricsSceneLayout')?.addEventListener('change', (e) => {
        state.bibleOverlayLayout = e.target.value || 'split_right';
        syncUiControlsFromState(); renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('rangeLyricsSplitWidth')?.addEventListener('input', (e) => {
        state.bibleSplitWidth = parseInt(e.target.value, 10) || 44;
        const lbl = document.getElementById('lyricsSplitWidthLabel'); if (lbl) lbl.textContent = `${state.bibleSplitWidth}%`;
        syncUiControlsFromState(); renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('chkLyricsHideRepeatCues')?.addEventListener('change', (e) => {
        state.lyricsHideRepeatCues = e.target.checked;
        renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });

      // Shared Typography Controls (Auto-Fit, Safe Margin, Line Spacing, Tracking & Lyrics Align)
      function applyTypographyChange() {
        syncUiControlsFromState();
        syncLyricsUiPills();
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
      }
      ['chkTypoAutoFitBible', 'chkTypoAutoFitLyrics'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', (e) => {
          state.typoAutoFit = e.target.checked;
          applyTypographyChange();
        });
      });
      ['selectTypoMarginBible', 'selectTypoMarginLyrics'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', (e) => {
          state.typoSafeMargin = parseInt(e.target.value, 10) || 5;
          applyTypographyChange();
        });
      });
      ['rangeTypoLhBible', 'rangeTypoLhLyrics'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', (e) => {
          state.typoLineHeight = (parseInt(e.target.value, 10) || 144) / 100;
          applyTypographyChange();
        });
      });
      ['rangeTypoTrackBible', 'rangeTypoTrackLyrics'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', (e) => {
          state.typoTracking = (parseInt(e.target.value, 10) || 0) / 100;
          applyTypographyChange();
        });
      });
      document.getElementById('btnLyricsToggleAlign')?.addEventListener('click', () => {
        state.lyricsAlign = state.lyricsAlign === 'left' ? 'center' : 'left';
        applyTypographyChange();
        showToast(`Lyrics Alignment: ${state.lyricsAlign === 'left' ? 'Left' : 'Centered'}`);
      });

      document.getElementById('btnLyricsCopyVp')?.addEventListener('click', async () => {
        const txt = document.getElementById('lyricsVideoPsalmTextarea')?.value || '';
        if (!txt) return;
        try { await navigator.clipboard.writeText(txt); showToast('Copied VideoPsalm syntax to clipboard'); } catch (_) {}
      });

      document.getElementById('btnExportVerifiedSongs')?.addEventListener('click', () => {
        const list = Object.values(lyricsVerifiedOverrides);
        const payload = {
          version: 2,
          exportedAt: new Date().toISOString(),
          customSongBooks: Array.isArray(customSongBooks) ? customSongBooks : [],
          songs: list
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'VakyaCast-SongBooks-Backup.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast(`Exported ${customSongBooks.length} custom book(s) & ${list.length} verified song(s)`);
      });

      document.getElementById('inputImportVideoPsalmFile')?.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const raw = await file.text();
        const selectedTargetBook = document.getElementById('lyricsEditBookSelect')?.value || '';
        const selectedBookObj = getAllSongBooks().find(b => b.id === selectedTargetBook);
        let imported = 0;
        try {
          if (file.name.toLowerCase().endsWith('.txt')) {
            const slides = parseVideoPsalmText(raw);
            if (slides.length) {
              const id = 'imp_' + Date.now();
              const isTe = /[\u0C00-\u0C7F]/.test(raw);
              lyricsVerifiedOverrides[id] = {
                id,
                book: selectedTargetBook || (isTe ? 'teluguSongs' : 'englishChoruses'),
                num: '—',
                lang: selectedBookObj ? selectedBookObj.lang : (isTe ? 'te' : 'en'),
                title: file.name.replace(/\.txt$/i, ''),
                isCustom: true,
                verified: true,
                slides
              };
              imported = 1;
            }
          } else {
            let cleaned = raw.replace(/^\uFEFF/, '').trim();
            let data;
            try { data = JSON.parse(cleaned); } catch (_) {
              cleaned = cleaned.replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*:)/g, '$1"$2"$3');
              data = JSON.parse(cleaned);
            }
            // Restore customSongBooks if present in VakyaCast v2 backup
            if (Array.isArray(data.customSongBooks)) {
              data.customSongBooks.forEach(cb => {
                if (cb && cb.id && cb.name && !customSongBooks.some(x => x.id === cb.id)) {
                  customSongBooks.push(cb);
                }
              });
              try { await idbPutSetting('vakyacast_custom_songbooks_v1', customSongBooks); } catch (_) {}
            }
            const arr = Array.isArray(data.songs) ? data.songs : (Array.isArray(data.Songs) ? data.Songs : (Array.isArray(data) ? data : []));
            arr.forEach((s, idx) => {
              if (s.slides && Array.isArray(s.slides)) {
                const id = s.id || ('imp_' + Date.now() + '_' + idx);
                lyricsVerifiedOverrides[id] = { ...s, id, verified: true };
                imported++;
              } else if (s.Verses && Array.isArray(s.Verses)) {
                const slides = s.Verses.map((v, vi) => ({
                  label: (v.Tag || v.Label || ('V' + (vi + 1))).replace(/\.$/, '').toUpperCase(),
                  text: String(v.Text || '').replace(/<br\s*\/?>/gi, '\n').trim()
                })).filter(sl => sl.text);
                if (slides.length) {
                  const id = 'vp_' + (s.ID || (Date.now() + '_' + idx));
                  const joined = slides.map(x => x.text).join(' ');
                  const isTe = /[\u0C00-\u0C7F]/.test(joined);
                  lyricsVerifiedOverrides[id] = {
                    id,
                    book: selectedTargetBook || (isTe ? 'teluguSongs' : 'englishChoruses'),
                    num: String(s.ID || (idx + 1)),
                    lang: selectedBookObj ? selectedBookObj.lang : (isTe ? 'te' : 'en'),
                    title: String(s.Text || s.Title || slides[0].text.split('\n')[0] || 'Song').slice(0, 72),
                    isCustom: true,
                    verified: true,
                    slides
                  };
                  imported++;
                }
              }
            });
          }
          if (imported > 0) {
            try { await idbPutSetting('vakyacast_verified_songs_v1', lyricsVerifiedOverrides); } catch (_) {}
            renderLyricsBookFilters();
            renderLyricsSongList();
            showToast(`Imported ${imported} song(s) into Lyrics Studio`);
          } else {
            showToast('No songs found in file');
          }
        } catch (err) {
          showToast('Could not parse file — use VideoPsalm .json or .txt');
        }
        e.target.value = '';
      });

      document.getElementById('selectLyricsFont')?.addEventListener('change', (e) => {
        state.lyricsFontFamily = e.target.value || 'ramabhadra';
        if (!state.lyricsSongOverrides?.[state.lyricsSongId]) captureGlobalLyricsBaseline();
        renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('selectLyricsTextEffect')?.addEventListener('change', (e) => {
        state.lyricsTextEffect = e.target.value || 'distance_crisp';
        if (!state.lyricsSongOverrides?.[state.lyricsSongId]) captureGlobalLyricsBaseline();
        renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('chkLyricsEditorialDual')?.addEventListener('change', (e) => {
        state.lyricsEditorialDual = e.target.checked;
        if (!state.lyricsSongOverrides?.[state.lyricsSongId]) captureGlobalLyricsBaseline();
        renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('btnSaveSongLook')?.addEventListener('click', () => {
        const api = window.VakyaCastV2?.lyricsOverrides;
        if (!api || !state.lyricsSongId) return;
        if (!state.lyricsSongOverrides || typeof state.lyricsSongOverrides !== 'object') state.lyricsSongOverrides = {};
        const existingSlides = state.lyricsSongOverrides[state.lyricsSongId]?.customSlides || null;
        state.lyricsSongOverrides[state.lyricsSongId] = api.extractSongOverrideSnapshot(state, existingSlides);
        syncLyricsUiPills();
        scheduleSavePreferences();
        showToast(`Saved custom look for #${state.lyricsSongNum || state.lyricsSongId}`);
      });
      document.getElementById('btnResetSongLook')?.addEventListener('click', () => {
        if (!state.lyricsSongId || !state.lyricsSongOverrides) return;
        delete state.lyricsSongOverrides[state.lyricsSongId];
        applyPerSongAndSlideOverrides(state.lyricsSongId, null);
        const song = getLyricsSongById(state.lyricsSongId);
        if (song) applyActiveLyricsSlide(song, 0, false);
        syncLyricsUiPills();
        renderStagePreview();
        broadcastStateToOverlays();
        scheduleSavePreferences();
        showToast('Reverted song to Global Default look');
      });
      document.getElementById('btnLaunchVandanambuSpecial')?.addEventListener('click', () => {
        const api = window.VakyaCastV2?.lyricsOverrides;
        const preset = api?.SPECIAL_SHOWCASE_PRESETS?.te_139;
        if (!preset) return;
        if (!_globalLyricsBaseline) captureGlobalLyricsBaseline();
        if (!state.lyricsSongOverrides || typeof state.lyricsSongOverrides !== 'object') state.lyricsSongOverrides = {};
        state.lyricsSongOverrides.te_139 = JSON.parse(JSON.stringify(preset));
        const song = getLyricsSongById('te_139');
        if (song) {
          state.lyricsSongId = ''; // Force per-song cascade reload
          loadSongIntoLyricsEditor(song);
          applyActiveLyricsSlide(song, 0, false); // Start cleanly on Cue 0 (Pallavi A — 100% verbatim)
          syncLyricsUiPills();
          scheduleSavePreferences();
          showToast('★ Special Showcase Loaded: #139 వందనంబొనర్తుమో ప్రభో ప్రభో (12 Verbatim Cues • 4-Act Arc)');
        }
      });

      document.getElementById('chkLyricsShowHeader')?.addEventListener('change', (e) => {
        state.lyricsShowHeader = e.target.checked; renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('chkLyricsShowNextCue')?.addEventListener('change', (e) => {
        state.lyricsShowNextCue = e.target.checked; renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('chkLyricsStripChords')?.addEventListener('change', (e) => {
        state.lyricsStripChords = e.target.checked; renderLyricsSlideGrid(); renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });
      document.getElementById('rangeLyricsScale')?.addEventListener('input', (e) => {
        state.lyricsScalePercent = parseInt(e.target.value, 10) || 100;
        const lbl = document.getElementById('lyricsScaleLabel'); if (lbl) lbl.textContent = `${state.lyricsScalePercent}%`;
        renderStagePreview(); broadcastStateToOverlays(); scheduleSavePreferences();
      });

      function hydrateLazySongsBundle() {
        if (!lyricsCatalog.length && Array.isArray(window.VAKYACAST_OFFLINE_SONGS)) {
          lyricsCatalog = window.VAKYACAST_OFFLINE_SONGS.slice();
          renderLyricsBookFilters();
          const all = getMergedLyricsSongs();
          if (all.length && !state.lyricsSongId) {
            const firstTe = all.find(s => s.book === 'teluguSongs') || all[0];
            loadSongIntoLyricsEditor(firstTe);
            applyActiveLyricsSlide(firstTe, 0, false);
          }
          renderLyricsSongList();
          renderLyricsAgenda();
          syncLyricsUiPills();
        }
      }
      window.__vcHydrateLazySongs = hydrateLazySongsBundle;

      // Hydrate Verified Songs & Custom SongBooks from IndexedDB & initial song selection
      (async () => {
        try {
          const saved = await idbGetSetting('vakyacast_verified_songs_v1');
          if (saved && typeof saved === 'object') lyricsVerifiedOverrides = saved;
          const savedBooks = await idbGetSetting('vakyacast_custom_songbooks_v1');
          if (Array.isArray(savedBooks)) customSongBooks = savedBooks;
        } catch (_) {}
        if (!lyricsCatalog.length && Array.isArray(window.VAKYACAST_OFFLINE_SONGS)) {
          lyricsCatalog = window.VAKYACAST_OFFLINE_SONGS.slice();
        }
        renderLyricsBookFilters();
        const all = getMergedLyricsSongs();
        if (all.length && !state.lyricsSongId) {
          const firstTe = all.find(s => s.book === 'teluguSongs') || all[0];
          loadSongIntoLyricsEditor(firstTe);
          applyActiveLyricsSlide(firstTe, 0, false);
        }
        renderLyricsSongList();
        renderLyricsAgenda();
        syncLyricsUiPills();
      })();

      // Global Keyboard Shortcuts for Fast Presentation
      window.addEventListener('keydown', (e) => {
        if (window.__vcStudioBootReady !== true && e.key !== 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

        // Ctrl+F focuses Full-Bible Concordance Search
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
          e.preventDefault();
          openConcordanceSearch();
          return;
        }

        // Alt + F toggles Lower-Third ↔ Full-Screen Bible Mode (Bible workspace only)
        if (e.altKey && e.key.toLowerCase() === 'f' && document.body.dataset.workspace === 'bible') {
          e.preventDefault();
          setPresentationMode(state.presentationMode === 'full_screen' ? 'lower_third' : 'full_screen');
          return;
        }

        // Alt + P toggles Picture / Book Overlay ON AIR ↔ OFF AIR (with OBS Auto-Scene Switch)
        if (e.altKey && e.key.toLowerCase() === 'p') {
          e.preventDefault();
          togglePictureLive();
          return;
        }

        // Alt + Shift + 1..9 fires Sermon Slide Deck Slot 1..9 directly ON AIR
        if (e.altKey && e.shiftKey && e.code && e.code.startsWith('Digit')) {
          const digit = parseInt(e.code.replace('Digit', ''), 10);
          if (digit >= 1 && digit <= 9 && state.mediaDeck[digit - 1]) {
            e.preventDefault();
            loadSlideItemIntoStage(state.mediaDeck[digit - 1], true);
            return;
          }
        }

        // Alt + Left / Right steps Clause Fragments (Part a / b / c / d)
        if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
          e.preventDefault();
          stepClause(e.key === 'ArrowRight' ? 1 : -1);
          return;
        }

        // '/' or Ctrl+K focuses Quick Command Bar
        if ((e.key === '/' && !isTyping) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
          e.preventDefault();
          const qc = document.getElementById('quickCommandInput');
          if (qc) {
            qc.focus();
            qc.select();
          }
          return;
        }

        // Escape always hides active overlays cleanly and sends AT MOST ONE OBS return-to-camera switch
        if (e.key === 'Escape') {
          obsModal.classList.add('hidden');
          hotkeysModal.classList.add('hidden');
          document.getElementById('bibleSyncModal')?.classList.add('hidden');
          document.getElementById('lyricsSongStudioModal')?.classList.add('hidden');
          document.getElementById('globalThemePopoverMenu')?.classList.add('hidden');
          const wasAnySceneOv = Boolean(
            (state.mediaIsLive && (state.mediaLayout === 'split_right_full' || state.mediaLayout === 'split_left_full'))
            || (state.isLive && state.presentationMode === 'scene_overlay')
            || (state.lyricsIsLive && state.lyricsMode === 'scene_overlay')
          );
          // Single atomic panic close: 1x broadcast, 1x OBS return-to-camera switch, 1x renderAll (no triple rebuild!)
          const wasAnyLive = Boolean(state.isLive || state.lyricsIsLive || state.mediaIsLive || state.titlePhase !== 'idle');
          stopMessageTitleHard();
          clearAutoHideTimers();
          state.isLive = false;
          state.liveProgram = null;
          state.lyricsIsLive = false;
          state.lyricsClearText = false;
          state.mediaIsLive = false;
          broadcastStateToOverlays();
          if (wasAnySceneOv && obsWsConnected && (state.obsAutoSwitchScene || state.obsBibleAutoSwitch)) {
            const camScene = (state.obsCameraScene || 'Center Stage').trim();
            if (camScene) obsSwitchToScene(camScene);
          }
          syncLyricsUiPills();
          renderAll._skipBroadcastOnce = true;
          renderAll();
          if (wasAnyLive) showToast('All Overlays Hidden (OFF AIR)');
          return;
        }

        // Alt + 1..9 fires Queue Slot 1..9 even when typing
        if (e.altKey && !e.shiftKey && e.key >= '1' && e.key <= '9') {
          e.preventDefault();
          const slotIdx = parseInt(e.key, 10) - 1;
          fireQueueSlot(slotIdx);
          return;
        }

        if (isTyping) return;

        // Workspace-Aware Worship Lyrics Hotkeys
        const activeWs = document.body.dataset.workspace || 'bible';
        if (activeWs === 'lyrics') {
          if (e.key === ' ') { e.preventDefault(); state.lyricsIsLive ? hideLyricsOffAir(true) : showLyricsOnAir(); return; }
          if (e.key === 'Enter') { e.preventDefault(); showLyricsOnAir(); return; }
          if (e.key === 'ArrowRight' || e.key === ']') { e.preventDefault(); stepLyricsSlide(1); return; }
          if (e.key === 'ArrowLeft' || e.key === '[') { e.preventDefault(); stepLyricsSlide(-1); return; }
          if (e.key.toLowerCase() === 'c') { e.preventDefault(); jumpLyricsToSection('C1'); return; }
          return;
        }
        // Workspace-Aware Media / Message Title Hotkeys
        if (activeWs === 'media') {
          if (e.key === ' ') { e.preventDefault(); togglePictureLive(); return; }
          if (e.key === 'Enter') { e.preventDefault(); showPictureOnAir(); return; }
          if (e.key === 'ArrowRight' || e.key === ']') { e.preventDefault(); stepMediaDeck(1); return; }
          if (e.key === 'ArrowLeft' || e.key === '[') { e.preventDefault(); stepMediaDeck(-1); return; }
          return;
        }

        if (e.key === ' ') {
          e.preventDefault();
          toggleLiveState();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (e.shiftKey) {
            addCurrentToQueue();
          } else {
            presentLive();
          }
        } else if (e.key === 'ArrowRight' || e.key === ']') {
          e.preventDefault();
          if (e.shiftKey) {
            stepRangeEnd(1);
          } else {
            stepVerse(1);
          }
        } else if (e.key === 'ArrowLeft' || e.key === '[') {
          e.preventDefault();
          if (e.shiftKey) {
            stepRangeEnd(-1);
          } else {
            stepVerse(-1);
          }
        } else if (e.key.toLowerCase() === 'l') {
          e.preventDefault();
          const langs = ['te', 'te_full', 'en', 'hi', 'ta'];
          const nextIdx = (langs.indexOf(state.lang) + 1) % langs.length;
          state.lang = langs[nextIdx];
          state.customOverride = '';
          document.getElementById('selectPrimaryLang').value = state.lang;
          renderAll();
          showToast(`Language: ${state.lang.toUpperCase()}`);
        } else if (e.key.toLowerCase() === 'b') {
          e.preventDefault();
          state.showBilingual = !state.showBilingual;
          renderAll();
          showToast(`Sub-label: ${state.showBilingual ? 'ON' : 'OFF'}`);
        } else if (e.key.toLowerCase() === 'c') {
          e.preventDefault();
          activateWholeChapterMode(true);
          showToast(state.wholeChapter ? `Whole Chapter: ${getFormattedCitation()}` : `Verse Mode: ${getFormattedCitation()}`);
        }
      });

      // Yield one frame so #vcStudioBootLoader paints immediately & Chrome NEVER triggers "Page Unresponsive"
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
          if (typeof setBootStatus === 'function') setBootStatus('Preparing live stage & controls…');
          setTimeout(() => {
            renderAll();
            if (typeof dismissStudioBootLoader === 'function') dismissStudioBootLoader();
          }, 0);
        });
      } else {
        renderAll();
        if (typeof dismissStudioBootLoader === 'function') dismissStudioBootLoader();
      }
    }

    let _lastAppliedSyncTimestamp = 0;
    function applySyncedPayload(payload) {
      if (!payload) return;
      // Guard against delayed out-of-order HTTP /state polls overwriting newer BroadcastChannel/storage updates
      if (typeof payload.timestamp === 'number' && payload.timestamp > 0) {
        if (_lastAppliedSyncTimestamp > 0 && payload.timestamp < _lastAppliedSyncTimestamp && (_lastAppliedSyncTimestamp - payload.timestamp) < 60000) {
          return;
        }
        _lastAppliedSyncTimestamp = payload.timestamp;
      }
      if (window.VakyaCastV2?.schema?.applyStateKeys) {
        window.VakyaCastV2.schema.applyStateKeys(state, payload);
      }
      state.bookId = payload.bookId || state.bookId;
      state.chapter = payload.chapter || state.chapter;
      state.wholeChapter = Boolean(payload.wholeChapter);
      state.verseStart = payload.verseStart !== undefined ? payload.verseStart : state.verseStart;
      state.verseEnd = payload.verseEnd !== undefined ? payload.verseEnd : state.verseEnd;
      state.customOverride = payload.customOverride || '';
      state.isLive = Boolean(payload.isLive);
      state.lang = payload.lang || state.lang;
      state.showBilingual = Boolean(payload.showBilingual);
      state.theme = payload.theme || state.theme;
      state.position = payload.position || state.position;
      state.animStyle = payload.animStyle || state.animStyle;
      state.fontFamily = payload.fontFamily || state.fontFamily;
      state.fontWeight = payload.fontWeight || state.fontWeight;
      state.customFontFamilyName = payload.customFontFamilyName || '';
      state.scalePercent = payload.scalePercent || state.scalePercent;
      state.showBibleIcon = payload.showBibleIcon !== undefined ? payload.showBibleIcon : true;
      state.ltDisplayMode = payload.ltDisplayMode || state.ltDisplayMode;
      state.presentationMode = payload.presentationMode || state.presentationMode;
      state.fsLayout = payload.fsLayout || state.fsLayout;
      state.fsBackdrop = payload.fsBackdrop || state.fsBackdrop;
      state.fsBackdropSource = payload.fsBackdropSource || state.fsBackdropSource || 'shader';
      state.fsShaderPreset = payload.fsShaderPreset || state.fsShaderPreset || 'holy_cobalt';
      if (payload.fsShaderEngine) state.fsShaderEngine = payload.fsShaderEngine;
      state.fsShaderMotion = payload.fsShaderMotion || state.fsShaderMotion || 'silk_waves';
      if (payload.fsEnergy) state.fsEnergy = payload.fsEnergy;
      if (payload.fsFlutedGlass !== undefined) state.fsFlutedGlass = payload.fsFlutedGlass;
      if (payload.fsFlutedPanes !== undefined) state.fsFlutedPanes = payload.fsFlutedPanes;
      if (payload.fsDustAmount !== undefined) state.fsDustAmount = payload.fsDustAmount;
      if (payload.fsBloomAmount !== undefined) state.fsBloomAmount = payload.fsBloomAmount;
      if (payload.fsChromatic !== undefined) state.fsChromatic = payload.fsChromatic;
      if (payload.fsGrainAmount !== undefined) state.fsGrainAmount = payload.fsGrainAmount;
      state.fsShaderSpeed = payload.fsShaderSpeed !== undefined ? payload.fsShaderSpeed : state.fsShaderSpeed;
      state.fsShaderScale = payload.fsShaderScale !== undefined ? payload.fsShaderScale : state.fsShaderScale;
      if (payload.fsGpuTier) state.fsGpuTier = payload.fsGpuTier;
      if (payload.fsMotionPaused !== undefined) state.fsMotionPaused = Boolean(payload.fsMotionPaused);
      if (payload.fsBpmSync !== undefined) state.fsBpmSync = Boolean(payload.fsBpmSync);
      if (payload.fsBpm !== undefined) state.fsBpm = payload.fsBpm;
      if (payload.lyricsKineticStyle) state.lyricsKineticStyle = payload.lyricsKineticStyle;
      state.fsTexture = payload.fsTexture || state.fsTexture || 'fine_grain';
      if (payload.seasonalMotif !== undefined) state.seasonalMotif = payload.seasonalMotif;
      if (payload.seasonalCornerAccent !== undefined) state.seasonalCornerAccent = Boolean(payload.seasonalCornerAccent);
      if (payload.classicBackupPrefs !== undefined) state.classicBackupPrefs = payload.classicBackupPrefs;
      if (payload.themeLinkShader !== undefined) state.themeLinkShader = Boolean(payload.themeLinkShader);
      state.fsTextureOpacity = payload.fsTextureOpacity !== undefined ? payload.fsTextureOpacity : state.fsTextureOpacity;
      state.fsDimmer = payload.fsDimmer !== undefined ? payload.fsDimmer : state.fsDimmer;
      state.fsBgBlur = payload.fsBgBlur !== undefined ? payload.fsBgBlur : state.fsBgBlur;
      if (payload.fsBgBlend !== undefined) state.fsBgBlend = payload.fsBgBlend || 'normal';
      state.fsRefPosition = payload.fsRefPosition || state.fsRefPosition || 'top';
      if (payload.fsCustomBgUrl !== undefined) state.fsCustomBgUrl = payload.fsCustomBgUrl;
      if (payload.fsCustomBgKind) state.fsCustomBgKind = payload.fsCustomBgKind;
      if (typeof payload.fsCustomBgLum === 'number') state.fsCustomBgLum = payload.fsCustomBgLum;
      state.fsScalePercent = payload.fsScalePercent || state.fsScalePercent;
      state.bibleOverlayLayout = payload.bibleOverlayLayout || state.bibleOverlayLayout;
      state.bibleSplitWidth = payload.bibleSplitWidth || state.bibleSplitWidth;
      state.workbenchActionMode = payload.workbenchActionMode || state.workbenchActionMode;
      state.highlightColor = payload.highlightColor || state.highlightColor;
      state.selectedTeWordIndices = Array.isArray(payload.selectedTeWordIndices) ? payload.selectedTeWordIndices : [];
      state.selectedEnWordIndices = Array.isArray(payload.selectedEnWordIndices) ? payload.selectedEnWordIndices : [];
      state.activeClauseIndex = typeof payload.activeClauseIndex === 'number' ? payload.activeClauseIndex : -1;
      state.appendClauseLetter = payload.appendClauseLetter !== undefined ? Boolean(payload.appendClauseLetter) : true;
      state.mediaIsLive = Boolean(payload.mediaIsLive);
      state.mediaType = payload.mediaType || state.mediaType || 'picture';
      state.mediaTitle = payload.mediaTitle !== undefined ? payload.mediaTitle : state.mediaTitle;
      state.mediaSubtitle = payload.mediaSubtitle !== undefined ? payload.mediaSubtitle : state.mediaSubtitle;
      state.mediaQuoteText = payload.mediaQuoteText !== undefined ? payload.mediaQuoteText : state.mediaQuoteText;
      state.mediaPointLabel = payload.mediaPointLabel !== undefined ? payload.mediaPointLabel : state.mediaPointLabel;
      state.mediaZoom = payload.mediaZoom || state.mediaZoom || 100;
      state.mediaImageSrc = payload.mediaImageSrc || state.mediaImageSrc;
      state.mediaLayout = payload.mediaLayout || state.mediaLayout;
      state.mediaFitMode = payload.mediaFitMode || state.mediaFitMode;
      state.mediaFocalPos = payload.mediaFocalPos || state.mediaFocalPos;
      state.mediaSplitWidth = payload.mediaSplitWidth || state.mediaSplitWidth;
      state.mediaShowCaption = payload.mediaShowCaption !== undefined ? Boolean(payload.mediaShowCaption) : true;
      if (payload.titleSeries !== undefined) state.titleSeries = payload.titleSeries;
      if (payload.titleText !== undefined) state.titleText = payload.titleText;
      if (payload.titleSubtitle !== undefined) state.titleSubtitle = payload.titleSubtitle;
      if (payload.titleScripture !== undefined) state.titleScripture = payload.titleScripture;
      if (payload.titleSpeaker !== undefined) state.titleSpeaker = payload.titleSpeaker;
      if (payload.titleRole !== undefined) state.titleRole = payload.titleRole;
      if (payload.titleFormat) state.titleFormat = payload.titleFormat;
      if (payload.titleMotion) state.titleMotion = payload.titleMotion;
      if (payload.titleHoldMode) state.titleHoldMode = payload.titleHoldMode;
      if (payload.titleHoldSeconds !== undefined) state.titleHoldSeconds = payload.titleHoldSeconds;
      if (payload.titlePosition) state.titlePosition = payload.titlePosition;
      if (payload.titleScalePercent !== undefined) state.titleScalePercent = payload.titleScalePercent;
      if (payload.titlePhase !== undefined) state.titlePhase = payload.titlePhase;
      if (payload.titlePlayNonce !== undefined) state.titlePlayNonce = payload.titlePlayNonce;
      if (payload.titleCloseAt !== undefined) state.titleCloseAt = payload.titleCloseAt;
      // Overlay self-close safety net (even if Control tab is throttled in background!)
      const isOvPage = (new URLSearchParams(window.location.search).get('mode') || '').toLowerCase() === 'overlay';
      if (window._ovMtAutoCloseTimer && (!state.mediaIsLive || state.mediaType !== 'title' || !(state.titleCloseAt > 0))) {
        clearTimeout(window._ovMtAutoCloseTimer);
        window._ovMtAutoCloseTimer = null;
      }
      if (!state.mediaIsLive || state.mediaType !== 'title') {
        state.titlePhase = 'idle';
      }
      if (isOvPage && state.mediaType === 'title' && state.titleCloseAt > 0 && state.mediaIsLive) {
        const msLeft = state.titleCloseAt - Date.now();
        if (window._ovMtAutoCloseTimer) clearTimeout(window._ovMtAutoCloseTimer);
        window._ovMtAutoCloseTimer = setTimeout(() => {
          if (state.mediaType === 'title' && state.titleCloseAt > 0 && Date.now() >= state.titleCloseAt - 100) {
            state.titlePhase = 'closing';
            renderStagePreview();
            setTimeout(() => {
              state.titlePhase = 'idle';
              state.mediaIsLive = false;
              state.titleCloseAt = 0;
              renderStagePreview();
            }, 860);
          }
        }, Math.max(0, msLeft));
      }
      state.lyricsIsLive = Boolean(payload.lyricsIsLive);
      state.lyricsClearText = Boolean(payload.lyricsClearText);
      state.lyricsMode = payload.lyricsMode || state.lyricsMode || 'full_screen';
      if (payload.lyricsSongId !== undefined) state.lyricsSongId = payload.lyricsSongId;
      if (typeof payload.lyricsSlideIdx === 'number') state.lyricsSlideIdx = payload.lyricsSlideIdx;
      if (payload.lyricsTitle !== undefined) state.lyricsTitle = payload.lyricsTitle;
      if (payload.lyricsSongNum !== undefined) state.lyricsSongNum = payload.lyricsSongNum;
      if (payload.lyricsSection !== undefined) state.lyricsSection = payload.lyricsSection;
      if (payload.lyricsText !== undefined) state.lyricsText = payload.lyricsText;
      if (payload.lyricsNextLine !== undefined) state.lyricsNextLine = payload.lyricsNextLine;
      if (payload.lyricsLang) state.lyricsLang = payload.lyricsLang;
      if (payload.lyricsShowHeader !== undefined) state.lyricsShowHeader = Boolean(payload.lyricsShowHeader);
      if (payload.lyricsShowNextCue !== undefined) state.lyricsShowNextCue = Boolean(payload.lyricsShowNextCue);
      if (payload.lyricsStripChords !== undefined) state.lyricsStripChords = Boolean(payload.lyricsStripChords);
      if (payload.lyricsHideRepeatCues !== undefined) state.lyricsHideRepeatCues = Boolean(payload.lyricsHideRepeatCues);
      if (payload.lyricsAlign) state.lyricsAlign = payload.lyricsAlign;
      if (payload.lyricsScalePercent) state.lyricsScalePercent = payload.lyricsScalePercent;
      if (payload.lyricsFontFamily) state.lyricsFontFamily = payload.lyricsFontFamily;
      if (payload.lyricsHeroFontFamily) state.lyricsHeroFontFamily = payload.lyricsHeroFontFamily;
      if (payload.lyricsTextEffect) state.lyricsTextEffect = payload.lyricsTextEffect;
      if (payload.lyricsEditorialDual !== undefined) state.lyricsEditorialDual = Boolean(payload.lyricsEditorialDual);
      if (payload.typoAutoFit !== undefined) state.typoAutoFit = Boolean(payload.typoAutoFit);
      if (payload.typoSafeMargin !== undefined) state.typoSafeMargin = payload.typoSafeMargin;
      if (payload.typoLineHeight !== undefined) state.typoLineHeight = payload.typoLineHeight;
      if (payload.typoTracking !== undefined) state.typoTracking = payload.typoTracking;
      if (payload.lyricsLtStyle) state.lyricsLtStyle = payload.lyricsLtStyle;
      if (payload.lyricsLtMaxLines) state.lyricsLtMaxLines = payload.lyricsLtMaxLines;
      if (typeof payload.lyricsSubStepIdx === 'number') state.lyricsSubStepIdx = payload.lyricsSubStepIdx;
      if (payload.lyricsDensityMode) state.lyricsDensityMode = payload.lyricsDensityMode;
      if (payload.lyricsSectionBadgeMode) state.lyricsSectionBadgeMode = payload.lyricsSectionBadgeMode;
      if (payload.lyricsShowRepeatBadges !== undefined) state.lyricsShowRepeatBadges = Boolean(payload.lyricsShowRepeatBadges);
      if (payload.lyricsShowProgressStrip !== undefined) state.lyricsShowProgressStrip = Boolean(payload.lyricsShowProgressStrip);
      if (payload.lyricsShowBilingual !== undefined) state.lyricsShowBilingual = Boolean(payload.lyricsShowBilingual);
      if (payload.lyricsStageShowChords !== undefined) state.lyricsStageShowChords = Boolean(payload.lyricsStageShowChords);
      if (payload.bibleAutoPaginate !== undefined) state.bibleAutoPaginate = Boolean(payload.bibleAutoPaginate);
      if (typeof payload.biblePageIndex === 'number') state.biblePageIndex = payload.biblePageIndex;
      if (typeof payload.bibleVersesPerPage === 'number') state.bibleVersesPerPage = payload.bibleVersesPerPage;
      if (payload.liveVerseTextKey !== undefined) state.liveVerseTextKey = payload.liveVerseTextKey;
      if (payload.liveVerseTextTe !== undefined) state.liveVerseTextTe = payload.liveVerseTextTe;
      if (payload.liveVerseTextEn !== undefined) state.liveVerseTextEn = payload.liveVerseTextEn;
      const hasInlineSyncedVerse = Boolean(state.liveVerseTextKey && (state.liveVerseTextTe || state.liveVerseTextEn));
      if (!hasInlineSyncedVerse && (!memoryBibleBooksCache.te[state.bookId] || !memoryBibleBooksCache.en[state.bookId])) {
        ensureBookLoaded(state.bookId).then(() => {
          renderStagePreview();
        });
      }
      renderStagePreview();
    }

    function enableFullscreenOverlayMode(showExitBtn) {
      document.body.classList.add('obs-overlay-mode');
      document.getElementById('appRoot').classList.add('hidden');
      const ovRoot = document.getElementById('pureOverlayRoot');
      const ovAnchor = document.getElementById('pureOverlayAnchor');
      ovRoot.classList.remove('hidden');
      if (ovRoot && ovAnchor && window.VakyaCastV2?.virtualStage) {
        window.VakyaCastV2.virtualStage.registerVirtualStage(ovRoot, ovAnchor, 'contain');
      }
      if (showExitBtn) {
        document.getElementById('btnExitOverlayTest').classList.remove('hidden');
      }
      renderStagePreview();
    }

    function disableFullscreenOverlayMode() {
      document.body.classList.remove('obs-overlay-mode');
      document.getElementById('pureOverlayRoot').classList.add('hidden');
      document.getElementById('btnExitOverlayTest').classList.add('hidden');
      document.getElementById('appRoot').classList.remove('hidden');
      // Yield one frame so #vcStudioBootLoader paints immediately & Chrome NEVER triggers "Page Unresponsive"
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => {
          if (typeof setBootStatus === 'function') setBootStatus('Preparing live stage & controls…');
          setTimeout(() => {
            renderAll();
            if (typeof dismissStudioBootLoader === 'function') dismissStudioBootLoader();
          }, 0);
        });
      } else {
        renderAll();
        if (typeof dismissStudioBootLoader === 'function') dismissStudioBootLoader();
      }
    }

    window.addEventListener('DOMContentLoaded', initApp);
