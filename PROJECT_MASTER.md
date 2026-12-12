# DOC MITRA — PROJECT UPDATE

**Last Updated:** 12 December 2026  
**Project:** DOC MITRA  
**Hackathon:** Edvinci — MASQUERADE '26  
**Problem Statement:** PS-03 — Official Document Intelligence  
**Development Mode:** Solo  
**Status:** Backend tested; UI redesign in progress; deployment pending.

---

## 1. Project Vision

DOC MITRA is an AI-powered document intelligence assistant that helps ordinary people understand complicated official documents in their preferred language.

**Tagline:** Every Document. Clearly Understood.

The goal is not simply to extract text from documents. The system should explain what a document means, identify important obligations and risks, highlight missing information, and answer questions with evidence from the original document.

### Target Users

- People who struggle to understand legal or official documents.
- Telugu-speaking tenants and first-time renters.
- People who need simple explanations of complicated documents.

### Primary Demo Scenario

A Telugu-speaking person uploads a fictional rental agreement and receives a clear explanation of rent, deposit, deadlines, responsibilities, penalties, risks and missing information.

---

## 2. Expected Final Product

The final product should include:

1. Premium landing page and professional branding.
2. PDF and image upload.
3. Camera-based document capture.
4. Telugu and English language selection.
5. Simple mode with shorter sentences.
6. AI-powered document understanding.
7. Plain-language summary.
8. Key facts with source evidence.
9. Dates, amounts, deadlines and obligations.
10. Risk and unusual clause detection.
11. Action checklist.
12. Missing information detection.
13. Evidence-backed document chat.
14. Source quotations and page references.
15. Privacy information and Delete Everything functionality.
16. Responsive and polished interface.

The final experience must feel like a complete AI product, not merely a basic file-upload application.

---

## 3. Technology Stack

| Component | Technology |
|---|---|
| Programming language | Python 3.11.9 |
| Frontend | Streamlit |
| AI model | Google Gemini |
| AI SDK | google-genai |
| Document processing | Existing transcription pipeline |
| Evidence validation | Custom Python logic |
| Styling | Custom CSS |
| Version control | Git and GitHub |
| Development environment | VS Code |
| Environment variables | python-dotenv |

---

## 4. Implemented Backend

### 4.1 Gemini Integration

- Gemini API connectivity established.
- Document transcription function implemented.
- Document analysis function implemented.
- Question-answering function implemented.
- Telugu and English output supported.

### 4.2 Evidence Verification

The project includes an evidence-first approach.

- Document text is segmented into source sections.
- Source sections receive identifiers.
- AI-generated evidence identifiers are validated.
- Numeric claims are checked against source text.
- Exact source quotations are retrieved by the application.
- Unsupported questions can be rejected.

### 4.3 Document Analysis

The existing backend supports:

- Document type identification.
- Plain-language summary.
- Key facts.
- Important dates and amounts.
- Responsibilities and obligations.
- Risk identification.
- Missing information.
- Suggested questions.
- Document-grounded question answering.

### 4.4 Abstention

When the document does not contain sufficient evidence, the application can respond:

"The document doesn't say."

This is an important trust and reliability feature.

---

## 5. Previous Testing Results

The following tests were previously completed successfully.

| Test | Result |
|---|---|
| Gemini connectivity | Passed |
| Gemini generation | Passed |
| Accuracy tests | Passed |
| Evidence tests | Passed |
| English analysis | Passed |
| Telugu analysis | Passed |
| Numeric fact checks | Passed |
| Evidence quotation retrieval | Passed |
| Answerable question | Passed |
| Unanswerable question abstention | Passed |
| Sample rental agreement analysis | Previously tested successfully |

### Previously Identified Issues

- Risk severity inconsistency for certain clauses.
- Some clauses may be incorrectly classified as risks.
- Suggested question fallback may be in English when Telugu is selected.
- Numeric verification does not guarantee complete semantic accuracy.
- Full multi-page and corrupted-file testing remains pending.

These issues must be reviewed before final submission.

---

## 6. Current Project Structure

```text
DOC-MITRA/
│
├── app.py
├── requirements.txt
├── PROJECT_MASTER.md
├── PROJECT_UPDATE.md
├── .gitignore
│
├── core/
│   ├── __init__.py
│   ├── llm.py
│   └── evidence.py
│
├── ui/
│   ├── __init__.py
│   └── styles.py
│
├── tests/
│   └── test_accuracy.py
│
├── sample_docs/
│   └── sample_rental_agreement.pdf
│
├── test_llm.py
│
├── .streamlit/
│   └── config.toml
│
└── venv/
```

