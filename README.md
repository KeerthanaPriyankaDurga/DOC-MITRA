DOC MITRA
Your Documents. Your Language. Your Understanding.

AI-powered multilingual explanations of official documents, with source-linked facts, practical next steps and document-grounded answers.
Hackathon	Track	Problem statement
Edvinci Hackathon	AI for local communities	PS-03 — Explain any official document in plain words, in the reader's own language


Live application: Insert the public Render URL before submission.
Demo video: Insert the public video link (up to 3 minutes) before submission.
Source code: DOC-MITRA on GitHub
Implementation reference: commit 9def761
Problem and intended users
Official documents often contain dense terminology, financial obligations and deadlines that are difficult to understand, particularly when written in a reader's second language. Misunderstanding a clause can result in missed payments, penalties or lost deposits.

DOC MITRA focuses on Indian readers, particularly Telugu-speaking tenants and first-time renters who need help understanding English rental agreements. The same document-processing workflow can also be used for college notices, employment offers and other official documents. It helps readers understand what a document says, what they need to do and which terms deserve further attention, without presenting AI-generated interpretations as professional advice.
Key features
Feature	What the application provides
PDF and photo upload	Multi-page PDFs, JPEG and PNG images, including camera capture on supported browsers. The main upload route requires consent, limits files to 8 MiB and rejects PDFs over 100 pages when the page count can be read.
Multilingual explanations	English (default), Telugu, Hindi, Tamil and Kannada, with a global language preference and a document-specific override. Model output quality and completeness of UI localization may vary.
Simple Words mode	A separate prompt style designed to use simpler vocabulary and shorter explanations.
Key information extraction	Deadlines (including dates and time limits), monetary amounts, obligations and consequences, with source references and validation indicators.
Interactive checklist	Tick off next steps; document-stated requirements are distinguished from suggested actions.
Risk and attention warnings	Potentially one-sided or unusual clauses, why they matter and questions to clarify them.
Source-grounded chat	Ask follow-up questions about the active document; the backend checks that cited segment IDs exist and displays the corresponding transcribed quotations. The model is instructed to abstain if the document does not support an answer.
Read Aloud	gTTS speech synthesis for generated workspace explanations and chat answers; short chunks, next-chunk prefetch, bounded browser-memory caching, Stop and playback-error handling. Actual playback latency and language quality depend on the service and browser.
Calendar export	Download an .ics file when a deadline passes source-date validation. The parser attempts to reject ambiguous, recurring and unsupported dates; review and import the file in a calendar app to create the event.
Version comparison	AI-generated list of added, removed or modified terms. Comparison output is not independently citation-validated.
Document management	Rename or delete individual documents and clear the current session; stale document references prompt the reader to upload again.


Features above describe the implementation, not a guarantee of live service availability, correct transcription, translation or model accuracy. An informational disclaimer is present; its wording varies by language. See Testing and verification.
Try it: sample documents and judge walkthrough
Use the included fictional samples rather than actual personal documents.
Sample	Purpose
[Rental agreement (two-page PDF)](sample_docs/sample_rental_agreement.pdf)	Primary evaluation: multilingual summaries, financial facts, obligations, risk warnings and chat
[Printed-page image (PNG)](sample_docs/tets_photo.png)	Photo-based document understanding
[College notice (PDF)](test_docs/college_notice.pdf)	Deadline, fee and consequence extraction; calendar export
[Bank statement (PDF)](test_docs/bank_statement.pdf)	Financial document understanding
[Job offer (PDF)](test_docs/job_offer.pdf)	Employment terms and obligations


