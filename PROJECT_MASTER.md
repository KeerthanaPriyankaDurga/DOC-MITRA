PROJECT MASTER: DOC MITRA
Project name: DOC MITRA — CONFIRMED
Tagline: Every Document. Clearly Understood.
Last updated: 12 Dec 2026
Current phase: Streamlit app + real-document validation
Status labels: PROPOSED | PENDING | IMPLEMENTED-NOT-VERIFIED | VERIFIED
1. Confirmed Hackathon Facts
- Solo participation; free.
- Build window: Friday, 11 Dec, 9:00 PM IST to Sunday, 13 Dec, 9:00 PM IST.
- Server clock decides the deadline.
- Results: 20 Dec 2026.
- Submission: public GitHub repository + README, live link, demo video (maximum 3 minutes), and short project description.
- Track: AI for Local Communities.
- README must list libraries, APIs, and AI coding assistants used.
- Keep repository public and links working until results.
- Judges may inspect the repository at the deadline; later commits may be ignored.
- Shortlisted participants may be asked to explain their code.
- Tie-break: higher "It works" score.
- Rubric:
  - Works: 30
  - AI Usage: 25
  - Engineering: 20
  - Usefulness: 15
  - Demo: 10
2. PS-03 Requirements
Must-have features
1. PDF/photo upload, including multi-page documents.
2. Summary in at least two languages.
3. Key facts: deadlines, amounts, obligations, consequences.
4. Interactive tickable checklist.
5. Document-grounded chat with exact supporting quotations.
6. Risky/unusual term warnings with reasons.
7. Informational disclaimer and guidance on when to consult a professional.
Bonus features
- Read aloud
- Calendar button
- Compare two versions
- Simple mode
Guardrails
- If information is absent, say: "The document doesn't say."
- Do not save documents without consent.
- Provide delete functionality.
- Use fictional/made-up documents for the public demo.
- Choose one document type and one reader and go deep.
3. Judge Tests
- J1: Upload sample document and produce summaries in two languages.
- J2: Verify dates and amounts against the source.
- J3: Ask three questions, including one unanswerable question.
- J4: Test a photograph of a printed page.
- J5: Check that risky-term warnings are present and evidence-grounded.
4. Unconfirmed Items
Live endpoint POST /chat/completions
- Not found in the official rules or PS-03 page reviewed so far.
- Organizer confirmation is pending.
- Do not invent the external document-context mechanism.
- Implement only if confirmed mandatory.
5. Project Decisions
- Project name: DOC MITRA — confirmed.
- Track: PS-03.
- Audience: Telugu-speaking first-time tenants in Hyderabad.
- Main document: Rental agreement.
- Languages: Telugu + English.
- Hindi: only if time permits.
- Stack: Streamlit + Gemini.
- Database: None; session-only processing planned.
- Primary model: gemini-3.5-flash.
- Backup model: gemini-3.5-flash-lite.
- Both models successfully generated Telugu and English text in an earlier generation test.
- Model settings are read from .env through GEMINI_MODEL and GEMINI_BACKUP_MODEL.
- Evidence approach: Gemini returns segment IDs; the application retrieves original quotations from the source text.
- Missing information: explicit abstention rather than guessing.
Privacy
- The UI must clearly say that uploaded documents are sent to Google's Gemini API for processing.
- Explain the application's own retention behavior accurately.
- The app's "Delete everything" control clears the Streamlit session data.
- Do not claim that deleting app session data deletes data held by Google or guarantees provider-side deletion.
- Never claim that documents are not stored by Google unless verified.
- Public demo must use fictional documents.
6. Environment and GitHub
<badge>VERIFIED</badge>
- Python: 3.11.9.
- Project folder: C:\docmitra.
- Virtual environment: venv.
- Installed libraries/import test: Streamlit, google-genai, PyMuPDF, Pydantic, python-dotenv.
- requirements.txt contains pinned versions (exact contents not independently re-audited in this update).
- .env exists locally and must never be committed.
- .gitignore excludes .env, venv/, __pycache__/, *.pyc, and Streamlit secrets.
GitHub
Repository: https://github.com/KeerthanaPriyankaDurga/DOC-MITRA
- Public repository created.
- Branch: master.
- Remote: origin.
- Local branch tracks origin/master.
- Initial commit: a7282f1.
- Later confirmed push: 228c997.
- Latest confirmed push: 396c103 (12 Dec 2026).
- Push from 228c997 to 396c103 succeeded.
- core/llm.py and the Step 4b prompt fix were included before this latest confirmed push, according to the workflow history.
- Recheck git status and git log before the next commit; do not assume the working tree is clean.
7. File and Feature Status
File / feature	Current status	Evidence / notes
.gitignore	VERIFIED	Created; excludes local secrets and environment files
requirements.txt	VERIFIED	Dependency import test passed; pinned versions reported
test_gemini.py	VERIFIED	Created and used during setup
test_generate.py	VERIFIED	Both configured Gemini models generated Telugu and English text
core/__init__.py	CREATED	File creation reported
core/config.py	VERIFIED indirectly	test_generate.py imported config helpers and ran successfully
core/evidence.py	IMPLEMENTED; tests passed	Evidence segmentation, IDs, quotation retrieval, number checks
tests/__init__.py	CREATED	Fixed module import for test execution
tests/test_evidence.py	VERIFIED	python -m tests.test_evidence passed after edge-case fix
core/llm.py	VERIFIED by test run	Gemini transcription/analysis/chat test completed
test_llm.py	VERIFIED by test run	Actual Gemini output reviewed
app.py	IMPLEMENTED; UI launch verified	Streamlit app opened at localhost:8501; compile command was not separately confirmed
sample_docs/sample_rental_agreement.pdf	VERIFIED in use	Uploaded and processed successfully by the app
README	PENDING	Not yet created/reviewed
api.py	PENDING / conditional	Only if endpoint is confirmed mandatory
.env	LOCAL ONLY	Must remain uncommitted
Evidence engine test details
Command:
python -m tests.test_evidence
Latest confirmed output included:
[S1] (p1) Monthly rent is Rs. 15,000 payable by the 5th of each month.
[S2] (p1) Security deposit is Rs. 45,000.
[S3] (p2) The landlord may enter the premises at any time.
ALL EVIDENCE TESTS PASSED
- An edge-case test was added: assert not numbers_ok("Rs. 5", ["S1"], segs).
- The original implementation failed this test as expected, exposing substring matching.
- The function was changed and the test suite passed again.
- The corrected implementation itself has not yet had a separate code review.
- Date normalization is not implemented. Equivalent representations such as 13 December 2026 and 2026-12-13 may cause false warnings.
Status: Unit tests passed; additional review and broader validation remain.
Gemini AI layer test details
Command:
python test_llm.py
Latest reported test output established:
- Document type was identified as Rental Agreement.
- Telugu and English summaries were generated.
- Facts and risk items were returned with evidence IDs.
- Risk attention values were returned as English machine-readable codes (high, medium, etc.) after a prompt correction.
- Answerable question: "What is the monthly rent?" returned Rs. 15,000 with source ID S3 and an exact quotation.
- Unanswerable question: "What is the notice period for vacating?" returned found: False and no evidence IDs.
Limitations still to verify:
- test_llm.py is primarily an output-inspection test; not every output field is enforced by automated assertions.
- Application-level validation of every checklist/risk/chat evidence ID still needs review.
- Chat answers should also be checked for numeric consistency before displaying them.
8. Streamlit Application — Step 5
Verified end-to-end PDF run
- app.py was created.
- Streamlit launched successfully and displayed the DOC MITRA interface at localhost:8501.
- The fictional rental agreement PDF was uploaded and processed.
- The app displayed:
  - Document type: Rental Agreement.
  - Telugu and English summaries.
  - Key facts with source quotations and page numbers.
  - Interactive checklist.
  - Risk warnings with attention levels and source quotations.
  - Missing-information section.
  - Document text section.
  - Chat interface area.