Note: This is the intended/current working structure based on the files confirmed during development. Verify the final directory before submission.

---

## 7. Current UI Development Status

The UI redesign was divided into six units.

### U1 — Landing Page and Input Experience

**Implemented, syntax checked; visual acceptance pending.**

Current work includes:

- DOC MITRA branding.
- Landing page heading and description.
- Three-step introduction.
- Upload and camera selection.
- Telugu and English selection.
- Simple mode.
- Fictional sample document button.
- Privacy information.
- Disclaimer.
- Document processing status.
- Session cache keyed by document hash, language and simple mode.
- Delete Everything functionality.

CSS is defined in `ui/styles.py` and imported into `app.py`.

The CSS rendering approach was corrected to inject styles through a `<style>` block.

Latest checks:

- `python -m py_compile app.py ui\styles.py` — no output; syntax check passed.
- Streamlit application launched.
- Raw CSS text is no longer visible in the browser after the correction.
- User did not approve the visual design.

**Important:** U1 must not be considered visually complete. The current interface does not yet meet the intended hackathon-winning product standard.

### U2 — Dashboard Shell and Overview

Status: Pending.

Expected:
- Professional application workspace.
- Document overview.
- Clear navigation.
- Consistent visual hierarchy.

### U3 — Key Facts and Risks

Status: Pending.

Expected:
- Fact cards.
- Amounts and deadlines.
- Evidence references.
- Risk severity.
- Consistent severity classification.

### U4 — Checklist and Missing Information

Status: Pending.

Expected:
- Actionable checklist.
- Document-derived versus suggested actions.
- Missing information panel.

### U5 — AI Chat

Status: Pending as a separate UI milestone.

Expected:
- Professional chat interface.
- Source-backed answers.
- Clear abstention behaviour.

### U6 — Privacy, Polish and Responsive Design

Status: Pending.

Expected:
- Delete Everything verification.
- Session handling.
- Responsive mobile layout.
- Error states.
- Final visual consistency.

---

## 8. Design Direction — Important Decision

The current landing page is not the final approved design.

The user expects a polished, premium AI product experience.

The redesign must prioritize:

- Strong product identity.
- Professional typography.
- Consistent spacing.
- Intentional colour palette.
- Modern dashboard layout.
- Clear document-analysis hierarchy.
- High-quality information cards.
- Trustworthy evidence presentation.
- Mobile responsiveness.

Avoid spending development time on isolated CSS changes without a complete design direction.

The entire user journey should be designed as one coherent product.

---

## 9. Repository and Git Status

- Git initialized.
- Remote GitHub repository configured.
- Branch: `master`.
- Previously confirmed pushed commit: `a457d53`.
- Commit message: `Add document analysis app and accuracy safeguards`.
- Previous push succeeded.
- Latest U1 changes are local changes and should not be assumed committed or pushed.
- A local backup named `app_u1_backup.py` was created.
- Do not overwrite or delete the backup without checking.

GitHub repository:

https://github.com/KeerthanaPriyankaDurga/DOC-MITRA

---

## 10. Hackathon Submission Requirements

The final submission must be checked for:

- Working application.
- Public GitHub repository.
- Complete README.
- Live deployment link.
- Demo video or screen recording.
- Short project description.
- AI/API and library disclosures.
- Explanation of AI coding assistants used.
- Working links through the required judging period.
- Ability to explain the implementation during evaluation.

### Evaluation Priorities

| Criterion | Weight |
|---|---:|
| Working solution | 30% |
| AI usage | 25% |
| Engineering | 20% |
| Usefulness | 15% |
| Demo | 10% |

The product must demonstrate both useful AI capabilities and reliable engineering.

---

## 11. Remaining Work

### Immediate Priority

1. Reassess the complete product design.
2. Establish a premium landing page and dashboard direction.
3. Finish U1 with visual approval.
4. Implement and verify U2.
5. Implement and verify U3.
6. Implement and verify U4.
7. Implement and verify U5.
8. Implement and verify U6.

### Testing

- Upload PDF.
- Upload JPG/PNG.
- Camera capture.
- Telugu explanation.
- English explanation.
- Simple mode.
- Cache reuse.
- New document replacement.
- Delete Everything.
- Evidence validation.
- Unanswerable questions.
- Large files.
- Invalid/corrupted files.
- Mobile responsiveness.

### Final Delivery

- Full regression testing.
- Git commit and push.
- README preparation.
- Deployment.
- Live app testing.
- Demo recording.
- Submission verification.

Deployment should happen only after the UI milestones and essential tests are complete.

---

## 12. Collaboration and Development Rules

