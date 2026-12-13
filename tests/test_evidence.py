from core.evidence import segment, numbered, ids_valid, cited, numbers_ok

DOC = """PAGE 1
Monthly rent is Rs. 15,000 payable by the 5th of each month.
Security deposit is Rs. 45,000.
PAGE 2
The landlord may enter the premises at any time.
"""

def test_evidence():
    segs = segment(DOC)
    assert len(segs) == 3, segs
    assert segs["S3"]["page"] == 2
    assert ids_valid(["S1", "S2"], segs)
    assert not ids_valid(["S9"], segs)
    assert not ids_valid([], segs)
    assert cited(["S2"], segs)[0][2] == "Security deposit is Rs. 45,000."

    assert numbers_ok("Rs. 15,000 by the 5th", ["S1"], segs)
    assert numbers_ok("Rs. 15000", ["S1"], segs)
    assert numbers_ok("Rs. 45,000", ["S2"], segs)
    assert not numbers_ok("Rs. 25,000", ["S1"], segs)
    assert not numbers_ok("Rs. 15", ["S1"], segs)      # the old bug: 15 is not 15,000
    assert not numbers_ok("Rs. 500", ["S1"], segs)
    assert not numbers_ok("Rs. 45,000", ["S1"], segs)  # right number, wrong source line

    print(numbered(segs))
    print("ALL EVIDENCE TESTS PASSED")


if __name__ == "__main__":
    test_evidence()
