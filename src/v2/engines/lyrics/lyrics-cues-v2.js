/* ============================================================================
 * VakyaCast v2 Worship Lyrics Cue, Section, Repeat & Paging Engine
 * - Native Telugu & English section labels (పల్లవి, అనుపల్లవి, చరణం / Chorus, Verse)
 * - Structured repeat/return badges ((2), (x3), ||ఈలాటిదా|| -> ↻ ×2 / ↩ ఈలాటిదా)
 * - Bilingual / Transliteration dual-line splitting (" ||| " or " // ")
 * - Dynamic 2L / 4L / Auto stanza sub-paging without lonely 1-line orphan tails
 * - Sequence-accurate Next-Line Lookahead & progress strip
 * ============================================================================ */
(function (global) {
  'use strict';

  const V2 = global.VakyaCastV2 = global.VakyaCastV2 || {};

  function getSectionLabel(rawLbl, isTelugu) {
    const clean = String(rawLbl || '').replace(/\.$/, '').trim().toUpperCase();
    if (!clean) return '';
    const m = clean.match(/^([A-Z]+)(\d*)$/);
    const code = m ? m[1] : clean;
    const num = m && m[2] ? m[2] : '';

    if (isTelugu) {
      if (code === 'C' || code === 'CHORUS') return num && num !== '1' ? `పల్లవి ${num}` : 'పల్లవి';
      if (code === 'P' || code === 'AP') return 'అనుపల్లవి';
      if (code === 'V' || code === 'VERSE') return num ? `చరణం ${num}` : 'చరణం';
      if (code === 'R' || code === 'REFRAIN') return 'పల్లవి';
      if (code === 'B' || code === 'BRIDGE') return num ? `బ్రిడ్జ్ ${num}` : 'బ్రిడ్జ్';
      if (code === 'T' || code === 'TAG') return 'ట్యాగ్';
      if (code === 'I' || code === 'INTRO') return 'ప్రారంభం';
      if (code === 'O' || code === 'OUTRO') return 'ముగింపు';
    } else {
      if (code === 'C' || code === 'CHORUS') return num && num !== '1' ? `Chorus ${num}` : 'Chorus';
      if (code === 'P' || code === 'AP') return 'Pre-Chorus';
      if (code === 'V' || code === 'VERSE') return num ? `Verse ${num}` : 'Verse';
      if (code === 'R' || code === 'REFRAIN') return 'Refrain';
      if (code === 'B' || code === 'BRIDGE') return num ? `Bridge ${num}` : 'Bridge';
      if (code === 'T' || code === 'TAG') return num ? `Tag ${num}` : 'Tag';
      if (code === 'I' || code === 'INTRO') return 'Intro';
      if (code === 'O' || code === 'OUTRO') return 'Outro';
    }
    return clean;
  }

  /**
   * Parses a single lyric line into clean display text + optional secondary
   * transliteration/translation + structured repeat/return musical badges.
   */
  function parseLineWithCues(rawLine, opts = {}) {
    let text = String(rawLine || '').trim();
    const badges = [];
    let secondary = '';

    // 1. Optional bilingual/transliteration split: "Primary ||| Secondary" or "Primary // Secondary"
    const biMatch = text.match(/^(.*?)\s*(?:\|\|\||\/\/)\s*(.+)$/);
    if (biMatch) {
      text = biMatch[1].trim();
      secondary = biMatch[2].trim();
    }

    // 2. Extract structured return-to-chorus cue: ||ఈలాటిదా||
    const retMatches = text.match(/\|\|([^|\n]{1,42})\|\|/g);
    if (retMatches) {
      retMatches.forEach((tok) => {
        const inner = tok.replace(/\|\|/g, '').trim();
        if (inner && opts.showRepeatBadges !== false && !opts.hideRepeatCues) {
          badges.push({ type: 'return', label: `↩ ${inner}` });
        }
      });
      text = text.replace(/\|\|[^|\n]{1,42}\|\|/g, '').trim();
    }

    // 3. Extract repeat count cue: (2), (x2), (×3), [2]
    const repMatch = text.match(/[\(\[]\s*[x×]?\s*(\d{1,2})\s*[\)\]]\s*$/i);
    if (repMatch) {
      const count = parseInt(repMatch[1], 10);
      if (count >= 2 && count <= 12 && opts.showRepeatBadges !== false && !opts.hideRepeatCues) {
        badges.push({ type: 'repeat', label: `↻ ×${count}` });
      }
      text = text.slice(0, repMatch.index).trim();
    }

    // 4. Optional ChordPro stripping for congregation display
    if (opts.stripChords !== false) {
      text = text.replace(/\[[A-G][^\]]{0,10}\]/g, '').replace(/[ \t]{2,}/g, ' ').trim();
    }

    return { text, secondary, badges };
  }

  /**
   * Splits a stanza cleanly according to live density mode:
   *  - '2l': max 2 lines per slide (balanced so 3 lines -> 2 + 1? No, keep 3 as 2+1 only when strictly 2l)
   *  - '4l': max 4 lines per slide (balances 5 lines as 3 + 2 instead of 4 + 1!)
   *  - 'auto': returns full stanza unless > 5 lines (splits evenly)
   */
  function chunkByDensity(rawText, densityMode = 'auto') {
    const lines = String(rawText || '').split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return [[]];

    if (densityMode === '2l') {
      if (lines.length <= 2) return [lines];
      const out = [];
      for (let i = 0; i < lines.length; i += 2) out.push(lines.slice(i, i + 2));
      return out;
    }

    if (densityMode === '4l') {
      if (lines.length <= 4) return [lines];
      if (lines.length === 5) return [lines.slice(0, 3), lines.slice(3)];
      const out = [];
      for (let i = 0; i < lines.length; i += 4) out.push(lines.slice(i, i + 4));
      return out;
    }

    // Auto: keep natural stanza <= 5 lines; gracefully halve 6+ line stanzas
    if (lines.length <= 5) return [lines];
    const mid = Math.ceil(lines.length / 2);
    return [lines.slice(0, mid), lines.slice(mid)];
  }

  /**
   * Builds a sequence-aware progress strip for the active song.
   */
  function buildProgressMeta(songSlides, currentSlideIdx, sequenceArr) {
    if (!Array.isArray(songSlides) || !songSlides.length) return { items: [], isLast: true, nextLabel: '' };
    const order = (Array.isArray(sequenceArr) && sequenceArr.length)
      ? sequenceArr.filter(i => i >= 0 && i < songSlides.length)
      : songSlides.map((_, i) => i);

    const pos = Math.max(0, order.indexOf(currentSlideIdx));
    const items = order.map((slideIdx, idx) => ({
      slideIdx,
      label: (songSlides[slideIdx]?.label || `S${slideIdx + 1}`).replace(/\.$/, ''),
      active: idx === pos
    }));
    const isLast = pos >= order.length - 1;
    const nextSlide = !isLast ? songSlides[order[pos + 1]] : null;
    return {
      items,
      position: pos,
      total: order.length,
      isLast,
      nextSlide
    };
  }

  /**
   * Converts inline ChordPro `[G]Word [D/F#]line` into stacked HTML for ?mode=stage.
   */
  function renderChordProHtml(rawLine, escapeFn) {
    const esc = typeof escapeFn === 'function' ? escapeFn : (s) => String(s || '');
    const tokens = String(rawLine || '').split(/(\[[A-G][^\]]{0,10}\])/g);
    let out = '';
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (/^\[[A-G][^\]]{0,10}\]$/.test(t)) {
        const chord = t.slice(1, -1);
        const nextText = (tokens[i + 1] && !/^\[/.test(tokens[i + 1])) ? tokens[++i] : '\u00A0';
        const chunk = nextText.slice(0, 6);
        const rest = nextText.slice(6);
        out += `<span class="vc-chord-pair"><sup class="vc-chord-tag">${esc(chord)}</sup><span>${esc(chunk)}</span></span>${esc(rest)}`;
      } else {
        out += esc(t);
      }
    }
    return out;
  }

  V2.lyricsCues = {
    getSectionLabel,
    parseLineWithCues,
    chunkByDensity,
    buildProgressMeta,
    renderChordProHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
