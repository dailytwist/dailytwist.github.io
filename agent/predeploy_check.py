#!/usr/bin/env python3
"""Last check before publishing. If anything is wrong the deploy stops and the live site stays as it was."""
import re, sys, xml.etree.ElementTree as ET
from pathlib import Path
PUB = Path(__file__).resolve().parent.parent / "public"; bad = []
pages = [p for p in PUB.rglob("*.html") if "play" not in p.relative_to(PUB).parts and not p.name.startswith("google")]
if len(pages) < 35: bad.append(f"only {len(pages)} pages were built")
for m in ("index.html", "404.html", "sitemap.xml", "robots.txt", "ads.txt", "CNAME", "sw.js", "manifest.webmanifest", ".well-known/assetlinks.json", "play/play.js", "play/sudoku/book.json", "play/chess-3d/pieces.bin"):
    if not (PUB / m).exists(): bad.append(f"missing {m}")
titles = {}
for f in pages:
    s = f.read_text(encoding="utf-8"); n = f.relative_to(PUB)
    if "<title>" not in s or "</html>" not in s: bad.append(f"{n} is incomplete")
    if re.search(r"Traceback|>None<|>undefined<|>NaN<|\{\{", s): bad.append(f"{n} contains an error text")
    if 'http-equiv="refresh"' not in s:
        t = re.search(r"<title>(.*?)</title>", s)[1]
        if t in titles: bad.append(f"same title on {n} and {titles[t]}")
        titles[t] = n
        if s.count("<h1") != 1 : bad.append(f"{n} has {s.count('<h1')} main headings")
    for u in re.findall(r'(?:href|src|data-src)="(/[^"#?]*)', s):
        t = PUB / u.lstrip("/"); t = t / "index.html" if u.endswith("/") else t
        if not t.exists(): bad.append(f"broken link {u} on {n}")
ET.parse(PUB / "sitemap.xml")
print(len(pages), "pages checked"); [print("::error::" + b) for b in sorted(set(bad))[:40]]; sys.exit(bool(bad))
