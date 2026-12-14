"""Build the public data files for Bidesh Jamu from exported Google Sheets workbooks.

Usage: python3 -I scripts/build_data.py <dir with <region>.json exports> <output dir>

Each export is the JSON of spreadsheets.get with formattedValue grid data.
Personal columns (the researcher's profile, chances, tiers, eligibility ticks,
application tracker) are dropped, and any clause that talks about the
researcher personally is removed from the remaining text.
"""
import json, os, re, sys, glob, datetime

REGIONS = {
    'usa': 'USA', 'canada': 'Canada', 'uk': 'UK', 'australia': 'Australia', 'europe': 'Europe',
    'japan': 'Japan', 'korea': 'South Korea', 'singapore': 'Singapore', 'hongkong': 'Hong Kong', 'china': 'China',
}

# header prefix -> key ; None = drop (personal)
UNI = [
    ('University', 'name'), ('Country', 'country'), ('City', 'city'), ('Type', 'type'),
    ('Official Admissions Link', 'admissions'), ('Financial Aid Page Link', 'aidPage'),
    ('Subject Name', 'subject'), ('Subject Category', 'subjectCat'), ('Secondary Subject', None),
    ('STEM Designated', 'stem'), ('Subject Page Link', 'subjectPage'), ('HSC Accepted', 'hsc'),
    ('SAT', 'sat'), ('IELTS', 'ielts'), ('My Risk Note', None), ('Essays and LOR', 'essays'),
    ('Aid Policy', 'aid'), ('Named Scholarship', 'namedScholarship'), ('Full Ride Level', 'fullRide'),
    ('Total Cost', 'cost'), ('Estimated Family Cost', 'netCost'), ('CSS Profile', 'aidForm'),
    ('Application Fee', 'fee'), ('RD Deadline', 'deadline'), ('Aid Deadline', 'aidDeadline'),
    ('Chance', None), ('Tier', None), ('Startup Ecosystem', None), ('Status', None),
    ('Verified Source Link', 'source'), ('Last Checked', 'checked'), ('Notes', 'notes'),
    ('International Students Page', 'intlPage'), ('Net Price Calculator', 'npc'),
    ('Entrepreneurship Centre', 'entrepreneurship'), ('Admissions Contact', 'contact'),
    ('Application Platform', 'platform'), ('Test Policy', 'testPolicy'), ('Duolingo Accepted', 'english'),
    ('Interview', 'interview'), ('ED / EA', 'early'), ('Average Aid', 'avgAid'),
    ('International Student %', 'intlPct'), ('Aid Renewable', 'renewable'),
    ('Scholarship Types Offered', 'scholarshipTypes'), ('All Named Scholarships', 'allScholarships'),
    ('Extra / Departmental', 'extraScholarships'), ('Suitable Subjects', None),
    ('Fellowship Programmes', 'fellowships'), ('Student Grants', 'grants'), ('Summer Programmes', 'summer'),
    ('Leadership Programmes', 'leadership'), ('Short Courses', 'shortCourses'),
    ('Incubator', 'incubators'), ('Opportunities Verified Source', 'oppSource'),
]
SCH = [
    ('Scholarship Name', 'name'), ('University', 'university'), ('Provider', 'provider'),
    ('Scholarship Type', 'type'), ('Country', 'country'), ('Value', 'value'), ('Full or Partial', 'coverage'),
    ('Eligibility', 'eligibility'), ('Bangladeshi Eligible', 'bdEligible'), ('Deadline', 'deadline'),
    ('Application Link', 'link'), ('Separate Application', 'separate'), ('Verified Source Link', 'source'),
    ('Last Checked', 'checked'), ('Status', None), ('Notes', 'notes'),
    ('Ei Bochhor', None), ('Porer Bochhor', None), ('Karon', None),
]
OPP = [
    ('University', 'university'), ('Programme Name', 'name'), ('Type', 'type'), ('Who Can Join', 'who'),
    ('Funding', 'funding'), ('Deadline', 'deadline'), ('Official Link', 'link'),
    ('Verified Source Link', 'source'), ('Last Checked', 'checked'), ('Status', None), ('Notes', 'notes'),
]

# Generic markers of text about the researcher rather than the institution.
GENERIC = [
    r"\b(his|him|he|he's|himself)\b", r"\bthis applicant\b", r"\bapplicant['’]s (actual|\d)",
    r"\bapplicant is (male|female)\b", r"\bon record for this\b", r"\bopen to him\b|\bfor him\b",
    r"\bapplicant profile\b", r"ineligible \(see notes\)", r"gap after HSC|2-year gap|two-year gap",
]
# Names, scores and other identifying details live in a private file that is never committed.
PRIVATE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'private_patterns.txt')
if not os.path.exists(PRIVATE):
    sys.exit('Missing scripts/private_patterns.txt (see private_patterns.example.txt). '
             'It keeps personal details out of the public data.')
PRIVATE_PATTERNS = [l.strip() for l in open(PRIVATE, encoding='utf-8') if l.strip() and not l.startswith('#')]
PERSONAL_I = re.compile('|'.join(GENERIC + PRIVATE_PATTERNS), re.I)
PERSONAL_CS = re.compile(r"\b(my|me|I)\b(?! Cambridge)")
URL = re.compile(r"^https?://\S+$")


def personal(s):
    return bool(PERSONAL_I.search(s) or PERSONAL_CS.search(s))


