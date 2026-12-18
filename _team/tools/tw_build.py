"""Replace the Tailwind CDN in the concept pages with a compiled stylesheet.
Usage: python3 tw_build.py <tailwind-bin> <page.html> [...]  (writes assets/<name>.tw.css next to each page)"""
import re, sys, subprocess, pathlib, tempfile
tw = sys.argv[1]
for f in sys.argv[2:]:
    p = pathlib.Path(f); s = p.read_text()
    if 'cdn.tailwindcss.com' not in s:
        print(p, 'already compiled'); continue
    m = re.search(r'<script>\s*tailwind\.config\s*=\s*(\{.*?\})\s*</script>', s, re.S)
    assert m, p
    cfg = m.group(1)
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        (d / 'tailwind.config.js').write_text('module.exports = Object.assign(%s, {content:[%r]});' % (cfg, str(p.resolve())))
        (d / 'in.css').write_text('@tailwind base;@tailwind components;@tailwind utilities;')
        out = p.parent / 'assets' / (p.stem + '.tw.css')
        out.parent.mkdir(exist_ok=True)
        subprocess.run([tw, '-c', str(d / 'tailwind.config.js'), '-i', str(d / 'in.css'), '-o', str(out), '--minify'], check=True, capture_output=True)
    s = s.replace('<script src="https://cdn.tailwindcss.com"></script>', '<link rel="stylesheet" href="assets/%s">' % out.name)
    s = s.replace(m.group(0), '')
    p.write_text(s)
    print(p, '->', out, out.stat().st_size)