- The PDF run showed source-linked facts such as monthly rent Rs. 15,000, rent due by the 5th, and security deposit Rs. 45,000.
- Risk examples shown included deposit forfeiture, landlord entry without notice, automatic renewal fee, and tenant responsibility for repairs.
- Exact source quotations and page references were visible in the rendered result.
<badge color="success">PDF processing verified</badge>
Issues found in the first PDF result — fix before treating analysis as reliable
1. Unsupported expansion: The model described the repair clause as including "major structural fixes", although the source wording only said the tenant bears the cost of all repairs and maintenance.
2. Unlabelled suggestions: Risk follow-up suggestions and missing-term suggestions included specific time periods (for example, 15–30 days, 30 days, or 24 hours) without clearly marking them as optional questions to discuss, not document facts or legal standards.
3. Inferred checklist date: The checklist converted "at the time of signing" into a specific calendar date (1 January 2027) without the source explicitly stating that the agreement would be signed on that date.
4. Chat UI: The chat interface is visible, but a complete UI-level chat interaction has not yet been confirmed.
5. Photo processing: The app accepts image file types, but a real printed-page photograph has not yet been tested end-to-end.
Privacy wording
The app caption was updated in source to communicate:
- The document is sent to Google's Gemini API for processing.
- The app does not intentionally save a permanent copy.
- "Delete everything" clears document data from the app session.
- Users should use sample or made-up documents only.
The updated caption was reported saved, but a refreshed screenshot confirming the exact new wording was not yet provided. Do not imply provider-side deletion.
Step 5 checklist
- [x] Create app.py.
- [x] Create fictional sample PDF (creation reported; actual upload and processing verified).
- [x] Launch Streamlit and view the interface.
- [x] Upload and process the sample PDF.
- [x] Display summaries, facts, checklist, risks, missing items, and document text.
- [ ] Confirm updated privacy caption in refreshed UI.
- [ ] Test a chat question in the UI and inspect exact quotation/abstention behavior.
- [ ] Fix unsupported clause expansion.
- [ ] Label optional suggestions clearly and avoid presenting them as legal standards.
- [ ] Prevent inferred dates from appearing as confirmed deadlines.
- [ ] Validate chat answer evidence IDs and numbers.
- [ ] Test a printed-page photo end-to-end.
- [ ] Re-run regression tests after fixes.
9. Current Development Phases
Phase 0: Setup and Blockers
Status: MOSTLY COMPLETE
- [x] Python, venv, and libraries.
- [x] Git and GitHub repository.
- [x] Initial and subsequent GitHub pushes.
- [x] Gemini API key works (stored only in local .env).
- [x] Both configured Gemini models generated Telugu and English responses.
- [x] Project name confirmed as DOC MITRA.
- [ ] Confirm endpoint requirement with organizer.
Phase 1: Sample Documents
Status: IN PROGRESS
- [x] Fictional rental agreement sample created and processed by app.
- [ ] Review sample content and ensure planted clauses are clear and internally consistent.
- [ ] Balanced rental agreement for false-positive testing.
- [ ] Two phone photographs of printed pages: one clear and one angled.
- [ ] Additional document types only after core rental-agreement workflow is stable.
Phase 2: Core Application
Status: IN PROGRESS
- [x] Evidence segmentation and page tracking.
- [x] Evidence ID validation tests.
- [x] Original quotation retrieval.
- [x] Initial number-validation unit tests.
- [x] Substring-matching edge case added and passing after code change.
- [x] Gemini transcription/analysis/chat test run.
- [x] Telugu and English generation tested.
- [x] Streamlit UI launched.
- [x] First sample PDF processed end-to-end.
- [ ] Review corrected numbers_ok() implementation.
- [ ] Improve date normalization without weakening numeric verification.
- [ ] Fix unsupported expansions and inferred deadlines.
- [ ] Clearly separate optional suggestions from document facts.
- [ ] Validate all evidence IDs at the application boundary.
- [ ] Apply number/evidence validation to chat answers.
- [ ] Complete UI chat tests: answerable and unanswerable questions.
- [ ] Test printed-photo processing.
- [ ] Run judge tests J1–J5 locally.
Phase 3: Deployment
Status: PENDING
- [ ] Commit and push verified milestones regularly.
- [ ] Deploy using Streamlit Cloud.
- [ ] Configure secrets securely:
  - GEMINI_API_KEY
  - GEMINI_MODEL
  - GEMINI_BACKUP_MODEL
