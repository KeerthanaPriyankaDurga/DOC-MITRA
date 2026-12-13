console.log("app.js loaded successfully");

// ---------- elements ----------
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const cameraInput = document.getElementById('camera-input');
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
let currentDocId = null;
let currentLanguage = 'English';
let currentTTSLang = 'en-IN';
let evidenceStore = [];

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
    disclaimer: 'DOC MITRA provides document explanations for informational purposes only. It does not provide legal, financial, or medical advice. Please consult a qualified professional for important decisions.',
    kinds: { amount: 'Amount', deadline: 'Deadline', obligation: 'Obligation', consequence: 'Consequence' },
    att: { high: 'High', medium: 'Medium', low: 'Low' },
    starters: ['What are the important dates?', 'How much do I have to pay?', 'What should I be careful about?'],
    newDoc: 'New Document', navWorkspace: 'Workspace', navRecent: 'Recent Docs', navSettings: 'Settings',
    navHome: 'Home', navChat: 'Chat', privacyBadge: 'Privacy First',
    privacyText: 'Documents are processed temporarily. No permanent storage.',
    privacyDetail: 'Your uploaded documents are sent to Google\'s Gemini API for processing. Extracted text and results are held temporarily in this app\'s session. This app does not intentionally save a permanent copy. \'Delete Everything\' clears this app session\'s document data and results. It cannot control Google\'s API data-handling practices. Please use sample or fictional documents for demos.',
    heroTitle1: 'Understand any document', heroTitle2: 'in your language.',
    heroSub: 'Upload a rental agreement, bank statement, or official notice. Get a plain-language explanation with verified proof.',
    uploadFile: 'Upload File', uploadLimit: 'PDF, JPG, or PNG (Max 8MB)',
    scanDoc: 'Scan Document', scanDesc: 'Use your camera to scan',
    language: 'Language', simpleWords: 'Simple words',
    modalTitle: 'Source Evidence', chatTitle: 'DOC MITRA Assistant', chatStatus: '● Grounded in Source',
    chatGreeting: "Hello! I've analyzed this document. Ask me anything, and I'll give you answers with exact quotes.",
    chatPlaceholder: 'Ask a question...', chartTitle: 'Financial Breakdown', addCal: 'Add to Calendar',
    exportBtn: 'Export / Print', compareBtn: 'Compare Doc', compareTitle: 'Comparison Result',
    preferences: 'Preferences', about: 'About DOC MITRA',
    aboutText: 'DOC MITRA is an AI-powered document understanding platform designed to help ordinary people understand official documents in their preferred language.'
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
    disclaimer: 'DOC MITRA ఇచ్చే వివరణలు కేవలం సమాచారం కోసమే. ఇవి న్యాయ, ఆర్థిక లేదా వైద్య సలహా కావు. ముఖ్యమైన నిర్ణయాలకు ముందు తగిన నిపుణుడిని సంప్రదించండి.',
    kinds: { amount: 'మొత్తం', deadline: 'గడువు', obligation: 'బాధ్యత', consequence: 'పరిణామం' },
    att: { high: 'ఎక్కువ', medium: 'మధ్యస్థం', low: 'తక్కువ' },
    starters: ['ముఖ్యమైన తేదీలు ఏవి?', 'నేను ఎంత చెల్లించాలి?', 'జాగ్రత్తగా చూడాల్సినవి ఏవి?'],
    newDoc: 'కొత్త పత్రం', navWorkspace: 'వర్క్‌స్పేస్', navRecent: 'ఇటీవలి పత్రాలు', navSettings: 'సెట్టింగ్‌లు',
    navHome: 'హోమ్', navChat: 'చాట్', privacyBadge: 'గోప్యత ముఖ్యం',
    privacyText: 'పత్రాలు తాత్కాలికంగా ప్రాసెస్ చేయబడతాయి. శాశ్వత నిల్వ ఉండదు.',
    privacyDetail: 'మీరు అప్‌లోడ్ చేసిన పత్రాలు ప్రాసెసింగ్ కోసం Google యొక్క Gemini API కి పంపబడతాయి. సేకరించిన వచనం మరియు ఫలితాలు ఈ యాప్ సెషన్‌లో తాత్కాలికంగా ఉంచబడతాయి. ఈ యాప్ ఉద్దేశపూర్వకంగా శాశ్వత కాపీని సేవ్ చేయదు. \'అన్నీ తొలగించు\' ఈ యాప్ సెషన్ పత్రం డేటా మరియు ఫలితాలను క్లియర్ చేస్తుంది. ఇది Google యొక్క API డేటా-హ్యాండ్లింగ్ పద్ధతులను నియంత్రించలేదు. డెమోల కోసం దయచేసి నమూనా లేదా కల్పిత పత్రాలను ఉపయోగించండి.',
    heroTitle1: 'ఏదైనా పత్రాన్ని అర్థం చేసుకోండి', heroTitle2: 'మీ భాషలో.',
    heroSub: 'అద్దె ఒప్పందం, బ్యాంక్ స్టేట్‌మెంట్ లేదా అధికారిక నోటీసును అప్‌లోడ్ చేయండి. ధృవీకరించబడిన రుజువుతో సరళమైన వివరణ పొందండి.',
    uploadFile: 'ఫైల్ అప్‌లోడ్ చేయి', uploadLimit: 'PDF, JPG, లేదా PNG (గరిష్టంగా 8MB)',
    scanDoc: 'పత్రాన్ని స్కాన్ చేయి', scanDesc: 'స్కాన్ చేయడానికి మీ కెమెరాను ఉపయోగించండి',
    language: 'భాష', simpleWords: 'సరళమైన పదాలు',
    modalTitle: 'మూల రుజువు', chatTitle: 'DOC MITRA సహాయకుడు', chatStatus: '● మూలంతో అనుసంధానించబడింది',
    chatGreeting: 'నమస్కారం! ఈ పత్రాన్ని విశ్లేషించాను. ఏదైనా అడగండి, ఖచ్చితమైన కోట్లతో సమాధానం ఇస్తాను.',
    chatPlaceholder: 'ప్రశ్న అడగండి...', chartTitle: 'ఆర్థిక విశ్లేషణ', addCal: 'క్యాలెండర్‌కు జోడించు',
    exportBtn: 'ప్రింట్ / డౌన్‌లోడ్', compareBtn: 'పోల్చి చూడు', compareTitle: 'పోలిక ఫలితం',
    preferences: 'ప్రాధాన్యతలు', about: 'DOC MITRA గురించి',
    aboutText: 'DOC MITRA అనేది సాధారణ ప్రజలు అధికారిక పత్రాలను వారి ఇష్టమైన భాషలో అర్థం చేసుకోవడానికి సహాయపడే AI-ఆధారిత ప్లాట్‌ఫారమ్.'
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
    disclaimer: 'DOC MITRA केवल सूचना के उद्देश्यों के लिए दस्तावेज़ स्पष्टीकरण प्रदान करता है। यह कानूनी, वित्तीय या चिकित्सा सलाह नहीं देता है। महत्वपूर्ण निर्णयों के लिए कृपया योग्य पेशेवर से परामर्श लें।',
    kinds: { amount: 'राशि', deadline: 'समय सीमा', obligation: 'दायित्व', consequence: 'परिणाम' },
    att: { high: 'उच्च', medium: 'मध्यम', low: 'कम' },
    starters: ['महत्वपूर्ण तिथियां क्या हैं?', 'मुझे कितना भुगतान करना है?', 'मुझे किस बात से सावधान रहना चाहिए?'],
    newDoc: 'नया दस्तावेज़', navWorkspace: 'कार्यक्षेत्र', navRecent: 'हाल के दस्तावेज़', navSettings: 'सेटिंग्स',
    navHome: 'होम', navChat: 'चैट', privacyBadge: 'गोपनीयता पहले',
    privacyText: 'दस्तावेज़ अस्थायी रूप से संसाधित होते हैं। कोई स्थायी भंडारण नहीं।',
    privacyDetail: 'आपके अपलोड किए गए दस्तावेज़ प्रसंस्करण के लिए Google के Gemini API को भेजे जाते हैं। निकाला गया पाठ और परिणाम इस ऐप के सत्र में अस्थायी रूप से रखे जाते हैं। यह ऐप जानबूझकर स्थायी प्रति नहीं सहेजता है। \'सब कुछ हटाएं\' इस ऐप सत्र के दस्तावेज़ डेटा और परिणामों को साफ़ करता है। यह Google की API डेटा-हैंडलिंग प्रथाओं को नियंत्रित नहीं कर सकता। कृपया डेमो के लिए नमूना या काल्पनिक दस्तावेज़ों का उपयोग करें।',
    heroTitle1: 'किसी भी दस्तावेज़ को समझें', heroTitle2: 'अपनी भाषा में।',
    heroSub: 'किराये का समझौता, बैंक विवरण, या आधिकारिक नोटिस अपलोड करें। सत्यापित प्रमाण के साथ सरल भाषा में स्पष्टीकरण प्राप्त करें।',
    uploadFile: 'फ़ाइल अपलोड करें', uploadLimit: 'PDF, JPG, या PNG (अधिकतम 8MB)',
    scanDoc: 'दस्तावेज़ स्कैन करें', scanDesc: 'स्कैन करने के लिए अपने कैमरे का उपयोग करें',
    language: 'भाषा', simpleWords: 'सरल शब्द',
    modalTitle: 'स्रोत प्रमाण', chatTitle: 'DOC MITRA सहायक', chatStatus: '● स्रोत से जुड़ा हुआ',
    chatGreeting: 'नमस्ते! मैंने इस दस्तावेज़ का विश्लेषण किया है। कुछ भी पूछें, मैं सटीक उद्धरणों के साथ उत्तर दूंगा।',
    chatPlaceholder: 'प्रश्न पूछें...', chartTitle: 'वित्तीय विश्लेषण', addCal: 'कैलेंडर में जोड़ें',
    exportBtn: 'निर्यात / प्रिंट', compareBtn: 'दस्तावेज़ों की तुलना करें', compareTitle: 'तुलना परिणाम',
    preferences: 'प्राथमिकताएं', about: 'DOC MITRA के बारे में',
    aboutText: 'DOC MITRA एक AI-संचालित दस्तावेज़ समझने वाला प्लेटफ़ॉर्म है जो आम लोगों को उनकी पसंदीदा भाषा में आधिकारिक दस्तावेज़ों को समझने में मदद करने के लिए डिज़ाइन किया गया है।'
  }
};

