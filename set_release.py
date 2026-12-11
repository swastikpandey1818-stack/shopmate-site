#!/usr/bin/env python3
"""Update the website after you publish a new ShopMate APK. Run it from the site folder.
  python3 set_release.py /path/to/ShopMate.apk 1.5.0            (new APK, still no cloud sync in it)
  python3 set_release.py /path/to/ShopMate.apk 1.5.0 --has-sync (new APK includes cloud sync)
  add  --link https://...  to point every download button at a specific file
It works out the real SHA-256 and size from the APK file itself, and rewrites the download box,
the structured data and the llms files. With --has-sync it also removes the notes that say cloud
sync is "coming in the next update". Then push the site as usual."""
import hashlib, json, os, re, sys, datetime
link = None
argv = sys.argv[1:]
if '--link' in argv:
    i = argv.index('--link'); link = argv[i + 1] if i + 1 < len(argv) else None; del argv[i:i + 2]
args = [a for a in argv if not a.startswith('--')]
if len(args) != 2 or not os.path.isfile(args[0]): sys.exit(__doc__)
apk, ver = args; has_sync = '--has-sync' in sys.argv
data = open(apk, 'rb').read(); sha = hashlib.sha256(data).hexdigest(); mb = round(len(data) / 1e6)
today = datetime.date.today().isoformat()
files = [f for f in os.listdir('.') if f.endswith(('.html', '.txt')) and not f.startswith('google')]
def rd(f): return open(f, encoding='utf-8').read()
def wr(f, s): open(f, 'w', encoding='utf-8').write(s)
rel = ('<!--REL--><p class="small">Current version %s · about %d MB · built for 64-bit (arm64) Android phones.</p>'
       '<p class="small">SHA-256 of this file (to check your download):</p><code class="sha">%s</code>'
       '<details><summary>How to check the download</summary><p>On your phone, use a file-hash app, or in Termux run <code>sha256sum ShopMate.apk</code>. '
       'The result must match the number above. If it does not, delete the file and download it again from this page.</p></details><!--/REL-->') % (ver, mb, sha)
s = rd('index.html'); s = re.sub(r'<!--REL-->.*?<!--/REL-->', lambda m: rel, s, flags=re.S)
def ld(m):
    o = json.loads(m.group(1))
    if isinstance(o, dict) and o.get('@type') == 'SoftwareApplication':
        o['softwareVersion'] = ver; o['fileSize'] = '%d MB' % mb
        if has_sync and 'Cloud sync between 2 phones' not in o.get('featureList', []):
            fl = o.get('featureList', []); i = fl.index('Backup and restore') if 'Backup and restore' in fl else len(fl)
            fl.insert(i, 'Cloud sync between 2 phones'); o['featureList'] = fl
    return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '</script>'
s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', ld, s); wr('index.html', s)
for f in ('llms.txt', 'llms-full.txt'):
    t = rd(f)
    t = re.sub(r'Current download: version [\d.]+, about \d+ MB, 64-bit \(arm64\) Android phones\. SHA-256: [0-9a-f]{64}', 'Current download: version %s, about %d MB, 64-bit (arm64) Android phones. SHA-256: %s' % (ver, mb, sha), t)
    t = re.sub(r'Version [\d.]+, about \d+ MB, for 64-bit \(arm64\) Android phones\. SHA-256: [0-9a-f]{64}', 'Version %s, about %d MB, for 64-bit (arm64) Android phones. SHA-256: %s' % (ver, mb, sha), t)
    wr(f, t)
if has_sync:
    pairs = [
     ('<p class="notice"><b>Availability:</b> SENT</p>', ''),
     ('Update ShopMate on both phones to the first version that includes cloud sync.', 'Update ShopMate to the latest version on both phones.'),
     ('Coming in the next app update: the same bills', 'The same bills'),
     ('On your phone. Cloud sync, in the next update, adds a private copy.', 'On your phone, with a private cloud copy for sync.'),
     ('Cloud sync arrives in the next app update; it covers', 'Cloud sync covers'),
     ('With cloud sync (next app update) they are copied to your other phone', 'Cloud sync copies them to your other phone'),
     (' (planned for the next app update)', ''), (' (arrives in the next app update)', ''),
     ('Cloud sync (not in the current download, version 1.4; arrives in the next app update):', 'Cloud sync:'),
     ('With cloud sync (next app update) also in', 'Also in'), ('with cloud sync (next app update), also in', 'with cloud sync, also in'),
    ]
    sent = re.compile(r' ?Cloud sync is not in the current download \(version [\d.]+\)\. It arrives in the next app update\.')
    for f in files:
        t = rd(f); o = t
        for a, b in pairs:
            a2 = a.replace('SENT', sent.pattern) if 'SENT' in a else None
            if a2: t = re.sub(a2, b, t)
            else: t = t.replace(a, b)
        t = sent.sub('', t)
        if t != o: wr(f, t)
for f in files:
    t = rd(f); t2 = re.sub(r'(Last updated:? )\d{4}-\d\d-\d\d', r'\g<1>' + today, t)
    if t2 != t: wr(f, t2)
if link:
    old = 'https://github.com/swastikpandey1818-stack/shopmate-site/releases/latest/download/ShopMate.apk'
    for f in files:
        t = rd(f)
        if old in t: wr(f, t.replace(old, link))
    print('Download links now point to', link)
print('Version %s, %d MB, SHA-256 %s' % (ver, mb, sha)); print('Cloud sync notes removed.' if has_sync else 'Cloud sync notes kept.')
