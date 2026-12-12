# PROJECT MASTER: DOC MITRA

**Project name: CONFIRMED — DOC MITRA**  
**Tagline:** Every Document. Clearly Understood.  
**Last updated:** 12 Dec 2026  
**Status labels:** PROPOSED | PENDING | IMPLEMENTED-NOT-VERIFIED | VERIFIED

---

## 1. Confirmed Hackathon Facts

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

## 2. PS-03 Requirements

Must-have features:

1. PDF/photo upload, including multi-page documents.
2. Summary in at least two languages.
3. Key facts: deadlines, amounts, obligations, consequences.
4. Interactive tickable checklist.
5. Document-grounded chat with exact supporting quotations.
6. Risky/unusual term warnings with reasons.
7. Informational disclaimer and guidance on when to consult a professional.

Bonus features:
- Read aloud
- Calendar button
- Compare two versions
- Simple mode

Guardrails:
- If information is absent, say "The document doesn't say."
- Do not save documents without consent.
- Provide delete functionality.
- Use fictional/made-up documents for the public demo.
- Choose one document type and one reader and go deep.

## 3. Judge Tests

- J1: Upload sample document and produce summaries in two languages.
- J2: Verify dates and amounts against the source.
- J3: Ask three questions, including one unanswerable question.
- J4: Test a photograph of a printed page.
- J5: Check that risky-term warnings are present and evidence-grounded.

## 4. Unconfirmed Items

### Live endpoint POST /chat/completions
- Not found in the official rules or PS-03 page reviewed so far.
- Organizer confirmation is pending.
- Do not invent the external document-context mechanism.
- Implement only if confirmed mandatory.

## 5. Project Decisions

- Project name: DOC MITRA — CONFIRMED.
- Track: PS-03.
- Audience: Telugu-speaking first-time tenants in Hyderabad.
- Main document: Rental agreement.
- Languages: Telugu + English.
- Hindi: only if time permits.
- Stack: Streamlit + Gemini.
- Database: None; session-only processing planned.
- Primary model: gemini-3.5-flash.
- Backup model: gemini-3.5-flash-lite.
- Both models successfully generated Telugu and English text in earlier tests.
- Model settings are read from `.env` through `GEMINI_MODEL` and `GEMINI_BACKUP_MODEL`.
- Evidence approach: Gemini returns segment IDs; application retrieves original quotations from source text.
- Missing information: Explicit abstention rather than guessing.

### Privacy
- Add a clear UI and README notice that documents are sent to Google's Gemini API for processing.
- Explain the application's document-retention behavior.
- Implement delete functionality.
- Never claim that documents are not stored by Google unless verified.

## 6. Environment and GitHub

<badge>VERIFIED</badge>

- Python: 3.11.9.
- Project folder: `C:\docmitra`.
- Virtual environment: `venv`, active during development.
- Installed libraries: Streamlit, google-genai, PyMuPDF, Pydantic, python-dotenv.
- Import test passed.
- `requirements.txt` contains pinned versions.
- `.env` exists locally and must never be committed.
- `.gitignore` excludes `.env`, `venv/`, `__pycache__/`, `*.pyc`, and Streamlit secrets.

### GitHub

Repository: https://github.com/KeerthanaPriyankaDurga/DOC-MITRA

- Public repository created.
- Branch: `master`.
- Remote: `origin`.
- Local branch tracks `origin/master`.
- Initial commit: `a7282f1`.
- Latest confirmed push: `228c997`.
- Push from `a7282f1` to `228c997` succeeded.
- Files confirmed in the latest push output include:
  - `test_gemini.py`
  - `test_generate.py`
  - `tests/test_evidence.py`

Git status was checked afterward. At that point, `core/llm.py` was reported as untracked. Recheck Git status before the next commit.

## 7. File Status

| File | Status |
|---|---|
| `.gitignore` | VERIFIED, committed |
| `PROJECT_MASTER.md` | VERIFIED, committed; this update is pending |
| `requirements.txt` | VERIFIED, committed |
| `test_gemini.py` | VERIFIED, committed |
| `test_generate.py` | VERIFIED, committed |
| `core/__init__.py` | VERIFIED exists |
| `core/config.py` | VERIFIED indirectly through successful Gemini test |
| `core/evidence.py` | IMPLEMENTED; unit tests passed |
| `tests/__init__.py` | CREATED |
| `tests/test_evidence.py` | VERIFIED; tests passed |
| `core/llm.py` | IMPLEMENTED locally; execution not yet verified |
| `test_llm.py` | CREATED; test code added; not yet run |
| `app.py` | NOT STARTED |
| Sample documents | NOT STARTED |
| README | NOT STARTED |
| `api.py` | NOT STARTED; only if endpoint is confirmed mandatory |
| `.env` | Exists locally; must remain uncommitted |

### Evidence Engine Test Details

Command:
`python -m tests.test_evidence`

Successful output included:
- S1: Monthly rent, page 1.
- S2: Security deposit, page 1.
- S3: Landlord entry clause, page 2.
- `ALL EVIDENCE TESTS PASSED`

An edge-case test was added:
`assert not numbers_ok("Rs. 5", ["S1"], segs)`

