#!/usr/bin/env python3
"""Switch the whole site to your own domain in one step.
Usage (from the site folder):  python3 set_domain.py shopmate.in
It rewrites every address in pages, sitemap, robots, llms files and schema. Run it once, then push."""
import os, sys
if len(sys.argv) != 2 or '.' not in sys.argv[1] or '/' in sys.argv[1]: sys.exit('Usage: python3 set_domain.py yourdomain.in   (no https://, no slash)')
old, new = 'shopmate-site.netlify.app', sys.argv[1].strip().lower()
n = 0
for r, _, fs in os.walk('.'):
    if '.git' in r: continue
    for f in fs:
        if f.endswith(('.html', '.xml', '.txt', '.webmanifest', '.toml')) or f in ('_redirects', '_headers'):
            p = os.path.join(r, f); s = open(p, encoding='utf-8').read()
            if old in s: open(p, 'w', encoding='utf-8').write(s.replace(old, new)); n += 1
print('Updated', n, 'files to', new)
