"""
DOC MITRA - FastAPI wrapper around the existing core backend.
"""
from gtts import gTTS
import io
import hashlib
import os
import secrets
import threading
import time
import uuid
import json
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import (BackgroundTasks, FastAPI, File, Form, HTTPException,
                     Request, Response, UploadFile)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from core.llm import transcribe, analyse, answer, _call
from core.calendar_dates import calendar_deadline
from core.evidence import (segment, numbered, ids_valid, numbers_ok,
                           clean_due, cited)

# ---------------------------------------------------------------- config
MAX_BYTES = 8 * 1024 * 1024
MAX_PAGES = 100
SESSION_COOKIE = "docmitra_sid"
SESSION_TTL = 4 * 3600
SECURE_COOKIES = os.getenv("DOCMITRA_SECURE_COOKIES", "0") == "1"

ABSTAIN = "The document doesn't say."
WEB_DIR = Path(__file__).parent / "web"

# ---------------------------------------------------------------- state
_sessions: dict = {}
_sessions_lock = threading.Lock()

class Document:
    __slots__ = ("doc_id", "hash", "name", "raw", "segs", "num",
                 "status", "stage", "error_message", "cache",
                 "language", "simple", "created_at", "chat_history")

    def __init__(self, doc_id: str, doc_hash: str, name: str):
        self.doc_id = doc_id
        self.hash = doc_hash
        self.name = name
        self.raw = None
        self.segs = None
        self.num = None
        self.status = "processing"
        self.stage = "queued"
        self.error_message = None
        self.cache = {}
        self.language = None
        self.simple = False
        self.created_at = time.time()
        self.chat_history = []

class SessionData:
    __slots__ = ("documents", "created_at", "last_access", "lock")
    def __init__(self):
        self.documents = {}
        self.created_at = time.time()
        self.last_access = time.time()
        self.lock = threading.Lock()

# ---------------------------------------------------------------- session helpers
def _load_session(request: Request):
    sid = request.cookies.get(SESSION_COOKIE)
    if not sid:
        return None, None
    with _sessions_lock:
        session = _sessions.get(sid)
        if session is not None:
            session.last_access = time.time()
    return sid, session

def _get_or_create_session(request: Request, response: Response):
    sid, session = _load_session(request)
    if session is not None:
        return sid, session
    sid = secrets.token_urlsafe(32)
    session = SessionData()
    with _sessions_lock:
        _sessions[sid] = session
    response.set_cookie(
        key=SESSION_COOKIE, value=sid, max_age=SESSION_TTL,
        httponly=True, samesite="lax", secure=SECURE_COOKIES,
    )
    return sid, session

def _require_doc(session: SessionData, doc_id: str) -> Document:
    with session.lock:
        doc = session.documents.get(doc_id)
    if doc is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    return doc

def _set_stage(sid, doc_id, stage, status=None, error_message=None):
    with _sessions_lock:
        session = _sessions.get(sid)
    if session is None: return
    with session.lock:
        doc = session.documents.get(doc_id)
        if doc is None: return
        doc.stage = stage
        if status is not None: doc.status = status
        if error_message is not None: doc.error_message = error_message

# ---------------------------------------------------------------- safe errors
def _safe_error(e: Exception) -> str:
    name = type(e).__name__
    if "APIError" in name or "ServiceUnavailable" in name or "RateLimit" in name or (isinstance(e, RuntimeError) and str(e).startswith("Model call failed:")):
        return "The AI model is busy right now. Please try again in a moment."
    if isinstance(e, (ConnectionError, TimeoutError, OSError)):
        return "A network problem occurred while processing. Please try again."
    if isinstance(e, ValueError):
        return "The document could not be interpreted. Please try a clearer file."
    return "Something went wrong while processing this document. Please try again."

# ---------------------------------------------------------------- file validation
def _detect_mime(contents: bytes):
    if contents[:5] == b"%PDF-": return "application/pdf"
    if contents[:3] == b"\xff\xd8\xff": return "image/jpeg"
    if contents[:8] == b"\x89PNG\r\n\x1a\n": return "image/png"
    return None

def _pdf_page_count(contents: bytes):
    try:
        import fitz
        with fitz.open(stream=contents, filetype="pdf") as pdf:
            return pdf.page_count
    except Exception:
        return None

# ---------------------------------------------------------------- evidence
def _verify(a, segs) -> dict:
    facts_ok = sum(1 for f in a.facts if ids_valid(f.evidence_ids, segs) and numbers_ok(f.value, f.evidence_ids, segs))
    risks_ok = sum(1 for r in a.risks if ids_valid(r.evidence_ids, segs) and numbers_ok(r.clause_says, r.evidence_ids, segs))
    return {"facts_ok": facts_ok, "facts": len(a.facts), "risks_ok": risks_ok, "risks": len(a.risks)}

