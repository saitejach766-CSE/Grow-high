// @ts-check
import { STATES, STREAMS, QUIZ_QUESTIONS, DEADLINES, EXAMPLE_OPPORTUNITIES } from './data.js';
import { t, loc } from './i18n/index.js';

export const FALLBACK_MARK = 60;
export const MIN_MARKS_FOR_MATCH = 3;
export const MIN_QUIZ_FOR_MATCH = 3;
export const MAX_YT_LINKS = 3;
export const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
export const STREAM_KEYWORDS_RE =
  /\b(pcm|pcb|mpc|bipc|pcmb|commerce|arts|humanities|polytechnic|iti|diploma|jee|neet|clat|ca|cet)\b/gi;

export const TRAITS = ['science', 'technology', 'business', 'creative', 'handsOn'];
export const TRAIT_KEYS = {
  science: 'traitScience',
  technology: 'traitTechnology',
  business: 'traitBusiness',
  creative: 'traitCreative',
  handsOn: 'traitHandsOn'
};
export const SUBJECT_IDS = ['maths', 'science', 'english', 'social', 'lang2', 'computer'];
export const ALLOWED_BOARDS = new Set(['CBSE', 'ICSE', 'State']);
export const ALLOWED_BUDGETS = new Set(['low', 'medium', 'high']);
export const ALLOWED_AWAY = new Set(['yes', 'nearby', 'no']);
export const VALID_ROADMAP_KEYS = new Set([
  't1_0',
  't1_1',
  't1_2',
  't1_3',
  't2_0',
  't2_1',
  't2_2',
  't2_3',
  't3_0',
  't3_1',
  't3_2',
  't3_3',
  't4_0',
  't4_1',
  't4_2',
  't4_3'
]);
export const VALID_WEEKLY_KEYS = new Set(['w_0', 'w_1', 'w_2', 'w_3', 'w_4']);
export const MAX_HISTORY_TURNS = 6;
export const MAX_CHAT_INPUT_CHARS = 500;
export const CHAT_COOLDOWN_MS = 2000;

// Precomputed O(1) lookup structures (built once at load time)
export const STATES_BY_ID = new Map(
  STATES.map(function (s) {
    return [s.id, s];
  })
);
export const STREAMS_BY_ID = new Map(
  STREAMS.map(function (s) {
    return [s.id, s];
  })
);
export const KNOWN_QUESTION_IDS = new Set(
  QUIZ_QUESTIONS.map(function (q) {
    return q.id;
  })
);

export const QUIZ_MAX_POSSIBLE = { science: 0, technology: 0, business: 0, creative: 0, handsOn: 0 };
export const QUIZ_OPTION_LOOKUP = new Map();

QUIZ_QUESTIONS.forEach(function (q) {
  const optMap = new Map();
  const qMax = { science: 0, technology: 0, business: 0, creative: 0, handsOn: 0 };
  for (let i = 0; i < q.options.length; i++) {
    const opt = q.options[i];
    optMap.set(opt.id, opt);
    for (let t = 0; t < TRAITS.length; t++) {
      const tr = TRAITS[t];
      const val = opt.scores[tr] || 0;
      if (val > qMax[tr]) qMax[tr] = val;
    }
  }
  for (let t = 0; t < TRAITS.length; t++) {
    const tr = TRAITS[t];
    QUIZ_MAX_POSSIBLE[tr] += qMax[tr];
  }
  QUIZ_OPTION_LOOKUP.set(q.id, optMap);
});

export const INDEXED_DEADLINES = DEADLINES.map(function (d) {
  return {
    raw: d,
    allStates: d.states.indexOf('ALL') !== -1,
    stateSet: new Set(d.states),
    streamSet: new Set(d.streams),
    budgetSet: d.budgets ? new Set(d.budgets) : null
  };
});

function numMark(val) {
  if (val === '' || val === null || val === undefined) return null;
  const n = Number(val);
  if (Number.isNaN(n)) return null;
  return Math.max(0, Math.min(100, Math.round(n)));
}

/**
 * Looks up Indian state/UT metadata and state-specific entrance/scholarship names by ID.
 * @param {string} stateId State code (e.g. 'MH', 'TS').
 * @returns {object} State definition object with English/localized names and exams.
 */
export function getStateObj(stateId) {
  return STATES_BY_ID.get(stateId) || STATES[0];
}

/**
 * Scores the 12-question interest quiz across 5 dimensions (science, technology, business, creative, handsOn).
 * @param {Object.<string, string>} quizAnswers
 * @returns {object}
 */
export function scoreQuiz(quizAnswers) {
  const raw = { science: 0, technology: 0, business: 0, creative: 0, handsOn: 0 };
  let answeredCount = 0;

  if (quizAnswers) {
    for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
      const q = QUIZ_QUESTIONS[i];
      const chosenOptId = quizAnswers[q.id];
      if (!chosenOptId) continue;
      const opt = QUIZ_OPTION_LOOKUP.get(q.id).get(chosenOptId);
      if (!opt) continue;
      answeredCount++;
      raw.science += opt.scores.science || 0;
      raw.technology += opt.scores.technology || 0;
      raw.business += opt.scores.business || 0;
      raw.creative += opt.scores.creative || 0;
      raw.handsOn += opt.scores.handsOn || 0;
    }
  }

  const pct = {
    science: QUIZ_MAX_POSSIBLE.science > 0 ? Math.round((raw.science / QUIZ_MAX_POSSIBLE.science) * 100) : 0,
    technology:
      QUIZ_MAX_POSSIBLE.technology > 0
        ? Math.round((raw.technology / QUIZ_MAX_POSSIBLE.technology) * 100)
        : 0,
    business:
      QUIZ_MAX_POSSIBLE.business > 0 ? Math.round((raw.business / QUIZ_MAX_POSSIBLE.business) * 100) : 0,
    creative:
      QUIZ_MAX_POSSIBLE.creative > 0 ? Math.round((raw.creative / QUIZ_MAX_POSSIBLE.creative) * 100) : 0,
    handsOn: QUIZ_MAX_POSSIBLE.handsOn > 0 ? Math.round((raw.handsOn / QUIZ_MAX_POSSIBLE.handsOn) * 100) : 0
  };

  const sortedTraits = TRAITS.slice().sort(function (a, b) {
    return pct[b] - pct[a];
  });

  return {
    raw: raw,
    pct: pct,
    sortedTraits: sortedTraits,
    answeredCount: answeredCount,
    total: QUIZ_QUESTIONS.length,
    isComplete: answeredCount === QUIZ_QUESTIONS.length
  };
}

/**
 * Returns the localized display label for a quiz interest trait key.
 * @param {string} tr Trait identifier ('science' | 'technology' | 'business' | 'creative' | 'handsOn').
 * @param {string} lang Active language code.
 * @returns {string} Localized trait label.
 */
export function traitLabel(tr, lang) {
  return t(lang, TRAIT_KEYS[tr] || 'traitScience');
}

function getValidMarks(marks) {
  const out = {};
  let count = 0;
  for (let i = 0; i < SUBJECT_IDS.length; i++) {
    const k = SUBJECT_IDS[i];
    const v = numMark(marks && marks[k]);
    out[k] = v;
    if (v !== null) count++;
  }
  return { values: out, count: count };
}

function avgPair(a, b) {
  let sum = 0;
  let cnt = 0;
  if (a !== null && a !== undefined) {
    sum += a;
    cnt++;
  }
  if (b !== null && b !== undefined) {
    sum += b;
    cnt++;
  }
  return cnt > 0 ? sum / cnt : FALLBACK_MARK;
}

/**
 * Identifies the lowest entered score among core Class 10 subjects (Maths, Science, English).
 * @param {Record<string, number|null>} m Validated subject marks map.
 * @param {string} lang Active language code.
 * @returns {{key: string, name: string, val: number}|null} Weakest core mark or null.
 */
export function findWeakestCoreMark(m, lang) {
  let weakest = null;
  const candidates = [
    ['maths', 'Maths', 'गणित', 'గణితం', 'கணிதம்'],
    ['science', 'Science', 'विज्ञान', 'సైన్స్', 'அறிவியல்'],
    ['english', 'English', 'अंग्रेज़ी', 'ఇంగ్లీష్', 'ஆங்கிலம்']
  ];
  for (let i = 0; i < candidates.length; i++) {
    const cnd = candidates[i];
    const val = m[cnd[0]];
    if (val !== null && (weakest === null || val < weakest.val)) {
      weakest = {
        key: cnd[0],
        name: loc({ en: cnd[1], hi: cnd[2], te: cnd[3], ta: cnd[4] }, lang),
        val: val
      };
    }
  }
  return weakest;
}

/**
 * Returns stream definition metadata for a stream identifier.
 * @param {string} streamId Stream ID ('pcm' | 'pcb' | 'commerce' | 'humanities' | 'polytechnic' | 'iti_vocational').
 * @returns {object|null} Stream definition object or null if unknown.
 */
export function getStreamObj(streamId) {
  return STREAMS_BY_ID.get(streamId) || null;
}