Recommended evaluation (PS-03)
1. Upload the rental agreement, give processing consent and choose English. Switch to Telugu and compare the explanations. Try Simple Words mode.
2. Verify the extracted facts against the PDF using the reference values below. Tick off a checklist item.
3. Ask the three sample chat questions below. Inspect the original evidence quotations for supported answers and check that the unsupported question receives an abstention.
4. Upload the printed-page PNG and inspect the resulting explanation.
5. Review the rental agreement's risk warnings against clauses 5–8.
6. For bonus features, try Read Aloud and Stop. Upload the college notice and, if the extracted deadline passes source-date validation, download its .ics file; inspect the imported event before saving it.
Reference facts from the sample rental agreement
Document fact	Expected value
Agreement date	1 January 2027
Monthly rent	Rs. 15,000, payable on or before the 5th of every month
Security deposit	Rs. 45,000 at signing
Rental term	11 months starting 1 January 2027
Early departure	Deposit forfeited if the tenant vacates before completing 11 months
Automatic renewal	Another 11 months unless the tenant pays a Rs. 30,000 penalty
Other clauses worth reviewing	Entry without prior notice; tenant responsible for all repairs and maintenance


Example chat questions and expected behavior:
Question	Expected result
How much is the monthly rent?	Rs. 15,000 with a quote from clause 1.
When must I pay it?	On or before the 5th of every month, with supporting evidence.
What is the landlord's phone number?	The document doesn't say.


The college notice states a semester fee of Rs. 2,500 due on or before 20 December 2026, with a Rs. 200 late fee after that date. This is the recommended calendar-export example when the model returns a matching, unambiguous deadline with suitable citations. The rental agreement's recurring monthly payment is not an explicit one-time calendar date.
Technology stack
Layer	Technology
Web interface	HTML, CSS, vanilla JavaScript
Backend	Python, FastAPI, Uvicorn
AI	Google Gemini API (google-genai), primary and fallback models
Document processing	Gemini multimodal transcription; PyMuPDF for PDF page-count checks
Structured responses	Pydantic models
Evidence checks	Custom Python segmentation, citation and numeric validation
Speech	gTTS, browser audio playback
Calendar	iCalendar (.ics) generation in JavaScript, heuristic source-date validation in Python
State	Server-side in-memory sessions; browser local storage for preferences and checklist state
Deployment target	Render web service


Architecture and use of AI
```mermaid
flowchart TD
    U["Reader"] --> W["Browser interface"]
    W --> A["FastAPI"]
    A --> V["Main upload: consent and file validation"]
    V --> T["Gemini transcription"]
    T --> S["Numbered source segments"]
    S --> G["Gemini structured analysis"]
    G --> E["Pydantic schema and fact / risk evidence checks"]
    E --> M["In-memory session and analysis cache"]
    M --> W
    W --> Q["Document question"]
    Q --> C["Gemini chat with source segments and history"]
    S --> C
    C --> X["Citation ID checks and abstention"]
    X --> W
    W --> R["FastAPI speech chunks using gTTS"]
    R --> W
    E --> D["Source-date validation"]
    D --> F["Browser-generated ICS file"]
    F --> W
```
The application uses Gemini for two main stages: transcription of the original document and structured analysis of numbered source segments. Rather than relying solely on a free-form summary, the analysis prompt requests facts, checklist items, risks and evidence identifiers. The backend resolves those identifiers to the transcribed source text and checks whether cited numeric values are supported. Chat uses the full numbered transcription and conversation history, with a prompt instructing the model to use the document alone. A positive answer must be nonempty, marked as found and cite existing segment IDs; otherwise the backend abstains. The UI localizes the abstention. Unlike fact values and risk clause text, chat answers are not independently checked for numeric consistency by the current route. Quotations come from Gemini’s transcription in the source language, not an independently verified PDF text layer; compare them with the original file.

The analysis cache is keyed by document, language and explanation mode. The model wrapper attempts each distinct configured model up to three times for retryable failures (including HTTP 429 and 503), with exponential backoff and jitter. Non-retryable API errors advance to the next model without repeating that model. These checks reduce some errors but cannot guarantee correct OCR, translation or interpretation.
Project structure
DOC-MITRA/
├── api.py                 # Active FastAPI server and document routes
├── app.py                 # Earlier Streamlit implementation
├── core/
│   ├── config.py          # API key and model configuration
│   ├── llm.py             # Prompts, model calls and retry logic
│   ├── evidence.py        # Source segmentation and evidence checks
│   └── calendar_dates.py  # Conservative deadline validation
├── web/
│   ├── index.html         # Web interface
│   ├── app.css            # Application styles
│   ├── app.js             # Workspace, preferences, audio and calendar
│   └── chat.js            # Document chat
├── sample_docs/          # Primary judge samples
├── test_docs/            # Additional sample documents
├── tests/                # Retry, accuracy and evidence tests
├── requirements.txt      # Python dependencies
├── .gitignore             # Excludes local secrets and venv
└── README.md
Installation and local setup (Windows)
Prerequisites: Git, Python (3.11 is a suggested starting point, subject to the pinned dependency compatibility), internet access and a Gemini API key with access to the selected models. Installation of the exact pinned dependencies on a clean machine has not been verified in this audit. Obtain a key through Google AI Studio. Model availability depends on your account and API quota.

