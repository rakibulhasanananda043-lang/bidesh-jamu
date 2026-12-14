"""Replace the public research tables in Supabase with data/*.json.

Run after scripts/build_data.py when the Google Sheets change:
    SUPABASE_URL=https://<ref>.supabase.co SUPABASE_SECRET_KEY=sb_secret_... python3 -I scripts/push_supabase.py

The secret key bypasses row level security: keep it on your own machine, never in
the repo, the site or Vercel. The site itself only ever uses the publishable key.
"""
import json, os, re, sys, urllib.error, urllib.request

URL = os.environ.get('SUPABASE_URL', '').rstrip('/')
KEY = os.environ.get('SUPABASE_SECRET_KEY', '')
if not URL or not KEY:
    sys.exit('Set SUPABASE_URL and SUPABASE_SECRET_KEY')

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PREFIX = {'universities': None, 'scholarships': 's', 'opportunities': 'o', 'sources': 'r'}
snake = lambda k: re.sub(r'([A-Z])', r'_\1', k).lower()


def call(method, path, body=None, prefer=None):
    headers = {'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'}
    if prefer:
        headers['Prefer'] = prefer
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(f'{URL}/rest/v1/{path}', data, headers, method=method)
    try:
        return urllib.request.urlopen(req, timeout=60).read()
    except urllib.error.HTTPError as e:
        sys.exit(f'{method} {path}: {e.code} {e.read()[:300]!r}')


for table, prefix in PREFIX.items():
    rows = []
    for i, r in enumerate(json.load(open(os.path.join(ROOT, 'data', table + '.json')))):
        x = {snake(k): (v if v != '' else None) for k, v in r.items()}
        x['pos'] = i
        if prefix:
            x['id'] = f'{prefix}{i}'
        rows.append(x)
    call('DELETE', f'{table}?pos=gte.0')
    for a in range(0, len(rows), 200):
        call('POST', table, rows[a:a + 200], prefer='return=minimal')
    print(table, len(rows))
print('Done. Redeploy on Vercel so the site picks up the new data.')