const CONFLICT_CHECKERS = {
  pcm: function (m, tPct, profile, msg) {
    if ((m.maths !== null && m.maths < 60) || (m.science !== null && m.science < 60)) {
      const weak = [];
      if (m.maths !== null && m.maths < 60) weak.push('Maths ' + m.maths);
      if (m.science !== null && m.science < 60) weak.push('Science ' + m.science);
      return {
        flag: msg(
          'Interest-marks gap: You show ' +
            tPct.technology +
            '% Technology / ' +
            tPct.science +
            '% Science curiosity, but ' +
            weak.join(' & ') +
            ' is below 60.',
          'रुचि और अंकों में अंतर: तकनीक (' +
            tPct.technology +
            '%) / विज्ञान (' +
            tPct.science +
            '%) में रुचि है, पर ' +
            weak.join(' और ') +
            ' 60 से कम है।',
          'ఆసక్తి-మార్కుల తేడా: టెక్నాలజీ (' +
            tPct.technology +
            '%) / సైన్స్ (' +
            tPct.science +
            '%) ఆసక్తి ఉన్నా, ' +
            weak.join(' & ') +
            ' 60 కంటే తక్కువగా ఉంది.',
          'ஆர்வம்-மதிப்பெண் இடைவெளி: தொழில்நுட்பம் (' +
            tPct.technology +
            '%) / அறிவியல் (' +
            tPct.science +
            '%) ஆர்வம் இருந்தாலும் ' +
            weak.join(' & ') +
            ' 60க்கு கீழ் உள்ளது.'
        ),
        action: msg(
          'Spend 4 weeks fixing Class 9–10 algebra, trigonometry & motion numericals before locking PCM — or pick Polytechnic / Commerce+IT to build tech skills without Physics-heavy stress.',
          'PCM लॉक करने से पहले 4 हफ्ते कक्षा 9-10 के बीजगणित व गति के सवाल पक्के करें — या बिना भारी फिजिक्स दबाव के पॉलिटेक्निक / कॉमर्स+IT चुनें।',
          'PCM ఖరారు చేసే ముందు 4 వారాలు 9-10వ తరగతి ఆల్జీబ్రా & ఫిజిక్స్ బేసిక్స్ బలపరచుకోండి — లేదా పాలిటెక్నిక్ / కామర్స్+IT పరిశీలించండి.',
          'PCM உறுதி செய்வதற்கு முன் 4 வாரங்கள் 9-10 கணிதம் & இயற்பியல் அடிப்படைகளை வலுப்படுத்துங்கள் — அல்லது பாலிடெக்னிக் / வணிகவியல்+IT பாருங்கள்.'
        )
      };
    }
    if (profile.budget === 'low') {
      return {
        flag: msg(
          'Cost caution: Private JEE coaching can strain a low budget.',
          'खर्च की सावधानी: महंगी प्राइवेट JEE कोचिंग कम बजट पर भारी पड़ सकती है।',
          'ఖర్చు హెచ్చరిక: ప్రైవేట్ JEE కోచింగ్ తక్కువ బడ్జెట్‌కు భారమవుతుంది.',
          'செலவு எச்சரிக்கை: தனியார் JEE பயிற்சி குறைந்த பட்ஜெட்டுக்குச் சுமையாக இருக்கலாம்.'
        ),
        action: msg(
          'Use Govt/Kendriya Vidyalaya + free NCERT/DIKSHA/NPTEL resources and focus on State CET or Polytechnic.',
          'सरकारी स्कूल + मुफ्त NCERT/DIKSHA से पढ़ें और राज्य CET या पॉलिटेक्निक पर ध्यान दें।',
          'ప్రభుత్వ కాలేజీ + ఉచిత NCERT/DIKSHA వనరులతో చదివి స్టేట్ CET లేదా పాలిటెక్నిక్ లక్ష్యంగా పెట్టుకోండి.',
          'அரசுப் பள்ளி + இலவச NCERT/DIKSHA மூலம் படித்து மாநில CET அல்லது பாலிடெக்னிக்கில் கவனம் செலுத்துங்கள்.'
        )
      };
    }
    return null;
  },
  pcb: function (m, tPct, profile, msg) {
    if ((m.science !== null && m.science < 62) || (m.maths !== null && m.maths < 50)) {
      return {
        flag: msg(
          'Foundation gap for NEET/PCB: Science is ' +
            (m.science ?? 'not set') +
            (m.maths !== null && m.maths < 50
              ? ' and Maths is ' + m.maths + ' (needed for Physics/Chemistry numericals)'
              : '') +
            '.',
          'PCB/NEET के लिए नींव में कमी: विज्ञान अंक ' +
            (m.science ?? 'खाली') +
            ' हैं; फिजिक्स-केमिस्ट्री में भी न्यूमेरिकल्स आते हैं।',
          'PCB/NEET పునాది లోపం: సైన్స్ మార్కులు ' + (m.science ?? 'లేవు') + '; ఫిజిక్స్/కెమిస్ట్రీ లెక్కలకు బేసిక్స్ అవసరం.',
          'PCB/NEET அடிப்படை இடைவெளி: அறிவியல் மதிப்பெண் ' +
            (m.science ?? 'இல்லை') +
            '; இயற்பியல் கணக்குகளுக்கு அடிப்படை தேவை.'
        ),
        action: msg(
          'Review Class 10 Chemistry equations & Bio diagrams for 3 weeks; keep Allied Health, B.Pharm, or B.Sc Agriculture as equal-priority goals alongside MBBS.',
          '3 हफ्ते कक्षा 10 के केमिस्ट्री व बायोलॉजी दोहराएं; MBBS के साथ B.Pharm, कृषि या पैरामेडिकल को बराबर प्राथमिकता दें।',
          '3 వారాలు కెమిస్ట్రీ, బయాలజీ రివైజ్ చేయండి; MBBS తో పాటు B.Pharm, అగ్రికల్చర్, పారామెడికల్ అవకాశాలను సమానంగా చూడండి.',
          '3 வாரங்கள் வேதியியல், உயிரியல் திருப்புதல் செய்யுங்கள்; MBBS உடன் B.Pharm, வேளாண்மை, துணை மருத்துவப் படிப்புகளையும் சமமாகக் கருதுங்கள்.'
        )
      };
    }
    if (profile.budget === 'low' || profile.budget === 'medium') {
      return {
        flag: msg(
          'Seat reality check: Government MBBS seats are very scarce; private MBBS fees are beyond a low/moderate budget.',
          'सीट की सच्चाई: सरकारी MBBS सीटें बहुत कम हैं और प्राइवेट MBBS की फीस मध्यम/कम बजट से बाहर होती है।',
          'సీటు వాస్తవం: ప్రభుత్వ MBBS సీట్లు చాలా తక్కువ; ప్రైవేట్ ఫీజులు సాధారణ బడ్జెట్‌కు అందవు.',
          'இடங்களின் யதார்த்தம்: அரசு MBBS இடங்கள் மிகக் குறைவு; தனியார் கட்டணம் நடுத்தர பட்ஜெட்டுக்கு அதிகம்.'
        ),
        action: msg(
          'Keep State Govt B.Pharm, B.Sc Nursing, Physiotherapy, and ICAR/State Agriculture exams on your main list from Day 1.',
          'पहले दिन से राज्य सरकारी B.Pharm, नर्सिंग, फिजियोथेरेपी और कृषि प्रवेश परीक्षाओं को मुख्य योजना में रखें।',
          'మొదటి నుండే ప్రభుత్వ B.Pharm, నర్సింగ్, ఫిజియోథెరపీ మరియు అగ్రికల్చర్ పరీక్షలను ప్రధాన ప్రణాళికలో ఉంచండి.',
          'முதல் நாளிலிருந்தே அரசு B.Pharm, செவிலியர், பிசியோதெரபி, வேளாண்மைத் தேர்வுகளை முக்கியப் பட்டியலில் வையுங்கள்.'
        )
      };
    }
    return null;
  },
  commerce: function (m, tPct, profile, msg) {
    if (m.maths !== null && m.maths < 55 && tPct.business >= 50) {
      return {
        flag: msg(
          'Business interest vs Maths gap: Strong Business interest (' +
            tPct.business +
            '%), while Maths is ' +
            m.maths +
            '.',
          'व्यापार में रुचि (' + tPct.business + '%) मजबूत है, लेकिन गणित के अंक ' + m.maths + ' हैं।',
          'బిజినెస్ ఆసక్తి (' + tPct.business + '%) ఎక్కువ, కానీ గణితం మార్కులు ' + m.maths + '.',
          'வணிக ஆர்வம் (' + tPct.business + '%) அதிகம், ஆனால் கணித மதிப்பெண் ' + m.maths + '.'
        ),
        action: msg(
          'You can still thrive in Commerce — practice ratios, percentages & profit-loss daily, and pair Accountancy with Applied Maths or Informatics Practices.',
          'आप कॉमर्स में अच्छा कर सकते हैं — रोज़ प्रतिशत और अनुपात का अभ्यास करें, और Applied Maths या कंप्यूटर (IP) चुनें।',
          'కామర్స్‌లో రాణించవచ్చు — రోజూ శాతాలు, లాభ-నష్టాల లెక్కలు ప్రాక్టీస్ చేసి Applied Maths లేదా IP ఎంచుకోండి.',
          'வணிகவியலில் சிறக்கலாம் — தினமும் சதவீதம், விகிதம் பயிற்சி செய்து Applied Maths அல்லது கணினி (IP) எடுங்கள்.'
        )
      };
    }
    return null;
  },
  humanities: function (m, tPct, profile, msg) {
    if (m.english !== null && m.english < 55 && (tPct.creative >= 50 || tPct.business >= 40)) {
      return {
        flag: msg(
          'Reading/writing load: Law (CLAT) and Psychology/CUET require fast English reading, while your English is ' +
            m.english +
            '.',
          'पढ़ने-लिखने की तैयारी: CLAT और मनोविज्ञान में तेज़ अंग्रेज़ी रीडिंग चाहिए, जबकि अंग्रेज़ी अंक ' + m.english + ' हैं।',
          'రీడింగ్ లోడ్: CLAT, సైకాలజీకి వేగవంతమైన ఇంగ్లీష్ రీడింగ్ అవసరం; ప్రస్తుత ఇంగ్లీష్ ' + m.english + '.',
          'வாசிப்புத் திறன்: CLAT, உளவியலுக்கு வேகமான ஆங்கில வாசிப்பு தேவை; உங்கள் ஆங்கிலம் ' + m.english + '.'
        ),
        action: msg(
          'Read one short news editorial or story daily for 15 minutes and summarise 3 key points in your own words.',
          'रोज़ 15 मिनट एक छोटा लेख पढ़ें और 3 मुख्य बातें अपने शब्दों में लिखें।',
          'రోజూ 15 నిమిషాలు ఒక చిన్న వ్యాసం చదివి 3 ముఖ్య విషయాలు సొంత మాటల్లో రాయండి.',
          'தினமும் 15 நிமிடங்கள் ஒரு சிறிய கட்டுரை படித்து 3 முக்கியக் கருத்துகளை எழுதுங்கள்.'
        )
      };
    }
    if (tPct.science >= 65 && m.maths !== null && m.maths >= 75) {
      return {
        flag: msg(
          'Keeping doors open: You have strong Maths (' +
            m.maths +
            ') — dropping Maths completely limits Economics/Design options.',
          'विकल्प खुले रखें: आपके गणित अंक (' +
            m.maths +
            ') अच्छे हैं — गणित पूरी तरह छोड़ने से इकोनॉमिक्स/डिज़ाइन के कुछ रास्ते बंद होंगे।',
          'అవకాశాలు కాపాడుకోండి: మీ గణితం (' + m.maths + ') బాగుంది — గణితం పూర్తిగా వదిలితే ఎకనామిక్స్/డిజైన్ దారులు తగ్గుతాయి.',
          'வாய்ப்புகளைத் திறந்து வையுங்கள்: உங்கள் கணிதம் (' +
            m.maths +
            ') நன்றாக உள்ளது — கணிதத்தை விட்டால் பொருளியல் வாய்ப்புகள் குறையும்.'
        ),
        action: msg(
          'Choose Humanities WITH Economics & Applied/Core Maths so you qualify for top Economics (Hons), Law, and UX/Product Design.',
          'आर्ट्स के साथ अर्थशास्त्र और गणित/Applied Maths रखें ताकि टॉप इकोनॉमिक्स, लॉ और डिज़ाइन के रास्ते खुले रहें।',
          'ఆర్ట్స్‌తో పాటు ఎకనామిక్స్ & గణితం తీసుకోండి — అప్పుడు లా, డిజైన్ మరియు టాప్ ఎకనామిక్స్ డిగ్రీలు సాధ్యమవుతాయి.',
          'கலைப் பிரிவுடன் பொருளியல் & கணிதம் சேர்த்துப் படியுங்கள்.'
        )
      };
    }
    return null;
  },
  polytechnic: function (m, tPct, profile, msg) {
    if ((m.maths !== null && m.maths < 45) || (m.science !== null && m.science < 45)) {
      return {
        flag: msg(
          'Technical basics check: Polytechnic labs are practical, yet 1st-year Diploma still tests Class 10 Maths & Physics.',
          'तकनीकी आधार जांच: पॉलिटेक्निक प्रैक्टिकल है, लेकिन पहले वर्ष में 10वीं का गणित और विज्ञान आता है।',
          'సాంకేతిక పునాది: పాలిటెక్నిక్ ప్రాక్టికల్ అయినా, మొదటి ఏడాదిలో 10వ తరగతి గణితం, ఫిజిక్స్ ఉంటాయి.',
          'தொழில்நுட்ப அடிப்படை: பாலிடெக்னிக் செய்முறை சார்ந்தாலும் முதலாம் ஆண்டில் 10-ஆம் வகுப்பு கணிதம், அறிவியல் உண்டு.'
        ),
        action: msg(
          'Revise Class 10 geometry, basic algebra, and electricity chapters before Diploma Term 1 begins — or compare ITI trades for even more workshop focus.',
          'डिप्लोमा शुरू होने से पहले 10वीं की ज्यामिति और बिजली वाले पाठ दोहराएं, या अधिक वर्कशॉप आधारित ITI देखें।',
          'డిప్లొమా మొదలుకాకముందే 10వ తరగతి జామెట్రీ, ఎలక్ట్రిసిటీ పాఠాలు రివైజ్ చేయండి — లేదా ITI పోల్చి చూడండి.',
          'டிப்ளமோ தொடங்கும் முன் 10-ஆம் வகுப்பு கணிதம், மின்சாரம் பாடங்களைத் திருப்புதல் செய்யுங்கள் — அல்லது ITI ஒப்பிடுங்கள்.'
        )
      };
    }
    return null;
  },
  iti_vocational: function (m, tPct, profile, msg) {
    if (
      m.maths !== null &&
      m.maths >= 75 &&
      m.science !== null &&
      m.science >= 75 &&
      profile.budget !== 'low'
    ) {
      return {
        flag: msg(
          'Higher degree flexibility: Your marks (' +
            m.maths +
            ' Maths, ' +
            m.science +
            ' Science) qualify you for Polytechnic or Class 11–12 too.',
          'डिग्री लचीलापन: आपके अंक (गणित ' +
            m.maths +
            ', विज्ञान ' +
            m.science +
            ') पॉलिटेक्निक या कक्षा 11-12 के लिए भी योग्य हैं।',
          'డిగ్రీ అవకాశం: మీ మార్కులు (గణితం ' + m.maths + ', సైన్స్ ' + m.science + ') పాలిటెక్నిక్ లేదా ఇంటర్‌కు కూడా సరిపోతాయి.',
          'பட்டப்படிப்பு வாய்ப்பு: உங்கள் மதிப்பெண்கள் (கணிதம் ' +
            m.maths +
            ', அறிவியல் ' +
            m.science +
            ') பாலிடெக்னிக் அல்லது 11-12க்கும் தகுதியானவை.'
        ),
        action: msg(
          'Choose ITI only if you specifically want fast 1–2 year hands-on earning; otherwise a 3-year Polytechnic Diploma gives broader technical growth.',
          'ITI तभी चुनें जब आप 1-2 साल में जल्दी काम शुरू करना चाहते हों; वरना 3-वर्षीय पॉलिटेक्निक डिप्लोमा अधिक आगे बढ़ने का मौका देता है।',
          '1-2 ఏళ్లలో త్వరగా పనిలోకి వెళ్ళాలంటేనే ITI ఎంచుకోండి; లేకపోతే 3 ఏళ్ల పాలిటెక్నిక్ డిప్లొమా ఎక్కువ ఎదుగుదలను ఇస్తుంది.',
          '1-2 ஆண்டுகளில் விரைவாக வேலைக்குச் செல்ல விரும்பினால் மட்டுமே ITI தேர்க; இல்லையெனில் 3-ஆண்டு பாலிடெக்னிக் சிறந்தது.'
        )
      };
    }
    return null;
  }
};

/**
 * Detects mark-vs-interest or budget/constraint conflicts for a candidate stream.
 * @param {string} streamId
 * @param {object} m
 * @param {object} quiz
 * @param {object} profile
 * @param {string} lang
 * @returns {{flag: string, action: string}|null}
 */
function buildConflict(streamId, m, quiz, profile, lang) {
  const checker = CONFLICT_CHECKERS[streamId];
  if (!checker) return null;
  const msg = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };
  return checker(m, quiz.pct, profile, msg);
}

const STREAM_MARK_KEYS = {
  pcm: ['maths', 'science', 'computer'],
  pcb: ['science', 'english'],
  commerce: ['maths', 'social', 'english'],
  humanities: ['english', 'social', 'lang2']
};

const MARK_LABELS = {
  maths: { en: 'Maths ', hi: 'गणित ', te: 'గణితం ', ta: 'கணிதம் ' },
  science: { en: 'Science ', hi: 'विज्ञान ', te: 'సైన్స్ ', ta: 'அறிவியல் ' },
  computer: { en: 'Computer ', hi: 'कंप्यूटर ', te: 'కంప్యూటర్ ', ta: 'கணினி ' },
  english: { en: 'English ', hi: 'अंग्रेज़ी ', te: 'ఇంగ్లీష్ ', ta: 'ஆங்கிலம் ' },
  social: { en: 'Social ', hi: 'सामाजिक ', te: 'సోషల్ ', ta: 'சமூக அறிவியல் ' },
  lang2: { en: '2nd Lang ', hi: 'द्वितीय भाषा ', te: 'రెండవ భాష ', ta: 'இரண்டாம் மொழி ' }
};

function collectMarksBits(streamId, m, lang) {
  const keys = STREAM_MARK_KEYS[streamId] || ['maths', 'computer', 'science'];
  const bits = [];
  keys.forEach(function (k) {
    if (m[k] !== null) bits.push(loc(MARK_LABELS[k], lang) + m[k]);
  });
  return bits;
}

function buildWhyThisLine(streamId, m, quiz, profile, lang) {
  const tPct = quiz.pct;
  const top1 = traitLabel(quiz.sortedTraits[0], lang) + ' ' + tPct[quiz.sortedTraits[0]] + '%';
  const top2 = traitLabel(quiz.sortedTraits[1], lang) + ' ' + tPct[quiz.sortedTraits[1]] + '%';
  const marksBits = collectMarksBits(streamId, m, lang);

  const budgetText = {
    low: {
      en: 'low-cost govt/scholarship priority',
      hi: 'कम बजट व सरकारी विकल्प प्राथमिकता',
      te: 'తక్కువ బడ్జెట్ & ప్రభుత్వ కాలేజీ ప్రాధాన్యత',
      ta: 'குறைந்த பட்ஜெட் & அரசுக் கல்லூரி முன்னுரிமை'
    },
    medium: { en: 'moderate budget comfort', hi: 'मध्यम बजट अनुकूलता', te: 'మధ్యస్థ బడ్జెట్', ta: 'மிதமான பட்ஜெட்' },
    high: { en: 'flexible budget', hi: 'सुविधाजनक बजट', te: 'సౌకర్యవంతమైన బడ్జెట్', ta: 'வசதியான பட்ஜெட்' }
  }[profile.budget || 'medium'];

  const awayText = {
    yes: {
      en: 'open to relocating',
      hi: 'दूसरे शहर जाने को तैयार',
      te: 'వేరే నగరానికి వెళ్ళడానికి సిద్ధం',
      ta: 'வேறு நகரத்திற்குச் செல்லத் தயார்'
    },
    nearby: {
      en: 'nearby city travel ok',
      hi: 'पास के शहर तक संभव',
      te: 'దగ్గరి నగరం వరకు సరే',
      ta: 'அருகிலுள்ள நகரம் சரி'
    },
    no: {
      en: 'staying in hometown',
      hi: 'अपने शहर में रहना है',
      te: 'సొంత ఊరిలోనే ఉండాలి',
      ta: 'சொந்த ஊரிலேயே இருக்க வேண்டும்'
    }
  }[profile.awayFromHome || 'nearby'];

  const mStr = marksBits.length ? marksBits.join(', ') : lang === 'en' ? 'your entered marks' : 'आपके अंक';

  const byLang = {
    hi:
      'आपके अंक (' +
      mStr +
      ') + क्विज़ संकेत (' +
      top1 +
      ', ' +
      top2 +
      ') और ' +
      budgetText.hi +
      ' (' +
      awayText.hi +
      ') के आधार पर।',
    te:
      'మీ మార్కులు (' +
      mStr +
      ') + క్విజ్ ఫలితాలు (' +
      top1 +
      ', ' +
      top2 +
      ') మరియు ' +
      budgetText.te +
      ' (' +
      awayText.te +
      ') ఆధారంగా.',
    ta:
      'உங்கள் மதிப்பெண்கள் (' +
      mStr +
      ') + வினாடி வினா (' +
      top1 +
      ', ' +
      top2 +
      ') மற்றும் ' +
      budgetText.ta +
      ' (' +
      awayText.ta +
      ') அடிப்படையில்.'
  };
  return (
    byLang[lang] ||
    'Based on your marks (' +
      mStr +
      '), quiz signals (' +
      top1 +
      ', ' +
      top2 +
      '), ' +
      budgetText.en +
      ', and ' +
      awayText.en +
      '.'
  );
}

function buildWhyFits(streamId, m, quiz, profile, lang) {
  const tPct = quiz.pct;
  const st = getStateObj(profile.state);
  const polyName = st.polyExam;
  const msg = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };

  const builders = {
    pcm: function () {
      return msg(
        'Your quantitative/tech pull (' +
          tPct.technology +
          '% Technology, ' +
          tPct.science +
          '% Science) aligns with Engineering, CS, or Architecture paths via JEE / ' +
          st.engExam +
          '.',
        'तकनीक (' +
          tPct.technology +
          '%) और विज्ञान (' +
          tPct.science +
          '%) में आपकी रुचि JEE / ' +
          st.engExam +
          ' जैसे इंजीनियरिंग व कंप्यूटर रास्तों से जुड़ती है।',
        'మీ టెక్నాలజీ (' +
          tPct.technology +
          '%) మరియు సైన్స్ (' +
          tPct.science +
          '%) ఆసక్తి JEE / ' +
          st.engExam +
          ' ఇంజనీరింగ్, CS దారులకు సరిపోతుంది.',
        'உங்கள் தொழில்நுட்ப (' +
          tPct.technology +
          '%) மற்றும் அறிவியல் (' +
          tPct.science +
          '%) ஆர்வம் JEE / ' +
          st.engExam +
          ' வழிகளுக்குப் பொருந்துகிறது.'
      );
    },
    pcb: function () {
      return msg(
        'Strong Science interest (' +
          tPct.science +
          '%) fits Biology, Healthcare, Pharmacy, or Agriculture pathways alongside Class 10 Science (' +
          (m.science ?? '-') +
          ').',
        'विज्ञान में गहरी रुचि (' +
          tPct.science +
          '%) और कक्षा 10 विज्ञान (' +
          (m.science ?? '-') +
          ') के साथ मेडिकल, फार्मेसी और कृषि विज्ञान रास्ते खुलते हैं।',
        'సైన్స్ ఆసక్తి (' +
          tPct.science +
          '%) మరియు 10వ తరగతి సైన్స్ (' +
          (m.science ?? '-') +
          ') వల్ల మెడికల్, ఫార్మసీ, అగ్రికల్చర్ దారులు సరిపోతాయి.',
        'அறிவியல் ஆர்வம் (' +
          tPct.science +
          '%) மற்றும் 10-ஆம் வகுப்பு அறிவியல் (' +
          (m.science ?? '-') +
          ') மருத்துவம், மருந்தியல், வேளாண்மைக்கு உதவும்.'
      );
    },
    commerce: function () {
      return msg(
        'Your Business (' +
          tPct.business +
          '%) and practical problem-solving profile pairs naturally with Accounting, Finance, Management, or Business + Tech.',
        'व्यापार (' +
          tPct.business +
          '%) में आपकी रुचि और संतुलित अंक (गणित ' +
          (m.maths ?? '-') +
          ', सामाजिक ' +
          (m.social ?? '-') +
          ') फाइनेंस, CA और बिज़नेस एनालिटिक्स के लिए सही हैं।',
        'బిజినెస్ (' +
          tPct.business +
          '%) ఆసక్తి మరియు మీ మార్కులు (గణితం ' +
          (m.maths ?? '-') +
          ', సోషల్ ' +
          (m.social ?? '-') +
          ') ఫైనాన్స్, CA, మేనేజ్‌మెంట్‌కు బాగుంటాయి.',
        'வணிக ஆர்வம் (' +
          tPct.business +
          '%) மற்றும் உங்கள் மதிப்பெண்கள் (கணிதம் ' +
          (m.maths ?? '-') +
          ') நிதி, CA, மேலாண்மைக்குப் பொருந்தும்.'
      );
    },
    humanities: function () {
      return msg(
        'Creative (' +
          tPct.creative +
          '%) and Business/Social (' +
          tPct.business +
          '%) signals combined with English (' +
          (m.english ?? '-') +
          ') & Social (' +
          (m.social ?? '-') +
          ') suit Law (CLAT), Design, Psychology, or Economics.',
        'रचनात्मकता (' +
          tPct.creative +
          '%) और अंग्रेज़ी (' +
          (m.english ?? '-') +
          ') / सामाजिक विज्ञान (' +
          (m.social ?? '-') +
          ') के साथ लॉ (CLAT), डिज़ाइन, मनोविज्ञान और अर्थशास्त्र बेहतरीन विकल्प हैं।',
        'సృజనాత్మకత (' +
          tPct.creative +
          '%) మరియు ఇంగ్లీష్ (' +
          (m.english ?? '-') +
          '), సోషల్ (' +
          (m.social ?? '-') +
          ') మార్కులతో లా (CLAT), డిజైన్, సైకాలజీ బాగుంటాయి.',
        'படைப்பாற்றல் (' +
          tPct.creative +
          '%) மற்றும் ஆங்கிலம் (' +
          (m.english ?? '-') +
          '), சமூக அறிவியல் (' +
          (m.social ?? '-') +
          ') மதிப்பெண்களுக்கு சட்டம் (CLAT), வடிவமைப்பு, உளவியல் சிறந்தது.'
      );
    },
    polytechnic: function () {
      return msg(
        'High Hands-on (' +
          tPct.handsOn +
          '%) + Technology (' +
          tPct.technology +
          '%) interest makes a 3-year Diploma (' +
          polyName +
          ') a smart, affordable route into real engineering labs right after Class 10.',
        'प्रैक्टिकल (' +
          tPct.handsOn +
          '%) और तकनीक (' +
          tPct.technology +
          '%) में मजबूत रुचि के कारण ' +
          polyName +
          ' कम खर्च में 10वीं के तुरंत बाद असली इंजीनियरिंग सिखाता है।',
        'ప్రాక్టికల్ (' +
          tPct.handsOn +
          '%) + టెక్నాలజీ (' +
          tPct.technology +
          '%) ఆసక్తి ఎక్కువగా ఉండటంతో ' +
          polyName +
          ' తక్కువ ఖర్చుతో 10వ తరగతి తర్వాతే ఇంజనీరింగ్ నైపుణ్యాలు ఇస్తుంది.',
        'செய்முறை (' +
          tPct.handsOn +
          '%) + தொழில்நுட்ப (' +
          tPct.technology +
          '%) ஆர்வத்தால் ' +
          polyName +
          ' குறைந்த செலவில் நேரடி பொறியியல் திறன் தருகிறது.'
      );
    }
  };

  if (builders[streamId]) return builders[streamId]();
  return msg(
    'Strong Hands-on (' +
      tPct.handsOn +
      '%) preference and practical focus suit a 1–2 year ITI trade + NAPS paid apprenticeship near home.',
    'हाथ के काम (' +
      tPct.handsOn +
      '%) में रुचि के कारण घर के पास 1-2 साल का ITI कोर्स और NAPS अप्रेंटिसशिप जल्दी आत्मनिर्भर बनने का रास्ता है।',
    'చేతి పని/ప్రాక్టికల్ (' + tPct.handsOn + '%) ఆసక్తి వల్ల ఇంటి దగ్గరే 1-2 ఏళ్ల ITI + NAPS అప్రెంటిస్‌షిప్ త్వరగా ఉపాధి ఇస్తుంది.',
    'கைத்திறன் (' +
      tPct.handsOn +
      '%) ஆர்வத்திற்கு அருகிலேயே 1-2 ஆண்டு ITI மற்றும் NAPS பயிற்சி விரைவான வேலைவாய்ப்பு தரும்.'
  );
}

function budgetAdj(budget, low, med, high) {
  if (budget === 'low') return low;
  return budget === 'high' ? high : med;
}

function computeAcademicScores(maths, science, english, social, comp, lang2Val, profile, tPct) {
  const homeBonus = profile.awayFromHome === 'no' ? 1 : 0;
  return {
    pcm:
      0.38 * maths +
      0.26 * science +
      0.1 * comp +
      0.16 * tPct.technology +
      0.12 * tPct.science +
      (maths >= 80 && science >= 80 ? 5 : 0) +
      budgetAdj(profile.budget, -4, 0, 3),
    pcb:
      0.38 * science +
      0.14 * english +
      0.08 * maths +
      0.28 * tPct.science +
      0.08 * tPct.handsOn +
      (science >= 80 ? 4 : 0) +
      budgetAdj(profile.budget, -5, 0, 3),
    commerce:
      0.24 * maths +
      0.16 * social +
      0.16 * english +
      0.3 * tPct.business +
      0.1 * tPct.technology +
      homeBonus * 3 +
      (profile.budget === 'low' ? 3 : 2),
    humanities:
      0.26 * english +
      0.26 * social +
      0.06 * lang2Val +
      0.28 * tPct.creative +
      0.12 * tPct.business +
      homeBonus * 2 +
      2
  };
}

function computeVocationalScores(maths, science, comp, profile, tPct) {
  const homeBonus = profile.awayFromHome === 'no' ? 1 : 0;
  return {
    polytechnic:
      0.2 * maths +
      0.14 * science +
      0.16 * comp +
      0.28 * tPct.handsOn +
      0.2 * tPct.technology +
      budgetAdj(profile.budget, 8, 3, -4) +
      homeBonus * 3 +
      (science < 65 && tPct.technology >= 55 ? 6 : 0) +
      (maths >= 85 && science >= 85 && profile.budget !== 'low' ? -6 : 0),
    iti_vocational:
      0.14 * maths +
      0.12 * science +
      0.1 * comp +
      0.36 * tPct.handsOn +
      0.12 * tPct.technology +
      budgetAdj(profile.budget, 11, 2, -10) +
      homeBonus * 6 +
      ((maths < 55 || science < 55) && tPct.handsOn >= 45 ? 10 : -4)
  };
}

function computeStreamScores(m, tPct, profile) {
  const maths = m.maths !== null ? m.maths : avgPair(m.science, m.computer);
  const science = m.science !== null ? m.science : avgPair(m.maths, m.english);
  const english = m.english !== null ? m.english : avgPair(m.social, m.lang2);
  const social = m.social !== null ? m.social : avgPair(m.english, m.lang2);
  const comp = m.computer !== null ? m.computer : avgPair(m.maths, m.science);
  const lang2Val = m.lang2 !== null ? m.lang2 : english;
  return Object.assign(
    computeAcademicScores(maths, science, english, social, comp, lang2Val, profile, tPct),
    computeVocationalScores(maths, science, comp, profile, tPct)
  );
}

/**
 * Computes ranked stream matches (top 3 + all) from marks, quiz signals, budget, and relocation comfort.
 * @param {object} profile
 * @param {string} lang
 * @returns {object}
 */
export function computeStreamMatches(profile, lang) {
  const valid = getValidMarks(profile.marks);
  const m = valid.values;
  const quiz = scoreQuiz(profile.quizAnswers);

  if (valid.count < MIN_MARKS_FOR_MATCH && quiz.answeredCount < MIN_QUIZ_FOR_MATCH) {
    return { hasEnoughData: false, quiz: quiz, marks: m, matches: [] };
  }

  const scores = computeStreamScores(m, quiz.pct, profile);
  const matchById = new Map();
  const ranked = STREAMS.map(function (stDef) {
    const rawScore = Math.max(20, Math.min(98, Math.round(scores[stDef.id])));
    const fitLabel =
      rawScore >= 72
        ? { en: 'Strong Fit', hi: 'मजबूत मिलान', te: 'బలమైన మ్యాచ్', ta: 'சிறந்த பொருத்தம்' }
        : rawScore >= 58
          ? { en: 'Good Fit', hi: 'अच्छा मिलान', te: 'మంచి మ్యాచ్', ta: 'நல்ல பொருத்தம்' }
          : { en: 'Worth Exploring', hi: 'विचार करने योग्य', te: 'పరిశీలించదగినది', ta: 'ஆராயக்கூடியது' };

    const entry = {
      id: stDef.id,
      def: stDef,
      score: rawScore,
      fitLabel: fitLabel,
      whyThis: buildWhyThisLine(stDef.id, m, quiz, profile, lang),
      whyFits: buildWhyFits(stDef.id, m, quiz, profile, lang),
      conflict: buildConflict(stDef.id, m, quiz, profile, lang)
    };
    matchById.set(stDef.id, entry);
    return entry;
  }).sort(function (a, b) {
    return b.score - a.score;
  });

  return {
    hasEnoughData: true,
    quiz: quiz,
    marks: m,
    matchById: matchById,
    allMatches: ranked,
    matches: ranked.slice(0, 3)
  };
}
function buildRoadmapBridgeStep(sId, valid, L) {
  const hasMathsGap = valid.maths !== null && valid.maths < 60;
  const hasScienceGap = valid.science !== null && valid.science < 60;
  const hasEngGap = valid.english !== null && valid.english < 55;
  if ((sId === 'pcm' || sId === 'polytechnic') && (hasMathsGap || hasScienceGap)) {
    return L(
      '4-week bridge: Revise Class 9–10 algebra, trigonometry & motion numericals before full syllabus.',
      '4-सप्ताह ब्रिज: पूरा सिलेबस शुरू करने से पहले कक्षा 9-10 का बीजगणित, त्रिकोणमिति व गति के सवाल पक्के करें।',
      '4 వారాల బ్రిడ్జ్: 9-10వ తరగతి ఆల్జీబ్రా, ట్రిగనోమెట్రీ మరియు ఫిజిక్స్ బేసిక్స్ పునశ్చరణ చేయండి.',
      '4-வாரப் பாலம்: 9-10 கணிதம் மற்றும் இயக்கவியல் கணக்குகளைத் திருப்புதல் செய்யுங்கள்.'
    );
  }
  if (sId === 'humanities' && hasEngGap) {
    return L(
      'Daily 15-min reading habit: Read one short editorial & write a 3-line summary.',
      'रोज़ 15 मिनट रीडिंग: एक छोटा लेख पढ़कर 3 लाइन में सारांश लिखें।',
      'రోజూ 15 నిమిషాల రీడింగ్: ఒక చిన్న వ్యాసం చదివి 3 లైన్లలో సారాంశం రాయండి.',
      'தினமும் 15 நிமிட வாசிப்பு: ஒரு சிறிய கட்டுரை படித்து 3 வரிகளில் சுருக்கம் எழுதுங்கள்.'
    );
  }
  return null;
}

