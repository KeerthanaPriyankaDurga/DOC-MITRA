# DOC MITRA

### Your Documents. Your Language. Your Understanding.

**An AI-powered multilingual document understanding platform that makes complex official documents easier to understand.**

DOC MITRA helps people understand important documents by converting complicated information into simple, structured explanations in their preferred language.

Upload a document, choose a language, and discover what matters — important dates, financial amounts, responsibilities, consequences, potential risks, and actionable next steps.

---

## 1. The Problem

Important information is often hidden inside lengthy and complicated documents.

Rental agreements, government notices, college circulars, insurance policies, employment offers, invoices, and financial documents can be difficult for ordinary readers to understand.

Language barriers make this even harder.

People may:
- Miss important deadlines.
- Misunderstand financial obligations.
- Overlook important conditions.
- Fail to complete required actions.
- Struggle with complicated terminology.
- Make decisions without fully understanding the document.

## 2. Our Solution

DOC MITRA transforms complex official documents into simple, accessible, and actionable information.

Instead of providing only a basic summary, DOC MITRA helps users understand:

- What the document is about.
- What information matters most.
- Which dates and deadlines are important.
- What monetary amounts are mentioned.
- What actions the reader must take.
- What consequences are explicitly stated.
- Which clauses may deserve closer attention.
- What questions can be answered using the original document.

Our goal is to make document understanding accessible regardless of language or technical background.

---

## 3. Key Features

### Multilingual Document Understanding
Generate document explanations in five supported languages:

- English
- Telugu
- Hindi
- Tamil
- Kannada

### AI-Powered Document Reading
Upload supported PDF documents and images for document processing and analysis.

### Simple-Language Summaries
Understand complicated official language through clear, easy-to-read explanations.

### Important Information Extraction
Identify and organize:
- Dates and deadlines.
- Monetary amounts.
- Obligations and required actions.
- Consequences and penalties.

### Actionable Checklist
Convert document requirements into a practical checklist to help users keep track of important tasks.

### Risk and Attention Warnings
Highlight potentially important or unusual clauses that may deserve closer review, with supporting document references.

### Evidence-Based Document Chat
Ask questions about the uploaded document and receive answers supported by relevant document references.

### Context-Aware Follow-up Questions
Continue asking questions without repeatedly explaining the entire context.

### Document Comparison
Compare two document versions and identify important additions, removals, and modifications.

### Calendar Export
Export supported deadlines into a calendar-compatible `.ics` file.

### Text-to-Speech
Listen to supported explanations using speech functionality.

### Session Management
Manage document sessions and access the available deletion controls.

---

## 4. How DOC MITRA Works

1. **Upload:** The user uploads a supported PDF or document image.
2. **Read:** The application extracts the document content.
3. **Understand:** Google Gemini analyzes the extracted information.
4. **Explain:** The system generates a structured explanation in the selected language.
5. **Verify:** Extracted information is checked against document evidence.
6. **Review:** The user explores summaries, facts, deadlines, amounts, risks, and checklist items.
7. **Ask:** The user interacts with the document through contextual AI chat.
8. **Act:** The user reviews next steps and exports supported deadlines.

---

## 5. Sample Documents for Evaluation

The repository includes sample documents to help judges and developers evaluate DOC MITRA.

| Sample Document | Repository Path | Recommended Evaluation |
|---|---|---|
| Rental Agreement | `sample_docs/sample_rental_agreement.pdf` | Summary, deadlines, amounts, risky terms |
| Printed Document Photo | `sample_docs/tets_photo.png` | Image-based document reading |
| Bank Statement | `test_docs/bank_statement.pdf` | Financial information extraction |
| College Notice | `test_docs/college_notice.pdf` | Deadlines and required actions |
| Job Offer | `test_docs/job_offer.pdf` | Employment terms and obligations |

### Download Individual Samples

- [Rental Agreement PDF](sample_docs/sample_rental_agreement.pdf)
- [Printed Document Image](sample_docs/tets_photo.png)
- [Bank Statement PDF](test_docs/bank_statement.pdf)
- [College Notice PDF](test_docs/college_notice.pdf)
- [Job Offer PDF](test_docs/job_offer.pdf)

**Recommended starting point:** Use the rental agreement for the primary demonstration.

---

## 6. How Judges Can Evaluate DOC MITRA

The following workflow demonstrates the application's key capabilities.

### Test 1 — Multilingual Document Understanding

1. Upload `sample_docs/sample_rental_agreement.pdf`.
2. Generate the explanation in English.
3. Switch to Telugu.
4. Generate the explanation again.
5. Compare both summaries with the original document.

**Expected result:** Both explanations should preserve the original document's meaning while using the selected language.

### Test 2 — Factual Accuracy

Cross-check the extracted information against the original document:

- Important dates and deadlines.
- Monetary amounts and fees.
- Required actions and obligations.
- Consequences and penalties.

**Expected result:** Important findings should be supported by the original document, without invented facts.

### Test 3 — Context-Aware Document Chat

Ask three questions:

1. A direct question about information explicitly mentioned in the document.
2. A follow-up question that depends on the previous conversation.
3. A question about information that the document does not contain.

**Expected result:**

- Supported questions receive relevant answers.
- Follow-up questions use conversation context.
- Unsupported questions receive a clear response indicating that the information cannot be found in the document.

### Test 4 — Image-Based Document Processing

1. Upload `sample_docs/tets_photo.png`.
2. Allow the application to process the image.
3. Review the extracted information and explanation.

**Expected result:** DOC MITRA should process the supported image input without requiring the user to convert it into a PDF.

### Test 5 — Risky-Term Identification

1. Upload the sample rental agreement.
2. Open the risk and attention section.
3. Review the identified clauses.
4. Compare each finding with its supporting document content.

