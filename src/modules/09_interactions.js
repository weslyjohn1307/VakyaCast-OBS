    // ============================================================================
    // 7. INTERACTION CONTROLLERS & SHORTCUT ACTIONS
    // ============================================================================
    function showToast(msg) {
      const el = document.getElementById('toastNotification');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('opacity-0');
      el.classList.add('opacity-100');
      clearTimeout(el._hideTimeout);
      el._hideTimeout = setTimeout(() => {
        el.classList.remove('opacity-100');
        el.classList.add('opacity-0');
      }, 2200);
    }

    function selectBook(bookId) {
      state.bookId = bookId;
      state.chapter = 1;
      state.wholeChapter = true;
      state.verseStart = null;
      state.verseEnd = null;
      state.customOverride = '';
      state.awaitingRangeSecondClick = false;
      state.selectedTeWordIndices = [];
      state.selectedEnWordIndices = [];
      state.activeClauseIndex = -1;
      state.biblePageIndex = 0;
      renderAll();
    }

    function selectChapter(ch) {
      const book = getBookById(state.bookId);
      const maxCh = book.verses.length;
      state.chapter = Math.min(Math.max(1, ch), maxCh);
      // Selecting a chapter immediately prepares Whole Chapter presentation (e.g., యోహాను సువార్త 12వ అధ్యాయము)
      // without requiring the user to pick a verse unless they click a verse next!
      state.wholeChapter = true;
      state.verseStart = null;
      state.verseEnd = null;
      state.customOverride = '';
      state.awaitingRangeSecondClick = false;
      state.biblePageIndex = 0;
      if (state.instantLiveOnPick) {
        presentLive();
      } else {
        renderAll();
      }
    }

    function activateWholeChapterMode(toggleIfActive = false) {
      if (toggleIfActive && state.wholeChapter) {
        state.wholeChapter = false;
        state.verseStart = state.verseStart || 1;
        state.verseEnd = null;
      } else {
        state.wholeChapter = true;
        state.verseStart = null;
        state.verseEnd = null;
      }
      state.customOverride = '';
      state.awaitingRangeSecondClick = false;
      state.biblePageIndex = 0;
      if (state.isLive || state.instantLiveOnPick) {
        presentLive();
      } else {
        renderAll();
      }
    }

    function handleVerseCellClick(v, isShiftHeld) {
      state.customOverride = '';
      state.biblePageIndex = 0;
      const wasWholeChapter = state.wholeChapter;
      state.wholeChapter = false;

      if (!wasWholeChapter && isShiftHeld && state.verseStart && v > state.verseStart) {
        state.verseEnd = v;
        state.awaitingRangeSecondClick = false;
      } else if (state.rangeClickMode) {
        if (wasWholeChapter || !state.awaitingRangeSecondClick || !state.verseStart) {
          state.verseStart = v;
          state.verseEnd = null;
          state.awaitingRangeSecondClick = true;
        } else {
          if (v > state.verseStart) {
            state.verseEnd = v;
          } else {
            state.verseStart = v;
            state.verseEnd = null;
          }
          state.awaitingRangeSecondClick = false;
        }
      } else {
        state.verseStart = v;
        state.verseEnd = null;
      }

      if (state.instantLiveOnPick) {
        presentLive();
      } else {
        renderAll();
      }
    }

    function stepVerse(delta) {
      const wasSyncedLive = state.isLive && isStagedMatchingLive();
      const book = getBookById(state.bookId);
      if (state.wholeChapter) {
        const maxCh = book.verses.length;
        state.chapter = Math.min(Math.max(1, state.chapter + delta), maxCh);
        state.customOverride = '';
        if (wasSyncedLive) state.liveProgram = snapshotStagedProgram();
        renderAll();
        return;
      }
      const maxV = book.verses[state.chapter - 1] || 50;
      const baseV = state.verseStart || 1;
      const nextV = Math.min(Math.max(1, baseV + delta), maxV);
      state.verseStart = nextV;
      state.verseEnd = null;
      state.customOverride = '';
      state.biblePageIndex = 0;
      if (wasSyncedLive) state.liveProgram = snapshotStagedProgram();
      renderAll();
    }

    function stepRangeEnd(delta) {
      const wasSyncedLive = state.isLive && isStagedMatchingLive();
      const book = getBookById(state.bookId);
      const maxV = book.verses[state.chapter - 1] || 50;
      if (state.wholeChapter || !state.verseStart) {
        state.wholeChapter = false;
        state.verseStart = 1;
      }
      const currentEnd = state.verseEnd ? state.verseEnd : state.verseStart;
      const nextEnd = Math.min(Math.max(state.verseStart, currentEnd + delta), maxV);
      state.verseEnd = nextEnd > state.verseStart ? nextEnd : null;
      state.customOverride = '';
      state.biblePageIndex = 0;
      if (wasSyncedLive) state.liveProgram = snapshotStagedProgram();
      renderAll();
    }

    function clearAutoHideTimers() {
      if (autoHideTimerId) {
        clearTimeout(autoHideTimerId);
        autoHideTimerId = null;
      }
      if (countdownIntervalId) {
        clearInterval(countdownIntervalId);
        countdownIntervalId = null;
      }
      const badge = document.getElementById('autoHideCountdownBadge');
      if (badge) badge.classList.add('hidden');
    }

    function startAutoHideIfConfigured() {
      clearAutoHideTimers();
      if (!state.isLive || !state.autoHideSeconds || state.autoHideSeconds <= 0) return;

      remainingSeconds = state.autoHideSeconds;
      const badge = document.getElementById('autoHideCountdownBadge');
      if (badge) {
        badge.classList.remove('hidden');
        badge.textContent = `Auto-hide: ${remainingSeconds}s`;
      }

      countdownIntervalId = setInterval(() => {
        remainingSeconds -= 1;
        if (badge && remainingSeconds > 0) {
          badge.textContent = `Auto-hide: ${remainingSeconds}s`;
        }
      }, 1000);

      autoHideTimerId = setTimeout(() => {
        hideLowerThird();
      }, state.autoHideSeconds * 1000);
    }

    function presentLive() {
      if (window.__vcStudioBootReady !== true) return;
      // Declarative RulesEngine Mutual Exclusion (allows Bible LT + Media Split simultaneously; auto-hides conflicting surfaces!)
      const pm = state.presentationMode || 'lower_third';
      const targetSurface = pm === 'lower_third' ? 'bible_lt' : 'bible_fs';
      if (window.VakyaCastV2?.store) {
        window.VakyaCastV2.store.dispatch('ON_AIR_TRANSITION', { surface: targetSurface }, state);
        if (!state.mediaIsLive) stopMessageTitleHard();
      } else {
        stopMessageTitleHard();
        state.mediaIsLive = false;
        state.lyricsIsLive = false;
        state.isLive = true;
      }
      state.liveProgram = snapshotStagedProgram();
      // BROADCAST & OBS SCENE SWITCH FIRST (0ms head start before rebuilding 66 books / chapter feed / preview DOM!)
      broadcastStateToOverlays();
      if (state.presentationMode === 'scene_overlay' && state.obsBibleAutoSwitch && typeof obsWsConnected !== 'undefined' && obsWsConnected) {
        const bibleScene = (state.obsBibleScene || state.obsPictureScene || 'Book Overlay').trim();
        if (bibleScene && typeof obsSwitchToScene === 'function') obsSwitchToScene(bibleScene);
      }
      const top = state.history[0];
      if (!top || top.bookId !== state.bookId || top.chapter !== state.chapter || Boolean(top.wholeChapter) !== Boolean(state.wholeChapter) || top.verseStart !== state.verseStart || top.verseEnd !== state.verseEnd) {
        state.history.unshift({
          bookId: state.bookId,
          chapter: state.chapter,
          verseStart: state.verseStart,
          verseEnd: state.verseEnd,
          wholeChapter: Boolean(state.wholeChapter),
          presentedAt: Date.now()
        });
        if (state.history.length > 40) state.history.pop();
        savePersistedHistory();
      }
      startAutoHideIfConfigured();
      renderAll._skipBroadcastOnce = true;
      renderAll();
      showToast(`ON AIR: ${(state.customOverride || getFormattedCitation())}`);
    }

    let _lastHidePressTs = 0;
    function hideLowerThird() {
      const wasLiveBible = Boolean(state.isLive);
      const wasSceneOverlay = wasLiveBible && state.presentationMode === 'scene_overlay';
      const now = Date.now();
      const isInstantPanic = (now - _lastHidePressTs) < 450;
      _lastHidePressTs = now;
      const switchBackIfScene = () => {
        if (wasSceneOverlay && state.obsBibleAutoSwitch && typeof obsWsConnected !== 'undefined' && obsWsConnected) {
          const camScene = (state.obsCameraScene || 'Center Stage').trim();
          if (camScene && typeof obsSwitchToScene === 'function') obsSwitchToScene(camScene);
        }
      };
      let alreadyBroadcasted = false;
      const commitHide = () => {
        if (!alreadyBroadcasted) {
          state.isLive = false;
          state.liveProgram = null;
          clearAutoHideTimers();
          alreadyBroadcasted = true;
          broadcastStateToOverlays();
          switchBackIfScene();
        }
        renderAll._skipBroadcastOnce = true;
        renderAll();
        if (wasLiveBible && !state.isLive) showToast('Bible Hidden (OFF AIR)');
      };
      const ltNode = document.querySelector('#previewVirtual1080Stage .lt-wrapper.lt-visible');
      if (wasLiveBible && ltNode && window.VakyaCastV2?.compositor?.fadeOutAndClear && !isInstantPanic) {
        // Tell OBS to hide & switch back immediately while Studio preview fades out smoothly
        state.isLive = false;
        state.liveProgram = null;
        alreadyBroadcasted = true;
        broadcastStateToOverlays();
        switchBackIfScene();
        window.VakyaCastV2.compositor.fadeOutAndClear(ltNode, commitHide, 180, false);
      } else {
        commitHide();
      }
    }

    function toggleLiveState() {
      if (state.isLive) {
        hideLowerThird();
      } else {
        presentLive();
      }
    }

    function addCurrentToQueue() {
      state.queue.push({
        bookId: state.bookId,
        chapter: state.chapter,
        verseStart: state.verseStart,
        verseEnd: state.verseEnd,
        wholeChapter: Boolean(state.wholeChapter)
      });
      safeSetStorage(STORAGE_KEY_QUEUE, state.queue);
      renderQueueAndHistory();
      showToast(`Added ${getFormattedCitation()} to Queue`);
    }

    function fireQueueSlot(idx) {
      const item = state.queue[idx];
      if (!item) return;
      state.bookId = item.bookId;
      state.chapter = item.chapter;
      state.verseStart = item.verseStart;
      state.verseEnd = item.verseEnd;
      state.wholeChapter = Boolean(item.wholeChapter || !item.verseStart);
      state.customOverride = '';
      state.biblePageIndex = 0;
      presentLive();
    }
