/* ============================================================================
 * VakyaCast v2 Rear Stage Confidence Display (?mode=stage)
 * Dedicated high-contrast pitch-black monitor for worship leaders & bands:
 *  - Huge current slide + optional inline ChordPro chords above syllables
 *  - Warm amber Next Slide lookahead
 *  - Live song title, key badge, section pill, and tabular clock
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};
  let clockTimer = null;

  function escapeSimple(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function ensureStageMount() {
    let root = document.getElementById('vcStageConfidenceRoot');
    if (root) return root;
    root = document.createElement('div');
    root.id = 'vcStageConfidenceRoot';
    root.className = 'vc-stage-confidence-root';
    document.body.appendChild(root);
    return root;
  }

  function renderStageConfidence(renderState) {
    const root = ensureStageMount();
    const s = renderState || {};
    const isLiveLyrics = Boolean(s.lyricsIsLive);
    const isLiveBible = Boolean(s.isLive);
    const isTelugu = isLiveLyrics
      ? (s.lyricsLang === 'te' || /[\u0C00-\u0C7F]/.test(s.lyricsText || ''))
      : (s.lang === 'te' || s.lang === 'te_full');

    const now = new Date();
    const clockStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    let topTitle = 'STANDBY';
    let badgeText = '';
    let mainHtml = '<div class="vc-stage-idle">Ready for Program</div>';
    let nextHtml = '';

    if (isLiveLyrics) {
      topTitle = `${s.lyricsSongNum ? '#' + s.lyricsSongNum + ' ' : ''}${s.lyricsTitle || 'Worship Song'}`;
      badgeText = V2.lyricsCues ? V2.lyricsCues.getSectionLabel(s.lyricsSlideLabel || '', isTelugu) : (s.lyricsSlideLabel || '');
      const rawLines = String(s.lyricsText || '').split('\n').map(l => l.trim()).filter(Boolean);
      mainHtml = rawLines.map((ln) => {
        const lineBody = (s.lyricsStageShowChords !== false && V2.lyricsCues)
          ? V2.lyricsCues.renderChordProHtml(ln, escapeSimple)
          : escapeSimple(ln.replace(/\[[A-G][^\]]{0,10}\]/g, ''));
        return `<div class="vc-stage-line ${isTelugu ? 'vc-stage-te' : ''}">${lineBody}</div>`;
      }).join('');
      const nextRaw = String(s.lyricsNextLine || '').trim();
      // Arrangement progress strip belongs HERE on Rear Stage Monitor (facing worship leader & band — NEVER audience TV!)
      let stageStripHtml = '';
      const lookupSong = typeof V2.getLyricsSongById === 'function' ? V2.getLyricsSongById : null;
      if (V2.lyricsCues && lookupSong && s.lyricsSongId) {
        const songObj = lookupSong(s.lyricsSongId);
        if (songObj && Array.isArray(songObj.slides) && songObj.slides.length > 1) {
          const pMeta = V2.lyricsCues.buildProgressMeta(songObj.slides, s.lyricsSlideIdx || 0, songObj.sequence);
          // Collapse duplicate split-stanza labels (V1 1/2 + V1 2/2 -> single V1 chip) so band sees clean song flow
          const collapsed = [];
          for (const it of pMeta.items) {
            const prev = collapsed[collapsed.length - 1];
            if (prev && prev.label === it.label) {
              if (it.active) prev.active = true;
            } else {
              collapsed.push({ label: it.label, active: it.active });
            }
          }
          if (collapsed.length > 1) {
            stageStripHtml = `<div class="vc-lyric-progress-strip" style="margin-top:12px;">${collapsed.map(it => `<span class="vc-lyric-prog-item ${it.active ? 'active' : ''}">${escapeSimple(it.label)}</span>`).join('')}</div>`;
          }
        }
      }
      nextHtml = (nextRaw
        ? `<div class="vc-stage-next-lbl">NEXT</div><div class="vc-stage-next-txt ${isTelugu ? 'vc-stage-te' : ''}">${escapeSimple(nextRaw.replace(/\[[A-G][^\]]{0,10}\]/g, ''))}</div>`
        : `<div class="vc-stage-next-lbl">END OF SONG</div>`) + stageStripHtml;
    } else if (isLiveBible) {
      const refText = (typeof global.getFormattedCitation === 'function')
        ? global.getFormattedCitation(s.bookId, s.chapter, s.verseStart, s.verseEnd, s.lang, s.wholeChapter)
        : `Book ${s.bookId} ${s.chapter}:${s.verseStart || ''}`;
      topTitle = refText;
      badgeText = 'SCRIPTURE ON AIR';
      const getTxt = typeof V2.getVerseText === 'function' ? V2.getVerseText : (typeof global.getCombinedVerseText === 'function' ? global.getCombinedVerseText : null);
      let vs = s.verseStart;
      let ve = s.verseEnd;
      let pageLabel = '';
      if (!s.wholeChapter && s.verseStart && s.verseEnd && s.verseEnd > s.verseStart && s.bibleAutoPaginate !== false && V2.biblePager && getTxt) {
        const objs = [];
        for (let vn = s.verseStart; vn <= s.verseEnd; vn++) {
          objs.push({
            num: vn,
            te: getTxt(s.bookId, s.chapter, vn, vn, false, 'te') || '',
            en: getTxt(s.bookId, s.chapter, vn, vn, false, 'en') || ''
          });
        }
        const paged = V2.biblePager.paginateVerseRange(objs, {
          enabled: true,
          versesPerPage: s.bibleVersesPerPage || 2,
          pageIndex: s.biblePageIndex || 0
        });
        if (paged.isPaginated && paged.activeVerses.length) {
          vs = paged.activeVerses[0].num;
          ve = paged.activeVerses[paged.activeVerses.length - 1].num;
          pageLabel = ` (${paged.pageBadge})`;
        }
      }
      const bodyTxt = getTxt
        ? getTxt(s.bookId, s.chapter, vs, ve, s.wholeChapter, isTelugu ? 'te' : 'en')
        : '';
      topTitle = refText + pageLabel;
      mainHtml = `<div class="vc-stage-line vc-stage-bible ${isTelugu ? 'vc-stage-te' : ''}">${escapeSimple(bodyTxt || refText)}</div>`;
      nextHtml = `<div class="vc-stage-next-lbl">${pageLabel ? 'PAGINATED — LIVE PROGRAM' : 'LIVE PROGRAM'}</div>`;
    }

    root.innerHTML = `
      <div class="vc-stage-topbar">
        <div class="vc-stage-meta">
          <span class="vc-stage-dot ${isLiveLyrics || isLiveBible ? 'live' : ''}"></span>
          <span class="vc-stage-title">${escapeSimple(topTitle)}</span>
          ${badgeText ? `<span class="vc-stage-pill">${escapeSimple(badgeText)}</span>` : ''}
        </div>
        <div class="vc-stage-clock">${clockStr}</div>
      </div>
      <div class="vc-stage-main">${mainHtml}</div>
      <div class="vc-stage-footer">${nextHtml}</div>
    `;
  }

  function startStageConfidenceMode(getStateFn) {
    document.body.classList.add('vc-stage-confidence-mode');
    const appRoot = document.getElementById('appRoot');
    if (appRoot) appRoot.classList.add('hidden');
    const pureRoot = document.getElementById('pureOverlayRoot');
    if (pureRoot) pureRoot.classList.add('hidden');

    const tick = () => renderStageConfidence(typeof getStateFn === 'function' ? getStateFn() : global.state);
    tick();
    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(tick, 1000);
  }

  V2.stageConfidence = {
    renderStageConfidence,
    startStageConfidenceMode
  };
})(typeof window !== 'undefined' ? window : globalThis);
