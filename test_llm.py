from core.evidence import segment, numbered, ids_valid, cited, numbers_ok
from core.llm import analyse, answer

DOC = """PAGE 1
RENTAL AGREEMENT
This agreement is made on 1 January 2027 between Mr. Ravi Kumar (Landlord) and Ms. Anitha (Tenant).
Monthly rent is Rs. 15,000 payable by the 5th of each month.
Security deposit is Rs. 45,000.
PAGE 2
The security deposit shall be forfeited if the Tenant leaves before 11 months.
The Landlord may enter the premises at any time without notice.
The agreement renews automatically for 11 months unless the Tenant pays a penalty of Rs. 30,000.
"""

segs = segment(DOC)
num = numbered(segs)

a = analyse(num, "Telugu")
print("TYPE:", a.document_type)
print("SUMMARY:", a.summary)
print("ENGLISH:", a.summary_english)
for f in a.facts:
    print("FACT:", f.label, "=", f.value, f.evidence_ids,
          "valid" if ids_valid(f.evidence_ids, segs) else "BAD IDS",
          "numbers-ok" if numbers_ok(f.value, f.evidence_ids, segs) else "NUMBERS-CHECK")
for r in a.risks:
    print("RISK:", r.clause_type, r.attention, r.evidence_ids)
for m in a.missing:
    print("MISSING:", m.term)

for q in ["What is the monthly rent?", "What is the notice period for vacating?"]:
    res = answer(num, q, "English")
    print("Q:", q, "| found:", res.found, "| ids:", res.evidence_ids)
    print("   A:", res.answer)
    print("   QUOTES:", [t for _, _, t in cited(res.evidence_ids, segs)])