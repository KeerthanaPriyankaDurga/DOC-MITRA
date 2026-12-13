from core.evidence import segment, clean_due, suggestion_ok, numbers_ok

DOC = """PAGE 1
This agreement is made on 1 January 2027 at Hyderabad.
The monthly rent is Rs. 15,000, payable on or before the 5th of every month.
The Tenant shall pay a security deposit of Rs. 45,000 at the time of signing.
PAGE 2
The Tenant shall bear the cost of all repairs and maintenance of the flat.
"""
def test_accuracy():
    segs = segment(DOC)  # S1 agreement date, S2 rent, S3 deposit, S4 repairs

    # Issue 3: contextual date must not become a deposit deadline
    assert clean_due("1 January 2027", ["S3"], segs) is None
    assert clean_due("at the time of signing", ["S3"], segs) == "at the time of signing"
    assert clean_due("on or before the 5th of every month", ["S2"], segs) is not None
    assert clean_due(None, ["S3"], segs) is None
    assert clean_due("   ", ["S3"], segs) is None

    # Issue 2: invented timelines in suggestions are rejected
    assert not suggestion_ok("Ask for the deposit to be returned within 15 to 30 days", segs)
    assert not suggestion_ok("Ask for 24 hours notice before entry", segs)
    assert suggestion_ok("Ask when and how the deposit will be returned", segs)
    assert suggestion_ok("Ask what the 11 month period means", segs) is False  # 11 not in this DOC
    assert not suggestion_ok("", segs)

    # Issue 1 (numbers part): a clause summary must not add numbers
    assert numbers_ok("The tenant pays all repairs", ["S4"], segs)
    assert not numbers_ok("The tenant pays repairs up to Rs. 5,000", ["S4"], segs)

    print("ALL ACCURACY TESTS PASSED")


if __name__ == "__main__":
    test_accuracy()
