// @ts-check
import { loc } from './i18n/index.js';
import { SUBJECT_IDS, MAX_HISTORY_TURNS, getStateObj, traitLabel, getWeeklyPlan } from './engine.js';

const MAX_YT_LINKS = 3;
const MAX_CONTEXT_CHARS = 4000;
const NANO_CHECK_TIMEOUT_MS = 1200;
const NANO_CREATE_TIMEOUT_MS = 3000;
const NANO_PROMPT_TIMEOUT_MS = 4000;
const STREAM_KEYWORDS_RE =
  /\b(pcm|pcb|mpc|bipc|pcmb|commerce|arts|humanities|polytechnic|iti|diploma|jee|neet|clat|ca|cet)\b/gi;

function extractTopicPhrase(question) {
  const cleaned = (question || '')
    .replace(/[?!.,'"]+/g, ' ')
    .replace(
      /\b(what is|what are|how to|how do i|how can i|explain|tell me about|should i|can i|is it good to|learn|study|about|please|in hindi|in telugu|in tamil|career in|become a|become an|for class 10|after 10th|after class 10)\b/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length >= 2 ? cleaned : '';
}

function ytUrl(query, lang) {
  const langSuffix =
    lang === 'hi' ? ' in Hindi' : lang === 'te' ? ' in Telugu' : lang === 'ta' ? ' in Tamil' : '';
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(query + langSuffix);
}

/**
 * Returns 1-3 language-aware YouTube lesson search links tailored to the student's question or stream.
 * @param {string} question
 * @param {object} profile
 * @param {object} matchResult
 * @param {string} lang
 * @returns {Array<object>}
 */
export function getYouTubeRecommendations(question, profile, matchResult, lang) {
  const q = (question || '').trim().toLowerCase();
  const activeId = profile.chosenStream || (matchResult.matches[0] ? matchResult.matches[0].id : 'pcm');
  const st = getStateObj(profile.state);
  const L = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };

  const vids = [];
  const seenQueries = new Set();
  const add = function (titleEn, titleHi, titleTe, titleTa, query, channelHint) {
    if (seenQueries.has(query)) return;
    seenQueries.add(query);
    vids.push({
      title: L(titleEn, titleHi, titleTe, titleTa),
      query: query,
      channelHint: channelHint,
      url: ytUrl(query, lang)
    });
  };

  const YT_RULES = [
    {
      re: /python|coding|program|software|web|html|css|javascript|app dev|ai|machine learning|data science|cyber/i,
      items: [
        [
          'Python & Coding for Beginners (Class 10–11)',
          'शुरुआती Python और कोडिंग कोर्स',
          'బిగినర్స్ Python & కోడింగ్',
          'தொடக்க Python & கோடிங்',
          'Python full course for beginners',
          'CodeWithHarry / Apna College'
        ],
        [
          'How Software & AI Careers Actually Work in India',
          'सॉफ्टवेयर और AI करियर की सच्चाई',
          'సాఫ్ట్‌వేర్ & AI కెరీర్ వివరాలు',
          'மென்பொருள் & AI தொழில் வழிகாட்டி',
          'Software engineering vs AI roadmap for students India',
          'Ishaan Sharma / Harkirat'
        ]
      ]
    },
    {
      re: /physics|motion|force|newton|electricity|optics|kinematics|numerical/i,
      items: [
        [
          'Class 11 Physics Foundation (Units, Vectors & Motion)',
          'कक्षा 11 भौतिकी आधार (वेक्टर्स व गति)',
          '11వ తరగతి ఫిజిక్స్ బేసిక్స్',
          '11-ஆம் வகுப்பு இயற்பியல் அடிப்படை',
          'Class 11 Physics Kinematics basic concepts NCERT',
          'Physics Wallah / Khan Academy India'
        ]
      ]
    },
    {
      re: /math|algebra|trigonometry|calculus|quadratic|geometry|equation/i,
      items: [
        [
          'Bridge Maths: Class 10 to Class 11 (Algebra & Trigonometry)',
          'कक्षा 10 से 11 गणित ब्रिज (बीजगणित व त्रिकोणमिति)',
          '10 నుండి 11 గణితం బ్రిడ్జ్',
          '10 முதல் 11 கணிதப் பாலம்',
          'Basic Maths for Class 11 Trigonometry Logarithms NCERT',
          'Mohit Tyagi / Khan Academy India'
        ]
      ]
    },
    {
      re: /chem|mole|organic|reaction|periodic|acid|atom/i,
      items: [
        [
          'Chemistry Mole Concept & Bonding Made Simple',
          'रसायन विज्ञान: मोल कॉन्सेप्ट आसान भाषा में',
          'కెమిస్ట్రీ మోల్ కాన్సెప్ట్ సులభంగా',
          'வேதியியல் மோல் கருத்து எளிமையாக',
          'Mole concept Class 11 Chemistry NCERT one shot',
          'NCERT Official / Pankaj Sir'
        ]
      ]
    },
    {
      re: /bio|neet|doctor|mbbs|cell|genetics|anatomy|medical|nursing|pharm/i,
      items: [
        [
          'NCERT Biology Line-by-Line Strategy + Allied Medical Careers',
          'NCERT जीवविज्ञान रणनीति व मेडिकल विकल्प',
          'NCERT బయాలజీ & మెడికల్ కెరీర్లు',
          'NCERT உயிரியல் & மருத்துவ வாய்ப்புகள்',
          'Class 11 Biology Cell NCERT + medical courses without MBBS',
          'NCERT Official / Vedantu'
        ]
      ]
    },
    {
      re: /mpc|pcm|jee|engineering|btech/i,
      rawRe: /पीसीएम|एमपीसी/,
      items: [
        [
          'PCM / MPC Reality Check: JEE vs ' + st.engExam + ' vs B.Sc',
          'PCM की सच्चाई: JEE बनाम ' + st.engExam,
          'MPC వాస్తవాలు: JEE vs ' + st.engExam,
          'PCM உண்மை: JEE vs ' + st.engExam,
          'Class 11 PCM stream subjects career options India',
          'Vedantu / Unacademy Class 11'
        ]
      ]
    },
    {
      re: /commerce|ca|account|finance|stock|business|bba|eco/i,
      rawRe: /कॉमर्स|व्यापार/,
      items: [
        [
          'Class 11 Accountancy & Commerce Career Roadmap (CA / Finance / BBA)',
          'कक्षा 11 अकाउंटेंसी व कॉमर्स करियर',
          '11వ తరగతి అకౌంటెన్సీ & కామర్స్ కెరీర్',
          '11-ஆம் வகுப்பு கணக்குப்பதிவியல் & வணிகம்',
          'Class 11 Accountancy introduction + Commerce career options',
          'CA Parag Gupta / Rajat Arora'
        ]
      ]
    },
    {
      re: /law|clat|arts|humanities|upsc|ias|civil service|psychology|journalism/i,
      items: [
        [
          'CLAT, Humanities & Law / Psychology Career Guide',
          'CLAT, लॉ और मानविकी करियर मार्गदर्शक',
          'CLAT, లా & హ్యుమానిటీస్ కెరీర్',
          'CLAT, சட்டம் & கலைப் பிரிவு வழிகாட்டி',
          'CLAT preparation after 10th and Humanities career options',
          'Finology Legal / LegalEdge'
        ]
      ]
    },
    {
      re: /design|nata|nid|uceed|arch|ux|ui|art|sketch/i,
      items: [
        [
          'Design & Architecture Careers (NID / UCEED / NATA / UI-UX)',
          'डिज़ाइन और आर्किटेक्चर (NID / UCEED / NATA)',
          'డిజైన్ & ఆర్కిటెక్చర్ (NID / NATA)',
          'வடிவமைப்பு & கட்டிடக்கலை (NID / NATA)',
          'NID UCEED NATA preparation and UI UX design roadmap',
          'Kaphal Studio / Design Pilot'
        ]
      ]
    },
    {
      re: /polytechnic|diploma|iti|naps|vocational|electrician|solar|mech|trade/i,
      rawRe: /पॉलिटेक्निक|आईटीआई/,
      items: [
        [
          st.polyExam + ' & Polytechnic vs Class 11–12 Explained',
          'पॉलिटेक्निक बनाम 11वीं-12वीं और ' + st.polyExam,
          'పాలిటెక్నిక్ vs ఇంటర్ & ' + st.polyExam,
          'பாலிடெக்னிக் vs 11-12 & ' + st.polyExam,
          'Polytechnic vs 11th 12th lateral entry BTech explained',
          'Raceva Academy / State DTE'
        ],
        [
          'Govt ITI Trades & NAPS Paid Apprenticeship Guide',
          'सरकारी ITI ट्रेड और NAPS अप्रेंटिसशिप',
          'ప్రభుత్వ ITI & NAPS అప్రెంటిస్‌షిప్',
          'அரசு ITI & NAPS பயிற்சி வழிகாட்டி',
          'ITI course and NAPS apprenticeship India guide',
          'Bharat Skills / Skill India'
        ]
      ]
    },
    {
      re: /nda|defence|army|navy|air force/i,
      items: [
        [
          'UPSC NDA After Class 10/12: Maths, GAT & SSB Guide',
          'UPSC NDA तैयारी: गणित, GAT और SSB',
          'UPSC NDA తయారీ మార్గదర్శి',
          'UPSC NDA தேர்வு வழிகாட்டி',
          'How to prepare for NDA from Class 11',
          'Defence Wallah / Major Kalshi'
        ]
      ]
    },
    {
      re: /study|plan|week|focus|procrastinat|memor|time|exam|score|low marks/i,
      rawRe: /प्लान|सप्ताह|ప్రాక్టీస్|திட்டம்/,
      items: [
        [
          'Active Recall & Spaced Repetition for Class 11–12',
          'कक्षा 11-12 के लिए Active Recall पढ़ाई तकनीक',
          '11-12వ తరగతి చదువు టెక్నిక్స్',
          '11-12ஆம் வகுப்பு படிப்பு முறைகள்',
          'How to study effectively active recall spaced repetition students',
          'Ali Abdaal / Tharun Speaks'
        ]
      ]
    },
    {
      re: /parent|convince|family|scholarship|budget|cuet/i,
      items: [
        [
          'CUET UG & National/State Scholarships After Class 10–12',
          'CUET UG और सरकारी छात्रवृत्तियाँ कैसे पाएं',
          'CUET UG & ప్రభుత్వ స్కాలర్‌షిప్‌లు',
          'CUET UG & அரசு கல்வி உதவித்தொகைகள்',
          'CUET UG explained and NSP post matric scholarship guide',
          'CUET Adda247 / Official NSP'
        ]
      ]
    },
    {
      re: /hackathon|competition|inspire|manak|atl marathon|buildathon|olympiad/i,
      rawRe: /हैकाथॉन|హ్యాకథాన్|ஹேக்கத்தான்/,
      items: [
        [
          'ATL Marathon & INSPIRE-MANAK Hackathons Guide (Classes 6–12)',
          'ATL मैराथन व INSPIRE-MANAK हैकाथॉन गाइड',
          'ATL మారథాన్ & INSPIRE-MANAK హ్యాకథాన్‌లు',
          'ATL மாரத்தான் & INSPIRE-MANAK ஹேக்கத்தான் வழிகாட்டி',
          'ATL Marathon and INSPIRE MANAK science coding hackathon India students',
          'NITI Aayog AIM / Vigyan Setu'
        ]
      ]
    },
    {
      re: /intern|apprentice|shadow|summer camp|exposure|workshop/i,
      rawRe: /इंटर्नशिप|ఇంటర్న్‌షిప్|இன்டர்ன்ஷிப்/,
      items: [
        [
          'High-School Internships, IIT Outreach & NAPS Apprenticeships',
          'कक्षा 10-12 इंटर्नशिप, IIT कैंप और NAPS अप्रेंटिसशिप',
          'హై-స్కూల్ ఇంటర్న్‌షిప్‌లు & NAPS అప్రెంటిస్‌షిప్',
          'பள்ளி மாணவர் இன்டர்ன்ஷிப் & NAPS பயிற்சி',
          'High school internships summer research programs India and NAPS apprenticeship',
          'CareerOS Youth / Skill India'
        ]
      ]
    }
  ];

  const rawQ = question || '';
  YT_RULES.forEach(function (rule) {
    if (rule.re.test(q) || (rule.rawRe && rule.rawRe.test(rawQ))) {
      rule.items.forEach(function (args) {
        add(args[0], args[1], args[2], args[3], args[4], args[5]);
      });
    }
  });

  // Custom topic extraction fallback so ANY user question gets relevant YouTube videos
  if (vids.length === 0) {
    const topic = extractTopicPhrase(question);
    if (topic && topic.toLowerCase() !== 'overview') {
      add(
        'YouTube Lessons: "' + topic + '" (Beginner Guide)',
        'YouTube वीडियो: "' + topic + '" (शुरुआती गाइड)',
        'YouTube పాఠాలు: "' + topic + '"',
        'YouTube பாடங்கள்: "' + topic + '"',
        topic + ' explained for students beginners',
        'YouTube Search'
      );
      add(
        'Career & Learning Roadmap for "' + topic + '"',
        '"' + topic + '" करियर और सीखने का रास्ता',
        '"' + topic + '" కెరీర్ & రోడ్‌మ్యాప్',
        '"' + topic + '" தொழில் & கற்றல் வழி',
        topic + ' career roadmap India',
        'YouTube Search'
      );
    } else {
      // Default profile-matched lessons
      const streamQueryMap = {
        pcm: 'Class 11 Physics Chemistry Maths NCERT foundation',
        pcb: 'Class 11 NCERT Biology cell and medical careers India',
        commerce: 'Class 11 Accountancy basics and Commerce career options',
        humanities: 'Humanities stream career options CLAT CUET Design India',
        polytechnic: 'Polytechnic diploma engineering branches and lateral entry',
        iti_vocational: 'ITI best trades and NAPS apprenticeship India'
      };
      add(
        'Starter Lessons for Your Active Stream',
        'आपकी चुनी गई स्ट्रीम के शुरुआती वीडियो',
        'మీ స్ట్రీమ్ కోసం ప్రారంభ వీడియోలు',
        'உங்கள் பிரிவுக்கான தொடக்க வீடியோக்கள்',
        streamQueryMap[activeId] || streamQueryMap.pcm,
        'NCERT / DIKSHA / Khan Academy'
      );
    }
  }

  return vids.slice(0, MAX_YT_LINKS);
}

/**
 * Builds a multi-turn Gemini `contents` array from prior chatHistory + current user question.
 * Caps history to recent MAX_HISTORY_TURNS messages and avoids duplicating the trailing question.
 * @param {string} question
 * @param {Array<object>} chatHistory
 * @returns {Array<object>}
 */
export function buildGeminiContents(question, chatHistory) {
  const turns = [];
  if (Array.isArray(chatHistory) && chatHistory.length) {
    let endIdx = chatHistory.length;
    const last = chatHistory[endIdx - 1];
    if (last && last.role === 'user' && last.text === question) {
      endIdx--;
    }
    const startIdx = Math.max(0, endIdx - MAX_HISTORY_TURNS);
    for (let i = startIdx; i < endIdx; i++) {
      const msg = chatHistory[i];
      if (!msg || typeof msg.text !== 'string' || !msg.text.trim()) continue;
      turns.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: stripPiiFromText(msg.text) }]
      });
    }
  }
  turns.push({ role: 'user', parts: [{ text: stripPiiFromText(question) }] });
  return turns;
}

