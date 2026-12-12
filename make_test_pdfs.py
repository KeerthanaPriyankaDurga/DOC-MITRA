
import os
import fitz

os.makedirs("test_docs", exist_ok=True)


def make_pdf(name, lines):
    path = os.path.join("test_docs", name)
    doc = fitz.open()
    page = doc.new_page()
    y = 72

    for line in lines:
        page.insert_text((72, y), line, fontsize=11)
        y += 18

    doc.save(path)
    doc.close()
    print(f"wrote {path}")


make_pdf("college_notice.pdf", [
    "PAGE 1",
    "ST. MARY'S COLLEGE OF ENGINEERING",
    "NOTICE",
    "Date: 15 December 2026",
    "To: All Second Year Students",
    "Subject: Semester Fee Payment",
    "Students are required to pay the semester fee of Rs. 2,500",
    "on or before 20 December 2026. A late fee of Rs. 200 applies",
    "after this date.",
    "Students with less than 75% attendance will not be permitted",
    "to appear for the final examination.",
    "For questions, contact the accounts office.",
    "Principal",
])

make_pdf("job_offer.pdf", [
    "PAGE 1",
    "ACME TECHNOLOGIES PVT LTD",
    "OFFER OF EMPLOYMENT",
    "Date: 20 December 2026",
    "Dear Ms. Sharma,",
    "We are pleased to offer you the position of Software Engineer.",
    "Monthly salary: Rs. 45,000.",
    "Joining date: 5 January 2027.",
    "Probation period: 6 months.",
    "Notice period after confirmation: 60 days.",
    "Either party may terminate with written notice.",
    "You agree not to join a competing firm for 12 months",
    "after leaving the company.",
    "All intellectual property created during employment belongs",
    "to the company.",
    "HR Department",
])

make_pdf("bank_statement.pdf", [
    "PAGE 1",
    "STATE BANK - SAVINGS ACCOUNT STATEMENT",
    "Account holder: R. Kumar",
    "Statement period: 1 November 2026 to 30 November 2026",
    "Opening balance: Rs. 50,000",
    "05 Nov 2026 - Salary credit: Rs. 45,000",
    "10 Nov 2026 - Rent paid: Rs. 15,000",
    "15 Nov 2026 - Minimum balance late fee: Rs. 250",
    "20 Nov 2026 - ATM withdrawal: Rs. 5,000",
    "25 Nov 2026 - Electricity bill: Rs. 1,500",
    "30 Nov 2026 - Closing balance: Rs. 32,500",
    "For disputes, contact customer care within 30 days.",
])

print("All test PDFs created.")
