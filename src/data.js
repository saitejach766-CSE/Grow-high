// @ts-check
export const BOARDS = [
    { id: 'CBSE', label: { en: 'CBSE', hi: 'CBSE', te: 'CBSE', ta: 'CBSE' } },
    { id: 'ICSE', label: { en: 'ICSE', hi: 'ICSE', te: 'ICSE', ta: 'ICSE' } },
    { id: 'State', label: { en: 'State Board', hi: 'राज्य बोर्ड (State)', te: 'స్టేట్ బోర్డ్ (State)', ta: 'மாநில வாரியம் (State)' } }
  ];

export const SUBJECTS = [
    { id: 'maths', label: { en: 'Mathematics', hi: 'गणित', te: 'గణితం', ta: 'கணிதம்' }, required: true },
    { id: 'science', label: { en: 'Science', hi: 'विज्ञान', te: 'సైన్స్', ta: 'அறிவியல்' }, required: true },
    { id: 'english', label: { en: 'English', hi: 'अंग्रेज़ी', te: 'ఇంగ్లీష్', ta: 'ஆங்கிலம்' }, required: true },
    { id: 'social', label: { en: 'Social Science', hi: 'सामाजिक विज्ञान', te: 'సాంఘిక శాస్త్రం', ta: 'சமூக அறிவியல்' }, required: false },
    { id: 'lang2', label: { en: 'Second Language (Hindi / Regional)', hi: 'द्वितीय भाषा', te: 'రెండవ భాష', ta: 'இரண்டாம் மொழி' }, required: false },
    { id: 'computer', label: { en: 'Computer / Vocational (optional)', hi: 'कंप्यूटर / वोकेशनल', te: 'కంప్యూటర్ / వొకేషనల్', ta: 'கணினி / தொழிற்கல்வி' }, required: false }
  ];

export const STATES = [
    {
      id: 'MH',
      name: { en: 'Maharashtra', hi: 'महाराष्ट्र', te: 'మహారాష్ట్ర', ta: 'மகாராஷ்டிரா' },
      engExam: 'MHT-CET',
      polyExam: 'Maharashtra DTE CAP (SSC Merit / Polytechnic)',
      scholarship: 'MahaDBT Post-Matric Scholarship'
    },
    {
      id: 'TS',
      name: { en: 'Telangana', hi: 'तेलंगाना', te: 'తెలంగాణ', ta: 'தெலங்கானா' },
      engExam: 'TG EAPCET',
      polyExam: 'TG POLYCET',
      scholarship: 'Telangana ePASS Scholarship'
    },
    {
      id: 'AP',
      name: { en: 'Andhra Pradesh', hi: 'आंध्र प्रदेश', te: 'ఆంధ్రప్రదేశ்', ta: 'ஆந்திரப் பிரதேசம்' },
      engExam: 'AP EAPCET',
      polyExam: 'AP POLYCET',
      scholarship: 'Jagananna Vidya Deevena / Post-Matric'
    },
    {
      id: 'TN',
      name: { en: 'Tamil Nadu', hi: 'तमिलनाडु', te: 'తమిళనాడు', ta: 'தமிழ்நாடு' },
      engExam: 'TNEA (Class 12 Marks Counselling)',
      polyExam: 'Tamil Nadu Polytechnic Admission (Class 10 Merit)',
      scholarship: 'TN Pudhumai Penn / Post-Matric Scholarship'
    },
    {
      id: 'KA',
      name: { en: 'Karnataka', hi: 'कर्नाटक', te: 'కర్ణాటక', ta: 'கர்நாடகா' },
      engExam: 'KCET',
      polyExam: 'Karnataka DTE Polytechnic (SSLC Merit)',
      scholarship: 'Karnataka SSP / Vidyasiri Scholarship'
    },
    {
      id: 'DL',
      name: { en: 'Delhi NCR', hi: 'दिल्ली NCR', te: 'ఢిల్లీ NCR', ta: 'டெல்லி NCR' },
      engExam: 'JAC Delhi (via JEE Main) / IPU CET',
      polyExam: 'DSEU CET Delhi Polytechnic',
      scholarship: 'Delhi e-District / NSP Scholarships'
    },
    {
      id: 'UP',
      name: { en: 'Uttar Pradesh', hi: 'उत्तर प्रदेश', te: 'ఉత్తర ప్రదేశ్', ta: 'உத்தரப் பிரதேசம்' },
      engExam: 'UPTAC (via JEE Main / CUET)',
      polyExam: 'JEECUP (UP Polytechnic)',
      scholarship: 'UP Scholarship Portal (Pre/Post-Matric)'
    },
    {
      id: 'WB',
      name: { en: 'West Bengal', hi: 'पश्चिम बंगाल', te: 'పశ్చిమ బెంగాల్', ta: 'மேற்கு வங்காளம்' },
      engExam: 'WBJEE',
      polyExam: 'JEXPO (WB Polytechnic)',
      scholarship: 'Swami Vivekananda Merit-cum-Means (SVMCM)'
    },
    {
      id: 'GJ',
      name: { en: 'Gujarat', hi: 'गुजरात', te: 'గుజరాత్', ta: 'குஜராத்' },
      engExam: 'GUJCET',
      polyExam: 'ACPDC Gujarat Diploma Admission',
      scholarship: 'Digital Gujarat Post-Matric Scholarship'
    },
    {
      id: 'KL',
      name: { en: 'Kerala', hi: 'केरल', te: 'కేరళ', ta: 'கேரளா' },
      engExam: 'KEAM',
      polyExam: 'Kerala Polytechnic Admission (SSLC Merit)',
      scholarship: 'Kerala e-Grantz Scholarship'
    },
    {
      id: 'RJ',
      name: { en: 'Rajasthan', hi: 'राजस्थान', te: 'రాజస్థాన్', ta: 'ராஜஸ்தான்' },
      engExam: 'REAP (via JEE Main / Class 12)',
      polyExam: 'Rajasthan DTE Diploma Admission',
      scholarship: 'Rajasthan SJE / Gargi Scholarship'
    },
    {
      id: 'BR',
      name: { en: 'Bihar', hi: 'बिहार', te: 'బీహార్', ta: 'பீகார்' },
      engExam: 'BCECE / UGEAC',
      polyExam: 'DCECE (Bihar Polytechnic)',
      scholarship: 'Bihar Post-Matric Scholarship (PMS)'
    },
    {
      id: 'OTHER',
      name: { en: 'Other State / UT', hi: 'अन्य राज्य / केंद्र शासित प्रदेश', te: 'ఇతర రాష్ట్రం / UT', ta: 'பிற மாநிலம் / யூனியன் பிரதேசம்' },
      engExam: 'State CET / JEE Main Counselling',
      polyExam: 'State Polytechnic Entrance / Class 10 Merit',
      scholarship: 'National Scholarship Portal (NSP) + State Portal'
    }
  ];

  // 12 short scenario-based questions scored across science, technology, business, creative, handsOn
