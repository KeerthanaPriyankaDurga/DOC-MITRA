CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Telugu:wght@400;500;600;700&display=swap');
html, body, [class*="css"], .stMarkdown, button, input, textarea {
  font-family: 'Inter', 'Noto Sans Telugu', sans-serif !important; }
#MainMenu, footer { visibility: hidden; }
header[data-testid="stHeader"] { background: transparent; }
.block-container { padding-top: 3.6rem; max-width: 1150px; }

.brand { font-size: 1.5rem; font-weight: 700; color: #1F2937; }
.brand span { color: #4F46E5; }
.hero { text-align: center; padding: 1.8rem 1rem; border-radius: 20px;
        background: linear-gradient(135deg, #EEF2FF, #F8FAFF); margin-bottom: 1rem; }
.hero h1 { font-size: 2.4rem; font-weight: 700; margin: 0 0 .4rem; color: #111827; }
.hero p { font-size: 1.05rem; color: #4B5563; max-width: 640px; margin: 0 auto; }
.steps { display: flex; justify-content: center; gap: .7rem; flex-wrap: wrap; margin: 1rem 0 1.4rem; }
.step { background: #EEF2FF; color: #3730A3; border-radius: 999px; padding: .4rem 1rem;
        font-size: .9rem; font-weight: 600; }
.trust { display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap; margin-top: 1.2rem;
         color: #374151; font-size: .9rem; }
.trust div { background: #F5F7FB; border-radius: 12px; padding: .5rem .9rem; }
.disclaimer { background: #FFFBEB; border: 1px solid #FDE68A; color: #92400E;
              border-radius: 12px; padding: .7rem 1rem; font-size: .85rem; margin-top: 1.2rem; }

[data-testid="stFileUploaderDropzone"] { border: 2px dashed #A5B4FC; border-radius: 16px;
                                         background: #F8FAFF; padding: 1.6rem 1rem; }
.stButton > button { border-radius: 12px; font-weight: 600; }
.stButton > button[kind="primary"] { background: #4F46E5; border: none; }
.stButton > button[kind="primary"]:hover { background: #4338CA; }

.metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
           gap: .8rem; margin: .6rem 0 1rem; }
.metric { background: #F5F7FB; border-radius: 14px; padding: .8rem 1rem; }
.metric b { display: block; font-size: 1.7rem; color: #111827; line-height: 1.1; }
.metric span { font-size: .82rem; color: #6B7280; }
.metric.red b { color: #B91C1C; }
.verified { background: #ECFDF5; border: 1px solid #A7F3D0; color: #065F46; border-radius: 12px;
            padding: .55rem .9rem; font-size: .9rem; margin-bottom: .8rem; }

.card { border: 1px solid #E5E7EB; border-radius: 14px; padding: .9rem 1.1rem;
        background: #fff; margin-bottom: .7rem; }
.card h4 { margin: 0 0 .25rem; font-size: 1rem; color: #111827; }
.card .val { color: #1F2937; font-size: .98rem; }
.card.high { border-left: 5px solid #DC2626; }
.card.medium { border-left: 5px solid #F59E0B; }
.card.low { border-left: 5px solid #9CA3AF; }
.label { font-size: .72rem; font-weight: 700; letter-spacing: .05em; color: #6B7280;
         text-transform: uppercase; margin-top: .55rem; }
.quote { background: #F9FAFB; border-left: 3px solid #A5B4FC; border-radius: 6px;
         padding: .45rem .7rem; margin-top: .45rem; font-size: .86rem; color: #374151; }
.chip { display: inline-block; padding: .1rem .55rem; border-radius: 999px;
        font-size: .72rem; font-weight: 700; margin-top: .4rem; }
.chip-ok { background: #D1FAE5; color: #065F46; }
.chip-warn { background: #FEF3C7; color: #92400E; }
.badge { display: inline-block; padding: .15rem .65rem; border-radius: 999px;
         font-size: .74rem; font-weight: 700; margin-left: .4rem; }
.badge-high { background: #FEE2E2; color: #B91C1C; }
.badge-medium { background: #FEF3C7; color: #B45309; }
.badge-low { background: #E5E7EB; color: #374151; }
.suggest { background: #EEF2FF; color: #3730A3; border-radius: 10px;
           padding: .45rem .7rem; margin-top: .5rem; font-size: .86rem; }
.abstain { background: #F3F4F6; color: #374151; border-radius: 10px;
           padding: .6rem .9rem; font-style: italic; }
</style>
"""