The original implementation failed this test as expected, revealing substring-matching behavior. The function was then changed, and the test suite passed.

**Remaining limitations:**
- Corrected `numbers_ok()` code review is pending.
- Date normalization is not implemented. Equivalent formats such as `13 December 2026` and `2026-12-13` may cause false warnings.
- Real PDF/photo testing is pending.

Status: UNIT TESTS PASSED; REAL-DOCUMENT VALIDATION PENDING.

## 8. Current Development Phases

### Phase 0: Setup and Blockers

Status: MOSTLY COMPLETE.

- [x] Python, venv, libraries.
- [x] Git and GitHub repository.
- [x] Initial GitHub push.
- [x] Gemini API key works.
- [x] Both configured Gemini models generated Telugu and English responses.
- [x] Project name confirmed as DOC MITRA.
- [ ] Confirm endpoint requirement with organizer.

### Phase 1: Sample Documents

Status: PENDING.

- [ ] Fictional Hyderabad rental agreement, approximately 3 pages.
- [ ] Include deposit forfeiture, missing refund timeline, lock-in penalty, auto-renewal, and entry without notice.
- [ ] Balanced rental agreement for false-positive testing.
- [ ] Two phone photographs of printed pages: clear and angled.

### Phase 2: Core Application

Status: IN PROGRESS.

- [x] Evidence segmentation and page tracking.
- [x] Evidence ID validation.
- [x] Original quotation retrieval.
- [x] Initial number-validation unit tests.
- [x] Edge-case test for substring bug; updated function passed tests.
- [ ] Review corrected `numbers_ok()` implementation.
- [ ] Test `core/llm.py` using `test_llm.py`.
- [ ] Fix any Gemini/Pydantic/schema errors.
- [ ] Implement `app.py`.
- [ ] Telugu and English summaries.
- [ ] Facts and deadlines validated against source.
- [ ] Tickable checklist.
- [ ] Three chat questions, including one unanswerable question.
- [ ] Evidence-grounded risk warnings.
- [ ] PDF and printed-photo processing.
- [ ] Run judge tests J1–J5 locally.

### Phase 3: Deployment

Status: PENDING.

- [ ] Commit and push working milestones regularly.
- [ ] Deploy using Streamlit Cloud.
- [ ] Configure secrets securely:
  - `GEMINI_API_KEY`
  - `GEMINI_MODEL`
  - `GEMINI_BACKUP_MODEL`
- [ ] Test J1–J5 on the live link.
- [ ] Test in a fresh browser session.

### Phase 4: Endpoint

Status: PENDING; only if organizer confirms it is mandatory.

- [ ] Implement `api.py` and `/chat/completions`.
- [ ] Match the exact required response JSON.
- [ ] Test full conversation history.
- [ ] Deploy and test with curl.
- [ ] Confirm team name, base URL, key requirement, and model name.

### Phase 5: Quality and Boosters

Status: PENDING.

- [ ] Evaluate 10 questions: 8 answerable and 2 unanswerable.
- [ ] Measure quotation verification.
- [ ] Measure false positives using balanced agreement.
- [ ] Add privacy note to UI and README.
- [ ] Implement simple mode.
- [ ] Add `.ics` calendar export if time permits.

### Phase 6: Submission

Status: PENDING.

Finish at least 3 hours before the deadline.

- [ ] README: problem, users, features, setup, libraries, APIs, AI assistants, limitations, screenshots, evaluation.
- [ ] Demo video of maximum 3 minutes.
- [ ] Show Telugu summary, extracted facts, risk warning, chat, photo processing, and deletion.
- [ ] Prepare short description.
- [ ] Submit on the hackathon page.
- [ ] Recheck all links.

## 9. Cut Order If Time Is Short

Cut in this order:

1. Hindi.
2. Calendar export.
3. Simple mode.
4. Endpoint polish, if optional.

Never cut:
- Evidence-grounded quotations.
- Abstention for missing information.
- Photo processing.
- Deployment.
- Working demo video.

## 10. Session Log

### Session 1 — 12 Dec 2026
- Project planning and hackathon requirements reviewed.
- Environment and dependencies set up.
- Gemini authentication and generation tested.
- GitHub repository created.
- Initial commit pushed: `a7282f1`.

### Session 2 — 12 Dec 2026
- Evidence engine code added to `core/evidence.py`.
- Tests folder and `test_evidence.py` created.
- `tests/__init__.py` created to support module execution.
- Evidence test suite passed.
- Substring-matching bug detected through an edge-case test.
- `numbers_ok()` changed; test suite passed again.
- Latest confirmed GitHub push: `228c997`.
- `core/llm.py` code added locally.
- `test_llm.py` created and test code added.
- Gemini AI-layer test has NOT yet been run.

## 11. Immediate Next Actions

1. Review the corrected `numbers_ok()` function.
2. Run `python test_llm.py`.
3. Share the complete output or exact error.
4. Fix any issues before proceeding to `app.py`.
5. Update this master document after each verified milestone.

**Important workflow rule:** Never mark a feature VERIFIED based only on code being pasted or created. Require actual test output. Maintain one-step-at-a-time implementation and debugging.