#!/usr/bin/env python3
"""Inline illustration partials (<!--ill:name-->…<!--/ill:name-->) so pages work from file://."""
import re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
for name in sys.argv[1:]:
    src = (ROOT / '_team' / 'src' / name).read_text()
    def sub(m):
        part = (ROOT / 'assets' / 'ill' / 'partials' / f'{m.group(1)}.html').read_text().strip()
        return part
    out, n = re.subn(r'<!--ill:([a-z-]+)-->[\s\S]*?<!--/ill:\1-->', sub, src)
    (ROOT / name).write_text(out)
    print(name, 'partials:', n)
