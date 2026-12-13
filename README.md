<img width="1972" height="2346" alt="image" src="https://github.com/user-attachments/assets/bc57572a-0fe7-451b-9e98-fb23c6ec0f7d" /><img width="1972" height="2346" alt="image" src="https://github.com/user-attachments/assets/c045b3dc-110e-4bb6-b1c1-4b7a57bc291d" /># DOC MITRA

### Your Documents. Your Language. Your Understanding.

**DOC MITRA** is an AI-powered multilingual document understanding application that transforms complicated official documents into simple, understandable explanations. It helps people identify important information, understand their responsibilities, and take practical next steps.

**Live Application:** https://doc-mitra-1.onrender.com

**Demo Video:** https://youtu.be/pGh3go9dMxs

**GitHub Repository:** https://github.com/KeerthanaPriyankaDurga/DOC-MITRA

---

## 1. Hackathon Overview

| Detail | Information |
|---|---|
| Hackathon | Edvinci Hackathon |
| Track | AI for Local Communities |
| Problem Statement | PS-03 |
| Challenge | Explain any official document in plain words, in the reader's own language |
| Project | DOC MITRA |

## 2. The Problem

Official documents often contain complicated terminology, lengthy paragraphs, legal conditions, and unfamiliar language.

For many people, understanding these documents can be difficult. Important information such as deadlines, payment amounts, responsibilities, and consequences may be overlooked.

Language barriers make this challenge even harder, especially for people who are more comfortable communicating in their regional language.

People need more than a basic summary. They need to understand what a document actually means, what responsibilities it contains, and what actions they may need to take.

## 3. Our Solution

DOC MITRA makes official documents easier to understand through AI-powered document analysis and multilingual explanations.

Users can upload a supported PDF or image, select their preferred language, and receive a simplified explanation of the document.

The application helps users identify important facts, understand responsibilities, review deadlines, and ask questions about the uploaded document.

**Our goal is simple: Make important information understandable to everyone.**

## 4. Key Features

### 4.1 Document Upload
- Upload supported PDF and image documents.
- Validate files before processing.
- Process document content for AI-powered understanding.

### 4.2 AI-Powered Explanations
- Convert complicated information into plain language.
- Explain important document sections.
- Make unfamiliar terminology easier to understand.

### 4.3 Important Information Extraction

Identify relevant information, including:
- Important dates and deadlines.
- Financial amounts.
- Responsibilities and obligations.
- Conditions and consequences.
- Important clauses and requirements.

### 4.4 Source-Linked Information
- Connect important extracted facts to document content.
- Provide source references for better traceability.
- Validate supporting quotations against available document evidence.

### 4.5 Actionable Checklist

Turn important document requirements into practical next steps so users can understand what needs attention.

### 4.6 Multilingual Support

Receive explanations in a selected language, including Telugu and English.

### 4.7 Document-Grounded Chat

Ask questions about an uploaded document and receive answers based on its content.

### 4.8 Read Aloud

Listen to document explanations using the application's audio functionality.

### 4.9 Calendar Support

Identify relevant dates and use the available calendar export functionality to keep track of important events.

## 5. How It Works

1. Open the DOC MITRA application.
2. Upload a supported PDF or image.
3. Select your preferred language.
4. Allow the application to process the document.
5. Review the simplified explanation and extracted information.
6. Check important facts, source references, and action items.
7. Ask follow-up questions using document-grounded chat.
8. Use the available audio and calendar features when needed.

## 6. System Architecture

The architecture diagram represents the application components and the flow of information between the user interface, backend, AI processing, and document outputs.

             USER
               |
               v
       DOC MITRA FRONTEND
               |
               v
        FASTAPI BACKEND
               |
               v
      DOCUMENT PROCESSING
               |
               v
        GOOGLE GEMINI AI
               |
               v
       AI RESPONSE GENERATION
               |
       +-------+-------+
       |       |       |
       v       v       v
    SUMMARY  KEY FACTS  CHECKLIST
               |
               v
        DOCUMENT CHAT
               |
               v
          USER OUTPUT
## 7. Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Python |
| Frontend | HTML, CSS, JavaScript |
| Backend Framework | FastAPI |
| AI Integration | Google Gemini API |
| Application Hosting | Render |
| Version Control | Git and GitHub |

## 8. AI Processing Approach

DOC MITRA uses Google's Gemini API to understand uploaded documents and generate useful explanations.

The application follows an evidence-focused document understanding approach:

1. Accept and validate the uploaded document.
2. Extract and process available document content.
3. Organize relevant content for AI analysis.
4. Generate structured explanations and important information.
5. Connect relevant answers to available document evidence.
6. Validate supporting information against the source content.
7. Present results in the selected language.
8. Allow users to ask follow-up questions about the document.

The objective is not simply to generate a short summary. It is to help users understand the meaning and practical implications of important information in their documents.

