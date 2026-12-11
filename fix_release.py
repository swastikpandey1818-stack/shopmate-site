#!/usr/bin/env python3
"""One command to bring the website in line with your newest GitHub release. Run from the site folder:
    python3 fix_release.py
It reads your latest release from GitHub, finds the 64-bit APK whatever it is called, downloads it,
works out the real SHA-256, checks that it contains cloud sync, then updates every page, the llms
files and the schema, and points all download buttons at that file. Nothing is typed by hand."""
import json, os, re, subprocess, sys, tempfile, urllib.request, zipfile
REPO = 'swastikpandey1818-stack/shopmate-site'
API = os.environ.get('FIX_API', 'https://api.github.com/repos/%s/releases/latest' % REPO)
def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'shopmate-site-tool', 'Accept': 'application/vnd.github+json'})
    return urllib.request.urlopen(req, timeout=120)
rel = json.load(get(API))
apks = [a for a in rel.get('assets', []) if a['name'].lower().endswith('.apk')]
if not apks: sys.exit('The latest release has no .apk file attached.')
def rank(a):
    n = a['name'].lower()
    return (1 if '32' in n or 'armeabi' in n or 'v7a' in n else 0, 0 if 'arm64' in n or '64' in n else 1, len(n))
apk = sorted(apks, key=rank)[0]
m = re.search(r'(\d+\.\d+(?:\.\d+)?)', rel.get('name') or '') or re.search(r'(\d+\.\d+(?:\.\d+)?)', rel.get('tag_name') or '') or re.search(r'(\d+\.\d+(?:\.\d+)?)', apk['name'])
if not m: sys.exit('Could not read a version number from the release title, tag or file name.')
ver = m.group(1) + ('.0' if m.group(1).count('.') == 1 else '')
print('Release:', rel.get('name'), '| tag:', rel.get('tag_name'), '| file:', apk['name'], '| version', ver)
tmp = os.path.join(tempfile.mkdtemp(), 'ShopMate.apk')
with get(apk['browser_download_url']) as r, open(tmp, 'wb') as f:
    while True:
        b = r.read(1 << 20)
        if not b: break
        f.write(b)
with zipfile.ZipFile(tmp) as z:
    bad = z.testzip(); 
    if bad: sys.exit('The downloaded APK is damaged: ' + bad)
    libs = [n for n in z.namelist() if n.endswith('libapp.so')]
    has_sync = any(b'sync_rows' in z.read(n) for n in libs)
print('Contains cloud sync code:', 'YES' if has_sync else 'NOT FOUND')
if not has_sync and '--force' not in sys.argv:
    sys.exit('I could not find cloud sync inside this APK, so I changed nothing. If you are sure it has sync, run: python3 fix_release.py --force')
here = os.path.dirname(os.path.abspath(__file__))
subprocess.check_call([sys.executable, os.path.join(here, 'set_release.py'), tmp, ver, '--has-sync', '--link', apk['browser_download_url']])
print('Done. Now: git add -A && git commit -m "Site: release %s" && git push' % ver)
