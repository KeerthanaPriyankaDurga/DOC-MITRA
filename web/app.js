console.log("app.js loaded successfully");

// ---------- elements ----------
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const cameraInputFallback = document.getElementById('camera-input-fallback');
const fileNameDisplay = document.getElementById('file-name-display');
const fileNameSpan = document.getElementById('file-name');
const submitBtn = document.getElementById('submit-btn');
const uploadForm = document.getElementById('upload-form');
const homeView = document.getElementById('home-view');
const processingView = document.getElementById('processing-view');
const workspaceView = document.getElementById('workspace-view');
const chatInput = document.getElementById('chat-input');
const chatMessages = document.getElementById('chat-messages');
const evidenceModal = document.getElementById('evidence-modal');
const langSelect = document.getElementById('language');

// ---------- state ----------
let selectedFile = null;
window.selectedFile = null;
let currentDocId = null;
let currentLanguage = 'English';
let currentTTSLang = 'en-IN';
let evidenceStore = [];
window.checklistState = {};

// ---------- TOAST NOTIFICATIONS ----------
window.showToast = function(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'error' ? 'error' : (type === 'success' ? 'check_circle' : 'info');
    toast.innerHTML = `<span class="material-symbols-rounded">${icon}</span> <span>${window.esc(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// ---------- translations ----------
const T = {
  English: {
    reading: 'Reading your document...', extractingInit: 'Extracting text and verifying evidence.',
    transcribing: 'Extracting text...', analysing: 'Generating summary and risks...',
    validating: 'Verifying source evidence...',
    uploading: 'Uploading...', explainBtn: 'Explain Document',
    badFile: 'Please select a valid PDF, JPG, or PNG file.', bigFile: 'File is larger than 8 MB.',
    summary: 'Summary', facts: 'Key Facts', risks: 'Risks & Attention', checklist: 'Action Checklist',
    readAloud: 'Read Aloud', stop: 'Stop', listen: 'Listen', tapVerify: 'Tap to verify source',
    why: 'Why it matters', suggestion: 'Suggestion', aiSuggestion: 'AI suggestion (not from the document)',
    noFacts: 'No facts found.', noRisks: 'No risks found.', noChecklist: 'No checklist items.',
    page: 'Page', pageUnknown: 'Page unknown', error: 'Error', tryAgain: 'Try Again',
    greeting: "Hello! I've read this document. Ask me anything and I'll answer using exact lines from it.",
    placeholder: 'Ask a question...', failed: 'Could not connect. Please try again.',
    lostConn: 'Connection lost while processing. Please try again.',
    micError: 'Could not hear you. Please try again or type your question.',
    audioFail: 'Audio is not available right now.',
    abstainNote: '',
    deleteAll: 'Delete everything',
    deleteConfirm: 'Delete everything? This removes your uploaded document, results and chat from this app. It cannot be undone.',
    deleted: 'Everything was deleted from this app.', deleteFail: 'Could not delete. Please try again.',
    disclaimer: 'DOC MITRA provides document explanations for informational purposes only. It does not provide legal, financial, or medical advice.',
    kinds: { amount: 'Amount', deadline: 'Deadline', obligation: 'Obligation', consequence: 'Consequence' },
    att: { high: 'High', medium: 'Medium', low: 'Low' },
    starters: ['What are the important dates?', 'How much do I have to pay?', 'What should I be careful about?'],
    newDoc: 'New Document', navWorkspace: 'Workspace', navRecent: 'Recent Docs', navSettings: 'Settings',
    navHome: 'Home', navChat: 'Chat', privacyBadge: 'Privacy First',
    privacyText: 'Documents are processed temporarily. No permanent storage.',
    privacyDetail: 'Your uploaded documents are sent to Google\'s Gemini API for processing. Extracted text and results are held temporarily in this app\'s session.',
    heroTitle1: 'Understand Every Document.', heroTitle2: 'Know What to Do Next.',
    heroSub: 'Upload a document and get a plain-language explanation, key facts, and verified proof.',
    uploadFile: 'Upload PDF or Image', uploadLimit: 'PDF, JPG, PNG (Max 8MB)',
    scanDoc: 'Scan Document', scanDesc: 'Use your camera',
    language: 'Language', simpleWords: 'Simple words',
    modalTitle: 'Source Evidence', chatTitle: 'DOC MITRA Assistant', chatStatus: '● Grounded in Source',
    chatGreeting: "Hello! Ask me anything about this document.",
    chatPlaceholder: 'Ask a question...', chartTitle: 'Financial Breakdown', addCal: 'Add to Calendar',
    exportBtn: 'Export', compareBtn: 'Compare', compareTitle: 'Comparison Result',
    preferences: 'Preferences', about: 'About DOC MITRA',
    aboutText: 'DOC MITRA is an AI-powered document understanding platform.',
    missingTitle: "What This Document Doesn't Say",
    missingDesc: 'These are expected protections or details that are not explicitly mentioned in the document.',
    progress: 'Progress', completed: 'completed', proUser: 'Pro User'
  },
  Telugu: {
    reading: 'మీ పత్రాన్ని చదువుతున్నాం...', extractingInit: 'పత్రంలోని వచనాన్ని తీస్తున్నాం...',
    transcribing: 'పత్రంలోని వచనాన్ని తీస్తున్నాం...', analysing: 'సారాంశం, జాగ్రత్తలు తయారు చేస్తున్నాం...',
    validating: 'మూలంతో సరిచూస్తున్నాం...',
    uploading: 'అప్‌లోడ్ అవుతోంది...', explainBtn: 'పత్రాన్ని వివరించు',
    badFile: 'దయచేసి సరైన PDF, JPG లేదా PNG ఫైల్ ఎంచుకోండి.', bigFile: 'ఫైల్ 8 MB కంటే పెద్దది.',
    summary: 'సారాంశం', facts: 'ముఖ్యమైన విషయాలు', risks: 'జాగ్రత్తగా చూడాల్సినవి', checklist: 'చేయవలసిన పనులు',
    readAloud: 'చదివి వినిపించు', stop: 'ఆపు', listen: 'వినండి', tapVerify: 'మూలం చూడటానికి నొక్కండి',
    why: 'ఎందుకు ముఖ్యం', suggestion: 'సూచన', aiSuggestion: 'AI సూచన (పత్రంలో లేదు)',
    noFacts: 'విషయాలు కనబడలేదు.', noRisks: 'జాగ్రత్తగా చూడాల్సినవి ఏవీ కనబడలేదు.', noChecklist: 'చేయవలసిన పనులు లేవు.',
    page: 'పేజీ', pageUnknown: 'పేజీ తెలియదు', error: 'లోపం', tryAgain: 'మళ్లీ ప్రయత్నించండి',
    greeting: 'నమస్కారం! ఈ పత్రాన్ని చదివాను. ఏదైనా అడగండి, పత్రంలోని సరైన వాక్యంతో సమాధానం ఇస్తాను.',
    placeholder: 'ప్రశ్న అడగండి...', failed: 'కనెక్ట్ కాలేదు. మళ్లీ ప్రయత్నించండి.',
    lostConn: 'ప్రాసెస్ చేస్తుండగా కనెక్షన్ తెగిపోయింది. మళ్లీ ప్రయత్నించండి.',
    micError: 'మీ మాట వినబడలేదు. మళ్లీ ప్రయత్నించండి లేదా ప్రశ్న టైప్ చేయండి.',
    audioFail: 'ఇప్పుడు ఆడియో అందుబాటులో లేదు.',
    abstainNote: 'పత్రంలో ఈ సమాచారం లేదు.',
    deleteAll: 'అన్నీ తొలగించు',
    deleteConfirm: 'అన్నీ తొలగించాలా? మీ పత్రం, ఫలితాలు, చాట్ ఈ యాప్ నుండి తొలగిపోతాయి. దీన్ని వెనక్కి తీసుకోలేరు.',
    deleted: 'ఈ యాప్ నుండి అన్నీ తొలగించబడ్డాయి.', deleteFail: 'తొలగించలేకపోయాం. మళ్లీ ప్రయత్నించండి.',
    disclaimer: 'DOC MITRA ఇచ్చే వివరణలు కేవలం సమాచారం కోసమే. ఇవి న్యాయ, ఆర్థిక లేదా వైద్య సలహా కావు.',
    kinds: { amount: 'మొత్తం', deadline: 'గడువు', obligation: 'బాధ్యత', consequence: 'పరిణామం' },
    att: { high: 'ఎక్కువ', medium: 'మధ్యస్థం', low: 'తక్కువ' },
    starters: ['ముఖ్యమైన తేదీలు ఏవి?', 'నేను ఎంత చెల్లించాలి?', 'జాగ్రత్తగా చూడాల్సినవి ఏవి?'],
    newDoc: 'కొత్త పత్రం', navWorkspace: 'వర్క్‌స్పేస్', navRecent: 'ఇటీవలి పత్రాలు', navSettings: 'సెట్టింగ్‌లు',
    navHome: 'హోమ్', navChat: 'చాట్', privacyBadge: 'గోప్యత ముఖ్యం',
    privacyText: 'పత్రాలు తాత్కాలికంగా ప్రాసెస్ చేయబడతాయి. శాశ్వత నిల్వ ఉండదు.',
    privacyDetail: 'మీరు అప్‌లోడ్ చేసిన పత్రాలు ప్రాసెసింగ్ కోసం Google యొక్క Gemini API కి పంపబడతాయి. సేకరించిన వచనం మరియు ఫలితాలు ఈ యాప్ సెషన్‌లో తాత్కాలికంగా ఉంచబడతాయి.',
    heroTitle1: 'ఏదైనా పత్రాన్ని అర్థం చేసుకోండి.', heroTitle2: 'తర్వాత ఏమి చేయాలో తెలుసుకోండి.',
    heroSub: 'పత్రాన్ని అప్‌లోడ్ చేయండి మరియు సరళమైన వివరణ, ముఖ్యమైన విషయాలు మరియు ధృవీకరించబడిన రుజువును పొందండి.',
    uploadFile: 'PDF లేదా ఇమేజ్ అప్‌లోడ్ చేయి', uploadLimit: 'PDF, JPG, PNG (గరిష్టంగా 8MB)',
    scanDoc: 'పత్రాన్ని స్కాన్ చేయి', scanDesc: 'మీ కెమెరాను ఉపయోగించండి',
    language: 'భాష', simpleWords: 'సరళమైన పదాలు',
    modalTitle: 'మూల రుజువు', chatTitle: 'DOC MITRA సహాయకుడు', chatStatus: '● మూలంతో అనుసంధానించబడింది',
    chatGreeting: 'నమస్కారం! ఈ పత్రం గురించి ఏదైనా అడగండి.',
    chatPlaceholder: 'ప్రశ్న అడగండి...', chartTitle: 'ఆర్థిక విశ్లేషణ', addCal: 'క్యాలెండర్‌కు జోడించు',
    exportBtn: 'ప్రింట్', compareBtn: 'పోల్చి చూడు', compareTitle: 'పోలిక ఫలితం',
    preferences: 'ప్రాధాన్యతలు', about: 'DOC MITRA గురించి',
    aboutText: 'DOC MITRA అనేది సాధారణ ప్రజలు అధికారిక పత్రాలను వారి ఇష్టమైన భాషలో అర్థం చేసుకోవడానికి సహాయపడే AI-ఆధారిత ప్లాట్‌ఫారమ్.',
    missingTitle: 'ఈ పత్రంలో లేని విషయాలు',
    missingDesc: 'ఇవి పత్రంలో స్పష్టంగా పేర్కొనని రక్షణలు లేదా వివరాలు.',
    progress: 'పురోగతి', completed: 'పూర్తయింది', proUser: 'ప్రో యూజర్'
  },
  Hindi: {
    reading: 'आपके दस्तावेज़ को पढ़ा जा रहा है...', extractingInit: 'पाठ निकाला जा रहा है...',
    transcribing: 'पाठ निकाला जा रहा है...', analysing: 'सारांश और जोखिम तैयार किए जा रहे हैं...',
    validating: 'स्रोत से सत्यापित किया जा रहा है...',
    uploading: 'अपलोड हो रहा है...', explainBtn: 'दस्तावेज़ समझाएं',
    badFile: 'कृपया एक वैध PDF, JPG, या PNG फ़ाइल चुनें।', bigFile: 'फ़ाइल 8 MB से बड़ी है।',
    summary: 'सारांश', facts: 'मुख्य तथ्य', risks: 'जोखिम और ध्यान देने योग्य बातें', checklist: 'कार्य सूची',
    readAloud: 'ज़ोर से पढ़ें', stop: 'रोकें', listen: 'सुनें', tapVerify: 'स्रोत देखने के लिए टैप करें',
    why: 'यह क्यों मायने रखता है', suggestion: 'सुझाव', aiSuggestion: 'AI सुझाव (दस्तावेज़ से नहीं)',
    noFacts: 'कोई तथ्य नहीं मिले।', noRisks: 'कोई जोखिम नहीं मिला।', noChecklist: 'कोई कार्य नहीं मिला।',
    page: 'पृष्ठ', pageUnknown: 'पृष्ठ अज्ञात', error: 'त्रुटि', tryAgain: 'पुनः प्रयास करें',
    greeting: 'नमस्ते! मैंने इस दस्तावेज़ को पढ़ लिया है। कुछ भी पूछें, मैं सटीक उद्धरणों के साथ उत्तर दूंगा।',
    placeholder: 'प्रश्न पूछें...', failed: 'कनेक्ट नहीं हो सका। कृपया पुनः प्रयास करें।',
    lostConn: 'प्रसंस्करण के दौरान कनेक्शन टूट गया। कृपया पुनः प्रयास करें।',
    micError: 'आपकी बात सुनाई नहीं दी। कृपया पुनः प्रयास करें या प्रश्न टाइप करें।',
    audioFail: 'अभी ऑडियो उपलब्ध नहीं है।',
    abstainNote: 'दस्तावेज़ में यह जानकारी नहीं है।',
    deleteAll: 'सब कुछ हटाएं',
    deleteConfirm: 'सब कुछ हटाएं? यह आपके अपलोड किए गए दस्तावेज़, परिणाम और चैट को इस ऐप से हटा देगा। इसे पूर्ववत नहीं किया जा सकता।',
    deleted: 'इस ऐप से सब कुछ हटा दिया गया है।', deleteFail: 'हटाया नहीं जा सका। कृपया पुनः प्रयास करें।',
    disclaimer: 'DOC MITRA केवल सूचना के उद्देश्यों के लिए दस्तावेज़ स्पष्टीकरण प्रदान करता है। यह कानूनी, वित्तीय या चिकित्सा सलाह नहीं देता है।',
    kinds: { amount: 'राशि', deadline: 'समय सीमा', obligation: 'दायित्व', consequence: 'परिणाम' },
    att: { high: 'उच्च', medium: 'मध्यम', low: 'कम' },
    starters: ['महत्वपूर्ण तिथियां क्या हैं?', 'मुझे कितना भुगतान करना है?', 'मुझे किस बात से सावधान रहना चाहिए?'],
    newDoc: 'नया दस्तावेज़', navWorkspace: 'कार्यक्षेत्र', navRecent: 'हाल के दस्तावेज़', navSettings: 'सेटिंग्स',
    navHome: 'होम', navChat: 'चैट', privacyBadge: 'गोपनीयता पहले',
    privacyText: 'दस्तावेज़ अस्थायी रूप से संसाधित होते हैं। कोई स्थायी भंडारण नहीं।',
    privacyDetail: 'आपके अपलोड किए गए दस्तावेज़ प्रसंस्करण के लिए Google के Gemini API को भेजे जाते हैं। निकाला गया पाठ और परिणाम इस ऐप के सत्र में अस्थायी रूप से रखे जाते हैं।',
    heroTitle1: 'किसी भी दस्तावेज़ को समझें।', heroTitle2: 'आगे क्या करना है जानें।',
    heroSub: 'एक दस्तावेज़ अपलोड करें और सरल भाषा में स्पष्टीकरण, मुख्य तथ्य और सत्यापित प्रमाण प्राप्त करें।',
    uploadFile: 'PDF या छवि अपलोड करें', uploadLimit: 'PDF, JPG, PNG (अधिकतम 8MB)',
    scanDoc: 'दस्तावेज़ स्कैन करें', scanDesc: 'अपने कैमरे का उपयोग करें',
    language: 'भाषा', simpleWords: 'सरल शब्द',
    modalTitle: 'स्रोत प्रमाण', chatTitle: 'DOC MITRA सहायक', chatStatus: '● स्रोत से जुड़ा हुआ',
    chatGreeting: 'नमस्ते! इस दस्तावेज़ के बारे में कुछ भी पूछें।',
    chatPlaceholder: 'प्रश्न पूछें...', chartTitle: 'वित्तीय विश्लेषण', addCal: 'कैलेंडर में जोड़ें',
    exportBtn: 'निर्यात', compareBtn: 'तुलना करें', compareTitle: 'तुलना परिणाम',
    preferences: 'प्राथमिकताएं', about: 'DOC MITRA के बारे में',
    aboutText: 'DOC MITRA एक AI-संचालित दस्तावेज़ समझने वाला प्लेटफ़ॉर्म है।',
    missingTitle: 'इस दस्तावेज़ में क्या नहीं है',
    missingDesc: 'ये अपेक्षित सुरक्षा या विवरण हैं जो दस्तावेज़ में स्पष्ट रूप से उल्लेख नहीं हैं।',
    progress: 'प्रगति', completed: 'पूरा हुआ', proUser: 'प्रो उपयोगकर्ता'
  },
  Tamil: {
    reading: 'உங்கள் ஆவணத்தைப் படிக்கிறது...', extractingInit: 'உரையைப் பிரித்தெடுக்கிறது...',
    transcribing: 'உரையைப் பிரித்தெடுக்கிறது...', analysing: 'சுருக்கம் மற்றும் அபாயங்களை உருவாக்குகிறது...',
    validating: 'மூலத்துடன் சரிபார்க்கிறது...',
    uploading: 'பதிவேற்றுகிறது...', explainBtn: 'ஆவணத்தை விளக்கு',
    badFile: 'சரியான PDF, JPG அல்லது PNG கோப்பைத் தேர்ந்தெடுக்கவும்.', bigFile: 'கோப்பு 8 MB ஐ விட பெரியது.',
    summary: 'சுருக்கம்', facts: 'முக்கிய உண்மைகள்', risks: 'அபாயங்கள் & கவனம்', checklist: 'செயல் பட்டியல்',
    readAloud: 'சத்தமாக படி', stop: 'நிறுத்து', listen: 'கேள்', tapVerify: 'மூலத்தை சரிபார்க்க தட்டவும்',
    why: 'ஏன் முக்கியம்', suggestion: 'பரிந்துரை', aiSuggestion: 'AI பரிந்துரை (ஆவணத்திலிருந்து அல்ல)',
    noFacts: 'உண்மைகள் எதுவும் இல்லை.', noRisks: 'அபாயங்கள் எதுவும் இல்லை.', noChecklist: 'பணிகள் எதுவும் இல்லை.',
    page: 'பக்கம்', pageUnknown: 'பக்கம் தெரியவில்லை', error: 'பிழை', tryAgain: 'மீண்டும் முயற்சி',
    greeting: 'வணக்கம்! இந்த ஆவணத்தைப் படித்துவிட்டேன். எதையும் கேளுங்கள், சரியான மேற்கோள்களுடன் பதிலளிப்பேன்.',
    placeholder: 'கேள்வி கேள்...', failed: 'இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    lostConn: 'இணைப்பு துண்டிக்கப்பட்டது. மீண்டும் முயற்சிக்கவும்.',
    micError: 'உங்கள் குரல் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது தட்டச்சு செய்யவும்.',
    audioFail: 'ஆடியோ இப்போது கிடைக்கவில்லை.',
    abstainNote: 'இந்த தகவல் ஆவணத்தில் இல்லை.',
    deleteAll: 'அனைத்தையும் நீக்கு',
    deleteConfirm: 'அனைத்தையும் நீக்கவா? இது உங்கள் ஆவணம், முடிவுகள் மற்றும் அரட்டையை நீக்கும்.',
    deleted: 'அனைத்தும் நீக்கப்பட்டன.', deleteFail: 'நீக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    disclaimer: 'DOC MITRA விளக்கங்களை தகவல் நோக்கங்களுக்காக மட்டுமே வழங்குகிறது. இது சட்ட ஆலோசனை அல்ல.',
    kinds: { amount: 'தொகை', deadline: 'காலக்கெடு', obligation: 'கடமை', consequence: 'விளைவு' },
    att: { high: 'அதிகம்', medium: 'நடுத்தரம்', low: 'குறைவு' },
    starters: ['முக்கிய தேதிகள் என்ன?', 'நான் எவ்வளவு செலுத்த வேண்டும்?', 'எதில் கவனமாக இருக்க வேண்டும்?'],
    newDoc: 'புதிய ஆவணம்', navWorkspace: 'பணியிடம்', navRecent: 'சமீபத்தியவை', navSettings: 'அமைப்புகள்',
    navHome: 'முகப்பு', navChat: 'அரட்டை', privacyBadge: 'தனியுரிமை முதலில்',
    privacyText: 'ஆவணங்கள் தற்காலிகமாக செயலாக்கப்படுகின்றன.',
    privacyDetail: 'உங்கள் ஆவணங்கள் Google-இன் Gemini API க்கு அனுப்பப்படுகின்றன.',
    heroTitle1: 'எந்த ஆவணத்தையும் புரிந்து கொள்ளுங்கள்.', heroTitle2: 'அடுத்து என்ன செய்வது என்று தெரிந்து கொள்ளுங்கள்.',
    heroSub: 'ஒரு ஆவணத்தைப் பதிவேற்றி எளிய விளக்கத்தைப் பெறுங்கள்.',
    uploadFile: 'PDF அல்லது படத்தைப் பதிவேற்று', uploadLimit: 'PDF, JPG, PNG (அதிகபட்சம் 8MB)',
    scanDoc: 'ஆவணத்தை ஸ்கேன் செய்', scanDesc: 'கேமராவைப் பயன்படுத்தவும்',
    language: 'மொழி', simpleWords: 'எளிய வார்த்தைகள்',
    modalTitle: 'மூல ஆதாரம்', chatTitle: 'DOC MITRA உதவியாளர்', chatStatus: '● மூலத்துடன் இணைக்கப்பட்டது',
    chatGreeting: 'வணக்கம்! இந்த ஆவணம் பற்றி எதையும் கேளுங்கள்.',
    chatPlaceholder: 'கேள்வி கேள்...', chartTitle: 'நிதி பகுப்பாய்வு', addCal: 'நாட்காட்டியில் சேர்',
    exportBtn: 'ஏற்றுமதி', compareBtn: 'ஒப்பிடு', compareTitle: 'ஒப்பீட்டு முடிவு',
    preferences: 'விருப்பத்தேர்வுகள்', about: 'DOC MITRA பற்றி',
    aboutText: 'DOC MITRA என்பது AI-இயக்கப்படும் ஆவண புரிதல் தளமாகும்.',
    missingTitle: 'இந்த ஆவணத்தில் இல்லாதவை',
    missingDesc: 'இவை ஆவணத்தில் வெளிப்படையாக குறிப்பிடப்படாத விவரங்கள்.',
    progress: 'முன்னேற்றம்', completed: 'முடிந்தது', proUser: 'ப்ரோ பயனர்'
  },
  Kannada: {
    reading: 'ನಿಮ್ಮ ದಾಖಲೆಯನ್ನು ಓದಲಾಗುತ್ತಿದೆ...', extractingInit: 'ಪಠ್ಯವನ್ನು ಹೊರತೆಗೆಯಲಾಗುತ್ತಿದೆ...',
    transcribing: 'ಪಠ್ಯವನ್ನು ಹೊರತೆಗೆಯಲಾಗುತ್ತಿದೆ...', analysing: 'ಸಾರಾಂಶ ಮತ್ತು ಅಪಾಯಗಳನ್ನು ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    validating: 'ಮೂಲದೊಂದಿಗೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    uploading: 'ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ...', explainBtn: 'ದಾಖಲೆಯನ್ನು ವಿವರಿಸಿ',
    badFile: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ PDF, JPG ಅಥವಾ PNG ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ.', bigFile: 'ಫೈಲ್ 8 MB ಗಿಂತ ದೊಡ್ಡದಾಗಿದೆ.',
    summary: 'ಸಾರಾಂಶ', facts: 'ಪ್ರಮುಖ ಅಂಶಗಳು', risks: 'ಅಪಾಯಗಳು & ಗಮನ', checklist: 'ಕ್ರಿಯಾ ಪಟ್ಟಿ',
    readAloud: 'ಗಟ್ಟಿಯಾಗಿ ಓದಿ', stop: 'ನಿಲ್ಲಿಸು', listen: 'ಕೇಳು', tapVerify: 'ಮೂಲ ಪರಿಶೀಲಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ',
    why: 'ಏಕೆ ಮುಖ್ಯ', suggestion: 'ಸಲಹೆ', aiSuggestion: 'AI ಸಲಹೆ (ದಾಖಲೆಯಿಂದ ಅಲ್ಲ)',
    noFacts: 'ಯಾವುದೇ ಅಂಶಗಳು ಸಿಗಲಿಲ್ಲ.', noRisks: 'ಯಾವುದೇ ಅಪಾಯಗಳಿಲ್ಲ.', noChecklist: 'ಯಾವುದೇ ಕೆಲಸಗಳಿಲ್ಲ.',
    page: 'ಪುಟ', pageUnknown: 'ಪುಟ ತಿಳಿದಿಲ್ಲ', error: 'ದೋಷ', tryAgain: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    greeting: 'ನಮಸ್ಕಾರ! ಈ ದಾಖಲೆಯನ್ನು ಓದಿದ್ದೇನೆ. ಏನನ್ನಾದರೂ ಕೇಳಿ, ನಿಖರವಾದ ಉಲ್ಲೇಖಗಳೊಂದಿಗೆ ಉತ್ತರಿಸುತ್ತೇನೆ.',
    placeholder: 'ಪ್ರಶ್ನೆ ಕೇಳಿ...', failed: 'ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    lostConn: 'ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    micError: 'ನಿಮ್ಮ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
    audioFail: 'ಆಡಿಯೋ ಈಗ ಲಭ್ಯವಿಲ್ಲ.',
    abstainNote: 'ಈ ಮಾಹಿತಿ ದಾಖಲೆಯಲ್ಲಿಲ್ಲ.',
    deleteAll: 'ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿ',
    deleteConfirm: 'ಎಲ್ಲವನ್ನೂ ಅಳಿಸುವುದೇ? ಇದು ನಿಮ್ಮ ದಾಖಲೆ, ಫಲಿತಾಂಶಗಳು ಮತ್ತು ಚಾಟ್ ಅನ್ನು ಅಳಿಸುತ್ತದೆ.',
    deleted: 'ಎಲ್ಲವನ್ನೂ ಅಳಿಸಲಾಗಿದೆ.', deleteFail: 'ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    disclaimer: 'DOC MITRA ಮಾಹಿತಿ ಉದ್ದೇಶಗಳಿಗಾಗಿ ಮಾತ್ರ ವಿವರಣೆಗಳನ್ನು ಒದಗಿಸುತ್ತದೆ. ಇದು ಕಾನೂನು ಸಲಹೆಯಲ್ಲ.',
    kinds: { amount: 'ಮೊತ್ತ', deadline: 'ಗಡುವು', obligation: 'ಬಾಧ್ಯತೆ', consequence: 'ಪರಿಣಾಮ' },
    att: { high: 'ಹೆಚ್ಚು', medium: 'ಮಧ್ಯಮ', low: 'ಕಡಿಮೆ' },
    starters: ['ಪ್ರಮುಖ ದಿನಾಂಕಗಳು ಯಾವುವು?', 'ನಾನು ಎಷ್ಟು ಪಾವತಿಸಬೇಕು?', 'ಏನನ್ನು ಗಮನಿಸಬೇಕು?'],
    newDoc: 'ಹೊಸ ದಾಖಲೆ', navWorkspace: 'ಕಾರ್ಯಕ್ಷೇತ್ರ', navRecent: 'ಇತ್ತೀಚಿನವು', navSettings: 'ಸೆಟ್ಟಿಂಗ್ಸ್',
    navHome: 'ಮುಖಪುಟ', navChat: 'ಚಾಟ್', privacyBadge: 'ಗೋಪ್ಯತೆ ಮೊದಲು',
    privacyText: 'ದಾಖಲೆಗಳನ್ನು ತಾತ್ಕಾಲಿಕವಾಗಿ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತದೆ.',
    privacyDetail: 'ನಿಮ್ಮ ದಾಖಲೆಗಳನ್ನು Google ನ Gemini API ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.',
    heroTitle1: 'ಯಾವುದೇ ದಾಖಲೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.', heroTitle2: 'ಮುಂದೆ ಏನು ಮಾಡಬೇಕೆಂದು ತಿಳಿಯಿರಿ.',
    heroSub: 'ದಾಖಲೆಯನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಸರಳ ವಿವರಣೆ ಪಡೆಯಿರಿ.',
    uploadFile: 'PDF ಅಥವಾ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ', uploadLimit: 'PDF, JPG, PNG (ಗರಿಷ್ಠ 8MB)',
    scanDoc: 'ದಾಖಲೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ', scanDesc: 'ಕ್ಯಾಮೆರಾ ಬಳಸಿ',
    language: 'ಭಾಷೆ', simpleWords: 'ಸರಳ ಪದಗಳು',
    modalTitle: 'ಮೂಲ ಸಾಕ್ಷ್ಯ', chatTitle: 'DOC MITRA ಸಹಾಯಕ', chatStatus: '● ಮೂಲದೊಂದಿಗೆ ಲಿಂಕ್ ಆಗಿದೆ',
    chatGreeting: 'ನಮಸ್ಕಾರ! ಈ ದಾಖಲೆಯ ಬಗ್ಗೆ ಏನನ್ನಾದರೂ ಕೇಳಿ.',
    chatPlaceholder: 'ಪ್ರಶ್ನೆ ಕೇಳಿ...', chartTitle: 'ಹಣಕಾಸು ವಿಶ್ಲೇಷಣೆ', addCal: 'ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ',
    exportBtn: 'ರಫ್ತು', compareBtn: 'ಹೋಲಿಕೆ', compareTitle: 'ಹೋಲಿಕೆ ಫಲಿತಾಂಶ',
    preferences: 'ಆದ್ಯತೆಗಳು', about: 'DOC MITRA ಬಗ್ಗೆ',
    aboutText: 'DOC MITRA ಎಂಬುದು AI-ಚಾಲಿತ ದಾಖಲೆ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವ ವೇದಿಕೆಯಾಗಿದೆ.',
    missingTitle: 'ಈ ದಾಖಲೆಯಲ್ಲಿ ಇಲ್ಲದಿರುವುದು',
    missingDesc: 'ಇವು ದಾಖಲೆಯಲ್ಲಿ ಸ್ಪಷ್ಟವಾಗಿ ಉಲ್ಲೇಖಿಸದ ವಿವರಗಳಾಗಿವೆ.',
    progress: 'ಪ್ರಗತಿ', completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ', proUser: 'ಪ್ರೊ ಬಳಕೆದಾರ'
  }
};

window.t = (k) => (T[currentLanguage] || T.English)[k];
window.tk = (grp, k) => { const g = (T[currentLanguage] || T.English)[grp]; return (g && g[k]) || k; };
window.esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- static UI localization ----------
function applyStatic() {
    const langData = T[currentLanguage] || T.English;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (langData[key]) el.textContent = langData[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (langData[key]) el.placeholder = langData[key];
    });
}

window.setLang = function(lang) {
    currentLanguage = ['Telugu', 'Hindi', 'Tamil', 'Kannada'].includes(lang) ? lang : 'English';
    currentTTSLang = currentLanguage === 'Telugu' ? 'te-IN' : 
                     currentLanguage === 'Hindi' ? 'hi-IN' : 
                     currentLanguage === 'Tamil' ? 'ta-IN' : 
                     currentLanguage === 'Kannada' ? 'kn-IN' : 'en-IN';
    applyStatic();
}

// ---------- Camera Implementation ----------
let cameraStream = null;

window.openCamera = async function() {
    const modal = document.getElementById('camera-modal');
    const video = document.getElementById('camera-preview');
    
    try {
        // Try to open actual camera
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        video.srcObject = cameraStream;
        modal.style.display = 'flex';
    } catch (err) {
        console.warn("Camera access failed, falling back to file input:", err);
        // Fallback to file input if camera not available or permission denied
        cameraInputFallback.click();
    }
}

window.closeCamera = function() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    document.getElementById('camera-modal').style.display = 'none';
}

window.capturePhoto = function() {
    const video = document.getElementById('camera-preview');
    const canvas = document.getElementById('camera-canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    canvas.toBlob((blob) => {
        const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
        handleFileSelect(file);
        closeCamera();
    }, 'image/jpeg', 0.9);
}

// ---------- Navigation & Settings ----------
window.showView = function(viewId) {
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active-view'));
    const target = document.getElementById(viewId + '-view');
    if(target) target.classList.add('active-view');
    
    document.querySelectorAll('.side-nav a').forEach(el => el.classList.remove('active'));
    if (viewId === 'home') { const el = document.getElementById('nav-workspace'); if(el) el.classList.add('active'); }
    if (viewId === 'settings') { const el = document.getElementById('nav-settings'); if(el) el.classList.add('active'); }
}

window.updateSettingsLang = async function(lang) {
    setLang(lang);
    if(document.getElementById('language')) document.getElementById('language').value = lang;
    localStorage.setItem('docmitra_lang', lang);

    if (currentDocId && workspaceView.classList.contains('active-view')) {
        workspaceView.classList.remove('active-view');
        processingView.classList.add('active-view');
        processingView.innerHTML = `<div style="text-align:center; margin-top:100px;">
            <div class="icon-circle animate-pulse" style="width:80px;height:80px; margin:0 auto 24px; background:var(--gold-glow);">
                <span class="material-symbols-rounded" style="font-size:40px; color:var(--gold);">translate</span>
            </div>
            <h2 class="animate-fade-up">${t('transcribing')}</h2>
        </div>`;

        try {
            const res = await fetch(`/api/documents/${currentDocId}/explain`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ language: lang, simple: document.getElementById('simple-mode').checked })
            });
            const data = await res.json();
            if (data.status === 'ready') {
                showWorkspace(data.analysis);
            } else {
                showToast("Failed to translate. Please try again.", 'error');
                window.location.reload();
            }
        } catch (e) {
            showToast("Connection error during translation.", 'error');
            window.location.reload();
        }
    }
}

window.updateSettingsSimple = function(isChecked) {
    if(document.getElementById('simple-mode')) document.getElementById('simple-mode').checked = isChecked;
    localStorage.setItem('docmitra_simple', isChecked);
}

// ---------- file selection ----------
function handleFileSelect(file) {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) return showToast(t('badFile'), 'error');
    if (file.size > 8 * 1024 * 1024) return showToast(t('bigFile'), 'error');
    
    selectedFile = file;
    window.selectedFile = file; 
    
    fileNameSpan.textContent = file.name;
    fileNameDisplay.style.display = 'flex';
    
    const consent = document.getElementById('consent-check');
    submitBtn.disabled = !(consent && consent.checked);
    
    dropZone.style.borderColor = 'var(--gold)';
}

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.background = 'var(--gold-glow)'; });
dropZone.addEventListener('dragleave', () => { dropZone.style.background = 'var(--bg)'; });
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.background = 'var(--bg)';
    if (e.dataTransfer.files.length) handleFileSelect(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });
cameraInputFallback.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });

function resetSubmit() {
    submitBtn.innerHTML = `<span data-i18n="explainBtn">${t('explainBtn')}</span> <span class="material-symbols-rounded">arrow_forward</span>`;
    const consent = document.getElementById('consent-check');
    submitBtn.disabled = !(consent && consent.checked && window.selectedFile);
}

// ---------- upload ----------
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setLang(langSelect.value);
    submitBtn.textContent = t('uploading');
    submitBtn.disabled = true;
    if (window.currentAudio) window.currentAudio.pause();

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('language', currentLanguage);
    formData.append('simple', document.getElementById('simple-mode').checked);

    try {
        const res = await fetch('/api/documents', { method: 'POST', body: formData });
        if (!res.ok) {
            let msg = 'Upload failed';
            try { const j = await res.json(); msg = String(j.detail || msg); } catch (_) {}
            throw new Error(msg);
        }
        const data = await res.json();
        currentDocId = data.doc_id;
        saveToHistory(data.doc_id, selectedFile.name, currentLanguage);
        
        homeView.classList.remove('active-view');
        processingView.classList.add('active-view');
        processingView.innerHTML = `
            <div style="text-align:center; margin-top:100px;">
                <div class="icon-circle animate-pulse" style="width:80px;height:80px; margin:0 auto 24px; background:var(--gold-glow);">
                    <span class="material-symbols-rounded" style="font-size:40px; color:var(--gold);">auto_awesome</span>
                </div>
                <h2 class="animate-fade-up">${t('reading')}</h2>
                <p class="animate-fade-up" id="process-stage" style="color: var(--slate-500); margin-top:8px;">${t('extractingInit')}</p>
            </div>`;
        pollStatus(currentDocId);
    } catch (err) {
        showToast(err.message, 'error');
        resetSubmit();
    }
});

function showProcessError(msg) {
    processingView.innerHTML = `<h2 style="color: var(--rose); text-align:center; margin-top:100px;">${t('error')}</h2><p style="text-align:center;">${esc(msg)}</p><button class="btn btn-primary" style="margin:20px auto; display:block;" onclick="window.location.reload()">${t('tryAgain')}</button>`;
}

function pollStatus(docId) {
    const stageText = document.getElementById('process-stage');
    const interval = setInterval(async () => {
        try {
            const res = await fetch(`/api/documents/${docId}`);
            const data = await res.json();
            if (data.stage === 'transcribing') stageText.textContent = t('transcribing');
            else if (data.stage === 'analysing') stageText.textContent = t('analysing');
            else if (data.stage === 'validating') stageText.textContent = t('validating');
            if (data.status === 'ready') {
                clearInterval(interval);
                showWorkspace(data.analysis);
            } else if (data.status === 'error') {
                clearInterval(interval);
                showProcessError(data.error_message);
            }
        } catch (err) {
            clearInterval(interval);
            showProcessError(t('lostConn'));
        }
    }, 3000);
}

// ---------- read aloud (server-side TTS) ----------
window.speakText = function(text, btnElement) {
    if (window.currentAudio) { window.currentAudio.pause(); window.currentAudio.currentTime = 0; }
    const langCode = currentTTSLang.split('-')[0];
    const audio = new Audio(`/api/tts?text=${encodeURIComponent(text)}&lang=${langCode}`);
    window.currentAudio = audio;
    if (btnElement) {
        const originalHtml = btnElement.innerHTML;
        const restore = () => { btnElement.innerHTML = originalHtml; btnElement.onclick = () => speakText(text, btnElement); };
        audio.onplay = () => {
            btnElement.innerHTML = '<span class="material-symbols-rounded">volume_off</span> ' + t('stop');
            btnElement.onclick = (e) => { e.preventDefault(); audio.pause(); restore(); };
        };
        audio.onended = restore;
        audio.onerror = () => { restore(); showToast(t('audioFail'), 'error'); };
    }
    audio.play().catch(() => showToast(t('audioFail'), 'error'));
}

// ---------- workspace ----------
window.showWorkspace = function(analysis) {
    processingView.classList.remove('active-view');
    workspaceView.classList.add('active-view');
    evidenceStore = [];
    
    const langClassMap = { 'Telugu': 'te-text', 'Hindi': 'hi-text', 'Tamil': 'ta-text', 'Kannada': 'kn-text' };
    const isRegional = langClassMap[currentLanguage] || '';
    
    const evLink = (ev) => {
        const e = ev && ev[0];
        if (!e) return '';
        evidenceStore.push({ page: e.page, quote: e.quote });
        return `onclick="showEvidenceAt(${evidenceStore.length - 1})"`;
    };

    // SMART CHART
    const amounts = analysis.facts.filter(f => f.kind.toLowerCase() === 'amount' && f.value.match(/\d/));
    let chartHtml = '';
    if (amounts.length > 0) {
        let maxVal = 0;
        const chartBars = amounts.map(a => {
            const num = parseFloat(a.value.replace(/[^0-9.]/g, ''));
            if (num > maxVal) maxVal = num;
            return { label: a.label, num: num, valStr: a.value };
        }).map(a => {
            const pct = maxVal > 0 ? (a.num / maxVal) * 100 : 0;
            return `
                <div style="margin-bottom:12px;">
                    <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:4px;">
                        <span>${esc(a.label)}</span>
                        <strong>${esc(a.valStr)}</strong>
                    </div>
                    <div style="width:100%; background:var(--slate-200); height:8px; border-radius:4px; overflow:hidden;">
                        <div style="width:${pct}%; background:var(--gold); height:100%;"></div>
                    </div>
                </div>
            `;
        }).join('');
        chartHtml = `
            <div class="card animate-fade-up" style="margin-bottom:32px; animation-delay:0.05s;">
                <h2 class="section-title">📊 ${t('chartTitle')}</h2>
                ${chartBars}
            </div>
        `;
    }

    // FACTS + CALENDAR + CLICK TO SOURCE
    const factsHtml = analysis.facts.map(f => {
        const isDeadline = f.kind.toLowerCase() === 'deadline' || f.value.match(/20[2-3][0-9]/);
        const calBtn = isDeadline ? `<button onclick="event.stopPropagation(); addToCalendar('${esc(f.value).replace(/'/g, "\\'")}','${esc(f.label).replace(/'/g, "\\'")}')" style="background:none;border:none;cursor:pointer;color:var(--gold);font-size:0.75rem;display:flex;align-items:center;gap:2px;margin-top:8px;"><span class="material-symbols-rounded" style="font-size:14px;">calendar_month</span> ${t('addCal')}</button>` : '';
        
        const ev = f.evidence && f.evidence[0];
        let clickAttr = '';
        if (ev) {
            evidenceStore.push({ page: ev.page, quote: ev.quote });
            clickAttr = `onclick="showEvidenceAt(${evidenceStore.length - 1})" style="cursor:pointer;"`;
        }

        return `
        <div class="fact-card ${isRegional}" ${clickAttr}>
            <div class="fact-kind">${esc(tk('kinds', String(f.kind).toLowerCase()))}</div>
            <div class="fact-value">${esc(f.value)}</div>
            <div class="fact-label">${esc(f.label)}</div>
            ${ev ? `<div style="font-size:0.7rem; color:var(--gold); margin-top:8px;">🔍 ${t('tapVerify')}</div>` : ''}
            ${calBtn}
        </div>`;
    }).join('') || `<p>${t('noFacts')}</p>`;

    const risksHtml = analysis.risks.map(r => {
        const a = String(r.attention).toLowerCase();
        const att = ['high', 'medium', 'low'].includes(a) ? a : 'low';
        const ev = r.evidence && r.evidence[0];
        let clickAttr = '';
        if (ev) {
            evidenceStore.push({ page: ev.page, quote: ev.quote });
            clickAttr = `onclick="showEvidenceAt(${evidenceStore.length - 1})"`;
        }
        return `
        <div class="risk-card ${att} ${isRegional}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
                <div style="font-weight:600; font-size:1.1rem;">${esc(r.clause_type)}</div>
                <div class="badge badge-${att}">${esc(tk('att', att))}</div>
            </div>
            <div class="risk-quote" ${clickAttr}>"${esc(r.clause_says)}"${clickAttr ? `<span style="font-size:0.75rem; color:var(--gold); display:block; margin-top:8px;">🔍 ${t('tapVerify')}</span>` : ''}</div>
            <div style="font-size:0.95rem; color:var(--ink); margin-bottom:8px;"><strong>${t('why')}:</strong> ${esc(r.why_it_matters)}</div>
            ${r.suggested_question ? `<div style="font-size:0.85rem; color:var(--gold);"><strong>${t('suggestion')}:</strong> ${esc(r.suggested_question)}</div>` : ''}
        </div>`;
    }).join('') || `<p>${t('noRisks')}</p>`;

    // CHECKLIST WITH PROGRESS
    const totalTasks = analysis.checklist.length;
    let doneTasks = 0;
    const checklistHtml = analysis.checklist.map((c, idx) => {
        const isDoc = c.origin === 'document';
        if (!window.checklistState) window.checklistState = {};
        const isChecked = window.checklistState[idx] ? 'checked' : '';
        if (isChecked) doneTasks++;

        return `
        <label class="checklist-item ${!isDoc ? 'suggestion' : ''} ${isRegional}">
            <input type="checkbox" ${isChecked} onchange="window.checklistState[${idx}] = this.checked; this.parentElement.style.opacity = this.checked ? 0.5 : 1; updateChecklistProgress();">
            <div>
                <div style="font-weight:500;">${esc(c.task)}</div>
                ${c.due ? `<div style="font-size:0.8rem; color:var(--slate-500); margin-top:4px;">📅 ${esc(c.due)}</div>` : ''}
                ${!isDoc ? `<div style="font-size:0.8rem; color:var(--gold); margin-top:4px;">${t('aiSuggestion')}</div>` : ''}
            </div>
        </label>`;
    }).join('') || `<p>${t('noChecklist')}</p>`;

    const progressHtml = totalTasks > 0 ? `
        <div style="background: var(--surface); padding: 16px; border-radius: var(--radius-md); border: 1px solid var(--slate-200); margin-bottom: 20px;">
            <div style="display:flex; justify-content:space-between; font-size:0.9rem; font-weight:600; color:var(--gold); margin-bottom:8px;">
                <span>${t('progress')}</span>
                <span id="chk-progress-text">${doneTasks} of ${totalTasks} ${t('completed')}</span>
            </div>
            <div style="width:100%; background:var(--slate-200); height:8px; border-radius:4px; overflow:hidden;">
                <div id="chk-progress-bar" style="width:${(doneTasks/totalTasks)*100}%; background:var(--gold); height:100%; transition:width 0.3s ease;"></div>
            </div>
        </div>
    ` : '';

    // MISSING INFO PANEL
    let missingHtml = '';
    if (analysis.missing && analysis.missing.length > 0) {
        const missingItems = analysis.missing.map(m => `
            <div style="background: var(--surface); padding: 16px; border-radius: var(--radius-md); border-left: 3px solid var(--gold); margin-bottom: 12px; ${isRegional}">
                <div style="font-weight: 600; color: var(--ink); margin-bottom: 4px;">${esc(m.term)}</div>
                <div style="font-size: 0.9rem; color: var(--slate-500);">${esc(m.why_it_matters)}</div>
                ${m.suggested_question ? `<div style="font-size: 0.85rem; color: var(--gold); margin-top: 8px;"><strong>${t('suggestion')}:</strong> ${esc(m.suggested_question)}</div>` : ''}
            </div>
        `).join('');
        
        missingHtml = `
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.25s;">
            <h2 class="section-title" style="color: var(--rose);">❓ ${t('missingTitle')}</h2>
            <p style="font-size: 0.9rem; color: var(--slate-500); margin-bottom: 16px;">${t('missingDesc')}</p>
            ${missingItems}
        </div>`;
    }

    document.getElementById('insights-pane').innerHTML = `
        <div class="card animate-fade-up" style="margin-bottom: 24px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
                <h2 class="section-title" style="margin:0;">📋 ${t('summary')}</h2>
                <button class="tts-btn" onclick="speakText(document.getElementById('summary-text').innerText, this)">
                    <span class="material-symbols-rounded">volume_up</span> ${t('readAloud')}
                </button>
            </div>
            <p id="summary-text" style="font-size: 1.05rem; line-height: 1.7; color: var(--ink);" class="${isRegional}">${esc(analysis.summary)}</p>
        </div>
        ${chartHtml}
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.1s;">
            <h2 class="section-title">🔑 ${t('facts')}</h2>
            <div class="facts-grid">${factsHtml}</div>
        </div>
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.2s;">
            <h2 class="section-title">⚠️ ${t('risks')}</h2>
            ${risksHtml}
        </div>
        
        ${missingHtml}

        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.3s;">
            <h2 class="section-title">📌 ${t('checklist')}</h2>
            ${progressHtml}
            <div>${checklistHtml}</div>
        </div>

        <div class="disclaimer" style="margin-top: 40px; font-size: 0.8rem; text-align: center; border-top: 1px solid var(--slate-200); padding-top: 20px;">
            ⚖️ <span>${t('disclaimer')}</span>
        </div>
    `;
    
    if (typeof renderChatIntro === 'function') {
        renderChatIntro();
    }
}