const INTENT_RULES = [
  [
    'isCodingTech',
    /python|coding|program|software|web|html|ai\b|machine learning|data science|cyber|app dev|computer/i
  ],
  [
    'isSubjectHelp',
    /physics|chemistry|trigonometry|algebra|calculus|mole|biology|study habit|focus|memor|procrastinat|weak in|low mark|failed|improve/i
  ],
  ['isNdaDesign', /\bnda\b|defence|army|navy|air force|design|\bnid\b|uceed|\bnata\b|architect|ux|ui/i],
  ['isMpc', /mpc|pcm|engineering|jee|maths|science.*stream|everyone says/i, /पीसीएम|एमपीसी|इंजीनियरिंग|सब कहते/],
  ['isMedical', /neet|bipc|pcb|doctor|mbbs|medical|bio|nursing|pharm/i, /नीट|डॉक्टर|मेडिकल|బయాలజీ|వైద్యం|மருத்துவம்/],
  [
    'isParent',
    /parent|father|mother|mom|dad|family|convince|force|pressure|home/i,
    /माता|पिता|पापा|मम्मी|घर|तల్లిదండ్ర|పెట్టొద్ద|பெற்றோர்/
  ],
  [
    'isPlan',
    /week|plan|schedule|daily|timetable|what should i do|roadmap/i,
    /प्लान|सप्ताह|हफ्ते|टाइमटेबल|ప్రాక్టీస్|వారపు|திட்டம்/
  ],
  [
    'isPolyIti',
    /polytechnic|diploma|iti|vocational|skill|trade/i,
    /पॉलिटेक्निक|डिप्लोमा|आईटीआई|పాలిటెక్నిక్|பாலிடெக்னிக்/
  ],
  [
    'isCommerceArts',
    /commerce|ca\b|bba|arts|humanities|clat|law|upsc|psychology|journalism/i,
    /कॉमर्स|आर्ट्स|लॉ|डिज़ाइन|కామర్స్|ఆర్ట్స్|வணிகவியல்|கலை/
  ],
  [
    'isDeadlineBudget',
    /deadline|date|scholarship|fees|budget|money|hostel|away|cuet/i,
    /तारीख|स्कॉलरशिप|छात्रवृत्ति|फीस|बजट|తేదీ|స్కాలర్|தேதி|உதவித்தொகை/
  ],
  [
    'isOpportunity',
    /hackathon|intern|internship|apprentice|competition|olympiad|inspire|manak|atl\b|summer camp|project expo/i,
    /हैकाथॉन|इंटर्नशिप|హ్యాకథాన్|ఇంటర్న్‌షిప్|ஹேக்கத்தான்|இன்டர்ன்ஷிப்/
  ]
];

function detectIntentFlags(text) {
  const raw = text || '';
  const q = raw.trim().toLowerCase();
  const matchedStreamTokens = q.match(STREAM_KEYWORDS_RE);
  const distinctStreamCount = matchedStreamTokens
    ? new Set(
        matchedStreamTokens.map(function (tok) {
          return tok.toLowerCase();
        })
      ).size
    : 0;
  /** @type {Record<string, boolean>} */
  const flags = {
    isCompare:
      /\bvs\.?\b|\bversus\b|\bcompare\b|\bdifference between\b|\bbetter than\b|\bor\b/i.test(q) &&
      distinctStreamCount >= 2
  };
  INTENT_RULES.forEach(function (rule) {
    const key = /** @type {string} */ (rule[0]);
    const qRe = /** @type {RegExp} */ (rule[1]);
    const rawRe = /** @type {RegExp|undefined} */ (rule[2]);
    flags[key] = qRe.test(q) || (rawRe ? rawRe.test(raw) : false);
  });
  return flags;
}

function findPriorMemoryContext(chatHistory, currentQuestion) {
  if (!Array.isArray(chatHistory) || !chatHistory.length) return null;
  for (let i = chatHistory.length - 1; i >= 0; i--) {
    const msg = chatHistory[i];
    if (!msg || msg.role !== 'user' || typeof msg.text !== 'string') continue;
    if (msg.text === currentQuestion && i === chatHistory.length - 1) continue;
    const flags = detectIntentFlags(msg.text);
    const activeKey = Object.keys(flags).find(function (k) {
      return flags[k];
    });
    if (activeKey) {
      return { previousQuestion: msg.text, topicKey: activeKey, flags: flags };
    }
    return { previousQuestion: msg.text, topicKey: 'custom', flags: flags };
  }
  return null;
}

function resolveFollowUpBanner(chatHistory, question, q, flags, L) {
  const hasExplicitIntent = Object.keys(flags).some(function (k) {
    return flags[k];
  });
  const isFollowUpCue =
    /^(why|how|what about|what next|and |more|explain|which one|which |start|when|cost|fee|dates|deadline|it|that|them)/i.test(
      q
    ) ||
    /\b(it|that|them|this option|second one|next step)\b/i.test(q) ||
    /क्यों|कैसे|कितना|आगे|ఎలా|ఎందుకు|ఏంటి|ஏன்|எப்படி/.test(question || '');
  const priorCtx = findPriorMemoryContext(chatHistory, question);
  if (!priorCtx || (hasExplicitIntent && !isFollowUpCue)) return '';
  if (!hasExplicitIntent) {
    Object.keys(priorCtx.flags).forEach(function (k) {
      if (priorCtx.flags[k]) flags[k] = true;
    });
  }
  const prevSnippet =
    priorCtx.previousQuestion.slice(0, 64) + (priorCtx.previousQuestion.length > 64 ? '…' : '');
  return L(
    '[Follow-up connected to your earlier question: "' + prevSnippet + '"]\n\n',
    '[आपके पिछले सवाल से जुड़ा उत्तर: "' + prevSnippet + '"]\n\n',
    '[మీ మునుపటి ప్రశ్నకు కొనసాగింపు: "' + prevSnippet + '"]\n\n',
    '[உங்கள் முந்தைய கேள்வியின் தொடர்ச்சி: "' + prevSnippet + '"]\n\n'
  );
}

