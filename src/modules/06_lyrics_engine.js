    // ==================== WORSHIP LYRICS ENGINE (VIDEOPSALM PARSER + 3 BROADCAST MODES) ====================
    function stripChordProTags(text) {
      return String(text || '').replace(/\[[A-G][^\]]{0,10}\]/g, '');
    }

    function stripRepeatCueMarkers(text) {
      return String(text || '')
        .replace(/\[\s*(?:BRIDGE|CHORUS|PRE-?CHORUS|VERSE\s*\d*|INTRO|OUTRO|TAG|INTERLUDE|REFRAIN|PALLAVI|CHARANAM\s*\d*)\s*\]/gi, '')
        .replace(/\|\|[^|\n]{1,48}\|\|/g, '')
        .replace(/[\(\[]\s*[x×]?\s*\d{1,2}\s*[\)\]]/gi, '')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
    }

    function parseVideoPsalmText(rawText) {
      const normalized = String(rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
      if (!normalized) return [];
      const blocks = normalized.split(/\n\s*\n+/).map(b => b.trim()).filter(Boolean);
      const slides = [];
      let lastLabel = 'V1';
      blocks.forEach((block, idx) => {
        const lines = block.split('\n').map(l => l.replace(/[ \t]+$/, ''));
        const first = (lines[0] || '').trim();
        // Matches VideoPsalm project syntax: V1, C1, P1, B1, R1, T1, I1, O1 (with or without optional period)
        const m = first.match(/^([VCPBRTIO]\d*|[VCPBRTIO]\d*\.|Chorus|Verse\s*\d*|Bridge\s*\d*|Pre-Chorus\s*\d*|Refrain\s*\d*|Tag\s*\d*|Intro|Outro)\s*$/i);
        let label = lastLabel;
        let bodyLines = lines;
        if (m) {
          let rawLbl = m[1].replace(/\.$/, '').trim().toUpperCase();
          if (rawLbl.startsWith('CHORUS')) rawLbl = 'C1';
          else if (rawLbl.startsWith('VERSE')) rawLbl = 'V' + (rawLbl.replace(/[^0-9]/g, '') || '1');
          else if (rawLbl.startsWith('BRIDGE')) rawLbl = 'B' + (rawLbl.replace(/[^0-9]/g, '') || '1');
          else if (rawLbl.startsWith('PRE-CHORUS')) rawLbl = 'P' + (rawLbl.replace(/[^0-9]/g, '') || '1');
          else if (rawLbl.startsWith('REFRAIN')) rawLbl = 'R' + (rawLbl.replace(/[^0-9]/g, '') || '1');
          else if (rawLbl.startsWith('TAG')) rawLbl = 'T' + (rawLbl.replace(/[^0-9]/g, '') || '1');
          else if (rawLbl === 'INTRO') rawLbl = 'I1';
          else if (rawLbl === 'OUTRO') rawLbl = 'O1';
          else if (/^[VCPBRTIO]$/.test(rawLbl)) rawLbl = rawLbl + '1';
          label = rawLbl;
          lastLabel = label;
          bodyLines = lines.slice(1);
        } else if (idx === 0) {
          label = 'V1';
          lastLabel = 'V1';
        }
        const text = bodyLines.join('\n').trim();
        if (text) slides.push({ label, text });
      });
      return slides;
    }

    function formatSlidesToVideoPsalm(slides) {
      return (slides || []).map(s => `${(s.label || 'V1').replace(/\.$/, '')}\n${(s.text || '').trim()}`).join('\n\n');
    }

    function getLowerThirdSubChunks(rawText, maxLines = 2) {
      const limit = Math.max(1, Math.min(4, parseInt(maxLines, 10) || 2));
      const lines = String(rawText || '').split('\n').map(l => l.trim()).filter(Boolean);
      if (!lines.length) return [[]];
      if (lines.length <= limit) return [lines];
      const chunks = [];
      for (let i = 0; i < lines.length; i += limit) {
        chunks.push(lines.slice(i, i + limit));
      }
      // Avoid lonely 1-line tail if maxLines === 3 and prev chunk has 2
      return chunks;
    }

    function buildLyricsOverlayMarkup(renderState, isFullOverlay, theme, fontStack, fontWeight) {
      const lMode = renderState.lyricsMode || 'full_screen';
      const isLive = Boolean(renderState.lyricsIsLive);
      const isStagedPreview = !isFullOverlay && !isLive && document.body.dataset.workspace === 'lyrics';
      const shouldShow = isLive || isStagedPreview;
      const isClearText = Boolean(renderState.lyricsClearText);
      const animClass = `fs-anim-${renderState.animStyle || 'broadcast_mask'}`;
      // English Worship Font locked to Inter Bold (700); Telugu uses authentic Local PC Fonts (M-09, default Ramabhadra)
      const enWorshipFont = "'Inter', 'Anek Latin', sans-serif";
      const isTeluguSong = renderState.lyricsLang === 'te' || /[\u0C00-\u0C7F]/.test(renderState.lyricsText || '');
      const lyrFontKey = renderState.lyricsFontFamily || 'ramabhadra';
      const lyrHeroFontKey = renderState.lyricsHeroFontFamily || 'suranna';
      const activeFontStack = isTeluguSong ? resolveFontStackByKey(lyrFontKey, 'ramabhadra') : enWorshipFont;
      const heroFontStack = isTeluguSong ? resolveFontStackByKey(lyrHeroFontKey, 'suranna') : `'Source Serif 4', Georgia, serif`;
      const isEditorialDual = Boolean(renderState.lyricsEditorialDual) && lMode === 'full_screen';
      const textEffectKey = renderState.lyricsTextEffect || 'distance_crisp';

      const cuesApi = window.VakyaCastV2?.lyricsCues;
      const afApi = window.VakyaCastV2?.autofit2d;
      const densityMode = renderState.lyricsDensityMode || 'auto';
      // M-08 / ADR-002 Hard Audience Firewall: NEVER render boxed hymnal cue badges (↩ దేవుని, ↻ ×2),
      // section tags (Chorus/V1/పల్లవి), or [BRIDGE] markers on Congregation TV (?mode=overlay)!
      const showBilingual = renderState.lyricsShowBilingual !== false;

      const rawSlideText = renderState.lyricsText || 'Select a song from the Lyrics Studio';
      let cleanText = renderState.lyricsStripChords ? stripChordProTags(rawSlideText) : rawSlideText;
      cleanText = cleanText.split('\n').map(stripRepeatCueMarkers).filter(Boolean).join('\n');

      // Apply live stanza sub-paging ('auto' | '2l' | '4l') across Full-Screen, Split & Lower-Third!
      const rawAllLines = cleanText.split('\n').map(l => l.trim()).filter(Boolean);
      const subIdx = Math.max(0, parseInt(renderState.lyricsSubStepIdx, 10) || 0);
      const densityChunks = (lMode !== 'lower_third' && cuesApi && densityMode !== 'auto')
        ? cuesApi.chunkByDensity(cleanText, densityMode)
        : [rawAllLines];
      const activeDenseIdx = Math.min(subIdx, Math.max(0, densityChunks.length - 1));
      const lines = densityChunks[activeDenseIdx] || rawAllLines;

      // Parse pure singable audience lines only (strip ||...||, (2), [x4], [BRIDGE] — zero stage badges on TV!)
      const parsedLines = lines.map((ln) => {
        if (cuesApi) {
          return cuesApi.parseLineWithCues(ln, {
            stripChords: Boolean(renderState.lyricsStripChords),
            hideRepeatCues: true,
            showRepeatBadges: false
          });
        }
        return { text: ln, secondary: '', badges: [] };
      }).filter((pl) => Boolean(pl.text || pl.secondary));

      const renderParsedLinesHtml = (lhVal, padCss, allowBalanceSplit = true) => {
        const kinApi = window.VakyaCastV2?.lyricsKinetic;
        const kinPreset = kinApi ? kinApi.resolveKineticPreset(renderState.lyricsKineticStyle) : 'sanctuary_breath';
        const useWordSpans = Boolean(kinApi && kinApi.KINETIC_PRESETS[kinPreset]?.needsWords);
        const useDualVoice = isEditorialDual && parsedLines.length === 2;
        return parsedLines.map((pl, lineIdx) => {
          const displaySegments = (!useDualVoice && allowBalanceSplit && afApi && pl.text)
            ? afApi.balancePhraseLine(pl.text, isTeluguSong)
            : [pl.text];
          const isSetupLine = useDualVoice && lineIdx === 0;
          const isHeroLine = useDualVoice && lineIdx === 1;
          const isVandanambuKin = kinPreset === 'vandanambu_kinetic';
          const lineExtraStyle = isSetupLine
            ? `font-size: 0.62em; font-weight: 500; opacity: 0.92; color: #F7E8C8; font-family: ${activeFontStack}; margin-bottom: 0.08em;`
            : (isHeroLine
                ? `font-size: 1.0em; font-weight: 700; color: #FFFDF7; font-family: ${heroFontStack};`
                : '');
          const segHtml = displaySegments.map((seg) => {
            const innerTxt = useWordSpans ? kinApi.wrapKineticWordsHtml(seg, escapeHtml) : escapeHtml(seg);
            return `<div class="vc-lyric-line${isSetupLine ? ' vc-lyric-setup-line' : ''}${isHeroLine ? ' vc-lyric-hero-line' : ''}" style="line-height: ${lhVal}; padding: ${padCss}; ${lineExtraStyle}">${innerTxt}</div>`;
          }).join('');
          const breathRuleHtml = (isVandanambuKin && isSetupLine) ? '<div class="vc-k-breath-rule"></div>' : '';
          const secHtml = (showBilingual && pl.secondary)
            ? `<div class="vc-lyric-secondary-line">${escapeHtml(pl.secondary)}</div>`
            : '';
          return segHtml + breathRuleHtml + secHtml;
        }).join('');
      };

      let nextCueRaw = renderState.lyricsStripChords ? stripChordProTags(renderState.lyricsNextLine || '') : (renderState.lyricsNextLine || '');
      nextCueRaw = stripRepeatCueMarkers(nextCueRaw);
      if (cuesApi && nextCueRaw) {
        const parsedNext = cuesApi.parseLineWithCues(nextCueRaw, { stripChords: true, hideRepeatCues: true, showRepeatBadges: false });
        nextCueRaw = parsedNext.text;
      }
      const scaleMult = (renderState.lyricsScalePercent || 100) / 100;

      // M-08 / ADR-002: Zero section badges (Chorus / V1 / పల్లవి) or progress strips on Congregation TV!
      const sectionTagHtml = '';

      const stagedBadge = isStagedPreview
        ? `<div class="vc-staged-preview-badge absolute top-6 left-6 z-40 px-5 py-2 rounded-xl bg-zinc-900/90 border border-white/15 text-[24px] font-semibold tracking-wider text-zinc-200 uppercase">LYRICS PREVIEW • OFF AIR</div>`
        : '';

      const userLh = Math.max(1.15, Math.min(1.80, parseFloat(renderState.typoLineHeight) || 1.38));
      const activeLh = isTeluguSong ? Math.max(1.36, userLh) : userLh; // Telugu Zero-Clip floor >= 1.36
      const rawTrack = Math.max(-0.03, Math.min(0.10, parseFloat(renderState.typoTracking) ?? -0.01));
      const activeTrack = isTeluguSong ? '0' : `${rawTrack.toFixed(3)}em`; // Telugu locked at 0 so ligatures NEVER break!
      const safeMarginX = Math.max(2, Math.min(10, parseInt(renderState.typoSafeMargin, 10) || 4));
      const safeMarginY = Math.max(3, Math.round(safeMarginX * 0.85 * 10) / 10);

      // Complete cache key — toggling Font, Text Effect, Editorial Dual, Kinetic, or Backdrop ALWAYS repaints!
      const contentKey = [
        'LYR3', renderState.lyricsSongId, renderState.lyricsSlideIdx, subIdx, lMode,
        lyrFontKey, lyrHeroFontKey, textEffectKey, isEditorialDual ? 'ED1' : 'ED0',
        renderState.lyricsKineticStyle || 'sanctuary_breath',
        renderState.fsBpmSync ? renderState.fsBpm : 0,
        renderState.lyricsLtStyle || 'cinema_band', renderState.lyricsLtMaxLines || 2,
        renderState.lyricsShowHeader ? 'H1' : 'H0',
        renderState.lyricsShowNextCue ? 'N1' : 'N0',
        renderState.lyricsAlign || 'center',
        renderState.lyricsStripChords ? 'C1' : 'C0',
        densityMode,
        showBilingual ? 'BI1' : 'BI0',
        renderState.lyricsSection || '',
        renderState.theme, renderState.themeLinkShader, renderState.fsShaderPreset, renderState.fsBackdropSource,
        renderState.seasonalMotif, safeMarginX, activeLh, activeTrack, scaleMult,
        isClearText ? '1' : '0', nextCueRaw, cleanText
      ].join('|');
      const lyrStarInline = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none') ? getSeasonalMotifSvg(renderState.seasonalMotif, 16, theme.badgeColor) + ' ' : '';

      // 1. TRUE BROADCAST LOWER-THIRD LYRICS (Wide Bottom-Anchored Band, Max 2 Lines + Smart Sub-Stepping + Auto-Fit)
      if (lMode === 'lower_third') {
        const ltStyle = renderState.lyricsLtStyle || 'cinema_band';
        const maxLines = renderState.lyricsLtMaxLines || 2;
        const subChunks = getLowerThirdSubChunks(cleanText, maxLines);
        const activeSubIdx = Math.min(subIdx, subChunks.length - 1);
        const ltLines = subChunks[activeSubIdx] || rawAllLines.slice(0, maxLines);
        const visCls = shouldShow ? 'lt-visible' : 'lt-hidden';

        const maxLen = ltLines.reduce((m, l) => Math.max(m, l.length), 0);
        let baseCqi = ltLines.length <= 2 ? 2.85 : 2.25;
        if (maxLen > 54) baseCqi *= 0.84;
        else if (maxLen > 40) baseCqi *= 0.92;
        const fontCqi = (baseCqi * scaleMult).toFixed(2) + 'cqi';
        const hdrCqi = (1.05 * scaleMult).toFixed(2) + 'cqi';
        const ltLh = isTeluguSong ? Math.max(1.38, userLh) : Math.max(1.18, userLh - 0.12);
        const linesHtml = ltLines.map(ln => {
          const pl = cuesApi ? cuesApi.parseLineWithCues(ln, { stripChords: true, hideRepeatCues: true, showRepeatBadges: false }) : { text: ln, secondary: '', badges: [] };
          if (!pl.text) return '';
          return `<div class="vc-lyric-line" style="line-height: ${ltLh.toFixed(2)}; padding: ${isTeluguSong ? '0.10em 0' : '0.04em 0'}; text-wrap: balance; overflow-wrap: break-word;">${escapeHtml(pl.text)}</div>`;
        }).filter(Boolean).join('');

        const headerHtml = (renderState.lyricsShowHeader && renderState.lyricsTitle) ? `
          <div style="color: ${theme.badgeColor}; font-size: ${hdrCqi}; font-weight: 700; letter-spacing: 0.06em; margin-bottom: 0.5cqi; opacity: 0.92; font-family: ${activeFontStack}; display: inline-flex; align-items: center; gap: 0.35em;">
            ${lyrStarInline}${renderState.lyricsSongNum ? `#${escapeHtml(renderState.lyricsSongNum)} — ` : ''}${escapeHtml(renderState.lyricsTitle)}
          </div>
        ` : '';

        const isLyrLight = isEffectiveLightTheme(renderState);
        const lyrTextCol = isLyrLight ? '#0f172a' : (theme.textColor || '#f8fafc');
        const lyrBorderCol = isLyrLight ? 'rgba(15, 23, 42, 0.18)' : (theme.borderColor || 'rgba(255,255,255,0.18)');
        const lyrBandGrad = isLyrLight
          ? 'linear-gradient(to top, rgba(250, 247, 242, 0.96) 0%, rgba(242, 238, 229, 0.84) 58%, rgba(242, 238, 229, 0) 100%)'
          : 'linear-gradient(to top, rgba(4, 6, 12, 0.94) 0%, rgba(4, 6, 12, 0.74) 56%, rgba(4, 6, 12, 0) 100%)';
        const lyrShadow = isLyrLight ? 'none' : '0 3px 18px rgba(0, 0, 0, 0.90)';
        const lyrDynBg = buildCardBackdropLayerIfDynamic(renderState, isLyrLight);
        const lyrDynFadeBg = buildCardBackdropLayerIfDynamic(renderState, isLyrLight, 'lt-backdrop-softfade');
        const lyrShaderPreset = resolveShaderPresetObj(renderState.fsShaderPreset);
        const lyrDynTextCol = (renderState.fsBackdropSource === 'shader' && lyrShaderPreset.isLight)
          ? '#0f172a'
          : ((renderState.fsBackdropSource === 'shader' || renderState.fsBackdropSource === 'media') ? '#f8fafc' : lyrTextCol);

        if (ltStyle === 'frosted_bar') {
          return `
            ${stagedBadge}
            <div class="lt-wrapper ${visCls} ${isLyrLight ? 'fs-theme-light' : ''} lt-anim-${renderState.animStyle || 'broadcast_mask'} absolute inset-0 z-20 flex items-end justify-center pointer-events-none" style="padding: 0 ${safeMarginX}% 3.2% ${safeMarginX}%; container-type: inline-size; font-family: ${activeFontStack};">
              <div class="fs-anchored-bar relative w-full flex flex-col items-center text-center" style="opacity: ${isClearText ? '0' : '1'}; transition: opacity 0.28s ease; background: ${theme.cardBg}; border: 1px solid ${lyrBorderCol}; box-shadow: ${theme.shadow}; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); border-radius: 1.1cqi; padding: 1.4cqi 3.0cqi;">
                ${lyrDynBg}
                <div class="relative z-10 w-full flex flex-col items-center text-center">
                  ${headerHtml}
                  <div data-autofit-target="lyrics_lt" data-autofit-lines="${ltLines.length}" data-autofit-zoom="${scaleMult}" style="color: ${lyrDynTextCol}; font-size: ${fontCqi}; font-weight: 700; width: 100%; letter-spacing: ${activeTrack}; text-shadow: ${lyrShadow};">
                    ${linesHtml}
                  </div>
                </div>
              </div>
            </div>
          `;
        }

        if (ltStyle === 'solid_strip') {
          return `
            ${stagedBadge}
            <div class="lt-wrapper ${visCls} ${isLyrLight ? 'fs-theme-light' : ''} lt-anim-${renderState.animStyle || 'broadcast_mask'} absolute inset-0 z-20 flex items-end justify-center pointer-events-none" style="container-type: inline-size; font-family: ${activeFontStack};">
              <div class="relative w-full flex flex-col items-center text-center" style="opacity: ${isClearText ? '0' : '1'}; transition: opacity 0.28s ease; background: ${theme.cardBg}; border-top: 2px solid ${theme.badgeColor}; box-shadow: ${theme.shadow}; padding: 1.6cqi ${safeMarginX}% 2.1cqi ${safeMarginX}%;">
                ${lyrDynBg}
                <div class="relative z-10 w-full flex flex-col items-center text-center">
                  ${headerHtml}
                  <div data-autofit-target="lyrics_lt" data-autofit-lines="${ltLines.length}" data-autofit-zoom="${scaleMult}" style="color: ${lyrDynTextCol}; font-size: ${fontCqi}; font-weight: 700; width: 100%; letter-spacing: ${activeTrack}; text-shadow: ${lyrShadow};">
                    ${linesHtml}
                  </div>
                </div>
              </div>
            </div>
          `;
        }

        // Default: Cinema Gradient Band (Theme-aware accent + live Shader/Video soft top fade!)
        return `
          ${stagedBadge}
          <div class="lt-wrapper ${visCls} ${isLyrLight ? 'fs-theme-light' : ''} lt-anim-${renderState.animStyle || 'broadcast_mask'} absolute inset-0 z-20 flex items-end justify-center pointer-events-none" style="container-type: inline-size; font-family: ${activeFontStack};">
            <div class="relative w-full flex flex-col items-center text-center" style="opacity: ${isClearText ? '0' : '1'}; transition: opacity 0.28s ease; background: ${lyrBandGrad}; border-bottom: 2px solid ${theme.badgeColor}44; padding: 5.5cqi ${safeMarginX}% 2.6cqi ${safeMarginX}%;">
              ${lyrDynFadeBg}
              <div class="relative z-10 w-full flex flex-col items-center text-center">
                ${headerHtml}
                <div data-autofit-target="lyrics_lt" data-autofit-lines="${ltLines.length}" data-autofit-zoom="${scaleMult}" style="color: ${lyrDynTextCol}; font-size: ${fontCqi}; font-weight: 700; width: 100%; letter-spacing: ${activeTrack}; text-shadow: ${lyrShadow};">
                  ${linesHtml}
                </div>
              </div>
            </div>
          </div>
        `;
      }

      // 2. SCENE OVERLAY MODE (OBS Auto-Switch: Center Stage ↔ Book Overlay Right/Left Split — Live Global WebGL!)
      if (lMode === 'scene_overlay' && (renderState.bibleOverlayLayout || 'split_right') !== 'transparent_full') {
        const splitW = Math.max(34, Math.min(58, parseInt(renderState.bibleSplitWidth, 10) || 44));
        const isLeft = (renderState.bibleOverlayLayout || 'split_right') === 'split_left';
        const useLiveScShader = (renderState.fsBackdropSource || 'shader') !== 'solid';
        const scShaderPreset = resolveShaderPresetObj(renderState.fsShaderPreset);
        const isLyrScLight = useLiveScShader ? Boolean(scShaderPreset.isLight) : isEffectiveLightTheme(renderState);
        const scHair = isLyrScLight ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.18)';
        const scAccent = isLyrScLight ? '#854d0e' : (useLiveScShader ? (scShaderPreset.refAccent || theme.badgeColor) : theme.badgeColor);
        const scTextCol = isLyrScLight ? '#0f172a' : (useLiveScShader ? (scShaderPreset.textColor || '#f8fafc') : (theme.textColor || '#f8fafc'));
        const scBg = useLiveScShader
          ? `background: ${scShaderPreset.cssFallback};`
          : getFullScreenBackdropStyle(renderState.theme, 'theme_solid', theme);
        const scBackdropHtml = buildSanctuaryBackdropLayerMarkup(renderState, isLyrScLight);
        const scTextShadow = isLyrScLight ? '' : 'text-shadow: 0 2px 16px rgba(0, 0, 0, 0.88), 0 0 24px rgba(255, 255, 255, 0.14);';
        const edgeStyle = isLeft
          ? `left: 0; border-right: 1px solid ${isLyrScLight ? scHair : scAccent + '55'}; box-shadow: 24px 0 56px rgba(0,0,0,0.72);`
          : `right: 0; border-left: 1px solid ${isLyrScLight ? scHair : scAccent + '55'}; box-shadow: -24px 0 56px rgba(0,0,0,0.72);`;
        const visCls = shouldShow ? 'fs-visible' : 'fs-hidden';
        const linesHtml = renderParsedLinesHtml(isTeluguSong ? '1.48' : '1.38', '0.12em 0', true);
        const textCqi = ((lines.length > 3 ? 5.6 : 7.0) * scaleMult).toFixed(2) + 'cqi';
        const scContentKey = `${contentKey}|${renderState.fsShaderPreset}|${renderState.themeLinkShader}|${renderState.fsBackdropSource}`;
        return `
          ${stagedBadge}
          <div class="fs-wrapper ${animClass} ${isLyrScLight ? 'fs-theme-light' : ''} ${visCls} absolute top-0 bottom-0 z-20 overflow-hidden flex flex-col justify-center items-start text-left pointer-events-none" data-fs-root="1" data-fs-mode="lyrics" data-fs-split="1" style="width: ${splitW}%; ${edgeStyle} ${scBg} padding: 5% 6%; container-type: inline-size; font-family: ${activeFontStack}; ${scTextShadow}">
            ${scBackdropHtml}
            <div class="fs-inner-stage relative z-10 w-full flex flex-col gap-3" data-fs-content-key="${escapeHtml(scContentKey)}" style="opacity: ${isClearText ? '0' : '1'}; transition: opacity 0.3s ease;">
              ${renderState.lyricsShowHeader && renderState.lyricsTitle ? `
                <div style="color: ${scAccent}; font-size: 3.4cqi; font-weight: 800; line-height: 1.38; display: inline-flex; flex-wrap: wrap; align-items: center; gap: 0.32em;">
                  ${lyrStarInline}${renderState.lyricsSongNum ? `#${escapeHtml(renderState.lyricsSongNum)} ` : ''}${escapeHtml(renderState.lyricsTitle)} ${sectionTagHtml}
                </div>
                <div style="width: 100%; height: 1px; background: linear-gradient(90deg, ${scAccent}aa 0%, ${scHair} 55%, transparent 100%);"></div>
              ` : ''}
              <div class="fs-stage-verse w-full flex flex-col items-start text-left" data-autofit-target="lyrics" data-autofit-split="1" data-autofit-lines="${parsedLines.length}" data-autofit-zoom="${scaleMult}" style="color: ${scTextCol}; font-size: ${textCqi}; font-weight: 700; letter-spacing: ${isTeluguSong ? '0' : '-0.01em'};">
                ${linesHtml}
              </div>
              ${renderState.lyricsShowNextCue && nextCueRaw ? `
                <div style="color: ${isLyrScLight ? 'rgba(15,23,42,0.52)' : 'rgba(203,213,225,0.56)'}; font-size: 2.8cqi; font-weight: 500; margin-top: 2cqi; line-height: 1.4;">
                  ${escapeHtml(nextCueRaw)}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }

      // 3. FULL-SCREEN TV LYRICS MODE (Big Confident Canvas Usage 90% Safe Width + Balanced Auto-Wrap + Inter Bold 700 English)
      const visCls = shouldShow ? 'fs-visible' : 'fs-hidden';
      const fsBackdropSource = (lMode === 'scene_overlay') ? 'solid' : (renderState.fsBackdropSource || 'shader');
      const effRenderState = lMode === 'scene_overlay'
        ? Object.assign({}, renderState, { fsBackdropSource: 'solid', fsBackdrop: 'frosted_glass' })
        : renderState;
      const shaderPreset = resolveShaderPresetObj(effRenderState.fsShaderPreset);
      const isLightCanvas = (fsBackdropSource === 'shader' && shaderPreset.isLight)
        || (fsBackdropSource === 'solid' && isLightThemeKey(effRenderState.theme) && effRenderState.fsBackdrop !== 'pure_black');
      const backdropStyle = fsBackdropSource === 'solid'
        ? getFullScreenBackdropStyle(effRenderState.theme, effRenderState.fsBackdrop || 'theme_solid', theme)
        : 'background: #070a12;';
      const backdropLayerMarkup = buildSanctuaryBackdropLayerMarkup(effRenderState, isLightCanvas);

      const lScale = scaleMult;
      const maxLineLen = lines.reduce((m, l) => Math.max(m, l.length), 0);
      // Big commanding sanctuary proportions using 90% safe width + balanced auto-wrap (keeps 2-line phrases on 2 bold lines!)
      let baseRem = lines.length <= 1 ? 7.2 : lines.length === 2 ? (maxLineLen > 22 ? 5.6 : 6.8) : lines.length === 3 ? 5.0 : lines.length === 4 ? 4.3 : 3.6;
      if (maxLineLen > 54) baseRem *= 0.84;
      else if (maxLineLen > 38) baseRem *= 0.92;
      const lyricSizeRem = (baseRem * lScale).toFixed(3);
      const headerSizeRem = (1.95 * lScale).toFixed(3);
      const cueSizeRem = (2.05 * lScale).toFixed(3);

      const textColor = isLightCanvas ? '#0f172a' : (textEffectKey === 'warm_gold_glow' ? '#fffdf7' : (shaderPreset.textColor || '#ffffff'));
      const badgeColor = isLightCanvas ? '#fde68a' : (shaderPreset.refAccent || theme.badgeColor);
      const pillBg = isLightCanvas ? 'rgba(15, 23, 42, 0.90)' : 'rgba(9, 13, 24, 0.56)';
      const alignCls = renderState.lyricsAlign === 'left' ? 'items-start text-left' : 'items-center text-center';
      const resolveTextEffectShadow = () => {
        if (isLightCanvas) return '';
        if (textEffectKey === 'cathedral_bloom') {
          return 'text-shadow: 0 0 26px rgba(175, 222, 255, 0.58), 0 0 64px rgba(56, 139, 255, 0.32), 0 2px 12px rgba(0, 0, 0, 0.55);';
        }
        if (textEffectKey === 'warm_gold_glow') {
          return 'text-shadow: 0 0 28px rgba(253, 224, 138, 0.58), 0 0 68px rgba(217, 119, 6, 0.30), 0 2px 12px rgba(0, 0, 0, 0.58);';
        }
        if (textEffectKey === 'clean_flat') {
          return 'text-shadow: 0 2px 10px rgba(0, 0, 0, 0.48);';
        }
        // Default: 'distance_crisp' (maximum 100ft church projector legibility)
        return 'text-shadow: 0 4px 18px rgba(0, 0, 0, 0.78), 0 1px 4px rgba(0, 0, 0, 0.92);';
      };
      const shadowCss = resolveTextEffectShadow();
      const linesHtml = renderParsedLinesHtml(activeLh.toFixed(2), isTeluguSong ? '0.14em 0' : '0.06em 0', true);

      const isSpecialEditorial = isEditorialDual && parsedLines.length === 2;
      const specialHaloMarkup = isSpecialEditorial
        ? `<div class="pointer-events-none absolute inset-0 z-[2]" style="background: ${textEffectKey === 'warm_gold_glow'
            ? 'radial-gradient(ellipse 68% 42% at 50% 56%, rgba(251, 191, 36, 0.16) 0%, rgba(180, 83, 9, 0.05) 55%, transparent 80%)'
            : 'radial-gradient(ellipse 68% 42% at 50% 56%, rgba(125, 211, 252, 0.14) 0%, rgba(37, 99, 235, 0.06) 55%, transparent 80%)'};"></div>`
        : '';

      const isVandanambuMode = (renderState.lyricsKineticStyle === 'vandanambu_kinetic');
      const isVandanambuWebGL = isVandanambuMode && renderState.lyricsSongId === 'te_139';
      const vc139SlideIdx = Math.max(0, Math.min(12, Number(renderState.lyricsSlideIdx) || 0));
      const vc139Energy = escapeHtml(renderState.fsEnergy || 'calm');
      const vc139Clear = isClearText ? '1' : '0';
      const layoutVariantCls = isVandanambuMode
        ? (renderState.lyricsLayoutVariant === 'editorial_split'
            ? ' vc-layout-editorial-split'
            : (renderState.lyricsLayoutVariant === 'radiant_hold' ? ' vc-layout-radiant-hold' : ''))
        : '';
      const fgDustUrl = (isVandanambuMode && !isVandanambuWebGL && renderState.lyricsFgOverlayUrl)
        ? resolveSanctuaryBgUrl(renderState.lyricsFgOverlayUrl)
        : '';
      const fgDustMarkup = fgDustUrl
        ? `<video class="vc-139-fg-dust" src="${escapeHtml(fgDustUrl)}" autoplay loop muted playsinline preload="auto"></video>`
        : '';
      const contrastScrimMarkup = isVandanambuMode
        ? '<div class="vc-139-contrast-scrim"></div>'
        : '<div class="vc-lyric-center-scrim"></div>';

      return `
        ${stagedBadge}
        <div class="fs-wrapper ${animClass}${layoutVariantCls} ${isLightCanvas ? 'fs-theme-light' : ''} ${visCls} absolute inset-0 z-10 flex flex-col justify-center ${alignCls} pointer-events-none" data-fs-root="1" data-fs-mode="lyrics"${isVandanambuWebGL ? ` data-vc-139-webgl="1" data-vc-139-slide="${vc139SlideIdx}" data-vc-139-energy="${vc139Energy}" data-vc-139-clear="${vc139Clear}"` : ''} style="${backdropStyle} padding: ${safeMarginY}% ${safeMarginX}%; ${shadowCss} font-family: ${activeFontStack};">
          ${backdropLayerMarkup}
          ${specialHaloMarkup}
          ${contrastScrimMarkup}
          <div class="fs-inner-stage relative z-10 w-full flex flex-col ${alignCls}" data-fs-content-key="${escapeHtml(contentKey)}" style="opacity: ${(isClearText || isVandanambuWebGL) ? '0' : '1'}; transition: opacity 0.32s ease; gap: ${(1.5 * lScale).toFixed(3)}rem;">
            ${(renderState.lyricsShowHeader && renderState.lyricsTitle) ? `
              <div class="fs-stage-ref inline-flex flex-wrap items-center gap-3" style="padding-bottom: ${(0.45 * lScale).toFixed(3)}rem; border-bottom: 1px solid ${isLightCanvas ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.20)'};">
                ${lyrStarInline}<span style="color: ${badgeColor}; font-size: ${headerSizeRem}rem; font-weight: 700; line-height: 1.38;">
                  ${renderState.lyricsSongNum ? `#${escapeHtml(renderState.lyricsSongNum)} — ` : ''}${escapeHtml(renderState.lyricsTitle)}
                </span>${sectionTagHtml}
              </div>
            ` : ''}
            <div class="fs-mask w-full">
              <div class="fs-stage-verse w-full flex flex-col ${alignCls}" data-autofit-target="lyrics" data-autofit-lines="${parsedLines.length}" data-autofit-editorial="${isEditorialDual && parsedLines.length === 2 ? '1' : '0'}" data-autofit-zoom="${scaleMult}" style="color: ${textColor}; font-size: ${lyricSizeRem}rem; font-weight: 700; letter-spacing: ${activeTrack};">
                ${linesHtml}
              </div>
            </div>
            ${renderState.lyricsShowNextCue && nextCueRaw ? `
              <div style="color: ${isLightCanvas ? 'rgba(15,23,42,0.50)' : 'rgba(226,232,240,0.54)'}; font-size: ${cueSizeRem}rem; font-weight: 500; line-height: 1.4; margin-top: ${(0.9 * lScale).toFixed(3)}rem;">
                ${escapeHtml(nextCueRaw)}
              </div>
            ` : ''}
          </div>
          ${fgDustMarkup}
        </div>
      `;
    }

    function buildLowerThirdMarkup(renderState, isFullOverlay = false) {
      const theme = resolveEffectiveBroadcastTheme(renderState);
      const posClass = getAnchorPositionClasses(renderState.position);
      const animClass = `lt-anim-${renderState.animStyle || 'ae_stagger'}`;
      const visibilityClass = renderState.isLive ? 'lt-visible' : 'lt-hidden';
      const isBibleLtPreview = !isFullOverlay && !renderState.isLive && !renderState.mediaIsLive && !renderState.lyricsIsLive && document.body.dataset.workspace === 'bible';
      const ltPreviewVisClass = isBibleLtPreview ? 'lt-visible' : visibilityClass;
      const fontStack = resolveBroadcastFontStack(renderState);
      const fontWeight = renderState.fontWeight || '800';

      // WORSHIP LYRICS WORKSPACE OVERLAY (Strictly Separated — Never Clashes with Bible or Media!)
      const showLyricsInPreview = !isFullOverlay && document.body.dataset.workspace === 'lyrics' && !renderState.isLive && !renderState.mediaIsLive;
      if (renderState.lyricsIsLive || showLyricsInPreview) {
        return buildLyricsOverlayMarkup(renderState, isFullOverlay, theme, fontStack, fontWeight);
      }

      let clauseSuffix = '';
      if (renderState.appendClauseLetter && !renderState.wholeChapter && typeof renderState.activeClauseIndex === 'number' && renderState.activeClauseIndex >= 0) {
        clauseSuffix = String.fromCharCode(97 + renderState.activeClauseIndex);
      }

      const baseCitation = (renderState.customOverride || '').trim() ||
        getFormattedCitation(renderState.bookId, renderState.chapter, renderState.verseStart, renderState.verseEnd, renderState.lang, renderState.wholeChapter);
      const mainCitation = clauseSuffix && !renderState.customOverride ? `${baseCitation}${clauseSuffix}` : baseCitation;

      const baseEnglishParallel = getEnglishParallelCitation(renderState.bookId, renderState.chapter, renderState.verseStart, renderState.verseEnd, renderState.wholeChapter);
      const englishParallel = clauseSuffix ? `${baseEnglishParallel}${clauseSuffix}` : baseEnglishParallel;
      const showSub = renderState.showBilingual && renderState.lang !== 'en';

      const baseScale = (renderState.scalePercent || 100) / 100;
      const ltMode = renderState.ltDisplayMode || 'ref_only';

      const mediaMarkup = buildSermonMediaOverlayMarkup(renderState, isFullOverlay);

      // FULL-SCREEN BIBLE PRESENTATION MODE
      if ((renderState.presentationMode || 'lower_third') === 'full_screen') {
        return buildFullScreenBibleMarkup(renderState, isFullOverlay, theme, fontStack, fontWeight, mainCitation, englishParallel, showSub, mediaMarkup);
      }

      // BIBLE SCENE OVERLAY MODE (OBS Auto-Scene Switch: Center Stage ↔ Bible Overlay)
      if ((renderState.presentationMode || 'lower_third') === 'scene_overlay') {
        const bLayout = renderState.bibleOverlayLayout || 'split_right';
        if (bLayout === 'transparent_full') {
          const transState = Object.assign({}, renderState, { fsBackdrop: 'frosted_glass' });
          return buildFullScreenBibleMarkup(transState, isFullOverlay, theme, fontStack, fontWeight, mainCitation, englishParallel, showSub, mediaMarkup);
        }
        // Split Right or Split Left full-height broadcast panel over your OBS Bible Overlay scene
        const visibilityClass = renderState.isLive ? 'fs-visible' : 'fs-hidden';
        const animClass = `fs-anim-${renderState.animStyle || 'broadcast_mask'}`;
        const fsScale = (renderState.fsScalePercent || 100) / 100;
        const eff = fsScale;
        const panelW = Math.max(34, Math.min(58, parseInt(renderState.bibleSplitWidth, 10) || 44));
        const isLeftPanel = bLayout === 'split_left';
        const useLiveSplitShader = (renderState.fsBackdropSource || 'shader') !== 'solid';
        const splitShaderPreset = resolveShaderPresetObj(renderState.fsShaderPreset);
        const isLightCanvas = useLiveSplitShader ? Boolean(splitShaderPreset.isLight) : isEffectiveLightTheme(renderState);
        const lightClass = isLightCanvas ? 'fs-theme-light' : '';
        const panelBg = useLiveSplitShader
          ? `background: ${splitShaderPreset.cssFallback};`
          : getFullScreenBackdropStyle(renderState.theme, 'theme_solid', theme);
        const splitBackdropHtml = buildSanctuaryBackdropLayerMarkup(renderState, isLightCanvas);
        const splitTextShadow = isLightCanvas ? '' : 'text-shadow: 0 2px 16px rgba(0, 0, 0, 0.88), 0 0 24px rgba(255, 255, 255, 0.14);';
        const splitBadgeCol = isLightCanvas ? '#854d0e' : (useLiveSplitShader ? (splitShaderPreset.refAccent || theme.badgeColor) : theme.badgeColor);
        const splitTextCol = isLightCanvas ? '#0f172a' : (useLiveSplitShader ? (splitShaderPreset.textColor || '#f8fafc') : theme.textColor);
        const splitSubCol = isLightCanvas ? '#334155' : (theme.subColor || '#cbd5e1');
        const enFontStack = resolveEnglishFontStack(renderState);
        const hairlineColor = isLightCanvas ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.16)';
        const edgeBorder = isLeftPanel
          ? `border-right: 1px solid ${hairlineColor};`
          : `border-left: 1px solid ${hairlineColor};`;
        let splitVs = renderState.verseStart;
        let splitVe = renderState.verseEnd;
        let splitPageTag = '';
        let splitMainCit = mainCitation;
        let splitEnCit = englishParallel;
        if (!renderState.wholeChapter && renderState.verseStart && renderState.verseEnd && renderState.verseEnd > renderState.verseStart && renderState.bibleAutoPaginate !== false && window.VakyaCastV2?.biblePager) {
          const rObjs = [];
          for (let vn = renderState.verseStart; vn <= renderState.verseEnd; vn++) {
            rObjs.push({
              num: vn,
              te: typeof getCombinedVerseText === 'function' ? getCombinedVerseText(renderState.bookId, renderState.chapter, vn, vn, false, 'te') : '',
              en: typeof getCombinedVerseText === 'function' ? getCombinedVerseText(renderState.bookId, renderState.chapter, vn, vn, false, 'en') : ''
            });
          }
          const spPg = window.VakyaCastV2.biblePager.paginateVerseRange(rObjs, {
            enabled: true,
            versesPerPage: renderState.bibleVersesPerPage || 2,
            pageIndex: renderState.biblePageIndex || 0
          });
          if (spPg.isPaginated && spPg.activeVerses.length) {
            splitVs = spPg.activeVerses[0].num;
            splitVe = spPg.activeVerses[spPg.activeVerses.length - 1].num;
            // Clean active verse range only on audience Split panel (no "2/4" slide counter box!)
            splitPageTag = '';
            if (!renderState.customOverride) {
              splitMainCit = getFormattedCitation(renderState.bookId, renderState.chapter, splitVs, splitVe, renderState.lang, false);
              splitEnCit = getEnglishParallelCitation(renderState.bookId, renderState.chapter, splitVs, splitVe, false);
            }
            window.VakyaCastV2._lastBiblePagination = { total: spPg.totalPages, idx: spPg.activePageIdx, range: `${renderState.verseStart}–${renderState.verseEnd}` };
          }
        }
        const teProcessed = buildProcessedVerseOverlayHtml(renderState.bookId, renderState.chapter, splitVs, splitVe, renderState.wholeChapter, 'te', renderState);
        const enProcessed = buildProcessedVerseOverlayHtml(renderState.bookId, renderState.chapter, splitVs, splitVe, renderState.wholeChapter, 'en', renderState);
        const isDual = ltMode === 'ref_dual';
        const isEnOnly = ltMode === 'ref_en';
        const primaryLen = isEnOnly ? enProcessed.charLength : (isDual ? Math.max(teProcessed.charLength, enProcessed.charLength) : teProcessed.charLength);

        let baseRefRem = 3.55, baseSubRem = 1.48, baseTeRem = 2.70, baseEnRem = 2.15;
        if (isDual) {
          if (primaryLen <= 160) { baseRefRem = 3.15; baseTeRem = 2.35; baseEnRem = 1.85; }
          else if (primaryLen <= 320) { baseRefRem = 2.80; baseTeRem = 1.95; baseEnRem = 1.55; }
          else { baseRefRem = 2.45; baseTeRem = 1.65; baseEnRem = 1.32; }
        } else {
          if (primaryLen <= 150) { baseRefRem = 3.55; baseTeRem = 2.75; baseEnRem = 2.30; }
          else if (primaryLen <= 320) { baseRefRem = 3.10; baseTeRem = 2.30; baseEnRem = 1.95; }
          else { baseRefRem = 2.70; baseTeRem = 1.88; baseEnRem = 1.60; }
        }
        const headerPrimaryText = isEnOnly ? splitEnCit : splitMainCit;
        const headerPrimaryFont = isEnOnly ? enFontStack : fontStack;
        const teHtml = styleFullScreenVerseNumbers(teProcessed.html, splitBadgeCol);
        const enHtml = styleFullScreenVerseNumbers(enProcessed.html, splitBadgeCol);
        const dualEnColor = isLightCanvas ? '#1e293b' : '#f1f5f9';
        const contentKey = [
          renderState.bookId, renderState.chapter, renderState.verseStart, renderState.verseEnd,
          renderState.wholeChapter, ltMode, bLayout, panelW, renderState.theme, renderState.themeLinkShader,
          renderState.fsShaderPreset, renderState.fsBackdropSource, renderState.seasonalMotif,
          renderState.biblePageIndex || 0, renderState.bibleAutoPaginate !== false ? 'PG1' : 'PG0',
          renderState.workbenchActionMode, renderState.highlightColor,
          (renderState.selectedTeWordIndices || []).join(','),
          (renderState.selectedEnWordIndices || []).join(','),
          renderState.activeClauseIndex, renderState.appendClauseLetter
        ].join('|');
        const ovStarInline = (renderState.seasonalMotif && renderState.seasonalMotif !== 'none') ? getSeasonalMotifSvg(renderState.seasonalMotif, 22, splitBadgeCol) : '';
        const splitEdgeSeam = isLightCanvas
          ? `border-${isLeftPanel ? 'right' : 'left'}: 1px solid rgba(15, 23, 42, 0.16);`
          : `border-${isLeftPanel ? 'right' : 'left'}: 1px solid ${splitBadgeCol}55;`;
        const splitRuleBg = isLightCanvas
          ? `linear-gradient(90deg, ${splitBadgeCol}88 0%, rgba(15,23,42,0.14) 50%, transparent 100%)`
          : `linear-gradient(90deg, ${splitBadgeCol}cc 0%, rgba(255,255,255,0.18) 50%, transparent 100%)`;

        return `
          ${mediaMarkup}
          <div
            class="fs-wrapper fs-split-panel-lit ${animClass} ${lightClass} ${(renderState.isLive || isBibleLtPreview) ? 'fs-visible' : 'fs-hidden'} absolute top-0 bottom-0 ${isLeftPanel ? 'left-0' : 'right-0'} z-10 overflow-hidden flex flex-col justify-center items-start text-left pointer-events-none"
            data-fs-root="1"
            style="width: ${panelW}%; ${panelBg} ${splitEdgeSeam} padding: 5.5% 5%; font-family: ${fontStack}; ${splitTextShadow}"
          >
            ${splitBackdropHtml}
            <div class="fs-inner-stage relative z-10 w-full flex flex-col items-start text-left" data-fs-content-key="${escapeHtml(contentKey)}" style="transform-origin: left center;">
              <div class="fs-mask w-full">
                <div class="fs-stage-ref w-full flex flex-col gap-0.5">
                  <span style="color: ${splitBadgeCol}; font-size: ${(baseRefRem * eff).toFixed(3)}rem; font-weight: 800; line-height: 1.40; letter-spacing: 0; font-family: ${headerPrimaryFont}; display: inline-flex; align-items: center; gap: 0.32em;">
                    ${ovStarInline}${escapeHtml(headerPrimaryText)}${splitPageTag}
                  </span>
                  ${(!isEnOnly && (showSub || isDual) && renderState.lang !== 'en') ? `
                    <span class="font-semibold opacity-85" style="color: ${splitSubCol}; font-size: ${(baseSubRem * eff).toFixed(3)}rem; line-height: 1.35; letter-spacing: 0.02em; font-family: ${enFontStack}; font-variant-numeric: tabular-nums;">
                      ${formatParallelRefHtml(englishParallel)}
                    </span>
                  ` : ''}
                </div>
              </div>
              <div class="fs-stage-divider w-full" style="height: 1.5px; background: ${splitRuleBg}; margin-top: ${(0.75 * eff).toFixed(3)}rem; margin-bottom: ${(1.20 * eff).toFixed(3)}rem; transform-origin: left center;"></div>
              ${(ltMode !== 'ref_only' && !renderState.wholeChapter) ? `
                <div class="fs-mask w-full">
                  <div class="fs-stage-verse w-full flex flex-col items-start text-left" style="gap: ${(0.95 * eff).toFixed(3)}rem;">
                    ${(ltMode === 'ref_te' || isDual) ? `
                      <div style="color: ${splitTextCol}; font-size: ${(baseTeRem * eff).toFixed(3)}rem; font-weight: 700; line-height: 1.50; letter-spacing: 0; text-wrap: pretty;">
                        ${teHtml}
                      </div>
                    ` : ''}
                    ${(isEnOnly || isDual) ? `
                      <div class="w-full" style="color: ${isDual ? dualEnColor : splitTextCol}; font-size: ${(baseEnRem * eff).toFixed(3)}rem; font-weight: 600; line-height: 1.38; font-family: ${enFontStack}; text-wrap: pretty; ${isDual ? `padding-top: ${(0.85 * eff).toFixed(3)}rem; border-top: 1px solid ${hairlineColor};` : ''}">
                        ${enHtml}
                      </div>
                    ` : ''}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }

      // Smart Collision Guard when Book Overlay Right Split Panel is active simultaneously with a Bible Lower-Third
      const splitW = Math.max(26, Math.min(44, parseInt(renderState.mediaSplitWidth, 10) || 34));
      const rightSplitActive = Boolean(renderState.mediaIsLive) && renderState.mediaLayout === 'split_right_full';
      const leftSplitActive = Boolean(renderState.mediaIsLive) && renderState.mediaLayout === 'split_left_full';
      const posStr = renderState.position || 'bottom-left';
      const isTopPos = posStr.includes('top');
      const isRightPos = posStr.includes('right');
      const isCenterPos = posStr.includes('center');
      const ltTransformOrigin = `${isTopPos ? 'top' : 'bottom'} ${isRightPos ? 'right' : isCenterPos ? 'center' : 'left'}`;
      let collisionWidthStyle = '';
      if (rightSplitActive && !isRightPos) {
        collisionWidthStyle = `max-width: calc(${100 - splitW - 6}% / ${(baseScale * 1.10).toFixed(3)});`;
      } else if (leftSplitActive && isRightPos) {
        collisionWidthStyle = `max-width: calc(${100 - splitW - 6}% / ${(baseScale * 1.10).toFixed(3)});`;
      }

      const isLtLight = isEffectiveLightTheme(renderState);
      const ltLightClass = isLtLight ? 'fs-theme-light' : '';
      const enFontStack = resolveEnglishFontStack(renderState);
      const seasonalMotifKey = renderState.seasonalMotif || 'none';
      const hasSeasonalMotif = Boolean(seasonalMotifKey && seasonalMotifKey !== 'none');
      const bookSvgIcon = hasSeasonalMotif
        ? getSeasonalMotifSvg(seasonalMotifKey, 22, 'currentColor', true)
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`;
      const ltBannerStarSvg = hasSeasonalMotif
        ? getSeasonalMotifSvg(seasonalMotifKey, 20, theme.badgeColor, true)
        : '';
      const ltCornerAccentSvg = (hasSeasonalMotif && renderState.seasonalCornerAccent)
        ? getSeasonalMotifSvg(seasonalMotifKey, 46, theme.badgeColor, true)
        : '';
      const ltDynBg = buildCardBackdropLayerIfDynamic(renderState, isLtLight);
      const ltTextShadow = (ltDynBg && !isLtLight) ? 'text-shadow: 0 2px 12px rgba(0, 0, 0, 0.88);' : '';
      const ltTopFillet = `linear-gradient(90deg, ${theme.badgeColor} 0%, ${theme.badgeColor}88 45%, transparent 100%)`;
      const ltBayBg = isLtLight ? 'rgba(15, 23, 42, 0.055)' : 'rgba(0, 0, 0, 0.28)';
      const ltBayBorder = isLtLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.12)';
      const ltAtmoHighlight = isLtLight
        ? 'radial-gradient(ellipse 65% 110% at 8% 0%, rgba(176, 137, 48, 0.10), transparent 65%)'
        : `radial-gradient(ellipse 65% 120% at 8% 0%, ${theme.badgeColor}20, transparent 62%)`;

      // MODE 1: REFERENCE ONLY (ProPresenter Sculpted Architectural Plaque — True 1080p Parity + Live Shader/Video Backdrop)
      if (ltMode === 'ref_only') {
        const effectiveScale = baseScale * 1.32;
        return `
          ${mediaMarkup}
          <div data-lt-shell="1" class="absolute ${posClass} z-30 transition-all duration-300" style="transform: ${isCenterPos ? `translateX(-50%) scale(${effectiveScale})` : `scale(${effectiveScale})`}; transform-origin: ${ltTransformOrigin};">
            <div
              class="lt-wrapper lt-broadcast-plate ${ltLightClass} ${animClass} ${ltPreviewVisClass} relative flex items-stretch"
              style="background: ${theme.cardBg}; border: 1px solid ${theme.borderColor}; border-radius: 6px; font-family: ${fontStack}; overflow: visible; ${ltTextShadow}"
            >
              ${ltDynBg}
              <div class="lt-top-fillet relative z-10" style="background: ${ltTopFillet}; border-top-left-radius: 6px; border-top-right-radius: 6px;"></div>
              <div class="pointer-events-none absolute inset-0" style="background: ${ltAtmoHighlight}; border-radius: 6px;"></div>
              ${renderState.showBibleIcon ? `
                <div class="relative z-10 flex items-center justify-center px-3.5 shrink-0" style="background: ${ltBayBg}; border-right: 1px solid ${ltBayBorder}; color: ${theme.badgeColor}; border-top-left-radius: 6px; border-bottom-left-radius: 6px;">
                  ${bookSvgIcon}
                </div>
              ` : ''}
              <div class="relative z-10 px-5 py-2.5 flex flex-col justify-center">
                <div class="lt-stage-book whitespace-nowrap text-xl sm:text-2xl md:text-[26px]" style="color: ${theme.textColor}; font-weight: ${fontWeight}; line-height: 1.40; letter-spacing: 0;">
                  ${escapeHtml(mainCitation)}
                </div>
                ${showSub ? `
                  <div class="lt-stage-sub text-xs font-semibold mt-0.5 opacity-85" style="color: ${theme.subColor}; font-family: ${enFontStack}; letter-spacing: 0.03em; font-variant-numeric: tabular-nums;">
                    ${formatParallelRefHtml(englishParallel)}
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        `;
      }

      // MODES 2, 3, 4: PROPRESENTER TWO-TIER ARCHITECTURAL LOWER-THIRD (True 1080p Parity + Dynamic Anchor Alignment)
      const teProcessed = buildProcessedVerseOverlayHtml(renderState.bookId, renderState.chapter, renderState.verseStart, renderState.verseEnd, renderState.wholeChapter, 'te', renderState);
      const enProcessed = buildProcessedVerseOverlayHtml(renderState.bookId, renderState.chapter, renderState.verseStart, renderState.verseEnd, renderState.wholeChapter, 'en', renderState);

      // In Part-Verse Only mode, if operator manually sliced ONE language in Dual mode, show only the sliced fragment cleanly
      const isPartOnlyMode = (renderState.workbenchActionMode || 'highlight') === 'part_only';
      const anyPartialSlice = teProcessed.isPartial || enProcessed.isPartial;
      const showTeBlock = (ltMode === 'ref_te' || ltMode === 'ref_dual') && (!isPartOnlyMode || !anyPartialSlice || teProcessed.isPartial);
      const showEnBlock = (ltMode === 'ref_en' || ltMode === 'ref_dual') && (!isPartOnlyMode || !anyPartialSlice || enProcessed.isPartial);

      const effectiveScale = baseScale * 1.10;
      const maxLen = Math.max(
        showTeBlock ? teProcessed.charLength : 0,
        showEnBlock ? enProcessed.charLength : 0
      );

      // True Broadcast ProPresenter Type Scale (Legible on Church TV & Mobile YouTube, Balanced 2-Line Measure)
      let teFontSize = '1.46rem';
      let enFontSize = '1.18rem';
      if (maxLen <= 55) {
        teFontSize = '1.76rem';
        enFontSize = '1.42rem';
      } else if (maxLen <= 120) {
        teFontSize = '1.54rem';
        enFontSize = '1.24rem';
      } else if (maxLen > 210) {
        teFontSize = '1.20rem';
        enFontSize = '1.02rem';
      }

      // M-01 Mandate: Scripture Reference MUST ALWAYS be visibly larger (>= 1.20x) than the Verse body!
      const primaryVerseRem = showTeBlock ? parseFloat(teFontSize) : parseFloat(enFontSize);
      const ltRefFontSize = `${Math.max(1.62, primaryVerseRem * 1.22).toFixed(2)}rem`;

      const ltDividerColor = isLtLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.13)';
      const ltTabBg = isLtLight
        ? 'linear-gradient(135deg, rgba(255, 253, 248, 0.99) 0%, rgba(244, 238, 226, 0.98) 100%)'
        : theme.cardBg;
      const ltDualEnColor = isLtLight ? '#334155' : 'rgba(241, 245, 249, 0.92)';

      // Constrained editorial broadcast measure (safe margins at 150% scale AND distinct left/center/right anchoring!)
      const ltSafeMaxW = collisionWidthStyle || (effectiveScale > 1 ? `max-width: min(1080px, calc(84% / ${effectiveScale.toFixed(3)}));` : 'max-width: 1080px;');
      const isBottomPos = !isTopPos;
      const stageFloorScrim = (isBottomPos && (renderState.isLive || isBibleLtPreview))
        ? `<div class="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] z-20 transition-opacity duration-500" style="background: linear-gradient(to top, rgba(4, 6, 12, 0.56) 0%, rgba(4, 6, 12, 0.18) 55%, transparent 100%);"></div>`
        : '';
      const tabJustifyClass = isRightPos ? 'justify-end' : (isCenterPos ? 'justify-center' : 'justify-start');
      const plateRadius = isRightPos ? '6px 0 6px 6px' : (isCenterPos ? '6px 6px 6px 6px' : '0 6px 6px 6px');

      return `
        ${mediaMarkup}
        ${stageFloorScrim}
        <div data-lt-shell="1" class="absolute ${posClass} z-30 transition-all duration-300" style="width: fit-content; min-width: min(560px, 84%); ${ltSafeMaxW} transform: ${isCenterPos ? `translateX(-50%) scale(${effectiveScale})` : `scale(${effectiveScale})`}; transform-origin: ${ltTransformOrigin};">
          <div class="lt-wrapper ${ltLightClass} ${animClass} ${ltPreviewVisClass} flex flex-col" style="font-family: ${fontStack};">
            <!-- TIER 1: DOCKED ARCHITECTURAL REFERENCE TAB (Adapts to Left / Center / Right Screen Anchor) -->
            <div class="flex items-end ${tabJustifyClass} gap-3">
              <div
                class="lt-docked-tab inline-flex items-center gap-2.5 px-4 py-1.5"
                style="background: ${ltTabBg}; border: 1px solid ${theme.borderColor}; border-bottom: none; border-top-left-radius: 6px; border-top-right-radius: 6px; position: relative; z-index: 2; margin-bottom: -1px;"
              >
                <div class="lt-top-fillet" style="background: ${ltTopFillet}; border-top-left-radius: 6px; border-top-right-radius: 6px;"></div>
                ${ltBannerStarSvg}
                <span class="lt-stage-book font-extrabold whitespace-nowrap" style="color: ${theme.badgeColor}; font-size: ${ltRefFontSize}; line-height: 1.40; letter-spacing: 0;">
                  ${escapeHtml(ltMode === 'ref_en' ? englishParallel : mainCitation)}
                </span>
                ${(showSub || ltMode === 'ref_dual') && renderState.lang !== 'en' && ltMode !== 'ref_en' ? `
                  <span style="width: 1px; height: 14px; background: ${ltDividerColor}; display: inline-block; flex-shrink: 0;"></span>
                  <span class="lt-stage-sub text-sm font-semibold opacity-90 whitespace-nowrap" style="color: ${theme.subColor}; font-family: ${enFontStack}; letter-spacing: 0.02em; font-variant-numeric: tabular-nums;">
                    ${formatParallelRefHtml(englishParallel)}
                  </span>
                ` : ''}
              </div>
            </div>

            <!-- TIER 2: SCULPTED SANCTUARY SCRIPTURE PLATE (Dual Contact+Ambient Shadow + Live Shader/Video Backdrop + Optional Corner Accent) -->
            <div
              class="lt-broadcast-plate relative flex flex-col"
              style="background: ${theme.cardBg}; border: 1px solid ${theme.borderColor}; border-radius: ${plateRadius}; overflow: visible; ${ltTextShadow}"
            >
              ${ltDynBg}
              <div class="pointer-events-none absolute inset-0" style="background: ${ltAtmoHighlight}; border-radius: ${plateRadius};"></div>
              <div class="lt-stage-verse relative z-10 px-6 py-4 flex items-center justify-between gap-4">
                <div class="flex flex-col gap-2 min-w-0 flex-1">
                  ${showTeBlock ? `
                    <div style="color: ${theme.textColor}; font-size: ${teFontSize}; font-weight: ${fontWeight}; line-height: 1.50; letter-spacing: 0; text-wrap: pretty;">
                      ${teProcessed.html}
                    </div>
                  ` : ''}
                  ${showEnBlock ? `
                    <div style="color: ${(showTeBlock && ltMode === 'ref_dual') ? ltDualEnColor : theme.textColor}; font-size: ${enFontSize}; font-weight: 600; line-height: 1.40; font-family: ${enFontStack}; text-wrap: pretty; ${(showTeBlock && ltMode === 'ref_dual') ? `padding-top: 0.55rem; border-top: 1px solid ${ltDividerColor};` : ''}">
                      ${enProcessed.html}
                    </div>
                  ` : ''}
                </div>
                ${ltCornerAccentSvg ? `
                  <div class="shrink-0 flex items-center justify-center pl-1 select-none pointer-events-none" style="opacity: 0.88;">
                    ${ltCornerAccentSvg}
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }
