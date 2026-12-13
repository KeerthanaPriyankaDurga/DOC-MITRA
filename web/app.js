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
const langCurrentText = document.getElementById('lang-current-text');
const langDropdown = document.getElementById('lang-dropdown');

// ---------- state ----------
let selectedFile = null;
window.selectedFile = null;
let currentDocId = null;
let currentLanguage = 'English';
let currentTTSLang = 'en-IN';
let evidenceStore = [];
window.checklistState = {};
let currentAnalysis = null;
// DOCMITRA_HACKATHON_PATCH_V1
let globalLanguage = 'English';
let currentSimple = false;
let viewEpoch = 0;
const supportedLanguages = ['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada'];
const normalizeLang = lang => supportedLanguages.includes(lang) ? lang : 'English';
function readHistory() {
    try { const data = JSON.parse(localStorage.getItem('docmitra_history') || '[]'); return Array.isArray(data) ? data : []; }
    catch (_) { return []; }
}
function writeHistory(items) { localStorage.setItem('docmitra_history', JSON.stringify(items)); }
function effectiveLanguage(docId) {
    const item = readHistory().find(h => h.id === docId);
    return item && supportedLanguages.includes(item.override) ? item.override : globalLanguage;
}
function setGlobalLanguage(lang) {
    globalLanguage = normalizeLang(lang);
    localStorage.setItem('docmitra_lang', globalLanguage);
    const settings = document.getElementById('settings-language');
    if (settings) settings.value = globalLanguage;
    renderHistory();
}
function updateHistoryItem(docId, updates) {
    writeHistory(readHistory().map(h => h.id === docId ? {...h, ...updates} : h));
    renderHistory();
}
function clearDocumentLocal(docId) {
    writeHistory(readHistory().filter(h => h.id !== docId));
    Object.keys(localStorage).filter(k => k === `checklist_${docId}` || k.startsWith(`checklist_${docId}_`)).forEach(k => localStorage.removeItem(k));
    renderHistory();
}
// Documents live in the server session, not in localStorage history.
function recoverMissingDocument(docId, epoch) {
    if (currentDocId !== docId || viewEpoch !== epoch) return;
    clearDocumentLocal(docId);
    currentDocId = null; currentAnalysis = null; evidenceStore = [];
    chatInput.value = ''; chatMessages.replaceChildren();
    document.getElementById('insights-pane').replaceChildren();
    showView('home');
    showToast('Document session unavailable. Please upload the document again.', 'error');
}
function activeProcessing(docId, epoch) {
    return currentDocId === docId && viewEpoch === epoch && processingView.classList.contains('active-view');
}
function acceptAnalysis(docId, data, epoch) {
    if (!activeProcessing(docId, epoch)) return;
    if (!data.analysis || !supportedLanguages.includes(data.language)) throw new Error('Invalid analysis response');
    setLang(data.language);
    currentSimple = Boolean(data.simple);
    updateHistoryItem(docId, {...(data.name ? {name: data.name} : {}), lang: data.language});
    showWorkspace(data.analysis);
}