function buildPlanOppCompareReply(flags, ctx) {
  const { profile, matchResult, roadmap, deadlines, lang, L, st, top1, top2, quiz, maths, sci, eng } = ctx;
  if (flags.isPlan) {
    const planBlocks = getWeeklyPlan(profile, matchResult, roadmap, deadlines, lang);
    return (
      ctx.followUpBanner +
      L(
        'Here is your proactive 7-day micro-plan built from your ' +
          roadmap.streamName +
          ' roadmap & deadlines:\n\n' +
          planBlocks
            .map(function (b) {
              return '• ' + b.days + ' (' + b.focus + '): ' + b.action;
            })
            .join('\n') +
          '\n\nYou can also tick these off directly on the Home dashboard!',

        'आपके ' +
          roadmap.streamName +
          ' रोडमैप और तारीखों के आधार पर 7 दिन का छोटा प्लान:\n\n' +
          planBlocks
            .map(function (b) {
              return '• ' + b.days + ' (' + b.focus + '): ' + b.action;
            })
            .join('\n'),

        'మీ ' +
          roadmap.streamName +
          ' రోడ్‌మ్యాప్ మరియు తేదీల ఆధారంగా 7 రోజుల చిన్న ప్రణాళిక:\n\n' +
          planBlocks
            .map(function (b) {
              return '• ' + b.days + ' (' + b.focus + '): ' + b.action;
            })
            .join('\n'),

        'உங்கள் ' +
          roadmap.streamName +
          ' வழித்தடத்தின் அடிப்படையில் 7-நாள் சிறிய திட்டம்:\n\n' +
          planBlocks
            .map(function (b) {
              return '• ' + b.days + ' (' + b.focus + '): ' + b.action;
            })
            .join('\n')
      )
    );
  }

  if (flags.isOpportunity) {
    const opps = deadlines.filter(function (d) {
      return d.type === 'hackathon' || d.type === 'internship';
    });
    const oppLines = opps.length
      ? opps
          .map(function (o) {
            return '• ' + o.title + ' — ' + o.window + ' (' + o.portal + ')';
          })
          .join('\n')
      : '• ATL Marathon (aim.gov.in) & NAPS / High-School Summer Internships';
    const stayNote =
      profile.awayFromHome === 'no'
        ? L(
            'Because you prefer staying in your hometown, focus on online hackathons (ATL/Devfolio Youth) and virtual/local shadowing internships first.',
            'क्योंकि आप अपने ही शहर में रहना चाहते हैं, ऑनलाइन हैकाथॉन और वर्चुअल या स्थानीय इंटर्नशिप से शुरुआत करें।',
            'మీరు సొంత ఊరిలోనే ఉండాలనుకుంటున్నారు కాబట్టి ఆన్‌లైన్ హ్యాకథాన్‌లు మరియు వర్చువల్ ఇంటర్న్‌షిప్‌లతో మొదలుపెట్టండి.',
            'சொந்த ஊரிலேயே இருக்க விரும்புவதால் ஆன்லைன் ஹேக்கத்தான்கள் மற்றும் மெய்நிகர் இன்டர்ன்ஷிப்களைத் தேர்ந்தெடுங்கள்.'
          )
        : L(
            'With your top interest in ' +
              traitLabel(quiz.sortedTraits[0], lang) +
              ' (' +
              quiz.pct[quiz.sortedTraits[0]] +
              '%), build 1 mini-project first so your application stands out.',
            'आपकी प्रमुख रुचि (' +
              traitLabel(quiz.sortedTraits[0], lang) +
              ') के अनुसार आवेदन से पहले 1 छोटा प्रोजेक्ट तैयार करें।',
            'మీ ప్రధాన ఆసక్తి (' +
              traitLabel(quiz.sortedTraits[0], lang) +
              ') ప్రకారం దరఖాస్తు చేసే ముందు 1 చిన్న ప్రాజెక్ట్ సిద్ధం చేయండి.',
            'உங்கள் முக்கிய ஆர்வத்திற்கு ஏற்ப (' +
              traitLabel(quiz.sortedTraits[0], lang) +
              ') 1 சிறிய ப்ராஜெக்ட்டுடன் விண்ணப்பிக்கவும்.'
          );

    return (
      ctx.followUpBanner +
      L(
        'Matched Class 10–12 Hackathons & Internships for your profile (' +
          loc(st.name, lang) +
          ', Stream: ' +
          roadmap.streamName +
          '):\n\n' +
          oppLines +
          '\n\n• Strategy: ' +
          stayNote +
          '\n• Filter the Deadlines tab by "Hackathons & Internships" to track prep windows and check official portals.',
        'आपकी प्रोफ़ाइल (' +
          loc(st.name, lang) +
          ', ' +
          roadmap.streamName +
          ') के लिए उपयुक्त हैकाथॉन और इंटर्नशिप:\n\n' +
          oppLines +
          '\n\n• सुझाव: ' +
          stayNote,
        'మీ ప్రొఫైల్ (' +
          loc(st.name, lang) +
          ', ' +
          roadmap.streamName +
          ') కోసం తగిన హ్యాకథాన్‌లు & ఇంటర్న్‌షిప్‌లు:\n\n' +
          oppLines +
          '\n\n• వ్యూహం: ' +
          stayNote,
        'உங்கள் சுயவிவரத்திற்கு ஏற்ற ஹேக்கத்தான்கள் & இன்டர்ன்ஷிப்கள் (' +
          loc(st.name, lang) +
          ', ' +
          roadmap.streamName +
          '):\n\n' +
          oppLines +
          '\n\n• ஆலோசனை: ' +
          stayNote
      )
    );
  }

  if (flags.isCompare) {
    return (
      ctx.followUpBanner +
      L(
        'Side-by-side comparison for your profile (Maths ' +
          maths +
          ', Science ' +
          sci +
          ', English ' +
          eng +
          ', Budget: ' +
          profile.budget +
          '):\n\n' +
          '• #1 Right now: ' +
          loc(top1.def.shortName, lang) +
          ' — ' +
          top1.whyThis +
          '\n' +
          '• #2 Alternative: ' +
          loc(top2.def.shortName, lang) +
          ' — ' +
          top2.whyThis +
          '\n' +
          '• Trade-off rule: Pick the stream whose daily workload you can sustain for 24 months, not just the prestige name. Keep Maths/Applied Maths if unsure between Tech & Business. See the YouTube comparisons linked below!',
        'आपकी प्रोफ़ाइल (गणित ' +
          maths +
          ', विज्ञान ' +
          sci +
          ', अंग्रेज़ी ' +
          eng +
          ') के लिए सीधी तुलना:\n\n' +
          '• अभी #1: ' +
          loc(top1.def.shortName, lang) +
          ' — ' +
          top1.whyThis +
          '\n' +
          '• #2 विकल्प: ' +
          loc(top2.def.shortName, lang) +
          ' — ' +
          top2.whyThis +
          '\n' +
          '• मुख्य नियम: वह स्ट्रीम चुनें जिसका रोज़ का बोझ आप 2 साल आराम से उठा सकें। नीचे दिए YouTube तुलना वीडियो भी देखें!',
        'మీ ప్రొఫైల్ (గణితం ' +
          maths +
          ', సైన్స్ ' +
          sci +
          ') ప్రకారం పోలిక:\n\n' +
          '• #1: ' +
          loc(top1.def.shortName, lang) +
          ' — ' +
          top1.whyThis +
          '\n' +
          '• #2: ' +
          loc(top2.def.shortName, lang) +
          ' — ' +
          top2.whyThis +
          '\n' +
          '• కింద ఉన్న YouTube వీడియోలు కూడా చూడండి.',
        'உங்கள் சுயவிவரத்தின் அடிப்படையில் ஒப்பீடு (கணிதம் ' +
          maths +
          ', அறிவியல் ' +
          sci +
          '):\n\n' +
          '• #1: ' +
          loc(top1.def.shortName, lang) +
          ' — ' +
          top1.whyThis +
          '\n' +
          '• #2: ' +
          loc(top2.def.shortName, lang) +
          ' — ' +
          top2.whyThis +
          '\n' +
          '• கீழே உள்ள YouTube ஒப்பீட்டு வீடியோக்களையும் பாருங்கள்.'
      )
    );
  }

  return '';
}