/**
 * Builds the personalized 2-year Class 11-12 / Diploma / ITI roadmap for the active stream and state.
 * @param {object} profile
 * @param {string} streamId
 * @param {string} lang
 * @returns {object}
 */
export function getRoadmap(profile, streamId, lang) {
  const st = getStateObj(profile.state);
  const valid = getValidMarks(profile.marks).values;
  const sId = streamId || 'pcm';

  const L = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };

  const bridgeStep = buildRoadmapBridgeStep(sId, valid, L);
  let terms = [];
  let exams = [];

  if (sId === 'pcm') {
    terms = [
      {
        id: 't1',
        title: L(
          'Class 11 — Term 1 (Apr–Sep)',
          'कक्षा 11 — टर्म 1 (अप्रैल-सितंबर)',
          '11వ తరగతి — టర్మ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '11-ஆம் வகுப்பு — பருவம் 1 (ஏப்-செப்)'
        ),
        steps: [
          bridgeStep ||
            L(
              'Set NCERT Physics, Chemistry & Maths notebook rhythm (45 mins daily problem practice).',
              'NCERT भौतिकी, रसायन और गणित की नियमित अभ्यास आदत बनाएं (रोज़ 45 मिनट सवाल हल करें)।',
              'NCERT ఫిజిక్స్, కెమిస్ట్రీ, గణితం రోజూ 45 నిమిషాలు ప్రాక్టీస్ చేయండి.',
              'NCERT இயற்பியல், வேதியியல், கணிதம் தினமும் 45 நிமிடங்கள் பயிற்சி செய்யுங்கள்.'
            ),
          L(
            'Confirm optional 5th subject (Computer Science / IP / Physical Ed) before school registration locks.',
            'स्कूल पंजीकरण से पहले 5वां विषय (CS / IP / PE) पक्का करें।',
            'స్కూల్ రిజిస్ట్రేషన్ ముందు 5వ సబ్జెక్ట్ (CS / IP / PE) ఖరారు చేసుకోండి.',
            'பள்ளிப் பதிவுக்கு முன் 5-வது பாடத்தை (CS / IP / PE) உறுதி செய்யுங்கள்.'
          ),
          L(
            'Test comfort with Class 11 Vectors, Calculus basics & Mole Concept without panic.',
            'वेक्टर्स, कैलकुलस बेसिक्स और मोल कॉन्सेप्ट पर पकड़ बनाएं।',
            'వెక్టర్స్, కాలిక్యులస్ బేసిక్స్ మరియు మోల్ కాన్సెప్ట్‌పై పట్టు సాధించండి.',
            'வெக்டார்கள், கால்குலஸ் அடிப்படை மற்றும் மோல் கருத்தைத் தெளிவாகப் புரிந்துகொள்ளுங்கள்.'
          )
        ]
      },
      {
        id: 't2',
        title: L(
          'Class 11 — Term 2 (Oct–Mar)',
          'कक्षा 11 — टर्म 2 (अक्टूबर-मार्च)',
          '11వ తరగతి — టర్మ్ 2 (అక్టోబర్-మార్చి)',
          '11-ஆம் வகுப்பு — பருவம் 2 (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Decide target level honestly: JEE Main + ' + st.engExam + ', or State CET + CUET B.Sc/BCA.',
            'ईमानदारी से लक्ष्य चुनें: JEE Main + ' + st.engExam + ', या राज्य CET + CUET B.Sc/BCA।',
            'నిజాయితీగా లక్ష్యం ఎంచుకోండి: JEE Main + ' + st.engExam + ', లేదా స్టేట్ CET + CUET.',
            'நேர்மையாக இலக்கைத் தேர்க: JEE Main + ' + st.engExam + ', அல்லது மாநில CET + CUET.'
          ),
          L(
            'Build 1 small coding or electronics mini-project (Python / Arduino / Web) in winter break.',
            'सर्दियों की छुट्टियों में 1 छोटा कोडिंग या इलेक्ट्रॉनिक्स प्रोजेक्ट बनाएं।',
            'శీతాకాల సెలవుల్లో 1 చిన్న కోడింగ్ లేదా ఎలక్ట్రానిక్స్ ప్రాజెక్ట్ చేయండి.',
            'விடுமுறையில் 1 சிறிய கோடிங் அல்லது எலக்ட்ரானिक्स ப்ராஜெக்ட் செய்யுங்கள்.'
          ),
          L(
            'Complete Class 11 full-syllabus revision & error notebook before Class 12 starts.',
            'कक्षा 12 शुरू होने से पहले 11वीं का पूरा रिवीजन और गलतियों की कॉपी तैयार करें।',
            '12వ తరగతి మొదలయ్యే ముందు 11వ తరగతి పూర్తి రివిజన్ చేయండి.',
            '12-ஆம் வகுப்பு தொடங்கும் முன் 11-ஆம் வகுப்பு முழு திருப்புதல் செய்யுங்கள்.'
          )
        ]
      },
      {
        id: 't3',
        title: L(
          'Class 12 — Term 1 (Apr–Sep)',
          'कक्षा 12 — टर्म 1 (अप्रैल-सितंबर)',
          '12వ తరగతి — టర్మ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '12-ஆம் வகுப்பு — பருவம் 1 (ஏப்-செப்)'
        ),
        steps: [
          L(
            'Keep Class 12 Board NCERT chapters 100% crisp — they cover both Boards and ' +
              st.engExam +
              '/CUET.',
            'कक्षा 12 NCERT को 100% पक्का रखें — यही बोर्ड और ' + st.engExam + '/CUET दोनों में काम आएगा।',
            '12వ తరగతి NCERT పాఠాలను పూర్తిగా పట్టు సాధించండి — బోర్డు మరియు ' + st.engExam + '/CUET రెండింటికీ ఉపయోగపడుతుంది.',
            '12-ஆம் வகுப்பு NCERT பாடங்களை முழுமையாகப் படியுங்கள் — போர்டு மற்றும் ' +
              st.engExam +
              '/CUET இரண்டிற்கும் உதவும்.'
          ),
          L(
            'Take 1 timed mock test every 2 weeks (track accuracy, not just score).',
            'हर 2 हफ्ते में 1 टाइम्ड मॉक टेस्ट दें और गलतियाँ सुधारें।',
            'ప్రతి 2 వారాలకు 1 టైమ్డ్ మాక్ టెస్ట్ రాయండి.',
            '2 வாரங்களுக்கு ஒருமுறை நேரக் கட்டுப்பாட்டு மாதிரித் தேர்வு எழுதுங்கள்.'
          ),
          L(
            'Prepare ID, category/income & photo documents for Oct–Nov exam registrations.',
            'अक्टूबर-नवंबर परीक्षा फॉर्म के लिए फोटो, आधार और प्रमाणपत्र तैयार रखें।',
            'అక్టోబర్-నవంబర్ ఫారమ్‌ల కోసం డాక్యుమెంట్లు సిద్ధం చేసుకోండి.',
            'அக்-நவம்பர் விண்ணப்பங்களுக்கு ஆவணங்களைத் தயார் செய்யுங்கள்.'
          )
        ]
      },
      {
        id: 't4',
        title: L(
          'Class 12 — Term 2 (Oct–Mar)',
          'कक्षा 12 — टर्म 2 (अक्टूबर-मार्च)',
          '12వ తరగతి — టర్మ్ 2 (అక్టోబర్-మార్చి)',
          '12-ஆம் வகுப்பு — பருவம் 2 (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Apply for JEE Main, ' +
              st.engExam +
              ', and backup CUET UG (B.Sc CS/Maths/BCA) on official portals.',
            'JEE Main, ' + st.engExam + ' और बैकअप CUET UG (B.Sc/BCA) के फॉर्म आधिकारिक वेबसाइट पर भरें।',
            'JEE Main, ' + st.engExam + ' మరియు బ్యాకప్ CUET UG కోసం అధికారిక సైట్లలో దరఖాస్తు చేయండి.',
            'JEE Main, ' + st.engExam + ' மற்றும் மாற்று CUET UG தேர்வுகளுக்கு விண்ணப்பிக்கவும்.'
          ),
          L(
            'Prioritise Class 12 Board practicals & past 5-year papers alongside entrance revision.',
            'प्रैक्टिकल और पिछले 5 साल के बोर्ड पेपर के साथ प्रवेश परीक्षा दोहराएं।',
            'బోర్డు ప్రాక్టికల్స్ మరియు గత 5 ఏళ్ల పేపర్లతో పాటు ఎంట్రన్స్ రివైజ్ చేయండి.',
            'போர்டு செய்முறை மற்றும் கடந்த 5 ஆண்டு வினாத்தாள்களுடன் நுழைவுத் தேர்வு திருப்புதல் செய்யுங்கள்.'
          )
        ]
      }
    ];
    exams = ['JEE Main', st.engExam, 'CUET UG (B.Sc/BCA)', 'NATA (Architecture)', 'UPSC NDA'];
  } else if (sId === 'pcb') {
    terms = [
      {
        id: 't1',
        title: L(
          'Class 11 — Term 1 (Apr–Sep)',
          'कक्षा 11 — टर्म 1 (अप्रैल-सितंबर)',
          '11వ తరగతి — టర్మ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '11-ஆம் வகுப்பு — பருவம் 1 (ஏப்-செப்)'
        ),
        steps: [
          bridgeStep ||
            L(
              'Read NCERT Biology line by line and build a Physics numerical formula sheet.',
              'NCERT जीवविज्ञान लाइन-दर-लाइन पढ़ें और भौतिकी के सूत्रों की शीट बनाएं।',
              'NCERT బయాలజీని లైన్-బై-లైన్ చదివి, ఫిజిక్స్ ఫార్ములా షీట్ తయారు చేయండి.',
              'NCERT உயிரியலை வரிக்கு வரி படித்து, இயற்பியல் சூத்திரப் பட்டியல் உருவாக்குங்கள்.'
            ),
          L(
            'Consider keeping Maths or Psychology/Biotech as 5th subject to keep options wider.',
            'विकल्प खुले रखने के लिए 5वें विषय में गणित, बायोटेक या मनोविज्ञान पर विचार करें।',
            'ఎక్కువ దారులు ఉండటానికి 5వ సబ్జెక్టుగా గణితం/బయోటెక్/సైకాలజీ పరిశీలించండి.',
            'கூடுதல் வாய்ப்புகளுக்கு கணிதம்/பயோடெக்/உளவியலை 5-வது பாடமாகக் கருதுங்கள்.'
          )
        ]
      },
      {
        id: 't2',
        title: L(
          'Class 11 — Term 2 (Oct–Mar)',
          'कक्षा 11 — टर्म 2 (अक्टूबर-मार्च)',
          '11వ తరగతి — టర్మ్ 2 (అక్టోబర్-మార్చి)',
          '11-ஆம் வகுப்பு — பருவம் 2 (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Explore Allied Health, Pharmacy, Biotech & Agriculture careers alongside MBBS.',
            'MBBS के साथ फार्मेसी, बायोटेक, नर्सिंग और कृषि विज्ञान के विकल्प भी समझें।',
            'MBBS తో పాటు ఫార్మసీ, బయోటेक, నర్సింగ్, అగ్రికల్చర్ కెరీర్లు తెలుసుకోండి.',
            'MBBS உடன் மருந்தியல், பயோடெக், செவிலியர், வேளாண்மைத் துறைகளையும் ஆராயுங்கள்.'
          ),
          L(
            'Practise 50 NCERT-based Biology + Chemistry MCQs weekly with error review.',
            'हर हफ्ते NCERT आधारित 50 MCQ हल करके गलतियाँ लिखें।',
            'వారానికి 50 NCERT ఆధారిత MCQలు ప్రాక్టీస్ చేయండి.',
            'வாரந்தோறும் 50 NCERT MCQ பயிற்சி செய்யுங்கள்.'
          )
        ]
      },
      {
        id: 't3',
        title: L(
          'Class 12 — Term 1 (Apr–Sep)',
          'कक्षा 12 — टर्म 1 (अप्रैल-सितंबर)',
          '12వ తరగతి — టర్మ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '12-ஆம் வகுப்பு — பருவம் 1 (ஏப்-செப்)'
        ),
        steps: [
          L(
            'Master Class 12 Genetics, Ecology & Organic Chemistry while revising Class 11 Biology.',
            'कक्षा 12 जेनेटिक्स व ऑर्गेनिक केमिस्ट्री के साथ 11वीं बायोलॉजी दोहराते रहें।',
            '12వ తరగతి జెనెటిక్స్, ఆర్గానిక్ కెమిస్ట్రీతో పాటు 11వ తరగతి బయాలజీ రివైజ్ చేయండి.',
            '12-ஆம் வகுப்பு மரபியல், கரிம வேதியியலுடன் 11-ஆம் வகுப்பைத் திருப்புதல் செய்யுங்கள்.'
          ),
          L(
            'Take full 180-minute NEET-pattern mocks monthly to build stamina.',
            'स्टैमिना बढ़ाने के लिए महीने में एक 180-मिनट का पूरा मॉक टेस्ट दें।',
            'నెలకు ఒక పూర్తి 180 నిమిషాల NEET మాక్ టెస్ట్ రాయండి.',
            'மாதம் ஒரு முழு 180-நிமிட NEET மாதிரித் தேர்வு எழுதுங்கள்.'
          )
        ]
      },
      {
        id: 't4',
        title: L(
          'Class 12 — Term 2 (Oct–Mar)',
          'कक्षा 12 — टर्म 2 (अक्टूबर-मार्च)',
          '12వ తరగతి — టర్మ్ 2 (అక్టోబర్-మార్చి)',
          '12-ஆம் வகுப்பு — பருவம் 2 (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Apply for NEET UG + ' +
              st.engExam +
              ' (Pharmacy/Agri) + CUET UG (B.Sc/ICAR) as parallel safety.',
            'NEET UG के साथ ' + st.engExam + ' (फार्मेसी/कृषि) और CUET UG के फॉर्म भी भरें।',
            'NEET UG తో పాటు ' + st.engExam + ' (ఫార్మసీ/అగ్రికల్చర్) మరియు CUET UG కి దరఖాస్తు చేయండి.',
            'NEET UG உடன் ' + st.engExam + ' (மருந்தியல்/வேளாண்மை) மற்றும் CUET UG-க்கு விண்ணப்பிக்கவும்.'
          ),
          L(
            'Complete NCERT diagram & formula flashcards 6 weeks before Boards.',
            'बोर्ड परीक्षा से 6 हफ्ते पहले NCERT डायग्राम व फॉर्मूला फ्लैशकार्ड पूरे करें।',
            'బోర్డు పరీక్షలకు 6 వారాల ముందు NCERT డయాగ్రామ్స్ పూర్తి చేయండి.',
            'போர்டு தேர்வுக்கு 6 வாரங்களுக்கு முன் NCERT படங்கள் & சூத்திரங்களை முடியுங்கள்.'
          )
        ]
      }
    ];
    exams = [
      'NEET UG',
      st.engExam + ' (Pharmacy / Agri)',
      'CUET UG (ICAR / Biotech / B.Sc)',
      'AIIMS Paramedical / B.Sc Nursing'
    ];
  } else if (sId === 'commerce') {
    terms = [
      {
        id: 't1',
        title: L(
          'Class 11 — Term 1 (Apr–Sep)',
          'कक्षा 11 — टर्म 1 (अप्रैल-सितंबर)',
          '11వ తరగతి — టర్మ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '11-ஆம் வகுப்பு — பருவம் 1 (ஏப்-செப்)'
        ),
        steps: [
          L(
            'Choose Applied Maths or Core Maths alongside Accountancy & Economics if available.',
            'संभव हो तो अकाउंटेंसी व इकोनॉमिक्स के साथ Applied या Core Maths लें।',
            'అందుబాటులో ఉంటే అకౌంటెన్సీతో పాటు Applied లేదా Core గణితం తీసుకోండి.',
            'கிடைத்தால் கணக்குப்பதிவியலுடன் Applied அல்லது Core கணிதம் எடுங்கள்.'
          ),
          L(
            'Build crystal-clear basics of Journal Entries, Ledger & Trial Balance in the first 3 months.',
            'शुरुआती 3 महीनों में जर्नल एंट्री, लेजर और ट्रायल बैलेंस पक्का करें।',
            'మొదటి 3 నెలల్లో జర్నల్ ఎంట్రీలు, లెడ్జర్ బేసిక్స్ పట్టు సాధించండి.',
            'முதல் 3 மாதங்களில் ஜர்னல், லெட்ஜர் அடிப்படைகளை நன்கு கற்றுக்கொள்ளுங்கள்.'
          )
        ]
      },
      {
        id: 't2',
        title: L(
          'Class 11 — Term 2 (Oct–Mar)',
          'कक्षा 11 — टर्म 2 (अक्टूबर-मार्च)',
          '11వ తరగతి — టర్మ్ 2 (అక్టోబర్-మార్చి)',
          '11-ஆம் வகுப்பு — பருவம் 2 (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Learn spreadsheet skills (Excel / Google Sheets formulas, charts & GST basics).',
            'स्प्रेडशीट कौशल सीखें (Excel / Google Sheets फॉर्मूले, चार्ट और GST बेसिक्स)।',
            'Excel / Google Sheets ఫార్ములాలు, చార్ట్స్ మరియు GST బేసిక్స్ నేర్చుకోండి.',
            'Excel / Google Sheets சூத்திரங்கள், விளக்கப்படம் மற்றும் GST அடிப்படைகளைக் கற்றுக்கொள்ளுங்கள்.'
          ),
          L(
            'Shadow or study a local small shop/business for 1 week to see real cashflow.',
            'असली कैशफ्लो समझने के लिए किसी स्थानीय दुकान या छोटे व्यवसाय का हिसाब देखें।',
            'అసలు వ్యాపార లావాదేవీలు అర్థం చేసుకోవడానికి స్థానిక వ్యాపారాన్ని గమనించండి.',
            'உண்மையான பணப்புழக்கத்தைப் புரிந்துகொள்ள உள்ளூர் கடையின் கணக்குகளைப் பாருங்கள்.'
          )
        ]
      },
      {
        id: 't3',
        title: L(
          'Class 12 — Term 1 (Apr–Sep)',
          'कक्षा 12 — टर्म 1 (अप्रैल-सितंबर)',
          '12వ తరగతి — టర్మ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '12-ஆம் வகுப்பு — பருவம் 1 (ஏப்-செப்)'
        ),
        steps: [
          L(
            'Decide target track: CUET B.Com(H)/Eco, BBA/IPM, CA Foundation, or FinTech/Analytics.',
            'लक्ष्य चुनें: CUET B.Com/Eco, BBA/IPM, CA फाउंडेशन या फाइनेंस एनालिटिक्स।',
            'లక్ష్యం ఎంచుకోండి: CUET B.Com/Eco, BBA/IPM, CA ఫౌండేషన్ లేదా అనలిటిక్స్.',
            'இலக்கைத் தேர்க: CUET B.Com/Eco, BBA/IPM, CA Foundation அல்லது அனலிட்டிக்ஸ்.'
          ),
          L(
            'Start CUET General Test / Quantitative Aptitude & Business reading 3x a week.',
            'हफ्ते में 3 दिन CUET जनरल टेस्ट और बिज़नेस समाचार पढ़ें।',
            'వారానికి 3 రోజులు CUET జనరల్ టెస్ట్ మరియు బిజినెస్ వార్తలు చదవండి.',
            'வாரத்தில் 3 நாட்கள் CUET பொதுத் திறன் & வணிகச் செய்திகள் படியுங்கள்.'
          )
        ]
      },
      {
        id: 't4',
        title: L(
          'Class 12 — Term 2 (Oct–Mar)',
          'कक्षा 12 — टर्म 2 (अक्टूबर-मार्च)',
          '12వ తరగతి — టర్మ్ 2 (అక్టోబర్-మార్చి)',
          '12-ஆம் வகுப்பு — பருவம் 2 (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Apply to CUET UG, State University B.Com/BBA portals & IPMAT/SET if targeting management.',
            'CUET UG, राज्य विश्वविद्यालय B.Com/BBA और प्रबंधन परीक्षाओं के फॉर्म भरें।',
            'CUET UG, స్టేట్ యూనివర్సిటీ B.Com/BBA మరియు IPMAT/SET కు దరఖాస్తు చేయండి.',
            'CUET UG, மாநிலப் பல்கலைக்கழக B.Com/BBA மற்றும் மேலாண்மைத் தேர்வுகளுக்கு விண்ணப்பிக்கவும்.'
          ),
          L(
            'Practise full 3-hour Accountancy & Economics sample papers before Boards.',
            'बोर्ड से पहले अकाउंटेंसी और इकोनॉमिक्स के पूरे 3-घंटे के सैंपल पेपर हल करें।',
            'బోర్డుకు ముందు 3 గంటల అకౌంటెన్సీ, ఎకనామిక్స్ నమూనా పేపర్లు రాయండి.',
            'போர்டுக்கு முன் 3 மணி நேர கணக்குப்பதிவியல் & பொருளியல் மாதிரித் தாள் எழுதுங்கள்.'
          )
        ]
      }
    ];
    exams = [
      'CUET UG (B.Com Hons / Economics / BBA)',
      'ICAI CA Foundation (after Class 12)',
      'IPMAT / State BBA CET',
      'CLAT (optional Law route)'
    ];
  } else if (sId === 'humanities') {
    terms = [
      {
        id: 't1',
        title: L(
          'Class 11 — Term 1 (Apr–Sep)',
          'कक्षा 11 — टर्म 1 (अप्रैल-सितंबर)',
          '11వ తరగతి — టర్మ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '11-ஆம் வகுப்பு — பருவம் 1 (ஏப்-செப்)'
        ),
        steps: [
          bridgeStep ||
            L(
              'Pick strong subject combo (e.g., Economics + Pol. Science + Psychology/Maths/Design).',
              'सही विषय जोड़ चुनें (जैसे अर्थशास्त्र + राजनीति विज्ञान + मनोविज्ञान/गणित/डिज़ाइन)।',
              'సరైన సబ్జెక్టులు ఎంచుకోండి (ఉదా: ఎకనామిక్స్ + పొలిటికల్ సైన్స్ + సైకాలజీ/గణితం).',
              'சிறந்த பாடக் கூட்டணியைத் தேர்க (பொருளியல் + அரசியல் + உளவியல்/கணிதம்).'
            ),
          L(
            'Start a weekly current-affairs & essay journal to sharpen structured thinking.',
            'विचारों को साफ लिखने के लिए साप्ताहिक करंट अफेयर्स और निबंध डायरी शुरू करें।',
            'ఆలోచనలను స్పష్టంగా రాయడానికి వారాంతపు కరెంట్ అఫైర్స్ డైరీ ప్రారంభించండి.',
            'வாராந்திர நடப்பு நிகழ்வுகள் & கட்டுரைக் குறிப்பேடு தொடங்குங்கள்.'
          )
        ]
      },
      {
        id: 't2',
        title: L(
          'Class 11 — Term 2 (Oct–Mar)',
          'कक्षा 11 — टर्म 2 (अक्टूबर-मार्च)',
          '11వ తరగతి — టర్మ్ 2 (అక్టోబర్-మార్చి)',
          '11-ஆம் வகுப்பு — பருவம் 2 (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Sample 2 career paths deeply: Law (CLAT mock passage), Design (sketching portfolio), or Economics/Psychology.',
            '2 रास्तों को गहराई से परखें: लॉ (CLAT पैसेज), डिज़ाइन (स्केच पोर्टफोलियो), या मनोविज्ञान/अर्थशास्त्र।',
            '2 దారులను పరీక్షించండి: లా (CLAT), డిజైన్ (పోర్ట్‌ఫోలియో), లేదా సైకాలజీ/ఎకనామిక్స్.',
            '2 துறைகளைச் சோதியுங்கள்: சட்டம் (CLAT), வடிவமைப்பு, அல்லது உளவியல்/பொருளியல்.'
          ),
          L(
            'Build 1 digital/research mini-portfolio (Canva/Figma UI case study, short survey, or blog).',
            '1 छोटा डिजिटल पोर्टफोलियो बनाएं (UI डिज़ाइन, छोटा सर्वे या लेख श्रृंखला)।',
            '1 చిన్న డిజిటల్ పోర్ట్‌ఫోలియో (UI డిజైన్, సర్వే లేదా బ్లాగ్) తయారు చేయండి.',
            '1 சிறிய டிஜிட்டல் போர்ட்ஃபோலியோ உருவாக்குங்கள்.'
          )
        ]
      },
      {
        id: 't3',
        title: L(
          'Class 12 — Term 1 (Apr–Sep)',
          'कक्षा 12 — टर्म 1 (अप्रैल-सितंबर)',
          '12వ తరగతి — టర్మ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '12-ஆம் வகுப்பு — பருவம் 1 (ஏப்-செப்)'
        ),
        steps: [
          L(
            'Watch CLAT (Jul–Oct) and Design (NID/UCEED Sep–Nov) registration windows closely.',
            'CLAT (जुलाई-अक्टूबर) और डिज़ाइन (NID/UCEED) आवेदन तिथियों पर नजर रखें।',
            'CLAT (జులై-అక్టోబర్) మరియు డిజైన్ (NID/UCEED) దరఖాస్తు తేదీలను గమనించండి.',
            'CLAT (ஜூலை-அக்) மற்றும் வடிவமைப்பு (NID/UCEED) விண்ணப்பத் தேதிகளைக் கவனியுங்கள்.'
          ),
          L(
            'Keep Class 12 NCERT subjects at 85%+ level for CUET UG top universities.',
            'CUET UG के शीर्ष कॉलेजों के लिए कक्षा 12 NCERT में मजबूत स्कोर बनाएं।',
            'CUET UG కోసం 12వ తరగతి NCERT సబ్జెక్టులలో బలమైన స్కోరు సాధించండి.',
            'CUET UG-க்காக 12-ஆம் வகுப்பு NCERT பாடங்களில் அதிக மதிப்பெண் பெற முயற்சி செய்யுங்கள்.'
          )
        ]
      },
      {
        id: 't4',
        title: L(
          'Class 12 — Term 2 (Oct–Mar)',
          'कक्षा 12 — टर्म 2 (अक्टूबर-मार्च)',
          '12వ తరగతి — టర్మ్ 2 (అక్టోబర్-మార్చి)',
          '12-ஆம் வகுப்பு — பருவம் 2 (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Appear for CLAT (Dec) / NID-UCEED (Jan) and apply for CUET UG + State BA/LLB.',
            'CLAT (दिसंबर) / NID-UCEED (जनवरी) दें और CUET UG व राज्य BA/LLB के फॉर्म भरें।',
            'CLAT (డిసెంబర్) / NID-UCEED (జనవరి) రాసి CUET UG & స్టేట్ BA/LLB కి దరఖాస్తు చేయండి.',
            'CLAT (டிச) / NID-UCEED (ஜன) எழுதி CUET UG & மாநில BA/LLB விண்ணப்பிக்கவும்.'
          ),
          L(
            'Pair your degree plan with 1 practical skill (UX Design, Data/Excel, or Legal Writing).',
            'अपनी डिग्री के साथ 1 व्यावहारिक कौशल (UX डिज़ाइन, डेटा या लेखन) जोड़ें।',
            'మీ డిగ్రీతో పాటు 1 ప్రాక్టికల్ స్కిల్ (UX డిజైన్, డేటా లేదా రైటింగ్) జోడించండి.',
            'பட்டப்படிப்புடன் 1 நடைமுறைத் திறனைச் சேர்த்துக்கொள்ளுங்கள்.'
          )
        ]
      }
    ];
    exams = [
      'CUET UG (BA Hons / Economics / Psychology)',
      'CLAT & AILET (5-Yr Law)',
      'NID DAT / UCEED (Design)',
      'State Law / BA / Journalism Entrances'
    ];
  } else if (sId === 'polytechnic') {
    terms = [
      {
        id: 't1',
        title: L(
          'Post-Class 10 & Diploma Sem 1 (Apr–Sep)',
          'कक्षा 10 के बाद व डिप्लोमा सेम 1 (अप्रैल-सितंबर)',
          '10వ తర్వాత & డిప్లొమా సెమ్ 1 (ఏప్రిల్-సెప్టెంబర్)',
          '10-க்குப் பின் & டிப்ளமோ செம் 1 (ஏப்-செப்)'
        ),
        steps: [
          bridgeStep ||
            L(
              'Apply for ' +
                st.polyExam +
                ' and shortlist Govt Polytechnic branches (CS, ECE, Mechanical, Electrical, Civil).',
              st.polyExam + ' के लिए आवेदन करें और सरकारी पॉलिटेक्निक शाखाएं (CS, ECE, मैकेनिकल, इलेक्ट्रिकल) चुनें।',
              st.polyExam + ' కు దరఖాస్తు చేసి ప్రభుత్వ పాలిటెక్నిక్ బ్రాంచ్‌లు (CS, ECE, మెకానికల్, ఎలక్ట్రికల్) ఎంచుకోండి.',
              st.polyExam + ' விண்ணப்பித்து அரசு பாலிடெக்னிக் துறைகளைத் தேர்ந்தெடுக்கவும்.'
            ),
          L(
            'Focus on Engineering Drawing, Workshop Practice & Applied Maths in Semester 1.',
            'पहले सेमेस्टर में इंजीनियरिंग ड्राइंग, वर्कशॉप और एप्लाइड मैथ्स पर मजबूत पकड़ बनाएं।',
            'మొదటి సెమిస్టర్‌లో ఇంజనీరింగ్ డ్రాయింగ్, వర్క్‌షాప్ మరియు గణితంపై పట్టు సాధించండి.',
            'முதல் பருவத்தில் பொறியியல் வரைபடம், பணிமனை & கணிதத்தில் கவனம் செலுத்துங்கள்.'
          )
        ]
      },
      {
        id: 't2',
        title: L(
          'Diploma Sem 2 & Summer (Oct–May)',
          'डिप्लोमा सेम 2 व समर (अक्टूबर-मई)',
          'డిప్లొమా సెమ్ 2 & వేసవి (అక్టోబర్-మే)',
          'டிப்ளமோ செம் 2 & கோடை (அக்-மே)'
        ),
        steps: [
          L(
            'Keep backlogs zero — Diploma CGPA matters heavily for B.Tech lateral entry & PSU jobs.',
            'कोई बैकलॉग न रहने दें — B.Tech लेटरल एंट्री और सरकारी नौकरी में डिप्लोमा CGPA महत्वपूर्ण है।',
            'బ్యాక్‌లాగ్స్ లేకుండా చూసుకోండి — B.Tech లేటరల్ ఎంట్రీ మరియు PSU ఉద్యోగాలకు CGPA కీలకం.',
            'அரியர் இல்லாமல் படியுங்கள் — நேரடி B.Tech சேர்க்கைக்கும் PSU வேலைக்கும் மதிப்பெண் முக்கியம்.'
          ),
          L(
            'Complete a 4-week hands-on workshop/coding/CAD mini-project in summer.',
            'गर्मियों में 4-सप्ताह का वर्कशॉप, कोडिंग या CAD मिनी-प्रोजेक्ट पूरा करें।',
            'వేసవిలో 4 వారాల వర్క్‌షాప్, కోడింగ్ లేదా CAD మినీ-ప్రాజెక్ట్ చేయండి.',
            'கோடையில் 4 வார செய்முறை/கோடிங்/CAD சிறிய ப்ராஜெக்ட் செய்யுங்கள்.'
          )
        ]
      },
      {
        id: 't3',
        title: L(
          'Diploma Year 2 (Jun–Mar)',
          'डिप्लोमा वर्ष 2 (जून-मार्च)',
          'డిప్లొమా 2వ ఏడాది (జూన్-మార్చి)',
          'டிப்ளமோ 2-ஆம் ஆண்டு (ஜூன்-மார்ச்)'
        ),
        steps: [
          L(
            'Specialise in core tools (Python/Web for CS, AutoCAD/SolidWorks for Mech/Civil, PLC/Solar for EEE).',
            'अपनी शाखा के मुख्य टूल्स सीखें (CS के लिए Python, मैकेनिकल के लिए AutoCAD, इलेक्ट्रिकल के लिए PLC/सोलर)।',
            'మీ బ్రాంచ్ కోర్ టూల్స్ (Python, AutoCAD, PLC/సోలార్) నేర్చుకోండి.',
            'உங்கள் துறையின் முக்கிய கருவிகளைக் கற்றுக்கொள்ளுங்கள்.'
          ),
          L(
            'Check ' + st.scholarship + ' & AICTE Pragati/Saksham scholarship renewals.',
            st.scholarship + ' व AICTE प्रगति/सक्षम छात्रवृत्ति का नवीनीकरण जांचें।',
            st.scholarship + ' & AICTE ప్రగతి/సక్షమ్ స్కాలర్‌షిప్‌లు తనిఖీ చేయండి.',
            st.scholarship + ' மற்றும் AICTE கல்வி உதவித்தொகையைச் சரிபார்க்கவும்.'
          )
        ]
      },
      {
        id: 't4',
        title: L(
          'Diploma Year 3 — Job or B.Tech Bridge',
          'डिप्लोमा वर्ष 3 — नौकरी या B.Tech लेटरल एंट्री',
          'డిప్లొమా 3వ ఏడాది — ఉద్యోగం లేదా B.Tech',
          'டிப்ளமோ 3-ஆம் ஆண்டு — வேலை அல்லது B.Tech'
        ),
        steps: [
          L(
            'Decide between NAPS/campus technician job OR State Lateral Entry CET (direct 2nd-year B.Tech).',
            'कैंपस नौकरी/अप्रेंटिसशिप या राज्य लेटरल एंट्री (सीधे B.Tech दूसरे वर्ष) का विकल्प चुनें।',
            'క్యాంపస్ ఉద్యోగం/అప్రెంటిస్‌షిప్ లేదా స్టేట్ లేటరల్ ఎంట్రీ (నేరుగా B.Tech 2వ ఏడాది) ఎంచుకోండి.',
            'வேலை/பயிற்சி அல்லது மாநில நேரடி B.Tech 2-ஆம் ஆண்டு சேர்க்கையைத் தேர்ந்தெடுக்கவும்.'
          ),
          L(
            'Prepare for Govt Junior Engineer (SSC JE / RRB JE) syllabus if aiming for public sector.',
            'सरकारी जूनियर इंजीनियर (SSC JE / RRB JE) की तैयारी के लिए मुख्य तकनीकी विषय दोहराएं।',
            'ప్రభుత్వ జూనియర్ ఇంజనీర్ (SSC JE / RRB JE) కోసం కోర్ సబ్జెక్టులు రివైజ్ చేయండి.',
            'அரசு இளநிலை பொறியாளர் (SSC JE / RRB JE) தேர்வுக்குத் தயாராகுங்கள்.'
          )
        ]
      }
    ];
    exams = [
      st.polyExam,
      'State Lateral Entry CET (after Diploma Year 3)',
      'AICTE Pragati / Saksham Scholarship',
      'SSC JE / RRB JE (after Diploma)'
    ];
  } else {
    terms = [
      {
        id: 't1',
        title: L(
          'Admission & Trade Foundation (May–Sep)',
          'दाखिला और ट्रेड आधार (मई-सितंबर)',
          'ప్రవేశం & ట్రేడ్ పునాది (మే-సెప్టెంబర్)',
          'சேர்க்கை & தொழிற்பிரிவு அடிப்படை (மே-செப்)'
        ),
        steps: [
          L(
            'Apply to Govt ITI in high-demand trades (Electrician, Fitter, COPA, Electronics, Mechanic EV/Solar).',
            'मांग वाले सरकारी ITI ट्रेड चुनें (इलेक्ट्रीशियन, फिटर, COPA, इलेक्ट्रॉनिक्स, EV/सोलर)।',
            'డిమాండ్ ఉన్న ప్రభుత్వ ITI ట్రేడ్స్ (ఎలక్ట్రీషియన్, ఫిట్టర్, COPA, EV/సోలార్) ఎంచుకోండి.',
            'தேவை அதிகமுள்ள அரசு ITI பிரிவுகளில் (எலக்ட்ரீஷியன், ஃபிட்டர், COPA, EV/சோலார்) சேரவும்.'
          ),
          L(
            'Focus on safety habits, tool precision, and Trade Theory attendance from Day 1.',
            'पहले दिन से सुरक्षा नियमों, औज़ारों के सही उपयोग और प्रैक्टिकल उपस्थिति पर ध्यान दें।',
            'మొదటి రోజు నుండే సేఫ్టీ, టూల్స్ వాడకం మరియు ప్రాక్టికల్ హాజరుపై శ్రద్ధ పెట్టండి.',
            'முதல் நாளிலிருந்தே பாதுகாப்பு, கருவி பயன்பாடு மற்றும் வருகைப்பதிவில் கவனம் செலுத்துங்கள்.'
          )
        ]
      },
      {
        id: 't2',
        title: L(
          'Skill Practice & Workshop (Oct–Mar)',
          'कौशल अभ्यास और वर्कशॉप (अक्टूबर-मार्च)',
          'నైపుణ్య సాధన & వర్క్‌షాప్ (అక్టోబర్-మార్చి)',
          'திறன் பயிற்சி & பணிமனை (அக்-மார்ச்)'
        ),
        steps: [
          L(
            'Build 2 working practical repairs/assemblies and keep photo proof in a small portfolio.',
            '2 असली प्रैक्टिकल काम/मरम्मत करके फोटो का छोटा रिकॉर्ड रखें।',
            '2 నిజమైన ప్రాక్టికల్ పనులు చేసి వాటి ఫోటోలను పోర్ట్‌ఫోలియోగా ఉంచండి.',
            '2 உண்மையான செய்முறை வேலைகளைச் செய்து புகைப்படத் தொகுப்பு வையுங்கள்.'
          ),
          L(
            'Practise basic English safety labels & digital billing/UPI literacy.',
            'बुनियादी अंग्रेज़ी सेफ्टी लेबल पढ़ना और डिजिटल बिलिंग सीखें।',
            'బేసిక్ ఇంగ్లీష్ సేఫ్టీ లేబుల్స్ మరియు డిజిటల్ బిల్లింగ్ నేర్చుకోండి.',
            'அடிப்படை ஆங்கிலப் பாதுகாப்புச் சொற்கள் மற்றும் டிஜிட்டல் கணக்குகளைக் கற்றுக்கொள்ளுங்கள்.'
          )
        ]
      },
      {
        id: 't3',
        title: L(
          'AITT Exam & NAPS Registration (Year 1/2)',
          'AITT परीक्षा और NAPS पंजीकरण',
          'AITT పరీక్ష & NAPS రిజిస్ట్రేషన్',
          'AITT தேர்வு & NAPS பதிவு'
        ),
        steps: [
          L(
            'Create your candidate profile on apprenticeshipindia.gov.in (NAPS) with Aadhaar.',
            'आधार के साथ apprenticeshipindia.gov.in (NAPS) पर अपनी प्रोफ़ाइल बनाएं।',
            'ఆధార్‌తో apprenticeshipindia.gov.in (NAPS) లో ప్రొఫైల్ నమోదు చేసుకోండి.',
            'ஆதாருடன் apprenticeshipindia.gov.in (NAPS) தளத்தில் பதிவு செய்யுங்கள்.'
          ),
          L(
            'Clear NCVT AITT practical & CBT theory exams cleanly.',
            'NCVT AITT प्रैक्टिकल और CBT परीक्षा अच्छे अंकों से पास करें।',
            'NCVT AITT ప్రాక్టికల్ & CBT పరీక్షలలో ఉత్తీర్ణత సాధించండి.',
            'NCVT AITT செய்முறை மற்றும் CBT தேர்வுகளில் தேர்ச்சி பெறுங்கள்.'
          )
        ]
      },
      {
        id: 't4',
        title: L(
          'Paid Apprenticeship & Growth Bridge',
          'स्टाइपेंड अप्रेंटिसशिप और आगे का रास्ता',
          'స్టైపెండ్ అప్రెంటిస్‌షిప్ & తదుపరి అడుగు',
          'ஊக்கத்தொகைப் பயிற்சி & அடுத்த நிலை'
        ),
        steps: [
          L(
            'Join a 1-year paid NAPS apprenticeship (Railways, BHEL, Tata/MSME workshops, or local industry).',
            '1 साल की स्टाइपेंड वाली NAPS अप्रेंटिसशिप से जुड़ें (रेलवे, BHEL, स्थानीय उद्योग)।',
            '1 ఏడాది స్టైపెండ్ NAPS అప్రెంటిస్‌షిప్ (రైల్వే, BHEL, స్థానిక పరిశ్రమలు) లో చేరండి.',
            '1 ஆண்டு ஊக்கத்தொகை NAPS பயிற்சியில் (ரயில்வே, BHEL, உள்ளூர் தொழிற்சாலை) சேருங்கள்.'
          ),
          L(
            'Optional bridge: Complete Class 12 via NIOS or enter Polytechnic 2nd year while working.',
            'वैकल्पिक ब्रिज: काम करते हुए NIOS से 12वीं करें या पॉलिटेक्निक दूसरे वर्ष में प्रवेश लें।',
            'ఐచ్ఛికం: పని చేస్తూనే NIOS ద్వారా 12వ తరగతి లేదా పాలిటెక్నిక్ 2వ ఏడాదిలో చేరండి.',
            'விருப்பப் பாலம்: வேலை செய்துகொண்டே NIOS 12-ஆம் வகுப்பு அல்லது பாலிடெக்னிக் 2-ஆம் ஆண்டில் சேரலாம்.'
          )
        ]
      }
    ];
    exams = [
      'State Govt ITI Merit Admission',
      'NCVT AITT Certification',
      'NAPS Paid Apprenticeship (apprenticeshipindia.gov.in)',
      'NIOS Class 12 / Polytechnic Lateral Bridge'
    ];
  }

  const streamDef = STREAMS_BY_ID.get(sId) || STREAMS[0];
  let totalSteps = 0;
  for (let i = 0; i < terms.length; i++) {
    totalSteps += terms[i].steps.length;
  }
  return {
    streamId: sId,
    streamName: loc(streamDef.name, lang),
    terms: terms,
    totalSteps: totalSteps,
    exams: exams,
    backup: loc(streamDef.backup, lang)
  };
}

