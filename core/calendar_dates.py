"""Conservative calendar extraction. Never infer a missing year, date or time."""
import re
from datetime import date, time

_MONTH_NAMES = (
    'january jan जनवरी जनवरीని జనవరి ஜனவரி ಜನವರಿ',
    'february feb फरवरी फ़रवरी ఫిబ్రవరి பிப்ரவரி ಫೆಬ್ರವರಿ',
    'march mar मार्च మార్చి மார்ச் ಮಾರ್ಚ್',
    'april apr अप्रैल ఏప్రిల్ ஏப்ரல் ಏಪ್ರಿಲ್',
    'may मई మే மே ಮೇ',
    'june jun जून జూన్ ஜூன் ಜೂನ್',
    'july jul जुलाई జూలై ஜூலை ಜುಲೈ',
    'august aug अगस्त ఆగస్టు ஆகஸ்ட் ಆಗಸ್ಟ್',
    'september sep sept सितंबर सितम्बर సెప్టెంబర్ செப்டம்பர் ಸೆಪ್ಟೆಂಬರ್',
    'october oct अक्टूबर అక్టోబర్ அக்டோபர் ಅಕ್ಟೋಬರ್',
    'november nov नवंबर नवम्बर నవంబర్ நவம்பர் ನವೆಂಬರ್',
    'december dec दिसंबर दिसम्बर డిసెంబర్ డిసెంబరు டிசம்பர் ಡಿಸೆಂಬರ್',
)
MONTHS = {name: n for n, names in enumerate(_MONTH_NAMES, 1) for name in names.split()}
_MONTH = '|'.join(sorted(map(re.escape, MONTHS), key=len, reverse=True))
_DATES = re.compile(
    rf'(?<!\d)(?:(?P<iso_y>\d{{4}})-(?P<iso_m>\d{{2}})-(?P<iso_d>\d{{2}})'
    rf'|(?P<a>\d{{1,2}})(?P<sep>[/.-])(?P<b>\d{{1,2}})(?P=sep)(?P<y>\d{{4}})'
    rf'|(?P<d>\d{{1,2}})(?:st|nd|rd|th)?\s+(?P<m>{_MONTH})\.?[,]?\s+(?P<yy>\d{{4}})'
    rf'|(?P<m2>{_MONTH})\.?\s+(?P<d2>\d{{1,2}})(?:st|nd|rd|th)?[,]?\s+(?P<yy2>\d{{4}}))(?!\d)', re.I)
_TIMES = re.compile(r'(?<![\d:])(?:(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?\b|(\d{1,2}):(\d{2})(?![\d:]))', re.I)
# These indicate an interval, recurring date or an unspecified clock time.
_UNCERTAIN = re.compile(r'\b(?:every|each|monthly|weekly|annually|within|after|until further|or later|no later than\s+\d+\s+days|between|approximately|around|tentative|subject to change)\b', re.I)
_DEADLINE = re.compile(r'\b(?:by|before|deadline|due|last date|no later than|expires?)\b|లోపు|వరకు|तक|अंतिम तारीख|க்குள்|ಒಳಗೆ', re.I)
_NEGATED = re.compile(r'\b(?:not due|not required|no deadline|not before|not payable|no longer|cancelled|canceled|extended|postponed|example|e\.g\.)\b', re.I)
_CONTEXT_DATE = re.compile(r'\b(?:issued|dated|signed|starting|commenc(?:es|ing)|effective|published|printed|made on|as of)\b', re.I)
_OTHER_ZONE = re.compile(r'\b(?:UTC|GMT|PST|PDT|EST|EDT|CST|CDT|MST|MDT|BST|CET|CEST|JST|AEST|SGT|Z)\b|[+-]\d{2}:?\d{2}\b', re.I)
_CLOCK_HINT = re.compile(r'\b(?:at\s+\d|[ap]\.?m\.?\b|noon|midnight|morning|evening|afternoon|night|hours?|hrs?)\b|\d:\d', re.I)


def _dates(text):
    out = []
    for m in _DATES.finditer(text):
        if m['iso_y']:
            y, mo, d = map(int, (m['iso_y'], m['iso_m'], m['iso_d']))
        elif m['a']:
            d, mo, y = map(int, (m['a'], m['b'], m['y']))
            if d <= 12 and mo <= 12 and d != mo:
                raise ValueError('ambiguous numeric date')
        elif m['d']:
            y, mo, d = int(m['yy']), MONTHS[m['m'].lower()], int(m['d'])
        else:
            y, mo, d = int(m['yy2']), MONTHS[m['m2'].lower()], int(m['d2'])
        out.append(date(y, mo, d))
    return set(out)


def _clock(text):
    if _OTHER_ZONE.search(text):
        raise ValueError('non-IST or ambiguous timezone')
    found = []
    for m in _TIMES.finditer(text):
        if m[1]:
            hour, minute = int(m[1]), int(m[2] or 0)
            if not 1 <= hour <= 12:
                raise ValueError('invalid 12-hour clock')
            hour = hour % 12 + (12 if m[3].lower() == 'p' else 0)
        else:
            hour, minute = int(m[4]), int(m[5])
        found.append(time(hour, minute))
    if len(found) > 1:
        raise ValueError('multiple times')
    if not found and _CLOCK_HINT.search(text):
        raise ValueError('unspecified clock time')
    if found and re.search(r'\b(?:noon|midnight|morning|evening|afternoon|night)\b', text, re.I):
        raise ValueError('conflicting clock time')
    # A standalone suffix such as XYZ is not assumed to be IST.
    if found:
        suffix = text[list(_TIMES.finditer(text))[-1].end():]
        if re.match(r'\s*[A-Z]{2,5}\b', suffix) and not re.match(r'\s*IST\b', suffix):
            raise ValueError('unrecognized clock suffix')
    return found[0] if found else None


def calendar_deadline(value, quotes):
    """Return an explicit cited deadline, or None when a safe event cannot be made.

    Translated facts must agree with the date in the original evidence. Only
    one unambiguous absolute date is accepted. A time is optional; when supplied
    by the source, the local Indian community's clock is IST.
    """
    source = ' '.join(quotes)
    try:
        if not _DEADLINE.search(source) or _NEGATED.search(source) or _CONTEXT_DATE.search(source) or _UNCERTAIN.search(source) or _UNCERTAIN.search(value):
            return None
        source_dates, fact_dates = _dates(source), _dates(value)
        if len(source_dates) != 1 or source_dates != fact_dates:
            return None
        day = next(iter(source_dates))
        # A date mentioned elsewhere in a quote is not a deadline. Require
        # the deadline marker close to the date, in the same sentence.
        if not any(_DEADLINE.search(source[max(0, m.start()-45):m.start()].split('. ')[-1]) or
                   _DEADLINE.search(source[m.end():m.end()+35].split('. ')[0])
                   for m in _DATES.finditer(source)):
            return None
        source_time, fact_time = _clock(source), _clock(value)
        if fact_time is not None and fact_time != source_time:
            return None
        return {'date': day.isoformat(), 'time': source_time.strftime('%H:%M') if source_time else None,
                'timezone': 'Asia/Kolkata' if source_time else None}
    except (ValueError, OverflowError):
        return None