function buildSkillSubjectNdaReply(flags, ctx) {
  const { L, maths, sci, eng, comp, tPct } = ctx;
  if (flags.isCodingTech) {
    return (
      ctx.followUpBanner +
      L(
        'Great question about coding, AI & tech! With your Computer mark (' +
          comp +
          '), Maths (' +
          maths +
          '), and ' +
          tPct.technology +
          '% Technology interest:\n' +
          '• You do NOT need expensive coaching to start coding — start free with Python basics, logic puzzles, and small HTML/JS projects.\n' +
          '• Stream reality: PCM + Computer Science leads to B.Tech/BCA/B.Sc CS, while Polytechnic CS/IT is a lower-cost hands-on route after Class 10. Even Commerce + IP/Applied Maths works for Data & FinTech.\n' +
          '• Enter ATL Marathon / youth coding hackathons and check the beginner YouTube lessons linked below!',
        'कोडिंग, AI और टेक के बारे में अच्छा सवाल! आपके कंप्यूटर (' +
          comp +
          '), गणित (' +
          maths +
          ') और तकनीक रुचि (' +
          tPct.technology +
          '%) के साथ:\n' +
          '• शुरू करने के लिए महंगी कोचिंग ज़रूरी नहीं — Python और HTML/JS मुफ्त सीखें।\n' +
          '• PCM + CS से B.Tech/BCA मिलता है, और पॉलिटेक्निक CS कम बजट में सीधा प्रैक्टिकल रास्ता है। ATL हैकाथॉन व नीचे दिए YouTube वीडियो से शुरू करें!',
        'కోడింగ్ & AI గురించి మంచి ప్రశ్న! మీ కంప్యూటర్ (' +
          comp +
          '), గణితం (' +
          maths +
          '), టెక్ ఆసక్తి (' +
          tPct.technology +
          '%) తో:\n' +
          '• ఖరీదైన కోచింగ్ లేకుండానే Python & HTML/JS ఉచితంగా నేర్చుకోవచ్చు.\n' +
          '• PCM + CS ద్వారా B.Tech/BCA, లేదా తక్కువ ఖర్చుతో పాలిటెక్నిక్ CS చేయవచ్చు. కింద ఉన్న YouTube వీడియోలు చూడండి!',
        'கோடிங் & AI பற்றி நல்ல கேள்வி! உங்கள் கணினி (' +
          comp +
          '), கணிதம் (' +
          maths +
          '), தொழில்நுட்ப ஆர்வம் (' +
          tPct.technology +
          '%) அடிப்படையில்:\n' +
          '• இலவசமாகவே Python & HTML/JS கற்கத் தொடங்கலாம்.\n' +
          '• PCM + CS அல்லது பாலிடெக்னிக் CS இரண்டும் சிறந்த வழிகள். கீழே உள்ள YouTube பாடங்களைப் பாருங்கள்!'
      )
    );
  }

  if (flags.isSubjectHelp) {
    return (
      ctx.followUpBanner +
      L(
        'About subject difficulty & study habits (your marks: Maths ' +
          maths +
          ', Science ' +
          sci +
          ', English ' +
          eng +
          '):\n' +
          '1. Class 11 feels 2x deeper than Class 10 at first — that is normal for almost everyone in the first 3 months.\n' +
          '2. Do NOT just re-read textbooks passively. Use a 25-min timer: read 1 concept, close the book, solve 3 NCERT examples from memory, and write mistakes in an error notebook.\n' +
          '3. If a subject is below 60, spend 3–4 weeks bridging Class 9–10 basics using the free YouTube foundation videos linked below before judging yourself!',
        'विषय की कठिनाई और पढ़ाई के तरीके पर सलाह (गणित ' +
          maths +
          ', विज्ञान ' +
          sci +
          ', अंग्रेज़ी ' +
          eng +
          '):\n' +
          '1. कक्षा 11 शुरू के 3 महीने सभी को कठिन लगती है — घबराएं नहीं।\n' +
          '2. सिर्फ किताब पढ़ने के बजाय 25 मिनट में 1 कॉन्सेप्ट समझकर बिना देखे 3 NCERT उदाहरण हल करें।\n' +
          '3. जिस विषय में 60 से कम अंक हैं, नीचे दिए YouTube ब्रिज वीडियो से 3-4 हफ्ते बेसिक पक्के करें!',
        'సబ్జెక్టు కష్టం & చదివే విధానంపై సలహా (గణితం ' +
          maths +
          ', సైన్స్ ' +
          sci +
          '):\n' +
          '1. 11వ తరగతి మొదటి 3 నెలలు అందరికీ కొత్తగా, కష్టంగా అనిపిస్తుంది.\n' +
          '2. పుస్తకం అలాగే చదవకుండా 25 నిమిషాల్లో ఒక కాన్సెప్ట్ నేర్చుకుని 3 ఉదాహరణలు స్వయంగా చేయండి.\n' +
          '3. కింద ఉన్న YouTube బేసిక్స్ వీడియోలతో పునాది బలపరచుకోండి!',
        'பாடக் கடினம் & படிப்பு முறை பற்றி (கணிதம் ' +
          maths +
          ', அறிவியல் ' +
          sci +
          '):\n' +
          '1. 11-ஆம் வகுப்பு முதல் 3 மாதங்கள் அனைவருக்கும் சவாலாக இருக்கும்.\n' +
          '2. புத்தகத்தை மட்டும் படிக்காமல் 25 நிமிடத்தில் ஒரு கருத்தைக் கற்று 3 NCERT கணக்குகளை நீங்களே போட்டுப் பாருங்கள்.\n' +
          '3. கீழே உள்ள YouTube அடிப்படை வீடியோக்களைப் பாருங்கள்!'
      )
    );
  }

  if (flags.isNdaDesign) {
    return (
      ctx.followUpBanner +
      L(
        'For NDA / Architecture (NATA) / Design (NID/UCEED) based on your profile:\n' +
          '• UPSC NDA: Air Force & Navy require PCM in Class 12; Army wing is open to any stream. Focus on Maths speed + General Ability + fitness.\n' +
          '• NATA (Architecture): Requires PCM in Class 12 + spatial sketching aptitude.\n' +
          '• NID / UCEED / UI-UX Design: Open to ANY stream (Humanities, Commerce, or Science)! Your Creative signal is ' +
          tPct.creative +
          '% and Technology is ' +
          tPct.technology +
          '%. Watch the YouTube prep videos below.',
        'NDA / आर्किटेक्चर (NATA) / डिज़ाइन (NID/UCEED) के लिए:\n' +
          '• NDA वायु/नौसेना के लिए कक्षा 12 में PCM ज़रूरी है; आर्मी विंग किसी भी स्ट्रीम से खुला है।\n' +
          '• NATA आर्किटेक्चर के लिए PCM ज़रूरी है।\n' +
          '• NID / UCEED / UI-UX डिज़ाइन किसी भी स्ट्रीम से कर सकते हैं (आपकी रचनात्मकता ' +
          tPct.creative +
          '%)। नीचे YouTube वीडियो देखें!',
        'NDA / ఆర్కిటెక్చర్ (NATA) / డిజైన్ (NID/UCEED):\n' +
          '• NDA ఎయిర్/నేవీ & NATA కు 12వ తరగతిలో PCM అవసరం; ఆర్మీ & డిజైన్ (NID/UCEED) ఏ స్ట్రీమ్ నుండైనా రాయవచ్చు. కింద YouTube వీడియోలు చూడండి!',
        'NDA / கட்டிடக்கலை (NATA) / வடிவமைப்பு (NID/UCEED):\n' +
          '• NDA (விமான/கடற்படை) மற்றும் NATA-க்கு PCM அவசியம்; வடிவமைப்பு (NID/UCEED) எந்தப் பிரிவிலிருந்தும் எழுதலாம். கீழே YouTube வீடியோக்களைப் பாருங்கள்!'
      )
    );
  }

  return '';
}

function resolveMpcGapText(m, maths, sci, L) {
  if (m.science !== null && m.science < 60) {
    return L(
      'Science (' + sci + ') has a foundation gap',
      'विज्ञान (' + sci + ') में नींव कमजोर है',
      'సైన్స్ (' + sci + ') లో పునాది బలహీనంగా ఉంది',
      'அறிவியல் (' + sci + ') அடிப்படை பலவீனமாக உள்ளது'
    );
  }
  if (m.maths !== null && m.maths < 70) {
    return L(
      'Maths (' + maths + ') has a foundation gap',
      'गणित (' + maths + ') में नींव कमजोर है',
      'గణితం (' + maths + ') లో పునాది బలహీనంగా ఉంది',
      'கணிதம் (' + maths + ') அடிப்படை பலவீனமாக உள்ளது'
    );
  }
  return L(
    'your Maths/Science marks are not entered yet',
    'अभी गणित/विज्ञान के अंक दर्ज नहीं हैं',
    'గణితం/సైన్స్ మార్కులు ఇంకా నమోదు కాలేదు',
    'கணிதம்/அறிவியல் மதிப்பெண்கள் இன்னும் உள்ளிடப்படவில்லை'
  );
}

