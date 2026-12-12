import hashlib
from pathlib import Path

import streamlit as st

from core.llm import transcribe, analyse
from core.evidence import segment, numbered, ids_valid, numbers_ok
from ui.styles import CSS
from ui.dashboard import render_dashboard

st.set_page_config(page_title="DOC MITRA", page_icon="📄", layout="wide")
st.markdown(CSS, unsafe_allow_html=True)   # CSS already contains its <style> tags

LANGS = {"తెలుగు (Telugu)": "Telugu", "English": "English"}
SAMPLE_PATH = Path(__file__).parent / "sample_docs" / "sample_rental_agreement.pdf"
MAX_BYTES = 8 * 1024 * 1024

ss = st.session_state
ss.setdefault("cache", {})   # (doc hash, language, simple) -> {"analysis", "check"}
ss.setdefault("chat", [])
ss.setdefault("nonce", 0)    # changes widget keys after Delete everything
ss.setdefault("lang_label", "తెలుగు (Telugu)")
ss.setdefault("simple", False)


def verify(a, segs):
    facts_ok = sum(1 for f in a.facts
                   if ids_valid(f.evidence_ids, segs) and numbers_ok(f.value, f.evidence_ids, segs))
    risks_ok = sum(1 for r in a.risks
                   if ids_valid(r.evidence_ids, segs) and numbers_ok(r.clause_says, r.evidence_ids, segs))
    return {"facts_ok": facts_ok, "facts": len(a.facts),
            "risks_ok": risks_ok, "risks": len(a.risks)}


def cache_key():
    return (ss.doc["hash"], LANGS[ss.lang_label], bool(ss.simple))


def ensure_analysis():
    """Call the model only if this (document, language, mode) is not cached yet."""
    key = cache_key()
    if key in ss.cache:
        return
    st.write(f"Explaining in {ss.lang_label}...")
    analysis = analyse(ss.doc["num"], LANGS[ss.lang_label], bool(ss.simple))
    st.write("Checking every fact against its source line...")
    ss.cache[key] = {"analysis": analysis, "check": verify(analysis, ss.doc["segs"])}


def process(blob, mime, name):
    if not blob:
        st.warning("The selected file is empty.")
        return
    if len(blob) > MAX_BYTES:
        st.error("This file is larger than 8 MB.")
        return
    doc_hash = hashlib.sha256(blob).hexdigest()
    try:
        with st.status("Working on your document...", expanded=True) as status:
            if ss.get("doc", {}).get("hash") != doc_hash:
                st.write("Reading the pages...")
                ss.pop("doc", None)
                ss.cache.clear()
                ss.chat = []
                raw = transcribe(blob, mime)
                segs = segment(raw)
                if not segs:
                    status.update(label="Could not read this file", state="error")
                    st.error("No text could be read. Try a clearer photo or a PDF.")
                    return
                ss.doc = {"hash": doc_hash, "name": name, "raw": raw,
                          "segs": segs, "num": numbered(segs)}
            ensure_analysis()
            status.update(label="Document explanation ready", state="complete", expanded=False)
    except Exception as e:
        st.error(f"Something went wrong: {e}")


# ------------------------------------------------------------ header
c1, c2, c3 = st.columns([5, 1.5, 1.8])
with c1:
    st.markdown('<div class="brand">📄 DOC <span>MITRA</span></div>', unsafe_allow_html=True)
with c2:
    with st.expander("🔒 Privacy"):
        st.write("Your document is sent to Google's Gemini API for processing. Extracted text and "
                 "results are held temporarily in this app's session. This app does not "
                 "intentionally save a permanent copy. 'Delete everything' clears this app "
                 "session's document data and results. It cannot control Google's API "
                 "data-handling practices. Please use sample or fictional documents for demos.")
with c3:
    if st.button("Delete everything", use_container_width=True):
        new_nonce = ss.get("nonce", 0) + 1
        ss.clear()
        ss.nonce = new_nonce
        st.rerun()

# ------------------------------------------------------------ landing
if "doc" not in ss:
    st.markdown("""
    <div class="hero">
      <h1>Every Document. Clearly Understood.</h1>
      <p>Upload a rental agreement and get a plain-language explanation in Telugu or English,
         with proof from the document itself.</p>
    </div>
    <div class="steps">
      <div class="step">① Upload</div><div class="step">② Choose language</div>
      <div class="step">③ Understand</div>
    </div>
    """, unsafe_allow_html=True)

left, right = st.columns([3, 2], gap="large")
with left:
    input_mode = st.radio("Choose how to provide your document", ["Upload a file", "Use camera"],
                          horizontal=True, key=f"input_mode_{ss.nonce}")
    if input_mode == "Upload a file":
        selected_file = st.file_uploader("Upload a PDF or a photo of a document",
                                         type=["pdf", "jpg", "jpeg", "png"],
                                         label_visibility="collapsed", key=f"up_{ss.nonce}")
    else:
        selected_file = st.camera_input("Take a photo of a printed page", key=f"cam_{ss.nonce}")
with right:
    st.radio("Explain in", list(LANGS), horizontal=True, key="lang_label")
    st.toggle("Simple mode (very short sentences)", key="simple")
    go = st.button("Explain this document", type="primary", use_container_width=True)
    sample = st.button("Try a fictional sample", use_container_width=True)
    st.caption("PDF, JPG or PNG, up to 8 MB")

if "doc" not in ss:
    st.markdown("""
    <div class="trust">
      <div>✅ Facts linked to source lines</div>
      <div>✅ Abstains when information is missing</div>
      <div>✅ Temporary session processing</div>
    </div>
    """, unsafe_allow_html=True)

st.markdown('<div class="disclaimer">⚖️ DOC MITRA provides document explanations for informational '
            'purposes only. It does not provide legal, financial, or medical advice. Please consult '
            'a qualified professional for important decisions, such as before signing an agreement.'
            '</div>', unsafe_allow_html=True)

# ------------------------------------------------------------ actions
if sample:
    if SAMPLE_PATH.exists():
        process(SAMPLE_PATH.read_bytes(), "application/pdf", SAMPLE_PATH.name)
    else:
        st.error("Sample file not found: sample_docs/sample_rental_agreement.pdf")
elif go:
    if selected_file is None:
        st.warning("Please upload a file or take a photo first.")
    else:
        process(selected_file.getvalue(), selected_file.type or "image/jpeg",
                getattr(selected_file, "name", "camera_capture.jpg"))
elif "doc" in ss and cache_key() not in ss.cache:
    # language or simple mode changed for an already-read document
    try:
        with st.status("Updating the explanation...", expanded=True) as status:
            ensure_analysis()
            status.update(label="Explanation updated", state="complete", expanded=False)
    except Exception as e:
        st.error(f"Something went wrong: {e}")

# ------------------------------------------------------------ results
if "doc" in ss and cache_key() in ss.cache:
    render_dashboard(ss.cache[cache_key()], LANGS[ss.lang_label])