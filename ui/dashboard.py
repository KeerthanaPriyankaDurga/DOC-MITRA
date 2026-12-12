import streamlit as st

from core.llm import answer
from core.evidence import ids_valid, cited, clean_due
from ui.components import (esc, sev, metrics_html, verified_html, evidence_html,
                           fact_card, risk_card, missing_card, GROUPS)

ABSTAIN = "The document doesn't say."
STARTERS = ["What is the monthly rent?", "What happens if I leave early?",
            "What is the notice period?"]
SEV_ORDER = {"high": 0, "medium": 1, "low": 2}


def _ask(question, language):
    """Answer from the document only. Quotes are copied by code from the source lines."""
    ss = st.session_state
    segs = ss.doc["segs"]
    ss.chat.append(("user", question))
    try:
        res = answer(ss.doc["num"], question, language)
        if res.found and ids_valid(res.evidence_ids, segs) and res.answer.strip():
            quotes = "".join(f"\n\n> “{t}” (page {p})" for _, p, t in cited(res.evidence_ids, segs))
            ss.chat.append(("assistant", res.answer + quotes))
        else:
            ss.chat.append(("abstain", ABSTAIN))
    except Exception as e:
        ss.chat.append(("assistant", f"Something went wrong: {e}"))


def render_dashboard(entry, language):
    ss = st.session_state
    a, chk = entry["analysis"], entry["check"]
    segs = ss.doc["segs"]
    tag = f"{ss.doc['hash'][:8]}_{language}_{int(bool(ss.simple))}"

    st.divider()
    st.markdown(f"### {esc(a.document_type)}  ·  {ss.lang_label}", unsafe_allow_html=True)
    st.markdown(metrics_html(a), unsafe_allow_html=True)
    st.markdown(verified_html(chk), unsafe_allow_html=True)

    t_over, t_facts, t_risk, t_check, t_ask, t_src = st.tabs(
        ["Overview", "Key facts", "Risks", "Checklist", "Ask", "Source text"])

    # ---------------- Overview
    with t_over:
        st.subheader("Summary")
        st.write(a.summary)
        if language != "English":
            with st.expander("English reference"):
                st.write(a.summary_english)
        highs = [r for r in a.risks if sev(r.attention) == "high"]
        if highs:
            st.subheader("Needs your attention")
            for r in highs:
                st.markdown(f"- **{r.clause_type}**")
            st.warning("Some items need close attention. Consider asking a lawyer or a "
                       "tenant-rights organisation before signing.")

    # ---------------- Key facts
    with t_facts:
        shown = set()
        for kind, title in GROUPS:
            items = [f for f in a.facts if f.kind.strip().lower() == kind]
            shown.update(id(f) for f in items)
            if not items:
                continue
            st.subheader(title)
            cols = st.columns(2)
            for i, f in enumerate(items):
                with cols[i % 2]:
                    st.markdown(fact_card(f, segs), unsafe_allow_html=True)
        other = [f for f in a.facts if id(f) not in shown]
        if other:
            st.subheader("Other")
            for f in other:
                st.markdown(fact_card(f, segs), unsafe_allow_html=True)
        if not a.facts:
            st.write("No key facts were found.")

    # ---------------- Risks
    with t_risk:
        st.subheader("Worth a closer look")
        if not a.risks:
            st.write("No unusual terms found.")
        for r in sorted(a.risks, key=lambda x: SEV_ORDER[sev(x.attention)]):
            st.markdown(risk_card(r, segs), unsafe_allow_html=True)
        if a.missing:
            st.subheader("Not mentioned in the document")
            for m in a.missing:
                st.markdown(missing_card(m, segs), unsafe_allow_html=True)
        st.caption("These are points to look at more closely, not legal conclusions.")

    # ---------------- Checklist
    with t_check:
        st.subheader("Your next steps")
        total = len(a.checklist)
        done = sum(1 for i in range(total) if ss.get(f"chk_{tag}_{i}"))
        if total:
            st.progress(done / total, text=f"{done} of {total} done")
        else:
            st.write("No next steps were found.")
        for i, c in enumerate(a.checklist):
            is_doc = c.origin.strip().lower() == "document"
            due = clean_due(c.due, c.evidence_ids, segs) if is_doc else None
            label = c.task + (f"  (timing in document: {due})" if due else "")
            st.checkbox(label if is_doc else "💡 Suggested: " + label, key=f"chk_{tag}_{i}")
            if is_doc:
                st.markdown(evidence_html(c.evidence_ids, segs), unsafe_allow_html=True)
            else:
                st.caption("This is a suggestion, not a requirement stated in the document.")

    # ---------------- Ask
    with t_ask:
        st.subheader("Ask about this document")
        st.caption("Answers come only from the document. Every answer shows its source line.")
        picked = None
        cols = st.columns(len(STARTERS))
        for col, q in zip(cols, STARTERS):
            if col.button(q, key=f"st_{tag}_{q}", use_container_width=True):
                picked = q
        with st.form(f"ask_{tag}", clear_on_submit=True):
            typed = st.text_input("Your question", placeholder="Type a question about the document")
            sent = st.form_submit_button("Ask", type="primary")
        question = picked or (typed.strip() if sent and typed.strip() else None)
        if question:
            with st.spinner("Checking the document..."):
                _ask(question, language)
        for role, msg in ss.chat:
            if role == "abstain":
                with st.chat_message("assistant"):
                    st.markdown(f'<div class="abstain">{ABSTAIN}</div>', unsafe_allow_html=True)
            else:
                with st.chat_message(role):
                    st.markdown(msg)

    # ---------------- Source text
    with t_src:
        st.caption("This is the text DOC MITRA read. Quotes are checked against it.")
        st.text(ss.doc["raw"])