function buildMpcReply(flags, ctx) {
  if (!flags.isMpc) return '';
  const { profile, st, lang, L, m, maths, sci, comp, tPct, top1, pcmMatch, polyMatch } = ctx;
  const mOk = m.maths !== null && m.maths >= 70;
  const sOk = m.science !== null && m.science >= 65;
  const gapText = resolveMpcGapText(m, maths, sci, L);

  const verdict =
    mOk && sOk
      ? L(
          'Looking honestly at your numbers: Maths (' +
            maths +
            ') and Science (' +
            sci +
            ') can handle PCM/MPC, especially with ' +
            tPct.technology +
            '% Technology interest. Trade-off: expect heavy weekly Physics/Maths problem-solving; do not pick JEE coaching blindly if your budget (' +
            profile.budget +
            ') feels stretched — NCERT + ' +
            st.engExam +
            ' is solid.',
          'ईमानदारी से देखें तो आपके गणित (' +
            maths +
            ') और विज्ञान (' +
            sci +
            ') अंक PCM संभाल सकते हैं, और तकनीक रुचि ' +
            tPct.technology +
            '% है। लेकिन नुकसान/चुनौती: हर हफ्ते भारी सवाल हल करने होंगे; बजट (' +
            profile.budget +
            ') को देखते हुए महंगी JEE कोचिंग के बजाय NCERT + ' +
            st.engExam +
            ' भी मजबूत रास्ता है।',
          'నిజాయితీగా చూస్తే: మీ గణితం (' +
            maths +
            ') మరియు సైన్స్ (' +
            sci +
            ') మార్కులు MPC కి సరిపోతాయి (టెక్ ఆసక్తి ' +
            tPct.technology +
            '%). కానీ ప్రతి వారం భారీ లెక్కలు ఉంటాయి; మీ బడ్జెట్ (' +
            profile.budget +
            ') ప్రకారం ఖరీదైన JEE కోచింగ్ కంటే NCERT + ' +
            st.engExam +
            ' మంచిది.',
          'நேர்மையாகப் பார்த்தால்: கணிதம் (' +
            maths +
            '), அறிவியல் (' +
            sci +
            ') மதிப்பெண்கள் PCM-க்குப் போதுமானவை (தொழில்நுட்ப ஆர்வம் ' +
            tPct.technology +
            '%). ஆனால் வாரந்தோறும் அதிகக் கணக்குப் பயிற்சி தேவை; பட்ஜெட் (' +
            profile.budget +
            ') கருதி NCERT + ' +
            st.engExam +
            ' சிறந்தது.'
        )
      : L(
          'Honest answer: Do NOT take MPC/PCM just because "everyone says so." Your profile shows Maths ' +
            maths +
            ', Science ' +
            sci +
            ', and Computer ' +
            comp +
            ', with ' +
            tPct.technology +
            '% Technology & ' +
            tPct.handsOn +
            '% Hands-on interest. Because ' +
            gapText +
            ', jumping straight into Class 11–12 PCM can feel overwhelming in Physics & Chemistry.\n\nTwo smarter options: (1) If you truly want PCM, spend 4 weeks fixing Class 9–10 basics first; OR (2) Look at ' +
            loc(top1.def.shortName, lang) +
            (polyMatch ? ' / ' + loc(polyMatch.def.shortName, lang) + ' via ' + st.polyExam : '') +
            ', which builds real tech skills without heavy Class 11–12 theory load.',
          'ईमानदार जवाब: केवल "सब कहते हैं" इसलिए MPC/PCM न लें। आपके अंक (गणित ' +
            maths +
            ', विज्ञान ' +
            sci +
            ', कंप्यूटर ' +
            comp +
            ') और रुचि (तकनीक ' +
            tPct.technology +
            '%, प्रैक्टिकल ' +
            tPct.handsOn +
            '%) दिखाते हैं कि ' +
            gapText +
            '। सीधे PCM लेने से कक्षा 11 की फिजिक्स-केमिस्ट्री भारी लग सकती है।\n\nबेहतर रास्ते: (1) पहले 4 हफ्ते 9-10वीं की नींव पक्की करें, या (2) ' +
            loc(top1.def.shortName, lang) +
            ' / ' +
            st.polyExam +
            ' देखें जहाँ बिना भारी थ्योरी के असली तकनीकी कौशल मिलता है।',
          'నిజాయితీగా చెబుతున్నా: "అందరూ అంటున్నారు" అని MPC తీసుకోకండి. మీ మార్కులు (గణితం ' +
            maths +
            ', సైన్స్ ' +
            sci +
            ', కంప్యూటర్ ' +
            comp +
            ') మరియు ఆసక్తి (టెక్ ' +
            tPct.technology +
            '%, ప్రాక్టికల్ ' +
            tPct.handsOn +
            '%) చూస్తే ' +
            gapText +
            '. నేరుగా MPC కష్టమవ్వచ్చు.\n\nమంచి మార్గాలు: (1) ముందు 4 వారాలు బేసిక్స్ సరిచేయండి, లేదా (2) ' +
            loc(top1.def.shortName, lang) +
            ' / ' +
            st.polyExam +
            ' పరిశీలించండి.',
          'நேர்மையான பதில்: "எல்லாரும் சொல்கிறார்கள்" என்பதற்காக MPC எடுக்காதீர்கள். உங்கள் மதிப்பெண்கள் (கணிதம் ' +
            maths +
            ', அறிவியல் ' +
            sci +
            ') அடிப்படையில் ' +
            gapText +
            '. முதலில் 4 வாரம் அடிப்படைகளைச் சரிசெய்யுங்கள் அல்லது ' +
            loc(top1.def.shortName, lang) +
            ' / ' +
            st.polyExam +
            ' பாருங்கள்.'
        );
  const conflictNote =
    pcmMatch && pcmMatch.conflict
      ? '\n\n' + L('Conflict flagged: ', 'सावधानी: ', 'గమనిక: ', 'கவனம்: ') + pcmMatch.conflict.flag
      : '';
  return ctx.followUpBanner + verdict + conflictNote;
}
function buildMedicalParentReply(flags, ctx) {
  const { profile, roadmap, st, lang, L, m, sci, tPct, top1 } = ctx;
  if (flags.isMedical) {
    return (
      ctx.followUpBanner +
      L(
        'Honest take on PCB / NEET: Your Class 10 Science is ' +
          sci +
          ' and Science interest is ' +
          tPct.science +
          '%. ' +
          (m.science !== null && m.science >= 70 && tPct.science >= 55
            ? 'You have a reasonable base for PCB, BUT remember government MBBS seats are fiercely competitive and private medical fees do not fit a ' +
              profile.budget +
              ' budget.'
            : 'Right now, both your Science marks (' +
              sci +
              ') or Science interest (' +
              tPct.science +
              '%) suggest PCB/NEET could feel like a heavy memorisation + Physics slog.') +
          ' Always pair PCB with B.Pharm, B.Sc Agriculture (' +
          st.engExam +
          '), or Allied Health as real primary routes — not "lesser" backups.',
        'PCB / NEET पर ईमानदार बात: आपके विज्ञान अंक ' +
          sci +
          ' और विज्ञान रुचि ' +
          tPct.science +
          '% है। सरकारी MBBS सीटें बहुत सीमित हैं और प्राइवेट फीस ' +
          profile.budget +
          ' बजट में कठिन है। इसलिए अगर PCB चुनें, तो B.Pharm, कृषि विज्ञान और पैरामेडिकल को पहले दिन से बराबर विकल्प मानें।',
        'PCB / NEET పై నిజాయితీ సలహా: మీ సైన్స్ మార్కులు ' +
          sci +
          ' మరియు సైన్స్ ఆసక్తి ' +
          tPct.science +
          '%. ప్రభుత్వ MBBS సీట్లు చాలా తక్కువ; ప్రైవేట్ ఫీజులు ' +
          profile.budget +
          ' బడ్జెట్‌కు భారమవుతాయి. కాబట్టి B.Pharm, అగ్రికల్చర్, పారామెడికల్ దారులను కూడా సమానంగా ఉంచుకోండి.',
        'PCB / NEET குறித்த நேர்மையான கருத்து: உங்கள் அறிவியல் மதிப்பெண் ' +
          sci +
          ', ஆர்வம் ' +
          tPct.science +
          '%. அரசு MBBS இடங்கள் மிகக் குறைவு; தனியார் கட்டணம் அதிகம். எனவே B.Pharm, வேளாண்மை, துணை மருத்துவப் படிப்புகளையும் முக்கியமாகக் கருதுங்கள்.'
      )
    );
  }

  if (flags.isParent) {
    return (
      ctx.followUpBanner +
      L(
        'Parents usually push for Science/MPC out of safety — they want you financially secure, not stressed. Do NOT argue only with feelings; show them your numbers:\n' +
          '1. Point to your Top Match (' +
          loc(top1.def.shortName, lang) +
          '): ' +
          top1.whyThis +
          '\n' +
          '2. Show them your 2-Year Roadmap & Backup Route (' +
          roadmap.backup +
          ') so they see there is a clear job/degree path.\n' +
          '3. Open the "Parents" tab to print or read the 1-page Parent Summary together calmly, and invite a school teacher/counsellor to join the conversation.',
        'माता-पिता अक्सर सुरक्षा के लिए साइंस/MPC कहते हैं। बहस करने के बजाय उन्हें अपने अंक और तथ्यों की रिपोर्ट दिखाएं:\n' +
          '1. अपनी प्रमुख स्ट्रीम (' +
          loc(top1.def.shortName, lang) +
          ') का कारण बताएं: ' +
          top1.whyThis +
          '\n' +
          '2. उन्हें 2-साल का रोडमैप और बैकअप रास्ता (' +
          roadmap.backup +
          ') दिखाएं ताकि उन्हें भविष्य सुरक्षित दिखे।\n' +
          '3. "पैरेंट्स" टैब में 1-पेज रिपोर्ट साथ बैठकर दिखाएं और स्कूल काउंसलर से भी बात कराएं।',
        'తల్లిదండ్రులు భద్రత కోసమే MPC/సైన్స్ అంటారు. వాదించకుండా మీ మార్కులు మరియు రోడ్‌మ్యాప్ చూపించండి:\n' +
          '1. మీ టాప్ మ్యాచ్ (' +
          loc(top1.def.shortName, lang) +
          ') కారణం: ' +
          top1.whyThis +
          '\n' +
          '2. సురక్షిత బ్యాకప్ దారి (' +
          roadmap.backup +
          ') చూపించండి.\n' +
          '3. "తల్లిదండ్రులు" ట్యాబ్‌లోని 1-పేజీ రిపోర్ట్ వారితో ప్రశాంతంగా పంచుకోండి.',
        'பெற்றோர் பாதுகாப்பிற்காகவே அறிவியல்/MPC சொல்கிறார்கள். விவாதிக்காமல் உங்கள் மதிப்பெண் ஆதாரத்தைக் காட்டுங்கள்:\n' +
          '1. உங்கள் முதல் பொருத்தம் (' +
          loc(top1.def.shortName, lang) +
          '): ' +
          top1.whyThis +
          '\n' +
          '2. பாதுகாப்பான மாற்று வழி (' +
          roadmap.backup +
          ') இருப்பதைக் காட்டுங்கள்.\n' +
          '3. "பெற்றோர்" பிரிவில் உள்ள ஒரு பக்க அறிக்கையை அவர்களுடன் பகிருங்கள்.'
      )
    );
  }

  return '';
}