/**
 * Filters exam registration and scholarship reminders by state, stream, and family budget.
 * @param {object} profile
 * @param {string} streamId
 * @param {string} lang
 * @returns {Array<object>}
 */
export function getDeadlines(profile, streamId, lang) {
  const st = getStateObj(profile.state);
  const activeStream = streamId || 'pcm';
  const budget = profile.budget || 'medium';
  const board = profile.board || 'CBSE';
  const result = [];

  for (let i = 0; i < INDEXED_DEADLINES.length; i++) {
    const item = INDEXED_DEADLINES[i];
    if (!item.allStates && !item.stateSet.has(st.id)) continue;
    if (!item.streamSet.has(activeStream)) continue;
    if (item.budgetSet && !item.budgetSet.has(budget)) continue;

    const d = item.raw;
    const title = loc(d.title, lang)
      .replace(/\{stateExam\}/g, st.engExam)
      .replace(/\{polyExam\}/g, st.polyExam)
      .replace(/\{scholarship\}/g, st.scholarship)
      .replace(/\{board\}/g, board);
    result.push({
      id: d.id,
      type: d.type,
      title: title,
      prepBy: loc(d.prepBy, lang),
      window: loc(d.window, lang),
      portal: d.portal
    });
  }
  return result;
}

function buildNextStepsLearnText(weakest, topMatch, lang, L) {
  if (weakest && weakest.val < 65) {
    return L(
      'Foundation gap: ' +
        weakest.name +
        ' (' +
        weakest.val +
        '/100). Daily 25-min plan: 10 mins Class 10 concept review + 3 solved examples + 2 timed practice questions.',
      'आधार सुधार: ' +
        weakest.name +
        ' (' +
        weakest.val +
        '/100)। रोज़ 25 मिनट योजना: 10 मिनट बेसिक दोहराव + 3 हल किए उदाहरण + 2 अभ्यास सवाल।',
      'పునాది మెరుగుదల: ' +
        weakest.name +
        ' (' +
        weakest.val +
        '/100). రోజూ 25 నిమిషాల ప్లాన్: 10 నిమిషాలు కాన్సెప్ట్ + 3 ఉదాహరణలు + 2 అభ్యాస ప్రశ్నలు.',
      'அடிப்படைச் சீரமைப்பு: ' +
        weakest.name +
        ' (' +
        weakest.val +
        '/100). தினமும் 25 நிமிடத் திட்டம்: 10 நிமிடம் கருத்து + 3 உதாரணம் + 2 பயிற்சி வினாக்கள்.'
    );
  }
  return L(
    'Strong base! Spend 20 mins daily previewing Class 11 / Diploma Term 1 intro chapters for ' +
      (topMatch ? loc(topMatch.def.shortName, lang) : 'your stream') +
      ' on DIKSHA / NCERT.',
    'आपका आधार मजबूत है! रोज़ 20 मिनट DIKSHA / NCERT से कक्षा 11 / डिप्लोमा के शुरुआती पाठ देखें।',
    'మీ పునాది బలంగా ఉంది! రోజూ 20 నిమిషాలు DIKSHA / NCERT ద్వారా తదుపరి టర్మ్ పాఠాలు చూడండి.',
    'உங்கள் அடிப்படை வலுவானது! தினமும் 20 நிமிடங்கள் DIKSHA / NCERT-இல் அடுத்த நிலைப் பாடங்களைப் பாருங்கள்.'
  );
}