def scrub(s):
    s = (s or '').strip()
    # research-process notes, not facts
    s = re.sub(r"(Checked carefully|Summary row|One honest system row),? as instructed[:.]?\s*", '', s, flags=re.I)
    s = re.sub(r",?\s*as instructed\b", '', s, flags=re.I)
    if not s or URL.match(s):
        return s
    if not personal(s):
        return s
    # drop parentheticals that are personal
    s = re.sub(r"\([^()]*\)", lambda m: '' if personal(m.group()) else m.group(), s)
    # split into clauses, keep separators
    parts = re.split(r"((?<=[.;!?])\s+|\s+[—–-]\s+|,\s+but\s+|\s+but\s+)", s)
    keep = []
    for i in range(0, len(parts), 2):
        clause = parts[i]
        sep = parts[i + 1] if i + 1 < len(parts) else ''
        if clause.strip() and not personal(clause):
            keep.append((clause, sep))
    out = ''.join(c + sp for c, sp in keep).strip()
    out = re.sub(r"\s{2,}", ' ', out)
    out = re.sub(r"\s+([.,;:)])", r"\1", out)
    out = re.sub(r"^[\s,;:.—–-]+|[\s,;:—–-]+$", '', out)
    return out


MONTHS = {m: i for i, m in enumerate(['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
                                       'september', 'october', 'november', 'december'], 1)}
MON3 = {k[:3]: v for k, v in MONTHS.items()}


def first_date(s):
    """Return the first full date in free text as YYYY-MM-DD, else ''."""
    if not s:
        return ''
    cands = []
    for m in re.finditer(r"\b(\d{4})-(\d{2})-(\d{2})\b", s):
        cands.append((m.start(), int(m[1]), int(m[2]), int(m[3])))
    for m in re.finditer(r"\b([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b", s):
        mo = MON3.get(m[1][:3].lower())
        if mo:
            cands.append((m.start(), int(m[3]), mo, int(m[2])))
    for m in re.finditer(r"\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})\b", s):
        mo = MON3.get(m[2][:3].lower())
        if mo:
            cands.append((m.start(), int(m[3]), mo, int(m[1])))
    for pos, y, mo, d in sorted(cands):
        try:
            return datetime.date(y, mo, d).isoformat()
        except ValueError:
            continue
    return ''


def rows_of(sheet):
    data = sheet.get('data', [{}])[0].get('rowData', [])
    return [[c.get('formattedValue', '') for c in r.get('values', [])] for r in data]


def map_cols(header, spec):
    out = []
    for h in header:
        key = 'UNMAPPED:' + h
        for pre, k in spec:
            if h.strip().startswith(pre):
                key = k
                break
        out.append(key)
    return out


def table(sheet, spec, region):
    rows = rows_of(sheet)
    if not rows:
        return []
    keys = map_cols(rows[0], spec)
    bad = [k for k in keys if k and k.startswith('UNMAPPED:') and k != 'UNMAPPED:']
    if bad:
        print('  unmapped', region, sheet['properties']['title'], bad, file=sys.stderr)
    recs = []
    for r in rows[1:]:
        if not any(x.strip() for x in r):
            continue
        rec = {'region': region}
        for k, v in zip(keys, r):
            if k and not k.startswith('UNMAPPED') and v.strip():
                v = scrub(v)
                if v:
                    rec[k] = v
        recs.append(rec)
    return recs


def sources(sheet, region):
    rows = rows_of(sheet)
    out = []
    for r in rows[1:]:
        cells = [scrub(x) for x in r if x.strip()]
        url = next((x for x in cells if URL.match(x)), '')
        text = [x for x in cells if x != url and x]
        if url or text:
            out.append({'region': region, 'name': text[0] if text else url, 'url': url,
                        'note': ' · '.join(text[1:3])})
    return out


def main(src, dst):
    unis, schs, opps, srcs = [], [], [], []
    for key, region in REGIONS.items():
        d = json.load(open(os.path.join(src, key + '.json')))
        for sh in d['content']['sheets']:
            t = sh['properties']['title']
            if t == 'Universities':
                unis += table(sh, UNI, region)
            elif t == 'Scholarships':
                schs += table(sh, SCH, region)
            elif t == 'Opportunities':
                opps += table(sh, OPP, region)
            elif t == 'Sources and Research Log':
                srcs += sources(sh, region)
    for u in unis:
        u['kind'] = 'programme' if 'PROGRAMME row' in u.get('name', '') else 'system' if re.search(r'SYSTEM row|system row', u.get('name', '')) else 'university'
        u['name'] = re.sub(r"\s*[—-]\s*(PROGRAMME|SYSTEM|system) row.*$", '', u.get('name', '')).strip()
        u['deadlineDate'] = first_date(u.get('deadline', ''))
        u['aidDeadlineDate'] = first_date(u.get('aidDeadline', ''))
    for s in schs:
        s['deadlineDate'] = first_date(s.get('deadline', ''))
    for o in opps:
        o['deadlineDate'] = first_date(o.get('deadline', ''))
    for i, r in enumerate(unis):
        r['id'] = 'u%d' % i
    os.makedirs(dst, exist_ok=True)
    for name, data in [('universities', unis), ('scholarships', schs), ('opportunities', opps), ('sources', srcs)]:
        with open(os.path.join(dst, name + '.json'), 'w') as f:
            f.write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in data) + '\n]\n')
    # verification: no personal text left
    leaks = []
    for name, data in [('universities', unis), ('scholarships', schs), ('opportunities', opps), ('sources', srcs)]:
        for rec in data:
            for k, v in rec.items():
                if isinstance(v, str) and not URL.match(v) and personal(v):
                    leaks.append((name, rec.get('name'), k, v[:160]))
    print(json.dumps({'universities': len(unis), 'scholarships': len(schs), 'opportunities': len(opps),
                      'sources': len(srcs), 'leaks': len(leaks)}))
    for l in leaks[:20]:
        print('LEAK', l)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
