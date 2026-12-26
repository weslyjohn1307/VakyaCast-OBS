/* ============================================================================
 * VakyaCast v2 Multi-Verse Scripture Auto-Pagination Engine
 * Splits long ranges (e.g., John 15:1-12) into commanding 2-verse or
 * character-balanced broadcast pages so TV viewers read at 48-64vu!
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};

  function paginateVerseRange(versesArray, opts = {}) {
    if (!Array.isArray(versesArray) || versesArray.length <= 1) {
      return {
        pages: [versesArray || []],
        totalPages: 1,
        activePageIdx: 0,
        activeVerses: versesArray || [],
        isPaginated: false,
        pageBadge: ''
      };
    }

    const enabled = opts.enabled !== false;
    const perPage = Math.max(1, Math.min(6, Number(opts.versesPerPage) || 2));
    const maxChars = Math.max(180, Number(opts.maxCharsPerPage) || 340);

    if (!enabled) {
      return {
        pages: [versesArray],
        totalPages: 1,
        activePageIdx: 0,
        activeVerses: versesArray,
        isPaginated: false,
        pageBadge: ''
      };
    }

    const pages = [];
    let current = [];
    let currentChars = 0;

    for (const v of versesArray) {
      const textLen = String(v?.te || v?.text || '').length + String(v?.en || '').length * 0.45;
      const wouldExceedCount = current.length >= perPage;
      const wouldExceedChars = current.length > 0 && (currentChars + textLen) > maxChars;
      if (wouldExceedCount || wouldExceedChars) {
        pages.push(current);
        current = [v];
        currentChars = textLen;
      } else {
        current.push(v);
        currentChars += textLen;
      }
    }
    if (current.length) pages.push(current);

    const safeIdx = Math.max(0, Math.min(pages.length - 1, Number(opts.pageIndex) || 0));
    const activeVerses = pages[safeIdx];
    const isPaginated = pages.length > 1;
    const pageBadge = isPaginated ? `${safeIdx + 1}/${pages.length}` : '';

    return {
      pages,
      totalPages: pages.length,
      activePageIdx: safeIdx,
      activeVerses,
      isPaginated,
      pageBadge
    };
  }

  V2.biblePager = {
    paginateVerseRange
  };
})(typeof window !== 'undefined' ? window : globalThis);