- [ ] Test J1–J5 on the live link.
- [ ] Test in a fresh browser session.
Phase 4: Endpoint
Status: PENDING; only if organizer confirms it is mandatory
- [ ] Implement api.py and /chat/completions.
- [ ] Match the exact required response JSON.
- [ ] Test full conversation history.
- [ ] Deploy and test with curl.
- [ ] Confirm team name, base URL, key requirement, and model name.
Phase 5: Quality and Boosters
Status: PENDING
- [ ] Evaluate at least 10 questions: 8 answerable and 2 unanswerable.
- [ ] Measure quotation verification.
- [ ] Measure false positives using a balanced agreement.
- [ ] Add and verify privacy note in UI and README.
- [ ] Simple mode (already present as a UI control; behavior still needs verification).
- [ ] .ics calendar export only if time permits.
Phase 6: Submission
Status: PENDING

Finish at least 3 hours before the deadline.
- [ ] README: problem, users, features, setup, libraries, APIs, AI assistants, limitations, screenshots, evaluation.
- [ ] Demo video of maximum 3 minutes.
- [ ] Show Telugu summary, extracted facts, risk warning, chat, photo processing, and deletion.
- [ ] Prepare short description.
- [ ] Submit on the hackathon page.
- [ ] Recheck all links.
10. Cut Order If Time Is Short
Cut in this order:
1. Hindi.
2. Calendar export.
3. Simple mode polish.
4. Extra document types.
5. Endpoint polish, if optional.
Never cut:
- Evidence-grounded quotations.
- Abstention when information is absent.
- Printed-photo processing.
- Deployment.
- Working demo video.
- Accurate privacy messaging.
11. Session Log
Session 1 — 12 Dec 2026
- Project planning and hackathon requirements reviewed.
- Environment and dependencies set up.
- Gemini authentication and generation tested.
- GitHub repository created.
- Initial commit pushed: a7282f1.
Session 2 — 12 Dec 2026
- Evidence engine added to core/evidence.py.
- Tests folder and tests/test_evidence.py created.
- tests/__init__.py created to support module execution.
- Evidence test suite passed.
- Substring-matching bug detected through an edge-case test.
- numbers_ok() changed; test suite passed again.
- Gemini AI layer and test_llm.py added.
- test_llm.py run; Telugu/English summaries, evidence-linked facts/risks, answerable question, and abstention question were observed.
- English-only machine-readable kind and attention code constraint added to the analysis prompt.
- Latest confirmed GitHub push: 396c103.
- Evidence tests re-run after that push; all passed.
Session 3 — 12 Dec 2026
- app.py created.
- Streamlit app launched successfully at localhost:8501.
- Fictional rental agreement PDF uploaded and processed.
- PDF results displayed summaries, facts, checklist, risk warnings, missing items, document text, and chat area.
- Exact quotations and page references were visible in the result.
- First end-to-end review identified unsupported clause expansion, unlabelled suggestions, and an inferred checklist date.
- Privacy caption source text updated; refreshed UI confirmation still pending.
- Claude review/fix request prepared; response and implementation are pending.
12. Immediate Next Actions
1. Send the prepared review request to Claude and obtain its proposed fixes for the three analysis-quality issues.
2. Paste Claude's response here for review before changing project files.
3. Review the proposed changes for source-grounding, evidence validation, and regression risk.
4. Implement only the approved changes, one step at a time.
5. Re-run python -m tests.test_evidence and python test_llm.py.
6. Re-test the sample PDF in Streamlit.
7. Test one answerable and one unanswerable question through the UI.
8. Test one printed-page photograph.
9. Check Git status, commit, and push verified changes.
10. Move to deployment and submission preparation with enough time for a complete demo.
Workflow rule: Never mark a feature VERIFIED based only on code being pasted or created. Require actual test output or visible end-to-end behavior. Keep implementation step-by-step; do not jump ahead. Never expose or commit the Gemini API key.