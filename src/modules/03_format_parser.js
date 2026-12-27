    // ============================================================================
    // 3. HELPER FUNCTIONS: FORMATTING & SMART PARSER
    // ============================================================================
    function getBookById(id) {
      return BIBLE_BOOKS.find(b => b.id === Number(id)) || BIBLE_BOOKS[42];
    }

    function getBookDisplayName(book, lang) {
      if (!book) return '';
      if (lang === 'custom') {
        return state.customBookNames[book.id] || book.te;
      }
      return book[lang] || book.te;
    }

    function formatVerseSuffix(chapter, verseStart, verseEnd) {
      if (verseEnd && Number(verseEnd) > Number(verseStart)) {
        return `${chapter}:${verseStart}–${verseEnd}`;
      }
      return `${chapter}:${verseStart}`;
    }

    function formatWholeChapterCitation(book, chapter, lang) {
      if (!book) return '';
      if (lang === 'te' || lang === 'te_full') {
        // Use full traditional title (e.g. యోహాను సువార్త 12వ అధ్యాయము) for natural Telugu reading
        const teTitle = book.te_full || book.te;
        return `${teTitle} ${chapter}వ అధ్యాయము`;
      }
      if (lang === 'en') {
        return `${book.en} Chapter ${chapter}`;
      }
      if (lang === 'hi') {
        return `${book.hi} अध्याय ${chapter}`;
      }
      if (lang === 'ta') {
        return `${book.ta} ${chapter}-ம் அதிகாரம்`;
      }
      const customName = state.customBookNames[book.id] || book.te_full || book.te;
      return `${customName} ${chapter}వ అధ్యాయము`;
    }

    function getFormattedCitation(bookId = state.bookId, chapter = state.chapter, verseStart = state.verseStart, verseEnd = state.verseEnd, lang = state.lang, wholeChapter = state.wholeChapter) {
      const book = getBookById(bookId);
      if (wholeChapter || !verseStart) {
        return formatWholeChapterCitation(book, chapter, lang);
      }
      const bookName = getBookDisplayName(book, lang);
      const suffix = formatVerseSuffix(chapter, verseStart, verseEnd);
      return `${bookName} ${suffix}`;
    }

    function getEnglishParallelCitation(bookId = state.bookId, chapter = state.chapter, verseStart = state.verseStart, verseEnd = state.verseEnd, wholeChapter = state.wholeChapter) {
      const book = getBookById(bookId);
      if (wholeChapter || !verseStart) {
        return `${book.en} Chapter ${chapter}`;
      }
      const suffix = formatVerseSuffix(chapter, verseStart, verseEnd);
      return `${book.en} ${suffix}`;
    }

    // Smart Omnibox Parser:
    // - "yoh 12" or "యోహాను 12" -> Whole Chapter: యోహాను సువార్త 12వ అధ్యాయము
    // - "yoh 15:4" or "yoh 15 4" -> Single Verse: యోహాను 15:4
    // - "yoh 15:4-15" or "jn 15 4 15" -> Verse Range: యోహాను 15:4-15
    function parseQuickCommand(rawInput) {
      const str = (rawInput || '').trim()
        .replace(/వ\s*అధ్యాయము/giu, '')
        .replace(/అధ్యాయము/giu, '')
        .replace(/సువార్త/giu, '')
        .replace(/\bchapter\b/gi, '')
        .replace(/\bch\b/gi, '')
        .trim();
      if (!str) return null;

      const regex = /^([1-3]?\s*[^\d:]+?)\s*(\d+)(?:[\s:.,]+(\d+))?(?:[\s\-–—:,]+(\d+))?$/u;
      const m = str.match(regex);

      let bookQuery = '';
      let ch = 1;
      let v1 = null;
      let v2 = null;

      if (m) {
        bookQuery = m[1].trim().toLowerCase();
        ch = parseInt(m[2], 10) || 1;
        v1 = m[3] ? parseInt(m[3], 10) : null;
        v2 = m[4] ? parseInt(m[4], 10) : null;
      } else {
        bookQuery = str.toLowerCase();
        const matchedBookOnly = findBestMatchingBook(bookQuery);
        if (matchedBookOnly) {
          return {
            book: matchedBookOnly,
            chapter: 1,
            verseStart: null,
            verseEnd: null,
            wholeChapter: true
          };
        }
        return null;
      }

      const matchedBook = findBestMatchingBook(bookQuery);
      if (!matchedBook) return null;

      const maxCh = matchedBook.verses.length;
      const safeCh = Math.min(Math.max(1, ch), maxCh);
      const maxV = matchedBook.verses[safeCh - 1] || 50;

      if (v1 === null) {
        return {
          book: matchedBook,
          chapter: safeCh,
          verseStart: null,
          verseEnd: null,
          wholeChapter: true
        };
      }

      const safeV1 = Math.min(Math.max(1, v1), maxV);
      let safeV2 = null;
      if (v2 && v2 > safeV1) {
        safeV2 = Math.min(v2, maxV);
      }

      return {
        book: matchedBook,
        chapter: safeCh,
        verseStart: safeV1,
        verseEnd: safeV2,
        wholeChapter: false
      };
    }

    function findBestMatchingBook(query) {
      const q = (query || '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (!q) return null;
      const qNoSpace = q.replace(/\s+/g, '');

      // 1. Exact alias or name match
      for (const b of BIBLE_BOOKS) {
        if (
          b.te.toLowerCase() === q ||
          b.te_full.toLowerCase() === q ||
          b.en.toLowerCase() === q ||
          b.en.toLowerCase().replace(/\s+/g, '') === qNoSpace ||
          b.hi.toLowerCase() === q ||
          b.ta.toLowerCase() === q ||
          b.aliases.some(a => a.toLowerCase() === q || a.toLowerCase().replace(/\s+/g, '') === qNoSpace)
        ) {
          return b;
        }
      }

      // 2. Prefix match on English, Telugu, Hindi, Tamil, or aliases
      for (const b of BIBLE_BOOKS) {
        if (
          b.te.toLowerCase().startsWith(q) ||
          b.en.toLowerCase().startsWith(q) ||
          b.en.toLowerCase().replace(/\s+/g, '').startsWith(qNoSpace) ||
          b.hi.toLowerCase().startsWith(q) ||
          b.ta.toLowerCase().startsWith(q) ||
          b.aliases.some(a => a.toLowerCase().startsWith(q) || a.toLowerCase().replace(/\s+/g, '').startsWith(qNoSpace))
        ) {
          return b;
        }
      }

      // 3. Substring match
      for (const b of BIBLE_BOOKS) {
        if (
          b.te.toLowerCase().includes(q) ||
          b.te_full.toLowerCase().includes(q) ||
          b.en.toLowerCase().includes(q) ||
          b.aliases.some(a => a.toLowerCase().includes(q))
        ) {
          return b;
        }
      }
      return null;
    }