window.t = (k) => (T[currentLanguage] || T.English)[k];
window.tk = (grp, k) => { const g = (T[currentLanguage] || T.English)[grp]; return (g && g[k]) || k; };
window.esc = (s) => String(s ?? '').replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
    currentLanguage = lang === 'Telugu' ? 'Telugu' : (lang === 'Hindi' ? 'Hindi' : 'English');
    currentTTSLang = currentLanguage === 'Telugu' ? 'te-IN' : (currentLanguage === 'Hindi' ? 'hi-IN' : 'en-IN');
    applyStatic();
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
            <div class="icon-circle animate-pulse" style="width:80px;height:80px; margin:0 auto 24px; background:var(--indigo-light);">
                <span class="material-symbols-rounded" style="font-size:40px; color:var(--indigo);">translate</span>
            </div>
            <h2 class="animate-fade-up">${lang === 'Telugu' ? 'తెలుగులోకి అనువదిస్తున్నాం...' : (lang === 'Hindi' ? 'हिंदी में अनुवाद किया जा रहा है...' : 'Translating to English...')}</h2>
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
                alert("Failed to translate. Please try again.");
                window.location.reload();
            }
        } catch (e) {
            alert("Connection error during translation.");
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
    if (!validTypes.includes(file.type)) return alert(t('badFile'));
    if (file.size > 8 * 1024 * 1024) return alert(t('bigFile'));
    selectedFile = file;
    fileNameSpan.textContent = file.name;
    fileNameDisplay.style.display = 'flex';
    submitBtn.disabled = false;
    dropZone.style.borderColor = 'var(--indigo)';
}

dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.background = 'var(--indigo-light)'; });
dropZone.addEventListener('dragleave', () => { dropZone.style.background = 'var(--bg)'; });
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.background = 'var(--bg)';
    if (e.dataTransfer.files.length) handleFileSelect(e.dataTransfer.files[0]);
});
fileInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });
cameraInput.addEventListener('change', (e) => { if (e.target.files.length) handleFileSelect(e.target.files[0]); });

function resetSubmit() {
    submitBtn.innerHTML = `<span data-i18n="explainBtn">${t('explainBtn')}</span> <span class="material-symbols-rounded">arrow_forward</span>`;
    submitBtn.disabled = false;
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
                <div class="icon-circle animate-pulse" style="width:80px;height:80px; margin:0 auto 24px; background:var(--indigo-light);">
                    <span class="material-symbols-rounded" style="font-size:40px; color:var(--indigo);">auto_awesome</span>
                </div>
                <h2 class="animate-fade-up">${t('reading')}</h2>
                <p class="animate-fade-up" id="process-stage" style="color: var(--slate-500); margin-top:8px;">${t('extractingInit')}</p>
            </div>`;
        pollStatus(currentDocId);
    } catch (err) {
        alert(err.message);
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
        audio.onerror = () => { restore(); alert(t('audioFail')); };
    }
    audio.play().catch(() => alert(t('audioFail')));
}

// ---------- workspace ----------
window.showWorkspace = function(analysis) {
    processingView.classList.remove('active-view');
    workspaceView.classList.add('active-view');
    evidenceStore = [];
    const isRegional = currentLanguage === 'Telugu' ? 'te-text' : (currentLanguage === 'Hindi' ? 'hi-text' : '');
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
                        <div style="width:${pct}%; background:var(--indigo); height:100%;"></div>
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

    // FACTS + CALENDAR
    const factsHtml = analysis.facts.map(f => {
        const isDeadline = f.kind.toLowerCase() === 'deadline' || f.value.match(/20[2-3][0-9]/);
        const calBtn = isDeadline ? `<button onclick="addToCalendar('${esc(f.value).replace(/'/g, "\\'")}','${esc(f.label).replace(/'/g, "\\'")}')" style="background:none;border:none;cursor:pointer;color:var(--indigo);font-size:0.75rem;display:flex;align-items:center;gap:2px;margin-top:8px;"><span class="material-symbols-rounded" style="font-size:14px;">calendar_month</span> ${t('addCal')}</button>` : '';
        return `
        <div class="fact-card ${isRegional}">
            <div class="fact-kind">${esc(tk('kinds', String(f.kind).toLowerCase()))}</div>
            <div class="fact-value">${esc(f.value)}</div>
            <div class="fact-label">${esc(f.label)}</div>
            ${calBtn}
        </div>`;
    }).join('') || `<p>${t('noFacts')}</p>`;

    const risksHtml = analysis.risks.map(r => {
        const a = String(r.attention).toLowerCase();
        const att = ['high', 'medium', 'low'].includes(a) ? a : 'low';
        const link = evLink(r.evidence);
        return `
        <div class="risk-card ${att} ${isRegional}">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
                <div style="font-weight:600; font-size:1.1rem;">${esc(r.clause_type)}</div>
                <div class="badge badge-${att}">${esc(tk('att', att))}</div>
            </div>
            <div class="risk-quote" ${link}>"${esc(r.clause_says)}"${link ? `<span style="font-size:0.75rem; color:var(--indigo); display:block; margin-top:8px;">🔍 ${t('tapVerify')}</span>` : ''}</div>
            <div style="font-size:0.95rem; color:var(--ink); margin-bottom:8px;"><strong>${t('why')}:</strong> ${esc(r.why_it_matters)}</div>
            ${r.suggested_question ? `<div style="font-size:0.85rem; color:var(--indigo);"><strong>${t('suggestion')}:</strong> ${esc(r.suggested_question)}</div>` : ''}
        </div>`;
    }).join('') || `<p>${t('noRisks')}</p>`;

    const checklistHtml = analysis.checklist.map(c => {
        const isDoc = c.origin === 'document';
        return `
        <label class="checklist-item ${!isDoc ? 'suggestion' : ''} ${isRegional}">
            <input type="checkbox" onchange="this.parentElement.style.opacity = this.checked ? 0.5 : 1;">
            <div>
                <div style="font-weight:500;">${esc(c.task)}</div>
                ${c.due ? `<div style="font-size:0.8rem; color:var(--slate-500); margin-top:4px;">📅 ${esc(c.due)}</div>` : ''}
                ${!isDoc ? `<div style="font-size:0.8rem; color:var(--saffron); margin-top:4px;">${t('aiSuggestion')}</div>` : ''}
            </div>
        </label>`;
    }).join('') || `<p>${t('noChecklist')}</p>`;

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
        <div class="animate-fade-up" style="animation-delay: 0.3s;">
            <h2 class="section-title">📌 ${t('checklist')}</h2>
            <div>${checklistHtml}</div>
        </div>`;
    
    if (typeof renderChatIntro === 'function') {
        renderChatIntro();
    }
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

// ---------- CALENDAR ICS EXPORT (With Reminders) ----------
window.addToCalendar = function(dateStr, title) {
    let targetDate = new Date(dateStr);
    
    if (isNaN(targetDate.getTime())) {
        console.warn("Could not parse date, using today:", dateStr);
        targetDate = new Date(); 
    }

    const year = targetDate.getFullYear();
    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
    const day = String(targetDate.getDate()).padStart(2, '0');
    
    const dtDate = `${year}${month}${day}`;
    
    const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//DOC MITRA//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:${Date.now()}@docmitra.com`,
        `DTSTAMP:${dtDate}T000000Z`,
        `DTSTART;VALUE=DATE:${dtDate}`,
        `DTEND;VALUE=DATE:${dtDate}`,
        `SUMMARY:${title}`,
        `DESCRIPTION:Deadline from DOC MITRA: ${dateStr}`,
        "BEGIN:VALARM",
        "TRIGGER:-P1D",      // 1 Day before reminder
        "ACTION:DISPLAY",
        `DESCRIPTION:Reminder: ${title} is due tomorrow!`,
        "END:VALARM",
        "BEGIN:VALARM",
        "TRIGGER:-PT2H",     // 2 Hours before reminder
        "ACTION:DISPLAY",
        `DESCRIPTION:Reminder: ${title} is due in 2 hours!`,
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR"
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
        list.innerHTML = `<p style="font-size:0.8rem; color:var(--slate-400);">No recent docs</p>`;
        return;
    }
    
    list.innerHTML = history.map(h => `
        <div onclick="loadHistoryDoc('${h.id}', '${h.lang}')" style="cursor:pointer; padding:8px; border-radius:8px; background:var(--bg); border:1px solid var(--slate-200); transition:all 0.2s;">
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
            alert("This document session has expired. Please upload again.");
            window.location.reload();
        }
    } catch (e) {
        alert("Connection error.");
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
        const res = await fetch('/api/compare', {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        
        if (data.detail) throw new Error(data.detail);
        
        document.getElementById('compare-content').innerHTML = data.comparison;
    } catch (err) {
        document.getElementById('compare-content').innerHTML = `<span style="color:var(--rose)">Error: ${err.message}</span>`;
    }
}

// ---------- INITIALIZATION ----------
function initApp() {
    console.log("initApp running");
    const savedLang = localStorage.getItem('docmitra_lang') || 'Telugu';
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