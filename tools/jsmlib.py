"""Tiny JSM/Jira REST client for local setup and tests. Reads credentials from the context-pack .env at runtime.
Never prints the account email or the site host."""
import base64, json, os, re, urllib.request, urllib.error

ENV = os.environ.get('SCAR_REVIEW_ENV') or os.path.join(
    os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'codegeist-context', '.env')

def _env():
    vals = {}
    for line in open(ENV):
        m = re.match(r'\s*([A-Z_]+)\s*=\s*(.*)\s*$', line)
        if m:
            vals[m.group(1)] = m.group(2).strip().strip('"').strip("'")
    return vals

E = _env()
SITE = E['FORGE_TEST_SITE'].rstrip('/')
if not SITE.startswith('http'):
    SITE = 'https://' + SITE
AUTH = 'Basic ' + base64.b64encode(f"{E['FORGE_EMAIL']}:{E['FORGE_API_TOKEN']}".encode()).decode()

def plus(tag):
    """Plus-addressed variant of the account email (stays in the same mailbox)."""
    local, domain = E['FORGE_EMAIL'].split('@', 1)
    return f'{local}+{tag}@{domain}'

def call(method, path, body=None, experimental=False):
    req = urllib.request.Request(SITE + path, method=method)
    req.add_header('Authorization', AUTH)
    req.add_header('Accept', 'application/json')
    if experimental:
        req.add_header('X-ExperimentalApi', 'opt-in')
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        req.add_header('Content-Type', 'application/json')
    try:
        with urllib.request.urlopen(req, data, timeout=60) as r:
            txt = r.read().decode()
            return r.status, (json.loads(txt) if txt else None)
    except urllib.error.HTTPError as e:
        txt = e.read().decode()
        try:
            return e.code, json.loads(txt)
        except Exception:
            return e.code, {'raw': txt[:300]}

def scrub(obj):
    """Remove emails and site host from anything we print."""
    s = json.dumps(obj) if not isinstance(obj, str) else obj
    s = re.sub(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]+', '<email>', s)
    return s.replace(SITE.replace('https://', ''), '<site>')

def adf(text):
    paras = [p for p in text.replace('\r\n', '\n').split('\n\n')]
    content = []
    for p in paras:
        lines = p.split('\n')
        c = []
        for i, line in enumerate(lines):
            if i:
                c.append({'type': 'hardBreak'})
            if line:
                c.append({'type': 'text', 'text': line})
        content.append({'type': 'paragraph', 'content': c})
    return {'type': 'doc', 'version': 1, 'content': content}