Open PowerShell and run:
git clone https://github.com/KeerthanaPriyankaDurga/DOC-MITRA.git
Set-Location DOC-MITRA
py -3.11 -m venv venv
.\venv\Scripts\python.exe -m pip install --upgrade pip
.\venv\Scripts\python.exe -m pip install -r requirements.txt
if (-not (Test-Path .env)) {
    if (Test-Path .env.example) { Copy-Item .env.example .env }
    else { New-Item -ItemType File -Path .env | Out-Null }
}
notepad .env
If the repository is already cloned, start in its root directory instead. If .env already exists, edit it rather than overwriting it. The commands use the virtual environment's Python executable directly, so PowerShell activation is not required.
Environment variables
Set the following in .env at the project root. This block can also serve as an .env.example template; the key shown is a placeholder, not a credential. The template file was not confirmed in commit 9def761, so the setup commands work with or without it.
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-3.5-flash
GEMINI_BACKUP_MODEL=gemini-3.5-flash-lite
DOCMITRA_SECURE_COOKIES=0
Variable	Purpose
GEMINI_API_KEY	Required for live document understanding and chat.
GEMINI_MODEL	Primary model; defaults to gemini-3.5-flash in the implementation.
GEMINI_BACKUP_MODEL	Distinct fallback model; defaults to gemini-3.5-flash-lite.
DOCMITRA_SECURE_COOKIES	Defaults to 0 for local HTTP; set 1 for a public HTTPS deployment.


Use model IDs supported by your Gemini account. Never commit .env, real API keys or session cookies. If adding an .env.example, commit only placeholder values; the repository ignore rules explicitly allow this filename.
Run frontend and backend
.\venv\Scripts\python.exe -m uvicorn api:app --host 127.0.0.1 --port 8080 --workers 1
Open http://127.0.0.1:8080/. FastAPI serves the HTML frontend and static assets itself; a separate Node.js or Streamlit server is not needed for this web application. Use one worker because document sessions are held in process memory.

In a second PowerShell terminal, check the service:
Invoke-RestMethod http://127.0.0.1:8080/api/health
Expected fields include ok: true and frontend: true. A successful health response indicates server availability, not successful live Gemini processing.
Deployment (Render)
Create or use the existing Python web service connected to the public repository. Configure the service in the Render dashboard:
Setting	Value
Branch	master
Root directory	Repository root
Build command	pip install -r requirements.txt
Start command	uvicorn api:app --host 0.0.0.0 --port $PORT --workers 1
Environment	Set the Gemini variables listed above and DOCMITRA_SECURE_COOKIES=1
Health check path	/api/health


Deploy the latest intended commit. Check build and startup logs, open the public HTTPS URL, then check /api/health and perform the judge walkthrough using the sample documents. If a server restarts or the session expires, upload the sample again. Do not run multiple workers with the current in-memory session implementation.

Deployment status: public URL and live end-to-end verification should be confirmed by the maintainer before submission.
Testing and verification
The following checks were executed on 13 December 2026 against a local reconstruction of the uploaded repository with the final, audio/calendar and retry/chat patches applied. The implementation was cross-checked against public source files at commit 9def761; the exact remote tree was not cloned and built. These results are local audit results, not a CI run on that commit.
Check	Result
Pytest with a simulated Gemini SDK	6 passed (retry/backoff, numeric accuracy and source-evidence checks)
Python syntax parsing	14 inspected Python files passed
JavaScript syntax (node --check)	Both web/app.js and web/chat.js passed
External frontend simulation harness	23 groups passed, 0 failed (mocked DOM, network and audio; rerun for this audit)
Sample PDF inspection	Two-page rental agreement and college notice opened; reference facts checked against their extracted text


