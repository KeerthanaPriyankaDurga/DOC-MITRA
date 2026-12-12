import html
from core.evidence import ids_valid, cited, numbers_ok, suggestion_ok

GENERIC_Q = "Ask the other party to explain this point clearly, in writing."
GROUPS = [("deadline", "📅 Dates & deadlines"), ("amount", "💰 Amounts"),
          ("obligation", "📌 Obligations"), ("consequence", "⚠️ Consequences")]


def esc(t) -> str:
    return html.escape(str(t or "")).replace("\n", "<br>")


def sev(attention) -> str:
    a = (attention or "").strip().lower()
    return a if a in ("high", "medium", "low") else "low"


def metrics_html(a) -> str:
    high = sum(1 for r in a.risks if sev(r.attention) == "high")
    items = [("", len(a.facts), "Key facts"), ("red" if high else "", high, "High attention"),
             ("", len(a.checklist), "Next steps"), ("", len(a.missing), "Not mentioned")]
    return '<div class="metrics">' + "".join(
        f'<div class="metric {c}"><b>{n}</b><span>{lbl}</span></div>' for c, n, lbl in items) + "</div>"


def verified_html(chk) -> str:
    return (f'<div class="verified">✅ {chk["facts_ok"]}/{chk["facts"]} facts and '
            f'{chk["risks_ok"]}/{chk["risks"]} risk summaries checked against their source lines '
            f'(checked by code, not by the AI)</div>')


def evidence_html(ids, segs, value=None) -> str:
    if not ids_valid(ids, segs):
        return '<span class="chip chip-warn">⚠️ no valid source line</span>'
    out = "".join(f'<div class="quote">“{esc(t)}” · page {p}</div>' for _, p, t in cited(ids, segs))
    if value is not None and not numbers_ok(value, ids, segs):
        return out + '<span class="chip chip-warn">⚠️ numbers not found in source, please check</span>'
    return out + '<span class="chip chip-ok">✅ source line found</span>'


def suggestion_html(text, segs) -> str:
    if not text or not text.strip():
        return ""
    shown = text if suggestion_ok(text, segs) else GENERIC_Q
    return f'<div class="suggest">💡 Suggested question (not from the document): {esc(shown)}</div>'


def fact_card(f, segs) -> str:
    return (f'<div class="card"><h4>{esc(f.label)}</h4><div class="val">{esc(f.value)}</div>'
            f'{evidence_html(f.evidence_ids, segs, f.value)}</div>')


def risk_card(r, segs) -> str:
    s = sev(r.attention)
    warn = ""
    if not numbers_ok(r.clause_says, r.evidence_ids, segs):
        warn = '<span class="chip chip-warn">⚠️ summary has numbers not in the source</span>'
    return (f'<div class="card {s}"><h4>{esc(r.clause_type)}'
            f'<span class="badge badge-{s}">{s.upper()}</span></h4>'
            f'<div class="label">What the document says</div><div class="val">{esc(r.clause_says)}</div>{warn}'
            f'<div class="label">Why it may matter</div><div class="val">{esc(r.why_it_matters)}</div>'
            f'{evidence_html(r.evidence_ids, segs)}{suggestion_html(r.suggested_question, segs)}</div>')


def missing_card(m, segs) -> str:
    return (f'<div class="card low"><h4>{esc(m.term)}</h4>'
            f'<div class="val">{esc(m.why_it_matters)}</div>'
            f'{suggestion_html(m.suggested_question, segs)}</div>')