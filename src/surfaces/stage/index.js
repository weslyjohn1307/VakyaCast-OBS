/**
 * VakyaCast Surface — Rear Stage Confidence Monitor (?mode=stage) (src/surfaces/stage/index.js)
 * Exclusively owns worship-band arrangement pills (C1 V1 V2), Next Cue band, ChordPro & Clock.
 */
import { escapeHtml } from '../../core/dom-guards.js';
import { getSectionLabel, buildProgressMeta, renderChordProHtml } from '../../features/lyrics/index.js';
import { paginateVerseRange } from '../../features/bible/index.js';

let clockTimer = null;

function ensureStageMount() {
  let root = document.getElementById('vcStageConfidenceRoot');
  if (root) return root;
  root = document.createElement('div');
  root.id = 'vcStageConfidenceRoot';
  root.className = 'vc-stage-confidence-root';
  document.body.appendChild(root);
  return root;
}

export function createStageConfidenceApi(getV2) {
  function renderStageConfidence(renderState) {
    const V2 = typeof getV2 === 'function' ? getV2() : {};
    const root = ensureStageMount();
    const s = renderState || {};
    const isLiveLyrics = Boolean(s.lyricsIsLive);
    const isLiveBible = Boolean(s.isLive);
    const isTelugu = isLiveLyrics
      ? (s.lyricsLang === 'te' || /[\u0C00-\u0C7F]/.test(s.lyricsText || ''))
      : (s.lang === 'te' || s.lang === 'te_full');

    const clockStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    let topTitle = 'STANDBY';
    let badgeText = '';
    let mainHtml = '<div class="vc-stage-idle">Ready for Program</div>';
    let nextHtml = '';

    if (isLiveLyrics) {
      topTitle = `${s.lyricsSongNum ? '#' + s.lyricsSongNum + ' ' : ''}${s.lyricsTitle || 'Worship Song'}`;
      badgeText = getSectionLabel(s.lyricsSlideLabel || '', isTelugu) || (s.lyricsSlideLabel || '');
      const rawLines = String(s.lyricsText || '').split('\n').map((l) => l.trim()).filter(Boolean);
      mainHtml = rawLines.map((ln) => {
        const lineBody = s.lyricsStageShowChords !== false
          ? renderChordProHtml(ln, escapeHtml)
          : escapeHtml(ln.replace(/\[[A-G][^\]]{0,10}\]/g, ''));
        return `<div class="vc-stage-line ${isTelugu ? 'vc-stage-te' : ''}">${lineBody}</div>`;
      }).join('');

      const nextRaw = String(s.lyricsNextLine || '').trim();
      let stageStripHtml = '';
      const lookupSong = typeof V2.getLyricsSongById === 'function' ? V2.getLyricsSongById : null;
      if (lookupSong && s.lyricsSongId) {
        const songObj = lookupSong(s.lyricsSongId);
        if (songObj && Array.isArray(songObj.slides) && songObj.slides.length > 1) {
          const pMeta = buildProgressMeta(songObj.slides, s.lyricsSlideIdx || 0, songObj.sequence);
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
            stageStripHtml = `<div class="vc-lyric-progress-strip" style="margin-top:12px;">${collapsed.map((it) => `<span class="vc-lyric-prog-item ${it.active ? 'active' : ''}">${escapeHtml(it.label)}</span>`).join('')}</div>`;
          }
        }
      }
      nextHtml = (nextRaw
        ? `<div class="vc-stage-next-lbl">NEXT</div><div class="vc-stage-next-txt ${isTelugu ? 'vc-stage-te' : ''}">${escapeHtml(nextRaw.replace(/\[[A-G][^\]]{0,10}\]/g, ''))}</div>`
        : '<div class="vc-stage-next-lbl">END OF SONG</div>') + stageStripHtml;
    } else if (isLiveBible) {
      const refText = (typeof globalThis.getFormattedCitation === 'function')
        ? globalThis.getFormattedCitation(s.bookId, s.chapter, s.verseStart, s.verseEnd, s.lang, s.wholeChapter)
        : `Book ${s.bookId} ${s.chapter}:${s.verseStart || ''}`;
      badgeText = 'SCRIPTURE ON AIR';
      const getTxt = typeof V2.getVerseText === 'function' ? V2.getVerseText : (typeof globalThis.getCombinedVerseText === 'function' ? globalThis.getCombinedVerseText : null);
      let vs = s.verseStart;
      let ve = s.verseEnd;
      let pageLabel = '';
      if (!s.wholeChapter && s.verseStart && s.verseEnd && s.verseEnd > s.verseStart && s.bibleAutoPaginate !== false && getTxt) {
        const objs = [];
        for (let vn = s.verseStart; vn <= s.verseEnd; vn++) {
          objs.push({
            num: vn,
            te: getTxt(s.bookId, s.chapter, vn, vn, false, 'te') || '',
            en: getTxt(s.bookId, s.chapter, vn, vn, false, 'en') || ''
          });
        }
        const paged = paginateVerseRange(objs, {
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
      const bodyTxt = getTxt ? getTxt(s.bookId, s.chapter, vs, ve, s.wholeChapter, isTelugu ? 'te' : 'en') : '';
      topTitle = refText + pageLabel;
      mainHtml = `<div class="vc-stage-line vc-stage-bible ${isTelugu ? 'vc-stage-te' : ''}">${escapeHtml(bodyTxt || refText)}</div>`;
      nextHtml = `<div class="vc-stage-next-lbl">${pageLabel ? 'PAGINATED — LIVE PROGRAM' : 'LIVE PROGRAM'}</div>`;
    }

    root.innerHTML = `
      <div class="vc-stage-topbar">
        <div class="vc-stage-meta">
          <span class="vc-stage-dot ${isLiveLyrics || isLiveBible ? 'live' : ''}"></span>
          <span class="vc-stage-title">${escapeHtml(topTitle)}</span>
          ${badgeText ? `<span class="vc-stage-pill">${escapeHtml(badgeText)}</span>` : ''}
        </div>
        <div class="vc-stage-clock vc-tabular">${clockStr}</div>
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

    const tick = () => renderStageConfidence(typeof getStateFn === 'function' ? getStateFn() : globalThis.state);
    tick();
    if (clockTimer) clearInterval(clockTimer);
    clockTimer = setInterval(tick, 1000);
  }

  return { renderStageConfidence, startStageConfidenceMode };
}