**Expected result:** Potential risks should be supported by actual document content. The application should avoid inventing risks when evidence is absent.

---

## 7. Technology Stack

| Layer | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | HTML5, CSS3, JavaScript |
| AI Integration | Google Gemini API |
| Document Processing | PyMuPDF |
| Image Understanding | Gemini Vision capabilities |
| Data Validation | Pydantic |
| Configuration | Python dotenv |
| Text-to-Speech | gTTS |

---

## 8. System Architecture

```mermaid
flowchart TD
    A[User] --> B[DOC MITRA Web Interface]
    B --> C[FastAPI Backend]
    C --> D[Document Input]
    D --> E[Document Processing]
    E --> F[Text Extraction and Segmentation]
    F --> G[Gemini AI Analysis]
    G --> H[Structured Output Validation]
    H --> I[Evidence Verification]
    I --> J[Document Explanation]
    J --> K[Summary and Important Facts]
    J --> L[Checklist and Risk Findings]
    J --> M[Multilingual Results]
    C --> N[Document Chat]
    N --> G
    K --> B
    L --> B
    M --> B
    N --> B
```

### AI Processing Pipeline

DOC MITRA follows a structured processing workflow:

1. Document input and validation.
2. Text extraction or image-based reading.
3. Text segmentation and identification.
4. AI-powered document analysis.
5. Structured response generation.
6. Evidence reference verification.
7. Presentation through the web interface.

---

## 9. Project Structure

```text
DOC-MITRA/
│
├── api.py
├── app.py
│
├── core/
│   ├── config.py
│   ├── llm.py
│   └── evidence.py
│
├── web/
│   ├── index.html
│   ├── app.css
│   ├── app.js
│   └── chat.js
│
├── sample_docs/
│   ├── sample_rental_agreement.pdf
│   └── tets_photo.png
│
├── test_docs/
│   ├── bank_statement.pdf
│   ├── college_notice.pdf
│   └── job_offer.pdf
│
├── tests/
│
├── requirements.txt
├── .gitignore
└── README.md
```

---

## 10. Getting Started

### Prerequisites

- Python 3.11 or compatible version.
- Google Gemini API key.
- Git.
- Internet connectivity for Gemini API requests.

### Step 1 — Clone the Repository

```bash
git clone https://github.com/KeerthanaPriyankaDurga/DOC-MITRA.git

cd DOC-MITRA
```

### Step 2 — Create a Virtual Environment

```bash
python -m venv venv
```

Activate on Windows:

```powershell
venv\Scripts\Activate.ps1
```

### Step 3 — Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4 — Configure Environment Variables

Create a `.env` file in the project root.

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash
GEMINI_BACKUP_MODEL=gemini-3.5-flash-lite
```

Use model identifiers available to your Gemini API account.

**Security:** Never commit your `.env` file or expose your API key publicly.

### Step 5 — Start the Application

```bash
uvicorn api:app --host 0.0.0.0 --port 8080
```

Open the application:

http://localhost:8080

---

## 11. API Overview

The backend provides document-related API operations.

| Endpoint | Method | Purpose |
|---|---|---|
| `/` | GET | Serve the web application |
| `/api/documents/{doc_id}/explain` | POST | Generate document explanations |
| `/api/documents/{doc_id}/ask` | POST | Ask questions about a document |
| `/api/compare` | POST | Compare document versions |
| `/api/session` | DELETE | Delete the current session |

Additional endpoints support document upload, processing, and retrieval.

---

## 12. Responsible AI

DOC MITRA is designed to improve document accessibility and understanding.

Important principles:

- Use the uploaded document as the primary source of information.
- Support important findings with document evidence.
- Avoid inventing dates, amounts, obligations, and penalties.
- Acknowledge when requested information is unavailable.
- Distinguish document-stated requirements from suggested actions.
- Highlight potentially important clauses cautiously.

### Disclaimer

DOC MITRA provides AI-generated explanations for informational and educational purposes only.

It does not provide legal, financial, medical, or professional advice.

AI-generated explanations may contain inaccuracies or omissions. Always verify important information against the original document and consult a qualified professional before making significant decisions.

---

## 13. Privacy and Security

Document privacy is an important consideration.

DOC MITRA provides user-facing consent and session-management controls.

Users should:

- Upload only documents they are authorized to share.
- Avoid uploading sensitive documents to untrusted deployments.
- Never share API keys or credentials.
- Review the privacy and data-retention policies of the deployment they use.

---

## 14. Limitations

- AI-generated content may contain errors or omissions.
- Poor-quality photographs and scanned pages may reduce extraction accuracy.
- Handwriting, complex tables, and unusual document layouts may be difficult to interpret.
- Translation quality may vary depending on the document and language.
- Evidence references help trace findings but do not guarantee that every interpretation is correct.
- Performance and availability depend on the configured Gemini API models and service limits.

---

## 15. Future Scope

Potential improvements include:

- Additional Indian and international languages.
- Improved OCR for low-quality scans and handwritten documents.
- Advanced document organization and search.
- More comprehensive document comparison.
- Stronger privacy and secure document storage.
- Improved accessibility and voice interaction.
- Advanced document-specific validation.

---

## 16. Project Information

| Field | Details |
|---|---|
| Project Name | DOC MITRA |
| Hackathon | Edvinci Hackathon |
| Problem Statement | PS-03 — Official Document Understanding |
| Repository | [DOC MITRA GitHub](https://github.com/KeerthanaPriyankaDurga/DOC-MITRA) |

---

## Our Vision

We believe that understanding an important document should not depend on a person's language, technical knowledge, or familiarity with complicated terminology.

DOC MITRA aims to make essential information easier to understand, easier to access, and easier to act upon.

### DOC MITRA

**Your Documents. Your Language. Your Understanding.**