// ---------- TOAST ----------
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
    validating: 'Verifying source evidence...', uploading: 'Uploading...', explainBtn: 'Explain Document',
    badFile: 'Please select a valid PDF, JPG, or PNG file.', bigFile: 'File is larger than 8 MB.',
    summary: 'Summary', facts: 'Key Facts', risks: 'Risks & Attention', checklist: 'Action Checklist',
    readAloud: 'Read Aloud', stop: 'Stop', listen: 'Listen', tapVerify: 'Tap to verify source',
    why: 'Why it matters', suggestion: 'Suggestion', aiSuggestion: 'AI suggestion',
    noFacts: 'No facts found.', noRisks: 'No risks found.', noChecklist: 'No checklist items.',
    page: 'Page', pageUnknown: 'Page unknown', error: 'Error', tryAgain: 'Try Again',
    greeting: "Hello! Ask me anything about this document.",
    placeholder: 'Ask a question...', failed: 'Could not connect. Please try again.',
    lostConn: 'Connection lost. Please try again.', micError: 'Could not hear you.',
    audioFail: 'Audio is not available right now.', abstainNote: '',
    deleteAll: 'Delete everything',
    deleteConfirm: 'Delete everything? This cannot be undone.',
    deleted: 'Everything was deleted.', deleteFail: 'Could not delete.',
    disclaimer: 'DOC MITRA provides AI explanations for informational purposes only. It is not legal, financial, or medical advice. Even when the AI quotes a real line, its interpretation may contain errors. Always verify with the original document or a professional.',
    kinds: { amount: 'Amount', deadline: 'Deadline', obligation: 'Obligation', consequence: 'Consequence' },
    att: { high: 'High', medium: 'Medium', low: 'Low' },
    starters: ['What are the important dates?', 'How much do I have to pay?', 'What should I be careful about?'],
    newDoc: 'New Document', navWorkspace: 'Workspace', navRecent: 'Recent Docs', navSettings: 'Settings',
    navHome: 'Home', navChat: 'Chat', privacyBadge: 'Privacy First',
    privacyText: 'Documents are processed temporarily. No permanent storage.',
    privacyDetail: 'Your uploaded documents are sent to Google\'s Gemini API for processing. Results are held temporarily in this session.',
    heroTitle1: 'Understand Every Document.', heroTitle2: 'Know What to Do Next.',
    heroSub: 'Upload a document and get a plain-language explanation, key facts, and verified proof.',
    uploadFile: 'Upload PDF or Image', uploadLimit: 'PDF, JPG, PNG (Max 8MB)',
    scanDoc: 'Scan Document', scanDesc: 'Use your camera',
    language: 'Language', simpleWords: 'Explanation Style',
    modalTitle: 'Source Evidence', chatTitle: 'DOC MITRA Assistant', chatStatus: '● Grounded in Source',
    chatGreeting: "Hello! Ask me anything about this document.",
    chatPlaceholder: 'Ask a question...', chartTitle: 'Financial Breakdown', addCal: 'Add to Calendar',
    exportBtn: 'Export', compareBtn: 'Compare', compareTitle: 'Comparison Result',
    preferences: 'Preferences', about: 'About DOC MITRA',
    aboutText: 'DOC MITRA is an AI-powered document understanding platform.',
    missingTitle: "What This Document Doesn't Say",
    missingDesc: 'Expected protections or details not explicitly mentioned:',
    beforeSign: 'Before You Sign', beforeSignDesc: 'Key questions to ask before signing:',
    shareWA: 'Share on WhatsApp', copyQ: 'Copy Questions',
    trustVerified: 'facts verified by code', trustRisks: 'risks analyzed', trustHighRisk: 'high-risk flags',
    progress: 'Progress', completed: 'completed',
    start: 'Start', verifyLabel: 'Verify'
  },
  Telugu: {
    reading: 'మీ పత్రాన్ని చదువుతున్నాం...', extractingInit: 'పత్రంలోని వచనాన్ని తీస్తున్నాం...',
    transcribing: 'పత్రంలోని వచనాన్ని తీస్తున్నాం...', analysing: 'సారాంశం, జాగ్రత్తలు తయారు చేస్తున్నాం...',
    validating: 'మూలంతో సరిచూస్తున్నాం...', uploading: 'అప్‌లోడ్ అవుతోంది...', explainBtn: 'పత్రాన్ని వివరించు',
    badFile: 'దయచేసి సరైన PDF, JPG లేదా PNG ఫైల్ ఎంచుకోండి.', bigFile: 'ఫైల్ 8 MB కంటే పెద్దది.',
    summary: 'సారాంశం', facts: 'ముఖ్యమైన విషయాలు', risks: 'జాగ్రత్తగా చూడాల్సినవి', checklist: 'చేయవలసిన పనులు',
    readAloud: 'చదివి వినిపించు', stop: 'ఆపు', listen: 'వినండి', tapVerify: 'మూలం చూడటానికి నొక్కండి',
    why: 'ఎందుకు ముఖ్యం', suggestion: 'సూచన', aiSuggestion: 'AI సూచన',
    noFacts: 'విషయాలు కనబడలేదు.', noRisks: 'జాగ్రత్తలు ఏవీ లేవు.', noChecklist: 'పనులు లేవు.',
    page: 'పేజీ', pageUnknown: 'పేజీ తెలియదు', error: 'లోపం', tryAgain: 'మళ్లీ ప్రయత్నించండి',
    greeting: 'నమస్కారం! ఈ పత్రం గురించి ఏదైనా అడగండి.',
    placeholder: 'ప్రశ్న అడగండి...', failed: 'కనెక్ట్ కాలేదు.', lostConn: 'కనెక్షన్ తెగిపోయింది.',
    micError: 'మీ మాట వినబడలేదు.', audioFail: 'ఆడియో అందుబాటులో లేదు.', abstainNote: 'పత్రంలో ఈ సమాచారం లేదు.',
    deleteAll: 'అన్నీ తొలగించు', deleteConfirm: 'అన్నీ తొలగించాలా?', deleted: 'తొలగించబడింది.', deleteFail: 'తొలగించలేకపోయాం.',
    disclaimer: 'DOC MITRA వివరణలు సమాచారం కోసమే. ఇవి న్యాయ, ఆర్థిక లేదా వైద్య సలహా కావు. ముఖ్యమైన నిర్ణయాలకు నిపుణుడిని సంప్రదించండి.',
    kinds: { amount: 'మొత్తం', deadline: 'గడువు', obligation: 'బాధ్యత', consequence: 'పరిణామం' },
    att: { high: 'ఎక్కువ', medium: 'మధ్యస్థం', low: 'తక్కువ' },
    starters: ['ముఖ్యమైన తేదీలు ఏవి?', 'ఎంత చెల్లించాలి?', 'జాగ్రత్తగా చూడాల్సినవి ఏవి?'],
    newDoc: 'కొత్త పత్రం', navWorkspace: 'వర్క్‌స్పేస్', navRecent: 'ఇటీవలి', navSettings: 'సెట్టింగ్‌లు',
    navHome: 'హోమ్', navChat: 'చాట్', privacyBadge: 'గోప్యత ముఖ్యం',
    privacyText: 'పత్రాలు తాత్కాలికంగా ప్రాసెస్ చేయబడతాయి.',
    privacyDetail: 'మీ పత్రాలు Gemini API కి పంపబడతాయి. ఫలితాలు తాత్కాలికంగా ఉంచబడతాయి.',
    heroTitle1: 'ఏదైనా పత్రాన్ని అర్థం చేసుకోండి.', heroTitle2: 'తర్వాత ఏమి చేయాలో తెలుసుకోండి.',
    heroSub: 'పత్రాన్ని అప్‌లోడ్ చేయండి మరియు సరళమైన వివరణ పొందండి.',
    uploadFile: 'PDF లేదా ఇమేజ్ అప్‌లోడ్ చేయి', uploadLimit: 'PDF, JPG, PNG (గరిష్టంగా 8MB)',
    scanDoc: 'పత్రాన్ని స్కాన్ చేయి', scanDesc: 'కెమెరా ఉపయోగించండి',
    language: 'భాష', simpleWords: 'వివరణ శైలి',
    modalTitle: 'మూల రుజువు', chatTitle: 'DOC MITRA సహాయకుడు', chatStatus: '● మూలంతో అనుసంధానించబడింది',
    chatGreeting: 'నమస్కారం! ఈ పత్రం గురించి ఏదైనా అడగండి.',
    chatPlaceholder: 'ప్రశ్న అడగండి...', chartTitle: 'ఆర్థిక విశ్లేషణ', addCal: 'క్యాలెండర్‌కు జోడించు',
    exportBtn: 'ప్రింట్', compareBtn: 'పోల్చి చూడు', compareTitle: 'పోలిక ఫలితం',
    preferences: 'ప్రాధాన్యతలు', about: 'DOC MITRA గురించి',
    aboutText: 'DOC MITRA అనేది AI-ఆధారిత పత్ర అవగాహన ప్లాట్‌ఫారమ్.',
    missingTitle: 'ఈ పత్రంలో లేని విషయాలు',
    missingDesc: 'పత్రంలో స్పష్టంగా పేర్కొనని రక్షణలు:',
    beforeSign: 'సంతకం చేసే ముందు', beforeSignDesc: 'సంతకం చేసే ముందు అడగవలసిన ప్రశ్నలు:',
    shareWA: 'వాట్సాప్‌లో పంచుకో', copyQ: 'ప్రశ్నలు కాపీ చేయి',
    trustVerified: 'వాస్తవాలు ధృవీకరించబడ్డాయి', trustRisks: 'రిస్క్‌లు విశ్లేషించబడ్డాయి', trustHighRisk: 'అధిక రిస్క్',
    progress: 'పురోగతి', completed: 'పూర్తయింది',
    start: 'ప్రారంభించు', verifyLabel: 'ధృవీకరించు'
  },
  Hindi: {
    reading: 'दस्तावेज़ पढ़ा जा रहा है...', extractingInit: 'पाठ निकाला जा रहा है...',
    transcribing: 'पाठ निकाला जा रहा है...', analysing: 'सारांश बनाया जा रहा है...',
    validating: 'स्रोत से सत्यापित...', uploading: 'अपलोड हो रहा है...', explainBtn: 'दस्तावेज़ समझाएं',
    badFile: 'कृपया वैध PDF, JPG, या PNG चुनें।', bigFile: 'फ़ाइल 8 MB से बड़ी है।',
    summary: 'सारांश', facts: 'मुख्य तथ्य', risks: 'जोखिम', checklist: 'कार्य सूची',
    readAloud: 'पढ़ें', stop: 'रोकें', listen: 'सुनें', tapVerify: 'स्रोत देखें',
    why: 'क्यों मायने रखता है', suggestion: 'सुझाव', aiSuggestion: 'AI सुझाव',
    noFacts: 'कोई तथ्य नहीं।', noRisks: 'कोई जोखिम नहीं।', noChecklist: 'कोई कार्य नहीं।',
    page: 'पृष्ठ', pageUnknown: 'पृष्ठ अज्ञात', error: 'त्रुटि', tryAgain: 'पुनः प्रयास',
    greeting: 'नमस्ते! इस दस्तावेज़ के बारे में कुछ भी पूछें।',
    placeholder: 'प्रश्न पूछें...', failed: 'कनेक्ट नहीं हो सका।', lostConn: 'कनेक्शन टूट गया।',
    micError: 'आपकी बात सुनाई नहीं दी।', audioFail: 'ऑडियो उपलब्ध नहीं।', abstainNote: 'दस्तावेज़ में यह जानकारी नहीं है।',
    deleteAll: 'सब हटाएं', deleteConfirm: 'सब हटाएं?', deleted: 'हटा दिया गया।', deleteFail: 'नहीं हटाया जा सका।',
    disclaimer: 'DOC MITRA केवल सूचना के लिए स्पष्टीकरण प्रदान करता है। यह कानूनी सलाह नहीं है।',
    kinds: { amount: 'राशि', deadline: 'समय सीमा', obligation: 'दायित्व', consequence: 'परिणाम' },
    att: { high: 'उच्च', medium: 'मध्यम', low: 'कम' },
    starters: ['महत्वपूर्ण तिथियां?', 'कितना भुगतान करना है?', 'किससे सावधान रहें?'],
    newDoc: 'नया दस्तावेज़', navWorkspace: 'कार्यक्षेत्र', navRecent: 'हाल के', navSettings: 'सेटिंग्स',
    navHome: 'होम', navChat: 'चैट', privacyBadge: 'गोपनीयता पहले',
    privacyText: 'दस्तावेज़ अस्थायी रूप से संसाधित होते हैं।',
    privacyDetail: 'आपके दस्तावेज़ Gemini API को भेजे जाते हैं।',
    heroTitle1: 'किसी भी दस्तावेज़ को समझें।', heroTitle2: 'आगे क्या करना है जानें।',
    heroSub: 'दस्तावेज़ अपलोड करें और सरल स्पष्टीकरण प्राप्त करें।',
    uploadFile: 'PDF या छवि अपलोड करें', uploadLimit: 'PDF, JPG, PNG (अधिकतम 8MB)',
    scanDoc: 'दस्तावेज़ स्कैन करें', scanDesc: 'कैमरा उपयोग करें',
    language: 'भाषा', simpleWords: 'स्पष्टीकरण शैली',
    modalTitle: 'स्रोत प्रमाण', chatTitle: 'DOC MITRA सहायक', chatStatus: '● स्रोत से जुड़ा',
    chatGreeting: 'नमस्ते! इस दस्तावेज़ के बारे में पूछें।',
    chatPlaceholder: 'प्रश्न पूछें...', chartTitle: 'वित्तीय विश्लेषण', addCal: 'कैलेंडर में जोड़ें',
    exportBtn: 'निर्यात', compareBtn: 'तुलना', compareTitle: 'तुलना परिणाम',
    preferences: 'प्राथमिकताएं', about: 'DOC MITRA के बारे में',
    aboutText: 'DOC MITRA एक AI-संचालित दस्तावेज़ प्लेटफ़ॉर्म है।',
    missingTitle: 'इस दस्तावेज़ में क्या नहीं है',
    missingDesc: 'अपेक्षित सुरक्षा जो स्पष्ट रूप से उल्लेखित नहीं है:',
    beforeSign: 'हस्ताक्षर से पहले', beforeSignDesc: 'पूछने के लिए प्रश्न:',
    shareWA: 'WhatsApp पर साझा करें', copyQ: 'प्रश्न कॉपी करें',
    trustVerified: 'तथ्य सत्यापित', trustRisks: 'जोखिम विश्लेषित', trustHighRisk: 'उच्च जोखिम',
    progress: 'प्रगति', completed: 'पूर्ण',
    start: 'प्रारंभ', verifyLabel: 'सत्यापित करें'
  },
  Tamil: {
    reading: 'ஆவணம் படிக்கப்படுகிறது...', extractingInit: 'உரை பிரிக்கப்படுகிறது...',
    transcribing: 'உரை பிரிக்கப்படுகிறது...', analysing: 'சுருக்கம் உருவாக்கப்படுகிறது...',
    validating: 'மூலத்துடன் சரிபார்க்கிறது...', uploading: 'பதிவேற்றுகிறது...', explainBtn: 'ஆவணத்தை விளக்கு',
    badFile: 'சரியான PDF, JPG, PNG கோப்பைத் தேர்ந்தெடுக்கவும்.', bigFile: 'கோப்பு 8 MB க்கு மேல்.',
    summary: 'சுருக்கம்', facts: 'முக்கிய உண்மைகள்', risks: 'அபாயங்கள்', checklist: 'செயல் பட்டியல்',
    readAloud: 'படி', stop: 'நிறுத்து', listen: 'கேள்', tapVerify: 'மூலத்தைப் பார்',
    why: 'ஏன் முக்கியம்', suggestion: 'பரிந்துரை', aiSuggestion: 'AI பரிந்துரை',
    noFacts: 'உண்மைகள் இல்லை.', noRisks: 'அபாயங்கள் இல்லை.', noChecklist: 'பணிகள் இல்லை.',
    page: 'பக்கம்', pageUnknown: 'பக்கம் தெரியவில்லை', error: 'பிழை', tryAgain: 'மீண்டும் முயற்சி',
    greeting: 'வணக்கம்! இந்த ஆவணம் பற்றி எதையும் கேளுங்கள்.',
    placeholder: 'கேள்வி கேள்...', failed: 'இணைக்க முடியவில்லை.', lostConn: 'இணைப்பு துண்டிக்கப்பட்டது.',
    micError: 'குரல் கேட்கவில்லை.', audioFail: 'ஆடியோ இல்லை.', abstainNote: 'இந்த தகவல் ஆவணத்தில் இல்லை.',
    deleteAll: 'அனைத்தையும் நீக்கு', deleteConfirm: 'நீக்கவா?', deleted: 'நீக்கப்பட்டது.', deleteFail: 'நீக்க முடியவில்லை.',
    disclaimer: 'DOC MITRA தகவல் நோக்கங்களுக்கு மட்டுமே. இது சட்ட ஆலோசனை அல்ல.',
    kinds: { amount: 'தொகை', deadline: 'காலக்கெடு', obligation: 'கடமை', consequence: 'விளைவு' },
    att: { high: 'அதிகம்', medium: 'நடுத்தரம்', low: 'குறைவு' },
    starters: ['முக்கிய தேதிகள்?', 'எவ்வளவு செலுத்த?', 'எதில் கவனம்?'],
    newDoc: 'புதிய ஆவணம்', navWorkspace: 'பணியிடம்', navRecent: 'சமீபத்தியவை', navSettings: 'அமைப்புகள்',
    navHome: 'முகப்பு', navChat: 'அரட்டை', privacyBadge: 'தனியுரிமை',
    privacyText: 'ஆவணங்கள் தற்காலிகமாக செயலாக்கப்படுகின்றன.',
    privacyDetail: 'ஆவணங்கள் Gemini API க்கு அனுப்பப்படுகின்றன.',
    heroTitle1: 'எந்த ஆவணத்தையும் புரிந்து கொள்ளுங்கள்.', heroTitle2: 'அடுத்து என்ன செய்வது.',
    heroSub: 'ஆவணத்தைப் பதிவேற்றி எளிய விளக்கம் பெறுங்கள்.',
    uploadFile: 'PDF அல்லது படம் பதிவேற்று', uploadLimit: 'PDF, JPG, PNG (8MB வரை)',
    scanDoc: 'ஸ்கேன் செய்', scanDesc: 'கேமரா பயன்படுத்தவும்',
    language: 'மொழி', simpleWords: 'விளக்க நடை',
    modalTitle: 'மூல ஆதாரம்', chatTitle: 'DOC MITRA உதவியாளர்', chatStatus: '● மூலத்துடன் இணைக்கப்பட்டது',
    chatGreeting: 'வணக்கம்! இந்த ஆவணம் பற்றி கேளுங்கள்.',
    chatPlaceholder: 'கேள்வி கேள்...', chartTitle: 'நிதி பகுப்பாய்வு', addCal: 'நாட்காட்டியில் சேர்',
    exportBtn: 'ஏற்றுமதி', compareBtn: 'ஒப்பிடு', compareTitle: 'ஒப்பீடு',
    preferences: 'விருப்பங்கள்', about: 'DOC MITRA பற்றி',
    aboutText: 'DOC MITRA என்பது AI ஆவண புரிதல் தளம்.',
    missingTitle: 'இந்த ஆவணத்தில் இல்லாதவை',
    missingDesc: 'குறிப்பிடப்படாத விவரங்கள்:',
    beforeSign: 'கையெழுத்துக்கு முன்', beforeSignDesc: 'கேட்க வேண்டிய கேள்விகள்:',
    shareWA: 'WhatsApp இல் பகிர்', copyQ: 'நகலெடு',
    trustVerified: 'உண்மைகள் சரிபார்க்கப்பட்டன', trustRisks: 'அபாயங்கள் பரிசோதிக்கப்பட்டன', trustHighRisk: 'அதிக அபாயம்',
    progress: 'முன்னேற்றம்', completed: 'முடிந்தது',
    start: 'தொடங்கு', verifyLabel: 'சரிபார்'
  },
  Kannada: {
    reading: 'ದಾಖಲೆ ಓದಲಾಗುತ್ತಿದೆ...', extractingInit: 'ಪಠ್ಯ ಹೊರತೆಗೆಯಲಾಗುತ್ತಿದೆ...',
    transcribing: 'ಪಠ್ಯ ಹೊರತೆಗೆಯಲಾಗುತ್ತಿದೆ...', analysing: 'ಸಾರಾಂಶ ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    validating: 'ಮೂಲದೊಂದಿಗೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...', uploading: 'ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ...', explainBtn: 'ದಾಖಲೆ ವಿವರಿಸಿ',
    badFile: 'ಮಾನ್ಯ PDF, JPG, PNG ಆಯ್ಕೆಮಾಡಿ.', bigFile: 'ಫೈಲ್ 8 MB ಗಿಂತ ದೊಡ್ಡದು.',
    summary: 'ಸಾರಾಂಶ', facts: 'ಪ್ರಮುಖ ಅಂಶಗಳು', risks: 'ಅಪಾಯಗಳು', checklist: 'ಕ್ರಿಯಾ ಪಟ್ಟಿ',
    readAloud: 'ಓದಿ', stop: 'ನಿಲ್ಲಿಸು', listen: 'ಕೇಳು', tapVerify: 'ಮೂಲ ನೋಡಿ',
    why: 'ಏಕೆ ಮುಖ್ಯ', suggestion: 'ಸಲಹೆ', aiSuggestion: 'AI ಸಲಹೆ',
    noFacts: 'ಅಂಶಗಳಿಲ್ಲ.', noRisks: 'ಅಪಾಯಗಳಿಲ್ಲ.', noChecklist: 'ಕೆಲಸಗಳಿಲ್ಲ.',
    page: 'ಪುಟ', pageUnknown: 'ಪುಟ ತಿಳಿದಿಲ್ಲ', error: 'ದೋಷ', tryAgain: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    greeting: 'ನಮಸ್ಕಾರ! ಈ ದಾಖಲೆ ಬಗ್ಗೆ ಏನನ್ನಾದರೂ ಕೇಳಿ.',
    placeholder: 'ಪ್ರಶ್ನೆ ಕೇಳಿ...', failed: 'ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.', lostConn: 'ಸಂಪರ್ಕ ಕಡಿತ.',
    micError: 'ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ.', audioFail: 'ಆಡಿಯೋ ಇಲ್ಲ.', abstainNote: 'ಈ ಮಾಹಿತಿ ದಾಖಲೆಯಲ್ಲಿಲ್ಲ.',
    deleteAll: 'ಎಲ್ಲವನ್ನೂ ಅಳಿಸಿ', deleteConfirm: 'ಅಳಿಸುವುದೇ?', deleted: 'ಅಳಿಸಲಾಗಿದೆ.', deleteFail: 'ಅಳಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    disclaimer: 'DOC MITRA ಮಾಹಿತಿ ಉದ್ದೇಶಗಳಿಗಾಗಿ ಮಾತ್ರ. ಇದು ಕಾನೂನು ಸಲಹೆಯಲ್ಲ.',
    kinds: { amount: 'ಮೊತ್ತ', deadline: 'ಗಡುವು', obligation: 'ಬಾಧ್ಯತೆ', consequence: 'ಪರಿಣಾಮ' },
    att: { high: 'ಹೆಚ್ಚು', medium: 'ಮಧ್ಯಮ', low: 'ಕಡಿಮೆ' },
    starters: ['ಪ್ರಮುಖ ದಿನಾಂಕಗಳು?', 'ಎಷ್ಟು ಪಾವತಿಸಬೇಕು?', 'ಏನನ್ನು ಗಮನಿಸಬೇಕು?'],
    newDoc: 'ಹೊಸ ದಾಖಲೆ', navWorkspace: 'ಕಾರ್ಯಕ್ಷೇತ್ರ', navRecent: 'ಇತ್ತೀಚಿನವು', navSettings: 'ಸೆಟ್ಟಿಂಗ್ಸ್',
    navHome: 'ಮುಖಪುಟ', navChat: 'ಚಾಟ್', privacyBadge: 'ಗೋಪ್ಯತೆ',
    privacyText: 'ದಾಖಲೆಗಳನ್ನು ತಾತ್ಕಾಲಿಕವಾಗಿ ಸಂಸ್ಕರಿಸಲಾಗುತ್ತದೆ.',
    privacyDetail: 'ದಾಖಲೆಗಳನ್ನು Gemini API ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.',
    heroTitle1: 'ಯಾವುದೇ ದಾಖಲೆ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.', heroTitle2: 'ಮುಂದೆ ಏನು ಮಾಡಬೇಕು.',
    heroSub: 'ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಸರಳ ವಿವರಣೆ ಪಡೆಯಿರಿ.',
    uploadFile: 'PDF ಅಥವಾ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ', uploadLimit: 'PDF, JPG, PNG (8MB ವರೆಗೆ)',
    scanDoc: 'ಸ್ಕ್ಯಾನ್ ಮಾಡಿ', scanDesc: 'ಕ್ಯಾಮೆರಾ ಬಳಸಿ',
    language: 'ಭಾಷೆ', simpleWords: 'ವಿವರಣೆ ಶೈಲಿ',
    modalTitle: 'ಮೂಲ ಸಾಕ್ಷ್ಯ', chatTitle: 'DOC MITRA ಸಹಾಯಕ', chatStatus: '● ಮೂಲದೊಂದಿಗೆ ಲಿಂಕ್',
    chatGreeting: 'ನಮಸ್ಕಾರ! ಈ ದಾಖಲೆ ಬಗ್ಗೆ ಕೇಳಿ.',
    chatPlaceholder: 'ಪ್ರಶ್ನೆ ಕೇಳಿ...', chartTitle: 'ಹಣಕಾಸು ವಿಶ್ಲೇಷಣೆ', addCal: 'ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ',
    exportBtn: 'ರಫ್ತು', compareBtn: 'ಹೋಲಿಕೆ', compareTitle: 'ಹೋಲಿಕೆ ಫಲಿತಾಂಶ',
    preferences: 'ಆದ್ಯತೆಗಳು', about: 'DOC MITRA ಬಗ್ಗೆ',
    aboutText: 'DOC MITRA ಎಂಬುದು AI ದಾಖಲೆ ವೇದಿಕೆ.',
    missingTitle: 'ಈ ದಾಖಲೆಯಲ್ಲಿ ಇಲ್ಲದಿರುವುದು',
    missingDesc: 'ಉಲ್ಲೇಖಿಸದ ವಿವರಗಳು:',
    beforeSign: 'ಸಹಿ ಹಾಕುವ ಮೊದಲು', beforeSignDesc: 'ಕೇಳಬೇಕಾದ ಪ್ರಶ್ನೆಗಳು:',
    shareWA: 'WhatsApp ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ', copyQ: 'ನಕಲಿಸಿ',
    trustVerified: 'ಅಂಶಗಳು ಪರಿಶೀಲಿಸಲ್ಪಟ್ಟಿವೆ', trustRisks: 'ಅಪಾಯಗಳು ವಿಶ್ಲೇಷಿಸಲ್ಪಟ್ಟಿವೆ', trustHighRisk: 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
    progress: 'ಪ್ರಗತಿ', completed: 'ಪೂರ್ಣ',
    start: 'ಪ್ರಾರಂಭ', verifyLabel: 'ಪರಿಶೀಲಿಸಿ'
  }
};