export const QUIZ_QUESTIONS = [
    {
      id: 'q1',
      prompt: {
        en: 'Your home ceiling fan starts making a strange clicking sound. What do you do first?',
        hi: 'घर का पंखा अजीब आवाज़ करने लगे, तो आप सबसे पहले क्या करेंगे?',
        te: 'ఇంట్లో ఫ్యాన్ వింత శబ్దం చేస్తుంటే మీరు ముందుగా ఏమి చేస్తారు?',
        ta: 'வீட்டு மின்விசிறி வித்தியாசமான சத்தம் போட்டால் முதலில் என்ன செய்வீர்கள்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Switch off the main supply and inspect the blade screws or capacitor.',
            hi: 'मेन स्विच बंद करके ब्लेड के पेंच या कंडेनसर खुद जांचूंगा।',
            te: 'మెయిన్ స్విచ్ ఆపి బ్లేడ్ స్క్రూలు లేదా కెపాసిటర్‌ను నేనే పరిశీలిస్తాను.',
            ta: 'மெயின் சுவிட்சை அணைத்து, விசிறியின் திருகுகளை நானே சரிபார்ப்பேன்.'
          },
          scores: { handsOn: 2, technology: 1 }
        },
        {
          id: 'b',
          label: {
            en: 'Look up why AC motors make clicking sounds and understand the physics.',
            hi: 'सर्च करूंगा कि मोटर में ऐसी आवाज़ क्यों आती है और इसका विज्ञान समझूंगा।',
            te: 'మోటార్‌లో అలాంటి శబ్దం ఎందుకు వస్తుందో దాని వెనుక సైన్స్ తెలుసుకుంటాను.',
            ta: 'மோட்டாரில் ஏன் அப்படி சத்தம் வருகிறது என்ற அறிவியலைத் தேடிப் படிப்பேன்.'
          },
          scores: { science: 2, technology: 1 }
        },
        {
          id: 'c',
          label: {
            en: 'Compare repair cost vs buying a new energy-saving BLDC fan.',
            hi: 'मरम्मत का खर्च और नया बिजली बचाने वाला BLDC पंखा खरीदने की कीमत तुलना करूंगा।',
            te: 'రిపేర్ ఖర్చు మరియు కొత్త పవర్-సేవింగ్ ఫ్యాన్ ధరను పోల్చి చూస్తాను.',
            ta: 'பழுதுபார்க்கும் செலவையும் புதிய மின்சாரம் சேமிக்கும் விசிறியின் விலையையும் ஒப்பிடுவேன்.'
          },
          scores: { business: 2 }
        }
      ]
    },
    {
      id: 'q2',
      prompt: {
        en: 'For a school exhibition, your team must present one project. Which role do you grab?',
        hi: 'स्कूल प्रदर्शनी के लिए आपकी टीम को एक प्रोजेक्ट बनाना है। आप कौन सा काम लेंगे?',
        te: 'స్కూల్ ఎగ్జిబిషన్ కోసం మీ టీమ్ ఒక ప్రాజెక్ట్ చేయాలి. మీరు ఏ పని తీసుకుంటారు?',
        ta: 'பள்ளி கண்காட்சிக்காக உங்கள் குழு ஒரு ப்ராஜெக்ட் செய்கிறது. நீங்கள் எந்தப் பொறுப்பை எடுப்பீர்கள்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Design the poster, visuals, story, and how to explain it clearly to visitors.',
            hi: 'पोस्टर, विज़ुअल, कहानी और लोगों को समझाने का तरीका डिजाइन करूंगा।',
            te: 'పోస్టర్, డిజైన్ మరియు సందర్శకులకు కథలా అర్థమయ్యేలా వివరించే పని తీసుకుంటాను.',
            ta: 'போஸ்டர், வடிவமைப்பு மற்றும் பார்வையாளர்களுக்கு எளிமையாக விளக்கும் பொறுப்பை எடுப்பேன்.'
          },
          scores: { creative: 2, business: 1 }
        },
        {
          id: 'b',
          label: {
            en: 'Build a small sensor/app/website prototype that reacts live.',
            hi: 'एक छोटा सेंसर, ऐप या वेबसाइट प्रोटोटाइप बनाऊंगा जो लाइव काम करे।',
            te: 'లైవ్‌గా పనిచేసే చిన్న సెన్సార్, యాప్ లేదా వెబ్‌సైట్ నమూనా తయారు చేస్తాను.',
            ta: 'நேரடியாக இயங்கும் சிறிய சென்சார், ஆப் அல்லது இணையதள மாதிரியை உருவாக்குவேன்.'
          },
          scores: { technology: 2, handsOn: 1 }
        },
        {
          id: 'c',
          label: {
            en: 'Run experiments, record readings carefully, and test what changes the result.',
            hi: 'प्रयोग करूंगा, रीडिंग नोट करूंगा और देखूंगा कि नतीजे क्यों बदलते हैं।',
            te: 'ప్రయోగాలు చేసి, రీడింగ్స్ రాసి ఫలితం ఎందుకు మారుతుందో పరీక్షిస్తాను.',
            ta: 'சோதனைகள் செய்து, அளவீடுகளைக் குறித்து முடிவுகள் ஏன் மாறுகின்றன என ஆராய்வேன்.'
          },
          scores: { science: 2 }
        }
      ]
    },
    {
      id: 'q3',
      prompt: {
        en: 'A relative runs a small tiffin or kirana business and asks for help on Sunday. What excites you?',
        hi: 'रिश्तेदार की छोटी दुकान या टिफिन सेवा है और वे रविवार को मदद मांगते हैं। आपको क्या मज़ेदार लगेगा?',
        te: 'మీ బంధువుల చిన్న కిరాణా లేదా టిఫిన్ వ్యాపారంలో ఆదివారం సహాయం చేయమంటే మీకు ఏది ఆసక్తిగా ఉంటుంది?',
        ta: 'உறவினரின் சிறிய கடை அல்லது டிபன் கடையில் ஞாயிற்றுக்கிழமை உதவச் சொன்னால் எது பிடிக்கும்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Checking daily expenses, profit per item, and where money is leaking.',
            hi: 'रोज़ का खर्च, हर सामान पर मुनाफा और पैसा कहाँ बच सकता है, यह हिसाब लगाना।',
            te: 'రోజువారీ ఖర్చులు, ప్రతి వస్తువుపై లాభం మరియు డబ్బు ఎక్కడ ఆదా చేయవచ్చో లెక్కించడం.',
            ta: 'தினசரி செலவு, பொருளுக்கான லாபம் மற்றும் பணம் எங்கே வீணாகிறது எனக் கணக்கிடுவது.'
          },
          scores: { business: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'Setting up a simple WhatsApp catalogue or QR bill tracker on their phone.',
            hi: 'उनके फोन पर आसान व्हाट्सएप कैटलॉग या QR बिल ट्रैकर सेट करना।',
            te: 'వారి ఫోన్‌లో సులభమైన వాట్సాప్ క్యాటలాగ్ లేదా QR బిల్ ట్రాకర్ సెట్ చేయడం.',
            ta: 'அவர்களின் போனில் எளிய வாட்ஸ்அப் பட்டியல் அல்லது QR பில் கணக்கு அமைத்துக் கொடுப்பது.'
          },
          scores: { technology: 2, business: 1 }
        },
        {
          id: 'c',
          label: {
            en: 'Rearranging the counter and packaging so everything is faster to grab.',
            hi: 'काउंटर और पैकिंग को ऐसे सजाना कि काम तेज़ और साफ दिखे।',
            te: 'కౌంటర్ మరియు ప్యాకింగ్‌ను వేగంగా, అందంగా కనిపించేలా సర్దడం.',
            ta: 'கவுண்டர் மற்றும் பேக்கிங்கை வேகமாகவும் அழகாகவும் இருக்கும்படி மாற்றி அமைப்பது.'
          },
          scores: { handsOn: 1, creative: 1 }
        }
      ]
    },
    {
      id: 'q4',
      prompt: {
        en: 'You notice plants in one corner of your terrace/garden keep wilting while others grow well.',
        hi: 'छत या बगीचे के एक कोने के पौधे मुरझा रहे हैं जबकि बाकी ठीक हैं। आप क्या करेंगे?',
        te: 'మీ ఇంటి టెర్రస్/తోటలో ఒక మూల మొక్కలు మాత్రమే వాడిపోతుంటే మీరు ఏమి చేస్తారు?',
        ta: 'மாடி அல்லது தோட்டத்தில் ஒரு மூலையில் உள்ள செடிகள் மட்டும் வாடினால் என்ன செய்வீர்கள்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Compare sunlight hours, soil moisture, and leaf spots like a mini biology test.',
            hi: 'धूप के घंटे, मिट्टी की नमी और पत्तियों के दाग की तुलना करके कारण खोजूंगा।',
            te: 'ఎండ, మట్టి తేమ మరియు ఆకుల మార్పులను గమనించి కారణం కనుగొంటాను.',
            ta: 'வெயில் நேரம், மண் ஈரம் மற்றும் இலைகளை ஒப்பிட்டு உயிரியல் சோதனை போல ஆராய்வேன்.'
          },
          scores: { science: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'Build a simple drip-bottle watering setup using old plastic bottles and tubes.',
            hi: 'पुरानी बोतलों और पाइप से एक सरल ड्रिप-सिंचाई सिस्टम हाथ से बनाऊंगा।',
            te: 'పాత బాటిళ్లు, ట్యూబ్‌లతో చిన్న డ్రిప్ వాటరింగ్ సెటప్ చేతితో తయారు చేస్తాను.',
            ta: 'பழைய பாட்டில்கள், குழாய்கள் கொண்டு சொட்டு நீர் பாசன அமைப்பைக் கையால் செய்வேன்.'
          },
          scores: { handsOn: 2 }
        },
        {
          id: 'c',
          label: {
            en: 'Take before/after photos and sketch a greener layout for the terrace.',
            hi: 'पहले और बाद की फोटो लेकर छत के लिए एक सुंदर हरियाली वाला नक्शा बनाऊंगा।',
            te: 'ముందు-తర్వాత ఫోటోలు తీసి టెర్రస్‌ను అందంగా మార్చే డిజైన్ గీస్తాను.',
            ta: 'முன்-பின் புகைப்படங்கள் எடுத்து மாடியை அழகாக்கும் புதிய வடிவமைப்பு வரைவேன்.'
          },
          scores: { creative: 2 }
        }
      ]
    },
    {
      id: 'q5',
      prompt: {
        en: 'A friend complains their budget Android phone lags badly. What is your reaction?',
        hi: 'एक दोस्त कहता है कि उसका सस्ता फोन बहुत हैंग होता है। आपकी पहली प्रतिक्रिया क्या होगी?',
        te: 'స్నేహితుడి ఫోన్ చాలా స్లోగా ఉందని చెబితే మీ స్పందన ఏమిటి?',
        ta: 'நண்பரின் போன் மிகவும் மெதுவாக இயங்குகிறது என்றால் உங்கள் எதிர்வினை என்ன?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Open storage, background apps, and developer settings to diagnose what slows it down.',
            hi: 'स्टोरेज, बैकग्राउंड ऐप्स और सेटिंग्स चेक करके असली वजह ढूंढूंगा।',
            te: 'స్టోరేజ్, బ్యాక్‌గ్రౌండ్ యాప్స్ మరియు సెట్టింగ్స్ చూసి అసలు కారణం కనిపెడతాను.',
            ta: 'சேமிப்பு, பின்னணி ஆப்கள் மற்றும் செட்டிங்ஸ்களை ஆராய்ந்து காரணத்தைக் கண்டறிவேன்.'
          },
          scores: { technology: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'Explain clearly why RAM/CPU limits happen and whether upgrading makes financial sense.',
            hi: 'उन्हें समझाऊंगा कि RAM/CPU की सीमा क्या है और नया फोन लेना पैसे के हिसाब से सही है या नहीं।',
            te: 'RAM/CPU పరిమితులు ఏమిటో చెప్పి, కొత్త ఫోన్ కొనడం ఖర్చుకు తగినదా అని లెక్క చూపుతాను.',
            ta: 'RAM/CPU வரம்புகளை விளக்கி, புதிய போன் வாங்குவது பணத்திற்குப் பொருத்தமா எனக் கூறுவேன்.'
          },
          scores: { business: 1, science: 1 }
        },
        {
          id: 'c',
          label: {
            en: 'Clean dust from the speaker/port carefully and swap a worn screen guard.',
            hi: 'चार्जिंग पोर्ट/स्पीकर की धूल साफ करके नया स्क्रीन गार्ड लगा दूंगा।',
            te: 'స్పీకర్/పోర్ట్‌లో ఉన్న దుమ్మును జాగ్రత్తగా శుభ్రం చేసి స్క్రీన్ గార్డ్ మారుస్తాను.',
            ta: 'ஸ்பீக்கர்/போர்ட்டில் உள்ள தூசியைச் சுத்தம் செய்து புதிய ஸ்கிரீன் கார்டு ஒட்டுவேன்.'
          },
          scores: { handsOn: 2 }
        }
      ]
    },
    {
      id: 'q6',
      prompt: {
        en: 'You get ₹2,000 from a school prize or festival gift. What sounds most fun to do with it?',
        hi: 'आपको इनाम या त्योहार में ₹2,000 मिलते हैं। इससे क्या करना सबसे दिलचस्प लगेगा?',
        te: 'మీకు బహుమతిగా లేదా పండుగకు ₹2,000 వస్తే వాటితో ఏమి చేయడం బాగుంటుంది?',
        ta: 'உங்களுக்குப் பரிசாக ₹2,000 கிடைத்தால், அதை வைத்து என்ன செய்யப் பிடிக்கும்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Buy art supplies, mic, or editing tools to make short videos/illustrations.',
            hi: 'ड्राइंग का सामान, माइक या एडिटिंग टूल लेकर वीडियो/चित्र बनाना।',
            te: 'ఆర్ట్ సామాను, మైక్ లేదా ఎడిటింగ్ టూల్ కొని చిన్న వీడియోలు/బొమ్మలు చేయడం.',
            ta: 'ஓவியப் பொருட்கள், மைக் அல்லது எடிட்டிங் கருவி வாங்கி குறும்படம்/படங்கள் உருவாக்குவது.'
          },
          scores: { creative: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'Pool with a friend to buy wholesale stationery/stickers and sell at a small profit.',
            hi: 'दोस्त के साथ थोक में स्टेशनरी/स्टिकर लाकर छोटे मुनाफे पर बेचना सीखना।',
            te: 'స్నేహితుడితో కలిసి హోల్‌సేల్ స్టేషనరీ కొని చిన్న లాభంతో అమ్మడం ప్రయత్నించడం.',
            ta: 'நண்பருடன் சேர்ந்து மொத்த விலையில் பொருட்கள் வாங்கி சிறிய லாபத்தில் விற்றுப் பார்ப்பது.'
          },
          scores: { business: 2 }
        },
        {
          id: 'c',
          label: {
            en: 'Buy a beginner Arduino/electronics or science experiment kit.',
            hi: 'एक बेसिक इलेक्ट्रॉनिक्स, Arduino या विज्ञान प्रयोग किट खरीदना।',
            te: 'ఒక చిన్న ఎలక్ట్రానిక్స్, ఆర్డునో లేదా సైన్స్ ప్రయోగ కిట్ కొనడం.',
            ta: 'ஒரு அடிப்படை எலக்ட்ரானிக்ஸ், Arduino அல்லது அறிவியல் சோதனைக் கருவி வாங்குவது.'
          },
          scores: { technology: 1, science: 1, handsOn: 1 }
        }
      ]
    },
    {
      id: 'q7',
      prompt: {
        en: 'Which TV documentary or YouTube video makes you forget to check the clock?',
        hi: 'कौन सा डॉक्यूमेंट्री या यूट्यूब वीडियो देखते समय आप समय भूल जाते हैं?',
        te: 'ఏ డాక్యుమెంటరీ లేదా యూట్యూబ్ వీడియో చూస్తుంటే సమయమే తెలియదు?',
        ta: 'எந்த ஆவணப்படம் அல்லது யூடியூப் வீடியோ பார்க்கும்போது நேரமே தெரியாமல் போகிறது?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'How doctors diagnose rare illnesses or how vaccines & human cells work.',
            hi: 'डॉक्टर बीमारियों का पता कैसे लगाते हैं या मानव शरीर की कोशिकाएं कैसे काम करती हैं।',
            te: 'డాక్టర్లు వ్యాధులను ఎలా గుర్తిస్తారు లేదా మానవ శరీరం, కణాలు ఎలా పనిచేస్తాయి.',
            ta: 'மருத்துவர்கள் நோய்களை எப்படிக் கண்டறிகிறார்கள் அல்லது மனித உடல் செல்கள் எப்படி இயங்குகின்றன.'
          },
          scores: { science: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'How Indian startups grew from a small town or how stock/UPI systems work.',
            hi: 'छोटे शहरों से स्टार्टअप कैसे बने या UPI और बाज़ार कैसे काम करते हैं।',
            te: 'చిన్న ఊళ్ళ నుండి స్టార్టప్‌లు ఎలా ఎదిగాయి లేదా UPI, మార్కెట్ వ్యవస్థ ఎలా నడుస్తుంది.',
            ta: 'சிறிய ஊர்களிலிருந்து ஸ்டார்ட்அப்கள் எப்படி வளர்ந்தன அல்லது UPI, சந்தை எப்படி இயங்குகிறது.'
          },
          scores: { business: 2, technology: 1 }
        },
        {
          id: 'c',
          label: {
            en: 'How animators, architects, or filmmakers create worlds from scratch.',
            hi: 'एनिमेटर, आर्किटेक्ट या फिल्ममेकर शून्य से नई दुनिया कैसे रचते हैं।',
            te: 'యానిమేటర్లు, ఆర్కిటెక్ట్‌లు లేదా ఫిల్మ్ మేకర్స్ కొత్త డిజైన్లు ఎలా సృష్టిస్తారు.',
            ta: 'அனிமேட்டர்கள், கட்டிடக் கலைஞர்கள் அல்லது இயக்குநர்கள் புதிய உலகத்தை எப்படி உருவாக்குகிறார்கள்.'
          },
          scores: { creative: 2 }
        }
      ]
    },
    {
      id: 'q8',
      prompt: {
        en: 'During a local school event, something goes wrong at the last minute. How do you help?',
        hi: 'स्कूल कार्यक्रम में आखिरी समय पर कोई गड़बड़ हो जाए, तो आप कैसे मदद करते हैं?',
        te: 'స్కూల్ కార్యక్రమంలో చివరి నిమిషంలో ఏదైనా సమస్య వస్తే మీరు ఎలా సహాయం చేస్తారు?',
        ta: 'பள்ளி நிகழ்ச்சியில் கடைசி நேரத்தில் ஏதாவது சிக்கல் வந்தால் நீங்கள் எப்படி உதவுவீர்கள்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Grab tools/tape/cables and physically fix the mic stand, stage banner, or wiring.',
            hi: 'टेप, केबल या औज़ार लेकर माइक स्टैंड, बैनर या वायरिंग तुरंत ठीक करूंगा।',
            te: 'టేప్, కేబుల్స్ తీసుకుని మైక్ స్టాండ్, బ్యానర్ లేదా వైరింగ్ వెంటనే సరిచేస్తాను.',
            ta: 'டேப், கேபிள் எடுத்து மைக் ஸ்டாண்ட், பேனர் அல்லது வயரிங்கை உடனே சரிசெய்வேன்.'
          },
          scores: { handsOn: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'Keep the audience engaged with quick announcements, music cues, or a smooth script.',
            hi: 'आत्मविश्वास से मंच संभालूंगा और दर्शकों का ध्यान जोड़े रखूंगा।',
            te: 'సభాముఖంగా మాట్లాడి, కార్యక్రమం ఆగకుండా ప్రేక్షకులను అలరిస్తాను.',
            ta: 'மேடையைச் சமாளித்து, பார்வையாளர்கள் சோர்வடையாமல் நிகழ்ச்சியைத் தொடர்வேன்.'
          },
          scores: { creative: 2 }
        },
        {
          id: 'c',
          label: {
            en: 'Re-assign volunteers quickly and adjust the schedule so nothing gets delayed.',
            hi: 'स्वयंसेवकों की ड्यूटी तुरंत बदलूंगा और समय-सारणी को संभालूंगा।',
            te: 'వాలంటీర్లకు పనులు మార్చి, సమయం వృథా కాకుండా షెడ్యూల్ సెట్ చేస్తాను.',
            ta: 'தன்னார்வலர்களுக்குப் பணிகளை மாற்றி, நேரம் தவறாமல் அட்டவணையைச் சரிசெய்வேன்.'
          },
          scores: { business: 2 }
        }
      ]
    },
    {
      id: 'q9',
      prompt: {
        en: 'Which style of homework feels easiest for you to sit with for 1 hour without getting bored?',
        hi: 'किस तरह का होमवर्क आप बिना बोर हुए 1 घंटे तक आराम से कर सकते हैं?',
        te: 'ఏ రకమైన హోంవర్క్ మీరు బోర్ కొట్టకుండా గంటసేపు హాయిగా చేయగలరు?',
        ta: 'எந்த வகையான வீட்டுப்பாடத்தை சலிப்படையாமல் 1 மணி நேரம் செய்ய முடியும்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Solving logical puzzles, equations, or writing step-by-step code.',
            hi: 'तर्क वाले सवाल, गणित के समीकरण या स्टेप-बाय-स्टेप कोडिंग करना।',
            te: 'లాజికల్ పజిల్స్, గణిత సమస్యలు లేదా స్టెప్-బై-స్టెప్ కోడింగ్ చేయడం.',
            ta: 'தர்க்கப் புதிர்கள், கணிதச் சமன்பாடுகள் அல்லது படிப்படியாக கோடிங் எழுதுவது.'
          },
          scores: { technology: 2, science: 1 }
        },
        {
          id: 'b',
          label: {
            en: 'Reading case stories about society, law, history, or writing essays/opinions.',
            hi: 'समाज, कानून, इतिहास के मामले पढ़ना या अपने विचार लिखना।',
            te: 'సమాజం, చట్టం, చరిత్ర కథనాలు చదవడం లేదా వ్యాసాలు, అభిప్రాయాలు రాయడం.',
            ta: 'சமூகம், சட்டம், வரலாறு பற்றிப் படிப்பது அல்லது கட்டுரைகள் எழுதுவது.'
          },
          scores: { creative: 1, business: 1 }
        },
        {
          id: 'c',
          label: {
            en: 'Drawing neat diagrams, lab notebooks, or building models with craft/tools.',
            hi: 'साफ-सुथरे डायग्राम, लैब नोट्स बनाना या हाथ से मॉडल तैयार करना।',
            te: 'నీట్‌గా డయాగ్రామ్స్ గీయడం, ల్యాబ్ నోట్స్ రాయడం లేదా మోడల్స్ తయారు చేయడం.',
            ta: 'தெளிவான படங்கள் வரைவது, ஆய்வகக் குறிப்புகள் அல்லது கைவினை மாதிரிகள் செய்வது.'
          },
          scores: { handsOn: 1, science: 1, creative: 1 }
        }
      ]
    },
    {
      id: 'q10',
      prompt: {
        en: 'If you had to learn a real skill in the next 3 months, which would you pick?',
        hi: 'अगर आपको अगले 3 महीने में कोई एक कौशल सीखना हो, तो किसे चुनेंगे?',
        te: 'వచ్చే 3 నెలల్లో ఒక నైపుణ్యం నేర్చుకోవాలంటే మీరు దేనిని ఎంచుకుంటారు?',
        ta: 'அடுத்த 3 மாதங்களில் ஒரு திறனைக் கற்க வேண்டும் என்றால் எதைத் தேர்ந்தெடுப்பீர்கள்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Python coding or building simple web/mobile tools.',
            hi: 'Python कोडिंग या सरल वेब/मोबाइल टूल बनाना।',
            te: 'Python కోడింగ్ లేదా చిన్న వెబ్/మొబైల్ టూల్స్ తయారు చేయడం.',
            ta: 'Python கோடிங் அல்லது எளிய வெப்/மொபைல் செயலிகள் உருவாக்குவது.'
          },
          scores: { technology: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'Electrical/solar repair, CNC/carpentry, or healthcare first-aid & lab basics.',
            hi: 'इलेक्ट्रिकल/सोलर रिपेयर, मैकेनिकल काम या हेल्थकेयर फर्स्ट-एड व लैब बेसिक्स।',
            te: 'ఎలక్ట్రికల్/సోలార్ రిపేర్, మెకానికల్ పని లేదా హెల్త్‌కేర్/ల్యాబ్ బేసిక్స్.',
            ta: 'எலக்ட்ரிக்கல்/சோலார் பழுதுபார்ப்பு, மெக்கானிக்கல் அல்லது மருத்துவ ஆய்வக அடிப்படை.'
          },
          scores: { handsOn: 2, science: 1 }
        },
        {
          id: 'c',
          label: {
            en: 'Bookkeeping, Excel budgets, or pitching a product idea clearly.',
            hi: 'हिसाब-किताब, Excel बजट बनाना या किसी आइडिया को साफ तरीके से पेश करना।',
            te: 'ఖాతాల నిర్వహణ, Excel బడ్జెట్ లేదా ఒక ఐడియాను స్పష్టంగా ప్రెజెంట్ చేయడం.',
            ta: 'கணக்குப் பதிவியல், Excel பட்ஜெட் அல்லது ஒரு யோசனையைத் தெளிவாக விளக்குவது.'
          },
          scores: { business: 2 }
        }
      ]
    },
    {
      id: 'q11',
      prompt: {
        en: 'How do you feel about 2 years of heavy theory textbooks vs practical/applied learning?',
        hi: 'लगातार 2 साल भारी थ्योरी किताबें पढ़ने बनाम प्रैक्टिकल सीखने के बारे में आप कैसा महसूस करते हैं?',
        te: 'రెండేళ్లు భారీ థియరీ పుస్తకాలు చదవడం vs ప్రాక్టికల్‌గా నేర్చుకోవడం గురించి మీ అభిప్రాయం ఏమిటి?',
        ta: '2 ஆண்டுகள் கனமான தியரி புத்தகங்கள் படிப்பதை விட செய்முறைக் கற்றல் பற்றி எப்படி நினைக்கிறீர்கள்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'I do not mind deep theory if it explains how nature, maths, or medicine works.',
            hi: 'अगर उससे विज्ञान, गणित या शरीर की गहराई समझ आए, तो मुझे भारी थ्योरी से दिक्कत नहीं।',
            te: 'ప్రకృతి, గణితం లేదా వైద్యం లోతుగా అర్థమవుతుంటే థియరీ చదవడానికి నేను సిద్ధం.',
            ta: 'அறிவியல், கணிதம் அல்லது மருத்துவத்தை ஆழமாகப் புரிந்துகொள்ள தியரி படிக்கத் தயார்.'
          },
          scores: { science: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'I learn much faster when I can touch, build, test, or work on real-world tasks early.',
            hi: 'जब मैं हाथ से काम करके, बनाकर या असल दुनिया के काम से सीखता हूँ तो जल्दी समझ आता है।',
            te: 'చేతితో చేసి, పరీక్షించి, నిజ జీవిత పనుల ద్వారా నేర్చుకుంటే నాకు త్వరగా అర్థమవుతుంది.',
            ta: 'தொட்டு, செய்து, சோதித்து நிஜ உலகப் பணிகள் மூலம் கற்றால் எனக்கு வேகமாகப் புரியும்.'
          },
          scores: { handsOn: 2, technology: 1 }
        },
        {
          id: 'c',
          label: {
            en: 'I prefer a mix of real-world stories, numbers/money, communication, and projects.',
            hi: 'मुझे असल दुनिया की कहानियां, पैसे/व्यापार का हिसाब, संवाद और प्रोजेक्ट का मिश्रण पसंद है।',
            te: 'నిజ జీవిత ఉదాహరణలు, వ్యాపార లెక్కలు, కమ్యూనికేషన్ మరియు ప్రాజెక్టుల మిశ్రమం ఇష్టం.',
            ta: 'நிஜ உலகக் கதைகள், வணிகக் கணக்குகள், தகவல் தொடர்பு மற்றும் ப்ராஜெக்ட்கள் கலந்திருப்பது பிடிக்கும்.'
          },
          scores: { business: 1, creative: 1 }
        }
      ]
    },
    {
      id: 'q12',
      prompt: {
        en: 'Imagine yourself at age 22. Which workday sounds genuinely satisfying to you?',
        hi: '22 साल की उम्र में खुद की कल्पना करें। कौन सा काम का दिन आपको सच में संतोष देगा?',
        te: '22 ఏళ్ల వయసులో మీ పని దినం ఎలా ఉంటే మీకు నిజంగా సంతృప్తిగా ఉంటుంది?',
        ta: '22 வயதில் உங்களைக் கற்பனை செய்து பாருங்கள். எந்த வேலை நாள் உங்களுக்கு மனநிறைவைத் தரும்?'
      },
      options: [
        {
          id: 'a',
          label: {
            en: 'Building software, smart machines, or solving engineering/medical research problems.',
            hi: 'सॉफ्टवेयर, स्मार्ट मशीन बनाना या इंजीनियरिंग/मेडिकल रिसर्च की समस्याएं हल करना।',
            te: 'సాఫ్ట్‌వేర్, స్మార్ట్ యంత్రాలు నిర్మించడం లేదా ఇంజనీరింగ్/వైద్య సమస్యలు పరిష్కరించడం.',
            ta: 'மென்பொருள், இயந்திரங்கள் உருவாக்குவது அல்லது பொறியியல்/மருத்துவ ஆய்வுகள் செய்வது.'
          },
          scores: { technology: 1, science: 2 }
        },
        {
          id: 'b',
          label: {
            en: 'Advising businesses, managing finance/CA work, or growing my own enterprise.',
            hi: 'व्यापार को सलाह देना, फाइनेंस/CA संभालना या खुद का उद्यम बढ़ाना।',
            te: 'వ్యాపారాలకు సలహా ఇవ్వడం, ఫైనాన్స్/CA పని లేదా సొంత వ్యాపారాన్ని పెంచడం.',
            ta: 'வணிக ஆலோசனை, நிதி/CA பணி அல்லது சொந்தத் தொழிலை வளர்ப்பது.'
          },
          scores: { business: 2 }
        },
        {
          id: 'c',
          label: {
            en: 'Designing products/media, arguing legal cases, or running skilled technical workshops.',
            hi: 'प्रोडक्ट/मीडिया डिजाइन करना, कानूनी केस लड़ना या कुशल तकनीकी वर्कशॉप चलाना।',
            te: 'ప్రొడక్ట్స్/మీడియా డిజైన్ చేయడం, న్యాయ వాదనలు లేదా నైపుణ్య వర్క్‌షాప్ నడపడం.',
            ta: 'வடிவமைப்பு/ஊடகம், சட்ட வாதங்கள் அல்லது திறன்மிகு தொழில்நுட்பப் பணிமனை நடத்துவது.'
          },
          scores: { creative: 2, handsOn: 1 }
        }
      ]
    }
  ];

  // Candidate streams & pathways