window.updateChecklistProgress = function() {
    const total = document.querySelectorAll('.checklist-item').length;
    let done = 0;
    document.querySelectorAll('.checklist-item input').forEach(chk => {
        if(chk.checked) done++;
    });
    
    const textEl = document.getElementById('chk-progress-text');
    const barEl = document.getElementById('chk-progress-bar');
    
    if (textEl) textEl.textContent = `${done} of ${total} ${t('completed')}`;
    if (barEl) barEl.style.width = `${total > 0 ? (done/total)*100 : 0}%`;
}

// ---------- evidence modal ----------
window.showEvidence = function(page, quote) {
    document.getElementById('modal-page').textContent = page ? `${t('page')} ${page}` : t('pageUnknown');
    document.getElementById('modal-quote').textContent = `"${quote}"`;
    evidenceModal.style.display = 'flex';
}
window.showEvidenceAt = function(i) {
    const e = evidenceStore[i];
    if (e) showEvidence(e.page, e.quote);
}
evidenceModal.addEventListener('click', (e) => { if (e.target === evidenceModal) evidenceModal.style.display = 'none'; });

// ---------- CALENDAR ICS EXPORT ----------
window.addToCalendar = function(dateStr, title) {
    let targetDate = new Date(dateStr);
    if (isNaN(targetDate.getTime())) { targetDate = new Date(); }

    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    const dtDate = `${year}${month}${day}`;
    
    const icsContent = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DOC MITRA//EN", "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT", `UID:${Date.now()}@docmitra.com`, `DTSTAMP:${dtDate}T000000Z`,
        `DTSTART;VALUE=DATE:${dtDate}`, `DTEND;VALUE=DATE:${dtDate}`, `SUMMARY:${title}`,
        `DESCRIPTION:Deadline from DOC MITRA: ${dateStr}`,
        "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:Reminder: ${title} is due tomorrow!`, "END:VALARM",
        "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:Reminder: ${title} is due in 2 hours!`, "END:VALARM",
        "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DocMitra_Deadline_${dtDate}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// ---------- DOCUMENT HISTORY ----------
window.saveToHistory = function(docId, fileName, lang) {
    let history = JSON.parse(localStorage.getItem('docmitra_history') || '[]');
    history = history.filter(h => h.id !== docId);
    history.unshift({ id: docId, name: fileName || 'Document', lang: lang, date: new Date().toLocaleDateString() });
    if (history.length > 5) history.pop();
    localStorage.setItem('docmitra_history', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const list = document.getElementById('history-list');
    if (!list) return;
    let history = JSON.parse(localStorage.getItem('docmitra_history') || '[]');
    
    if (history.length === 0) {
        list.innerHTML = `<p style="font-size:0.8rem; color:var(--slate-500);">No recent docs</p>`;
        return;
    }
    
    list.innerHTML = history.map(h => `
        <div onclick="loadHistoryDoc('${h.id}', '${h.lang}')" style="cursor:pointer; padding:10px; border-radius:8px; background:var(--surface-hover); border:1px solid var(--slate-200); transition:all 0.2s;">
            <div style="font-size:0.85rem; font-weight:600; color:var(--ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(h.name)}</div>
            <div style="font-size:0.7rem; color:var(--slate-500);">${h.date} • ${h.lang}</div>
        </div>
    `).join('');
}

window.loadHistoryDoc = async function(docId, lang) {
    currentDocId = docId;
    setLang(lang);
    langSelect.value = lang;
    homeView.classList.remove('active-view');
    workspaceView.classList.remove('active-view');
    processingView.classList.add('active-view');
    processingView.innerHTML = `<div style="text-align:center; margin-top:100px;"><h2>Loading document...</h2></div>`;
    
    try {
        const res = await fetch(`/api/documents/${docId}`);
        const data = await res.json();
        if (data.status === 'ready') {
            showWorkspace(data.analysis);
        } else {
            showToast("This document session has expired. Please upload again.", 'error');
            window.location.reload();
        }
    } catch (e) {
        showToast("Connection error.", 'error');
        window.location.reload();
    }
}

// ---------- DOCUMENT COMPARISON ----------
window.compareDocument = async function(event) {
    const file = event.target.files[0];
    if (!file || !currentDocId) return;

    document.getElementById('compare-modal').style.display = 'flex';
    document.getElementById('compare-content').innerHTML = '<div class="animate-pulse">Uploading and comparing...</div>';

    const formData = new FormData();
    formData.append('file', file);
    formData.append('doc_id_1', currentDocId);

    try {
        const res = await fetch('/api/compare', { method: 'POST', body: formData });
        const data = await res.json();
        
        if (data.detail) throw new Error(data.detail);
        
        const cleanHtml = data.comparison.replace(/<script.*?>.*?<\/script>/gi, '').replace(/on\w+=".*?"/gi, '');
        document.getElementById('compare-content').innerHTML = cleanHtml;
    } catch (err) {
        document.getElementById('compare-content').innerHTML = `<span style="color:var(--rose)">Error: ${esc(err.message)}</span>`;
    }
}

// ---------- INITIALIZATION ----------
function initApp() {
    console.log("initApp running");
    const savedLang = localStorage.getItem('docmitra_lang') || 'English';
    const savedSimple = localStorage.getItem('docmitra_simple') === 'true';

    setLang(savedLang);
    if(document.getElementById('language')) document.getElementById('language').value = savedLang;
    if(document.getElementById('settings-language')) document.getElementById('settings-language').value = savedLang;
    
    if(document.getElementById('simple-mode')) document.getElementById('simple-mode').checked = savedSimple;
    if(document.getElementById('settings-simple')) document.getElementById('settings-simple').checked = savedSimple;
    
    renderHistory();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}