/**
 * VakyaCast Feature Slice — Worship Lyrics Cues, Section Labels & Paging (src/features/lyrics/index.js)
 */

export function getSectionLabel(rawLbl, isTelugu) {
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

export function parseLineWithCues(rawLine, opts = {}) {
  let text = String(rawLine || '').trim();
  const badges = [];
  let secondary = '';
  // M-08 / ADR-002: Stage-only cue badges MUST be explicit opt-in (NEVER default-on for Congregation TV!)
  const allowStageBadges = opts.showRepeatBadges === true && !opts.hideRepeatCues;

  const biMatch = text.match(/^(.*?)\s*(?:\|\|\||\/\/)\s*(.+)$/);
  if (biMatch) {
    text = biMatch[1].trim();
    secondary = biMatch[2].trim();
  }

  // Strip inline structural songbook headers like [BRIDGE], [CHORUS], [VERSE 1], [PRE-CHORUS], [INTRO], [OUTRO], [TAG]
  text = text.replace(/\[\s*(?:BRIDGE|CHORUS|PRE-?CHORUS|VERSE\s*\d*|INTRO|OUTRO|TAG|INTERLUDE|REFRAIN|PALLAVI|CHARANAM\s*\d*)\s*\]/gi, '').trim();

  const retMatches = text.match(/\|\|([^|\n]{1,42})\|\|/g);
  if (retMatches) {
    retMatches.forEach((tok) => {
      const inner = tok.replace(/\|\|/g, '').trim();
      if (inner && allowStageBadges) {
        badges.push({ type: 'return', label: `↩ ${inner}` });
      }
    });
    text = text.replace(/\|\|[^|\n]{1,42}\|\|/g, '').trim();
  }

  const repMatch = text.match(/[\(\[]\s*[x×]?\s*(\d{1,2})\s*[\)\]]\s*$/i);
  if (repMatch) {
    const count = parseInt(repMatch[1], 10);
    if (count >= 2 && count <= 12 && allowStageBadges) {
      badges.push({ type: 'repeat', label: `↻ ×${count}` });
    }
    text = text.slice(0, repMatch.index).trim();
  }

  if (opts.stripChords !== false) {
    text = text.replace(/\[[A-G][^\]]{0,10}\]/g, '').replace(/[ \t]{2,}/g, ' ').trim();
  }

  return { text, secondary, badges };
}

export function chunkByDensity(rawText, densityMode = 'auto') {
  const lines = String(rawText || '').split('\n').map((l) => l.trim()).filter(Boolean);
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

  if (lines.length <= 5) return [lines];
  const mid = Math.ceil(lines.length / 2);
  return [lines.slice(0, mid), lines.slice(mid)];
}

export function buildProgressMeta(songSlides, currentSlideIdx, sequenceArr) {
  if (!Array.isArray(songSlides) || !songSlides.length) return { items: [], isLast: true, nextLabel: '' };
  const order = (Array.isArray(sequenceArr) && sequenceArr.length)
    ? sequenceArr.filter((i) => i >= 0 && i < songSlides.length)
    : songSlides.map((_, i) => i);

  const pos = Math.max(0, order.indexOf(currentSlideIdx));
  const items = order.map((slideIdx, idx) => ({
    slideIdx,
    label: (songSlides[slideIdx]?.label || `S${slideIdx + 1}`).replace(/\.$/, ''),
    active: idx === pos
  }));
  const isLast = pos >= order.length - 1;
  const nextSlide = !isLast ? songSlides[order[pos + 1]] : null;
  return { items, position: pos, total: order.length, isLast, nextSlide };
}

export function renderChordProHtml(rawLine, escapeFn) {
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

export * from './kinetic.js';
export * from './overrides.js';

export const lyricsCuesApi = {
  getSectionLabel,
  parseLineWithCues,
  chunkByDensity,
  buildProgressMeta,
  renderChordProHtml
};