function buildPolyCommerceDeadlineReply(flags, ctx) {
  const { profile, st, lang, L, maths, eng, tPct, deadlines } = ctx;
  if (flags.isPolyIti) {
    return (
      ctx.followUpBanner +
      L(
        'Polytechnic & ITI are smart, practical choices — NOT "second-class" options, especially with your ' +
          tPct.handsOn +
          '% Hands-on & ' +
          tPct.technology +
          '% Technology scores and ' +
          profile.budget +
          ' budget.\n' +
          '• Polytechnic (' +
          st.polyExam +
          ', 3 yrs): Great if you want Govt-subsidised engineering labs right after Class 10 and still keep B.Tech 2nd-year lateral entry open.\n' +
          '• ITI + NAPS (1–2 yrs): Best if you want fast local earning and hands-on trade mastery, though jumping to a university degree later needs a bridge (like NIOS 12th).\n' +
          'Trade-off: Starting salary right after diploma/ITI can be modest, so picking a growing trade (CS, Electronics, EV, Solar) matters.',
        'पॉलिटेक्निक और ITI कमतर रास्ते नहीं हैं — आपकी ' +
          tPct.handsOn +
          '% प्रैक्टिकल व ' +
          tPct.technology +
          '% तकनीक रुचि और ' +
          profile.budget +
          ' बजट में ये बहुत व्यावहारिक हैं।\n' +
          '• पॉलिटेक्निक (' +
          st.polyExam +
          ', 3 वर्ष): कम फीस में प्रैक्टिकल इंजीनियरिंग और बाद में B.Tech दूसरे वर्ष में प्रवेश।\n' +
          '• ITI + NAPS (1-2 वर्ष): जल्दी स्थानीय कमाई के लिए बेहतर। नुकसान: शुरुआती वेतन मध्यम हो सकता है, इसलिए EV, सोलर, इलेक्ट्रिकल या CS जैसे ट्रेड चुनें।',
        'పాలిటెక్నిక్ & ITI తక్కువ స్థాయివి కావు — మీ ' +
          tPct.handsOn +
          '% ప్రాక్టికల్ మరియు ' +
          tPct.technology +
          '% టెక్ ఆసక్తికి ఇవి చాలా ఉపయోగకరం.\n' +
          '• పాలిటెక్నిక్ (' +
          st.polyExam +
          ', 3 ఏళ్లు): తక్కువ ఫీజుతో ఇంజనీరింగ్ ల్యాబ్స్ మరియు తర్వాత B.Tech 2వ ఏడాదిలోకి వెళ్లే అవకాశం.\n' +
          '• ITI + NAPS (1-2 ఏళ్లు): త్వరగా స్థానిక ఉద్యోగం కోసం మంచిది.',
        'பாலிடெக்னிக் & ITI தாழ்வானவை அல்ல — உங்கள் ' +
          tPct.handsOn +
          '% செய்முறை மற்றும் ' +
          tPct.technology +
          '% தொழில்நுட்ப ஆர்வத்திற்குச் சிறந்தவை.\n' +
          '• பாலிடெக்னிக் (' +
          st.polyExam +
          ', 3 ஆண்டுகள்): குறைந்த கட்டணத்தில் செய்முறைப் பொறியியல் + பின்னர் B.Tech 2-ஆம் ஆண்டு வாய்ப்பு.\n' +
          '• ITI + NAPS (1-2 ஆண்டுகள்): விரைவான உள்ளூர் வேலைவாய்ப்பிற்குச் சிறந்தது.'
      )
    );
  }

  if (flags.isCommerceArts) {
    return (
      ctx.followUpBanner +
      L(
        'Commerce & Humanities are strong strategic paths when matched to real strengths — your Business score is ' +
          tPct.business +
          '% and Creative score is ' +
          tPct.creative +
          '%, with English ' +
          eng +
          ' & Maths ' +
          maths +
          '.\n' +
          '• Honest trade-off for Commerce: Keep Core or Applied Maths in Class 11–12 if you can, or top Economics/Analytics courses close.\n' +
          '• Honest trade-off for Humanities: Social stigma exists at home, so anchor it immediately to a clear target like CLAT (Law), NID/UCEED (Design), or CUET Economics/Psychology.',
        'कॉमर्स और आर्ट्स मजबूत करियर रास्ते हैं — आपकी व्यापार रुचि ' +
          tPct.business +
          '% और रचनात्मकता ' +
          tPct.creative +
          '% है (अंग्रेज़ी ' +
          eng +
          ', गणित ' +
          maths +
          ')।\n' +
          '• कॉमर्स में सावधानी: संभव हो तो Applied Maths रखें।\n' +
          '• आर्ट्स में सावधानी: घर की शंका दूर करने के लिए पहले दिन से CLAT, डिज़ाइन या CUET जैसे ठोस लक्ष्य तय करें।',
        'కామర్స్ & ఆర్ట్స్ బలమైన దారులు — మీ బిజినెస్ ఆసక్తి ' +
          tPct.business +
          '%, సృజనాత్మకత ' +
          tPct.creative +
          '% (ఇంగ్లీష్ ' +
          eng +
          ', గణితం ' +
          maths +
          ').\n' +
          '• కామర్స్ జాగ్రత్త: వీలైతే Applied Maths తీసుకోండి.\n' +
          '• ఆర్ట్స్ జాగ్రత్త: CLAT, డిజైన్ లేదా CUET వంటి స్పష్టమైన లక్ష్యంతో చదవండి.',
        'வணிகவியல் & கலைப் பிரிவுகள் வலுவான வழிகள் — உங்கள் வணிக ஆர்வம் ' +
          tPct.business +
          '%, படைப்பாற்றல் ' +
          tPct.creative +
          '%.\n' +
          '• வணிகவியலில் முடிந்தால் Applied Maths சேர்க்கவும்.\n' +
          '• கலைப் பிரிவில் CLAT, வடிவமைப்பு அல்லது CUET போன்ற தெளிவான இலக்குடன் படியுங்கள்.'
      )
    );
  }

  if (flags.isDeadlineBudget) {
    const schol = deadlines.filter(function (d) {
      return d.type === 'scholarship';
    });
    const scholNames = schol.length
      ? schol
          .map(function (s) {
            return s.title;
          })
          .join('; ')
      : st.scholarship;
    return (
      ctx.followUpBanner +
      L(
        'For ' +
          loc(st.name, lang) +
          ' (' +
          profile.board +
          ') with ' +
          profile.budget +
          ' budget & away-from-home = ' +
          profile.awayFromHome +
          ':\n' +
          '• Priority funding to check: ' +
          scholNames +
          '. Keep Aadhaar, income & domicile documents ready by May–Jul.\n' +
          '• Reminder: Always confirm exact deadlines on the official portal — dates listed here are typical preparation guides, never guarantees.',
        loc(st.name, lang) +
          ' (' +
          profile.board +
          ') और ' +
          profile.budget +
          ' बजट के लिए:\n' +
          '• प्रमुख छात्रवृत्तियां: ' +
          scholNames +
          '। मई-जुलाई तक आय और निवास प्रमाणपत्र तैयार रखें।\n' +
          '• ध्यान दें: तारीखें केवल तैयारी के अनुमान हैं; हमेशा आधिकारिक वेबसाइट पर पुष्टि करें।',
        loc(st.name, lang) +
          ' (' +
          profile.board +
          ') మరియు ' +
          profile.budget +
          ' బడ్జెట్ కోసం:\n' +
          '• ముఖ్య స్కాలర్‌షిప్‌లు: ' +
          scholNames +
          '. మే-జులైలోపు ఆదాయ, నివాస పత్రాలు సిద్ధం చేయండి.\n' +
          '• గమనిక: ఖచ్చితమైన తేదీలను అధికారిక వెబ్‌సైట్‌లో తప్పక చూసుకోండి.',
        loc(st.name, lang) +
          ' (' +
          profile.board +
          ') மற்றும் ' +
          profile.budget +
          ' பட்ஜெட்டுக்கு:\n' +
          '• முக்கிய உதவித்தொகைகள்: ' +
          scholNames +
          '. மே-ஜூலைக்குள் சான்றிதழ்களைத் தயாராக வையுங்கள்.\n' +
          '• குறிப்பு: அதிகாரப்பூர்வ இணையதளத்தில் தேதிகளை உறுதிப்படுத்தவும்.'
      )
    );
  }

  return '';
}

function buildDefaultCompanionReply(ctx) {
  const {
    question,
    q,
    profile,
    matchResult,
    roadmap,
    deadlines,
    lang,
    L,
    maths,
    sci,
    eng,
    quiz,
    top1,
    top2
  } = ctx;
  // Dynamic custom-topic response + profile connection
  const customTopic = extractTopicPhrase(question);
  if (customTopic && q !== 'overview') {
    return (
      ctx.followUpBanner +
      L(
        'About "' +
          customTopic +
          '" — connected to your Class 10 profile (Maths ' +
          maths +
          ', Science ' +
          sci +
          ', English ' +
          eng +
          ', Top signal: ' +
          traitLabel(quiz.sortedTraits[0], lang) +
          ' ' +
          quiz.pct[quiz.sortedTraits[0]] +
          '%):\n\n' +
          '• How to approach it right now: Start with a 20-minute beginner overview before buying any paid course. Your current #1 stream fit is ' +
          loc(top1.def.shortName, lang) +
          ' (' +
          top1.whyThis +
          ').\n' +
          '• Honest check: Check whether "' +
          customTopic +
          '" needs Maths/Physics comfort or strong English/communication, and try a related student hackathon or mini-internship project this week.\n' +
          '• I have added direct YouTube video links below for "' +
          customTopic +
          '" in your language so you can watch and decide!',

        '"' +
          customTopic +
          '" के बारे में — आपकी कक्षा 10 प्रोफ़ाइल (गणित ' +
          maths +
          ', विज्ञान ' +
          sci +
          ', प्रमुख रुचि: ' +
          traitLabel(quiz.sortedTraits[0], lang) +
          ' ' +
          quiz.pct[quiz.sortedTraits[0]] +
          '%) के अनुसार:\n\n' +
          '• अभी क्या करें: कोई भी महंगी कोचिंग लेने से पहले 20 मिनट का शुरुआती वीडियो देखें। अभी आपका #1 मिलान ' +
          loc(top1.def.shortName, lang) +
          ' है।\n' +
          '• ईमानदार जांच: देखें कि इस विषय में गणित/विज्ञान या संवाद कौशल की कितनी ज़रूरत है। मैंने नीचे "' +
          customTopic +
          '" के लिए सीधे YouTube वीडियो लिंक जोड़ दिए हैं!',

        '"' +
          customTopic +
          '" గురించి — మీ 10వ తరగతి ప్రొఫైల్ (గణితం ' +
          maths +
          ', సైన్స్ ' +
          sci +
          ', ప్రధాన ఆసక్తి: ' +
          traitLabel(quiz.sortedTraits[0], lang) +
          ' ' +
          quiz.pct[quiz.sortedTraits[0]] +
          '%) ప్రకారం:\n\n' +
          '• ముందుగా ఎలా మొదలుపెట్టాలి: ఖరీదైన కోర్సు తీసుకునే ముందు 20 నిమిషాల బిగినర్ వీడియో చూడండి. మీ #1 స్ట్రీమ్ ' +
          loc(top1.def.shortName, lang) +
          '.\n' +
          '• కింద "' +
          customTopic +
          '" కోసం నేరుగా YouTube వీడియో లింకులు ఇచ్చాను!',

        '"' +
          customTopic +
          '" பற்றி — உங்கள் 10-ஆம் வகுப்பு சுயவிவரத்தின் அடிப்படையில் (கணிதம் ' +
          maths +
          ', அறிவியல் ' +
          sci +
          ', முக்கிய ஆர்வம்: ' +
          traitLabel(quiz.sortedTraits[0], lang) +
          ' ' +
          quiz.pct[quiz.sortedTraits[0]] +
          '%):\n\n' +
          '• முதலில் கட்டணப் பயிற்சி எடுப்பதற்கு முன் 20 நிமிடத் தொடக்க வீடியோவைப் பாருங்கள். உங்கள் #1 பிரிவு ' +
          loc(top1.def.shortName, lang) +
          '.\n' +
          '• கீழே "' +
          customTopic +
          '" தலைப்பிற்கான நேரடி YouTube வீடியோ இணைப்புகளைச் சேர்த்துள்ளேன்!'
      )
    );
  }

  // Proactive overview / initial greeting (includes This Week's #1 Priority + Hackathon/Internship pointer)
  const weeklyFirst = getWeeklyPlan(profile, matchResult, roadmap, deadlines, lang)[0];
  return L(
    'Based on your current profile (Maths ' +
      maths +
      ', Science ' +
      sci +
      ', English ' +
      eng +
      ', Top interest: ' +
      traitLabel(quiz.sortedTraits[0], lang) +
      ' ' +
      quiz.pct[quiz.sortedTraits[0]] +
      '%):\n\n' +
      '• Your #1 match right now is ' +
      loc(top1.def.shortName, lang) +
      ' (' +
      loc(top1.fitLabel, lang) +
      '), followed by ' +
      loc(top2.def.shortName, lang) +
      '.\n' +
      '• Why: ' +
      top1.whyThis +
      '\n' +
      (top1.conflict ? '• Honest watch-out: ' + top1.conflict.flag + ' ' + top1.conflict.action + '\n' : '') +
      '• Proactive focus (' +
      weeklyFirst.days +
      '): ' +
      weeklyFirst.action +
      '\n' +
      '• I remember follow-up questions in this chat — ask about streams, hackathons, internships, your 7-day plan, or any subject!',

    'आपकी वर्तमान प्रोफ़ाइल (गणित ' +
      maths +
      ', विज्ञान ' +
      sci +
      ', अंग्रेज़ी ' +
      eng +
      ', प्रमुख रुचि: ' +
      traitLabel(quiz.sortedTraits[0], lang) +
      ' ' +
      quiz.pct[quiz.sortedTraits[0]] +
      '%) के अनुसार:\n\n' +
      '• आपका पहला मिलान ' +
      loc(top1.def.shortName, lang) +
      ' है और दूसरा ' +
      loc(top2.def.shortName, lang) +
      '।\n' +
      '• कारण: ' +
      top1.whyThis +
      '\n' +
      (top1.conflict ? '• ईमानदार सावधानी: ' + top1.conflict.flag + ' ' + top1.conflict.action + '\n' : '') +
      '• इस सप्ताह की प्राथमिकता (' +
      weeklyFirst.days +
      '): ' +
      weeklyFirst.action +
      '\n' +
      '• मैं इस चैट के पिछले सवाल याद रखता हूँ — स्ट्रीम, हैकाथॉन, इंटर्नशिप या 7-दिन का प्लान पूछें!',

    'మీ ప్రస్తుత ప్రొఫైల్ (గణితం ' +
      maths +
      ', సైన్స్ ' +
      sci +
      ', ఇంగ్లీష్ ' +
      eng +
      ', ప్రధాన ఆసక్తి: ' +
      traitLabel(quiz.sortedTraits[0], lang) +
      ' ' +
      quiz.pct[quiz.sortedTraits[0]] +
      '%) ప్రకారం:\n\n' +
      '• మీ #1 మ్యాచ్ ' +
      loc(top1.def.shortName, lang) +
      ', తర్వాతిది ' +
      loc(top2.def.shortName, lang) +
      '.\n' +
      '• కారణం: ' +
      top1.whyThis +
      '\n' +
      (top1.conflict ? '• గమనించాల్సిన విషయం: ' + top1.conflict.flag + ' ' + top1.conflict.action + '\n' : '') +
      '• ఈ వారం ప్రాధాన్యత (' +
      weeklyFirst.days +
      '): ' +
      weeklyFirst.action +
      '\n' +
      '• ఈ చాట్‌లోని గత ప్రశ్నలు నాకు గుర్తుంటాయి — హ్యాకథాన్‌లు, ఇంటర్న్‌షిప్‌లు లేదా స్ట్రీమ్స్ గురించి అడగండి!',

    'உங்கள் சுயவிவரத்தின் அடிப்படையில் (கணிதம் ' +
      maths +
      ', அறிவியல் ' +
      sci +
      ', ஆங்கிலம் ' +
      eng +
      ', முக்கிய ஆர்வம்: ' +
      traitLabel(quiz.sortedTraits[0], lang) +
      ' ' +
      quiz.pct[quiz.sortedTraits[0]] +
      '%):\n\n' +
      '• உங்கள் #1 பொருத்தம் ' +
      loc(top1.def.shortName, lang) +
      ', அடுத்து ' +
      loc(top2.def.shortName, lang) +
      '.\n' +
      '• காரணம்: ' +
      top1.whyThis +
      '\n' +
      (top1.conflict
        ? '• நேர்மையான எச்சரிக்கை: ' + top1.conflict.flag + ' ' + top1.conflict.action + '\n'
        : '') +
      '• இந்த வார முக்கியச் செயல் (' +
      weeklyFirst.days +
      '): ' +
      weeklyFirst.action +
      '\n' +
      '• முந்தைய உரையாடலை நினைவில் வைத்துப் பதில் சொல்வேன் — ஹேக்கத்தான், இன்டர்ன்ஷிப் அல்லது பிரிவுகள் பற்றிக் கேளுங்கள்!'
  );
}