/**
 * Generates 4 light personalized Next Steps cards (Learn, Build, Identity, Apprenticeships).
 * @param {object} profile
 * @param {object} matchResult
 * @param {string} lang
 * @returns {object}
 */
export function getNextSteps(profile, matchResult, lang) {
  const m = matchResult.marks;
  const quiz = matchResult.quiz;
  const topTrait = quiz.sortedTraits[0] || 'technology';
  const topMatch = matchResult.matches[0];
  const activeId = profile.chosenStream || (topMatch ? topMatch.id : 'pcm');

  const L = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };

  const weakest = findWeakestCoreMark(m, lang);
  const learnText = buildNextStepsLearnText(weakest, topMatch, lang, L);
  // 2. Build & Showcase: starter project matched to topTrait
  const projectByTrait = {
    technology: L(
      'Starter project: Build a 1-page Class 10 marks/timetable calculator in HTML/JS or Python over one weekend.',
      'स्टार्टर प्रोजेक्ट: एक सप्ताहांत में HTML/JS या Python से 1-पेज का टाइमटेबल या मार्क्स कैलकुलेटर बनाएं।',
      'స్టార్టర్ ప్రాజెక్ట్: ఈ వారాంతంలో HTML/JS లేదా Python లో 1-పేజీ టైమ్‌టేబుల్ లేదా మార్క్స్ కాలిక్యులేటర్ చేయండి.',
      'தொடக்க ப்ராஜெக்ட்: வார இறுதியில் HTML/JS அல்லது Python-இல் ஒரு நேர அட்டவணை / மதிப்பெண் கணிப்பான் உருவாக்குங்கள்.'
    ),
    handsOn: L(
      'Starter project: Audit your home electricity meter for 5 days & map which appliance uses the most units (or assemble a basic solar/LED circuit).',
      'स्टार्टर प्रोजेक्ट: 5 दिन घर के बिजली मीटर की रीडिंग नोट करके ऊर्जा-बचत चार्ट बनाएं (या छोटा LED/सोलर सर्किट जोड़ें)।',
      'స్టార్టర్ ప్రాజెక్ట్: 5 రోజులు ఇంటి కరెంట్ మీటర్ రీడింగ్స్ రాసి ఏ పరికరం ఎక్కువ వాడుతుందో చార్ట్ చేయండి.',
      'தொடக்க ப்ராஜெக்ட்: 5 நாட்களுக்கு வீட்டு மின்சார மீட்டர் அளவைக் குறித்து எது அதிகம் செலவழிக்கிறது எனப் பட்டியலிடுங்கள்.'
    ),
    business: L(
      'Starter project: Create a 7-day simple profit/expense tracker sheet for a family budget or neighbourhood shop.',
      'स्टार्टर प्रोजेक्ट: घर के बजट या पास की दुकान के लिए 7-दिन की आय-खर्च स्प्रेडशीट बनाएं।',
      'స్టార్టర్ ప్రాజెక్ట్: ఇంటి బడ్జెట్ లేదా స్థానిక షాప్ కోసం 7 రోజుల ఆదాయ-ఖర్చు షీట్ తయారు చేయండి.',
      'தொடக்க ப்ராஜெக்ட்: குடும்ப பட்ஜெட் அல்லது கடைக்கான 7-நாள் வரவு-செலவு அட்டவணையை உருவாக்குங்கள்.'
    ),
    creative: L(
      'Starter project: Design a 4-slide visual explainer or comic strip explaining a Class 10 science or civics topic simply.',
      'स्टार्टर प्रोजेक्ट: कक्षा 10 के किसी कठिन विषय को सरल भाषा में समझाने वाला 4-पेज का पोस्टर या कॉमिक बनाएं।',
      'స్టార్టర్ ప్రాజెక్ట్: 10వ తరగతి కష్టమైన టాపిక్‌ను సులభంగా వివరించే 4-పేజీల విజువల్ పోస్టర్ లేదా కామిక్ చేయండి.',
      'தொடக்க ப்ராஜெக்ட்: 10-ஆம் வகுப்பு பாடத்தை எளிமையாக விளக்கும் 4-பக்கப் படம் அல்லது சித்திரக் கதை உருவாக்குங்கள்.'
    ),
    science: L(
      'Starter project: Run a 7-day observation log (plant growth in two soils or water turbidity check) with neat readings.',
      'स्टार्टर प्रोजेक्ट: 7-दिन का प्रयोग लॉग बनाएं (दो तरह की मिट्टी में पौधे की वृद्धि या पानी की शुद्धता जांच)।',
      'స్టార్టర్ ప్రాజెక్ట్: 7 రోజుల పరిశీలన లాగ్ (రెండు మట్టి రకాల్లో మొక్కల పెరుగుదల) రాయండి.',
      'தொடக்க ப்ராஜெக்ட்: 7-நாள் அறிவியல் பதிவு (இரு வகை மண்ணில் செடி வளர்ச்சி) செய்து குறிப்பெடுங்கள்.'
    )
  };

  // 3. Professional Identity (Class 10 Student Profile Card)
  const displayName =
    profile.name && profile.name.trim()
      ? profile.name.trim()
      : L('Class 10 Student', 'कक्षा 10 छात्र', '10వ తరగతి విద్యార్థి', '10-ஆம் வகுப்பு மாணவர்');
  const stObj = getStateObj(profile.state);
  const chosenObj = STREAMS_BY_ID.get(activeId);
  const identityText =
    displayName +
    ' · ' +
    (profile.board || 'CBSE') +
    ' (' +
    loc(stObj.name, lang) +
    ') · ' +
    L('Top interest: ', 'प्रमुख रुचि: ', 'ప్రధాన ఆసక్తి: ', 'முக்கிய ஆர்வம்: ') +
    traitLabel(topTrait, lang) +
    ' (' +
    quiz.pct[topTrait] +
    '%) · ' +
    L('Target: ', 'लक्ष्य: ', 'లక్ష్యం: ', 'இலக்கு: ') +
    (chosenObj ? loc(chosenObj.shortName, lang) : '-');

  // 4. Internships & Hackathons
  let internText = '';
  if (activeId === 'polytechnic' || activeId === 'iti_vocational' || quiz.pct.handsOn >= 60) {
    internText = L(
      'Apply to Skill India / NAPS youth internships & ITI open-days in ' +
        loc(stObj.name, lang) +
        ', plus INSPIRE-MANAK / ATL hardware hackathons.',
      loc(stObj.name, lang) +
        ' में Skill India / NAPS इंटर्नशिप व अप्रेंटिसशिप और INSPIRE-MANAK / ATL हार्डवेयर हैकाथॉन देखें।',
      loc(stObj.name, lang) + ' లో Skill India / NAPS ఇంటర్న్‌షిప్‌లు మరియు INSPIRE-MANAK / ATL హ్యాకథాన్‌లు చూడండి.',
      loc(stObj.name, lang) +
        ' பகுதியில் Skill India / NAPS இன்டர்ன்ஷிப் மற்றும் INSPIRE-MANAK / ATL ஹேக்கத்தான்களைப் பாருங்கள்.'
    );
  } else if (profile.awayFromHome === 'no') {
    internText = L(
      'Stay-at-home friendly: Join online CBSE/ATL student hackathons (Devfolio/AIM) and apply to virtual high-school internships or IIT outreach research camps.',
      'घर बैठे अवसर: ऑनलाइन ATL / स्कूल हैकाथॉन में भाग लें और वर्चुअल हाई-स्कूल इंटर्नशिप या IIT ऑनलाइन आउटरीच से जुड़ें।',
      'ఇంట్లోనే ఉండి: ఆన్‌లైన్ ATL / స్టూడెంట్ హ్యాకథాన్‌లలో పాల్గొని, వర్చువల్ హై-స్కూల్ ఇంటర్న్‌షిప్‌లకు దరఖాస్తు చేయండి.',
      'வீட்டிலிருந்தே: ஆன்லைன் ATL / மாணவர் ஹேக்கத்தான்கள் மற்றும் மெய்நிகர் உயர்நிலைப் பள்ளி இன்டர்ன்ஷிப்களில் சேருங்கள்.'
    );
  } else {
    internText = L(
      'Join ATL Marathon / INSPIRE-MANAK hackathons to build a portfolio project, and shortlist Class 10–12 summer research internships (IIT/IISER outreach camps).',
      'पोर्टफोलियो प्रोजेक्ट के लिए ATL मैराथन / INSPIRE-MANAK हैकाथॉन और IIT/IISER समर इंटर्नशिप व कैंप खोजें।',
      'పోర్ట్‌ఫోలియో కోసం ATL మారథాన్ / INSPIRE-MANAK హ్యాకథాన్‌లు మరియు IIT/IISER సమ్మర్ ఇంటర్న్‌షిప్‌లను పరిశీలించండి.',
      'ATL மாரத்தான் / INSPIRE-MANAK ஹேக்கத்தான்கள் மற்றும் IIT/IISER கோடைகால இன்டர்ன்ஷிப் வாய்ப்புகளைத் தேடுங்கள்.'
    );
  }

  return {
    learn: learnText,
    build: projectByTrait[topTrait] || projectByTrait.technology,
    identity: identityText,
    intern: internText
  };
}