window.t = (k) => (T[currentLanguage] || T.English)[k];
window.tk = (grp, k) => { const g = (T[currentLanguage] || T.English)[grp]; return (g && g[k]) || k; };
window.esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- static localization ----------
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
    if (langCurrentText) {
        const labels = { English: 'English', Telugu: 'తెలుగు (Telugu)', Hindi: 'हिन्दी (Hindi)', Tamil: 'தமிழ் (Tamil)', Kannada: 'ಕನ್ನಡ (Kannada)' };
        langCurrentText.textContent = labels[currentLanguage] || 'English';
        document.querySelectorAll('.lang-option').forEach(o => {
            o.classList.toggle('active', o.getAttribute('data-lang') === currentLanguage);
        });
    }
}

window.setLang = function(lang) {
    const valid = ['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada'];
    currentLanguage = valid.includes(lang) ? lang : 'English';
    currentTTSLang = currentLanguage === 'Telugu' ? 'te-IN' : 
                     currentLanguage === 'Hindi' ? 'hi-IN' : 
                     currentLanguage === 'Tamil' ? 'ta-IN' : 
                     currentLanguage === 'Kannada' ? 'kn-IN' : 'en-IN';
    applyStatic();
}

// ---------- Premium Language Dropdown ----------
window.toggleLangDropdown = function() {
    langDropdown.classList.toggle('open');
}
window.selectLang = function(lang) {
    setGlobalLanguage(lang);
    setLang(globalLanguage);
    langDropdown.classList.remove('open');
    localStorage.setItem('docmitra_lang', lang);
    if (document.getElementById('settings-language')) {
        document.getElementById('settings-language').value = lang;
    }
}
document.addEventListener('click', (e) => {
    const sel = document.getElementById('lang-selector');
    if (sel && !sel.contains(e.target)) langDropdown.classList.remove('open');
});