/**
 * Generates a multi-turn, profile-grounded reasoning reply using conversation memory and marks/quiz/deadlines.
 * @param {string} question
 * @param {object} profile
 * @param {object} matchResult
 * @param {object} roadmap
 * @param {Array<object>} deadlines
 * @param {string} lang
 * @param {Array<object>=} chatHistory
 * @returns {string}
 */
export function generateCompanionReply(
  question,
  profile,
  matchResult,
  roadmap,
  deadlines,
  lang,
  chatHistory
) {
  const q = (question || '').trim().toLowerCase();
  const L = function (en, hi, te, ta) {
    return loc({ en: en, hi: hi, te: te, ta: ta }, lang);
  };

  if (!matchResult.hasEnoughData) {
    return L(
      'I need at least 3 subject marks (or 3 quiz answers) in your Profile first so I do not give generic advice. Fill your Class 10 marks or load the example student, then ask me again!',
      'बिना आपके अंक देखे मैं सामान्य सलाह नहीं देना चाहता। पहले प्रोफ़ाइल में कम से कम 3 विषयों के अंक भरें या उदाहरण लोड करें, फिर पूछें!',
      'మీ మార్కులు చూడకుండా సాధారణ సలహా ఇవ్వలేను. ముందుగా ప్రొఫైల్‌లో కనీసం 3 మార్కులు నమోదు చేయండి లేదా ఉదాహరణ లోడ్ చేయండి!',
      'உங்கள் மதிப்பெண்களைப் பார்க்காமல் பொதுவான பதில் சொல்ல விரும்பவில்லை. முதலில் சுயவிவரத்தில் குறைந்தது 3 மதிப்பெண்களை உள்ளிடுங்கள்!'
    );
  }

  const m = matchResult.marks;
  const flags = detectIntentFlags(question);
  const ctx = {
    question: question,
    q: q,
    profile: profile,
    matchResult: matchResult,
    roadmap: roadmap,
    deadlines: deadlines,
    lang: lang,
    L: L,
    st: getStateObj(profile.state),
    m: m,
    quiz: matchResult.quiz,
    tPct: matchResult.quiz.pct,
    top1: matchResult.matches[0],
    top2: matchResult.matches[1],
    maths: m.maths !== null ? m.maths : '-',
    sci: m.science !== null ? m.science : '-',
    eng: m.english !== null ? m.english : '-',
    comp: m.computer !== null ? m.computer : '-',
    pcmMatch: matchResult.matchById ? matchResult.matchById.get('pcm') : null,
    polyMatch: matchResult.matchById ? matchResult.matchById.get('polytechnic') : null,
    followUpBanner: resolveFollowUpBanner(chatHistory, question, q, flags, L)
  };

  return (
    buildPlanOppCompareReply(flags, ctx) ||
    buildSkillSubjectNdaReply(flags, ctx) ||
    buildMpcReply(flags, ctx) ||
    buildMedicalParentReply(flags, ctx) ||
    buildPolyCommerceDeadlineReply(flags, ctx) ||
    buildDefaultCompanionReply(ctx)
  );
}
/**
 * Rounds a numeric 0-100 mark into a coarse privacy-preserving band before sending to Live AI.
 * @param {number|string|null|undefined} mark
 * @returns {string}
 */
export function markToBand(mark) {
  if (mark === null || mark === undefined || mark === '') return 'not_entered';
  const n = Number(mark);
  if (Number.isNaN(n)) return 'not_entered';
  if (n >= 90) return '90-100';
  if (n >= 80) return '80-89';
  if (n >= 70) return '70-79';
  if (n >= 60) return '60-69';
  if (n >= 50) return '50-59';
  return '<50';
}

/**
 * Builds the minimal privacy-preserving system prompt for Live AI (never includes student name, uses mark bands).
 * @param {object} profile
 * @param {object} matchResult
 * @param {object} roadmap
 * @param {Array<object>} deadlines
 * @param {string} lang
 * @returns {string}
 */
/**
 * Strips email addresses and phone-like digit runs from free-text chat before any AI/proxy call.
 * @param {string} text Input chat text.
 * @returns {string} Redacted text.
 */
export function stripPiiFromText(text) {
  return String(text || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]')
    .replace(/(?:\+?\d[\d\s\-().]{7,}\d)/g, '[phone]');
}

/**
 * Builds the minimal anonymized student context string (never includes student name, capped at 4000 chars).
 */
export function buildStudentContext(profile, matchResult, roadmap, deadlines, lang) {
  const st = getStateObj(profile.state);
  const langNames = { en: 'English', hi: 'Hindi', te: 'Telugu', ta: 'Tamil' };
  const markBands = {};
  for (let i = 0; i < SUBJECT_IDS.length; i++) {
    const k = SUBJECT_IDS[i];
    markBands[k] = markToBand(matchResult.marks[k]);
  }
  const weeklySummary = getWeeklyPlan(profile, matchResult, roadmap, deadlines, 'en')
    .map(function (b) {
      return b.days + ': ' + b.focus;
    })
    .join(' | ');
  return (
    'Respond strictly in ' +
    (langNames[lang] || 'English') +
    ' using simple, clear language.\n' +
    'Student Profile (anonymized): State=' +
    loc(st.name, 'en') +
    ', Board=' +
    profile.board +
    ', MarkBands=' +
    JSON.stringify(markBands) +
    ', QuizTraits(%)=' +
    JSON.stringify(matchResult.quiz.pct) +
    ', Budget=' +
    profile.budget +
    ', AwayFromHome=' +
    profile.awayFromHome +
    ', ActiveStream=' +
    roadmap.streamName +
    ', Top3Matches=' +
    matchResult.matches
      .map(function (m) {
        return loc(m.def.shortName, 'en');
      })
      .join(', ') +
    ', WeeklyPlan=' +
    weeklySummary +
    ', DeadlinesAndOpportunities=' +
    deadlines
      .map(function (d) {
        return d.type + ':' + d.title;
      })
      .join('; ') +
    '.'
  ).slice(0, MAX_CONTEXT_CHARS);
}

/**
 * Builds the system instruction prompt for Gemini using anonymized student context (never student name).
 * @param {object} profile Student profile.
 * @param {object} matchResult Computed stream match result.
 * @param {object} roadmap Active 2-year roadmap.
 * @param {Array<object>} deadlines Filtered state/national deadlines.
 * @param {string} lang Active language code.
 * @returns {string} System instruction string.
 */
export function buildGeminiSystemPrompt(profile, matchResult, roadmap, deadlines, lang) {
  return (
    'You are CareerOS, an honest, warm AI career companion for a 15-year-old student in India who just finished Class 10.\n' +
    buildStudentContext(profile, matchResult, roadmap, deadlines, lang) +
    '\n' +
    'Rules: Remember earlier chat turns; be honest about trade-offs; recommend age-appropriate Class 10-12 hackathons/internships or proactive weekly steps when helpful; never invent cutoff percentages or guaranteed dates; remind them to verify official dates and consult a school counsellor when relevant. Keep answers concise (under 180 words).'
  );
}

function extractAiStudioText(res) {
  if (typeof res === 'string') return res.trim();
  if (!res) return '';
  const direct = res.text;
  const fromResp = res.response && typeof res.response.text === 'function' ? res.response.text() : '';
  return String(direct || fromResp || '').trim();
}

async function tryAiStudioProviders(systemText, contents) {
  const runtimeGlobal = /** @type {any} */ (globalThis);
  try {
    if (runtimeGlobal.aistudio && typeof runtimeGlobal.aistudio.generateContent === 'function') {
      const out = extractAiStudioText(
        await runtimeGlobal.aistudio.generateContent({ systemInstruction: systemText, contents: contents })
      );
      if (out) return out;
    }
    if (runtimeGlobal.gemini && typeof runtimeGlobal.gemini.generateContent === 'function') {
      const out = extractAiStudioText(
        await runtimeGlobal.gemini.generateContent({ systemInstruction: systemText, contents: contents })
      );
      if (out) return out;
    }
  } catch (err) {
    // Fall through to next provider
  }
  return '';
}

