import hashlib
import streamlit as st
from core.llm import transcribe, analyse, answer
from core.evidence import (segment, numbered, ids_valid, cited, numbers_ok,
                           clean_due, suggestion_ok)

st.set_page_config(page_title="DOC MITRA", layout="wide")
st.title("DOC MITRA")
st.caption("Every Document. Clearly Understood.")
st.info("DOC MITRA provides document explanations for informational purposes only. It does not "
        "provide legal, financial, or medical advice. Please consult a qualified professional for "
        "important decisions.")
st.caption("Privacy: your document is sent to Google's Gemini API to be read and explained. "
           "This app does not store it, and 'Delete everything' clears it from this session. "
           "Use sample or made-up documents only.")

LANGS = {"English": "English", "తెలుగు (Telugu)": "Telugu", "हिन्दी (Hindi)": "Hindi"}
ABSTAIN = "The document doesn't say."
GENERIC_Q = "Ask the other party to explain this point clearly, in writing."

with st.sidebar:
    lang_label = st.selectbox("Explain in", list(LANGS))
    simple = st.toggle("Simple mode (very short sentences)")
    if st.button("Delete everything"):
        st.session_state.clear()
        st.rerun()

f = st.file_uploader("Upload a PDF or a photo of a document", type=["pdf", "jpg", "jpeg", "png"])

if f and st.button("Explain this document", type="primary"):
    blob = f.getvalue()
    if len(blob) > 8 * 1024 * 1024:
        st.error("File is larger than 8 MB.")
    else:
        try:
            h = hashlib.sha256(blob).hexdigest()
            if st.session_state.get("hash") != h:
                with st.spinner("Reading the document..."):
                    raw = transcribe(blob, f.type)
                segs = segment(raw)
                if not segs:
                    st.error("Could not read any text from this file. Try a clearer photo or PDF.")
                    st.stop()
                st.session_state.update(hash=h, raw=raw, segs=segs, num=numbered(segs), chat=[])
            with st.spinner("Explaining..."):
                st.session_state.analysis = analyse(st.session_state.num, LANGS[lang_label], simple)
                st.session_state.lang = lang_label
        except Exception as e:
            st.error(f"Something went wrong: {e}")


def evidence(ids, value=None):
    segs = st.session_state.segs
    if not ids_valid(ids, segs):
        st.caption("⚠️ no valid source line")
        return
    for i, page, txt in cited(ids, segs):
        st.caption(f"“{txt}”  · page {page}")
    if value is not None and not numbers_ok(value, ids, segs):
        st.caption("⚠️ some numbers were not found in the source line, please check the document")
    else:
        st.caption("✅ source line found")


def suggestion(text):
    """Show a suggested question only if it adds no numbers/timelines absent from the document."""
    if not text or not text.strip():
        return
    shown = text if suggestion_ok(text, st.session_state.segs) else GENERIC_Q
    st.caption(f"💡 Suggested question (not from the document): {shown}")


if "analysis" in st.session_state:
    a = st.session_state.analysis
    segs = st.session_state.segs
    st.header(a.document_type)

    st.subheader("Summary")
    st.write(a.summary)
    if st.session_state.lang != "English":
        with st.expander("English reference"):
            st.write(a.summary_english)

    st.subheader("Key facts (from the document)")
    for x in a.facts:
        with st.container(border=True):
            st.markdown(f"**{x.label}** ({x.kind}): {x.value}")
            evidence(x.evidence_ids, x.value)

    st.subheader("Next steps")
    for i, c in enumerate(a.checklist):
        is_doc = c.origin.strip().lower() == "document"
        due = clean_due(c.due, c.evidence_ids, segs) if is_doc else None
        label = c.task + (f"  (timing in document: {due})" if due else "")
        if not is_doc:
            label = "💡 Suggested: " + label
        st.checkbox(label, key=f"chk{i}")
        if is_doc:
            evidence(c.evidence_ids)
        else:
            st.caption("This is a suggestion, not a requirement stated in the document.")

    st.subheader("Worth a closer look")
    if not a.risks:
        st.write("No unusual terms found.")
    for r in a.risks:
        with st.container(border=True):
            st.markdown(f"**{r.clause_type}**  (attention: {r.attention})")
            st.write(f"**What the document says:** {r.clause_says}")
            if not numbers_ok(r.clause_says, r.evidence_ids, segs):
                st.caption("⚠️ this summary contains numbers not found in the source line")
            st.write(f"**Why it may matter:** {r.why_it_matters}")
            evidence(r.evidence_ids)
            suggestion(r.suggested_question)
    if a.missing:
        st.subheader("Not mentioned in the document")
        for m in a.missing:
            st.markdown(f"- **{m.term}**: {m.why_it_matters}")
            suggestion(m.suggested_question)
    if any(r.attention.strip().lower() == "high" for r in a.risks):
        st.warning("Some items need close attention. Consider asking a lawyer or a tenant-rights "
                   "organisation before signing.")

    with st.expander("Document text as read (quotes are checked against this)"):
        st.text(st.session_state.raw)

    st.subheader("Ask about this document")
    for role, msg in st.session_state.chat:
        with st.chat_message(role):
            st.markdown(msg)
    q = st.chat_input("Ask a question about the document")
    if q:
        st.session_state.chat.append(("user", q))
        try:
            res = answer(st.session_state.num, q, LANGS[st.session_state.lang])
            if res.found and ids_valid(res.evidence_ids, segs) and res.answer.strip():
                quotes = "".join(f"\n\n> “{t}” (page {p})" for _, p, t in cited(res.evidence_ids, segs))
                msg = res.answer + quotes
            else:
                msg = ABSTAIN
        except Exception as e:
            msg = f"Error: {e}"
        st.session_state.chat.append(("assistant", msg))
        st.rerun()