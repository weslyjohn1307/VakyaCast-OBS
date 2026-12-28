    // ============================================================================
    // 1. COMPLETE 66-BOOK MULTILINGUAL BIBLE METADATA DATABASE
    //    Includes: Telugu Concise (యోహాను), Telugu Full (యోహాను సువార్త),
    //    English, Hindi, Tamil, Phonetic Search Aliases, and Chapter Verse Counts
    // ============================================================================
    const BIBLE_BOOKS = [
      // OLD TESTAMENT (39)
      { id: 1, testament: 'OT', te: 'ఆదికాండము', te_full: 'ఆదికాండము', en: 'Genesis', hi: 'उत्पत्ति', ta: 'ஆதியாகமம்', aliases: ['gen', 'ge', 'gn', 'aadi', 'adi', 'aadikandamu', 'ఆది'], verses: [31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26] },
      { id: 2, testament: 'OT', te: 'నిర్గమకాండము', te_full: 'నిర్గమకాండము', en: 'Exodus', hi: 'निर्गमन', ta: 'யாத்திராகமம்', aliases: ['exo', 'ex', 'nirgama', 'nir', 'నిర్గమ'], verses: [22,25,22,31,23,30,25,32,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38] },
      { id: 3, testament: 'OT', te: 'లేవీయకాండము', te_full: 'లేవీయకాండము', en: 'Leviticus', hi: 'लैव्यवस्था', ta: 'லேவியராகமம்', aliases: ['lev', 'lv', 'le', 'levi', 'లేవీ'], verses: [17,16,17,35,19,30,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34] },
      { id: 4, testament: 'OT', te: 'సంఖ్యాకాండము', te_full: 'సంఖ్యాకాండము', en: 'Numbers', hi: 'गिनती', ta: 'எண்ணாகமம்', aliases: ['num', 'nm', 'nu', 'sankhya', 'san', 'సంఖ్యా'], verses: [54,34,51,49,31,27,89,26,23,36,35,16,33,45,41,50,13,32,22,29,35,41,30,25,18,65,23,31,40,16,54,42,56,29,34,13] },
      { id: 5, testament: 'OT', te: 'ద్వితీయోపదేశకాండము', te_full: 'ద్వితీయోపదేశకాండము', en: 'Deuteronomy', hi: 'व्यवस्थाविवरण', ta: 'உபாகமம்', aliases: ['deu', 'dt', 'deut', 'dwitiya', 'dwi', 'ద్వితీ'], verses: [46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12] },
      { id: 6, testament: 'OT', te: 'యెహొషువ', te_full: 'యెహొషువ', en: 'Joshua', hi: 'यहोशू', ta: 'யோசுவா', aliases: ['jos', 'josh', 'js', 'yehoshuva', 'yeh', 'యెహొ'], verses: [18,24,17,24,15,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33] },
      { id: 7, testament: 'OT', te: 'న్యాయాధిపతులు', te_full: 'న్యాయాధిపతులు', en: 'Judges', hi: 'न्यायियों', ta: 'நியாயாதிபதிகள்', aliases: ['jdg', 'jg', 'judg', 'nyaya', 'న్యాయా'], verses: [36,23,31,24,31,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25] },
      { id: 8, testament: 'OT', te: 'రూతు', te_full: 'రూతు', en: 'Ruth', hi: 'रूत', ta: 'ரூத்', aliases: ['rut', 'rt', 'ruth', 'ruthu', 'రూతు'], verses: [22,23,18,22] },
      { id: 9, testament: 'OT', te: '1 సమూయేలు', te_full: 'సమూయేలు మొదటి గ్రంథము', en: '1 Samuel', hi: '1 शमूएल', ta: '1 சாமுவேல்', aliases: ['1sam', '1sm', '1sa', '1 samuel', '1 samuyelu', 'సమూయేలు 1'], verses: [28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,42,15,23,29,22,44,25,12,25,11,31,13] },
      { id: 10, testament: 'OT', te: '2 సమూయేలు', te_full: 'సమూయేలు రెండవ గ్రంథము', en: '2 Samuel', hi: '2 शमूएल', ta: '2 சாமுவேல்', aliases: ['2sam', '2sm', '2sa', '2 samuel', '2 samuyelu', 'సమూయేలు 2'], verses: [27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25] },
      { id: 11, testament: 'OT', te: '1 రాజులు', te_full: 'రాజులు మొదటి గ్రంథము', en: '1 Kings', hi: '1 राजा', ta: '1 இராஜாக்கள்', aliases: ['1kgs', '1ki', '1kn', '1 kings', '1 rajulu', 'రాజులు 1'], verses: [53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,53] },
      { id: 12, testament: 'OT', te: '2 రాజులు', te_full: 'రాజులు రెండవ గ్రంథము', en: '2 Kings', hi: '2 राजा', ta: '2 இராஜாக்கள்', aliases: ['2kgs', '2ki', '2kn', '2 kings', '2 rajulu', 'రాజులు 2'], verses: [18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30] },
      { id: 13, testament: 'OT', te: '1 దినవృత్తాంతములు', te_full: 'దినవృత్తాంతములు మొదటి గ్రంథము', en: '1 Chronicles', hi: '1 इतिहास', ta: '1 நாளாகமம்', aliases: ['1chr', '1ch', '1 chronicles', '1 dina', 'దిన 1'], verses: [54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30] },
      { id: 14, testament: 'OT', te: '2 దినవృత్తాంతములు', te_full: 'దినవృత్తాంతములు రెండవ గ్రంథము', en: '2 Chronicles', hi: '2 इतिहास', ta: '2 நாளாகமம்', aliases: ['2chr', '2ch', '2 chronicles', '2 dina', 'దిన 2'], verses: [17,18,17,22,14,42,22,18,31,19,23,16,22,15,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23] },
      { id: 15, testament: 'OT', te: 'ఎజ్రా', te_full: 'ఎజ్రా', en: 'Ezra', hi: 'एज्रा', ta: 'எஸ்றா', aliases: ['ezr', 'ez', 'ezra', 'ఎజ్రా'], verses: [11,70,13,24,17,22,28,36,15,44] },
      { id: 16, testament: 'OT', te: 'నెహెమ్యా', te_full: 'నెహెమ్యా', en: 'Nehemiah', hi: 'नहेमायाह', ta: 'நெகேமியா', aliases: ['neh', 'nh', 'ne', 'nehemya', 'నెహె'], verses: [11,20,32,23,19,19,73,18,38,39,36,47,31] },
      { id: 17, testament: 'OT', te: 'ఎస్తేరు', te_full: 'ఎస్తేరు', en: 'Esther', hi: 'एस्तेर', ta: 'எஸ்தர்', aliases: ['est', 'es', 'esther', 'estheru', 'ఎస్తేరు'], verses: [22,23,15,17,14,14,10,17,32,3] },
      { id: 18, testament: 'OT', te: 'యోబు', te_full: 'యోబు గ్రంథము', en: 'Job', hi: 'अय्यूब', ta: 'யோபு', aliases: ['job', 'jb', 'yobu', 'యోబు'], verses: [22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,22,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,37,16,33,24,41,30,24,34,17] },
      { id: 19, testament: 'OT', te: 'కీర్తనలు', te_full: 'కీర్తనల గ్రంథము', en: 'Psalms', hi: 'भजन संहिता', ta: 'சங்கீதம்', aliases: ['psa', 'ps', 'psalm', 'psalms', 'keertanalu', 'keerthanalu', 'kirtanalu', 'కీర్తన'], verses: [6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6] },
      { id: 20, testament: 'OT', te: 'సామెతలు', te_full: 'సామెతలు', en: 'Proverbs', hi: 'नीतिवचन', ta: 'நீதிமொழிகள்', aliases: ['pro', 'pr', 'prov', 'sametalu', 'samethalu', 'సామె'], verses: [33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31] },
      { id: 21, testament: 'OT', te: 'ప్రసంగి', te_full: 'ప్రసంగి', en: 'Ecclesiastes', hi: 'सभोपदेशक', ta: 'பிரசங்கி', aliases: ['ecc', 'ec', 'prasangi', 'ప్రసంగి'], verses: [18,26,22,16,20,12,29,17,18,20,10,14] },
      { id: 22, testament: 'OT', te: 'పరమగీతము', te_full: 'పరమగీతము', en: 'Song of Solomon', hi: 'श्रेष्ठगीत', ta: 'உன்னதப்பாட்டு', aliases: ['sng', 'sn', 'song', 'sos', 'paramageethamu', 'పరమ'], verses: [17,17,11,16,16,13,13,14] },
      { id: 23, testament: 'OT', te: 'యెషయా', te_full: 'యెషయా గ్రంథము', en: 'Isaiah', hi: 'यशायाह', ta: 'ஏசாயா', aliases: ['isa', 'is', 'yeshaya', 'yesaya', 'యెషయా'], verses: [31,22,26,6,30,13,25,22,21,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,25,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,12,25,24] },
      { id: 24, testament: 'OT', te: 'యిర్మీయా', te_full: 'యిర్మీయా', en: 'Jeremiah', hi: 'यिर्मयाह', ta: 'எரேமியா', aliases: ['jer', 'jr', 'yirmiya', 'ירמיהו', 'యిర్మీయా'], verses: [19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34] },
      { id: 25, testament: 'OT', te: 'విలాపవాక్యములు', te_full: 'విలాపవాక్యములు', en: 'Lamentations', hi: 'विलापगीत', ta: 'புலம்பல்', aliases: ['lam', 'lm', 'vilapa', 'విలాప'], verses: [22,22,66,22,22] },
      { id: 26, testament: 'OT', te: 'యెహెజ్కేలు', te_full: 'యెహెజ్కేలు', en: 'Ezekiel', hi: 'यहेजकेल', ta: 'எசேக்கியேல்', aliases: ['ezk', 'ek', 'ezek', 'yehezkelu', 'యెహె'], verses: [28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,49,32,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35] },
      { id: 27, testament: 'OT', te: 'దానియేలు', te_full: 'దానియేలు', en: 'Daniel', hi: 'दानिय्येल', ta: 'தானியேல்', aliases: ['dan', 'dn', 'da', 'daniyelu', 'దాని'], verses: [21,49,30,37,31,28,28,27,27,21,45,13] },
      { id: 28, testament: 'OT', te: 'హొషేయ', te_full: 'హొషేయ', en: 'Hosea', hi: 'होशे', ta: 'ஓசியா', aliases: ['hos', 'hs', 'hosheya', 'హొషేయ'], verses: [11,23,5,19,15,11,16,14,17,15,12,14,16,9] },
      { id: 29, testament: 'OT', te: 'యోవేలు', te_full: 'యోవేలు', en: 'Joel', hi: 'योएल', ta: 'யோவேல்', aliases: ['jol', 'jl', 'joel', 'yovelu', 'యోవేలు'], verses: [20,32,21] },
      { id: 30, testament: 'OT', te: 'ఆమోసు', te_full: 'ఆమోసు', en: 'Amos', hi: 'आमोस', ta: 'ஆமோஸ்', aliases: ['amo', 'am', 'amos', 'amosu', 'ఆమోసు'], verses: [15,16,15,13,27,14,17,14,15] },
      { id: 31, testament: 'OT', te: 'ఓబద్యా', te_full: 'ఓబద్యా', en: 'Obadiah', hi: 'ओबद्दाह', ta: 'ஒபதியா', aliases: ['oba', 'ob', 'obadya', 'ఓబద్యా'], verses: [21] },
      { id: 32, testament: 'OT', te: 'యోనా', te_full: 'యోనా', en: 'Jonah', hi: 'योना', ta: 'யோனா', aliases: ['jon', 'jnh', 'yona', 'యోనా'], verses: [17,10,10,11] },
      { id: 33, testament: 'OT', te: 'మీకా', te_full: 'మీకా', en: 'Micah', hi: 'मीका', ta: 'மீகா', aliases: ['mic', 'mc', 'mika', 'meeka', 'మీకా'], verses: [16,13,12,13,15,16,20] },
      { id: 34, testament: 'OT', te: 'నహూము', te_full: 'నహూము', en: 'Nahum', hi: 'नहूम', ta: 'நாகூம்', aliases: ['nam', 'na', 'nah', 'nahumu', 'నహూము'], verses: [15,13,19] },
      { id: 35, testament: 'OT', te: 'హబక్కూకు', te_full: 'హబక్కూకు', en: 'Habakkuk', hi: 'हबक्कूक', ta: 'ஆபகூக்', aliases: ['hab', 'hk', 'habakkuku', 'హబ'], verses: [17,20,19] },
      { id: 36, testament: 'OT', te: 'జెఫన్యా', te_full: 'జెఫన్యా', en: 'Zephaniah', hi: 'सपन्याह', ta: 'செப்பனியா', aliases: ['zep', 'zp', 'zeph', 'zephanya', 'జెఫన్యా'], verses: [18,15,20] },
      { id: 37, testament: 'OT', te: 'హగ్గయి', te_full: 'హగ్గయి', en: 'Haggai', hi: 'हाग्गै', ta: 'ஆகாய்', aliases: ['hag', 'hg', 'haggayi', 'హగ్గయి'], verses: [15,23] },
      { id: 38, testament: 'OT', te: 'జెకర్యా', te_full: 'జెకర్యా', en: 'Zechariah', hi: 'जकर्याह', ta: 'சகரியா', aliases: ['zec', 'zc', 'zech', 'zekarya', 'జెకర్యా'], verses: [21,13,10,14,11,15,14,23,17,12,17,14,9,21] },
      { id: 39, testament: 'OT', te: 'మలాకీ', te_full: 'మలాకీ', en: 'Malachi', hi: 'मलाकी', ta: 'மல்கியா', aliases: ['mal', 'ml', 'malaki', 'మలాకీ'], verses: [14,17,18,6] },

      // NEW TESTAMENT (27)
      { id: 40, testament: 'NT', te: 'మత్తయి', te_full: 'మత్తయి సువార్త', en: 'Matthew', hi: 'मत्ती', ta: 'மத்தேயு', aliases: ['mat', 'mt', 'matt', 'matthayi', 'mathayi', 'మత్తయి'], verses: [25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20] },
      { id: 41, testament: 'NT', te: 'మార్కు', te_full: 'మార్కు సువార్త', en: 'Mark', hi: 'मरकुस', ta: 'மாற்கு', aliases: ['mrk', 'mk', 'mr', 'mark', 'marku', 'మార్కు'], verses: [45,28,35,41,43,56,37,38,50,52,33,44,37,72,47,20] },
      { id: 42, testament: 'NT', te: 'లూకా', te_full: 'లూకా సువార్త', en: 'Luke', hi: 'लूका', ta: 'லூக்கா', aliases: ['luk', 'lk', 'luke', 'luka', 'లూకా'], verses: [80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53] },
      { id: 43, testament: 'NT', te: 'యోహాను', te_full: 'యోహాను సువార్త', en: 'John', hi: 'यूहन्ना', ta: 'யோவான்', aliases: ['jhn', 'jn', 'jh', 'john', 'yohanu', 'yoh', 'yo', 'యోహాను'], verses: [51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25] },
      { id: 44, testament: 'NT', te: 'అపొస్తలుల కార్యములు', te_full: 'అపొస్తలుల కార్యములు', en: 'Acts', hi: 'प्रेरितों के काम', ta: 'அப்போஸ்தலர்', aliases: ['act', 'ac', 'acts', 'apostalula', 'apo', 'అపొ'], verses: [26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31] },
      { id: 45, testament: 'NT', te: 'రోమీయులకు', te_full: 'రోమీయులకు', en: 'Romans', hi: 'रोमियो', ta: 'ரோமர்', aliases: ['rom', 'rm', 'ro', 'romans', 'romiyulaku', 'రోమీ'], verses: [32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27] },
      { id: 46, testament: 'NT', te: '1 కొరింథీయులకు', te_full: '1 కొరింథీయులకు', en: '1 Corinthians', hi: '1 कुरिन्थियों', ta: '1 கொரிந்தியர்', aliases: ['1cor', '1co', '1cr', '1 corinthians', '1 korinthi', '1 కొరింథీ'], verses: [31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24] },
      { id: 47, testament: 'NT', te: '2 కొరింథీయులకు', te_full: '2 కొరింథీయులకు', en: '2 Corinthians', hi: '2 कुरिन्थियों', ta: '2 கொரிந்தியர்', aliases: ['2cor', '2co', '2cr', '2 corinthians', '2 korinthi', '2 కొరింథీ'], verses: [24,17,18,18,21,18,16,24,15,18,33,21,14] },
      { id: 48, testament: 'NT', te: 'గలతీయులకు', te_full: 'గలతీయులకు', en: 'Galatians', hi: 'गलातियों', ta: 'கலாத்தியர்', aliases: ['gal', 'gl', 'ga', 'galatians', 'galathiyulaku', 'గలతీ'], verses: [24,21,29,31,26,18] },
      { id: 49, testament: 'NT', te: 'ఎఫెసీయులకు', te_full: 'ఎఫెసీయులకు', en: 'Ephesians', hi: 'इफिसियों', ta: 'எபேசியர்', aliases: ['eph', 'ep', 'ephesians', 'ephesiyulaku', 'ఎఫెసీ'], verses: [23,22,21,32,33,24] },
      { id: 50, testament: 'NT', te: 'ఫిలిప్పీయులకు', te_full: 'ఫిలిప్పీయులకు', en: 'Philippians', hi: 'फिलिप्पियों', ta: 'பிலிப்பியர்', aliases: ['php', 'ph', 'phil', 'philippians', 'philippi', 'ఫిలిప్పీ'], verses: [30,30,21,23] },
      { id: 51, testament: 'NT', te: 'కొలొస్సయులకు', te_full: 'కొలొస్సయులకు', en: 'Colossians', hi: 'कुलुस्सियों', ta: 'கொலோசெயர்', aliases: ['col', 'cl', 'colossians', 'kolossayulaku', 'కొలొస్స'], verses: [29,23,25,18] },
      { id: 52, testament: 'NT', te: '1 థెస్సలొనీకయులకు', te_full: '1 థెస్సలొనీకయులకు', en: '1 Thessalonians', hi: '1 थिस्सलुनीकियों', ta: '1 தெசலோனிக்கேயர்', aliases: ['1thess', '1th', '1 thessalonians', '1 thessaloniki', '1 థెస్స'], verses: [10,20,13,18,28] },
      { id: 53, testament: 'NT', te: '2 థెస్సలొనీకయులకు', te_full: '2 థెస్సలొనీకయులకు', en: '2 Thessalonians', hi: '2 थिस्सलुनीकियों', ta: '2 தெசலோனிக்கேயர்', aliases: ['2thess', '2th', '2 thessalonians', '2 thessaloniki', '2 థెస్స'], verses: [12,17,18] },
      { id: 54, testament: 'NT', te: '1 తిమోతికి', te_full: '1 తిమోతికి', en: '1 Timothy', hi: '1 तीमुथियुस', ta: '1 தீமோத்தேயு', aliases: ['1tim', '1tm', '1ti', '1 timothy', '1 timothiki', '1 తిమోతి'], verses: [20,15,16,16,25,21] },
      { id: 55, testament: 'NT', te: '2 తిమోతికి', te_full: '2 తిమోతికి', en: '2 Timothy', hi: '2 तीमुथियुस', ta: '2 தீமோத்தேயு', aliases: ['2tim', '2tm', '2ti', '2 timothy', '2 timothiki', '2 తిమోతి'], verses: [18,26,17,22] },
      { id: 56, testament: 'NT', te: 'తీతుకు', te_full: 'తీతుకు', en: 'Titus', hi: 'तीतुस', ta: 'தீத்து', aliases: ['tit', 'tt', 'ti', 'titus', 'theethuku', 'తీతుకు'], verses: [16,15,15] },
      { id: 57, testament: 'NT', te: 'ఫిలేమోనుకు', te_full: 'ఫిలేమోనుకు', en: 'Philemon', hi: 'फिलेमोन', ta: 'பிலேமோன்', aliases: ['phm', 'pl', 'phlm', 'philemon', 'philemonuku', 'ఫిలేమోను'], verses: [25] },
      { id: 58, testament: 'NT', te: 'హెబ్రీయులకు', te_full: 'హెబ్రీయులకు', en: 'Hebrews', hi: 'इब्रानियों', ta: 'எபிரெயர்', aliases: ['heb', 'hb', 'hebrews', 'hebriyulaku', 'హెబ్రీ'], verses: [14,18,19,16,14,20,28,13,28,39,40,29,25] },
      { id: 59, testament: 'NT', te: 'యాకోబు', te_full: 'యాకోబు', en: 'James', hi: 'याकूब', ta: 'யாக்கோபு', aliases: ['jas', 'jm', 'jam', 'james', 'yakobu', 'యాకోబు'], verses: [27,26,18,17,20] },
      { id: 60, testament: 'NT', te: '1 పేతురు', te_full: '1 పేతురు', en: '1 Peter', hi: '1 पतरस', ta: '1 பேதுரு', aliases: ['1pet', '1pt', '1pe', '1 peter', '1 pethuru', '1 పేతురు'], verses: [25,25,22,19,14] },
      { id: 61, testament: 'NT', te: '2 పేతురు', te_full: '2 పేతురు', en: '2 Peter', hi: '2 पतरस', ta: '2 பேதுரு', aliases: ['2pet', '2pt', '2pe', '2 peter', '2 pethuru', '2 పేతురు'], verses: [21,22,18] },
      { id: 62, testament: 'NT', te: '1 యోహాను', te_full: '1 యోహాను', en: '1 John', hi: '1 यूहन्ना', ta: '1 யோவான்', aliases: ['1jn', '1jh', '1jo', '1 john', '1 yohanu', '1 యోహాను'], verses: [10,29,24,21,21] },
      { id: 63, testament: 'NT', te: '2 యోహాను', te_full: '2 యోహాను', en: '2 John', hi: '2 यूहन्ना', ta: '2 யோவான்', aliases: ['2jn', '2jh', '2jo', '2 john', '2 yohanu', '2 యోహాను'], verses: [13] },
      { id: 64, testament: 'NT', te: '3 యోహాను', te_full: '3 యోహాను', en: '3 John', hi: '3 यूहन्ना', ta: '3 யோவான்', aliases: ['3jn', '3jh', '3jo', '3 john', '3 yohanu', '3 యోహాను'], verses: [14] },
      { id: 65, testament: 'NT', te: 'యూదా', te_full: 'యూదా', en: 'Jude', hi: 'यहूदा', ta: 'யூதா', aliases: ['jud', 'jd', 'jude', 'yuda', 'యూదా'], verses: [25] },
      { id: 66, testament: 'NT', te: 'ప్రకటన', te_full: 'ప్రకటన గ్రంథము', en: 'Revelation', hi: 'प्रकाशित वाक्य', ta: 'வெளிப்படுத்தின விசேஷம்', aliases: ['rev', 'rv', 're', 'revelation', 'prakatana', 'ప్రకటన'], verses: [20,29,22,11,14,17,17,13,21,11,19,17,18,20,8,21,18,24,21,15,27,21] }
    ];

    // ============================================================================
    // 2. APPLICATION STATE & SAFE STORAGE WRAPPERS
    // ============================================================================
    const STORAGE_KEY_STATE = 'vakyacast_lt_live_state_v1';
    const STORAGE_KEY_CUSTOM_BOOKS = 'vakyacast_lt_custom_books_v1';
    const STORAGE_KEY_QUEUE = 'vakyacast_lt_queue_v1';
    const STORAGE_KEY_PREFS = 'vakyacast_lt_prefs_v2';

    function safeGetStorage(key) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (err) {
        return null;
      }
    }

    function safeSetStorage(key, val) {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch (err) {
        // Ignore storage quota / sandbox restrictions
      }
    }

    const DEFAULT_QUEUE = [
      { bookId: 43, chapter: 12, verseStart: null, verseEnd: null, wholeChapter: true },
      { bookId: 43, chapter: 15, verseStart: 4, verseEnd: null, wholeChapter: false },
      { bookId: 43, chapter: 15, verseStart: 4, verseEnd: 15, wholeChapter: false },
      { bookId: 19, chapter: 23, verseStart: null, verseEnd: null, wholeChapter: true },
      { bookId: 19, chapter: 23, verseStart: 1, verseEnd: 6, wholeChapter: false },
      { bookId: 43, chapter: 3, verseStart: 16, verseEnd: null, wholeChapter: false },
      { bookId: 45, chapter: 8, verseStart: 28, verseEnd: 39, wholeChapter: false },
      { bookId: 1, chapter: 1, verseStart: 1, verseEnd: 5, wholeChapter: false }
    ];

    // ============================================================================
    // 2B. BUILT-IN CORE SCRIPTURE CORPUS (EXACT BSI TELUGU O.V. + ENGLISH KJV)
    //     Works 100% offline immediately; full 66 books auto-load via GitHub Raw
    //     or local JSON/XML import and persist in IndexedDB (VakyaCastBibleDB_v1).
    // ============================================================================
    const BUILTIN_BIBLE_CORPUS = {
      // Genesis 1 (ఆదికాండము 1)
      "1:1:1": {
        te: "ఆదియందు దేవుడు భూమ్యాకాశములను సృజించెను.",
        en: "In the beginning God created the heaven and the earth."
      },
      "1:1:2": {
        te: "భూమి నిరాకారముగాను శూన్యముగాను ఉండెను; చీకటి అగాధజలముల పైన ఉండెను; దేవుని ఆత్మ జలములపైన అల్లాడుచుండెను.",
        en: "And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters."
      },
      "1:1:3": {
        te: "దేవుడు వెలుగు కమ్మని పలుకగా వెలుగు కలిగెను.",
        en: "And God said, Let there be light: and there was light."
      },
      "1:1:4": {
        te: "వెలుగు మంచిదైనట్టు దేవుడు చూచెను; దేవుడు వెలుగును చీకటిని వేరుపరచెను.",
        en: "And God saw the light, that it was good: and God divided the light from the darkness."
      },
      "1:1:5": {
        te: "దేవుడు వెలుగునకు పగలని పేరు పెట్టెను, చీకటికి రాత్రి అని పేరు పెట్టెను. అస్తమయమును ఉదయమును కలుగగా మొదటి దినమాయెను.",
        en: "And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day."
      },
      // 2 Samuel 7:28 (2 సమూయేలు 7:28)
      "10:7:28": {
        te: "ప్రభువా యెహోవా, నీవే దేవుడవు, నీ మాటలు సత్యములు, ఈ మేలును నీ దాసునికి చేయుదునని నీవు సెలవిచ్చియున్నావు.",
        en: "And now, O Lord GOD, thou art that God, and thy words be true, and thou hast promised this goodness unto thy servant:"
      },
      // 1 Chronicles 16:34 (1 దినవృత్తాంతములు 16:34)
      "13:16:34": {
        te: "యెహోవా ఉత్తముడు, ఆయన కృప నిరంతరముండును, ఆయనకు కృతజ్ఞతాస్తుతులు చెల్లించుడి.",
        en: "O give thanks unto the LORD; for he is good; for his mercy endureth for ever."
      },
      // Psalms 19:7 (కీర్తనల గ్రంథము 19:7)
      "19:19:7": {
        te: "యెహోవా నియమించిన ధర్మశాస్త్రము యథార్థమైనది, అది ప్రాణమును తెప్పరిల్లజేయును; యెహోవా శాసనము నమ్మదగినది, అది బుద్ధిహీనులను జ్ఞానులుగా చేయును.",
        en: "The law of the LORD is perfect, converting the soul: the testimony of the LORD is sure, making wise the simple."
      },
      // Psalms 23:1-6 (కీర్తనల గ్రంథము 23:1-6)
      "19:23:1": {
        te: "యెహోవా నా కాపరి, నాకు లేమి కలుగదు.",
        en: "The LORD is my shepherd; I shall not want."
      },
      "19:23:2": {
        te: "పచ్చికగల చోట్లను ఆయన నన్ను పరుండజేయుచున్నాడు; శాంతికరమైన జలములయొద్ద నన్ను నడిపించుచున్నాడు.",
        en: "He maketh me to lie down in green pastures: he leadeth me beside the still waters."
      },
      "19:23:3": {
        te: "నా ప్రాణమునకు ఆయన సేదదీర్చుచున్నాడు; తన నామమునుబట్టి నీతిమార్గములలో నన్ను నడిపించుచున్నాడు.",
        en: "He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake."
      },
      "19:23:4": {
        te: "గాఢాంధకారపు లోయలో నేను సంచరించినను ఏ అపాయమునకు భయపడను; నీవు నాకు తోడై యుందువు, నీ దుడ్డుకర్రయు నీ దండమును నన్ను ఆదరించును.",
        en: "Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me."
      },
      "19:23:5": {
        te: "నా శత్రువులయెదుట నీవు నాకు భోజనము సిద్ధపరచుదువు; నూనెతో నా తల అంటియున్నావు, నా గిన్నె నిండి పొర్లుచున్నది.",
        en: "Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over."
      },
      "19:23:6": {
        te: "నేను బ్రదుకు దినములన్నియు కృపాక్షేమములే నా వెంట వచ్చును; చిరకాలము యెహోవా మందిరములో నేను నివాసము చేసెదను.",
        en: "Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever."
      },
      // Psalms 34:8 (కీర్తనల గ్రంథము 34:8)
      "19:34:8": {
        te: "యెహోవా ఉత్తముడని రుచి చూచి తెలుసుకొనుడి; ఆయనను ఆశ్రయించు నరుడు ధన్యుడు.",
        en: "O taste and see that the LORD is good: blessed is the man that trusteth in him."
      },
      // Psalms 84:11 (కీర్తనల గ్రంథము 84:11)
      "19:84:11": {
        te: "దేవుడైన యెహోవా సూర్యుడును కేడెమునై యున్నాడు; యెహోవా కృపయు ఘనతయు అనుగ్రహించును, యథార్థముగా ప్రవర్తించువారికి ఆయన ఏ మేలును నిరాకరింపడు.",
        en: "For the LORD God is a sun and shield: the LORD will give grace and glory: no good thing will he withhold from them that walk uprightly."
      },
      // Psalms 91:1-2 (కీర్తనల గ్రంథము 91:1-2)
      "19:91:1": {
        te: "మహోన్నతుని చాటున నివసించువాడే సర్వశక్తుని నీడను విశ్రమించువాడు.",
        en: "He that dwelleth in the secret place of the most High shall abide under the shadow of the Almighty."
      },
      "19:91:2": {
        te: "ఆయన నా ఆశ్రయము నా కోట, నేను నమ్ముకొను నా దేవుడని నేను యెహోవానుగూర్చి చెప్పుదును.",
        en: "I will say of the LORD, He is my refuge and my fortress: my God; in him will I trust."
      },
      // Psalms 100:5 (కీర్తనల గ్రంథము 100:5)
      "19:100:5": {
        te: "యెహోవా దయాళుడు, ఆయన కృప నిత్యముండును, ఆయన సత్యము తరతరములుండును.",
        en: "For the LORD is good; his mercy is everlasting; and his truth endureth to all generations."
      },
      // Psalms 121:1-2 (కీర్తనల గ్రంథము 121:1-2)
      "19:121:1": {
        te: "కొండలతట్టు నా కన్నులెత్తుచున్నాను; నాకు సహాయము ఎక్కడినుండి వచ్చును?",
        en: "I will lift up mine eyes unto the hills, from whence cometh my help."
      },
      "19:121:2": {
        te: "భూమ్యాకాశములను సృజించిన యెహోవాయొద్దనుండి నాకు సహాయము వచ్చును.",
        en: "My help cometh from the LORD, which made heaven and earth."
      },
      // Psalms 145:9 (కీర్తనల గ్రంథము 145:9)
      "19:145:9": {
        te: "యెహోవా అందరికిని ఉపకారి, ఆయన కనికరములు ఆయన సమస్త కార్యములమీద నున్నవి.",
        en: "The LORD is good to all: and his tender mercies are over all his works."
      },
      // Isaiah 26:3 (యెషయా 26:3)
      "23:26:3": {
        te: "ఎవని మనస్సు నీమీద ఆనుకొనునో వానిని నీవు పూర్ణశాంతిగలవానిగా కాపాడుదువు; ఏలయనగా వాడు నీయందు విశ్వాసముంచియున్నాడు.",
        en: "Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee."
      },
      // Isaiah 40:31 (యెషయా 40:31)
      "23:40:31": {
        te: "యెహోవాకొరకు ఎదురుచూచువారు నూతన బలము పొందుదురు; వారు పక్షిరాజులవలె రెక్కలు చాపి పైకి ఎగురుదురు, అలయక పరుగెత్తుదురు, సొమ్మసిల్లక నడిచిపోవుదురు.",
        en: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint."
      },
      // Isaiah 54:10 (యెషయా 54:10)
      "23:54:10": {
        te: "పర్వతములు తొలగిపోయినను మెట్టలు తత్తరిల్లినను నా కృప నీయొద్దనుండి తొలగిపోదు, నా సమాధాన నిబంధన తత్తరిల్లదు అని నీయందు జాలిపడు యెహోవా సెలవిచ్చుచున్నాడు.",
        en: "For the mountains shall depart, and the hills be removed; but my kindness shall not depart from thee, neither shall the covenant of my peace be removed, saith the LORD that hath mercy on thee."
      },
      // Nahum 1:7 (నహూము 1:7)
      "34:1:7": {
        te: "యెహోవా ఉత్తముడు, శ్రమదినమందు ఆయన ఆశ్రయదుర్గముగా నున్నాడు; తనయందు నమ్మికయుంచువారిని ఆయన ఎరుగును.",
        en: "The LORD is good, a strong hold in the day of trouble; and he knoweth them that trust in him."
      },
      // Matthew 11:28 (మత్తయి 11:28)
      "40:11:28": {
        te: "ప్రయాసపడి భారము మోసికొనుచున్న సమస్త జనులారా, నా యొద్దకు రండి; నేను మీకు విశ్రాంతి కలుగజేతును.",
        en: "Come unto me, all ye that labour and are heavy laden, and I will give you rest."
      },
      // Matthew 28:19-20 (మత్తయి 28:19-20)
      "40:28:19": {
        te: "కాబట్టి మీరు వెళ్లి, సమస్త జనులను శిష్యులనుగా చేయుడి; తండ్రి యొక్కయు కుమారుని యొక్కయు పరిశుద్ధాత్మ యొక్కయు నామములోనికి వారికి బాప్తిస్మమిచ్చుచు",
        en: "Go ye therefore, and teach all nations, baptizing them in the name of the Father, and of the Son, and of the Holy Ghost:"
      },
      "40:28:20": {
        te: "నేను మీకు ఏయే సంగతులను ఆజ్ఞాపించితినో వాటినన్నిటిని గైకొనవలెనని వారికి బోధించుడి. ఇదిగో నేను యుగసమాప్తి వరకు సదాకాలము మీతో కూడ ఉన్నానని వారితో చెప్పెను.",
        en: "Teaching them to observe all things whatsoever I have commanded you: and, lo, I am with you alway, even unto the end of the world. Amen."
      },
      // John 1:1 (యోహాను 1:1)
      "43:1:1": {
        te: "ఆదియందు వాక్యముండెను, వాక్యము దేవునియొద్ద ఉండెను, వాక్యము దేవుడై యుండెను.",
        en: "In the beginning was the Word, and the Word was with God, and the Word was God."
      },
      // John 3:16 (యోహాను 3:16)
      "43:3:16": {
        te: "దేవుడు లోకమును ఎంతో ప్రేమించెను. కాగా ఆయన తన అద్వితీయ కుమారునిగా పుట్టినవానియందు విశ్వాసముంచు ప్రతివాడును నశింపక నిత్యజీవము పొందునట్లు ఆయనను అనుగ్రహించెను.",
        en: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life."
      },
      // John 12:1-3 (యోహాను 12:1-3)
      "43:12:1": {
        te: "పస్కా పండుగకు ఆరు దినముల ముందు యేసు తాను మృతులలోనుండి లేపిన లాజరు ఉన్న బేతనియకు వచ్చెను.",
        en: "Then Jesus six days before the passover came to Bethany, where Lazarus was which had been dead, whom he raised from the dead."
      },
      "43:12:2": {
        te: "అక్కడ వారు ఆయనకు విందు చేసిరి; మార్త ఉపచారము చేయుచుండెను; లాజరు ఆయనతో కూడ భోజనమునకు కూర్చున్నవారిలో ఒకడు.",
        en: "There they made him a supper; and Martha served: but Lazarus was one of them that sat at the table with him."
      },
      // John 14:6 (యోహాను 14:6)
      "43:14:6": {
        te: "యేసు నేనే మార్గమును, సత్యమును, జీవమును; నా ద్వారానే తప్ప ఎవడును తండ్రియొద్దకు రాడు.",
        en: "Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me."
      },
      // John 15:1-15 (యోహాను 15:1-15)
      "43:15:1": {
        te: "నేను నిజమైన ద్రాక్షావల్లిని, నా తండ్రి వ్యవసాయకుడు.",
        en: "I am the true vine, and my Father is the husbandman."
      },
      "43:15:2": {
        te: "నాయందు ఫలింపని ప్రతి తీగెను ఆయన తీసివేయును; ఫలించు ప్రతి తీగె మరి ఎక్కువగా ఫలించునట్లు దానిని శుభ్రపరచును.",
        en: "Every branch in me that beareth not fruit he taketh away: and every branch that beareth fruit, he purgeth it, that it may bring forth more fruit."
      },
      "43:15:3": {
        te: "నేను మీతో చెప్పిన మాటనుబట్టి మీరు ఇప్పుడు పవిత్రులై యున్నారు.",
        en: "Now ye are clean through the word which I have spoken unto you."
      },
      "43:15:4": {
        te: "నాయందు నిలిచియుండుడి, మీయందు నేనును నిలిచియుందును. తీగె ద్రాక్షావల్లిలో నిలిచియుంటేనే గాని తనంతట తానే ఏలాగు ఫలింపదో, ఆలాగే నాయందు నిలిచియుంటేనే గాని మీరును ఫలింపరు.",
        en: "Abide in me, and I in you. As the branch cannot bear fruit of itself, except it abide in the vine; no more can ye, except ye abide in me."
      },
      "43:15:5": {
        te: "నేను ద్రాక్షావల్లిని, మీరు తీగెలు; ఎవడు నాయందు నిలిచియుండునో నేను ఎవనియందు నిలిచియుందునో వాడు బహుగా ఫలించును; నాకు వేరుగా ఉండి మీరేమియు చేయలేరు.",
        en: "I am the vine, ye are the branches: He that abideth in me, and I in him, the same bringeth forth much fruit: for without me ye can do nothing."
      },
      "43:15:6": {
        te: "ఎవడైనను నాయందు నిలిచియుండని యెడల వాడు తీగెవలె బయట పారవేయబడి ఎండిపోవును; మనుష్యులు అట్టివాటిని పోగుచేసి అగ్నిలో పారవేతురు, అవి కాలిపోవును.",
        en: "If a man abide not in me, he is cast forth as a branch, and is withered; and men gather them, and cast them into the fire, and they are burned."
      },
      "43:15:7": {
        te: "మీరు నాయందు నిలిచియుండి నా మాటలు మీయందు నిలిచియుండినయెడల మీకేది యిష్టమో అడుగుడి, అది మీకు అనుగ్రహింపబడును.",
        en: "If ye abide in me, and my words abide in you, ye shall ask what ye will, and it shall be done unto you."
      },
      "43:15:8": {
        te: "మీరు బహుగా ఫలించుటవలన నా తండ్రి మహిమపరచబడును; ఇందువలన మీరు నా శిష్యులగుదురు.",
        en: "Herein is my Father glorified, that ye bear much fruit; so shall ye be my disciples."
      },
      "43:15:9": {
        te: "తండ్రి నన్ను ఏలాగు ప్రేమించెనో నేనును మిమ్మును ఆలాగు ప్రేమించితిని; నా ప్రేమయందు నిలిచియుండుడి.",
        en: "As the Father hath loved me, so have I loved you: continue ye in my love."
      },
      "43:15:10": {
        te: "నేను నా తండ్రి ఆజ్ఞలు గైకొని ఆయన ప్రేమయందు నిలిచియున్న ప్రకారము మీరును నా ఆజ్ఞలు గైకొనినయెడల నా ప్రేమయందు నిలిచియుందురు.",
        en: "If ye keep my commandments, ye shall abide in my love; even as I have kept my Father's commandments, and abide in his love."
      },
      "43:15:11": {
        te: "నా సంతోషము మీయందు ఉండవలెననియు, మీ సంతోషము పరిపూర్ణము కావలెననియు ఈ సంగతులు మీతో చెప్పుచున్నాను.",
        en: "These things have I spoken unto you, that my joy might remain in you, and that your joy might be full."
      },
      "43:15:12": {
        te: "నేను మిమ్మును ప్రేమించిన ప్రకారము మీరును ఒకనినొకడు ప్రేమింపవలెననుటయే నా ఆజ్ఞ.",
        en: "This is my commandment, That ye love one another, as I have loved you."
      },
      "43:15:13": {
        te: "తన స్నేహితుల కొరకు తన ప్రాణము పెట్టువానికంటె ఎక్కువైన ప్రేమగలవాడెవడును లేడు.",
        en: "Greater love hath no man than this, that a man lay down his life for his friends."
      },
      "43:15:14": {
        te: "నేను మీకు ఆజ్ఞాపించువాటిని చేసినయెడల మీరు నా స్నేహితులై యుందురు.",
        en: "Ye are my friends, if ye do whatsoever I command you."
      },
      "43:15:15": {
        te: "దాసుడు తన యజమానుడు చేయుదానిని ఎరుగడు గనుక ఇకను మిమ్మును దాసులని పిలువక స్నేహితులని పిలుచుచున్నాను; ఎందుకనగా నేను నా తండ్రివలన వినిన సంగతులన్నిటిని మీకు తెలియజేసితిని.",
        en: "Henceforth I call you not servants; for the servant knoweth not what his lord doeth: but I have called you friends; for all things that I have heard of my Father I have made known unto you."
      },
      // Romans 8:28, 31, 38-39 (రోమీయులకు 8:28-39)
      "45:8:28": {
        te: "దేవుని ప్రేమించువారికి, అనగా ఆయన సంకల్పముచొప్పున పిలువబడినవారికి, మేలుకలుగుటకై సమస్తమును సమకూడి జరుగుచున్నవని ఎరుగుదుము.",
        en: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose."
      },
      "45:8:31": {
        te: "ఇట్లుండగా మనమేమందుము? దేవుడు మన పక్షముననుండగా మనకు విరోధియెవడు?",
        en: "What shall we then say to these things? If God be for us, who can be against us?"
      },
      "45:8:38": {
        te: "మరణమైనను జీవమైనను దేవదూతలైనను ప్రధానులైనను ఉన్నవైనను రాబోవువైనను అధికారులైనను ఎత్తయినను లోతయినను సృష్టింపబడిన మరి ఏదైనను,",
        en: "For I am persuaded, that neither death, nor life, nor angels, nor principalities, nor powers, nor things present, nor things to come,"
      },
      "45:8:39": {
        te: "మన ప్రభువైన క్రీస్తుయేసునందలి దేవుని ప్రేమనుండి మనలను ఎడబాపుటకు శక్తిగలవి కావని రూఢిగా నమ్ముచున్నాను.",
        en: "Nor height, nor depth, nor any other creature, shall be able to separate us from the love of God, which is in Christ Jesus our Lord."
      },
      // Ephesians 3:20-21 (ఎఫెసీయులకు 3:20-21)
      "49:3:20": {
        te: "మనలో కార్యసాధకమైన తన శక్తిచొప్పున మనము అడుగువాటికంటెను ఊహించువాటికంటెను అత్యధికముగా చేయ శక్తిగల దేవునికి,",
        en: "Now unto him that is able to do exceeding abundantly above all that we ask or think, according to the power that worketh in us,"
      },
      "49:3:21": {
        te: "క్రీస్తుయేసు మూలముగా సంఘములో తరతరములు సదాకాలము మహిమ కలుగును గాక. ఆమేన్.",
        en: "Unto him be glory in the church by Christ Jesus throughout all ages, world without end. Amen."
      },
      // Philippians 4:6-7, 13 (ఫిలిప్పీయులకు 4:6-7, 13)
      "50:4:6": {
        te: "దేనినిగూర్చియు చింతపడకుడి గాని ప్రతి విషయములోను ప్రార్థనవిజ్ఞాపనములచేత కృతజ్ఞతాపూర్వకముగా మీ విన్నపములు దేవునికి తెలియజేయుడి.",
        en: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God."
      },
      "50:4:7": {
        te: "అప్పుడు సమస్త జ్ఞానమునకు మించిన దేవుని సమాధానము యేసుక్రీస్తువలన మీ హృదయములకును మీ తలంపులకును కావలియుండును.",
        en: "And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus."
      },
      "50:4:13": {
        te: "నన్ను బలపరచువానియందే నేను సమస్తమును చేయగలను.",
        en: "I can do all things through Christ which strengtheneth me."
      },
      // Hebrews 11:1 (హెబ్రీయులకు 11:1)
      "58:11:1": {
        te: "విశ్వాసమనేది నిరీక్షింపబడువాటియొక్క నిజస్వరూపమును, అదృశ్యమైనవి యున్నవనుటకు రుజువునైయున్నది.",
        en: "Now faith is the substance of things hoped for, the evidence of things not seen."
      },
      // James 1:17 (యాకోబు 1:17)
      "59:1:17": {
        te: "శ్రేష్ఠమైన ప్రతి యీవును సంపూర్ణమైన ప్రతి వరమును, జ్యోతిర్మయుడగు తండ్రియొద్దనుండి వచ్చును; ఆయనయందు ఏ చంచలత్వమైనను గమనాగమనములవలన కలుగు ఏ ఛాయయైనను లేదు.",
        en: "Every good gift and every perfect gift is from above, and cometh down from the Father of lights, with whom is no variableness, neither shadow of turning."
      }
    };

    // Phonetic Tanglish -> Telugu Script Keyword Dictionary for Concordance Search
    const PHONETIC_TE_KEYWORDS = {
      preminchenu: 'ప్రేమించెను',
      prema: 'ప్రేమ',
      kaapari: 'కాపరి',
      kapari: 'కాపరి',
      yehova: 'యెహోవా',
      drakshavalli: 'ద్రాక్షావల్లి',
      theege: 'తీగె',
      vishwasamu: 'విశ్వాసము',
      viswasamu: 'విశ్వాసము',
      krupa: 'కృప',
      samadhanamu: 'సమాధానము',
      santhoshamu: 'సంతోషము',
      parishuddha: 'పరిశుద్ధ',
      nityajeevamu: 'నిత్యజీవము',
      jeevamu: 'జీవము',
      velugu: 'వెలుగు',
      utthamudu: 'ఉత్తముడు',
      sahayamu: 'సహాయము',
      ashrayamu: 'ఆశ్రయము',
      dhanyudu: 'ధన్యుడు',
      hrudayamu: 'హృదయము',
      prardhana: 'ప్రార్థన'
    };

    const SERMON_MEDIA_PRESETS = [
      {
        title: "William Carey (1761–1834)",
        subtitle: "Pioneer Bible Translator • Serampore Mission",
        svgDataUri: "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><radialGradient id="g1" cx="72%" cy="28%" r="78%"><stop offset="0%" stop-color="#2a2240"/><stop offset="55%" stop-color="#111322"/><stop offset="100%" stop-color="#07080f"/></radialGradient><linearGradient id="au1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f5d07a" stop-opacity="0"/><stop offset="50%" stop-color="#f5d07a" stop-opacity="0.85"/><stop offset="100%" stop-color="#f5d07a" stop-opacity="0"/></linearGradient></defs><rect width="640" height="360" fill="url(#g1)"/><rect x="24" y="24" width="592" height="312" fill="none" stroke="#f5d07a" stroke-opacity="0.22" stroke-width="1"/><path d="M52 24 L24 24 L24 52 M588 24 L616 24 L616 52 M52 336 L24 336 L24 308 M588 336 L616 336 L616 308" fill="none" stroke="#f5d07a" stroke-opacity="0.72" stroke-width="1.5"/><text x="320" y="138" text-anchor="middle" fill="#f5d07a" font-family="Georgia, serif" font-size="14" letter-spacing="4" opacity="0.85">1761 — 1834</text><text x="320" y="196" text-anchor="middle" fill="#f8fafc" font-family="Georgia, serif" font-size="40" font-weight="700">William Carey</text><rect x="190" y="218" width="260" height="1" fill="url(#au1)"/><text x="320" y="252" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="15" letter-spacing="1.2">Serampore Mission • Bible Translator to India</text></svg>`)
      },
      {
        title: "Ancient Biblical Manuscript",
        subtitle: "పరిశుద్ధ గ్రంథము — O.V. Bible Historical Context",
        svgDataUri: "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><radialGradient id="g2" cx="30%" cy="25%" r="80%"><stop offset="0%" stop-color="#3c1f0e"/><stop offset="58%" stop-color="#1b0e08"/><stop offset="100%" stop-color="#0b0604"/></radialGradient></defs><rect width="640" height="360" fill="url(#g2)"/><rect x="24" y="24" width="592" height="312" fill="none" stroke="#f5d07a" stroke-opacity="0.24" stroke-width="1"/><rect x="34" y="34" width="572" height="292" fill="none" stroke="#f5d07a" stroke-opacity="0.10" stroke-width="1"/><text x="320" y="132" text-anchor="middle" fill="#f5d07a" font-family="Georgia, serif" font-size="13" letter-spacing="3.5" opacity="0.88">SCRIPTURE ARCHIVE</text><text x="320" y="192" text-anchor="middle" fill="#fffbeb" font-family="Georgia, serif" font-size="34" font-weight="700">Sacred Manuscripts</text><line x1="210" y1="216" x2="430" y2="216" stroke="#f5d07a" stroke-opacity="0.45" stroke-width="1"/><text x="320" y="248" text-anchor="middle" fill="#e7d6be" font-family="sans-serif" font-size="14">Old &amp; New Testament Witness • BSI Telugu O.V. &amp; KJV</text></svg>`)
      },
      {
        title: "1st Century Galilee & Judea",
        subtitle: "Biblical Geography & Ministry Routes",
        svgDataUri: "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><radialGradient id="g3" cx="50%" cy="40%" r="75%"><stop offset="0%" stop-color="#0f2e29"/><stop offset="65%" stop-color="#081a18"/><stop offset="100%" stop-color="#040c0b"/></radialGradient></defs><rect width="640" height="360" fill="url(#g3)"/><g stroke="#99f6e4" stroke-opacity="0.08" stroke-width="1"><line x1="0" y1="90" x2="640" y2="90"/><line x1="0" y1="180" x2="640" y2="180"/><line x1="0" y1="270" x2="640" y2="270"/><line x1="160" y1="0" x2="160" y2="360"/><line x1="320" y1="0" x2="320" y2="360"/><line x1="480" y1="0" x2="480" y2="360"/></g><rect x="24" y="24" width="592" height="312" fill="none" stroke="#5eead4" stroke-opacity="0.22" stroke-width="1"/><path d="M358 74 C368 112 360 142 356 178 C352 216 356 254 344 294" stroke="#38bdf8" stroke-opacity="0.65" stroke-width="2.5" fill="none"/><ellipse cx="362" cy="108" rx="14" ry="20" fill="#38bdf8" fill-opacity="0.22" stroke="#7dd3fc" stroke-width="1.4"/><ellipse cx="348" cy="272" rx="12" ry="30" fill="#38bdf8" fill-opacity="0.18" stroke="#7dd3fc" stroke-width="1.2"/><circle cx="312" cy="128" r="4" fill="#fcd34d"/><text x="296" y="132" text-anchor="end" fill="#e2e8f0" font-family="Georgia, serif" font-size="14">Nazareth</text><circle cx="384" cy="96" r="4" fill="#fcd34d"/><text x="398" y="100" fill="#bae6fd" font-family="Georgia, serif" font-size="14">Capernaum</text><circle cx="302" cy="242" r="5" fill="#f59e0b"/><text x="286" y="246" text-anchor="end" fill="#fef08a" font-family="Georgia, serif" font-size="16" font-weight="700">Jerusalem</text><circle cx="298" cy="264" r="4" fill="#fde68a"/><text x="282" y="269" text-anchor="end" fill="#fcd34d" font-family="Georgia, serif" font-size="14">Bethlehem</text><text x="58" y="66" fill="#5eead4" font-family="sans-serif" font-size="12" letter-spacing="2.5" opacity="0.8">JUDEA &amp; GALILEE</text></svg>`)
      }
    ];

    const state = {
      bookId: 43,          // John (యోహాను)
      chapter: 15,         // Chapter 15
      verseStart: 4,       // Verse 4 (null when wholeChapter is true)
      verseEnd: null,      // Optional end verse (e.g. 15)
      wholeChapter: false, // When true, formats as "యోహాను సువార్త 12వ అధ్యాయము" without verse numbers
      customOverride: '',  // Optional manual override
      isLive: true,        // Default visible in Studio preview; ?mode=overlay starts hidden until triggered
      liveProgram: null,   // Active ON-AIR snapshot { bookId, chapter, verseStart, verseEnd, wholeChapter, customOverride, selectedTeWordIndices, selectedEnWordIndices, activeClauseIndex }
      navStep: 'read',     // 4-Step Navigator: 'books' | 'chapters' | 'verses' | 'read'
      feedShowEnglish: false,
      feedFilterQuery: '',
      lang: 'te',          // 'te' | 'te_full' | 'en' | 'hi' | 'ta' | 'custom'
      showBilingual: false,
      testamentFilter: 'ALL',
      bookSearchQuery: '',
      rangeClickMode: true,
      awaitingRangeSecondClick: false,
      instantLiveOnPick: false,
      theme: 'royal_gold',
      position: 'bottom-left',
      animStyle: 'ae_stagger',
      fontFamily: 'anek',
      fontWeight: '800',
      customFontFamilyName: '',
      autoHideSeconds: 0,
      scalePercent: 105,
      showBibleIcon: true,
      customBookNames: {},
      queue: [],
      history: [],
      // Phase 9: Full Bible, Concordance, Part-of-Verse Highlighting & Part-Verse Presentation
      ltDisplayMode: 'ref_te',          // 'ref_only' | 'ref_te' | 'ref_en' | 'ref_dual'
      presentationMode: 'lower_third',  // 'lower_third' | 'scene_overlay' | 'full_screen'
      fsLayout: 'editorial',            // 'editorial' | 'centered' | 'frosted_card' | 'anchored_bar' | 'tag_header' | 'glass_pill'
      fsBackdrop: 'theme_solid',        // 'theme_solid' | 'frosted_glass' | 'pure_black'
      fsBackdropSource: 'shader',       // 'shader' | 'solid' | 'media'
      fsShaderPreset: 'holy_cobalt',    // 10 deep perceptual palettes + legacy aliases
      fsShaderEngine: 'fluted_glass',   // 'fluted_glass' | 'eclipse_aura' | 'folded_silk' | 'gilded_beams' | 'starlight_cathedral' | 'sanctuary_arch'
      fsShaderMotion: 'silk_waves',     // Legacy alias kept for saved prefs compatibility
      fsEnergy: 'lift',                 // 'calm' | 'lift' | 'peak' (live smooth GPU ramp!)
      fsFlutedGlass: 82,                // 0..100 (%) vertical architectural glass refraction
      fsFlutedPanes: 7,                 // 5..24 vertical architectural glass columns (7 = Holy Forever wide panes)
      fsDustAmount: 48,                 // 0..100 (%) pinpoint slow-rising micro stardust
      fsBloomAmount: 60,                // 0..100 (%) volumetric optical bloom
      fsChromatic: 20,                  // 0..100 (%) subtle RGB prism edge dispersion
      fsGrainAmount: 28,                // 0..100 (%) anti-banding cinema film grain
      fsShaderSpeed: 32,                // 0 (paused) .. 100
      fsShaderScale: 100,               // 60 .. 180 (0.6x .. 1.8x flow scale)
      fsGpuTier: 'balanced',            // 'eco' | 'balanced' | 'cinema' (OBS GPU headroom control)
      fsMotionPaused: false,            // WCAG 2.2.2 explicit Pause Motion freeze (0% GPU burn)
      fsBpmSync: false,                 // Optional Tap-Tempo BPM subtle sanctuary breath (<= 1.2Hz)
      fsBpm: 74,                        // 55..144 BPM
      lyricsKineticStyle: 'sanctuary_breath', // 'sanctuary_breath' | 'word_cadence' | 'cornelius_slit' | 'focus_rack' | 'perspective_lift' | 'anthem_highlight' | 'chorus_bloom' | 'off'
      fsTexture: 'fine_grain',          // 'none' | 'fine_grain' | 'world_map' | 'soft_linen' | 'xmas_starfield' | 'xmas_snow_dust' | 'xmas_manger_silhouette'
      seasonalMotif: 'none',            // 'none' | 'bethlehem_star' | 'xmas_gold_star' | 'xmas_candle' | 'xmas_gift' | 'xmas_tree'
      seasonalCornerAccent: false,      // Optional right-side decorative motif anchor on Bible LT verse banner
      themeLinkShader: true,            // ON = Theme auto-pairs matching Shader & Texture; OFF = mix freely!
      classicBackupPrefs: null,         // Saved non-seasonal theme/shader/texture for 1-click Classic Sunday restore
      fsTextureOpacity: 10,             // 0 .. 25 (%)
      fsDimmer: 24,                     // 0 .. 85 (%)
      fsBgBlur: 0,                      // 0 .. 24 (px)
      fsBgBlend: 'normal',              // 'normal' | 'screen' | 'soft-light' | 'overlay'
      fsRefPosition: 'top',             // 'top' | 'bottom'
      fsCustomBgUrl: '',                // '/backgrounds/...' or data URI / ObjectURL
      fsCustomBgKind: 'image',          // 'image' | 'video'
      fsCustomBgLum: 0.08,              // sampled 0..1 relative luminance for WCAG AAA contrast meter
      fsScalePercent: 100,              // 75..135
      // Bible Scene Overlay Mode (OBS Auto-Scene Switch: Center Stage ↔ Book Overlay)
      obsBibleAutoSwitch: true,
      obsBibleScene: 'Book Overlay',
      bibleOverlayLayout: 'split_right', // 'split_right' | 'split_left' | 'transparent_full'
      bibleSplitWidth: 44,               // 34..58 (% of 1920px canvas)
      workbenchActionMode: 'highlight', // 'highlight' | 'part_only'
      highlightColor: 'gold',           // 'gold' | 'cyan' | 'emerald' | 'crimson'
      selectedTeWordIndices: [],        // Array of 0-based word indices selected in Telugu verse
      selectedEnWordIndices: [],        // Array of 0-based word indices selected in English verse
      activeClauseIndex: -1,            // -1 = Full Verse, 0 = Part a, 1 = Part b, 2 = Part c, etc.
      appendClauseLetter: true,         // Appends 'a', 'b', 'c' to citation (e.g. యోహాను 15:4a) when presenting a clause
      // Sermon Media Picture / Book Overlay Split-Screen State
      mediaIsLive: false,
      mediaType: 'picture',             // 'picture' | 'quote' | 'point' | 'map'
      mediaTitle: SERMON_MEDIA_PRESETS[0].title,
      mediaSubtitle: 'Missionary to India • 1761–1834',
      mediaSubMode: 'role_years',       // 'years' | 'role_years' | 'none'
      mediaRawRole: 'Missionary to India',
      mediaRawYears: '1761–1834',
      mediaQuoteText: 'Expect great things from God; attempt great things for God.',
      mediaPointLabel: 'Point 1',
      mediaZoom: 100,                   // 100..160 (%)
      mediaSearchSource: 'smart',       // 'smart' | 'wiki' | 'commons' | 'openverse'
      mediaImageSrc: SERMON_MEDIA_PRESETS[0].svgDataUri,
      mediaLayout: 'split_right_full',  // 'split_right_full' | 'split_left_full' | 'slide_right' | 'slide_left' | 'news_ots' | 'center_spotlight'
      mediaFitMode: 'smart',            // 'smart' | 'cover' | 'contain_blur'
      mediaFocalPos: 'top',             // 'top' | 'center' | 'bottom'
      mediaSplitWidth: 34,              // 26..44 (% of 1920px canvas for Book Overlay right split)
      mediaShowCaption: true,           // Toggle Name/Subtitle plate on picture
      mediaStagedPreview: true,         // Show private OFF-AIR preview in Studio monitor when Picture tab is open
      mediaDeck: [],                    // Custom Sunday Sermon Slide Deck persisted in IndexedDB
      // Playable Message Title Block (Opening → Hold → Closure — Unified in Media Workspace)
      titleSeries: '',
      titleText: 'చీకటిలో ప్రకాశించే నిత్య వెలుగు',
      titleSubtitle: 'The Light That Shines in Darkness',
      titleScripture: '',
      titleSpeaker: '',
      titleRole: '',
      titleFormat: 'lt_cinematic',      // 'lt_cinematic' | 'lt_split_ribbon' | 'center_card' | 'full_bumper'
      titleMotion: 'broadcast_mask',    // 'broadcast_mask' | 'sanctuary_dissolve' | 'editorial_wipe'
      titleHoldMode: 'auto',            // 'auto' | 'manual'
      titleHoldSeconds: 8,              // 5 | 8 | 12 | 15 | 20
      titlePosition: 'bottom-left',     // 'bottom-left' | 'bottom-center' | 'top-left'
      titleScalePercent: 100,           // 80..125
      titlePhase: 'idle',               // 'idle' | 'opening' | 'holding' | 'closing' (runtime only, never auto-live on boot)
      _mtPreviewActive: false,          // Runtime flag for off-air Studio Monitor rehearsal
      titlePlayNonce: 0,                // Increments on each Play/Replay trigger for synced OBS playback
      titleCloseAt: 0,                  // Epoch ms auto-close deadline so throttled background tabs still auto-close Output!
      // Worship Lyrics Workspace State (Strictly Separated from Bible & Media — Zero Clash!)
      lyricsIsLive: false,
      lyricsClearText: false,           // Interlude mode: keeps Sanctuary motion backdrop alive while fading text out
      lyricsMode: 'full_screen',        // 'full_screen' | 'lower_third' | 'scene_overlay'
      lyricsSongId: '',
      lyricsSlideIdx: 0,
      lyricsTitle: '',
      lyricsSongNum: '',
      lyricsSection: 'C1',
      lyricsText: '',
      lyricsNextLine: '',
      lyricsLang: 'te',
      lyricsShowHeader: false,          // Quiet song title/number pill on TV (optional)
      lyricsShowNextCue: false,         // Optional dimmed next-line cue for singers
      lyricsStripChords: true,          // Strips [G], [Am7] ChordPro notation on TV
      lyricsHideRepeatCues: true,       // M-08: Always clean ||దేవుని||, (2), [x4], [BRIDGE] on Congregation TV
      lyricsAlign: 'center',            // 'center' | 'left'
      lyricsScalePercent: 100,          // 75..135
      lyricsFontFamily: 'ramabhadra',   // M-09: Default Telugu Lyrics font = Ramabhadra (distance projection king!)
      lyricsHeroFontFamily: 'suranna',  // Editorial Dual-Voice Hero font = Suranna Bold
      lyricsTextEffect: 'distance_crisp', // 'distance_crisp' | 'cathedral_bloom' | 'warm_gold_glow' | 'clean_flat'
      lyricsEditorialDual: false,       // True for Cornelius Visual 2-line Setup Sans + Hero Serif slides
      lyricsLayoutVariant: '',          // '' | 'cathedral' | 'editorial_split' | 'radiant_hold' (strictly per-song isolated)
      lyricsFgOverlayUrl: '',           // Foreground screen-blended atmosphere loop (strictly per-song isolated)
      lyricsSongOverrides: {},          // Per-song persistent memory map { [songId]: { ... } }
      typoAutoFit: true,                // True Two-Way Auto-Fit filling TV Safe Box
      typoSafeMargin: 4,                // 3 (Tight) | 4 (Full Distance) | 6 (Balanced) | 8 (Wide) % margin
      typoLineHeight: 1.44,             // 1.15..1.80 (auto >= 1.38 floor on Telugu)
      typoTracking: -0.01,              // -0.03..+0.10 em (English only; locked 0 on Telugu)
      lyricsLtStyle: 'cinema_band',     // 'cinema_band' | 'frosted_bar' | 'solid_strip'
      lyricsLtMaxLines: 2,              // 2 | 3 (max lines per Lower-Third sub-step)
      lyricsSubStepIdx: 0,              // Sub-step index when a 3-4 line slide auto-splits in Lower-Third mode
      lyricsBookFilter: 'all',          // 'all' | 'englishHymns' | 'englishChoruses' | 'teluguSongs' | 'verified' | custom book id
      lyricsAgenda: [],                 // Song IDs pinned for Sunday worship setlist
      // Native OBS WebSocket 5.x Auto-Scene Switcher (Center Stage ↔ Book Overlay)
      obsAutoSwitchScene: true,
      obsCameraScene: 'Center Stage',
      obsPictureScene: 'Book Overlay',
      obsWsUrl: 'ws://127.0.0.1:4455',
      obsWsPassword: ''
    };

    let autoHideTimerId = null;
    let countdownIntervalId = null;
    let remainingSeconds = 0;
    let popoutWindowRef = null;
    let bcChannel = null;
    let activeRightTabName = 'queue';
    let prefsSaveTimerId = null;

    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bcChannel = new BroadcastChannel('vakyacast_bible_lt_channel');
      }
    } catch (e) {
      bcChannel = null;
    }