export const STREAMS = [
    {
      id: 'pcm',
      isVocational: false,
      name: {
        en: 'Science — PCM / MPC (Physics, Chemistry, Maths)',
        hi: 'विज्ञान — PCM / MPC (भौतिकी, रसायन, गणित)',
        te: 'సైన్స్ — MPC / PCM (గణితం, భౌతిక, రసాయన శాస్త్రం)',
        ta: 'அறிவியல் — PCM / MPC (இயற்பியல், வேதியியல், கணிதம்)'
      },
      shortName: { en: 'Science (PCM / MPC)', hi: 'विज्ञान (PCM)', te: 'సైన్స్ (MPC)', ta: 'அறிவியல் (PCM)' },
      careers: {
        en: 'Software Engineer, Data Analyst, Mechanical/Civil Engineer, Architect (with NATA), Defence Officer (NDA), Economist/Actuary',
        hi: 'सॉफ्टवेयर इंजीनियर, डेटा विश्लेषक, मैकेनिकल/सिविल इंजीनियर, आर्किटेक्ट (NATA), NDA अधिकारी',
        te: 'సాఫ్ట్‌వేర్ ఇంజనీర్, డేటా అనలిస్ట్, సివిల్/మెకానికల్ ఇంజనీర్, ఆర్కిటెక్ట్ (NATA), NDA అధికారి',
        ta: 'மென்பொருள் பொறியாளர், டேட்டா அனலிஸ்ட், சிவில்/மெக்கானிக்கல் பொறியாளர், கட்டிடக் கலைஞர் (NATA), NDA'
      },
      pros: {
        en: 'Keeps almost all doors open (Engineering, Tech, Architecture, Defence, Finance, plus Commerce/Arts degrees later).',
        hi: 'लगभग हर रास्ता खुला रहता है (इंजीनियरिंग, टेक, आर्किटेक्चर, रक्षा, और बाद में कॉमर्स/आर्ट्स भी)।',
        te: 'దాదాపు అన్ని దారులు తెరిచి ఉంటాయి (ఇంజనీరింగ్, టెక్, ఆర్కిటెక్చర్, డిఫెన్స్, తర్వాత కామర్స్/ఆర్ట్స్ కూడా).',
        ta: 'பெரும்பாலான வாய்ப்புகள் திறந்திருக்கும் (பொறியியல், தொழில்நுட்பம், கட்டிடக்கலை, பாதுகாப்பு, வணிகம்).'
      },
      cons: {
        en: 'Heavy abstract Maths & Physics load; JEE/State CET coaching can be costly and stressful if Maths/Science basics are shaky.',
        hi: 'गणित और भौतिकी का सिलेबस काफी भारी है; यदि नींव कमजोर हो तो कोचिंग का दबाव और खर्च बढ़ सकता है।',
        te: 'గణితం, ఫిజిక్స్ లోడ్ ఎక్కువ; బేసిక్స్ బలహీనంగా ఉంటే JEE/CET ఒత్తిడి మరియు ఖర్చు పెరగవచ్చు.',
        ta: 'கணிதம் மற்றும் இயற்பியல் சுமை அதிகம்; அடிப்படை பலவீனமாக இருந்தால் பயிற்சி செலவும் அழுத்தமும் கூடும்.'
      },
      backup: {
        en: 'If JEE/State CET feels too intense, shift focus to CUET B.Sc (CS/Maths/Stats), BCA, or Lateral Entry after a Diploma without losing your path.',
        hi: 'अगर JEE/CET कठिन लगे, तो CUET के ज़रिए B.Sc (CS/Maths), BCA या राज्य विश्वविद्यालय की डिग्री सुरक्षित विकल्प हैं।',
        te: 'JEE/EAPCET ఒత్తిడిగా అనిపిస్తే CUET ద్వారా B.Sc (CS/Maths), BCA లేదా స్టేట్ డిగ్రీ మంచి బ్యాకప్.',
        ta: 'JEE/CET கடினமாகத் தெரிந்தால் CUET மூலம் B.Sc (CS/Maths), BCA ஆகியவை பாதுகாப்பான மாற்று வழிகள்.'
      }
    },
    {
      id: 'pcb',
      isVocational: false,
      name: {
        en: 'Science — PCB / BiPC (Physics, Chemistry, Biology)',
        hi: 'विज्ञान — PCB / BiPC (भौतिकी, रसायन, जीवविज्ञान)',
        te: 'సైన్స్ — BiPC / PCB (జీవ, భౌతిక, రసాయన శాస్త్రం)',
        ta: 'அறிவியல் — PCB / BiPC (இயற்பியல், வேதியியல், உயிரியல்)'
      },
      shortName: { en: 'Science (PCB / BiPC)', hi: 'विज्ञान (PCB)', te: 'సైన్స్ (BiPC)', ta: 'அறிவியல் (PCB)' },
      careers: {
        en: 'Doctor (MBBS/BDS/AYUSH), Pharmacist, Biotechnologist, Physiotherapist, Agriculture Scientist, Psychologist, Nursing',
        hi: 'डॉक्टर (MBBS/BDS/आयुष), फार्मासिस्ट, बायोटेक्नोलॉजी, फिजियोथेरेपी, कृषि वैज्ञानिक, नर्सिंग',
        te: 'డాక్టర్ (MBBS/BDS/ఆయుష్), ఫార్మసిస్ట్, బయోటెక్నాలజీ, ఫిజియోథెరపీ, అగ్రికల్చర్ సైన్స్, నర్సింగ్',
        ta: 'மருத்துவர் (MBBS/BDS/AYUSH), மருந்தாளர், பயோடெக்னாலஜி, பிசியோதெரபி, வேளாண் விஞ்ஞானி, செவிலியர்'
      },
      pros: {
        en: 'Direct path to healthcare, life sciences, agriculture, and allied medical fields with strong social impact.',
        hi: 'चिकित्सा, जीवन विज्ञान, कृषि और पैरामेडिकल क्षेत्रों का सीधा रास्ता।',
        te: 'వైద్యం, లైఫ్ సైన్సెస్, అగ్రికల్చర్ మరియు పారామెడికల్ రంగాలకు నేరుగా వెళ్లే మార్గం.',
        ta: 'மருத்துவம், உயிரியல், வேளாண்மை மற்றும் துணை மருத்துவத் துறைகளுக்கான நேரடிப் பாதை.'
      },
      cons: {
        en: 'Very high NEET competition for limited government MBBS seats; private medical fees are very high; drops standard engineering options unless Maths is kept.',
        hi: 'सरकारी MBBS सीटों के लिए NEET में बहुत कड़ी प्रतिस्पर्धा; प्राइवेट मेडिकल फीस बहुत महंगी है।',
        te: 'ప్రభుత్వ MBBS సీట్లకు NEET పోటీ చాలా ఎక్కువ; ప్రైవేట్ ఫీజులు చాలా భారం.',
        ta: 'அரசு MBBS இடங்களுக்கு NEET போட்டி மிக அதிகம்; தனியார் மருத்துவக் கட்டணம் மிகவும் அதிகம்.'
      },
      backup: {
        en: 'Keep Allied Health, B.Pharm, B.Sc Agriculture (via State CET/ICAR-CUET), Biotechnology, or B.Sc Nursing as high-demand, lower-cost alternatives to MBBS.',
        hi: 'MBBS के अलावा B.Pharm, B.Sc कृषि, बायोटेक्नोलॉजी, फिजियोथेरेपी और B.Sc नर्सिंग मजबूत व किफायती विकल्प हैं।',
        te: 'MBBS తో పాటు B.Pharm, B.Sc అగ్రికల్చర్, బయోటెక్నాలజీ, ఫిజియోథెరపీ మంచి తక్కువ ఖర్చు ప్రత్యామ్నాయాలు.',
        ta: 'MBBS-க்கு மாற்றாக B.Pharm, B.Sc வேளாண்மை, பயோடெக்னாலஜி, நர்சிங் ஆகியவை சிறந்த வாய்ப்புகள்.'
      }
    },
    {
      id: 'commerce',
      isVocational: false,
      name: {
        en: 'Commerce (Accountancy, Business, Economics + Maths/IP)',
        hi: 'कॉमर्स / वाणिज्य (लेखाशास्त्र, व्यवसाय, अर्थशास्त्र + गणित/IP)',
        te: 'కామర్స్ (అకౌంటెన్సీ, బిజినెస్, ఎకనామిక్స్ + గణితం/IP)',
        ta: 'வணிகவியல் (கணக்குப்பதிவியல், வணிகம், பொருளியல் + கணிதம்/IP)'
      },
      shortName: { en: 'Commerce', hi: 'कॉमर्स', te: 'కామర్స్', ta: 'வணிகவியல்' },
      careers: {
        en: 'Chartered Accountant (CA), Company Secretary, Financial Analyst, BBA/MBA Manager, FinTech/Business Analytics, Digital Marketing',
        hi: 'चार्टर्ड अकाउंटेंट (CA), कंपनी सेक्रेटरी, फाइनेंशियल एनालिस्ट, BBA/MBA, बिज़नेस एनालिटिक्स',
        te: 'చార్టర్డ్ అకౌంటెంట్ (CA), ఫైనాన్షియల్ అనలిస్ట్, BBA/MBA, బిజినెస్ అనలిటిక్స్, డిజిటల్ మార్కెటింగ్',
        ta: 'பட்டயக் கணக்காளர் (CA), நிதி ஆய்வாளர், BBA/MBA, பிசினஸ் அனலிட்டிக்ஸ், டிஜிட்டல் மார்க்கெட்டிங்'
      },
      pros: {
        en: 'Practical real-world money & business skills; works well at any budget level; leaves time for coding, tally, or entrepreneur projects.',
        hi: 'व्यापार और पैसे की व्यावहारिक समझ; हर बजट में किफायती; कोडिंग या साइड प्रोजेक्ट सीखने का समय मिलता है।',
        te: 'డబ్బు, వ్యాపార నైపుణ్యాలు త్వరగా వస్తాయి; అన్ని బడ్జెట్లకు సరిపోతుంది; కోడింగ్/ప్రాజెక్ట్స్ నేర్చుకునే సమయం ఉంటుంది.',
        ta: 'நடைமுறை வணிக, நிதித் திறன்கள் கிடைக்கும்; குறைந்த செலவில் படிக்கலாம்; கோடிங் போன்ற கூடுதல் திறன்களுக்கும் நேரம் இருக்கும்.'
      },
      cons: {
        en: 'Dropping Maths in Class 11–12 can block top Economics (Hons) or some analytical finance degrees — take Core or Applied Maths if possible.',
        hi: 'कक्षा 11-12 में गणित छोड़ने पर कुछ शीर्ष इकोनॉमिक्स या फाइनेंस डिग्री बंद हो सकती हैं — संभव हो तो Applied Maths लें।',
        te: '11-12లో గణితం వదిలేస్తే కొన్ని ఎకనామిక్స్/ఫైనాన్స్ డిగ్రీలు దొరకకపోవచ్చు — వీలైతే Applied Maths తీసుకోండి.',
        ta: '11-12இல் கணிதத்தை விட்டால் சில பொருளியல்/நிதிப் பட்டங்கள் கிடைக்காது — முடிந்தால் Applied Maths சேர்க்கவும்.'
      },
      backup: {
        en: 'Combine B.Com / BBA (via CUET or state universities) with practical skills like Excel, GST/Tally, or Data Analytics so you are job-ready even without clearing CA early.',
        hi: 'CUET/राज्य विश्वविद्यालय से B.Com/BBA के साथ Excel, GST/Tally या डेटा एनालिटिक्स सीखें ताकि CA के बिना भी मजबूत करियर बने।',
        te: 'B.Com/BBA తో పాటు Excel, GST లేదా డేటా అనలిటిక్స్ నేర్చుకుంటే CA క్లియర్ కాకపోయినా మంచి ఉద్యోగ అవకాశాలు ఉంటాయి.',
        ta: 'B.Com/BBA உடன் Excel, GST அல்லது டேட்டா அனலிட்டிக்ஸ் கற்றால் CA இல்லாமலும் வலுவான வேலை வாய்ப்பு கிடைக்கும்.'
      }
    },
    {
      id: 'humanities',
      isVocational: false,
      name: {
        en: 'Humanities / Arts (Economics, Pol. Sci, Psychology, Design/Law)',
        hi: 'मानविकी / आर्ट्स (अर्थशास्त्र, राजनीति विज्ञान, मनोविज्ञान, डिज़ाइन/लॉ)',
        te: 'హ్యుమానిటీస్ / ఆర్ట్స్ (ఎకనామిక్స్, పొలిటికల్ సైన్స్, సైకాలజీ, లా/డిజైన్)',
        ta: 'கலை / மானுடவியல் (பொருளியல், அரசியல், உளவியல், சட்டம்/வடிவமைப்பு)'
      },
      shortName: { en: 'Humanities / Arts', hi: 'मानविकी / आर्ट्स', te: 'ఆర్ట్స్ / హ్యుమానిటీస్', ta: 'கலைப் பிரிவு' },
      careers: {
        en: 'Lawyer (CLAT / 5-yr LLB), UI/UX or Product Designer (NID/UCEED), Psychologist, Civil Services (UPSC), Journalist, Public Policy',
        hi: 'वकील (CLAT / LLB), UI/UX या प्रोडक्ट डिज़ाइनर (NID/UCEED), मनोवैज्ञानिक, सिविल सेवा, पत्रकारिता',
        te: 'లాయర్ (CLAT / LLB), UI/UX లేదా ప్రొడక్ట్ డిజైనర్ (NID/UCEED), సైకాలజిస్ట్, సివిల్ సర్వీసెస్, జర్నలిజం',
        ta: 'வழக்கறிஞர் (CLAT / LLB), UI/UX வடிவமைப்பாளர் (NID/UCEED), உளவியலாளர், குடிமைப் பணி, இதழியல்'
      },
      pros: {
        en: 'Strongest base for Law, Design, Psychology, Media, and Government exams; lower coaching pressure and high creative freedom.',
        hi: 'कानून (CLAT), डिज़ाइन, मनोविज्ञान, मीडिया और सरकारी परीक्षाओं के लिए सबसे मजबूत आधार; कम रट्टा और अधिक रचनात्मकता।',
        te: 'లా (CLAT), డిజైన్, సైకాలజీ, మీడియా మరియు UPSC వంటి పరీక్షలకు బలమైన పునాది; ఒత్తిడి తక్కువ.',
        ta: 'சட்டம் (CLAT), வடிவமைப்பு, உளவியல், ஊடகம் மற்றும் அரசுத் தேர்வுகளுக்குச் சிறந்த அடித்தளம்.'
      },
      cons: {
        en: 'Can face unfair social bias at home ("only low-scorers take Arts"); needs clear focus on a skill or entrance like CLAT/CUET/Design.',
        hi: 'अक्सर परिवार में गलत धारणा होती है; इसलिए पहले दिन से CLAT, CUET या डिज़ाइन पोर्टफोलियो जैसे स्पष्ट लक्ष्य रखना ज़रूरी है।',
        te: 'కుటుంబంలో అపోహలు ఉండవచ్చు; కాబట్టి మొదటి నుండే CLAT, CUET లేదా డిజైన్ పోర్ట్‌ఫోలియో లాంటి స్పష్టమైన లక్ష్యం ఉండాలి.',
        ta: 'வீட்டில் தவறான எண்ணங்கள் இருக்கலாம்; எனவே CLAT, CUET அல்லது வடிவமைப்புப் பயிற்சி போன்ற தெளிவான இலக்கு அவசியம்.'
      },
      backup: {
        en: 'Use CUET UG to target Central/State University BA (Hons) in Economics, Psychology, or Journalism, paired with a digital skill like UX Design or Content.',
        hi: 'CUET के ज़रिए केंद्रीय/राज्य विश्वविद्यालय से BA (Economics/Psychology) करें और साथ में UX डिज़ाइन या कम्युनिकेशन कौशल जोड़ें।',
        te: 'CUET ద్వారా సెంట్రల్/స్టేట్ యూనివర్సిటీలో BA (Economics/Psychology) చేస్తూ UX డిజైన్ లేదా కంటెంట్ స్కిల్స్ నేర్చుకోవచ్చు.',
        ta: 'CUET மூலம் மத்திய/மாநிலப் பல்கலைக்கழகத்தில் BA (பொருளியல்/உளவியல்) படித்து UX வடிவமைப்புத் திறனைச் சேர்க்கலாம்.'
      }
    },
    {
      id: 'polytechnic',
      isVocational: true,
      name: {
        en: 'Polytechnic Engineering Diploma (3 Years after Class 10)',
        hi: 'पॉलिटेक्निक इंजीनियरिंग डिप्लोमा (कक्षा 10 के बाद 3 वर्ष)',
        te: 'పాలిటెక్నిక్ ఇంజనీరింగ్ డిప్లొమా (10వ తరగతి తర్వాత 3 ఏళ్లు)',
        ta: 'பாலிடெக்னிக் பொறியியல் டிப்ளமோ (10-ஆம் வகுப்புக்குப் பின் 3 ஆண்டுகள்)'
      },
      shortName: { en: 'Polytechnic Diploma', hi: 'पॉलिटेक्निक डिप्लोमा', te: 'పాలిటెక్నిక్ డిప్లొమా', ta: 'பாலிடெக்னிக் டிப்ளமோ' },
      careers: {
        en: 'Junior Engineer (Govt/PSU/Railways), Diploma Technician (CS/ECE/Mech/Civil), B.Tech 2nd-Year Lateral Entry, Automation Tech',
        hi: 'जूनियर इंजीनियर (रेलवे/PSU), CS/मैकेनिकल/इलेक्ट्रिकल तकनीशियन, बाद में B.Tech सीधे दूसरे वर्ष में प्रवेश',
        te: 'జూనియర్ ఇంజనీర్ (రైల్వే/PSU), CS/మెకానికల్/ఎలక్ట్రికల్ టెక్నీషియన్, తర్వాత B.Tech 2వ సంవత్సరంలో నేరుగా ప్రవేశం',
        ta: 'இளநிலை பொறியாளர் (ரயில்வே/PSU), தொழில்நுட்ப வல்லுநர், பின்னர் B.Tech 2-ஆம் ஆண்டில் நேரடிச் சேர்க்கை'
      },
      pros: {
        en: 'Very affordable government polytechnic fees; hands-on lab/workshop learning right after Class 10; skip Class 12 JEE stress and still enter B.Tech 2nd year later via lateral entry.',
        hi: 'सरकारी पॉलिटेक्निक की फीस बहुत कम; 10वीं के तुरंत बाद प्रैक्टिकल इंजीनियरिंग; बिना JEE दबाव के बाद में B.Tech दूसरे वर्ष में लेटरल एंट्री संभव।',
        te: 'ప్రభుత్వ పాలిటెక్నిక్ ఫీజు చాలా తక్కువ; 10వ తరగతి తర్వాత నేరుగా ప్రాక్టికల్ ఇంజనీరింగ్; JEE లేకుండా తర్వాత B.Tech 2వ ఏడాదిలోకి వెళ్ళవచ్చు.',
        ta: 'அரசு பாலிடெக்னிக் கட்டணம் மிகக் குறைவு; 10-க்குப் பின் நேரடி செய்முறைப் பொறியியல்; JEE இல்லாமல் B.Tech 2-ஆம் ஆண்டில் சேரலாம்.'
      },
      cons: {
        en: 'Campus placements after diploma alone often have modest starting pay; switching to non-engineering degrees (like MBBS or CA) becomes harder later.',
        hi: 'केवल डिप्लोमा के बाद शुरुआती सैलरी मध्यम हो सकती है; मेडिकल या कॉमर्स जैसे बिल्कुल अलग क्षेत्रों में जाना कठिन होता है।',
        te: 'డిప్లొమా తర్వాత వెంటనే వచ్చే ప్రారంభ జీతం తక్కువగా ఉండవచ్చు; వైద్యం లేదా కామర్స్ వైపు మారడం కష్టం.',
        ta: 'டிப்ளமோவுக்குப் பின் தொடக்கச் சம்பளம் மிதமாக இருக்கலாம்; மருத்துவம் அல்லது வணிகவியலுக்கு மாறுவது கடினம்.'
      },
      backup: {
        en: 'After completing the 3-year Diploma, appear for your state Lateral Entry CET (e.g. ECET/LEET) to join B.Tech 2nd year, or apply for Govt JE & PSU apprenticeships.',
        hi: '3 साल का डिप्लोमा पूरा करके राज्य की लेटरल एंट्री परीक्षा (LEET/ECET) से B.Tech दूसरे वर्ष में जाएं या सरकारी JE की तैयारी करें।',
        te: '3 ఏళ్ల డిప్లొమా తర్వాత ECET/LEET ద్వారా B.Tech 2వ సంవత్సరంలో చేరవచ్చు లేదా ప్రభుత్వ JE పరీక్షలు రాయవచ్చు.',
        ta: '3 ஆண்டு டிப்ளமோவுக்குப் பின் நேரடி B.Tech சேர்க்கை அல்லது அரசு JE, PSU பயிற்சிக்கு விண்ணப்பிக்கலாம்.'
      }
    },
    {
      id: 'iti_vocational',
      isVocational: true,
      name: {
        en: 'ITI / Vocational & NAPS Apprenticeship Track (1–2 Years)',
        hi: 'ITI / व्यावसायिक और अप्रेंटिसशिप मार्ग (1–2 वर्ष)',
        te: 'ITI / వొకేషనల్ & అప్రెంటిస్‌షిప్ మార్గం (1–2 ఏళ్లు)',
        ta: 'ITI / தொழிற்கல்வி & பயிற்சிப் பாதை (1–2 ஆண்டுகள்)'
      },
      shortName: { en: 'ITI / Vocational Skill Track', hi: 'ITI / कौशल मार्ग', te: 'ITI / వృత్తి విద్యా మార్గం', ta: 'ITI / தொழிற்கல்வி' },
      careers: {
        en: 'Electrician / Solar Technician, Fitter / CNC Machinist, Computer Operator (COPA), Automobile / EV Service Tech, Lab/Healthcare Assistant',
        hi: 'इलेक्ट्रीशियन / सोलर तकनीशियन, फिटर / CNC मशीनिस्ट, COPA कंप्यूटर ऑपरेटर, EV सर्विस टेक, लैब असिस्टेंट',
        te: 'ఎలక్ట్రీషియన్ / సోలార్ టెక్నీషియన్, ఫిట్టర్ / CNC, COPA కంప్యూటర్ ఆపరేటర్, EV సర్వీస్ టెక్, ల్యాబ్ అసిస్టెంట్',
        ta: 'எலக்ட்ரீஷியன் / சோலார் தொழில்நுட்பர், CNC இயந்திரவியலாளர், COPA கணினி, EV சர்வீஸ், ஆய்வக உதவியாளர்'
      },
      pros: {
        en: 'Fastest route to earning locally (1–2 years); near-zero tuition in Govt ITIs; paid apprenticeship via NAPS; avoids heavy bookish exams.',
        hi: 'सबसे जल्दी स्थानीय स्तर पर कमाई शुरू करने का रास्ता; सरकारी ITI में बहुत कम फीस; NAPS से स्टाइपेंड वाली अप्रेंटिसशिप।',
        te: '1–2 ఏళ్లలోనే స్థానికంగా సంపాదనకు వేగవంతమైన మార్గం; ప్రభుత్వ ITI లో అతి తక్కువ ఖర్చు; NAPS అప్రెంటిస్‌షిప్.',
        ta: '1–2 ஆண்டுகளில் சொந்த ஊரிலேயே வருமானம் ஈட்ட விரைவான வழி; அரசு ITI-இல் மிகக் குறைந்த கட்டணம்; NAPS ஊக்கத்தொகை.'
      },
      cons: {
        en: 'Lower initial desk-job prestige; without further bridge courses (like NIOS Class 12 or Polytechnic lateral entry), university degree options take extra steps.',
        hi: 'शुरू में डेस्क-जॉब जैसा सामाजिक दर्जा कम माना जाता है; आगे डिग्री के लिए NIOS 12वीं या पॉलिटेक्निक ब्रिज कोर्स की ज़रूरत होगी।',
        te: 'ప్రారంభంలో ఆఫీస్ ఉద్యోగం లాంటి గుర్తింపు తక్కువగా భావించవచ్చు; డిగ్రీకి NIOS 12వ తరగతి లేదా పాలిటెక్నిక్ బ్రిడ్జ్ కోర్సు అవసరం.',
        ta: 'தொடக்கத்தில் அலுவலக வேலை போன்ற மதிப்பு குறைவாகக் கருதப்படலாம்; பட்டப்படிப்பிற்கு NIOS 12 அல்லது பாலிடெக்னிக் தேவைப்படும்.'
      },
      backup: {
        en: 'ITI graduates can enter Polytechnic 2nd year in many states OR finish Class 12 via NIOS while earning through a paid NAPS apprenticeship.',
        hi: 'ITI के बाद कई राज्यों में पॉलिटेक्निक के दूसरे वर्ष में प्रवेश मिल सकता है, या कमाते हुए NIOS से 12वीं पूरी कर सकते हैं।',
        te: 'ITI తర్వాత పలు రాష్ట్రాల్లో పాలిటెక్నిక్ 2వ సంవత్సరంలో చేరవచ్చు లేదా NAPS స్టైపెండ్‌తో పాటు NIOS 12వ తరగతి పూర్తి చేయవచ్చు.',
        ta: 'ITI முடித்தபின் பல மாநிலங்களில் பாலிடெக்னிக் 2-ஆம் ஆண்டில் சேரலாம் அல்லது NAPS பயிற்சியுடன் NIOS 12 முடிக்கலாம்.'
      }
    }
  ];

  // Deadlines & Scholarships catalog (never guaranteed dates; always includes official-website reminder)
