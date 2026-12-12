# PROJECT MASTER: DOC MITRA / Artham (name TBD)
Last updated: 12 Dec 2026. Status labels: PROPOSED | PENDING | IMPLEMENTED-NOT-VERIFIED | VERIFIED

## 1. Confirmed hackathon facts (source: official rules + PS-03 pages)
- Solo, free. Build window: Fri 11 Dec 9:00 PM IST to Sun 13 Dec 9:00 PM IST (server clock decides)
- Results: Sun 20 Dec. Winner: Rs10,000 cash + Rs15,999 scholarship; runner-ups: scholarship
- Submit on Hackathon page (same account): public GitHub repo + README, live link, demo video <=3 min,
  short description (problem, user, how AI helps). Track: "AI for local communities"
- Judges view repo as at deadline. Commit history must show building during window.
- README must list libraries/APIs used and how AI coding assistants were used.
- Keep repo public and links working until results.
- May get a video call to explain code. Tie-break: higher "It works" score.
- Rubric: Works 30, AI 25, Engineering 20, Usefulness 15, Demo 10
- AI must do real work in the product.

## 2. PS-03 must-haves (official)
1 Upload PDF/photo (>=2 pages)  2 Summary in >=2 languages  3 Key facts (deadlines, amounts,
obligations, consequences)  4 Tickable checklist  5 Chat only from document, quoting source line
6 Risky/unusual term warnings with reason  7 Not-advice note
Guardrails: say "the document doesn't say"; don't save docs without consent; delete option; fictional docs only.

## 3. Judge tests (official)
J1 sample doc from README, summary in 2 languages
J2 deadlines/amounts match the document
J3 three questions incl. one the document doesn't answer
J4 photo of a printed page works
J5 risky-terms warning on the sample document

## 4. UNCONFIRMED
- Live endpoint POST /chat/completions: NOT on official rules/PS-03 page. Check organizer guide/email.
  If mandatory, document context method is unknown (do not invent).

## 5. Decisions
- Track PS-03 (decided). Audience: Telugu-speaking tenants, Hyderabad; hero doc: rental agreement.
- Languages: Telugu + English (Hindi only if time)
- Stack: Streamlit + Gemini (model via GEMINI_MODEL), no database, session only
- Evidence: model returns segment IDs; code copies quotes; hard-coded "The document doesn't say."
- Endpoint (if needed): small FastAPI api.py reusing core/
- Name: Doc Mitra vs Artham: PENDING user choice

## 6. Files
core/__init__.py (VERIFIED exists) | core/config.py, core/evidence.py, core/llm.py, app.py
(IMPLEMENTED-NOT-VERIFIED) | requirements.txt (needs update) | tests/ | sample_docs/ (PENDING)
Env: Python 3.11.9, venv (VERIFIED). Secrets: .env (never commit), Streamlit Cloud secrets.

## 7. PHASES
### Phase 0: Blockers  [PENDING]
- [ ] Run: streamlit run app.py; share screenshot/error
- [ ] Gemini key + GEMINI_MODEL works
- [ ] Confirm endpoint requirement with organizer
- [ ] Decide name
### Phase 1: Sample docs  [PENDING]
- [ ] Fictional rental agreement (3 pages) with: deposit forfeiture, no refund timeline, lock-in penalty,
      auto-renewal, entry without notice
- [ ] Balanced agreement (false-positive test)
- [ ] 2 phone photos of printed page (clear + angled)
### Phase 2: Core working  [PENDING]
Done when: J1 to J5 pass locally
- [ ] Summary Telugu + English reference  - [ ] facts match doc  - [ ] checklist ticks
- [ ] chat 3 questions, 1 abstains  - [ ] risks flagged  - [ ] photo works
### Phase 3: Deploy early  [PENDING]
- [ ] Public GitHub (commits during window)  - [ ] Streamlit Cloud + secrets
- [ ] J1-J5 on live link, 3 times in fresh browser  - [ ] warm-up before judging
### Phase 4: Endpoint (only if confirmed mandatory)  [PENDING]
- [ ] api.py /chat/completions  - [ ] full history handled  - [ ] exact response JSON
- [ ] curl test  - [ ] deploy  - [ ] 4 values: team name, base URL, key/none, model
### Phase 5: Boosters  [PENDING]
- [ ] Eval table: 10 questions (8 answerable, 2 not), quote-verified %, false positives on balanced doc
- [ ] Simple mode check  - [ ] .ics export (optional)
### Phase 6: Submission  [PENDING]  (finish 3 hrs before deadline)
- [ ] README: what, run steps, AI use, libraries, AI assistants used, limits, screenshots, eval
- [ ] Demo video <=3 min  - [ ] Description text  - [ ] Submit on Hackathon page, re-check links

## 8. Cut order if short on time
Hindi > .ics > simple mode > endpoint polish. NEVER cut: verified quotes, abstention, photo path, deploy, video.

## 9. Session log
Session 1: planning, code written (not run). Next exact action: Phase 0, run app, share output.