## 9. Example Use Case: Understanding a Rental Agreement

A first-time tenant receives a rental agreement containing unfamiliar legal terminology and lengthy conditions.

Using DOC MITRA, the tenant can upload the agreement and review important information such as:

- Monthly rent.
- Security deposit.
- Payment deadlines.
- Tenant responsibilities.
- Landlord responsibilities.
- Agreement duration.
- Termination conditions.
- Important clauses and consequences.

The user can also ask questions such as:

- What is the monthly rent?
- How much security deposit is mentioned?
- What are my responsibilities as a tenant?
- What happens if I leave before the agreement ends?
- Which important dates should I remember?

DOC MITRA helps users understand the contents of the agreement in simpler language and identify information that deserves attention.

## 10. Project Structure

The repository is organized into application, frontend, and testing components.

```text
DOC-MITRA/
│
├── api.py
├── requirements.txt
├── .gitignore
│
├── core/
│   └── Core application modules
│
├── web/
│   └── Frontend application files
│
├── tests/
│   └── Test files
│
├── sample_docs/
│   └── Sample documents
│
└── README.md
```

Refer to the GitHub repository for the complete source-code structure.

## 11. Installation and Local Setup

### Prerequisites

- Python 3.11 or later.
- Git.
- Google Gemini API key.

### Step 1: Clone the repository

```bash
git clone https://github.com/KeerthanaPriyankaDurga/DOC-MITRA.git
cd DOC-MITRA
```

### Step 2: Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\activate
```

### Step 3: Install dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Configure environment variables

Create a `.env` file in the project root and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Add any other environment variables required by the application configuration.

**Security:** Never upload your `.env` file, API keys, or other secrets to a public repository.

### Step 5: Start the application

```bash
uvicorn api:app --host 127.0.0.1 --port 8000
```

Open the local application using the address configured by the project.

## 12. Deployment

DOC MITRA is deployed using Render.

| Configuration | Value |
|---|---|
| Hosting Platform | Render |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn api:app --host 0.0.0.0 --port $PORT --workers 1` |
| Backend | FastAPI |
| AI Service | Google Gemini API |

The Gemini API key is configured through the deployment environment variables and is not included in the public source code.

**Live Application:** https://doc-mitra-1.onrender.com

## 13. Testing and Verification

The project has undergone backend and frontend testing during development.

Reported verification activities include:

- Backend tests covering application and API behaviour.
- Python syntax checks.
- Frontend JavaScript syntax checks.
- Frontend interaction and regression testing.
- Dependency consistency checks.
- Checks covering document processing, language handling, chat behaviour, and error handling.

Testing also included simulated AI service responses to examine application behaviour when external services fail.

These checks support development verification but do not guarantee that every document, language, or external AI service will behave identically in production.

## 14. Privacy and Responsible AI

DOC MITRA is designed to help people understand important documents. Responsible use and careful handling of document information are important.

- Uploaded documents may contain confidential personal information.
- Users should upload documents only when they are comfortable sharing their contents with the application.
- API keys and credentials must remain private.
- AI-generated explanations should be checked against the original document.
- Important facts and quotations should be reviewed before taking action.
- DOC MITRA is an informational assistant, not a replacement for legal, financial, or professional advice.

Users should consult a qualified professional before making important legal or financial decisions.

## 15. Limitations

- AI-generated explanations may occasionally be incomplete or inaccurate.
- Complex scans and low-quality images may affect document extraction.
- Document layouts and languages may influence processing quality.
- Some information may require manual verification against the original document.
- Application availability and response speed may depend on external AI services and hosting infrastructure.

## 16. Future Scope

Potential improvements include:

- Support for additional Indian regional languages.
- Improved processing of complex scanned documents.
- Advanced document comparison.
- Enhanced document history and organization.
- Improved accessibility features.
- Stronger document privacy controls.
- Support for additional official document categories.

## 17. Social Impact

DOC MITRA aims to make important information more accessible to ordinary people.

By simplifying official documents and explaining them in familiar languages, the application can help users:

- Understand their rights and responsibilities.
- Recognize important deadlines.
- Identify financial obligations.
- Avoid overlooking important conditions.
- Understand complicated information more confidently.
- Make more informed decisions.

The project focuses on reducing language and information barriers through practical AI-powered assistance.

## 18. Project Links

| Resource | Link |
|---|---|
| Live Application | https://doc-mitra-1.onrender.com |
| Demo Video | https://youtu.be/pGh3go9dMxs |
| GitHub Repository | https://github.com/KeerthanaPriyankaDurga/DOC-MITRA |

---

## DOC MITRA

**Your Documents. Your Language. Your Understanding.**

Making complicated documents easier to understand, one document at a time.

Built for the **Edvinci Hackathon — AI for Local Communities, Problem Statement PS-03**.