def _evidence_list(ids, segs):
    return [{"id": i, "page": p, "quote": t} for i, p, t in cited(ids, segs)]

def _serialize_analysis(a, check, segs) -> dict:
    facts = [{"kind": f.kind, "label": f.label, "value": f.value, "verified": ids_valid(f.evidence_ids, segs) and numbers_ok(f.value, f.evidence_ids, segs), "evidence": _evidence_list(f.evidence_ids, segs)} for f in a.facts]
    for fact in facts:
        if fact["verified"] and fact["kind"].lower() == "deadline":
            fact["calendar"] = calendar_deadline(fact["value"], [e["quote"] for e in fact["evidence"]])
    checklist = []
    for c in a.checklist:
        origin = (c.origin or "").strip().lower()
        is_doc = origin == "document"
        verified = ids_valid(c.evidence_ids, segs) if is_doc else False
        due = None
        if is_doc and c.due:
            due = clean_due(c.due, c.evidence_ids, segs)
        checklist.append({"task": c.task, "due": due, "origin": origin if origin in ("document", "suggestion") else "suggestion", "verified": verified, "evidence": _evidence_list(c.evidence_ids, segs) if is_doc else []})
    risks = [{"clause_type": r.clause_type, "clause_says": r.clause_says, "why_it_matters": r.why_it_matters, "suggested_question": r.suggested_question, "attention": (r.attention or "").strip().lower() or "low", "verified": ids_valid(r.evidence_ids, segs) and numbers_ok(r.clause_says, r.evidence_ids, segs), "evidence": _evidence_list(r.evidence_ids, segs)} for r in a.risks]
    missing = [{"term": m.term, "why_it_matters": m.why_it_matters, "suggested_question": m.suggested_question} for m in a.missing]
    return {"document_type": a.document_type, "summary": a.summary, "summary_english": a.summary_english, "facts": facts, "checklist": checklist, "risks": risks, "missing": missing, "verified": check}

# ---------------------------------------------------------------- pipeline
def _run_pipeline(sid, doc_id, contents, mime, language, simple):
    try:
        _set_stage(sid, doc_id, "transcribing")
        try: raw = transcribe(contents, mime)
        except Exception as e:
            _set_stage(sid, doc_id, "error", status="error", error_message=_safe_error(e))
            return
        _set_stage(sid, doc_id, "segmenting")
        segs = segment(raw)
        if not segs:
            _set_stage(sid, doc_id, "error", status="error", error_message="No text could be read from this document. Please try a clearer photo or a PDF.")
            return
        num = numbered(segs)
        with _sessions_lock: session = _sessions.get(sid)
        if session is None: return
        with session.lock:
            doc = session.documents.get(doc_id)
            if doc is None: return
            doc.raw = raw; doc.segs = segs; doc.num = num
        _set_stage(sid, doc_id, "analysing")
        try: analysis = analyse(num, language, simple)
        except Exception as e:
            _set_stage(sid, doc_id, "error", status="error", error_message=_safe_error(e))
            return
        _set_stage(sid, doc_id, "validating")
        check = _verify(analysis, segs)
        cache_key = (doc.hash, language, simple)
        with session.lock:
            doc = session.documents.get(doc_id)
            if doc is None: return
            doc.cache[cache_key] = {"analysis": analysis, "check": check}
            doc.language = language; doc.simple = simple
        _set_stage(sid, doc_id, "ready", status="ready")
    except Exception as e:
        _set_stage(sid, doc_id, "error", status="error", error_message=_safe_error(e))

# ---------------------------------------------------------------- sweeper
def _sweeper_loop():
    while True:
        time.sleep(300)
        now = time.time()
        with _sessions_lock:
            expired = [sid for sid, s in _sessions.items() if now - s.last_access > SESSION_TTL]
            for sid in expired: _sessions.pop(sid, None)

@asynccontextmanager
async def lifespan(_app: FastAPI):
    threading.Thread(target=_sweeper_loop, daemon=True).start()
    yield

# ---------------------------------------------------------------- app
app = FastAPI(title="DOC MITRA API", version="1.0.0", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=str(WEB_DIR)), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)

class AskBody(BaseModel):
    question: str
    language: str = "English"
    simple: bool = False

class RenameBody(BaseModel):
    name: str

class TTSBody(BaseModel):
    text: str
    lang: str = "en"

class ExplainBody(BaseModel):
    language: str
    simple: bool = False

# ---------------------------------------------------------------- endpoints

@app.get("/api/health")
def health():
    return {"ok": True, "model": os.getenv("GEMINI_MODEL", "gemini-3.5-flash"), "sessions": len(_sessions), "frontend": (WEB_DIR / "index.html").exists()}