async function tryProxyChat(fetchImpl, studentContext, contents) {
  const resp = await fetchImpl('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentContext: studentContext, contents: contents })
  });
  if (!resp.ok) throw new Error('HTTP ' + resp.status);
  const data = await resp.json();
  const candText =
    data &&
    data.candidates &&
    data.candidates[0] &&
    data.candidates[0].content &&
    data.candidates[0].content.parts &&
    data.candidates[0].content.parts[0] &&
    data.candidates[0].content.parts[0].text;
  const text = (data && data.text) || candText;
  if (text && String(text).trim()) return String(text).trim();
  throw new Error('Empty live AI response');
}

/**
 * Calls Gemini via AI Studio built-in access, Chrome on-device LanguageModel, or server proxy (/api/chat) without user API keys.
 * Sends anonymized student profile summary + last 6 chat messages (never student name).
 * @param {string} question
 * @param {object} profile
 * @param {object} matchResult
 * @param {object} roadmap
 * @param {Array<object>} deadlines
 * @param {string} lang
 * @param {Array<object>=} chatHistory
 * @param {object=} options
 * @returns {Promise<string>}
 */
export async function askGeminiDefault(
  question,
  profile,
  matchResult,
  roadmap,
  deadlines,
  lang,
  chatHistory,
  options
) {
  const systemText = buildGeminiSystemPrompt(profile, matchResult, roadmap, deadlines, lang);
  const contents = buildGeminiContents(question, chatHistory);
  const hasCustomFetch = !!(options && typeof options.fetchFn === 'function');
  const fetchImpl = hasCustomFetch ? options.fetchFn : globalThis.fetch;

  if (!hasCustomFetch) {
    const studioOut = await tryAiStudioProviders(systemText, contents);
    if (studioOut) return studioOut;
  }

  const canTryHttp =
    hasCustomFetch ||
    (globalThis.location &&
      (globalThis.location.protocol === 'http:' || globalThis.location.protocol === 'https:'));
  let httpErr = null;
  if (canTryHttp && typeof fetchImpl === 'function') {
    try {
      return await tryProxyChat(
        fetchImpl,
        buildStudentContext(profile, matchResult, roadmap, deadlines, lang),
        contents
      );
    } catch (err) {
      httpErr = err;
    }
  }

  if (!hasCustomFetch && (await detectChromeNanoAvailable())) {
    try {
      return await askChromeNano(question, profile, matchResult, roadmap, deadlines, lang, chatHistory);
    } catch (nanoErr) {
      // Fall through
    }
  }

  throw httpErr || new Error('Live AI unavailable');
}

/**
 * Generates a fresh 5-item weekly plan via Gemini (or throws for caller fallback to offline 5-item plan).
 * @param {object} profile
 * @param {object} matchResult
 * @param {object} roadmap
 * @param {Array<object>} deadlines
 * @param {string} lang
 * @param {object=} options
 * @returns {Promise<{items: Array<string>, source: 'live'}>}
 */
export async function generateWeeklyPlanLive(profile, matchResult, roadmap, deadlines, lang, options) {
  const doneSteps = Object.keys((profile && profile.roadmapDone) || {}).filter(function (k) {
    return profile.roadmapDone[k];
  }).length;
  const totalSteps = roadmap ? roadmap.totalSteps : 0;
  const langNames = { en: 'English', hi: 'Hindi', te: 'Telugu', ta: 'Tamil' };
  const planPrompt =
    'Generate exactly 5 short, practical weekly action items in ' +
    (langNames[lang] || 'English') +
    ' for this student (roadmap progress: ' +
    doneSteps +
    '/' +
    totalSteps +
    '). Return ONLY a JSON array of 5 strings, one per action item.';

  const raw = await askGeminiDefault(planPrompt, profile, matchResult, roadmap, deadlines, lang, [], options);
  let parsed = null;
  try {
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (jsonMatch) parsed = JSON.parse(jsonMatch[0]);
  } catch (e) {
    /* ignore unavailable */
  }

  let lines = Array.isArray(parsed)
    ? parsed
        .map(function (x) {
          return String(x).trim();
        })
        .filter(Boolean)
    : raw
        .split('\n')
        .map(function (s) {
          return s.replace(/^[\d\-*•.)\s]+/, '').trim();
        })
        .filter(Boolean);

  lines = lines.slice(0, 5);
  if (lines.length < 5) {
    const fallback = getWeeklyPlan(profile, matchResult, roadmap, deadlines, lang);
    while (lines.length < 5) {
      lines.push(fallback[lines.length].action);
    }
  }
  return { items: lines, source: 'live' };
}

/**
 * Calls the local CareerOS HTTP server /api/chat proxy (uses server-side GEMINI_API_KEY env var).
 */
export async function askServerAi(question, profile, matchResult, roadmap, deadlines, lang, chatHistory) {
  const studentContext = buildStudentContext(profile, matchResult, roadmap, deadlines, lang);
  const contents = buildGeminiContents(question, chatHistory);
  const resp = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      studentContext: studentContext,
      contents: contents
    })
  });
  if (!resp.ok) {
    throw new Error('Server AI HTTP ' + resp.status);
  }
  const data = await resp.json();
  if (!data || !data.text) throw new Error('Empty server AI response');
  return String(data.text).trim();
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise(function (_, reject) {
      setTimeout(function () {
        reject(new Error('Timeout'));
      }, ms);
    })
  ]);
}

/**
 * Checks whether Chrome's Built-in On-Device Gemini Nano Prompt API is available.
 * @returns {Promise<boolean>} True if immediately usable.
 */
export async function detectChromeNanoAvailable() {
  const runtimeGlobal = /** @type {any} */ (globalThis);
  try {
    if (runtimeGlobal.LanguageModel && typeof runtimeGlobal.LanguageModel.availability === 'function') {
      const status = await withTimeout(
        runtimeGlobal.LanguageModel.availability({ expectedOutputs: [{ type: 'text', languages: ['en'] }] }),
        NANO_CHECK_TIMEOUT_MS
      );
      return status === 'available' || status === 'readily';
    }
    if (
      runtimeGlobal.ai &&
      runtimeGlobal.ai.languageModel &&
      typeof runtimeGlobal.ai.languageModel.capabilities === 'function'
    ) {
      const caps = await withTimeout(runtimeGlobal.ai.languageModel.capabilities(), NANO_CHECK_TIMEOUT_MS);
      return caps && (caps.available === 'readily' || caps.available === 'available');
    }
  } catch (e) {
    /* ignore unavailable */
  }
  return false;
}

async function createNanoSession(runtimeGlobal, systemText) {
  if (runtimeGlobal.LanguageModel && typeof runtimeGlobal.LanguageModel.create === 'function') {
    return withTimeout(
      runtimeGlobal.LanguageModel.create({
        expectedOutputs: [{ type: 'text', languages: ['en'] }],
        initialPrompts: [{ role: 'system', content: systemText }]
      }),
      NANO_CREATE_TIMEOUT_MS
    );
  }
  if (
    runtimeGlobal.ai &&
    runtimeGlobal.ai.languageModel &&
    typeof runtimeGlobal.ai.languageModel.create === 'function'
  ) {
    return withTimeout(
      runtimeGlobal.ai.languageModel.create({ systemPrompt: systemText }),
      NANO_CREATE_TIMEOUT_MS
    );
  }
  return null;
}

/**
 * Runs on-device Chrome Gemini Nano inference with system prompt and prior conversation turns.
 * @param {string} question Student question.
 * @param {object} profile Student profile.
 * @param {object} matchResult Computed stream match result.
 * @param {object} roadmap Active roadmap.
 * @param {Array<object>} deadlines Filtered deadlines.
 * @param {string} lang Active language code.
 * @param {Array<object>=} chatHistory Recent chat turns.
 * @returns {Promise<string>} Generated reply.
 */
export async function askChromeNano(question, profile, matchResult, roadmap, deadlines, lang, chatHistory) {
  const systemText = buildGeminiSystemPrompt(profile, matchResult, roadmap, deadlines, lang);
  const contents = buildGeminiContents(question, chatHistory);
  const historyTranscript = contents
    .slice(0, -1)
    .map(function (c) {
      return (c.role === 'user' ? 'Student: ' : 'Mentor: ') + (c.parts && c.parts[0] ? c.parts[0].text : '');
    })
    .join('\n');
  const promptWithMemory =
    (historyTranscript ? 'Previous conversation:\n' + historyTranscript + '\n\n' : '') +
    'Student now asks: ' +
    stripPiiFromText(question);

  const runtimeGlobal = /** @type {any} */ (globalThis);
  let session = null;
  try {
    session = await createNanoSession(runtimeGlobal, systemText);
    if (!session) throw new Error('On-device model unavailable');
    const reply = await withTimeout(session.prompt(promptWithMemory), NANO_PROMPT_TIMEOUT_MS);
    if (!reply || !String(reply).trim()) throw new Error('Empty on-device response');
    return String(reply).trim();
  } finally {
    if (session && typeof session.destroy === 'function') {
      try {
        session.destroy();
      } catch (e) {
        /* ignore destroy */
      }
    }
  }
}

/**
 * Returns four language-appropriate starter questions for the AI Career Companion.
 * @param {string} lang Active language code.
 * @returns {Array<string>} Suggested starter prompts.
 */
export function getStarterQuestions(lang) {
  if (lang === 'hi') {
    return [
      'सब कहते हैं MPC/PCM लो, क्या यह मेरे लिए सही है?',
      'कक्षा 10-12 के कौन से हैकाथॉन और इंटर्नशिप मेरे लिए सही हैं?',
      'मेरा 7-दिन का छोटा स्टडी प्लान बनाओ।',
      'माता-पिता को अपनी पसंद शांति से कैसे समझाऊं?'
    ];
  }
  if (lang === 'te') {
    return [
      'అందరూ MPC తీసుకో అంటున్నారు, అది నాకు సరైనదా?',
      'నా ప్రొఫైల్‌కు తగిన హ్యాకథాన్‌లు & ఇంటర్న్‌షిప్‌లు ఏవి?',
      'నా రోడ్‌మ్యాప్ ప్రకారం 7 రోజుల చిన్న స్టడీ ప్లాన్ ఇవ్వండి.',
      'మా తల్లిదండ్రులకు నా నిర్ణయం ప్రశాంతంగా ఎలా వివరించాలి?'
    ];
  }
  if (lang === 'ta') {
    return [
      'எல்லாரும் MPC எடு என்கிறார்கள், அது எனக்கு சரியா?',
      'என் பிரிவுக்கு ஏற்ற ஹேக்கத்தான்கள் & இன்டர்ன்ஷிப்கள் எவை?',
      'என் வழித்தடத்தின்படி 7-நாள் படிப்புத் திட்டம் கொடுங்கள்.',
      'பெற்றோரிடம் என் விருப்பத்தை அமைதியாக எப்படிச் சொல்வது?'
    ];
  }
  return [
    'Everyone says take MPC, is that right for me?',
    'Which hackathons & internships match my profile?',
    'Give me a short weekly plan from my roadmap & deadlines.',
    'My parents want Science/NEET — how do I discuss my options?'
  ];
}