export const DEADLINES = [
    {
      id: 'jee_main',
      type: 'exam',
      streams: ['pcm'],
      states: ['ALL'],
      title: {
        en: 'JEE Main (Session 1 & 2 — Engineering / B.Arch)',
        hi: 'JEE Main (सत्र 1 व 2 — इंजीनियरिंग / B.Arch)',
        te: 'JEE Main (సెషన్ 1 & 2 — ఇంజనీరింగ్)',
        ta: 'JEE Main (அமர்வு 1 & 2 — பொறியியல்)'
      },
      prepBy: {
        en: 'Class 11 Term 1 (May–Jun) for steady pace; mock focus by Class 12 Jul',
        hi: 'कक्षा 11 टर्म 1 (मई-जून) से नियमित अभ्यास; कक्षा 12 जुलाई से मॉक टेस्ट',
        te: '11వ తరగతి టర్మ్ 1 (మే-జూన్) నుండి నెమ్మదిగా; 12వ తరగతి జూలై నుండి మాక్ టెస్ట్స్',
        ta: '11-ஆம் வகுப்பு பருவம் 1 (மே-ஜூன்) முதல் அடிப்படை; 12-ஆம் வகுப்பு ஜூலை முதல் மாதிரித் தேர்வு'
      },
      window: {
        en: 'Usually Oct–Nov (Session 1) & Feb (Session 2) in Class 12',
        hi: 'आमतौर पर कक्षा 12 में अक्टूबर-नवंबर (सत्र 1) और फरवरी (सत्र 2)',
        te: 'సాధారణంగా 12వ తరగతిలో అక్టోబర్-నవంబర్ & ఫిబ్రవరి',
        ta: 'பொதுவாக 12-ஆம் வகுப்பில் அக்-நவம்பர் & பிப்ரவரி'
      },
      portal: 'jeemain.nta.nic.in'
    },
    {
      id: 'neet_ug',
      type: 'exam',
      streams: ['pcb'],
      states: ['ALL'],
      title: {
        en: 'NEET UG (MBBS / BDS / AYUSH / B.Sc Nursing)',
        hi: 'NEET UG (MBBS / BDS / आयुष / नर्सिंग)',
        te: 'NEET UG (MBBS / BDS / ఆయుష్ / నర్సింగ్)',
        ta: 'NEET UG (MBBS / BDS / ஆயுஷ் / நர்சிங்)'
      },
      prepBy: {
        en: 'Class 11 Term 1 (NCERT Biology line-by-line from month 1)',
        hi: 'कक्षा 11 टर्म 1 से (पहले महीने से NCERT जीवविज्ञान)',
        te: '11వ తరగతి టర్మ్ 1 నుండి (NCERT బయాలజీ మొదటి నుండే)',
        ta: '11-ஆம் வகுப்பு பருவம் 1 முதல் (NCERT உயிரியல் முதல் மாதத்திலிருந்தே)'
      },
      window: {
        en: 'Usually Feb–Mar of Class 12; Exam around May',
        hi: 'आमतौर पर कक्षा 12 में फरवरी-मार्च; परीक्षा मई के आसपास',
        te: 'సాధారణంగా 12వ తరగతిలో ఫిబ్రవరి-మార్చి; పరీక్ష మే నెలలో',
        ta: 'பொதுவாக 12-ஆம் வகுப்பில் பிப்-மார்ச்; தேர்வு மே மாதம்'
      },
      portal: 'neet.nta.nic.in'
    },
    {
      id: 'cuet_ug',
      type: 'exam',
      streams: ['pcm', 'pcb', 'commerce', 'humanities'],
      states: ['ALL'],
      title: {
        en: 'CUET UG (Central & State Universities — BA, B.Com, B.Sc, BBA)',
        hi: 'CUET UG (केंद्रीय व राज्य विश्वविद्यालय — BA, B.Com, B.Sc)',
        te: 'CUET UG (సెంట్రల్ & స్టేట్ యూనివర్సిటీ డిగ్రీలు)',
        ta: 'CUET UG (மத்திய & மாநிலப் பல்கலைக்கழகப் பட்டங்கள்)'
      },
      prepBy: {
        en: 'Class 12 Term 1 (Aug–Sep) — aligns directly with Class 12 NCERT',
        hi: 'कक्षा 12 टर्म 1 (अगस्त-सितंबर) — सीधे कक्षा 12 NCERT पर आधारित',
        te: '12వ తరగతి టర్మ్ 1 (ఆగస్టు-సెప్టెంబర్) — NCERT సిలబస్‌తోనే',
        ta: '12-ஆம் வகுப்பு பருவம் 1 (ஆக-செப்) — NCERT பாடத்திட்டத்துடன் இணைந்தது'
      },
      window: {
        en: 'Usually Feb–Mar of Class 12; Exam around May',
        hi: 'आमतौर पर कक्षा 12 में फरवरी-मार्च; परीक्षा मई में',
        te: 'సాధారణంగా 12వ తరగతిలో ఫిబ్రవరి-మార్చి; పరీక్ష మే నెలలో',
        ta: 'பொதுவாக 12-ஆம் வகுப்பில் பிப்-மார்ச்; தேர்வு மே மாதம்'
      },
      portal: 'cuet.nta.nic.in'
    },
    {
      id: 'clat',
      type: 'exam',
      streams: ['humanities', 'commerce'],
      states: ['ALL'],
      title: {
        en: 'CLAT (5-Year Integrated Law at NLUs)',
        hi: 'CLAT (NLUs में 5-वर्षीय लॉ कोर्स)',
        te: 'CLAT (NLU లలో 5-ఏళ్ల లా కోర్సు)',
        ta: 'CLAT (NLU சட்டப் பல்கலைக்கழக 5-ஆண்டுப் படிப்பு)'
      },
      prepBy: {
        en: 'Class 11 Term 2 (Oct) — daily reading comprehension & legal reasoning',
        hi: 'कक्षा 11 टर्म 2 (अक्टूबर) — रोज़ रीडिंग और लीगल रीज़निंग अभ्यास',
        te: '11వ తరగతి టర్మ్ 2 (అక్టోబర్) — రీడింగ్ మరియు లీగల్ రీజనింగ్',
        ta: '11-ஆம் வகுப்பு பருவம் 2 (அக்) — வாசிப்பு & சட்டத் தர்க்கப் பயிற்சி'
      },
      window: {
        en: 'Usually Jul–Oct of Class 12; Exam in early Dec of Class 12',
        hi: 'आमतौर पर कक्षा 12 में जुलाई-अक्टूबर; परीक्षा दिसंबर में',
        te: 'సాధారణంగా 12వ తరగతిలో జులై-అక్టోబర్; పరీక్ష డిసెంబర్‌లో',
        ta: 'பொதுவாக 12-ஆம் வகுப்பில் ஜூலை-அக்; தேர்வு டிசம்பரில்'
      },
      portal: 'consortiumofnlus.ac.in'
    },
    {
      id: 'nata',
      type: 'exam',
      streams: ['pcm', 'humanities'],
      states: ['ALL'],
      title: {
        en: 'NATA (Architecture Aptitude — needs PCM in Class 12)',
        hi: 'NATA (आर्किटेक्चर — कक्षा 12 में PCM आवश्यक)',
        te: 'NATA (ఆర్కిటెక్చర్ — 12వ తరగతిలో PCM అవసరం)',
        ta: 'NATA (கட்டிடக்கலை — 12-ஆம் வகுப்பில் PCM அவசியம்)'
      },
      prepBy: {
        en: 'Class 11 Term 2 (Nov) — sketching, perspective & spatial aptitude',
        hi: 'कक्षा 11 टर्म 2 (नवंबर) — स्केचिंग और डिज़ाइन अभ्यास',
        te: '11వ తరగతి టర్మ్ 2 (నవంబర్) — స్కెచింగ్ & డిజైన్ ప్రాక్టీస్',
        ta: '11-ஆம் வகுப்பு பருவம் 2 (நவ) — ஓவியம் & வடிவமைப்புப் பயிற்சி'
      },
      window: {
        en: 'Usually Mar–Jun of Class 12',
        hi: 'आमतौर पर कक्षा 12 में मार्च-जून',
        te: 'సాధారణంగా 12వ తరగతిలో మార్చి-జూన్',
        ta: 'பொதுவாக 12-ஆம் வகுப்பில் மார்ச்-ஜூன்'
      },
      portal: 'nata.in'
    },
    {
      id: 'nda',
      type: 'exam',
      streams: ['pcm', 'commerce', 'humanities'],
      states: ['ALL'],
      title: {
        en: 'UPSC NDA (National Defence Academy — Air Force/Navy require PCM)',
        hi: 'UPSC NDA (रक्षा अकादमी — वायु/नौसेना के लिए PCM आवश्यक)',
        te: 'UPSC NDA (డిఫెన్స్ అకాడమీ — ఎయిర్/నేవీకి PCM అవసరం)',
        ta: 'UPSC NDA (தேசிய பாதுகாப்பு அகாடமி)'
      },
      prepBy: {
        en: 'Class 11 Term 2 (Dec) — Maths speed + General Ability + fitness',
        hi: 'कक्षा 11 टर्म 2 (दिसंबर) — गणित, सामान्य ज्ञान और फिटनेस',
        te: '11వ తరగతి టర్మ్ 2 (డిసెంబర్) — గణితం, GK & ఫిట్‌నెస్',
        ta: '11-ஆம் வகுப்பு பருவம் 2 (டிச) — கணிதம், பொது அறிவு & உடற்தகுதி'
      },
      window: {
        en: 'Twice a year: Dec–Jan (NDA I) & May–Jun (NDA II) in Class 12',
        hi: 'साल में दो बार: दिसंबर-जनवरी और मई-जून',
        te: 'ఏడాదికి రెండుసార్లు: డిసెంబర్-జనవరి & మే-జూన్',
        ta: 'ஆண்டுக்கு இருமுறை: டிச-ஜன & மே-ஜூன்'
      },
      portal: 'upsc.gov.in'
    },
    {
      id: 'state_cet',
      type: 'exam',
      streams: ['pcm', 'pcb'],
      states: ['MH', 'TS', 'AP', 'KA', 'WB', 'GJ', 'KL', 'TN', 'DL', 'UP', 'RJ', 'BR', 'OTHER'],
      dynamicStateExam: 'engExam',
      title: {
        en: '{stateExam} (State Engineering / Pharmacy / Agri Entrance)',
        hi: '{stateExam} (राज्य इंजीनियरिंग / फार्मेसी / कृषि प्रवेश)',
        te: '{stateExam} (రాష్ట్ర ఇంజనీరింగ్ / ఫార్మసీ / అగ్రికల్చర్ ప్రవేశం)',
        ta: '{stateExam} (மாநில பொறியியல் / மருந்தியல் / வேளாண் சேர்க்கை)'
      },
      prepBy: {
        en: 'Class 11 Term 2 (Jan) — focus on State/NCERT textbook speed & accuracy',
        hi: 'कक्षा 11 टर्म 2 (जनवरी) — राज्य/NCERT किताबों की गति और सटीकता',
        te: '11వ తరగతి టర్మ్ 2 (జనవరి) — స్టేట్/NCERT పుస్తకాలపై పట్టు',
        ta: '11-ஆம் வகுப்பு பருவம் 2 (ஜன) — மாநில/NCERT பாடநூல் பயிற்சி'
      },
      window: {
        en: 'Usually Feb–Apr of Class 12',
        hi: 'आमतौर पर कक्षा 12 में फरवरी-अप्रैल',
        te: 'సాధారణంగా 12వ తరగతిలో ఫిబ్రవరి-ఏప్రిల్',
        ta: 'பொதுவாக 12-ஆம் வகுப்பில் பிப்-ஏப்ரல்'
      },
      portal: 'State CET Cell / Higher Education Portal'
    },
    {
      id: 'state_poly',
      type: 'exam',
      streams: ['polytechnic', 'iti_vocational', 'pcm'],
      states: ['MH', 'TS', 'AP', 'KA', 'WB', 'GJ', 'KL', 'TN', 'DL', 'UP', 'RJ', 'BR', 'OTHER'],
      dynamicStateExam: 'polyExam',
      title: {
        en: '{polyExam} (Immediately after Class 10)',
        hi: '{polyExam} (कक्षा 10 के तुरंत बाद)',
        te: '{polyExam} (10వ తరగతి వెంటనే)',
        ta: '{polyExam} (10-ஆம் வகுப்பு முடிந்த உடனே)'
      },
      prepBy: {
        en: 'Immediately after Class 10 board exams (Mar–Apr revision of Class 10 Maths & Science)',
        hi: 'कक्षा 10 बोर्ड परीक्षा के तुरंत बाद (मार्च-अप्रैल में 10वीं गणित व विज्ञान दोहराएं)',
        te: '10వ తరగతి పరీక్షల వెంటనే (మార్చి-ఏప్రిల్‌లో 10వ తరగతి గణితం, సైన్స్ రివిజన్)',
        ta: '10-ஆம் வகுப்புத் தேர்வு முடிந்த உடனே (மார்ச்-ஏப்ரல் திருப்புதல்)'
      },
      window: {
        en: 'Usually Mar–Jun right after Class 10',
        hi: 'आमतौर पर कक्षा 10 के तुरंत बाद मार्च-जून',
        te: 'సాధారణంగా 10వ తరగతి తర్వాత మార్చి-జూన్',
        ta: 'பொதுவாக 10-ஆம் வகுப்புக்குப் பின் மார்ச்-ஜூன்'
      },
      portal: 'State DTE / Polytechnic Admission Portal'
    },
    {
      id: 'iti_naps',
      type: 'exam',
      streams: ['iti_vocational', 'polytechnic'],
      states: ['ALL'],
      title: {
        en: 'Govt ITI Admission & NAPS Apprenticeship Registration',
        hi: 'सरकारी ITI प्रवेश और NAPS अप्रेंटिसशिप पंजीकरण',
        te: 'ప్రభుత్వ ITI అడ్మిషన్ & NAPS అప్రెంటిస్‌షిప్ రిజిస్ట్రేషన్',
        ta: 'அரசு ITI சேர்க்கை & NAPS பயிற்சிப் பதிவு'
      },
      prepBy: {
        en: 'Right after Class 10 result — keep Aadhaar, Class 10 marksheet & bank details ready',
        hi: 'कक्षा 10 के रिजल्ट के तुरंत बाद — आधार, मार्कशीट और बैंक विवरण तैयार रखें',
        te: '10వ తరగతి ఫలితాల వెంటనే — ఆధార్, మార్క్‌షీట్, బ్యాంక్ వివరాలు సిద్ధం చేయండి',
        ta: '10-ஆம் வகுப்பு முடிவுக்குப் பின் — ஆதார், மதிப்பெண் பட்டியல், வங்கி விவரம் தயாராக வைக்கவும்'
      },
      window: {
        en: 'Usually May–Aug every year (State DGT / ITI portal)',
        hi: 'आमतौर पर हर साल मई-अगस्त (राज्य ITI पोर्टल)',
        te: 'సాధారణంగా ప్రతి ఏటా మే-ఆగస్టు (రాష్ట్ర ITI పోర్టల్)',
        ta: 'பொதுவாக மே-ஆகஸ்ட் (மாநில ITI இணையதளம்)'
      },
      portal: 'ncvtmis.gov.in / apprenticeshipindia.gov.in'
    },
    {
      id: 'nsp_scholarship',
      type: 'scholarship',
      streams: ['pcm', 'pcb', 'commerce', 'humanities', 'polytechnic', 'iti_vocational'],
      states: ['ALL'],
      budgets: ['low', 'medium'],
      title: {
        en: 'National Scholarship Portal (NSP) — Pre/Post-Matric & Pragati/Saksham',
        hi: 'राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) — पोस्ट-मैट्रिक व प्रगति/सक्षम',
        te: 'నేషనల్ స్కాలర్‌షిప్ పోర్టల్ (NSP) — పోస్ట్-మెట్రిక్ & ప్రగతి',
        ta: 'தேசிய கல்வி உதவித்தொகை தளம் (NSP) — போஸ்ட்-மெட்ரிக் & பிரகதி'
      },
      prepBy: {
        en: 'Class 11 admission month (Jun–Jul) — arrange income, bonafide & Aadhaar-seeded bank account',
        hi: 'कक्षा 11 दाखिले के महीने (जून-जुलाई) में — आय प्रमाण पत्र, बोनाफाइड व बैंक खाता तैयार रखें',
        te: '11వ తరగతి ప్రవేశ సమయంలో (జూన్-జులై) — ఆదాయ ధృవీకరణ, బోనఫైడ్ సిద్ధం చేయండి',
        ta: '11-ஆம் வகுப்பு சேர்க்கை மாதத்தில் (ஜூன்-ஜூலை) — வருமானச் சான்றிதழ், வங்கி கணக்கு தயாராக்கவும்'
      },
      window: {
        en: 'Usually Aug–Nov each academic year',
        hi: 'आमतौर पर हर शैक्षणिक वर्ष में अगस्त-नवंबर',
        te: 'సాధారణంగా ప్రతి ఏటా ఆగస్టు-నవంబర్',
        ta: 'பொதுவாக ஒவ்வொரு ஆண்டும் ஆகஸ்ட்-நவம்பர்'
      },
      portal: 'scholarships.gov.in'
    },
    {
      id: 'state_scholarship',
      type: 'scholarship',
      streams: ['pcm', 'pcb', 'commerce', 'humanities', 'polytechnic', 'iti_vocational'],
      states: ['MH', 'TS', 'AP', 'KA', 'WB', 'GJ', 'KL', 'TN', 'DL', 'UP', 'RJ', 'BR', 'OTHER'],
      dynamicStateExam: 'scholarship',
      budgets: ['low', 'medium'],
      title: {
        en: '{scholarship} (State Tuition & Maintenance Support)',
        hi: '{scholarship} (राज्य शुल्क व छात्रवृत्ति सहायता)',
        te: '{scholarship} (రాష్ట్ర ఫీజు రీయింబర్స్‌మెంట్ / స్కాలర్‌షిప్)',
        ta: '{scholarship} (மாநில கல்வி உதவித்தொகை)'
      },
      prepBy: {
        en: 'Start gathering domicile, income & caste/EWS certificates in May–Jul before Class 11/Diploma admission',
        hi: 'मई-जुलाई में निवास, आय और श्रेणी प्रमाणपत्र तैयार कर लें',
        te: 'మే-జులైలో నివాస, ఆదాయ ధృవీకరణ పత్రాలు సిద్ధం చేయండి',
        ta: 'மே-ஜூலையில் இருப்பிட, வருமானச் சான்றிதழ்களைத் தயாராக வைக்கவும்'
      },
      window: {
        en: 'Usually Jul–Dec (varies by state portal)',
        hi: 'आमतौर पर जुलाई-दिसंबर (राज्य पोर्टल के अनुसार)',
        te: 'సాధారణంగా జులై-డిసెంబర్ (రాష్ట్ర పోర్టల్ ప్రకారం)',
        ta: 'பொதுவாக ஜூலை-டிசம்பர் (மாநில இணையதளம் படி)'
      },
      portal: 'Official State Scholarship Portal'
    },
    {
      id: 'board_cbse_reg',
      type: 'exam',
      streams: ['pcm', 'pcb', 'commerce', 'humanities'],
      boards: ['CBSE', 'ICSE', 'State'],
      states: ['ALL'],
      title: {
        en: '{board} Class 11 Subject Registration & Subject-Change Window',
        hi: '{board} कक्षा 11 विषय पंजीकरण व विषय-बदलाव अवधि',
        te: '{board} 11వ తరగతి సబ్జెక్ట్ రిజిస్ట్రేషన్ & మార్పు గడువు',
        ta: '{board} 11-ஆம் வகுப்பு பாடப் பதிவு & மாற்றக் காலம்'
      },
      prepBy: {
        en: 'First 6 weeks of Class 11 (Jun–Jul) — test subject comfort before school locks LOC/registration',
        hi: 'कक्षा 11 के पहले 6 सप्ताह (जून-जुलाई) — स्कूल पंजीकरण लॉक होने से पहले विषय जांच लें',
        te: '11వ తరగతి మొదటి 6 వారాలు (జూన్-జులై) — రిజిస్ట్రేషన్ లాక్ కాకముందే సబ్జెక్టులు సరిచూసుకోండి',
        ta: '11-ஆம் வகுப்பு முதல் 6 வாரங்கள் (ஜூன்-ஜூலை) — பதிவு முடிவதற்குள் பாடத் தேர்வை உறுதிப்படுத்தவும்'
      },
      window: {
        en: 'Usually Aug–Oct of Class 11 via your school',
        hi: 'आमतौर पर कक्षा 11 में अगस्त-अक्टूबर (स्कूल के माध्यम से)',
        te: 'సాధారణంగా 11వ తరగతిలో ఆగస్టు-అక్టోబర్ (స్కూల్ ద్వారా)',
        ta: 'பொதுவாக 11-ஆம் வகுப்பில் ஆகஸ்ட்-அக்டோபர் (பள்ளி வழியாக)'
      },
      portal: 'School Academic Office / Board Circulars'
    },
    {
      id: 'atl_hackathon',
      type: 'hackathon',
      streams: ['pcm', 'pcb', 'commerce', 'humanities', 'polytechnic'],
      states: ['ALL'],
      title: {
        en: 'ATL Marathon & CBSE / State Youth Innovation Hackathon (Classes 6–12)',
        hi: 'ATL मैराथन व CBSE / राज्य युवा नवाचार हैकाथॉन (कक्षा 6–12)',
        te: 'ATL మారథాన్ & CBSE / రాష్ట్ర యూత్ ఇన్నోవేషన్ హ్యాకథాన్ (6–12 తరగతులు)',
        ta: 'ATL மாரத்தான் & CBSE / மாநில இளைஞர் புதுமை ஹேக்கத்தான் (வகுப்பு 6–12)'
      },
      prepBy: {
        en: 'Start in Class 11 Term 1 (Jul–Aug) — form a 2–3 student team and build a working social-tech or science prototype',
        hi: 'कक्षा 11 टर्म 1 (जुलाई-अगस्त) — 2-3 छात्रों की टीम बनाकर एक कार्यशील प्रोटोटाइप या ऐप तैयार करें',
        te: '11వ తరగతి టర్మ్ 1 (జులై-ఆగస్టు) — 2–3 విద్యార్థుల టీమ్‌తో చిన్న వర్కింగ్ ప్రోటోటైప్ రూపొందించండి',
        ta: '11-ஆம் வகுப்பு பருவம் 1 (ஜூலை-ஆக) — 2–3 மாணவர் குழுவாக ஒரு சிறிய முன்மாதிரி உருவாக்குங்கள்'
      },
      window: {
        en: 'Usually Sep–Dec every academic year (NITI Aayog AIM / CBSE)',
        hi: 'आमतौर पर हर शैक्षणिक वर्ष में सितंबर-दिसंबर (नीति आयोग AIM / CBSE)',
        te: 'సాధారణంగా ప్రతి ఏటా సెప్టెంబర్-డిసెంబర్ (NITI ఆయోగ్ AIM / CBSE)',
        ta: 'பொதுவாக ஒவ்வொரு ஆண்டும் செப்-டிசம்பர் (NITI ஆயோக் AIM / CBSE)'
      },
      portal: 'aim.gov.in / cbseit.in'
    },
    {
      id: 'inspire_manak',
      type: 'hackathon',
      streams: ['pcm', 'pcb', 'polytechnic', 'iti_vocational'],
      states: ['ALL'],
      title: {
        en: 'INSPIRE Awards – MANAK & Youth Science/Coding Hackathons',
        hi: 'INSPIRE अवार्ड्स – MANAK व युवा विज्ञान/कोडिंग हैकाथॉन',
        te: 'INSPIRE అవార్డ్స్ – MANAK & సైన్స్/కోడింగ్ హ్యాకథాన్‌లు',
        ta: 'INSPIRE விருதுகள் – MANAK & இளைஞர் அறிவியல்/கோடிங் ஹேக்கத்தான்'
      },
      prepBy: {
        en: 'May–Jul (Class 10–11 transition) — submit 1 practical local-problem idea via school science teacher',
        hi: 'मई-जुलाई (कक्षा 10 से 11 के बीच) — स्कूल के विज्ञान शिक्षक के माध्यम से 1 व्यावहारिक विचार जमा करें',
        te: 'మే-జులై (10వ తరగతి తర్వాత) — మీ స్కూల్ సైన్స్ టీచర్ ద్వారా ఒక ప్రాక్టికల్ ఐడియా సమర్పించండి',
        ta: 'மே-ஜூலை (10-க்குப் பின்) — பள்ளி அறிவியல் ஆசிரியர் மூலம் 1 நடைமுறை யோசனை சமர்ப்பிக்கவும்'
      },
      window: {
        en: 'Usually Jun–Sep annual nomination cycle (DST Govt of India)',
        hi: 'आमतौर पर जून-सितंबर (विज्ञान एवं प्रौद्योगिकी विभाग, भारत सरकार)',
        te: 'సాధారణంగా జూన్-సెప్టెంబర్ వార్షిక నామినేషన్ (భారత ప్రభుత్వం DST)',
        ta: 'பொதுவாக ஜூன்-செப் வருடாந்திரப் பதிவு (இந்திய அரசு DST)'
      },
      portal: 'inspireawards-dst.gov.in'
    },
    {
      id: 'highschool_internship',
      type: 'internship',
      streams: ['pcm', 'pcb', 'commerce', 'humanities', 'polytechnic'],
      states: ['ALL'],
      title: {
        en: 'High-School Summer Research & Virtual Career Internships (IIT / IISER / Industry Outreach)',
        hi: 'हाई-स्कूल समर रिसर्च और वर्चुअल करियर इंटर्नशिप (IIT / IISER / इंडस्ट्री)',
        te: 'హై-స్కూల్ సమ్మర్ రీసెర్చ్ & వర్చువల్ కెరీర్ ఇంటర్న్‌షిప్‌లు (IIT / IISER)',
        ta: 'உயர்நிலைப் பள்ளி கோடை ஆய்வு & மெய்நிகர் இன்டர்ன்ஷிப் (IIT / IISER)'
      },
      prepBy: {
        en: 'Class 11 Jan–Feb — polish 1 mini-project & short bio before summer internship applications open',
        hi: 'कक्षा 11 जनवरी-फरवरी — समर इंटर्नशिप खुलने से पहले 1 मिनी-प्रोजेक्ट और संक्षिप्त परिचय तैयार करें',
        te: '11వ తరగతి జనవరి-ఫిబ్రవరి — దరఖాస్తుల ముందు 1 చిన్న ప్రాజెక్ట్ & బయో సిద్ధం చేసుకోండి',
        ta: '11-ஆம் வகுப்பு ஜன-பிப் — விண்ணப்பிக்கும் முன் 1 சிறிய ப்ராஜெக்ட் & சுயவிவரம் தயார் செய்யுங்கள்'
      },
      window: {
        en: 'Usually Mar–May (Summer camps, virtual tech/design fellowships & outreach programs)',
        hi: 'आमतौर पर मार्च-मई (समर कैंप, वर्चुअल टेक/डिज़ाइन इंटर्नशिप)',
        te: 'సాధారణంగా మార్చి-మే (సమ్మర్ క్యాంప్స్, వర్చువల్ టెక్/డిజైన్ ఇంటర్న్‌షిప్‌లు)',
        ta: 'பொதுவாக மார்ச்-மே (கோடை முகாம்கள், மெய்நிகர் தொழில்நுட்ப/வடிவமைப்புப் பயிற்சி)'
      },
      portal: 'school-outreach / AICTE-Internshala Young Achievers'
    },
    {
      id: 'naps_internship',
      type: 'internship',
      streams: ['polytechnic', 'iti_vocational', 'commerce'],
      states: ['ALL'],
      title: {
        en: 'Skill India / NAPS Youth Apprenticeship & Local Studio/Workshop Internships',
        hi: 'Skill India / NAPS युवा अप्रेंटिसशिप व स्थानीय वर्कशॉप इंटर्नशिप',
        te: 'Skill India / NAPS యువ అప్రెంటిస్‌షిప్ & లోకల్ వర్క్‌షాప్ ఇంటర్న్‌షిప్‌లు',
        ta: 'Skill India / NAPS இளைஞர் பயிற்சி & உள்ளூர் பணிமனை இன்டர்ன்ஷிப்'
      },
      prepBy: {
        en: 'Keep Aadhaar, Class 10 marksheet & 1 practical work logbook ready for local or NAPS internship placements',
        hi: 'आधार, कक्षा 10 मार्कशीट और अपने 1 प्रैक्टिकल काम की लॉगबुक तैयार रखें',
        te: 'ఆధార్, 10వ తరగతి మార్క్‌షీట్ మరియు ప్రాక్టికల్ వర్క్ లాగ్‌బుక్ సిద్ధం చేసుకోండి',
        ta: 'ஆதார், 10-ஆம் வகுப்பு மதிப்பெண் பட்டியல் & செய்முறைப் பதிவேடு தயாராக வைக்கவும்'
      },
      window: {
        en: 'Year-round rolling intakes (summer & post-result batches)',
        hi: 'साल भर चलने वाले बैच (गर्मियों और रिजल्ट के बाद)',
        te: 'ఏడాది పొడవునా ప్రవేశాలు (వేసవి & ఫలితాల తర్వాత బ్యాచ్‌లు)',
        ta: 'ஆண்டு முழுவதும் சேர்க்கை (கோடை & தேர்வு முடிவுக்குப் பின்)'
      },
      portal: 'apprenticeshipindia.gov.in / skillindiadigital.gov.in'
    }
  ];

  // Realistic pre-filled example student (clearly marked as example)