@app.get("/api/tts")
def text_to_speech(text: str, lang: str = "en"):
    text = text.strip()
    tts_lang = lang.lower().split('-')[0]
    if not text or len(text) > 5000:
        raise HTTPException(status_code=400, detail="Invalid audio text length.")
    if tts_lang not in {"en", "te", "hi", "ta", "kn"}:
        raise HTTPException(status_code=400, detail="Unsupported language.")
    try:
        # gTTS makes several HTTP requests for longer passages. Bound each
        # connection/read; the web client sends short chunks and prefetches one.
        tts = gTTS(text=text, lang=tts_lang, slow=False, timeout=(4, 8))
        audio_io = io.BytesIO()
        tts.write_to_fp(audio_io)
        audio = audio_io.getvalue()
        if not audio:
            raise ValueError("Empty speech response")
        return Response(content=audio, media_type="audio/mpeg", headers={"Cache-Control": "no-store"})
    except Exception as e:
        # Do not log document text or the upstream URL (it can contain text).
        print(f"[tts] {tts_lang}: {type(e).__name__}")
        raise HTTPException(status_code=500, detail="Audio generation failed") from e

@app.post("/api/tts")
def text_to_speech_post(body: TTSBody):
    return text_to_speech(body.text, body.lang)

@app.post("/api/documents")
def upload_document(
    request: Request, 
    response: Response, 
    background_tasks: BackgroundTasks, 
    file: UploadFile = File(...), 
    language: str = Form("English"), 
    simple: str = Form("false"),
    consent: str = Form("false")
):
    if consent.lower() != "true":
        raise HTTPException(status_code=403, detail="Processing consent is required.")

    contents = file.file.read()
    if not contents: raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(contents) > MAX_BYTES: raise HTTPException(status_code=413, detail=f"File is larger than {MAX_BYTES // (1024 * 1024)} MB.")
    mime = _detect_mime(contents)
    if mime is None: raise HTTPException(status_code=415, detail="Unsupported file type. Please upload a PDF, JPEG or PNG.")
    if mime == "application/pdf":
        pc = _pdf_page_count(contents)
        if pc is not None and pc > MAX_PAGES: raise HTTPException(status_code=413, detail=f"PDF has too many pages (max {MAX_PAGES}).")
    simple_bool = str(simple).strip().lower() in ("true", "1", "yes", "on")
    sid, session = _get_or_create_session(request, response)
    doc_hash = hashlib.sha256(contents).hexdigest()
    doc_id = uuid.uuid4().hex
    doc = Document(doc_id=doc_id, doc_hash=doc_hash, name=file.filename or "upload")
    doc.language = language; doc.simple = simple_bool
    with session.lock: session.documents[doc_id] = doc
    background_tasks.add_task(_run_pipeline, sid, doc_id, contents, mime, language, simple_bool)
    return {"doc_id": doc_id, "status": "processing", "stage": "queued"}

@app.get("/api/documents/{doc_id}")
def get_document(doc_id: str, request: Request):
    sid, session = _load_session(request)
    if session is None: raise HTTPException(status_code=404, detail="Document not found.")
    doc = _require_doc(session, doc_id)
    with session.lock:
        if doc.status == "ready" and doc.language is not None:
            cache_key = (doc.hash, doc.language, bool(doc.simple))
            entry = doc.cache.get(cache_key)
            if entry is not None:
                return {"status": "ready", "stage": "ready", "name": doc.name, "language": doc.language, "simple": bool(doc.simple), "analysis": _serialize_analysis(entry["analysis"], entry["check"], doc.segs)}
        return {"status": doc.status, "stage": doc.stage, "error_message": doc.error_message, "name": doc.name, "language": doc.language, "simple": bool(doc.simple)}

@app.post("/api/documents/{doc_id}/explain")
def explain_document(doc_id: str, body: ExplainBody, request: Request):
    sid, session = _load_session(request)
    if session is None: raise HTTPException(status_code=404, detail="Document not found.")
    doc = _require_doc(session, doc_id)
    with session.lock:
        if doc.status != "ready" or doc.segs is None or doc.num is None: raise HTTPException(status_code=409, detail="Document has not been read yet.")
        cache_key = (doc.hash, body.language, bool(body.simple))
        cached = doc.cache.get(cache_key)
        if cached is not None:
            doc.language = body.language
            doc.simple = bool(body.simple)
            return {"status": "ready", "stage": "ready", "language": body.language, "simple": bool(body.simple), "analysis": _serialize_analysis(cached["analysis"], cached["check"], doc.segs)}
        num = doc.num
    try: analysis = analyse(num, body.language, bool(body.simple))
    except Exception as e: raise HTTPException(status_code=503, detail=_safe_error(e))
    check = _verify(analysis, doc.segs)
    with session.lock:
        doc = session.documents.get(doc_id)
        if doc is None: raise HTTPException(status_code=404, detail="Document not found.")
        doc.cache[cache_key] = {"analysis": analysis, "check": check}
        doc.language = body.language; doc.simple = bool(body.simple); segs = doc.segs
    return {"status": "ready", "stage": "ready", "language": body.language, "simple": bool(body.simple), "analysis": _serialize_analysis(analysis, check, segs)}

