# PROJECT MASTER: DOC MITRA (name: DOC MITRA vs Artham, PENDING user choice)
Last updated: 12 Dec 2026
Labels: PROPOSED | PENDING | IMPLEMENTED-NOT-VERIFIED | VERIFIED

## 1. Confirmed hackathon facts (official rules page + PS-03 page)
- Solo, free. Window: Fri 11 Dec 9:00 PM IST to Sun 13 Dec 9:00 PM IST (server clock decides)
- Results: Sun 20 Dec. Winner: Rs10,000 cash + Rs15,999 scholarship; 1st/2nd runner-up: scholarship
- Submit on Hackathon page (same account): public GitHub repo + README, live link, demo video
  <= 3 min, short description (problem, user, how AI helps). Track: "AI for local communities"
- Judges view repo as at deadline; later commits ignored. Commit history must show building in window.
- README must list libraries/APIs and how AI coding assistants were used.
- Keep repo public and links working until results.
- Shortlisted entrants may get a video call to explain their code. Tie-break: higher "It works".
- Rubric: Works 30, AI 25, Engineering 20, Usefulness 15, Demo 10. AI must do real work.

## 2. PS-03 requirements (official)
Must-haves: 1 PDF/photo upload (>=2 pages) | 2 summary in >=2 languages | 3 key facts (deadlines,
amounts, obligations, consequences) | 4 tickable checklist | 5 chat only from document, each answer
quotes its line | 6 risky/unusual term warnings with reason | 7 not-advice note + when to ask a professional
Bonus (official): read-aloud, calendar button, compare two versions, simple mode
Guardrails: say "the document doesn't say"; don't save docs without consent + delete everything;
sample/made-up docs only in demo
Brief says: pick ONE document type and ONE reader, go deep.

## 3. Judge tests (official)
J1 README sample doc, summary in 2 languages | J2 deadlines/amounts match document
J3 three questions incl. one unanswerable | J4 photo of printed page works | J5 risky-term warning present

## 4. UNCONFIRMED
- Live endpoint POST /chat/completions: NOT on official rules or PS-03 page. User to check the
  organizer's endpoint guide. If mandatory, how the document reaches it is unknown (do not invent).

## 5. Decisions
- Track: PS-03 (decided). Audience: Telugu-speaking first-time tenants, Hyderabad. Hero doc: rental
  agreement. CONFIRMED to match official brief.
- Languages: Telugu + English (Hindi only if time)
- Stack: Streamlit + Gemini, no database, session-only
- Models (VERIFIED): primary gemini-3.5-flash, backup gemini-3.5-flash-lite (via env GEMINI_MODEL,
  GEMINI_BACKUP_MODEL). Newer 3.6/3.7/3.8-flash exist but untested.
- Evidence: model returns segment IDs; code copies quotes; hard-coded "The document doesn't say."
- Bonus: simple mode (planned), .ics (Phase 5 if time); read-aloud and compare CUT
- Endpoint (only if confirmed mandatory): small FastAPI api.py reusing core/
- Privacy TODO: UI + README note that the document is sent to Google's Gemini API, not stored by app

## 6. Environment and repo (VERIFIED, user output seen)
- Python 3.11.9; project folder C:\docmitra (moved out of OneDrive); venv active
- Installed: streamlit, google-genai, pymupdf, pydantic, python-dotenv (import test ALL OK)
- requirements.txt saved with exact versions
- GitHub (public): https://github.com/KeerthanaPriyankaDurga/DOC-MITRA
- origin configured; branch master tracks origin/master
- Initial commit a7282f1 pushed, contains ONLY: .gitignore, PROJECT_MASTER.md, requirements.txt
- .env and venv/ excluded via .gitignore
- Gemini API: auth OK; gemini-3.5-flash and gemini-3.5-flash-lite generate; Telugu + English output seen

## 7. Files
| File | Status |
|---|---|
| .gitignore, PROJECT_MASTER.md, requirements.txt | VERIFIED, committed + pushed (a7282f1) |
| test_gemini.py, test_generate.py | VERIFIED (ran), NOT yet committed |
| core/__init__.py | VERIFIED exists, NOT yet committed |
| core/config.py | VERIFIED indirectly (test_generate.py imports it and ran OK), NOT yet committed |
| core/evidence.py | CREATED, tests PENDING (IMPLEMENTED-NOT-VERIFIED) |
| tests/test_evidence.py | PENDING creation or run |
| core/llm.py, app.py | NOT CREATED yet (drafted in chat, never run) |
| sample documents, README, api.py | NOT STARTED |
| .env | exists locally (never committed) |

## 8. PHASES
### Phase 0: Blockers  [IN PROGRESS]
- [x] Python, venv, libraries, git, GitHub repo + first push
- [x] Gemini key works, both models generate (Telugu + English seen)
- [ ] Confirm endpoint requirement with organizer
- [ ] Choose name
### Phase 1: Sample docs  [PENDING]
- [ ] Fictional Hyderabad rental agreement (3 pages): deposit forfeiture, no refund timeline,
      lock-in penalty, auto-renewal, entry without notice
- [ ] Balanced agreement (false-positive test)
- [ ] 2 phone photos of printed page (clear + angled)
### Phase 2: Core app  [IN PROGRESS]  Done when J1-J5 pass locally
- [ ] Step 3: run evidence tests (python -m tests.test_evidence)  <-- NEXT
- [ ] core/llm.py (transcribe, analyse, chat), app.py, run, fix bugs
- [ ] Telugu + English summary with English reference
- [ ] facts match document, checklist ticks, chat 3 questions (1 abstains), risks flagged, photo works
### Phase 3: Deploy early  [PENDING]
- [ ] Commit + push milestones regularly
- [ ] Streamlit Cloud + secrets (GEMINI_API_KEY, GEMINI_MODEL, GEMINI_BACKUP_MODEL)
- [ ] J1-J5 on live link, 3 times, fresh browser; open app before judging to warm it
### Phase 4: Endpoint  [PENDING, only if confirmed mandatory]
- [ ] api.py /chat/completions, full history, exact response JSON, curl test, deploy
- [ ] 4 values: team name, base URL, key or none, model name
### Phase 5: Boosters  [PENDING]
- [ ] Eval table: 10 questions (8 answerable, 2 not), quote-verified %, false positives on balanced doc
- [ ] privacy note in UI + README, simple mode check, .ics (optional)
### Phase 6: Submission  [PENDING] finish 3 hrs before deadline
- [ ] README: what, run steps, AI use, libraries, AI assistants used, limits, screenshots, eval
- [ ] Demo video <= 3 min (problem, Telugu summary, facts + risk, 3 questions, photo, delete + eval)
- [ ] Description text; submit on Hackathon page; re-check links

## 9. Cut order if short on time
Hindi > .ics > simple mode > endpoint polish. NEVER cut: verified quotes, abstention, photo path,
deploy, video.

## 10. Session log
Session 1 (12 Dec): planning; official pages and rules read; env set up; Gemini verified; GitHub
repo created, first push a7282f1.
Next exact action: create tests\test_evidence.py, run python -m tests.test_evidence, share output.