The pytest run and external frontend harness did not contact Gemini. The frontend harness is an audit aid, not a committed repository test suite. The Gemini SDK was unavailable in the audit environment and was simulated for collection; the existing retry tests also mock the client and delays. Production dependency installation, live Gemini responses, actual audio latency, real-browser interactions and Render deployment are not certified by these checks.

To reproduce the repository's tests in the configured local environment:
.\venv\Scripts\python.exe -m pip install pytest
.\venv\Scripts\python.exe -m pytest -q
The patched suite contains six collected tests. Root-level Gemini diagnostic scripts (test_gemini.py, test_generate.py, test_llm.py) are separate from these automated tests and require a valid key for live calls when run directly. With Node.js installed, optional JavaScript syntax checks are:
node --check web/app.js
node --check web/chat.js
Screenshots
Add actual screenshots from the application before submission if available. The following are placeholders, not images of a verified live deployment.
Screen	Screenshot to add
Upload and language selection	Home screen with sample PDF selected
Multilingual workspace	Summary, key facts and risk warnings in Telugu or English
Checklist and document chat	Checked next steps and an answer with its source quote
Accessibility and calendar	Read Aloud controls and a verified deadline export


Privacy, security and responsible use
- The main upload route requires explicit processing consent. Uploaded files, including second versions selected for comparison, are sent to Google's Gemini API; text selected for Read Aloud is sent to the external speech service. The comparison route checks file type but does not repeat the main upload route’s consent, size or PDF page-count checks. Do not upload confidential or personal documents to the public demo.
- The active FastAPI implementation holds extracted text, analyses and chat context in server memory rather than a persistent document database. Sessions use a random HttpOnly, SameSite=Lax cookie with a four-hour maximum age set at creation (not refreshed on every request). A background sweep runs every 300 seconds and removes server sessions idle for more than four hours. Cookie expiry, server restarts or a different worker can make a document unavailable.
- Browser local storage holds preferences, document history metadata (including filenames and IDs) and checklist state. Audio chunks are temporarily cached in browser memory, not persistent storage. Individual deletion and session deletion controls are provided. Downloaded PDFs/calendar files and third-party service retention are outside the app's deletion controls.
- Keep API credentials server-side, use HTTPS in production, and keep .env out of Git. The current prototype should not be treated as an audited security or compliance solution.
- The application aims to answer from the uploaded source and abstain when evidence is missing. Evidence checks are not a substitute for reading the original.
Disclaimer: DOC MITRA is an informational document-understanding aid, not legal, financial or medical advice. Verify dates, amounts, obligations and consequences against the original document. Consult a qualified professional or the issuing authority before signing contracts, making significant payments, changing medication or taking other high-stakes actions.

Limitations and future scope
The current prototype depends on network access, API availability and quotas. Poor scans, handwriting, complex tables and multilingual documents may produce transcription errors. Citation and numeric validation do not establish that every interpretation is correct. Translation and speech quality vary by language and provider. Calendar export uses heuristic matching of explicit dates against cited transcribed text and is designed not to infer missing dates or recurring events. Date-only events are all-day; eligible source times are interpreted as Indian Standard Time and converted to UTC for export. The parser can reject legitimate deadlines and cannot guarantee the date is correct. Calendar import must be confirmed by the reader. Session data is not durable across restarts.

Future work includes independent numeric and semantic validation of chat and comparison responses, consistent consent and file limits for comparison uploads, complete disclaimer localization, stronger document-specific validation, better handling of scanned tables and handwriting, improved multilingual accessibility, consent-based durable storage with appropriate security controls, and expanded automated browser and live-service testing.
Built for PS-03 — AI for local communities, with the goal of helping readers understand important documents and make better-informed decisions in their own language.