function findNextRoadmapStep(roadmap, rmDone) {
  if (!roadmap || !roadmap.terms) return '';
  for (let ti = 0; ti < roadmap.terms.length; ti++) {
    const term = roadmap.terms[ti];
    for (let si = 0; si < term.steps.length; si++) {
      if (!rmDone[term.id + '_' + si]) return term.steps[si];
    }
  }
  return roadmap.terms[0] && roadmap.terms[0].steps[0] ? roadmap.terms[0].steps[0] : '';
}

function buildWeeklyBridgeAction(weakest, topMatchName, L) {
  if (weakest && weakest.val < 70) {
    return L(
      'Concept bridge: Raise ' +
        weakest.name +
        ' (' +
        weakest.val +
        '/100) with 25 mins/day of NCERT Class 10 solved examples.',
      'नींव सुधार: ' + weakest.name + ' (' + weakest.val + '/100) को रोज़ 25 मिनट NCERT उदाहरणों से मजबूत करें।',
      'పునాది బలం: ' + weakest.name + ' (' + weakest.val + '/100) కోసం రోజూ 25 నిమిషాలు NCERT ఉదాహరణలు చేయండి.',
      'அடிப்படைச் சீரமைப்பு: ' +
        weakest.name +
        ' (' +
        weakest.val +
        '/100) பாடத்தில் தினமும் 25 நிமிடம் பயிற்சி செய்யுங்கள்.'
    );
  }
  return L(
    'Preview ' + topMatchName + ' foundations: read 1 introductory chapter on NCERT/DIKSHA for 20 mins.',
    topMatchName + ' की शुरुआत के लिए NCERT/DIKSHA से 20 मिनट 1 शुरुआती पाठ देखें।',
    topMatchName + ' పునాది కోసం NCERT/DIKSHA లో 20 నిమిషాలు మొదటి పాఠం చూడండి.',
    topMatchName + ' அடிப்படைக்கு NCERT/DIKSHA-இல் 20 நிமிடம் முதல் பாடம் பாருங்கள்.'
  );
}

function buildWeeklyAction4(altShift, altMatchName, topMatchName, oppItem, L) {
  if (altShift && altMatchName) {
    return L(
      'Compare syllabus load of ' +
        topMatchName +
        ' vs ' +
        altMatchName +
        ' and shortlist 1 entry from Opportunities.',
      topMatchName + ' और ' + altMatchName + ' के सिलेबस की तुलना करें और 1 अवसर चुनें।',
      topMatchName + ' మరియు ' + altMatchName + ' సిలబస్ పోల్చి 1 అవకాశం చూడండి.',
      topMatchName + ' மற்றும் ' + altMatchName + ' பாடத்திட்டத்தை ஒப்பிடுங்கள்.'
    );
  }
  return L(
    'Explore "' + oppItem + '" on the Opportunities tab and verify details on the official site.',
    '"अवसर" टैब में "' + oppItem + '" देखें और आधिकारिक वेबसाइट पर जांचें।',
    '"అవకాశాలు" ట్యాబ్‌లో "' + oppItem + '" వివరాలు అధికారిక సైట్‌లో చూడండి.',
    '"வாய்ப்புகள்" பிரிவில் "' + oppItem + '" விவரங்களை அதிகாரப்பூர்வ தளத்தில் பாருங்கள்.'
  );
}