export const EXAMPLE_STUDENT = {
    isExample: true,
    name: 'Ananya',
    state: 'TS',
    board: 'CBSE',
    language: 'en',
    marks: {
      maths: 74,
      science: 57,
      english: 83,
      social: 78,
      lang2: 76,
      computer: 85
    },
    budget: 'medium', // low | medium | high
    awayFromHome: 'nearby', // yes | nearby | no
    quizAnswers: {
      q1: 'a',
      q2: 'b',
      q3: 'b',
      q4: 'b',
      q5: 'a',
      q6: 'c',
      q7: 'b',
      q8: 'a',
      q9: 'a',
      q10: 'a',
      q11: 'b',
      q12: 'a'
    },
    chosenStream: null,
    roadmapDone: {
      't1_0': true
    },
    weeklyPlanDone: {
      'w_0': true
    },
    weeklyPlanItems: null,
    weeklyPlanSource: 'offline',
    chatHistory: []
  };

  // 5 clearly labelled Class 10 example opportunities (no invented dates; always verify on official site)
export const EXAMPLE_OPPORTUNITIES = [
    {
      id: 'opp_olympiad',
      category: 'olympiad',
      streams: ['pcm', 'pcb', 'commerce', 'humanities'],
      title: {
        en: 'National Science & Mathematics Olympiads (IOQM / NSEJS / SOF — Example Opportunity)',
        hi: 'राष्ट्रीय विज्ञान व गणित ओलंपियाड (IOQM / NSEJS / SOF — उदाहरण अवसर)',
        te: 'నేషనల్ సైన్స్ & మ్యాథ్స్ ఒలింపియాడ్స్ (IOQM / NSEJS / SOF — ఉదాహరణ)',
        ta: 'தேசிய அறிவியல் & கணித ஒலிம்பியாட் (IOQM / NSEJS / SOF — மாதிரி வாய்ப்பு)'
      },
      eligibility: {
        en: 'Class 10–12 students curious about deep conceptual problems',
        hi: 'कक्षा 10-12 के छात्र जो गहन अवधारणाओं को हल करना पसंद करते हैं',
        te: 'లోతైన సైన్స్/గణిత సమస్యలపై ఆసక్తి ఉన్న 10-12 విద్యార్థులు',
        ta: 'அறிவியல் & கணிதக் கேள்விகளில் ஆர்வமுள்ள 10-12 மாணவர்கள்'
      },
      format: {
        en: 'Multi-stage competitive exam (School / Exam Centre)',
        hi: 'बहु-स्तरीय प्रतियोगिता परीक्षा (स्कूल / केंद्र)',
        te: 'బహుళ-స్థాయి పోటీ పరీక్ష (స్కూల్ / కేంద్రం)',
        ta: 'பல-நிலை போட்டித் தேர்வு (பள்ளி / மையம்)'
      },
      description: {
        en: 'Builds sharp Class 11–12 problem-solving foundations beyond rote textbook memorisation.',
        hi: 'रटने के बजाय कक्षा 11-12 के तार्किक और विश्लेषणात्मक कौशल को मजबूत करता है।',
        te: 'బట్టీ విధానానికి మించి 11-12వ తరగతి సమస్య పరిష్కార నైపుణ్యాన్ని పెంచుతుంది.',
        ta: 'மனப்பாடத்தைத் தாண்டி 11-12 வகுப்புத் திறனை வலுப்படுத்துகிறது.'
      },
      portal: 'mtai.org.in / iapt.org.in'
    },
    {
      id: 'opp_ntse',
      category: 'scholarship',
      streams: ['pcm', 'pcb', 'commerce', 'humanities'],
      title: {
        en: 'NTSE & State Talent Search Scholarships (Example Opportunity)',
        hi: 'NTSE व राज्य प्रतिभा खोज छात्रवृत्ति (उदाहरण अवसर)',
        te: 'NTSE & రాష్ట్ర ప్రతిభా అన్వేషణ స్కాలర్‌షిప్ (ఉదాహరణ)',
        ta: 'NTSE & மாநிலத் திறனாய்வு உதவித்தொகை (மாதிரி வாய்ப்பு)'
      },
      eligibility: {
        en: 'Class 10 students checking national/state NCERT & NMMS talent schemes',
        hi: 'राष्ट्रीय/राज्य प्रतिभा व छात्रवृत्ति योजनाओं के इच्छुक कक्षा 10 छात्र',
        te: 'జాతీయ/రాష్ట్ర ప్రతిభా & స్కాలర్‌షిప్ పథకాలు చూసే 10వ తరగతి విద్యార్థులు',
        ta: 'தேசிய/மாநிலத் திறனாய்வுத் திட்டங்களைத் தேடும் 10-ஆம் வகுப்பு மாணவர்கள்'
      },
      format: {
        en: 'MAT + SAT scholarship test (Check current NCERT/state status)',
        hi: 'MAT + SAT छात्रवृत्ति परीक्षा (वर्तमान स्थिति आधिकारिक साइट पर जांचें)',
        te: 'MAT + SAT స్కాలర్‌షిప్ పరీక్ష (తాజా స్థితి అధికారిక సైట్‌లో చూడండి)',
        ta: 'MAT + SAT தேர்வு (தற்போதைய நிலையை அதிகாரப்பூர்வ தளத்தில் சரிபார்க்கவும்)'
      },
      description: {
        en: 'Covers Mental Ability & Class 10 Science/Social/Maths; check NCERT updates because national cycles may pause or shift to state talent schemes.',
        hi: 'मानसिक योग्यता और कक्षा 10 विषयों पर आधारित; NCERT वेबसाइट पर नवीनतम स्थिति जरूर जांचें।',
        te: 'మెంటల్ ఎబిలిటీ & 10వ తరగతి సబ్జెక్టులు; NCERT సైట్‌లో తాజా సమాచారం తనిఖీ చేయండి.',
        ta: 'மனத்திறன் & 10-ஆம் வகுப்பு பாடங்கள்; NCERT தளத்தில் சமீபத்திய அறிவிப்பைப் பார்க்கவும்.'
      },
      portal: 'ncert.nic.in / scholarships.gov.in'
    },
    {
      id: 'opp_hackathon',
      category: 'hackathon',
      streams: ['pcm', 'pcb', 'commerce', 'humanities', 'polytechnic'],
      title: {
        en: 'School & Youth Innovation Hackathons — ATL Marathon / INSPIRE-MANAK (Example Opportunity)',
        hi: 'स्कूल व युवा नवाचार हैकाथॉन — ATL मैराथन / INSPIRE-MANAK (उदाहरण अवसर)',
        te: 'స్కూల్ ఇన్నోవేషన్ హ్యాకథాన్‌లు — ATL మారథాన్ / INSPIRE-MANAK (ఉదాహరణ)',
        ta: 'பள்ளி புதுமை ஹேக்கத்தான்கள் — ATL மாரத்தான் / INSPIRE-MANAK (மாதிரி)'
      },
      eligibility: {
        en: 'Class 6–12 school teams building practical local solutions or software/science prototypes',
        hi: 'कक्षा 6-12 के छात्र जो व्यावहारिक प्रोजेक्ट या ऐप प्रोटोटाइप बनाना चाहते हैं',
        te: 'ప్రాక్టికల్ ప్రాజెక్ట్ లేదా యాప్ ప్రోటోటైప్ నిర్మించే 6-12 తరగతుల జట్లు',
        ta: 'நடைமுறை ப்ராஜெக்ட் அல்லது ஆப் உருவாக்கும் 6-12 மாணவர் குழுக்கள்'
      },
      format: {
        en: 'Team prototype & pitch submission (Online / School ATL)',
        hi: 'टीम प्रोटोटाइप व प्रस्तुति (ऑनलाइन / स्कूल ATL)',
        te: 'టీమ్ ప్రోటోటైప్ & పిచ్ (ఆన్‌లైన్ / స్కూల్ ATL)',
        ta: 'குழு முன்மாதிரி & விளக்கம் (ஆன்லைன் / பள்ளி ATL)'
      },
      description: {
        en: 'Great way to apply coding, science, design, or business ideas to a real community problem and earn mentorship.',
        hi: 'कोडिंग, विज्ञान, डिज़ाइन या व्यवसाय के विचारों को असली समस्या हल करने में लगाने का बेहतरीन तरीका।',
        te: 'కోడింగ్, సైన్స్, డిజైన్ లేదా బిజినెస్ ఆలోచనలను నిజమైన సమస్యలకు ఉపయోగించే అవకాశం.',
        ta: 'கோடிங், அறிவியல், வடிவமைப்பு யோசனைகளை உண்மையான சிக்கல்களுக்குப் பயன்படுத்தும் வாய்ப்பு.'
      },
      portal: 'aim.gov.in / inspireawards-dst.gov.in'
    },
    {
      id: 'opp_workshop',
      category: 'workshop',
      streams: ['pcm', 'pcb', 'commerce', 'humanities', 'polytechnic'],
      title: {
        en: 'Summer Science, Coding & Design Workshops (IIT / IISER Outreach — Example Opportunity)',
        hi: 'समर विज्ञान, कोडिंग व डिज़ाइन वर्कशॉप (IIT / IISER आउटरीच — उदाहरण अवसर)',
        te: 'సమ్మర్ సైన్స్, కోడింగ్ & డిజైన్ వర్క్‌షాప్స్ (IIT / IISER అవుట్‌రీచ్ — ఉదాహరణ)',
        ta: 'கோடை அறிவியல், கோடிங் & வடிவமைப்புப் பயிற்சி (IIT / IISER — மாதிரி)'
      },
      eligibility: {
        en: 'Post-Class 10 students exploring university labs, research, AI, or creative portfolios',
        hi: 'कक्षा 10 के बाद विश्वविद्यालय प्रयोगशाला, रिसर्च, AI या डिज़ाइन समझने वाले छात्र',
        te: '10వ తరగతి తర్వాత రీసెర్చ్, AI లేదా డిజైన్ తెలుసుకోవాలనుకునే విద్యార్థులు',
        ta: '10-ஆம் வகுப்புக்குப் பின் ஆய்வு, AI அல்லது வடிவமைப்பை ஆராயும் மாணவர்கள்'
      },
      format: {
        en: 'Short residential or online camp / virtual workshop',
        hi: 'संक्षिप्त आवासीय या ऑनलाइन समर कैंप',
        te: 'స్వల్పకాలిక క్యాంప్ లేదా ఆన్‌లైన్ వర్క్‌షాప్',
        ta: 'குறுகிய கால முகாம் அல்லது ஆன்லைன் பயிற்சி'
      },
      description: {
        en: 'Lets you sample how engineering, pure science, economics, or design feels before choosing your college degree.',
        hi: 'कॉलेज चुनने से पहले इंजीनियरिंग, विज्ञान, अर्थशास्त्र या डिज़ाइन को करीब से अनुभव करने का मौका।',
        te: 'డిగ్రీ ఎంచుకునే ముందే ఇంజనీరింగ్, సైన్స్ లేదా డిజైన్ రంగాలను దగ్గరగా చూసే అవకాశం.',
        ta: 'பட்டப்படிப்புத் தேர்வுக்கு முன் பொறியியல், அறிவியல் அல்லது வடிவமைப்பை நேரில் அறிய உதவும்.'
      },
      portal: 'iitm.ac.in / iiserpune.ac.in / cbseacademic.nic.in'
    },
    {
      id: 'opp_apprentice',
      category: 'internship',
      streams: ['polytechnic', 'iti_vocational', 'commerce'],
      title: {
        en: 'Skill India Youth Workshops & NAPS Pre-Apprenticeship Track (Example Opportunity)',
        hi: 'Skill India युवा वर्कशॉप व NAPS अप्रेंटिसशिप ट्रैक (उदाहरण अवसर)',
        te: 'Skill India యూత్ వర్క్‌షాప్స్ & NAPS అప్రెంటిస్‌షిప్ ట్రాక్ (ఉదాహరణ)',
        ta: 'Skill India இளைஞர் பயிற்சி & NAPS தொழில் பழகுநர் தடம் (மாதிரி)'
      },
      eligibility: {
        en: 'Hands-on Class 10 graduates considering Polytechnic, ITI, EV/Solar, or Retail Finance skills',
        hi: 'प्रैक्टिकल कौशल (पॉलिटेक्निक, ITI, EV/सोलर, रिटेल) में रुचि रखने वाले कक्षा 10 छात्र',
        te: 'పాలిటెక్నిక్, ITI, EV/సోలార్ వంటి ప్రాక్టికల్ నైపుణ్యాలపై ఆసక్తి ఉన్న 10వ తరగతి విద్యార్థులు',
        ta: 'பாலிடெக்னிக், ITI, EV/சோலார் திறன்களில் ஆர்வமுள்ள 10-ஆம் வகுப்பு மாணவர்கள்'
      },
      format: {
        en: 'Skill orientation workshop & local industry exposure',
        hi: 'कौशल ओरिएंटेशन वर्कशॉप व स्थानीय उद्योग अनुभव',
        te: 'స్కిల్ ఓరియంటేషన్ వర్క్‌షాప్ & స్థానిక పరిశ్రమ పరిచయం',
        ta: 'திறன் பயிற்சிப் பட்டறை & உள்ளூர் தொழில் அனுபவம்'
      },
      description: {
        en: 'Helps students see real workshops, stipends, and certified trade pathways cleanly without expensive middlemen.',
        hi: 'बिना किसी बिचौलिए के असली वर्कशॉप, स्टाइपेंड और प्रमाणित कौशल मार्ग देखने में मदद करता है।',
        te: 'అసలు వర్క్‌షాప్స్, స్టైపెండ్ మరియు సర్టిఫైడ్ నైపుణ్య మార్గాలను తెలుసుకోవడానికి సహాయపడుతుంది.',
        ta: 'உண்மையான பணிமனைகள், ஊக்கத்தொகை மற்றும் சான்றிதழ் வழிகளைத் தெளிவாக அறிய உதவும்.'
      },
      portal: 'skillindiadigital.gov.in / apprenticeshipindia.gov.in'
    }
  ];

/**
 * Creates a clean blank student profile object for initial onboarding or after deleting saved data.
 * @param {string=} lang Preferred language code ('en' | 'hi' | 'te' | 'ta').
 * @returns {object} Fresh student profile object.
 */
export function getEmptyProfile(lang) {
  return {
    isExample: false,
    name: '',
    state: 'MH',
    board: 'CBSE',
    language: lang || 'en',
    marks: {
      maths: '',
      science: '',
      english: '',
      social: '',
      lang2: '',
      computer: ''
    },
    budget: 'medium',
    awayFromHome: 'nearby',
    quizAnswers: {},
    chosenStream: null,
    roadmapDone: {},
    weeklyPlanDone: {},
    weeklyPlanItems: null,
    weeklyPlanSource: 'offline',
    chatHistory: []
  };
}