@app.post("/api/documents/{doc_id}/ask")
def ask_document(doc_id: str, body: AskBody, request: Request):
    sid, session = _load_session(request)
    if session is None: raise HTTPException(status_code=404, detail="Document not found.")
    doc = _require_doc(session, doc_id)
    with session.lock:
        if doc.status != "ready" or doc.num is None or doc.segs is None: raise HTTPException(status_code=409, detail="Document is not ready yet.")
        num = doc.num; segs = doc.segs
        history = list(doc.chat_history)
    
    question = (body.question or "").strip()
    if not question: raise HTTPException(status_code=400, detail="Question cannot be empty.")
    
    try: 
        res = answer(num, question, body.language, body.simple, history=history)
    except Exception as e: 
        raise HTTPException(status_code=503, detail=_safe_error(e))
    
    if (res.found and ids_valid(res.evidence_ids, segs) and res.answer.strip()):
        # Save to history
        with session.lock:
            doc = session.documents.get(doc_id)
            if doc:
                doc.chat_history.append({"user": question, "assistant": res.answer})
        return {"found": True, "abstained": False, "answer": res.answer, "evidence": _evidence_list(res.evidence_ids, segs)}
    
    # Save abstention to history too
    with session.lock:
        doc = session.documents.get(doc_id)
        if doc:
            doc.chat_history.append({"user": question, "assistant": ABSTAIN})
            
    return {"found": False, "abstained": True, "answer": ABSTAIN, "evidence": []}

@app.post("/api/compare")
async def compare_documents(request: Request, file: UploadFile = File(...), doc_id_1: str = Form(...)):
    sid, session = _load_session(request)
    if session is None: raise HTTPException(status_code=404, detail="Session not found.")
    doc1 = _require_doc(session, doc_id_1)
    if doc1.status != "ready": raise HTTPException(status_code=400, detail="Original document is not ready.")
    
    contents = file.file.read()
    mime = _detect_mime(contents)
    if not mime: raise HTTPException(status_code=415, detail="Invalid file type.")

    try:
        raw2 = transcribe(contents, mime)
        segs2 = segment(raw2)
        num2 = numbered(segs2)
    except Exception as e:
        raise HTTPException(status_code=500, detail=_safe_error(e))

    prompt = f"""Compare these two versions of a document. 
VERSION 1 (Original):
{doc1.num}

VERSION 2 (New):
{num2}

Identify the key differences (added, removed, changed). 
Return a JSON array of objects with keys: "change_type" (e.g. Added, Removed, Modified), "description".
Language: {doc1.language}.
"""
    try:
        raw_json = _call(prompt, schema=None)
        clean_json = raw_json.strip().removeprefix('```json').removesuffix('```').strip()
        data = json.loads(clean_json)
        return {"comparison": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=_safe_error(e))

# DOCMITRA_HACKATHON_PATCH_V1: document operations are scoped to the session.
@app.patch("/api/documents/{doc_id}")
def rename_document(doc_id: str, body: RenameBody, request: Request):
    _, session = _load_session(request)
    if session is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    name = body.name.strip()
    if not name or len(name) > 150 or any(ord(c) < 32 for c in name):
        raise HTTPException(status_code=400, detail="Use a name of 1 to 150 characters.")
    with session.lock:
        doc = session.documents.get(doc_id)
        if doc is None:
            raise HTTPException(status_code=404, detail="Document not found.")
        doc.name = name
    return {"doc_id": doc_id, "name": name}

@app.delete("/api/documents/{doc_id}")
def delete_document(doc_id: str, request: Request):
    _, session = _load_session(request)
    if session is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    with session.lock:
        if session.documents.pop(doc_id, None) is None:
            raise HTTPException(status_code=404, detail="Document not found.")
    return {"doc_id": doc_id, "deleted": True}

@app.delete("/api/session")
def delete_session(request: Request, response: Response):
    sid, session = _load_session(request)
    if session is None:
        response.delete_cookie(SESSION_COOKIE)
        return {"deleted": 0, "status": "no_session"}
    with _sessions_lock: _sessions.pop(sid, None)
    response.delete_cookie(SESSION_COOKIE)
    return {"deleted": 1, "status": "deleted"}

@app.get("/")
def root():
    if (WEB_DIR / "index.html").exists(): return FileResponse(WEB_DIR / "index.html")
    return {"name": "DOC MITRA API", "status": "ok", "docs": "/docs"}