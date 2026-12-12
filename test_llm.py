
from core.evidence import (
    segment,
    numbered,
    ids_valid,
    cited,
    numbers_ok,
    clean_due,
    suggestion_ok,
)

from core.llm import analyse, answer


# --------------------------------------------------
# SAMPLE RENTAL AGREEMENT
# --------------------------------------------------

DOC = """
PAGE 1
RENTAL AGREEMENT

This agreement is made on 1 January 2027 between
Mr. Ravi Kumar (Landlord) and Ms. Anitha (Tenant).

The monthly rent is Rs. 15,000, payable on or before
the 5th of every month.

The Tenant shall pay a security deposit of Rs. 45,000
at the time of signing.

The agreement is for a period of 11 months starting
1 January 2027.

The Tenant shall pay electricity and water charges.


PAGE 2

If the Tenant vacates the flat before completing
11 months, the security deposit shall be forfeited.

The Landlord may enter the premises at any time
without prior notice.

This agreement renews automatically for another
11 months unless the Tenant pays a penalty of
Rs. 30,000 to the Landlord.

The Tenant shall bear the cost of all repairs
and maintenance of the flat.
"""


# --------------------------------------------------
# MAIN TEST FUNCTION
# --------------------------------------------------

def main():

    print("=" * 60)
    print("DOC MITRA - GEMINI DIAGNOSTIC TEST")
    print("=" * 60)

    # Step 1: Split document into source segments.
    segs = segment(DOC)

    # Step 2: Add source IDs.
    doc = numbered(segs)

    print("\n1. DOCUMENT SEGMENTS")
    print("-" * 60)
    print(doc)

    # Step 3: Analyse using Gemini.
    print("\n2. RUNNING GEMINI ANALYSIS")
    print("-" * 60)

    a = analyse(
        doc,
        "Telugu",
        False,
    )

    print("\n3. DOCUMENT TYPE")
    print("-" * 60)
    print(a.document_type)

    # Step 4: Summaries.
    print("\n4. TELUGU SUMMARY")
    print("-" * 60)
    print(a.summary)

    print("\n5. ENGLISH SUMMARY")
    print("-" * 60)
    print(a.summary_english)

    # Step 5: Facts.
    print("\n6. KEY FACTS")
    print("-" * 60)

    for f in a.facts:

        valid = ids_valid(
            f.evidence_ids,
            segs,
        )

        numeric = numbers_ok(
            f.value,
            f.evidence_ids,
            segs,
        )

        print("\nLabel:", f.label)
        print("Kind:", f.kind)
        print("Value:", f.value)
        print("Evidence IDs:", f.evidence_ids)
        print("Valid evidence:", valid)
        print("Numbers verified:", numeric)

        if valid:
            for item in cited(f.evidence_ids, segs):
                _, page, text = item
                print("Source:", text)
                print("Page:", page)

    # Step 6: Checklist.
    print("\n7. CHECKLIST")
    print("-" * 60)

    for c in a.checklist:

        due = clean_due(
            c.due,
            c.evidence_ids,
            segs,
        ) if c.origin.strip().lower() == "document" else None

        print("\nTask:", c.task)
        print("Origin:", c.origin)
        print("Original due:", c.due)
        print("Verified due:", due)
        print("Evidence IDs:", c.evidence_ids)

    # Step 7: Risk analysis.
    print("\n8. RISK ANALYSIS")
    print("-" * 60)

    for r in a.risks:

        print("\nClause:", r.clause_type)
        print("Attention:", r.attention)
        print("What document says:", r.clause_says)
        print("Why it may matter:", r.why_it_matters)
        print("Suggested question:", r.suggested_question)
        print("Evidence IDs:", r.evidence_ids)

        print(
            "Evidence valid:",
            ids_valid(r.evidence_ids, segs),
        )

        print(
            "Numbers verified:",
            numbers_ok(
                r.clause_says,
                r.evidence_ids,
                segs,
            ),
        )

        print(
            "Suggestion valid:",
            suggestion_ok(
                r.suggested_question,
                segs,
            ),
        )

    # Step 8: Missing information.
    print("\n9. MISSING INFORMATION")
    print("-" * 60)

    for m in a.missing:

        print("\nMissing term:", m.term)
        print("Why it matters:", m.why_it_matters)
        print("Suggested question:", m.suggested_question)

        print(
            "Suggestion valid:",
            suggestion_ok(
                m.suggested_question,
                segs,
            ),
        )

    # Step 9: Answerable question.
    print("\n10. ANSWERABLE QUESTION")
    print("-" * 60)

    q1 = answer(
        doc,
        "What is the monthly rent?",
        "English",
    )

    print("Found:", q1.found)
    print("Answer:", q1.answer)
    print("Evidence IDs:", q1.evidence_ids)

    if ids_valid(q1.evidence_ids, segs):

        print("Source quotations:")

        for _, page, text in cited(q1.evidence_ids, segs):
            print(f"[Page {page}] {text}")

    # Step 10: Unanswerable question.
    print("\n11. UNANSWERABLE QUESTION")
    print("-" * 60)

    q2 = answer(
        doc,
        "What is the notice period for terminating this agreement?",
        "English",
    )

    print("Found:", q2.found)
    print("Answer:", q2.answer)
    print("Evidence IDs:", q2.evidence_ids)

    if not q2.found:
        print("PASS: Model correctly abstained.")
    else:
        print("CHECK: Model returned an answer; inspect evidence.")

    print("\n" + "=" * 60)
    print("GEMINI DIAGNOSTIC TEST FINISHED")
    print("=" * 60)


# --------------------------------------------------
# SCRIPT ENTRY POINT
# --------------------------------------------------

if __name__ == "__main__":
    main()