// ---------- Premium Mode Selector ----------
window.setSimpleMode = function(isSimple) {
    document.getElementById('simple-mode').checked = isSimple;
    const settingsSimple = document.getElementById('settings-simple');
    if (settingsSimple) settingsSimple.checked = isSimple;
    document.querySelectorAll('.mode-option').forEach(o => {
        o.classList.toggle('active', o.getAttribute('data-mode') === (isSimple ? 'simple' : 'normal'));
    });
    localStorage.setItem('docmitra_simple', isSimple);
}

// ---------- Back Navigation ----------
window.goBack = function() { showView('home'); }
window.addEventListener('popstate', () => {
    if (workspaceView.classList.contains('active-view') || document.getElementById('settings-view').classList.contains('active-view')) {
        showView('home');
    }
});

// ---------- Navigation ----------
window.showView = function(viewId) {
    if (viewId === 'home' || viewId === 'settings') {
        viewEpoch++;
        setLang(globalLanguage);
    }
    stopReading();
    clearSpeechCache();
    evidenceModal.style.display = 'none';
    document.getElementById('compare-modal').style.display = 'none';
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active-view'));
    const target = document.getElementById(viewId + '-view');
    if (target) target.classList.add('active-view');
    document.querySelectorAll('.side-nav a').forEach(el => el.classList.remove('active'));
    const nav = document.getElementById(viewId === 'settings' ? 'nav-settings' : 'nav-workspace');
    if (nav) nav.classList.add('active');
    if (viewId === 'settings') {
        const settings = document.getElementById('settings-language');
        if (settings) settings.value = globalLanguage;
    }
    const hash = viewId === 'home' ? '' : '#' + viewId;
    if (location.hash !== hash) history.replaceState({view: viewId}, '', location.pathname + location.search + hash);
}
window.openWorkspace = function() {
    if (currentDocId && readHistory().some(h => h.id === currentDocId)) loadHistoryDoc(currentDocId);
    else showView('home');
};
window.updateSettingsLang = function(lang) {
    setGlobalLanguage(lang);
    setLang(globalLanguage);
    // Settings stays visible. Inherited documents are refreshed when reopened.
};
window.updateSettingsSimple = function(isChecked) { setSimpleMode(isChecked); };
window.setDocumentLanguage = function(lang) {
    if (!currentDocId || !currentAnalysis) return;
    if (lang && !supportedLanguages.includes(lang)) return;
    updateHistoryItem(currentDocId, {override: lang || null});
    loadHistoryDoc(currentDocId);
};
async function explainAgain(docId, lang, epoch, simple) {
    try {
        const res = await fetch(`/api/documents/${docId}/explain`, {
            method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({language: lang, simple: simple})
        });
        const data = await res.json();
        if (!activeProcessing(docId, epoch)) return;
        if (res.status === 404) { recoverMissingDocument(docId, epoch); return; }
        if (!res.ok || data.status !== 'ready') throw new Error(data.detail || 'Translation failed');
        acceptAnalysis(docId, data, epoch);
    } catch (e) {
        if (activeProcessing(docId, epoch)) showProcessError(e.message || t('failed'));
    }
}

