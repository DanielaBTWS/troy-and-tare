#!/usr/bin/env python3
"""Turn the Noble Elements concept files into the v3.6/3.7 Design A/B/C pages.

- concept-a/b/c.html (design directions, not price tiers)
- light theme by default, a minimal sun/moon toggle saved in localStorage
- slim concept bar: design name, links to the other two, back to index.html#concepts
- `--standalone` writes concept C alone for the client preview site (no proposal links)
"""
import re, sys, pathlib

SRC = pathlib.Path('/workspace/troy-and-tare')
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/tt-build')

DESIGNS = {
    'a': ('concept-a-essential.html', 'The Assay Office', 'Calm'),
    'b': ('concept-b-growth.html', 'Start Here', 'Campaign-extended'),
    'c': ('concept-c-premium.html', 'Periodic', 'Ambitious'),
}

HEAD_SCRIPT = ("<script>(function(){try{var t=localStorage.getItem('tt-theme');"
               "if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>")

TOGGLE_CSS = """
/* Theme toggle: light by default (Austin, Dec 2026), one quiet icon button */
.tt-theme{display:inline-grid;place-items:center;width:44px;height:44px;margin:0;padding:0;border:0;border-radius:999px;background:transparent;color:var(--ink-muted);cursor:pointer;transition:color .2s ease,background-color .2s ease}
.tt-theme:hover{color:var(--ink);background:color-mix(in srgb,var(--ink) 6%,transparent)}
.tt-theme:focus-visible{outline:2px solid var(--focus-ring);outline-offset:2px}@media (max-width:560px){.nbk-top .nbk-head .nb-mark{gap:8px}.nbk-top .nbk-head .nb-mark__word{font-size:19px;white-space:nowrap}.nbk-top .nbk-head__cta{gap:2px}.nbk-top .nbk-head__cta .nb-btn{padding:10px 12px}}@media (max-width:360px){.nbk-top .nbk-head .nb-mark__word{display:none}}/* 2026-12-18 less-template pass */.nb-eyebrow:has(+ h1),.nb-eyebrow:has(+ h2),.nb-eyebrow:has(+ .nbk-h2){display:none}.nbk-way{display:none!important}.nb-horizon::after{content:none}.nbk-nav{background:var(--surface)}@media (min-width:768px){.nbk-foot .md\:grid-cols-12{grid-template-columns:2fr 1fr 1fr}}
.tt-theme svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.tt-theme .tt-sun{display:none}
[data-theme="dark"] .tt-theme .tt-sun{display:block}
[data-theme="dark"] .tt-theme .tt-moon{display:none}
.tt-bar{display:flex;align-items:center;justify-content:space-between;gap:12px 20px;flex-wrap:wrap;max-width:1280px;margin:0 auto;padding:9px 24px}
.tt-bar b{font-weight:600;color:var(--ink)}
.tt-bar nav{display:flex;gap:16px;flex-wrap:wrap}
.tt-bar a{text-decoration:none}
@media (max-width:560px){.tt-bar{padding:8px 16px}.tt-bar nav{gap:12px}}
"""

TOGGLE_BTN = ('<button class="tt-theme" type="button" aria-pressed="false" data-tt-theme aria-label="Dark mode">'
              '<svg class="tt-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.2A7.8 7.8 0 0 1 9.8 4.5a7.8 7.8 0 1 0 9.7 9.7Z"/></svg>'
              '<svg class="tt-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>'
              '</button>')

TOGGLE_JS = """<script>(function(){var b=document.querySelector('[data-tt-theme]');if(!b)return;var d=document.documentElement;
function sync(){var dark=d.getAttribute('data-theme')==='dark';b.setAttribute('aria-pressed',dark?'true':'false');}
sync();b.addEventListener('click',function(){var n=d.getAttribute('data-theme')==='dark'?'light':'dark';d.setAttribute('data-theme',n);
try{localStorage.setItem('tt-theme',n);}catch(e){}sync();});})();</script>"""


def bar(key, standalone):
    name, mood = DESIGNS[key][1], DESIGNS[key][2]
    if standalone:
        return ('<div class="nbk-pitch"><div class="tt-bar"><span><b>Troy &amp; Tare</b> · Website design concept · '
                'Sample prices, not live</span></div></div>')
    others = ''.join(f'<a href="concept-{k}.html">Design {k.upper()} · {v[1]}</a>' for k, v in DESIGNS.items() if k != key)
    return ('<div class="nbk-pitch"><div class="tt-bar">'
            f'<span><b>Design {key.upper()} · {name}</b> · {mood} direction · design concept, not a live store</span>'
            f'<nav aria-label="Design concepts">{others}<a href="index.html#concepts">Back to the proposal</a></nav>'
            '</div></div>')


def build(key, standalone=False):
    fn, name, mood = DESIGNS[key]
    s = (SRC / fn).read_text()
    s = s.replace('<html lang="en" data-theme="dark">', '<html lang="en" data-theme="light">', 1)
    assert 'data-theme="light"' in s[:200], fn
    s = re.sub(r'<title>[^<]*</title>', f'<title>Design {key.upper()} · {name} · Troy &amp; Tare</title>' if not standalone
               else '<title>Troy &amp; Tare · Website concept</title>', s, 1)
    s = re.sub(r'Concept [ABC] · (Essential|Growth|Premium) homepage preview\.', 'Homepage design concept.', s)
    s = s.replace('<meta name="robots" content="noindex, nofollow" />',
                  '<meta name="robots" content="noindex, nofollow" />\n' + HEAD_SCRIPT + '\n<link rel="icon" href="data:,">', 1)
    # concept bar
    s, n = re.subn(r'<!-- Pitch banner -->\s*<div class="nbk-pitch">[\s\S]*?</div>\s*</div>\s*</div>\s*', bar(key, standalone) + '\n', s, 1)
    assert n == 1, fn
    # toggle inside the header actions (present on every concept)
    s, n = re.subn(r'(<div class="nbk-head__cta">)', r'\1' + TOGGLE_BTN, s, 1)
    assert n == 1, fn
    s = s.replace('</style>', TOGGLE_CSS + '</style>', 1)
    s = s.replace('</body>', TOGGLE_JS + '\n</body>', 1)
    # footer credit lines and old tier names
    s = re.sub(r'Concept [ABC] · (Essential|Growth|Premium)( · Noble Elements)? (preview )?· Built by Boostworks',
               f'Design {key.upper()} · {name} · design concept by BoostWorks' if not standalone else 'Design concept by BoostWorks', s)
    s = s.replace('concept-a-essential.html', 'concept-a.html').replace('concept-b-growth.html', 'concept-b.html').replace('concept-c-premium.html', 'concept-c.html')
    if standalone:
        s = re.sub(r'href="(index\.html[^"]*|concept-[abc]\.html)"', 'href="#top"', s)
    left = re.findall(r'\$1,500|\$2,500|\$3,500|Most Popular|Boostworks|boostwrks', s)
    assert not left, (fn, left)
    return s


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for k in DESIGNS:
        (OUT / f'concept-{k}.html').write_text(build(k))
        print('wrote', OUT / f'concept-{k}.html')
    sa = pathlib.Path('/workspace/tt-concept-site'); sa.mkdir(exist_ok=True)
    (sa / 'index.html').write_text(build('c', standalone=True))
    print('wrote', sa / 'index.html')
