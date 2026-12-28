      // =========================================================================
      // SMART TYPO-TOLERANT MULTI-ENGINE IMAGE SEARCH (Wikipedia + Commons + Openverse)
      // Live Type-Ahead • Auto-Spelling Correction • Ranking • Orientation & Source Badges
      // =========================================================================
      const CHURCH_SEARCH_TERMS = [
        'William Carey', 'John Wesley', 'Charles Wesley', 'Charles Spurgeon', 'George Müller',
        'Hudson Taylor', 'Dwight L. Moody', 'Martin Luther', 'John Calvin', 'John Bunyan',
        'C. S. Lewis', 'Billy Graham', 'Amy Carmichael', 'Pandita Ramabai', 'Sadhu Sundar Singh',
        'Bakht Singh', 'J. Wilbur Chapman', 'Jonathan Edwards', 'George Whitefield', 'A. W. Tozer',
        'Corrie ten Boom', 'Dietrich Bonhoeffer', 'David Livingstone', 'Adoniram Judson', 'Jim Elliot',
        'Bethlehem', 'Nazareth', 'Jerusalem', 'Sea of Galilee', 'Mount Calvary', 'Golgotha',
        'Garden of Gethsemane', 'Jordan River', 'Capernaum', 'Mount Sinai', 'Jericho', 'Damascus',
        'Apostle Paul', 'Nativity of Jesus', 'Star of Bethlehem', 'Christmas Eve candlelight',
        'Manger', 'Shepherds Bethlehem', 'Magi', 'Last Supper', 'Empty Tomb'
      ];

      function editDistance(a, b) {
        a = a.toLowerCase(); b = b.toLowerCase();
        const m = a.length, n = b.length;
        if (!m) return n; if (!n) return m;
        const dp = Array.from({ length: n + 1 }, (_, i) => i);
        for (let i = 1; i <= m; i++) {
          let prev = i - 1; dp[0] = i;
          for (let j = 1; j <= n; j++) {
            const tmp = dp[j];
            dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
            prev = tmp;
          }
        }
        return dp[n];
      }

      function findLocalChurchTypoMatch(rawQuery) {
        const stop = new Set(['of', 'the', 'and', 'to', 'in', 'a', 'an']);
        const q = String(rawQuery || '').trim().toLowerCase();
        if (q.length < 4) return null;
        const qToks = q.split(/\s+/).filter(w => w && !stop.has(w));
        let best = null, bestScore = 0;
        for (const term of CHURCH_SEARCH_TERMS) {
          const t = term.toLowerCase();
          if (t === q) return null; // already exact
          const dist = editDistance(q, t);
          const sim = 1 - dist / Math.max(q.length, t.length);
          // Order-independent token fuzzy match (rescues "galilie sea" -> "Sea of Galilee", "carey willim" -> "William Carey")
          const tToks = t.split(/\s+/).filter(w => w && !stop.has(w));
          let tokScore = 0;
          if (qToks.length && tToks.length) {
            let sum = 0;
            for (const qw of qToks) {
              let bestW = 0;
              for (const tw of tToks) {
                const ws = 1 - editDistance(qw, tw) / Math.max(qw.length, tw.length);
                if (ws > bestW) bestW = ws;
              }
              sum += bestW;
            }
            tokScore = sum / qToks.length;
            if (qToks.length !== tToks.length) tokScore *= 0.90;
          }
          const score = Math.max(sim, tokScore);
          if (score >= 0.72 && score > bestScore) {
            bestScore = score;
            best = term;
          }
        }
        return best;
      }

      let lastSearchAllItems = [];
      let lastSearchDisplayLimit = 12;
      let lastSearchQueryUsed = '';
      let searchSuggestDebounce = null;
      let searchSuggestIdx = -1;

      function isGoodImageCandidate(url, w, h) {
        if (!url || /\.(pdf|djvu|ogv|webm|svg|tif|tiff|ogg|wav|mp3)(\?|$)/i.test(url)) return false;
        if (/icon|logo|flag_of|coat_of_arms|commons-logo|wikipedia-logo|disambig|padlock|edit-clear|question_book/i.test(url)) return false;
        if (w && h && (w < 200 || h < 180)) return false;
        return true;
      }

      async function wikiFuzzySuggest(query) {
        const params = new URLSearchParams({
          action: 'query', format: 'json', origin: '*',
          list: 'search', srsearch: query, srlimit: '5', srinfo: 'suggestion'
        });
        const res = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`).catch(() => null);
        if (!res || !res.ok) return { suggestion: null, titles: [] };
        const data = await res.json().catch(() => ({}));
        const suggestion = data?.query?.searchinfo?.suggestion || null;
        const titles = (data?.query?.search || []).map(s => s.title).filter(Boolean);
        return { suggestion, titles };
      }

      async function wikiOpenSearchTitles(query) {
        const params = new URLSearchParams({
          action: 'opensearch', format: 'json', origin: '*',
          search: query, limit: '6', namespace: '0'
        });
        const res = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`).catch(() => null);
        if (!res || !res.ok) return [];
        const data = await res.json().catch(() => []);
        return Array.isArray(data[1]) ? data[1] : [];
      }

      async function searchWikipediaImages(query, limit = 6) {
        const params = new URLSearchParams({
          action: 'query', format: 'json', origin: '*',
          generator: 'search', gsrnamespace: '0', gsrsearch: query, gsrlimit: String(limit),
          prop: 'pageimages|description|extracts', piprop: 'original|thumbnail', pithumbsize: '900',
          exintro: '1', explaintext: '1', exsentences: '2'
        });
        const res = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`).catch(() => null);
        if (!res || !res.ok) return [];
        const data = await res.json().catch(() => ({}));
        const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
        pages.sort((a, b) => (a.index || 99) - (b.index || 99));
        return pages.map(pg => {
          const url = (pg.original && pg.original.source) || (pg.thumbnail && pg.thumbnail.source) || '';
          const thumb = (pg.thumbnail && pg.thumbnail.source) || url;
          const w = (pg.thumbnail && pg.thumbnail.width) || (pg.original && pg.original.width) || 0;
          const h = (pg.thumbnail && pg.thumbnail.height) || (pg.original && pg.original.height) || 0;
          if (!isGoodImageCandidate(url, w, h)) return null;
          return {
            title: pg.title || query,
            url, thumb, w, h,
            source: 'Wiki',
            description: pg.description || '',
            extract: pg.extract || ''
          };
        }).filter(Boolean);
      }

      async function searchWikimediaCommons(query, limit = 10) {
        const params = new URLSearchParams({
          action: 'query', format: 'json', origin: '*',
          generator: 'search', gsrnamespace: '6', gsrsearch: query, gsrlimit: String(limit),
          prop: 'imageinfo', iiprop: 'url|size|mime', iiurlwidth: '900'
        });
        const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`).catch(() => null);
        if (!res || !res.ok) return [];
        const data = await res.json().catch(() => ({}));
        const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
        pages.sort((a, b) => (a.index || 99) - (b.index || 99));
        return pages.map(pg => {
          const info = pg.imageinfo && pg.imageinfo[0];
          if (!info) return null;
          if (info.mime && !/^image\/(jpeg|jpg|png|webp)$/i.test(info.mime)) return null;
          const u = info.thumburl || info.url;
          if (!isGoodImageCandidate(info.url || u, info.width, info.height)) return null;
          return {
            title: (pg.title || '').replace(/^File:/i, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' '),
            url: u, thumb: u, w: info.width || 0, h: info.height || 0,
            source: 'Commons'
          };
        }).filter(Boolean);
      }

      async function searchOpenverse(query, limit = 10) {
        const res = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=${limit}&mature=false`).catch(() => null);
        if (!res || !res.ok) return [];
        const data = await res.json().catch(() => ({}));
        return (data.results || []).map(r => {
          const u = r.url || r.thumbnail;
          const t = r.thumbnail || r.url;
          if (!isGoodImageCandidate(u, r.width, r.height)) return null;
          return { title: r.title || query, url: u, thumb: t, w: r.width || 0, h: r.height || 0, source: 'Openverse' };
        }).filter(Boolean);
      }

      function dedupeAndRankImages(items, query) {
        const seen = new Set();
        const qLower = String(query || '').toLowerCase();
        const qTokens = qLower.split(/\s+/).filter(Boolean);
        const out = [];
        for (const it of items) {
          if (!it || !it.url) continue;
          const normKey = it.url.split('?')[0].replace(/\/thumb\//, '/').replace(/\/\d+px-[^/]+$/, '').toLowerCase();
          if (seen.has(normKey)) continue;
          seen.add(normKey);
          const tLower = (it.title || '').toLowerCase();
          let score = it.source === 'Wiki' ? 20 : (it.source === 'Openverse' ? 12 : 10);
          if (tLower === qLower) score += 25;
          qTokens.forEach(tok => { if (tLower.includes(tok)) score += 6; });
          if (it.w && it.h && it.w >= 600 && it.h >= 500) score += 5;
          out.push(Object.assign({}, it, { _score: score }));
        }
        out.sort((a, b) => b._score - a._score);
        return out;
      }

      function applyPickedSearchResult(picked, forceBio = false) {
        if (!picked) return;
        state.mediaImageSrc = picked.url;
        const curTitle = (state.mediaTitle || '').trim();
        const isFreshSearchPick = Boolean(lastSearchQueryUsed && lastSearchQueryUsed.toLowerCase() !== curTitle.toLowerCase());
        const isDefaultOrBlankTitle = !curTitle || curTitle === 'William Carey' || curTitle === SERMON_MEDIA_PRESETS[0]?.title || curTitle === lastSearchQueryUsed;
        const shouldFillBio = forceBio || (picked.title && (isDefaultOrBlankTitle || isFreshSearchPick));
        if (shouldFillBio && picked.title) {
          state.mediaTitle = picked.title;
          const tEl = document.getElementById('mediaTitleInput');
          if (tEl) tEl.value = picked.title;
          if (picked.description || picked.extract) {
            const bio = normalizeChurchBio(picked.title, picked.description || '', picked.extract || '');
            state.mediaRawRole = bio.role;
            state.mediaRawYears = bio.years;
            const formattedSub = formatChurchSubtitle(bio.role, bio.years, state.mediaSubMode || 'role_years');
            state.mediaSubtitle = formattedSub;
            const sEl = document.getElementById('mediaSubtitleInput');
            if (sEl) sEl.value = formattedSub;
          }
        }
        if (picked.w && picked.h && picked.w > picked.h * 1.18) {
          state.mediaFitMode = 'contain_blur';
        } else {
          state.mediaFitMode = 'cover';
        }
        syncUiControlsFromState();
        renderAll();
        showToast(`Staged (${picked.source}): ${picked.title}`);
      }

      function renderMediaSearchResults(items, meta = {}) {
        const strip = document.getElementById('mediaSearchResultsStrip');
        const metaBar = document.getElementById('mediaSearchMetaBar');
        const noteEl = document.getElementById('mediaSearchCorrectionNote');
        const btnUseTop = document.getElementById('btnSearchUseTop');
        const btnMore = document.getElementById('btnSearchLoadMore');
        if (!strip) return;
        lastSearchAllItems = Array.isArray(items) ? items : [];
        if (!lastSearchAllItems.length) {
          strip.classList.add('hidden');
          strip.innerHTML = '';
          if (metaBar) {
            metaBar.classList.toggle('hidden', !meta.note);
            if (noteEl) noteEl.textContent = meta.note || '';
            btnUseTop?.classList.add('hidden');
            btnMore?.classList.add('hidden');
          }
          return;
        }
        const shown = lastSearchAllItems.slice(0, lastSearchDisplayLimit);
        strip.classList.remove('hidden');
        strip.innerHTML = shown.map((it, i) => {
          const isWide = it.w && it.h && it.w > it.h * 1.15;
          const orient = it.w && it.h ? (isWide ? 'Wide' : 'Tall') : '';
          return `
            <button type="button" data-search-pick="${i}" class="media-search-pick-btn rounded-md overflow-hidden bg-[#121216] border border-white/10 hover:border-amber-400/75 aspect-video relative group transition" title="${escapeHtml((it.title || 'Image') + ' • ' + (it.source || ''))}">
              <img src="${escapeHtml(it.thumb || it.url)}" alt="" class="w-full h-full object-cover" loading="lazy" onerror="this.closest('button')?.remove()" />
              <span class="absolute top-0.5 left-0.5 px-1 rounded bg-black/75 text-[8px] font-semibold text-zinc-200">${escapeHtml(it.source || '')}</span>
              ${orient ? `<span class="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/75 text-[8px] text-zinc-300">${orient}</span>` : ''}
            </button>
          `;
        }).join('');
        strip.querySelectorAll('.media-search-pick-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const picked = shown[parseInt(btn.getAttribute('data-search-pick'), 10)];
            applyPickedSearchResult(picked);
          });
        });
        if (metaBar) {
          metaBar.classList.remove('hidden');
          if (noteEl) {
            noteEl.innerHTML = meta.correctedFrom
              ? `Auto-corrected <span class="line-through text-zinc-500">${escapeHtml(meta.correctedFrom)}</span> → <strong class="text-amber-300">${escapeHtml(meta.correctedTo)}</strong> (${lastSearchAllItems.length} found)`
              : (meta.note || `${lastSearchAllItems.length} images found — click any thumbnail to stage`);
          }
          btnUseTop?.classList.remove('hidden');
          btnMore?.classList.toggle('hidden', lastSearchAllItems.length <= lastSearchDisplayLimit);
        }
      }

      async function runSmartImageSearch(overrideQuery) {
        clearTimeout(searchSuggestDebounce);
        const inputEl = document.getElementById('wikiImageSearchInput');
        const rawQ = (overrideQuery !== undefined ? overrideQuery : (inputEl?.value || '')).trim();
        if (!rawQ) return;
        if (inputEl && overrideQuery !== undefined) inputEl.value = rawQ;
        const sugBox = document.getElementById('mediaSearchSuggestBox');
        if (sugBox) { sugBox.classList.add('hidden'); sugBox.innerHTML = ''; }

        lastSearchDisplayLimit = 12;
        const src = state.mediaSearchSource || 'smart';
        showToast(`Searching images for "${rawQ}"…`);

        try {
          // Parallel typo detection: instant local church dict + live Wikipedia suggestion
          const localFix = findLocalChurchTypoMatch(rawQ);
          let effectiveQuery = rawQ;
          let correctedFrom = null;

          const runEngines = async (q) => {
            if (src === 'commons') {
              const [cHits, wHits] = await Promise.all([searchWikimediaCommons(q, 14), searchWikipediaImages(q, 4)]);
              return dedupeAndRankImages([...cHits, ...wHits], q);
            }
            if (src === 'openverse') {
              const [oHits, cHits] = await Promise.all([searchOpenverse(q, 14), searchWikimediaCommons(q, 6)]);
              return dedupeAndRankImages([...oHits, ...cHits], q);
            }
            if (src === 'wiki') {
              const [wHits, cHits] = await Promise.all([searchWikipediaImages(q, 8), searchWikimediaCommons(q, 8)]);
              return dedupeAndRankImages([...wHits, ...cHits], q);
            }
            // 'smart' (All 3 engines in parallel!)
            const [wHits, cHits, oHits] = await Promise.all([
              searchWikipediaImages(q, 6),
              searchWikimediaCommons(q, 10),
              searchOpenverse(q, 8)
            ]);
            return dedupeAndRankImages([...wHits, ...cHits, ...oHits], q);
          };

          const [initialHits, fuzzy] = await Promise.all([
            runEngines(rawQ),
            wikiFuzzySuggest(rawQ)
          ]);
          let hits = initialHits;

          // Auto-correct retry: prefer verified local church/Bible dictionary over generic Wikipedia suggestion
          const bestFix = localFix || fuzzy.suggestion || (hits.length < 2 && fuzzy.titles[0] ? fuzzy.titles[0] : null);
          if (bestFix && bestFix.toLowerCase() !== rawQ.toLowerCase() && (hits.length < 4 || fuzzy.suggestion || localFix)) {
            const fixHits = await runEngines(bestFix);
            if (fixHits.length >= hits.length) {
              effectiveQuery = bestFix;
              correctedFrom = rawQ;
              hits = dedupeAndRankImages([...fixHits, ...hits], bestFix);
            }
          }

          lastSearchQueryUsed = effectiveQuery;
          if (!hits.length) {
            renderMediaSearchResults([], { note: `No images found for "${rawQ}" — try another keyword or paste with Ctrl+V` });
            showToast('No images found — try simpler words or Ctrl+V');
            return;
          }

          renderMediaSearchResults(hits, correctedFrom ? { correctedFrom, correctedTo: effectiveQuery } : {});
          showToast(correctedFrom ? `Corrected "${correctedFrom}" → "${effectiveQuery}" (${hits.length} images)` : `Found ${hits.length} images`);
        } catch (err) {
          showToast('Offline: Paste any image from clipboard (Ctrl+V)');
        }
      }

      async function updateSearchSuggestions(val) {
        const box = document.getElementById('mediaSearchSuggestBox');
        if (!box) return;
        const q = String(val || '').trim();
        if (q.length < 2) { box.classList.add('hidden'); box.innerHTML = ''; return; }
        const localHits = CHURCH_SEARCH_TERMS.filter(t => t.toLowerCase().includes(q.toLowerCase()) || (q.length >= 4 && (1 - editDistance(q, t) / Math.max(q.length, t.length)) >= 0.65)).slice(0, 3);
        const wikiHits = await wikiOpenSearchTitles(q);
        const merged = [];
        [...localHits, ...wikiHits].forEach(s => { if (s && !merged.some(m => m.toLowerCase() === s.toLowerCase())) merged.push(s); });
        if (!merged.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
        searchSuggestIdx = -1;
        box.classList.remove('hidden');
        box.innerHTML = merged.slice(0, 6).map((s, i) => `
          <button type="button" data-suggest-q="${escapeHtml(s)}" class="media-suggest-item w-full text-left px-2.5 py-1.5 text-[11px] text-zinc-200 hover:bg-white/10 transition flex items-center justify-between">
            <span>${escapeHtml(s)}</span>
            <span class="text-[9px] text-zinc-500">↵</span>
          </button>
        `).join('');
        box.querySelectorAll('.media-suggest-item').forEach(btn => {
          btn.addEventListener('mousedown', (ev) => {
            ev.preventDefault();
            runSmartImageSearch(btn.getAttribute('data-suggest-q'));
          });
        });
      }

      document.getElementById('btnSearchWikiImage')?.addEventListener('click', () => runSmartImageSearch());
      document.getElementById('btnSearchUseTop')?.addEventListener('click', () => {
        if (lastSearchAllItems[0]) applyPickedSearchResult(lastSearchAllItems[0]);
      });
      document.getElementById('btnSearchLoadMore')?.addEventListener('click', () => {
        lastSearchDisplayLimit += 12;
        renderMediaSearchResults(lastSearchAllItems, { note: `Showing ${Math.min(lastSearchAllItems.length, lastSearchDisplayLimit)} of ${lastSearchAllItems.length}` });
      });
      const searchInputEl = document.getElementById('wikiImageSearchInput');
      searchInputEl?.addEventListener('input', (e) => {
        clearTimeout(searchSuggestDebounce);
        searchSuggestDebounce = setTimeout(() => updateSearchSuggestions(e.target.value), 260);
      });
      searchInputEl?.addEventListener('blur', () => {
        setTimeout(() => document.getElementById('mediaSearchSuggestBox')?.classList.add('hidden'), 180);
      });
      searchInputEl?.addEventListener('keydown', (e) => {
        const box = document.getElementById('mediaSearchSuggestBox');
        const items = box ? Array.from(box.querySelectorAll('.media-suggest-item')) : [];
        if (e.key === 'ArrowDown' && items.length) {
          e.preventDefault();
          searchSuggestIdx = (searchSuggestIdx + 1) % items.length;
          items.forEach((el, i) => el.classList.toggle('bg-white/10', i === searchSuggestIdx));
        } else if (e.key === 'ArrowUp' && items.length) {
          e.preventDefault();
          searchSuggestIdx = (searchSuggestIdx - 1 + items.length) % items.length;
          items.forEach((el, i) => el.classList.toggle('bg-white/10', i === searchSuggestIdx));
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (searchSuggestIdx >= 0 && items[searchSuggestIdx]) {
            runSmartImageSearch(items[searchSuggestIdx].getAttribute('data-suggest-q'));
          } else {
            runSmartImageSearch();
          }
        } else if (e.key === 'Escape') {
          box?.classList.add('hidden');
        }
      });

      // Global Clipboard Image Paste (Ctrl+V) with Auto Canvas Optimization
      window.addEventListener('paste', (e) => {
        const items = e.clipboardData && e.clipboardData.items;
        if (!items) return;
        for (const item of items) {
          if (item.type && item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (!file) continue;
            ingestImageFileOptimized(file, 'Clipboard Image');
            break;
          }
        }
      });

      // Queue & History Actions
      document.getElementById('btnResetDefaultPresets').addEventListener('click', () => {
        state.queue = DEFAULT_QUEUE.slice();
        safeSetStorage(STORAGE_KEY_QUEUE, state.queue);
        renderQueueAndHistory();
        showToast('Restored Sample Bible Verses');
      });
      document.getElementById('btnClearHistory').addEventListener('click', () => {
        state.history = [];
        savePersistedHistory();
        renderQueueAndHistory();
      });

      // Global Theme & Seasonal Pack Engine (Cohesive across Bible LT, Full-Screen, Scene Overlay, Lyrics, Media & Message Title)
      function applyGlobalTheme(themeKey, opts = {}) {
        if (!themeKey || !THEME_CONFIGS[themeKey]) return;
        const wasXmas = String(state.theme || '').startsWith('xmas_');
        const nextIsXmas = String(themeKey).startsWith('xmas_');
        if (!wasXmas && nextIsXmas) {
          state.classicBackupPrefs = {
            theme: state.theme,
            fsBackdropSource: state.fsBackdropSource,
            fsShaderPreset: state.fsShaderPreset,
            fsShaderMotion: state.fsShaderMotion,
            fsTexture: state.fsTexture,
            fsTextureOpacity: state.fsTextureOpacity,
            fsDimmer: state.fsDimmer
          };
        }
        state.theme = themeKey;
        const pairing = THEME_SHADER_PAIRINGS[themeKey];
        if (pairing && (opts.forcePair || state.themeLinkShader !== false)) {
          state.fsBackdropSource = 'shader';
          state.fsShaderPreset = pairing.fsShaderPreset;
          if (pairing.fsShaderEngine) state.fsShaderEngine = pairing.fsShaderEngine;
          if (pairing.fsFlutedGlass !== undefined) state.fsFlutedGlass = pairing.fsFlutedGlass;
          if (pairing.fsFlutedPanes !== undefined) state.fsFlutedPanes = pairing.fsFlutedPanes;
          state.fsTexture = pairing.fsTexture;
          state.fsTextureOpacity = pairing.fsTextureOpacity;
          state.fsDimmer = pairing.fsDimmer;
          if (opts.updateMotif !== false) {
            state.seasonalMotif = pairing.seasonalMotif || (nextIsXmas ? 'bethlehem_star' : 'none');
          }
        }
        syncUiControlsFromState();
        if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
        renderAll();
        scheduleSavePreferences();
        if (!opts.skipToast) {
          const pretty = {
            xmas_bethlehem: 'Bethlehem Star', xmas_evergreen: 'Sacred Evergreen',
            xmas_burgundy: 'Candlelight Crimson', xmas_snow_ivory: 'Silent Night Ivory',
            royal_gold: 'Royal Gold', sacred_crimson: 'Sacred Ruby',
            emerald_sanctuary: 'Emerald Gold', clean_light: 'Broadcast Ivory'
          }[themeKey] || themeKey.replace(/_/g, ' ');
          showToast(`Global Theme: ${pretty}`);
        }
      }

      function applySeasonalPack(packKey) {
        if (packKey === 'classic_sunday') {
          const b = state.classicBackupPrefs || {
            theme: 'royal_gold',
            fsBackdropSource: 'shader',
            fsShaderPreset: 'holy_cobalt',
            fsShaderEngine: 'fluted_glass',
            fsFlutedGlass: 82,
            fsFlutedPanes: 7,
            fsTexture: 'none',
            fsTextureOpacity: 8,
            fsDimmer: 12
          };
          state.theme = b.theme || 'royal_gold';
          state.fsBackdropSource = b.fsBackdropSource || 'shader';
          state.fsShaderPreset = b.fsShaderPreset || 'holy_cobalt';
          state.fsShaderEngine = b.fsShaderEngine || 'fluted_glass';
          state.fsFlutedGlass = b.fsFlutedGlass !== undefined ? b.fsFlutedGlass : 82;
          state.fsFlutedPanes = b.fsFlutedPanes !== undefined ? b.fsFlutedPanes : 7;
          state.fsTexture = b.fsTexture || 'none';
          state.fsTextureOpacity = b.fsTextureOpacity !== undefined ? b.fsTextureOpacity : 8;
          state.fsDimmer = b.fsDimmer !== undefined ? b.fsDimmer : 12;
          state.fsBgBlend = 'normal';
          state.seasonalMotif = 'none';
          state.seasonalCornerAccent = false;
          syncUiControlsFromState();
          if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
          renderAll();
          scheduleSavePreferences();
          showToast('Classic Sunday pack restored');
          return;
        }
        const pk = SEASONAL_PACK_PRESETS[packKey];
        if (!pk) return;
        const shouldLinkBg = state.themeLinkShader !== false || packKey === 'xmas_ivory' || pk.fsBackdropSource === 'media';
        applyGlobalTheme(pk.theme, { forcePair: shouldLinkBg, updateMotif: true, skipToast: true });
        if (shouldLinkBg) {
          state.fsBackdropSource = pk.fsBackdropSource;
          state.fsShaderPreset = pk.fsShaderPreset;
          if (pk.fsShaderEngine) state.fsShaderEngine = pk.fsShaderEngine;
          if (pk.fsFlutedGlass !== undefined) state.fsFlutedGlass = pk.fsFlutedGlass;
          state.fsTexture = pk.fsTexture;
          state.fsTextureOpacity = pk.fsTextureOpacity;
          state.fsDimmer = pk.fsDimmer;
          state.fsBgBlend = pk.fsBgBlend || 'normal';
          if (pk.fsBackdropSource === 'media' && pk.fsCustomBgUrl) {
            // Preflight: keep live WebGL Shader + Manger Parallax active immediately (zero 404 console error),
            // and auto-upgrade to local loop video ONLY if the file actually exists in ./backgrounds/!
            state.fsBackdropSource = 'shader';
            state.fsCustomBgUrl = pk.fsCustomBgUrl;
            state.fsCustomBgKind = pk.fsCustomBgKind || 'video';
            const targetUrl = pk.fsCustomBgUrl;
            fetchBridgeWithFallback('/backgrounds-list', { mode: 'cors', cache: 'no-store' })
              .then(hit => (hit && hit.res ? hit.res.json() : []))
              .then((items) => {
                const exists = Array.isArray(items) && items.some(it => it && it.url === targetUrl);
                if (exists && state.fsCustomBgUrl === targetUrl) {
                  state.fsBackdropSource = 'media';
                  syncUiControlsFromState();
                  renderAll();
                } else if (window.VakyaCastV2?.store && state.fsCustomBgUrl === targetUrl) {
                  window.VakyaCastV2.store.dispatch('MEDIA_HEALTH', {
                    status: 'fallback_shader',
                    message: `${pk.label} loop video not in ./backgrounds — Live WebGL + Vector Nativity active`
                  }, state);
                  if (window.VakyaCastV2?.inspector) window.VakyaCastV2.inspector.updateGlobalInspectorStatus(state);
                }
              })
              .catch(() => {});
          }
        }
        state.seasonalMotif = pk.seasonalMotif;
        syncUiControlsFromState();
        if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
        renderAll();
        scheduleSavePreferences();
        showToast(shouldLinkBg ? `Christmas Pack: ${pk.label}` : `Theme Only (BG kept): ${pk.label}`);
      }

      // Wire Global Theme Popover in Top Header (viewport-clamped so it NEVER clips in compact OBS Docks!)
      const btnThemePop = document.getElementById('btnGlobalThemeToggle');
      const themePop = document.getElementById('globalThemePopoverMenu');
      function positionGlobalThemePopover() {
        if (!btnThemePop || !themePop || themePop.classList.contains('hidden')) return;
        const rect = btnThemePop.getBoundingClientRect();
        const popW = Math.min(296, window.innerWidth - 16);
        themePop.style.width = `${popW}px`;
        const left = Math.max(8, Math.min(rect.right - popW, window.innerWidth - popW - 8));
        const popH = themePop.offsetHeight || 360;
        const top = Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - popH - 8));
        themePop.style.left = `${Math.round(left)}px`;
        themePop.style.top = `${Math.round(top)}px`;
      }
      btnThemePop?.addEventListener('click', (e) => {
        e.stopPropagation();
        themePop?.classList.toggle('hidden');
        document.getElementById('toolsPopoverMenu')?.classList.add('hidden');
        positionGlobalThemePopover();
      });
      window.addEventListener('resize', positionGlobalThemePopover);
      document.addEventListener('click', (e) => {
        if (themePop && !themePop.classList.contains('hidden') && !themePop.contains(e.target) && e.target !== btnThemePop) {
          themePop.classList.add('hidden');
        }
      });

      document.querySelectorAll('.theme-preset-btn, .global-quick-theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          applyGlobalTheme(btn.getAttribute('data-theme'));
        });
      });

      // Global Stage Look Popover Controls (Engines, Palettes & Live Worship Energy work from Bible, Media, Lyrics & OBS Dock!)
      document.querySelectorAll('.global-engine-btn').forEach(btn => {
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
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.global-shader-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsShaderPreset = btn.getAttribute('data-shader') || 'holy_cobalt';
          state.fsBackdropSource = 'shader';
          syncUiControlsFromState();
          if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });
      document.querySelectorAll('.global-energy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          state.fsEnergy = btn.getAttribute('data-fs-energy') || 'lift';
          syncUiControlsFromState();
          if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
          renderStagePreview();
          broadcastStateToOverlays();
          scheduleSavePreferences();
        });
      });

      // Sync Link-Shader & Star-Emblem checkboxes (both Style tab and Header Popover)
      ['chkThemeLinkShader', 'chkThemeLinkShaderGlobal'].forEach(id => {
        document.getElementById(id)?.addEventListener('change', (e) => {
          state.themeLinkShader = Boolean(e.target.checked);
          syncUiControlsFromState();
          if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
          renderAll();
          scheduleSavePreferences();
          showToast(state.themeLinkShader ? 'Global Look Linked (All 10 Surfaces)' : 'Mixed mode: Card Theme & Backdrop independent');
        });
      });
      // Hydrate mini inline SVG previews for all 6-icon Seasonal Motif picker strips (single source of truth!)
      document.querySelectorAll('.seasonal-motif-btn[data-motif]').forEach(btn => {
        const mKey = btn.getAttribute('data-motif') || 'none';
        if (mKey === 'none') {
          btn.innerHTML = '<span class="leading-none text-[10px] font-semibold">Off</span>';
        } else {
          btn.innerHTML = getSeasonalMotifSvg(mKey, 16, 'currentColor');
        }
        btn.addEventListener('click', () => {
          state.seasonalMotif = mKey;
          syncUiControlsFromState();
          if (typeof syncLyricsUiPills === 'function') syncLyricsUiPills();
          renderAll();
          scheduleSavePreferences();
        });
      });
      document.getElementById('chkSeasonalCornerAccent')?.addEventListener('change', (e) => {
        state.seasonalCornerAccent = Boolean(e.target.checked);
        renderAll();
        scheduleSavePreferences();
      });
      document.querySelectorAll('.seasonal-pack-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          applySeasonalPack(btn.getAttribute('data-seasonal-pack'));
        });
      });

      document.getElementById('selectScreenPosition').addEventListener('change', (e) => {
        state.position = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('selectAnimStyle').addEventListener('change', (e) => {
        state.animStyle = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('selectFontFamily').addEventListener('change', (e) => {
        state.fontFamily = e.target.value;
        renderStagePreview();
        broadcastStateToOverlays();
      });
      document.getElementById('selectAutoHide').addEventListener('change', (e) => {
        state.autoHideSeconds = parseInt(e.target.value, 10) || 0;
        scheduleSavePreferences();
        if (state.isLive) startAutoHideIfConfigured();
      });
      document.getElementById('rangeBadgeScale').addEventListener('input', (e) => {
        state.scalePercent = parseInt(e.target.value, 10) || 100;
        document.getElementById('scaleValueLabel').textContent = `${state.scalePercent}%`;
        if (typeof scheduleStageRender === 'function') scheduleStageRender(true);
        else { renderStagePreview(); broadcastStateToOverlays(); }
      });
      document.getElementById('chkShowBibleIcon').addEventListener('change', (e) => {
        state.showBibleIcon = e.target.checked;
        renderStagePreview();
        broadcastStateToOverlays();
      });

      // Custom Book Names Editor Buttons
      document.getElementById('btnCopyTeluguToCustom').addEventListener('click', () => {
        BIBLE_BOOKS.forEach(b => { state.customBookNames[b.id] = b.te; });
        renderCustomBookNamesEditor();
        showToast('Loaded Telugu Names into Editor');
      });
      document.getElementById('btnCopyEnglishToCustom').addEventListener('click', () => {
        BIBLE_BOOKS.forEach(b => { state.customBookNames[b.id] = b.en; });
        renderCustomBookNamesEditor();
        showToast('Loaded English Names into Editor');
      });
      document.getElementById('btnSaveCustomBookNames').addEventListener('click', () => {
        document.querySelectorAll('.custom-book-input').forEach(inp => {
          const id = parseInt(inp.getAttribute('data-custom-book-id'), 10);
          if (id && inp.value.trim()) {
            state.customBookNames[id] = inp.value.trim();
          }
        });
        safeSetStorage(STORAGE_KEY_CUSTOM_BOOKS, state.customBookNames);
        state.lang = 'custom';
        document.getElementById('selectPrimaryLang').value = 'custom';
        renderAll();
        showToast('Saved Custom Book Names');
      });