// ---------- Camera ----------
let cameraStream = null;
window.openCamera = async function() {
    const modal = document.getElementById('camera-modal');
    const video = document.getElementById('camera-preview');
    try {
        cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        video.srcObject = cameraStream;
        modal.style.display = 'flex';
    } catch (err) {
        console.warn("Camera failed, using file fallback:", err);
        showToast("Camera unavailable, using file upload", 'info');
        cameraInputFallback.click();
    }
}
window.closeCamera = function() {
    if (cameraStream) { cameraStream.getTracks().forEach(t => t.stop()); cameraStream = null; }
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

// ---------- File Selection ----------
function handleFileSelect(file) {
    const valid = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!valid.includes(file.type)) return showToast(t('badFile'), 'error');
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
    e.preventDefault(); dropZone.style.background = 'var(--bg)';
    if (e.dataTransfer.files.length) handleFileSelect(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });
cameraInputFallback.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });

function resetSubmit() {
    submitBtn.innerHTML = `<span data-i18n="explainBtn">${t('explainBtn')}</span> <span class="material-symbols-rounded">arrow_forward</span>`;
    const consent = document.getElementById('consent-check');
    submitBtn.disabled = !(consent && consent.checked && window.selectedFile);
}

// ---------- Upload ----------
uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    submitBtn.textContent = t('uploading');
    submitBtn.disabled = true;
    stopReading();
    clearSpeechCache();
    const uploadEpoch = ++viewEpoch;
    const uploadFile = selectedFile;
    const uploadLang = globalLanguage;
    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('language', uploadLang);
    formData.append('simple', document.getElementById('simple-mode').checked);
    formData.append('consent', document.getElementById('consent-check').checked ? 'true' : 'false');

    try {
        const res = await fetch('/api/documents', { method: 'POST', body: formData });
        if (!res.ok) {
            let msg = 'Upload failed';
            try { const j = await res.json(); msg = String(j.detail || msg); } catch (_) {}
            throw new Error(msg);
        }
        const data = await res.json();
        saveToHistory(data.doc_id, uploadFile.name, uploadLang);
        if (viewEpoch !== uploadEpoch) { resetSubmit(); return; }
        currentDocId = data.doc_id;
        currentAnalysis = null;
        setLang(uploadLang);
        showView('processing');
        resetSubmit();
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

function pollStatus(docId, epoch = viewEpoch) {
    async function tick() {
        if (!activeProcessing(docId, epoch)) return;
        try {
            const res = await fetch(`/api/documents/${docId}`);
            const data = await res.json();
            if (!activeProcessing(docId, epoch)) return;
            if (res.status === 404) { recoverMissingDocument(docId, epoch); return; }
            if (!res.ok) throw new Error(data.detail || 'Document not found');
            const stage = document.getElementById('process-stage');
            if (stage) stage.textContent = t(data.stage === 'transcribing' ? 'transcribing' : data.stage === 'validating' ? 'validating' : 'analysing');
            if (data.status === 'ready') {
                const lang = effectiveLanguage(docId);
                const simple = document.getElementById('simple-mode').checked;
                if (data.language !== lang || Boolean(data.simple) !== simple) await explainAgain(docId, lang, epoch, simple);
                else acceptAnalysis(docId, data, epoch);
            } else if (data.status === 'error') showProcessError(data.error_message);
            else setTimeout(tick, 3000);
        } catch (err) {
            if (activeProcessing(docId, epoch)) showProcessError(err.message || t('lostConn'));
        }
    }
    setTimeout(tick, 1000);
}

// ---------- TTS ----------
let speechRun = null;
// Memory-only, bounded cache for the active workspace. Never persist speech.
const speechCache = new Map();
let speechCacheBytes = 0;
function clearSpeechCache() { speechCache.clear(); speechCacheBytes = 0; }
function stopReading() {
    const run = speechRun;
    speechRun = null;
    if (run) {
        run.controller.abort();
        clearTimeout(run.playTimer);
        if (run.audio) {
            run.audio.onended = run.audio.onerror = null;
            run.audio.pause(); run.audio.removeAttribute('src'); run.audio.load();
        }
        if (run.finish) run.finish();
        if (run.url) URL.revokeObjectURL(run.url);
        if (run.btn) { run.btn.innerHTML = run.html; run.btn.onclick = run.originalClick; run.btn.removeAttribute('aria-busy'); }
    }
    window.currentAudio = null;
}
function speechChunks(text) {
    const chunks = [];
    let remaining = String(text || '').trim();
    while (remaining) {
        // Start with a very short passage, then prefetch the next passage.
        const limit = chunks.length ? 320 : 160;
        if (remaining.length <= limit) { chunks.push(remaining); break; }
        let split = Math.max(remaining.lastIndexOf(' ', limit), remaining.lastIndexOf('\n', limit));
        if (split < 1) split = limit;
        if (/[\uD800-\uDBFF]/.test(remaining[split - 1])) split--;
        chunks.push(remaining.slice(0, split).trim());
        remaining = remaining.slice(split).trim();
    }
    return chunks;
}
async function fetchSpeechChunk(run, chunk) {
    const key = run.lang + '\n' + chunk;
    if (speechCache.has(key)) return speechCache.get(key);
    const controller = new AbortController();
    const cancel = () => controller.abort();
    run.controller.signal.addEventListener('abort', cancel, {once: true});
    if (run.controller.signal.aborted) cancel();
    const timeout = setTimeout(cancel, 30000);
    try {
        const res = await fetch('/api/tts', {method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({text: chunk, lang: run.lang}), signal: controller.signal});
        if (!res.ok) throw new Error('Audio request failed');
        const blob = await res.blob();
        if (!blob.size || (blob.type && !blob.type.startsWith('audio/'))) throw new Error('Invalid audio response');
        if (speechRun === run && blob.size <= 8 * 1024 * 1024) {
            while (speechCache.size && (speechCache.size >= 24 || speechCacheBytes + blob.size > 8 * 1024 * 1024)) {
                const oldest = speechCache.keys().next().value;
                speechCacheBytes -= speechCache.get(oldest).size;
                speechCache.delete(oldest);
            }
            if (!speechCache.has(key)) { speechCache.set(key, blob); speechCacheBytes += blob.size; }
        }
        return blob;
    } finally {
        clearTimeout(timeout);
        run.controller.signal.removeEventListener('abort', cancel);
    }
}
function speechButton(run, loading) {
    if (!run.btn) return;
    run.btn.setAttribute('aria-busy', String(loading));
    run.btn.innerHTML = (loading ? '<span class="material-symbols-rounded">hourglass_top</span> ' + t('reading') + ' · ' : '') +
        '<span class="material-symbols-rounded">volume_off</span> ' + t('stop');
    run.btn.onclick = e => { e.preventDefault(); stopReading(); };
}
function playSpeechChunk(run) {
    return new Promise((resolve, reject) => {
        const finish = (err) => {
            clearTimeout(run.playTimer);
            if (err) reject(err); else resolve();
        };
        run.finish = () => finish();
        const audio = run.audio;
        audio.onended = () => finish();
        audio.onerror = () => finish(new Error('Audio playback failed'));
        const play = () => {
            clearTimeout(run.playTimer);
            run.playTimer = setTimeout(() => finish(new Error('Audio playback timed out')), 15000);
            let result;
            try { result = audio.play(); } catch (err) { finish(err); return; }
            Promise.resolve(result).then(() => {
                if (speechRun === run) {
                    clearTimeout(run.playTimer);
                    run.playTimer = setTimeout(() => finish(new Error('Audio playback stalled')), 120000);
                    speechButton(run, false);
                }
            }, err => {
                clearTimeout(run.playTimer);
                if (speechRun !== run) return finish();
                // Safari/mobile may require a fresh gesture after the network request.
                if (err.name === 'NotAllowedError' && run.btn) {
                    run.btn.setAttribute('aria-busy', 'false');
                    run.btn.innerHTML = '<span class="material-symbols-rounded">play_arrow</span> ' + t('listen');
                    run.btn.onclick = e => { e.preventDefault(); play(); };
                } else finish(err);
            });
        };
        play();
    });
}
window.speakText = async function(text, btn) {
    if (speechRun && speechRun.btn === btn) { stopReading(); return; }
    stopReading();
    const chunks = speechChunks(text);
    if (!chunks.length) return;
    const run = {btn, html: btn?.innerHTML, originalClick: btn?.onclick,
        controller: new AbortController(), lang: currentTTSLang.split('-')[0], audio: null, url: null, finish: null};
    speechRun = run;
    speechButton(run, true);
    // Resolve errors into values immediately so a failed prefetch cannot become
    // an unhandled rejection while the current passage is playing.
    const prepare = chunk => fetchSpeechChunk(run, chunk).then(blob => ({blob}), error => ({error}));
    try {
        let next = prepare(chunks[0]);
        for (let i = 0; i < chunks.length; i++) {
            if (speechRun !== run) return;
            speechButton(run, true);
            const result = await next;
            if (speechRun !== run) return;
            if (result.error) throw result.error;
            run.url = URL.createObjectURL(result.blob);
            if (!run.audio) run.audio = new Audio();
            run.audio.src = run.url;
            window.currentAudio = run.audio;
            const playing = playSpeechChunk(run);
            if (i + 1 < chunks.length) next = prepare(chunks[i + 1]);
            await playing;
            if (speechRun !== run) return;
            run.audio.onended = run.audio.onerror = null;
            URL.revokeObjectURL(run.url);
            run.url = null;
        }
    } catch (err) {
        if (speechRun === run) showToast(t('audioFail'), 'error');
    } finally { if (speechRun === run) stopReading(); }
};
window.readWorkspace = function(btn) {
    const a = currentAnalysis;
    if (!a) return;
    const join = parts => parts.filter(Boolean).join('. ');
    const questions = [...new Set([...(a.risks || []), ...(a.missing || [])].map(r => r.suggested_question).filter(Boolean))];
    const sections = [
        join([t('summary'), a.summary]),
        join([t('facts'), ...(a.facts || []).map(f => join([tk('kinds', f.kind), f.label, f.value]))]),
        join([t('risks'), ...(a.risks || []).map(r => join([r.clause_type, tk('att', r.attention), r.clause_says, r.why_it_matters]))]),
        join([t('missingTitle'), ...(a.missing || []).map(m => join([m.term, m.why_it_matters]))]),
        join([t('beforeSign'), ...questions]),
        join([t('checklist'), ...(a.checklist || []).map(c => join([c.task, c.due, c.origin === 'suggestion' ? t('aiSuggestion') : '']))]),
        t('disclaimer')
    ];
    speakText(sections.join('\n'), btn);
};

// ---------- Workspace ----------
window.showWorkspace = function(analysis) {
    currentAnalysis = analysis;
    showView('workspace');
    const selector = document.getElementById('document-language');
    if (selector) selector.value = readHistory().find(h => h.id === currentDocId)?.override || '';
    evidenceStore = [];
    
    const langClassMap = { 'Telugu': 'te-text', 'Hindi': 'hi-text', 'Tamil': 'ta-text', 'Kannada': 'kn-text' };
    const isRegional = langClassMap[currentLanguage] || '';
    
    const evLink = (ev) => {
        const e = ev && ev[0];
        if (!e) return '';
        evidenceStore.push({ page: e.page, quote: e.quote });
        return `onclick="showEvidenceAt(${evidenceStore.length - 1})"`;
    };

    // TRUST BAR
    const verified = analysis.verified || {};
    const factsOk = verified.facts_ok || 0;
    const factsTotal = verified.facts || 0;
    const risksOk = verified.risks_ok || 0;
    const risksTotal = verified.risks || 0;
    const highRisks = (analysis.risks || []).filter(r => (r.attention || '').toLowerCase() === 'high').length;
    
    const trustBar = `
        <div class="card animate-fade-up" style="margin-bottom: 24px; padding: 16px; background: var(--surface);">
            <div style="display: flex; gap: 20px; flex-wrap: wrap; justify-content: space-around; align-items: center;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span class="material-symbols-rounded" style="color: var(--mint); font-size: 24px;">verified</span>
                    <div>
                        <div style="font-size: 1.3rem; font-weight: 700; color: var(--mint);">${factsOk}/${factsTotal}</div>
                        <div style="font-size: 0.75rem; color: var(--slate-500);">${t('trustVerified')}</div>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span class="material-symbols-rounded" style="color: var(--gold); font-size: 24px;">shield</span>
                    <div>
                        <div style="font-size: 1.3rem; font-weight: 700; color: var(--gold);">${risksOk}/${risksTotal}</div>
                        <div style="font-size: 0.75rem; color: var(--slate-500);">${t('trustRisks')}</div>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span class="material-symbols-rounded" style="color: var(--rose); font-size: 24px;">warning</span>
                    <div>
                        <div style="font-size: 1.3rem; font-weight: 700; color: var(--rose);">${highRisks}</div>
                        <div style="font-size: 0.75rem; color: var(--slate-500);">${t('trustHighRisk')}</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // CHART (Currency Safe)
    const amounts = (analysis.facts || []).filter(f => (f.kind || '').toLowerCase() === 'amount' && /\d/.test(f.value || ''));
    const currencies = [...new Set(amounts.map(a => (a.value || '').replace(/[0-9.,\s]/g, '').trim()))];
    let chartHtml = '';
    if (amounts.length > 0 && currencies.length <= 1) {
        let maxVal = 0;
        const bars = amounts.map(a => {
            const num = parseFloat(a.value.replace(/[^0-9.]/g, ''));
            if (num > maxVal) maxVal = num;
            return { label: a.label, num: num, valStr: a.value };
        }).map(a => {
            const pct = maxVal > 0 ? (a.num / maxVal) * 100 : 0;
            return `
                <div style="margin-bottom:12px;">
                    <div style="display:flex; justify-content:space-between; font-size:0.85rem; margin-bottom:4px;">
                        <span>${esc(a.label)}</span>
                        <strong style="color: var(--gold);">${esc(a.valStr)}</strong>
                    </div>
                    <div style="width:100%; background:var(--slate-200); height:8px; border-radius:4px; overflow:hidden;">
                        <div style="width:${pct}%; background: linear-gradient(90deg, var(--gold), var(--gold-light)); height:100%;"></div>
                    </div>
                </div>
            `;
        }).join('');
        chartHtml = `
            <div class="card animate-fade-up" style="margin-bottom:32px; animation-delay:0.05s;">
                <h2 class="section-title">📊 ${t('chartTitle')}</h2>
                ${bars}
            </div>
        `;
    }

    // FACTS
    const factsHtml = (analysis.facts || []).map(f => {
        const isDeadline = f.verified && (f.kind || '').toLowerCase() === 'deadline';
        const calBtn = isDeadline ? `<button type="button" data-fact="${(analysis.facts || []).indexOf(f)}" onclick="event.stopPropagation(); addToCalendar(Number(this.dataset.fact))" style="background:none;border:none;cursor:pointer;color:var(--gold);font-size:0.75rem;display:flex;align-items:center;gap:2px;margin-top:8px;"><span class="material-symbols-rounded" style="font-size:14px;">calendar_month</span> ${t('addCal')}</button>` : '';
        const ev = f.evidence && f.evidence[0];
        let clickAttr = '';
        if (ev) {
            evidenceStore.push({ page: ev.page, quote: ev.quote });
            clickAttr = `onclick="showEvidenceAt(${evidenceStore.length - 1})" style="cursor:pointer;"`;
        }
        
        const isVerified = f.verified; 
        const borderStyle = isVerified ? 'border-left: 4px solid var(--mint);' : 'border-left: 4px solid var(--rose);';
        const verifyBadge = isVerified ? `<div style="font-size:0.7rem; color:var(--mint); margin-top:4px;">✓ Verified</div>` : `<div style="font-size:0.7rem; color:var(--rose); margin-top:4px;">⚠ Unverified</div>`;

        return `
        <div class="fact-card ${isRegional}" ${clickAttr} style="${borderStyle}">
            <div class="fact-kind">${esc(tk('kinds', String(f.kind || '').toLowerCase()))}</div>
            <div class="fact-value">${esc(f.value)}</div>
            <div class="fact-label">${esc(f.label)}</div>
            ${verifyBadge}
            ${ev ? `<div style="font-size:0.7rem; color:var(--gold); margin-top:8px;">🔍 ${t('tapVerify')}</div>` : ''}
            ${calBtn}
        </div>`;
    }).join('') || `<p>${t('noFacts')}</p>`;

    // RISKS
    const risksHtml = (analysis.risks || []).map(r => {
        const a = String(r.attention || '').toLowerCase();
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

    // CHECKLIST
    const totalTasks = (analysis.checklist || []).length;
    let doneTasks = 0;
    const checklistKey = `checklist_${currentDocId}_${currentLanguage}_${currentSimple}`;
    const savedChecklist = JSON.parse(localStorage.getItem(checklistKey) || '{}');
    
    const checklistHtml = (analysis.checklist || []).map((c, idx) => {
        const isDoc = c.origin === 'document';
        const isChecked = savedChecklist[idx] ? 'checked' : '';
        if (isChecked) doneTasks++;
        return `
        <label class="checklist-item ${!isDoc ? 'suggestion' : ''} ${isRegional}">
            <input type="checkbox" ${isChecked} onchange="window.updateChecklistProgress(${idx}, this.checked, '${checklistKey}')">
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
                <div id="chk-progress-bar" style="width:${totalTasks > 0 ? (doneTasks/totalTasks)*100 : 0}%; background:var(--gold); height:100%; transition:width 0.3s ease;"></div>
            </div>
        </div>
    ` : '';

    // MISSING INFO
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

    // BEFORE YOU SIGN
    let questions = [];
    if (analysis.risks) analysis.risks.forEach(r => { if (r.suggested_question) questions.push(r.suggested_question); });
    if (analysis.missing) analysis.missing.forEach(m => { if (m.suggested_question) questions.push(m.suggested_question); });
    questions = [...new Set(questions)];
    
    let beforeSignHtml = '';
    if (questions.length > 0) {
        const qList = questions.map(q => `<li>${esc(q)}</li>`).join('');
        const waText = encodeURIComponent("Questions to ask before signing:\n\n" + questions.map((q, i) => `${i+1}. ${q}`).join('\n'));
        beforeSignHtml = `
        <div class="card animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.35s;">
            <h2 class="section-title">🗣️ ${t('beforeSign')}</h2>
            <p style="font-size: 0.9rem; color: var(--slate-500); margin-bottom: 16px;">${t('beforeSignDesc')}</p>
            <ul style="margin-left: 20px; margin-bottom: 20px; color: var(--ink); line-height: 1.8; ${isRegional}">
                ${qList}
            </ul>
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                <button class="btn btn-primary" onclick="window.open('https://wa.me/?text=${waText}', '_blank')" style="background: #25D366; color: white; border: none;">
                    <span class="material-symbols-rounded">chat</span> ${t('shareWA')}
                </button>
                <button class="btn btn-ghost" data-copy="${esc(questions.join('\n'))}" onclick="navigator.clipboard.writeText(this.dataset.copy).then(() => showToast('Copied', 'success')).catch(() => showToast('Copy failed', 'error'))">
                    <span class="material-symbols-rounded">content_copy</span> ${t('copyQ')}
                </button>
            </div>
        </div>
        `;
    }

    document.getElementById('insights-pane').innerHTML = `
        ${trustBar}
        <div class="card animate-fade-up" style="margin-bottom: 24px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
                <h2 class="section-title" style="margin:0;">📋 ${t('summary')}</h2>
                <button class="tts-btn" onclick="readWorkspace(this)">
                    <span class="material-symbols-rounded">volume_up</span> ${t('readAloud')}
                </button>
            </div>
            <p id="summary-text" style="font-size: 1.05rem; line-height: 1.7; color: var(--ink);" class="${isRegional}">${esc(analysis.summary)}</p>
        </div>
        
        <div class="disclaimer" style="margin-bottom: 24px; font-size: 0.8rem; padding: 12px; text-align: center;">
            ⚖️ ${t('disclaimer')}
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
        ${beforeSignHtml}
        ${missingHtml}
        <div class="animate-fade-up" style="margin-bottom: 32px; animation-delay: 0.3s;">
            <h2 class="section-title">📌 ${t('checklist')}</h2>
            ${progressHtml}
            <div>${checklistHtml}</div>
        </div>
    `;
    
    if (typeof renderChatIntro === 'function') renderChatIntro();
}

window.updateChecklistProgress = function(idx, isChecked, key) {
    let savedChecklist = JSON.parse(localStorage.getItem(key) || '{}');
    savedChecklist[idx] = isChecked;
    localStorage.setItem(key, JSON.stringify(savedChecklist));

    const total = document.querySelectorAll('.checklist-item').length;
    let done = 0;
    document.querySelectorAll('.checklist-item input').forEach(chk => { if(chk.checked) done++; });
    
    const textEl = document.getElementById('chk-progress-text');
    const barEl = document.getElementById('chk-progress-bar');
    if (textEl) textEl.textContent = `${done} of ${total} ${t('completed')}`;
    if (barEl) barEl.style.width = `${total > 0 ? (done/total)*100 : 0}%`;
}

// ---------- Evidence Modal ----------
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

// ---------- Calendar ----------
// Use only validated dates supplied by the backend from original evidence.
function buildDeadlineICS(calendar, title, quote) {
    if (!calendar || !/^\d{4}-\d{2}-\d{2}$/.test(calendar.date)) throw new Error('No verified date');
    const day = new Date(calendar.date + 'T00:00:00Z');
    if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== calendar.date) throw new Error('Invalid date');
    const dateValue = calendar.date.replace(/-/g, '');
    const stamp = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const escape = value => String(value ?? '').replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
    let timing;
    if (calendar.time != null) {
        if (calendar.timezone !== 'Asia/Kolkata' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(calendar.time)) throw new Error('Invalid time');
        // Explicit IST offset avoids dependence on the browser's timezone.
        const instant = new Date(calendar.date + 'T' + calendar.time + ':00+05:30');
        timing = ['DTSTART:' + stamp(instant)]; // Deadline is an instant, not an invented duration.
    } else {
        day.setUTCDate(day.getUTCDate() + 1);
        timing = ['DTSTART;VALUE=DATE:' + dateValue, 'DTEND;VALUE=DATE:' + day.toISOString().slice(0, 10).replace(/-/g, '')];
    }
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DOC MITRA//EN', 'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT', `UID:${Date.now()}-${Math.random().toString(36).slice(2)}@docmitra.com`, 'DTSTAMP:' + stamp(new Date()),
        ...timing, 'SUMMARY:' + escape(title), 'DESCRIPTION:' + escape(quote),
        'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + escape(title), 'END:VALARM',
        'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + escape(title), 'END:VALARM',
        'END:VEVENT', 'END:VCALENDAR'];
    // RFC 5545 folding counts UTF-8 bytes, not JavaScript characters.
    const fold = line => {
        const encoder = new TextEncoder();
        let result = '', bytes = 0;
        for (const ch of line) {
            const size = encoder.encode(ch).length;
            if (bytes + size > 75) { result += '\r\n '; bytes = 1; }
            result += ch; bytes += size;
        }
        return result;
    };
    return lines.map(fold).join('\r\n') + '\r\n';
}
window.addToCalendar = function(index) {
    const fact = currentAnalysis?.facts?.[index];
    if (!fact?.verified || (fact.kind || '').toLowerCase() !== 'deadline' || !fact.calendar) {
        showToast('No unambiguous cited calendar date. Cannot create a reminder.', 'error');
        return;
    }
    try {
        const ics = buildDeadlineICS(fact.calendar, fact.label, (fact.evidence || []).map(e => e.quote).join('\n'));
        const url = URL.createObjectURL(new Blob([ics], {type: 'text/calendar;charset=utf-8'}));
        const a = document.createElement('a');
        a.href = url; a.download = `DocMitra_Deadline_${fact.calendar.date}.ics`;
        document.body.appendChild(a); a.click(); a.remove();
        // Some mobile browsers consume the blob asynchronously.
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        showToast('Calendar file downloaded. Open it in your calendar app to confirm the event.', 'info');
    } catch (_) { showToast('Could not create the calendar file.', 'error'); }
};

// ---------- History ----------
window.saveToHistory = function(docId, fileName, lang) {
    const items = readHistory().filter(h => h.id !== docId);
    items.unshift({id: docId, name: fileName || 'Document', lang, override: null, date: new Date().toLocaleDateString()});
    writeHistory(items);
    renderHistory();
};
function renderHistory() {
    const list = document.getElementById('history-list');
    if (!list) return;
    list.replaceChildren();
    const items = readHistory();
    if (!items.length) { const p = document.createElement('p'); p.textContent = 'No recent docs'; list.append(p); return; }
    for (const h of items) {
        const row = document.createElement('div');
        row.className = 'history-entry';
        const open = document.createElement('button');
        open.type = 'button'; open.className = 'history-open';
        const name = document.createElement('strong'); name.textContent = h.name;
        const meta = document.createElement('small'); meta.textContent = `${h.date} • ${effectiveLanguage(h.id)}`;
        open.append(name, meta); open.onclick = () => loadHistoryDoc(h.id);
        const action = (icon, label, handler) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'history-action';
            b.title = label; b.setAttribute('aria-label', label);
            const span = document.createElement('span'); span.className = 'material-symbols-rounded'; span.textContent = icon;
            b.append(span); b.onclick = handler; return b;
        };
        row.append(open, action('edit', 'Rename document', () => renameHistoryDoc(h.id)), action('delete', 'Delete document', () => deleteHistoryDoc(h.id)));
        list.append(row);
    }
}
window.renameHistoryDoc = async function(docId) {
    const item = readHistory().find(h => h.id === docId);
    if (!item) return;
    const entered = prompt('Rename document', item.name);
    if (entered === null) return;
    const name = entered.trim();
    if (!name || name.length > 150) { showToast('Use a name of 1 to 150 characters.', 'error'); return; }
    try {
        const res = await fetch(`/api/documents/${docId}`, {method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({name})});
        if (res.status === 404) { clearDocumentLocal(docId); throw new Error('Document no longer exists. Upload it again.'); }
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Rename failed');
        updateHistoryItem(docId, {name: data.name});
        showToast('Document renamed', 'success');
    } catch (err) { showToast(err.message, 'error'); }
};
window.deleteHistoryDoc = async function(docId) {
    if (!confirm('Delete this document? This cannot be undone.')) return;
    try {
        const res = await fetch(`/api/documents/${docId}`, {method:'DELETE'});
        if (!res.ok && res.status !== 404) throw new Error('Delete failed');
        clearDocumentLocal(docId);
        if (currentDocId === docId) {
            stopReading(); currentDocId = null; currentAnalysis = null; evidenceStore = [];
            document.getElementById('insights-pane').replaceChildren();
            chatInput.value = ''; chatMessages.replaceChildren();
            evidenceModal.style.display = 'none';
            document.getElementById('modal-quote').textContent = '';
            document.getElementById('compare-content').replaceChildren();
            document.getElementById('compare-modal').style.display = 'none';
            showView('home');
        }
        showToast('Document deleted', 'success');
    } catch (err) { showToast(err.message, 'error'); }
};
window.loadHistoryDoc = async function(docId) {
    const epoch = ++viewEpoch;
    currentDocId = docId; currentAnalysis = null; evidenceStore = [];
    chatInput.value = ''; chatMessages.replaceChildren();
    const lang = effectiveLanguage(docId);
    const simple = document.getElementById('simple-mode').checked;
    setLang(lang);
    showView('processing');
    processingView.innerHTML = `<div style="text-align:center;margin-top:100px;"><h2>${t('reading')}</h2><p id="process-stage"></p></div>`;
    try {
        const res = await fetch(`/api/documents/${docId}`);
        const data = await res.json();
        if (!activeProcessing(docId, epoch)) return;
        if (res.status === 404) {
            recoverMissingDocument(docId, epoch); return;
        }
        if (!res.ok) throw new Error(data.detail || 'Could not open document');
        if (data.status === 'ready') {
            if (data.name) updateHistoryItem(docId, {name: data.name});
            if (data.language === lang && Boolean(data.simple) === simple) acceptAnalysis(docId, data, epoch);
            else await explainAgain(docId, lang, epoch, simple);
        } else if (data.status === 'processing') pollStatus(docId, epoch);
        else throw new Error(data.error_message || 'Document processing failed');
    } catch (err) {
        if (activeProcessing(docId, epoch)) showProcessError(err.message || t('failed'));
    }
};

// ---------- Compare ----------
window.compareDocument = async function(event) {
    const file = event.target.files[0];
    if (!file || !currentDocId) return;
    const compareEpoch = viewEpoch, compareDocId = currentDocId;
    document.getElementById('compare-modal').style.display = 'flex';
    document.getElementById('compare-content').innerHTML = '<div class="animate-pulse">Comparing...</div>';
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('doc_id_1', currentDocId);
    
    try {
        const res = await fetch('/api/compare', { method: 'POST', body: formData });
        const data = await res.json();
        
        if (compareEpoch !== viewEpoch || compareDocId !== currentDocId) return;
        if (!res.ok || data.detail) throw new Error(data.detail || "Comparison failed");
        
        const list = document.createElement('ul');
        list.style.marginLeft = '20px';
        list.style.lineHeight = '1.8';
        
        data.comparison.forEach(item => {
            const li = document.createElement('li');
            const strong = document.createElement('strong');
            strong.textContent = `${item.change_type}: `;
            strong.style.color = 'var(--gold)';
            li.appendChild(strong);
            li.appendChild(document.createTextNode(item.description));
            list.appendChild(li);
        });
        
        const container = document.getElementById('compare-content');
        container.innerHTML = '';
        container.appendChild(list);
        
    } catch (err) {
        if (compareEpoch !== viewEpoch || compareDocId !== currentDocId) return;
        document.getElementById('compare-content').innerHTML = `<span style="color:var(--rose)">Error: ${esc(err.message)}</span>`;
    }
}

// ---------- Init ----------
function initApp() {
    const savedLang = localStorage.getItem('docmitra_lang') || 'English';
    const savedSimple = localStorage.getItem('docmitra_simple') === 'true';
    setGlobalLanguage(savedLang);
    setLang(globalLanguage);
    if (document.getElementById('settings-language')) document.getElementById('settings-language').value = savedLang;
    if (document.getElementById('settings-simple')) document.getElementById('settings-simple').checked = savedSimple;
    setSimpleMode(savedSimple);
    renderHistory();
    if (document.getElementById('language')) document.getElementById('language').value = savedLang;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}