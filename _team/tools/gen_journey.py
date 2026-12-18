#!/usr/bin/env python3
"""Troy & Tare journey illustration: "From spot price to your door".

Writes:
  assets/ill/journey.css             (scene paints + per-step rules + shared layout)
  assets/ill/partials/journey-tabs.html   (proposal §02, dark band)
  assets/ill/partials/journey-scroll.html (both landing pages, light ground)

Five states (one CSS var --kN is 1): 1 see the price, 2 lock it, 3 card or wire, 4 packed and insured, 5 signed at the door.
Art rules (v3.7 §C): flat planes, one 1.5px line weight, no words in the SVG, no faces, transform/opacity only.
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
LAYOUT = (ROOT / '_team' / 'journey-layout.css').read_text()

STEPS = [
    ('Price', 'See the whole price', 'Live spot plus one clear premium, before anything goes in the cart.'),
    ('Lock', 'Lock it for 10 minutes', 'The price holds while you check out, so the market can’t move it on you.'),
    ('Pay', 'Card or wire, side by side', 'Both totals shown up front. Wire costs less; you choose.'),
    ('Pack', 'Packed plain, fully insured', 'Sealed in its capsule, in a box that doesn’t say what’s inside.'),
    ('Deliver', 'Signed for at your door', 'Tracked the whole way, with a signature on delivery.'),
]


def scene(pfx):
    """The whole stage, drawn once in <defs> and rendered through <use>."""
    au = 'tj-au'
    bars = ''.join(
        f'<g transform="translate({x} {y})"><path class="tj-auside" d="M0 18 L8 0 H50 L58 18 Z"/><path class="{au}" d="M8 0 H50 L46 -2 H12 Z" opacity="0"/>'
        f'<rect class="tj-auface" x="10" y="3" width="38" height="12" rx="1.5"/><path class="tj-auline" d="M0 18 L8 0 H50 L58 18 Z"/></g>'
        for x, y in [(52, 228), (114, 228), (83, 210)])
    tiles = ''.join(
        f'<g class="tj-a tj-tile tj-t{i}"><rect class="{c}" x="{x}" y="70" width="44" height="44" rx="3"/>'
        f'<rect class="tj-tilemark" x="{x + 8}" y="80" width="16" height="5" rx="1.5"/><rect class="tj-tilemark2" x="{x + 8}" y="100" width="26" height="3" rx="1.5"/></g>'
        for i, (x, c) in enumerate([(178, 'tj-f-au'), (230, 'tj-f-ag'), (282, 'tj-f-pt')]))
    return f'''<svg class="jr-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<radialGradient id="{pfx}-glow"><stop offset="0" stop-color="#e3c57f" stop-opacity=".34"/><stop offset="1" stop-color="#e3c57f" stop-opacity="0"/></radialGradient>
<radialGradient id="{pfx}-porch"><stop offset="0" stop-color="#f3dca0" stop-opacity=".55"/><stop offset=".4" stop-color="#f3dca0" stop-opacity=".16"/><stop offset="1" stop-color="#f3dca0" stop-opacity="0"/></radialGradient>
<g id="{pfx}-scene">
<rect class="tj-f-wall" x="0" y="16" width="480" height="232"/>
<ellipse cx="240" cy="150" rx="230" ry="150" fill="url(#{pfx}-glow)"/>
<g class="tj-a tj-shop"><path class="tj-lns" d="M0 200H480"/><path class="tj-lns" d="M24 60H120M24 92H120M360 60H456M360 92H456"/></g>
<rect class="tj-f-counter" x="0" y="246" width="480" height="90"/><path class="tj-ln" d="M0 246.5H480"/>
<ellipse class="tj-shadow" cx="240" cy="262" rx="190" ry="6"/>
<!-- door scene (step 5) -->
<g class="tj-a tj-door"><rect class="tj-f-night" x="0" y="16" width="480" height="232"/><ellipse cx="330" cy="70" rx="170" ry="140" fill="url(#{pfx}-porch)"/>
<rect class="tj-f-frame" x="270" y="54" width="120" height="192" rx="2"/><rect class="tj-f-doorleaf" x="280" y="64" width="100" height="182"/><path class="tj-ln" d="M280 64H380V246H280Z"/>
<rect class="tj-lns" x="292" y="78" width="76" height="62" fill="none"/><rect class="tj-lns" x="292" y="152" width="76" height="80" fill="none"/>
<circle class="tj-f-knob" cx="368" cy="162" r="3.6"/><rect class="tj-f-lamp" x="398" y="70" width="12" height="20" rx="3"/><circle class="tj-f-bulb" cx="404" cy="94" r="3"/>
<rect class="tj-f-step" x="250" y="246" width="160" height="10"/><path class="tj-ln" d="M250 246.5H410"/></g>
<!-- the screen (steps 1-3) -->
<g class="tj-a tj-screen"><rect class="tj-f-device tj-ln" x="150" y="38" width="180" height="200" rx="12"/><rect class="tj-f-glass" x="160" y="50" width="160" height="176" rx="6"/></g>
{tiles}
<g class="tj-a tj-chart"><path class="tj-lns" d="M178 196H326"/><path class="tj-a tj-spark" pathLength="1" d="M178 186 L196 178 L212 182 L230 166 L248 170 L266 154 L284 160 L302 146 L326 140"/><circle class="tj-a tj-dot" cx="326" cy="140" r="3.4"/></g>
<g class="tj-a tj-lock"><rect class="tj-f-card" x="176" y="66" width="128" height="34" rx="4"/><rect class="tj-f-auface" x="188" y="78" width="70" height="10" rx="2"/>
<circle class="tj-ringbg" cx="240" cy="158" r="36"/><circle class="tj-a tj-ring" pathLength="1" cx="240" cy="158" r="36" transform="rotate(-90 240 158)"/>
<rect class="tj-f-padlock" x="228" y="156" width="24" height="20" rx="3"/><path class="tj-ln2" d="M232 156V149a8 8 0 0 1 16 0v7"/><circle class="tj-f-glass" cx="240" cy="165" r="2.6"/></g>
<g class="tj-a tj-pay"><g class="tj-a tj-optcard"><rect class="tj-f-card" x="172" y="70" width="64" height="112" rx="5"/><rect class="tj-f-chip" x="182" y="82" width="14" height="10" rx="2"/><rect class="tj-f-bar2" x="184" y="138" width="40" height="34" rx="2"/></g>
<g class="tj-a tj-optwire"><rect class="tj-f-card tj-sel" x="244" y="70" width="64" height="112" rx="5"/><path class="tj-ln2" d="M256 92H296M260 92V112M270 92V112M282 92V112M292 92V112M254 114H298M262 84L276 78L290 84Z"/><rect class="tj-f-bar1" x="256" y="146" width="40" height="26" rx="2"/>
<g class="tj-a tj-check"><circle class="tj-f-au" cx="300" cy="74" r="11"/><path class="tj-ink" d="M295 74l3.5 3.5 6.5-7"/></g></g></g>
<!-- bars on the counter (steps 1-3), then they go in the box -->
<g class="tj-a tj-bars">{bars}</g>
<!-- the box (steps 4-5) -->
<g class="tj-a tj-boxwrap"><g class="tj-a tj-box">
<path class="tj-f-boxside" d="M196 166 L240 150 L240 236 L196 246 Z"/><path class="tj-f-boxfront" d="M240 150 L320 166 L320 248 L240 236 Z"/>
<path class="tj-f-boxtop" d="M196 166 L240 150 L320 166 L276 182 Z"/><path class="tj-ln" d="M196 166 L240 150 L320 166 L276 182 Z M196 166V246 L276 260 V182 M276 260 L320 248 V166"/>
<path class="tj-a tj-tape" pathLength="1" d="M218 174 L298 158"/>
<g class="tj-a tj-capsule"><circle class="tj-f-capsule" cx="258" cy="120" r="18"/><circle class="tj-f-au" cx="258" cy="120" r="12"/><circle class="tj-ln2" cx="258" cy="120" r="18"/></g>
<g class="tj-a tj-shield"><path class="tj-f-shield" d="M344 160 L366 152 L388 160 V178 C388 192 378 200 366 205 C354 200 344 192 344 178 Z"/><path class="tj-ink" d="M357 178l6 6 11-12"/></g>
</g></g>
<!-- the delivery slip (step 5) -->
<g class="tj-a tj-slip"><rect class="tj-f-paper" x="96" y="116" width="120" height="96" rx="3"/><rect class="tj-f-ash" x="108" y="130" width="64" height="5" rx="2"/><rect class="tj-f-ash2" x="108" y="144" width="92" height="3" rx="1.5"/><rect class="tj-f-ash2" x="108" y="154" width="80" height="3" rx="1.5"/>
<path class="tj-ash-ln" d="M108 196H204"/><path class="tj-a tj-sig" pathLength="1" d="M110 190C114 178 120 172 124 176C128 181 122 190 128 188C134 186 136 174 142 175C147 176 141 189 148 187C154 185 158 178 164 180C169 182 166 189 174 186C180 183 188 181 198 182"/></g>
</g></defs></svg>'''


CSS_HEAD = '''/* Troy & Tare illustration: journey ("From spot price to your door").
   Generated by _team/tools/gen_journey.py: edit the generator, not this file.
   Two presentations of one stage: .jr--scroll (landing pages, light ground) and .jr--tabs (proposal §02, dark band).
   Every token has a fallback, so the file works outside the proposal shell. */

.ill--journey {
  --jr-ease: cubic-bezier(0.16, 1, 0.3, 1);
  --jr-stage: #14130f; --jr-edge: rgba(201, 164, 92, 0.2); --jr-title-dim: rgba(239, 230, 210, 0.5);
  --tj-wall: #1a1814; --tj-counter: #242019; --tj-night: #0f0e0b; --tj-device: #0d0c0a; --tj-glass: #1d1b16; --tj-card: #2a261e; --tj-paper: #efe6d2; --tj-ash: #8a8273; --tj-ash2: #c9c0ad;
  --tj-line: #c9a45c; --tj-line-soft: rgba(232, 220, 192, 0.28); --tj-ink: #0d0c0a;
  --tj-box: #b48f4c; --tj-box-side: #8f6e32; --tj-box-top: #d2b071; --tj-door: #2d2820; --tj-frame: #3a342a; --tj-shadow: rgba(0, 0, 0, 0.4);
  --jr-title: #f4efe4; --jr-text: #cfc6b3; --jr-accent: #c9a45c;
  --k0: 0; --k1: 1; --k2: 0; --k3: 0; --k4: 0; --k5: 0;
  container-type: inline-size;
}
.ill--journey[data-ill-ground="light"] {
  --jr-stage: #eae3d3; --jr-edge: rgba(122, 92, 34, 0.22); --jr-title-dim: rgba(26, 25, 22, 0.45);
  --tj-wall: #ece5d6; --tj-counter: #ddd3bf; --tj-night: #2a261f; --tj-device: #1a1916; --tj-glass: #fffdf8; --tj-card: #f4efe4; --tj-ash: #8a8273; --tj-ash2: #d8cfbd;
  --tj-line: #7a5c22; --tj-line-soft: rgba(122, 92, 34, 0.3); --tj-shadow: rgba(26, 25, 22, 0.16);
  --jr-title: #1a1916; --jr-text: #5e594f; --jr-accent: #7a5c22;
}

/* ---------- step states (one --k is 1) ---------- */
.ill--journey .jr-s0 { --k0: 1; --k1: 0; --k2: 0; --k3: 0; --k4: 0; --k5: 0; }
.ill--journey .jr-s1 { --k0: 0; --k1: 1; --k2: 0; --k3: 0; --k4: 0; --k5: 0; }
.ill--journey .jr-s2 { --k0: 0; --k1: 0; --k2: 1; --k3: 0; --k4: 0; --k5: 0; }
.ill--journey .jr-s3 { --k0: 0; --k1: 0; --k2: 0; --k3: 1; --k4: 0; --k5: 0; }
.ill--journey .jr-s4 { --k0: 0; --k1: 0; --k2: 0; --k3: 0; --k4: 1; --k5: 0; }
.ill--journey .jr-s5 { --k0: 0; --k1: 0; --k2: 0; --k3: 0; --k4: 0; --k5: 1; }

/* ---------- paints (unscoped single classes: <use> clones live in a shadow tree) ---------- */
.ill--journey .jr-defs { position: absolute; width: 0; height: 0; overflow: hidden; }
.tj-a { transform-box: fill-box; transform-origin: 50% 50%; transition: opacity 0.45s var(--jr-ease), transform 0.6s var(--jr-ease), stroke-dashoffset 0.9s var(--jr-ease); }
.tj-ln, .tj-lns, .tj-ln2, .tj-ink, .tj-ash-ln, .tj-auline { fill: none; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.tj-ln { stroke: var(--tj-line); } .tj-lns { stroke: var(--tj-line-soft); } .tj-ln2 { stroke: var(--tj-line); }
.tj-ink { stroke: var(--tj-ink); stroke-width: 2; } .tj-ash-ln { stroke: var(--tj-ash); stroke-width: 1; }
.tj-auline { stroke: #6e5426; stroke-width: 1; }
.tj-shadow { fill: var(--tj-shadow); }
.tj-f-wall { fill: var(--tj-wall); } .tj-f-counter { fill: var(--tj-counter); } .tj-f-night { fill: var(--tj-night); }
.tj-f-device { fill: var(--tj-device); } .tj-f-glass { fill: var(--tj-glass); } .tj-f-card { fill: var(--tj-card); stroke: var(--tj-line-soft); stroke-width: 1; vector-effect: non-scaling-stroke; }
.tj-sel { stroke: var(--tj-line); stroke-width: 1.5; }
.tj-f-au { fill: #e3c57f; } .tj-f-ag { fill: #d9d6cf; } .tj-f-pt { fill: #a9afb4; }
.tj-tilemark { fill: rgba(13, 12, 10, 0.55); } .tj-tilemark2 { fill: rgba(13, 12, 10, 0.3); }
.tj-f-auface { fill: #e3c57f; } .tj-auside { fill: #b48f4c; } .tj-au { fill: #f0d999; }
.tj-f-chip { fill: #c9a45c; } .tj-f-bar1 { fill: #c9a45c; } .tj-f-bar2 { fill: var(--tj-ash); }
.tj-spark { fill: none; stroke: #c9a45c; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; }
.tj-dot { fill: #e3c57f; }
.tj-ringbg { fill: none; stroke: var(--tj-line-soft); stroke-width: 4; }
.tj-ring { fill: none; stroke: #c9a45c; stroke-width: 4; stroke-linecap: round; stroke-dasharray: 1; }
.tj-f-padlock { fill: #c9a45c; }
.tj-f-boxside { fill: var(--tj-box-side); } .tj-f-boxfront { fill: var(--tj-box); } .tj-f-boxtop { fill: var(--tj-box-top); }
.tj-tape { fill: none; stroke: #e8dcc0; stroke-width: 7; stroke-linecap: butt; stroke-dasharray: 1; }
.tj-f-capsule { fill: rgba(232, 220, 192, 0.22); }
.tj-f-shield { fill: #c9a45c; }
.tj-f-frame { fill: var(--tj-frame); } .tj-f-doorleaf { fill: var(--tj-door); } .tj-f-knob { fill: #e3c57f; }
.tj-f-lamp { fill: #3a342a; } .tj-f-bulb { fill: #f3dca0; } .tj-f-step { fill: #3a342a; }
.tj-f-paper { fill: var(--tj-paper); } .tj-f-ash { fill: var(--tj-ash); } .tj-f-ash2 { fill: var(--tj-ash2); }
.tj-sig { fill: none; stroke: #1a1916; stroke-width: 1.6; stroke-linecap: round; stroke-dasharray: 1; }

/* ---------- per-step rules ---------- */
.tj-shop { opacity: calc(1 - var(--k5)); }
.tj-door { opacity: var(--k5); }
.tj-screen { opacity: calc(var(--k1) + var(--k2) + var(--k3)); transform: translateY(calc((var(--k4) + var(--k5) + var(--k0)) * 14px)); }
.tj-tile { opacity: var(--k1); transform: translateY(calc((1 - var(--k1)) * 10px)); }
.tj-t1 { transition-delay: calc(var(--k1) * 80ms); } .tj-t2 { transition-delay: calc(var(--k1) * 160ms); }
.tj-chart { opacity: var(--k1); }
.tj-spark { stroke-dashoffset: calc(1 - var(--k1)); transition-delay: calc(var(--k1) * 250ms); }
.tj-dot { opacity: var(--k1); transform: scale(calc(0.4 + var(--k1) * 0.6)); transition-delay: calc(var(--k1) * 900ms); }
.tj-lock { opacity: var(--k2); transform: translateY(calc((1 - var(--k2)) * 10px)); }
.tj-ring { stroke-dashoffset: calc(1 - var(--k2) * 0.72); transition-delay: calc(var(--k2) * 250ms); }
.tj-pay { opacity: var(--k3); }
.tj-optcard { transform: translateX(calc((1 - var(--k3)) * -16px)); }
.tj-optwire { transform: translateX(calc((1 - var(--k3)) * 16px)) translateY(calc(var(--k3) * -6px)); transition-delay: calc(var(--k3) * 120ms); }
.tj-check { opacity: var(--k3); transform: scale(calc(0.5 + var(--k3) * 0.5)); transition-delay: calc(var(--k3) * 650ms); }
.tj-bars { opacity: calc(var(--k1) + var(--k2) + var(--k3) + var(--k0)); transform: translate(calc(var(--k4) * 150px), calc(var(--k4) * -40px)) scale(calc(1 - var(--k4) * 0.5)); }
.tj-boxwrap { opacity: calc(var(--k4) + var(--k5)); transform: translate(calc(var(--k5) * 58px), calc((1 - var(--k4) - var(--k5)) * 18px)) scale(calc(1 - var(--k5) * 0.28)); }
.tj-capsule { opacity: var(--k4); transform: translateY(calc((1 - var(--k4)) * -30px + var(--k5) * 60px)); transition-delay: calc(var(--k4) * 150ms); }
.tj-tape { stroke-dashoffset: calc(1 - var(--k4) - var(--k5)); transition-delay: calc(var(--k4) * 650ms); }
.tj-shield { opacity: var(--k4); transform: scale(calc(0.6 + var(--k4) * 0.4)); transition-delay: calc(var(--k4) * 1000ms); }
.tj-slip { opacity: var(--k5); transform: translateY(calc((1 - var(--k5)) * 12px)); transition-delay: calc(var(--k5) * 200ms); }
.tj-sig { stroke-dashoffset: calc(1 - var(--k5)); transition-delay: calc(var(--k5) * 700ms); }
@media (prefers-reduced-motion: reduce) { .tj-a { transition: none !important; } }

'''


def rail():
    return ('<div class="jr-rail" aria-hidden="true"><span class="jr-rail__bar"><span class="jr-rail__fill"></span></span>'
            '<span class="jr-hook is-on"></span>' + '<span class="jr-hook"></span>' * 4 + '</div>')


def mini(pfx, n):
    return f'<svg class="jr-mini jr-s{n}" viewBox="0 16 480 320" aria-hidden="true" focusable="false"><use href="#{pfx}-scene"/></svg>'


def tabs_partial():
    pfx = 'tjt'
    tabs = ''.join(
        f'<button type="button" class="jr-tab" role="tab" id="{pfx}-tab-{i}" aria-controls="{pfx}-panel-{i}" aria-selected="{"true" if i == 1 else "false"}"{"" if i == 1 else " tabindex=\"-1\""}>'
        f'<span class="jr-tab__n">0{i}</span><span class="jr-tab__t">{t}</span></button>'
        for i, (_, t, _) in enumerate(STEPS, 1))
    panels = ''.join(
        f'<div class="jr-panel" role="tabpanel" id="{pfx}-panel-{i}" aria-labelledby="{pfx}-tab-{i}" tabindex="0"><div class="jr-art">{mini(pfx, i)}</div>'
        f'<div class="jr-copy"><p class="jr-word">Step {i} · {w}</p><h3 class="jr-title">{t}</h3><p class="jr-line">{l}</p></div></div>\n'
        for i, (w, t, l) in enumerate(STEPS, 1))
    return f'''<!--ill:journey-tabs-->
<figure class="ill ill--journey jr jr--tabs" data-ill="journey" data-ill-ground="dark" data-jr-mode="tabs">
{scene(pfx)}
{rail()}
<div class="jr-tablist" role="tablist" aria-label="How an order works">{tabs}</div>
<div class="jr-body"><div class="jr-panels">
{panels}</div><div class="jr-stage" aria-hidden="true"><svg class="jr-svg jr-s1" viewBox="0 16 480 320" aria-hidden="true" focusable="false"><use href="#{pfx}-scene"/></svg></div></div>
<div class="jr-controls"><span class="jr-count" aria-hidden="true">1 / 5</span><button type="button" class="jr-btn jr-prev" aria-disabled="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>Previous</button><button type="button" class="jr-btn jr-next">Next step<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></div>
<figcaption class="jr-cap"><span class="ill__tag">Illustration</span> How an order works at Troy &amp; Tare, from the price you see to the box at your door.</figcaption>
<p class="ill__live jr-sr" aria-live="polite"></p>
</figure>
<!--/ill:journey-tabs-->'''


def scroll_partial():
    pfx = 'tjs'
    steps = ''.join(
        f'<li class="jr-step{" is-active" if i == 1 else ""}" id="{pfx}-step-{i}"><div class="jr-art">{mini(pfx, i)}</div>'
        f'<div class="jr-copy"><p class="jr-word"><span class="jr-n">0{i}</span> {w}</p><h3 class="jr-title">{t}</h3><p class="jr-line">{l}</p></div></li>\n'
        for i, (w, t, l) in enumerate(STEPS, 1))
    return f'''<!--ill:journey-scroll-->
<figure class="ill ill--journey jr jr--scroll" data-ill="journey" data-ill-ground="light" data-jr-mode="scroll">
{scene(pfx)}
<div class="jr-grid"><div class="jr-stagecol" aria-hidden="true"><div class="jr-sticky"><div class="jr-stage"><svg class="jr-svg jr-s1" viewBox="0 16 480 320" aria-hidden="true" focusable="false"><use href="#{pfx}-scene"/></svg></div>{rail()}</div></div>
<ol class="jr-steps">
{steps}</ol></div>
<figcaption class="jr-cap"><span class="ill__tag">Illustration</span> How an order works, from the price you see to the box at your door.</figcaption>
</figure>
<!--/ill:journey-scroll-->'''


if __name__ == '__main__':
    out = ROOT / 'assets' / 'ill'
    (out / 'partials').mkdir(parents=True, exist_ok=True)
    (out / 'journey.css').write_text(CSS_HEAD + LAYOUT)
    (out / 'partials' / 'journey-tabs.html').write_text(tabs_partial())
    (out / 'partials' / 'journey-scroll.html').write_text(scroll_partial())
    print('journey.css', len(CSS_HEAD + LAYOUT), 'tabs', len(tabs_partial()), 'scroll', len(scroll_partial()))