function buildWeeklyItems(ctx, L) {
  return [
    {
      id: 'w_0',
      days: L('Action 1', 'कदम 1', 'చర్య 1', 'படி 1'),
      focus: L('Academic Bridge', 'विषय सुधार', 'పునాది బలం', 'அடிப்படைப் பயிற்சி'),
      action: ctx.bridgeAction
    },
    {
      id: 'w_1',
      days: L('Action 2', 'कदम 2', 'చర్య 2', 'படி 2'),
      focus: L('Next Roadmap Step', 'अगला रोडमैप कदम', 'తదుపరి రోడ్‌మ్యాప్', 'அடுத்த வழித்தடப் படி'),
      action:
        ctx.nextRoadmapStep ||
        L(
          'Complete Term 1 step 1 in Roadmap.',
          'रोडमैप का पहला कदम पूरा करें।',
          'రోడ్‌మ్యాప్ మొదటి అడుగు పూర్తి చేయండి.',
          'வழித்தட முதல் படியை முடியுங்கள்.'
        )
    },
    {
      id: 'w_2',
      days: L('Action 3', 'कदम 3', 'చర్య 3', 'படி 3'),
      focus:
        L('Build & Hackathon', 'प्रोजेक्ट व हैकाथॉन', 'ప్రాజెక్ట్ & హ్యాకథాన్', 'ப்ராஜெக்ட் & ஹேக்கத்தான்') +
        ' (' +
        traitLabel(ctx.topTrait, ctx.lang) +
        ' ' +
        ctx.topTraitPct +
        '%)',
      action: ctx.buildAction
    },
    {
      id: 'w_3',
      days: L('Action 4', 'कदम 4', 'చర్య 4', 'படி 4'),
      focus: L('Opportunities & Match Check', 'अवसर व मिलान जांच', 'అవకాశాలు & పోలిక', 'வாய்ப்புகள் & ஒப்பீடு'),
      action: buildWeeklyAction4(ctx.altShift, ctx.altMatchName, ctx.topMatchName, ctx.oppItem, L)
    },
    {
      id: 'w_4',
      days: L('Action 5', 'कदम 5', 'చర్య 5', 'படி 5'),
      focus: L(
        'Portal Verify & Family Sync',
        'पोर्टल जांच व परिवार चर्चा',
        'పోర్టల్ తనిఖీ & చర్చ',
        'தளம் சரிபார்ப்பு & குடும்பம்'
      ),
      action: L(
        'Verify "' +
          ctx.nextExam +
          '" on the official website and discuss 1 talking point from the Parents tab at home.',
        'आधिकारिक पोर्टल पर "' + ctx.nextExam + '" जांचें और माता-पिता टैब के 1 बिंदु पर बात करें।',
        'అధికారిక సైట్‌లో "' + ctx.nextExam + '" చూసి పేరెంట్స్ ట్యాబ్ అంశాన్ని ఇంట్లో చర్చించండి.',
        'அதிகாரப்பூர்வ தளத்தில் "' + ctx.nextExam + '" சரிபார்த்து பெற்றோர் பிரிவில் பேசவும்.'
      )
    }
  ];
}
function buildWeeklyTraitAction(topTrait, L) {
  const buildByTrait = {
    technology: L(
      'Build a small calculator/tool or prepare a 1-page hackathon app pitch.',
      'एक छोटा कोडिंग टूल बनाएं या हैकाथॉन ऐप आइडिया लिखें।',
      'ఒక చిన్న టూల్ లేదా హ్యాకథాన్ యాప్ ఐడియా తయారు చేయండి.',
      'ஒரு சிறிய செயலி அல்லது ஹேக்கத்தான் யோசனை தயார் செய்யுங்கள்.'
    ),
    science: L(
      'Document 1 simple science observation log & draft an INSPIRE-MANAK hackathon idea.',
      '1 छोटा प्रयोग लॉग लिखें और INSPIRE-MANAK हैकाथॉन के लिए 1 आइडिया नोट करें।',
      'ఒక సైన్స్ పరిశీలన లాగ్ రాసి, INSPIRE-MANAK హ్యాకథాన్ ఐడియా సిద్ధం చేయండి.',
      'ஒரு அறிவியல் பதிவு எழுதி INSPIRE-MANAK ஹேக்கத்தான் யோசனை தயார் செய்யுங்கள்.'
    ),
    business: L(
      'Track a 5-day shop/family expense sheet & list 1 student hackathon business problem.',
      '5-दिन की आय-खर्च शीट बनाएं और किसी स्थानीय समस्या का समाधान सोचें।',
      '5 రోజుల బడ్జెట్ షీట్ తయారు చేసి ఒక చిన్న సమస్యకు పరిష్కారం ఆలోచించండి.',
      '5-நாள் வரவு செலவுப் பட்டியல் தயாரித்து ஒரு தீர்வைத் திட்டமிடுங்கள்.'
    ),
    creative: L(
      'Design a 4-slide visual explainer or UI sketch for a student hackathon submission.',
      'किसी स्कूल हैकाथॉन या पोर्टफोलियो के लिए 4-स्लाइड विजुअल डिज़ाइन बनाएं।',
      'స్టూడెంట్ హ్యాకథాన్ కోసం 4-స్లైడ్ విజువల్ లేదా UI స్కెచ్ గీయండి.',
      'மாணவர் ஹேக்கத்தானுக்காக 4-பக்க வடிவமைப்பு அல்லது UI வரைபடம் உருவாக்குங்கள்.'
    ),
    handsOn: L(
      'Assemble a small safe hardware/LED circuit or document 1 repair with photos.',
      'अपने पोर्टफोलियो के लिए 1 प्रैक्टिकल रिपेयर या सर्किट की फोटो लॉग बनाएं।',
      'పోర్ట్‌ఫోలియో కోసం 1 ప్రాక్టికల్ సర్క్యూట్ లేదా రిపేర్ ఫోటో లాగ్ చేయండి.',
      'தொகுப்பிற்காக 1 செய்முறை வேலை அல்லது சர்க்யூட்டைப் படம்பிடியுங்கள்.'
    )
  };
  return buildByTrait[topTrait] || buildByTrait.technology;
}

function applyCustomWeeklyPlan(profile, rawItems) {
  if (!profile || !Array.isArray(profile.weeklyPlanItems) || profile.weeklyPlanItems.length !== 5) {
    return rawItems;
  }
  return profile.weeklyPlanItems.map(function (customText, idx) {
    return {
      id: 'w_' + idx,
      days: rawItems[idx].days,
      focus: rawItems[idx].focus,
      action: String(customText)
    };
  });
}

function resolveWeeklyMatchMeta(matchResult, roadmap, lang) {
  const quiz = matchResult.quiz || {};
  const sorted = quiz.sortedTraits || [];
  const topTrait = sorted[0] || 'technology';
  const pctMap = quiz.pct || {};
  const matches = matchResult.matches || [];
  const topMatch = matches[0];
  const altMatch = matches[1];
  const topMatchName = topMatch ? loc(topMatch.def.shortName, lang) : roadmap ? roadmap.streamName : 'PCM';
  return {
    topTrait: topTrait,
    topTraitPct: pctMap[topTrait] || 0,
    topMatchName: topMatchName,
    altMatchName: altMatch ? loc(altMatch.def.shortName, lang) : ''
  };
}

function resolveWeeklyContext(profile, matchResult, roadmap, deadlines, lang, variantOffset, L) {
  const meta = resolveWeeklyMatchMeta(matchResult, roadmap, lang);
  const weakest = findWeakestCoreMark(matchResult.marks || {}, lang);
  const firstOpp = EXAMPLE_OPPORTUNITIES[0];
  const firstDeadline = (deadlines || [])[0];
  const doneMap = (profile && profile.roadmapDone) || {};

  return {
    lang: lang,
    topTrait: meta.topTrait,
    topTraitPct: meta.topTraitPct,
    topMatchName: meta.topMatchName,
    altMatchName: meta.altMatchName,
    altShift: (variantOffset || 0) % 2 === 1,
    oppItem: firstOpp ? loc(firstOpp.title, lang) : 'Olympiad / Hackathon',
    nextExam: firstDeadline ? firstDeadline.title : 'Official Admission Portal',
    nextRoadmapStep: findNextRoadmapStep(roadmap, doneMap),
    bridgeAction: buildWeeklyBridgeAction(weakest, meta.topMatchName, L),
    buildAction: buildWeeklyTraitAction(meta.topTrait, L)
  };
}

/**
 * Builds a proactive, interactive 5-item weekly action plan from profile marks, top matches, and roadmap progress.
 * @param {object} profile
 * @param {object} matchResult
 * @param {object} roadmap
 * @param {Array<object>} deadlines
 * @param {string} lang
 * @param {number=} variantOffset
 * @returns {Array<object>}
 */
export function getWeeklyPlan(profile, matchResult, roadmap, deadlines, lang, variantOffset) {
  const L = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };
  const ctx = resolveWeeklyContext(profile, matchResult, roadmap, deadlines, lang, variantOffset, L);
  const rawItems = buildWeeklyItems(ctx, L);
  return applyCustomWeeklyPlan(profile, rawItems);
}
/**
 * Returns 5 clearly labelled Class 10 example opportunities (zero invented dates, verify on official site).
 * @param {object} profile
 * @param {string} streamId
 * @param {string} lang
 * @returns {Array<object>}
 */
export function getOpportunities(profile, streamId, lang) {
  const activeStream = streamId || 'pcm';
  const list = EXAMPLE_OPPORTUNITIES || [];
  return list
    .map(function (opp) {
      const fitsStream = opp.streams.indexOf(activeStream) !== -1;
      return {
        id: opp.id,
        category: opp.category,
        fitsStream: fitsStream,
        title: loc(opp.title, lang),
        eligibility: loc(opp.eligibility, lang),
        format: loc(opp.format, lang),
        description: loc(opp.description, lang),
        portal: opp.portal
      };
    })
    .sort(function (a, b) {
      return (b.fitsStream ? 1 : 0) - (a.fitsStream ? 1 : 0);
    });
}

/**
 * Builds the one-page Parent Summary talking points from the active stream and student snapshot.
 * @param {object} profile
 * @param {object} matchResult
 * @param {object} roadmap
 * @param {string} lang
 * @returns {object}
 */
export function getParentSummary(profile, matchResult, roadmap, lang) {
  const matches = matchResult.matches;
  const activeId = profile.chosenStream || (matches[0] ? matches[0].id : 'pcm');
  const activeMatch = matchResult.matchById ? matchResult.matchById.get(activeId) : matches[0];
  const m = matchResult.marks;
  const quiz = matchResult.quiz;
  const stObj = getStateObj(profile.state);

  const L = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };

  const points = [];
  if (activeMatch) {
    points.push(
      L(
        '1. Evidence from Class 10: ' + activeMatch.whyThis,
        '1. कक्षा 10 का आधार: ' + activeMatch.whyThis,
        '1. 10వ తరగతి ఆధారం: ' + activeMatch.whyThis,
        '1. 10-ஆம் வகுப்பு ஆதாரம்: ' + activeMatch.whyThis
      )
    );
    if (activeMatch.conflict) {
      points.push(
        L(
          '2. Honest challenge & plan: ' +
            activeMatch.conflict.flag +
            ' Action: ' +
            activeMatch.conflict.action,
          '2. ईमानदार चुनौती व समाधान: ' + activeMatch.conflict.flag + ' उपाय: ' + activeMatch.conflict.action,
          '2. నిజమైన సవాలు & పరిష్కారం: ' + activeMatch.conflict.flag + ' చర్య: ' + activeMatch.conflict.action,
          '2. நேர்மையான சவால் & தீர்வு: ' + activeMatch.conflict.flag + ' தீர்வு: ' + activeMatch.conflict.action
        )
      );
    } else {
      points.push(
        L(
          '2. Balanced strengths: ' +
            traitLabel(quiz.sortedTraits[0], lang) +
            ' (' +
            quiz.pct[quiz.sortedTraits[0]] +
            '%) and ' +
            traitLabel(quiz.sortedTraits[1], lang) +
            ' (' +
            quiz.pct[quiz.sortedTraits[1]] +
            '%) match the day-to-day workload of ' +
            loc(activeMatch.def.shortName, lang) +
            '.',
          '2. संतुलित क्षमता: ' +
            traitLabel(quiz.sortedTraits[0], lang) +
            ' (' +
            quiz.pct[quiz.sortedTraits[0]] +
            '%) और ' +
            traitLabel(quiz.sortedTraits[1], lang) +
            ' (' +
            quiz.pct[quiz.sortedTraits[1]] +
            '%) की रुचि इस स्ट्रीम की पढ़ाई से मेल खाती है।',
          '2. సమతుల్య బలాలు: ' +
            traitLabel(quiz.sortedTraits[0], lang) +
            ' (' +
            quiz.pct[quiz.sortedTraits[0]] +
            '%) మరియు ' +
            traitLabel(quiz.sortedTraits[1], lang) +
            ' (' +
            quiz.pct[quiz.sortedTraits[1]] +
            '%) ఆసక్తులు ఈ స్ట్రీమ్‌కు సరిపోతాయి.',
          '2. சமநிலையான பலம்: ' +
            traitLabel(quiz.sortedTraits[0], lang) +
            ' (' +
            quiz.pct[quiz.sortedTraits[0]] +
            '%) மற்றும் ' +
            traitLabel(quiz.sortedTraits[1], lang) +
            ' (' +
            quiz.pct[quiz.sortedTraits[1]] +
            '%) இந்தப் பிரிவுக்குப் பொருந்துகின்றன.'
        )
      );
    }
  }

  const awayTxt =
    profile.awayFromHome === 'no'
      ? L('staying in hometown', 'अपने ही शहर में पढ़ाई', 'సొంత ఊరిలోనే చదువు', 'சொந்த ஊரிலேயே படிப்பு')
      : profile.awayFromHome === 'nearby'
        ? L('nearby city travel only', 'केवल पास के शहर तक', 'దగ్గరి నగరానికి మాత్రమే', 'அருகிலுள்ள நகரம் மட்டும்')
        : L(
            'open to hostel/relocating',
            'हॉस्टल/दूसरे शहर जाने को तैयार',
            'హాస్టల్/వేరే నగరానికి సిద్ధం',
            'விடுதி/வேறு நகரம் செல்லத் தயார்'
          );

  const budgetTxt =
    profile.budget === 'low'
      ? L(
          'Low budget (focus on Govt colleges & ' + stObj.scholarship + ')',
          'कम बजट (सरकारी कॉलेज व ' + stObj.scholarship + ')',
          'తక్కువ బడ్జెట్ (ప్రభుత్వ కాలేజీ & ' + stObj.scholarship + ')',
          'குறைந்த பட்ஜெட் (அரசுக் கல்லூரி & ' + stObj.scholarship + ')'
        )
      : profile.budget === 'medium'
        ? L(
            'Moderate budget (avoid unnecessary coaching debt)',
            'मध्यम बजट (अनावश्यक कोचिंग खर्च से बचाव)',
            'మధ్యస్థ బడ్జెట్ (అనవసర కోచింగ్ ఖర్చులు లేకుండా)',
            'மிதமான பட்ஜெட் (அதிக பயிற்சிச் செலவின்றி)'
          )
        : L('Flexible budget', 'सुविधाजनक बजट', 'సౌకర్యవంతమైన బడ్జెట్', 'வசதியான பட்ஜெட்');

  points.push(
    L(
      '3. Family practicality: Designed around ' + budgetTxt + ' and ' + awayTxt + '.',
      '3. परिवार की सुविधा: ' + budgetTxt + ' और ' + awayTxt + ' को ध्यान में रखकर चुना गया।',
      '3. కుటుంబ సౌకర్యం: ' + budgetTxt + ' మరియు ' + awayTxt + ' ప్రకారం ప్రణాళిక.',
      '3. குடும்ப நடைமுறை: ' + budgetTxt + ' மற்றும் ' + awayTxt + ' ஆகியவற்றிற்கு ஏற்பத் திட்டமிடப்பட்டது.'
    )
  );

  points.push(
    L(
      '4. Safety net: Even if the primary entrance exam does not work out, there is a clear backup (' +
        roadmap.backup +
        ').',
      '4. सुरक्षित बैकअप: अगर मुख्य प्रवेश परीक्षा कठिन रहे, तब भी साफ बैकअप रास्ता मौजूद है (' + roadmap.backup + ').',
      '4. సురక్షిత బ్యాకప్: ప్రధాన ప్రవేశ పరీక్ష కాకపోయినా స్పష్టమైన బ్యాకప్ మార్గం ఉంది (' + roadmap.backup + ').',
      '4. பாதுகாப்பான மாற்று: முக்கிய நுழைவுத் தேர்வு கடினமானாலும் தெளிவான மாற்று வழி உள்ளது (' +
        roadmap.backup +
        ').'
    )
  );

  return {
    activeMatch: activeMatch,
    points: points,
    marksSummary: m
  };
}