1. Work one step at a time.
2. Review Claude-generated code before applying it.
3. Preserve previously working backend functionality.
4. Do not change `core/` without explaining the reason.
5. Do not claim tests passed without actual output.
6. Distinguish implemented, tested and verified features.
7. Update this project record after meaningful milestones.
8. Never claim a local file has been updated unless the user confirms it.
9. Avoid unnecessary rewrites and repeated CSS patches.
10. Prioritize the final product experience over simply finishing code quickly.

---

## 13. Overall Project Status

**Backend:** Previously tested successfully.

**AI capabilities:** Implemented and previously tested.

**Evidence validation:** Implemented and previously tested.

**New UI:** In progress; syntax checked, visual design not approved.

**U1–U6:** Not yet completed.

**Deployment:** Pending.

**Final submission:** Pending.

**Winning-level product experience:** Not yet achieved.

---

## 14. Immediate Next Objective

Stop treating the current landing page as the finished design.

First establish the complete visual direction for DOC MITRA, including its landing page, document workspace, analysis dashboard and chat experience.

Then implement the redesign incrementally while preserving the working AI backend.

**The objective is to deliver a reliable, polished and genuinely useful AI document intelligence product — not just a Streamlit application that runs.**




---

## MILESTONE: API Layer v1 — 2026-12-12

### ✅ Implemented (awaiting test confirmation)
- `api.py` — FastAPI wrapper over `core/*` with no changes to `core/`, `app.py`, or `ui/`
- Endpoints: `GET /api/health`, `POST /api/documents`, `GET /api/documents/{id}`,
  `POST /api/documents/{id}/explain`, `POST /api/documents/{id}/ask`,
  `DELETE /api/session`
- Session model: HttpOnly cookie `docmitra_sid`, 4h TTL, in-memory store, background sweeper
- **Condition 3** — strict session ownership on every doc-scoped endpoint (foreign doc → 404)
- **Condition 4** — background pipeline catches all exceptions, sets `stage="error"`,
  returns safe plain-text messages (no stack trace / API key / document text)
- Real pipeline stages: `queued / transcribing / segmenting / analysing / validating / ready / error`
- **Condition 1** — checklist document-origin items are `verified` only when their
  evidence IDs pass `ids_valid`; AI suggestions are `verified=false` with empty evidence
- **Condition 2** — invalid `due` dates are passed through `clean_due` and become `null`;
  the underlying task is preserved
- Evidence integrity: per-item `verified` flag mirrors `app.py::verify` exactly
  (`ids_valid` + `numbers_ok` for facts and risks; `ids_valid` for document checklist items)
- Abstention: server-injected `"The document doesn't say."` when `found=False`,
  `ids_valid` fails, or `answer` is empty
- Upload validation: magic-byte MIME detection, 8 MB size limit, 20-page PDF limit
- CORS pinned to `localhost:8000` / `127.0.0.1:8000` (dev only)

### 🧪 To be tested (blocking — do NOT start frontend until green)
- [ ] T1 `GET /api/health` → 200
- [ ] T2 `POST /api/documents` sample PDF → `doc_id` returned
- [ ] T3 `GET /api/documents/{id}` reaches `status=ready`
- [ ] T4 `/ask` answerable → `found=true`, evidence present
- [ ] T5 `/ask` unanswerable → `answer == "The document doesn't say."`
- [ ] T6 `/explain` to Telugu → `language=Telugu`, Telugu script in summary
- [ ] T7 cross-session `GET` → 404
- [ ] T8 `DELETE /api/session` → 200, subsequent `GET` → 404
- [ ] T9 unsupported file → 415
- [ ] T10 JPEG photo upload end-to-end

### ⏸ Pending (next milestones)
- `web/index.html`, `web/app.css`, `web/app.js` (5-screen custom frontend)
- `StaticFiles` mount of `web/` at `/` inside `api.py`
- Public deployment (single uvicorn worker)
- README, fictional sample document, 3-minute demo video

### ⚠️ Known limitations (documented, not fixed)
- In-memory session store — single-worker only; server restart loses sessions
- Page numbers come from Gemini's `PAGE n` markers in the transcript; UI will label
  them "Page as read by AI" — not independently verified against the original PDF
- `suggestion_ok()` is defined in `core/evidence.py` but not called anywhere; risk/missing
  `suggested_question` values are prompt-constrained but not number-checked by code
- `numbers_ok()` is not applied to chat `answer` text (quotes are copied verbatim by
  `cited()`, so quoted content is safe; the free-text answer is prompt-constrained only)
- File bytes are held in the background task's argument tuple until pipeline completes,
  then GC'd. Never written to disk. Only `{hash, name, raw, segs, num, cache}` is kept
- No authentication — sessions are per-browser-cookie only