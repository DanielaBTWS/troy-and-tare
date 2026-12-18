/* Troy & Tare proposal: navigation, interactive graphics, page planner and investment builder.
   Progressive enhancement: every section reads without this file. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const money = n => '$' + Math.round(n).toLocaleString('en-US');

  /* ---------- Generic tabs (role=tablist, arrow keys, Home/End) ---------- */
  function tabs(list, onChange) {
    const items = $$('[role=tab]', list);
    function select(i, focus) {
      items.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = t.getAttribute('aria-controls') && document.getElementById(t.getAttribute('aria-controls'));
        if (panel) { panel.hidden = !on; panel.classList.toggle('is-active', on); }
      });
      if (focus) items[i].focus();
      if (onChange) onChange(i, items[i]);
    }
    items.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false));
      t.addEventListener('keydown', e => {
        const k = e.key; let n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % items.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + items.length) % items.length;
        if (k === 'Home') n = 0;
        if (k === 'End') n = items.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true); }
      });
    });
    return { select, count: items.length, current: () => items.findIndex(t => t.getAttribute('aria-selected') === 'true') };
  }

  /* ---------- 02 Approach journey ---------- */
  const journey = $('[data-journey]');
  if (journey) {
    const play = $('[data-play]', journey);
    const next = $('[data-next]', journey);
    const count = $('.journey-count', journey);
    let timer = null, visible = true;
    const t = tabs($('[role=tablist]', journey), i => { count.textContent = (i + 1) + ' / ' + t.count; });
    function pause() { clearInterval(timer); timer = null; play.textContent = 'Play walkthrough'; play.setAttribute('aria-pressed', 'false'); }
    $$('[role=tab]', journey).forEach(b => b.addEventListener('click', pause));
    next.addEventListener('click', () => { pause(); t.select((t.current() + 1) % t.count, false); });
    play.addEventListener('click', () => {
      if (timer) return pause();
      if (reduce.matches || document.hidden || !visible) return;
      play.textContent = 'Pause walkthrough'; play.setAttribute('aria-pressed', 'true');
      timer = setInterval(() => t.select((t.current() + 1) % t.count, false), 5500);
    });
    const motionPref = () => { if (reduce.matches) pause(); play.disabled = reduce.matches; play.title = reduce.matches ? 'Autoplay is off because reduced motion is on. Use Next step.' : ''; };
    reduce.addEventListener && reduce.addEventListener('change', motionPref);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    journey.addEventListener('keydown', e => { if (e.key === 'Escape') pause(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (!visible) pause(); }, { threshold: .1 }).observe(journey);
    motionPref();
  }

  /* ---------- Story trigger (Amanda full-width disclosure) ---------- */
  $$('.story-trigger').forEach(btn => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
      btn.firstChild.textContent = open ? 'Read the full social plan ' : 'Hide the full social plan ';
    });
  });

  /* ---------- 03 Ad creative viewer ---------- */
  const ads = {
    feed: { src: 'assets/ads/tt-ad-feed.png', w: 540, h: 675, ratio: '4:5', alt: 'Concept feed ad: stacked gold bars, headline The whole price, before the cart, with the line Spot plus premium on every bar and coin, and a See the price button.', concept: 'The whole price, up front', hook: '"The whole price, before the cart." Spot, premium, card or wire.', action: 'See the price, then the Social traffic page', place: 'Instagram and Facebook feeds' },
    reel: { src: 'assets/ads/tt-ad-reel.png', w: 540, h: 960, ratio: '9:16', alt: 'Concept Reel cover: stacks of silver coins, headline Bar or coin? Start here., with gold, silver and platinum tiles and a Get the free guide button.', concept: 'Your first ounce, explained', hook: '"Bar or coin? Start here." A 30-second explainer.', action: 'Get the free guide on the Social traffic page', place: 'Instagram and Facebook Reels' },
    story: { src: 'assets/ads/tt-ad-story.png', w: 540, h: 960, ratio: '9:16', alt: 'Concept Story ad: a fine gold bar, headline Packed plain. Insured. Signed for., with a How we ship button.', concept: 'From our scale to your door', hook: '"Packed plain. Insured. Signed for." The worry, answered.', action: 'How we ship, then the Social traffic page', place: 'Instagram and Facebook Stories; retargeting' }
  };

  const viewer = $('[data-ad-viewer]');
  if (viewer) {
    const img = $('[data-ad-img]', viewer), screen = $('.phone-screen', viewer);
    const set = (k, v) => { const el = $('[data-ad-' + k + ']', viewer); if (el) el.textContent = v; };
    tabs($('[role=tablist]', viewer), (i, tab) => {
      const a = ads[tab.dataset.ad];
      img.src = a.src; img.width = a.w; img.height = a.h; img.alt = a.alt; screen.dataset.ratio = a.ratio;
      set('concept', a.concept); set('hook', a.hook); set('action', a.action); set('place', a.place);
    });
  }

  /* ---------- 04 Search simulator ---------- */
  const searches = [
    { q: 'buy gold bars online', h: 'Gold Bars, Priced From Live Spot | Troy & Tare', d: '1 oz to 10 oz bars. See spot, our premium and the card or wire total before you pay. Insured shipping.', meta: 'Ad group: Gold bars · Lands on the Google traffic page' },
    { q: '1 oz silver coins', h: 'Silver Coins From Spot | One Clear Premium', d: 'Government-minted silver coins with weight and purity on every listing. Card and wire prices side by side.', meta: 'Ad group: Silver · Lands on the Google page with the silver headline' },
    { q: 'platinum bar price', h: 'Platinum Bars | Today’s Price, Shown in Full', d: 'Spot plus premium, locked for 10 minutes at checkout. Packed plain and fully insured to your door.', meta: 'Ad group: Platinum · Lands on the Google page with the platinum headline' },
    { q: 'buy gold with bank wire', h: 'Pay by Wire, See the Lower Total | Troy & Tare', d: 'Card and wire totals shown side by side on every product. Choose how you pay before you check out.', meta: 'Ad group: Payment & trust · Lands on the Google traffic page, payment section' },
    { q: 'is gold a good investment', neg: 'Negative keyword: investment advice, should I buy, forecast', why: 'People asking for financial advice. Troy & Tare sells metal and doesn’t advise, so no ad shows here.', meta: 'Blocked across all ad groups' },
    { q: 'sell gold near me', neg: 'Negative keyword: sell, pawn, cash for gold', why: 'Sellers looking for a buyer. Kept out until Troy & Tare decides to offer buy-back.', meta: 'Blocked across all ad groups' },
    { q: 'gold chain necklace', neg: 'Negative keyword: jewelry, necklace, ring, chain', why: 'Jewelry shoppers. Bullion isn’t what they want.', meta: 'Blocked across all ad groups' }
  ];
  const sim = $('[data-sim]');
  if (sim) {
    const chips = $$('.chip', sim);
    const ad = $('[data-serp-ad]', sim), block = $('[data-serp-block]', sim);
    chips.forEach(chip => chip.addEventListener('click', () => {
      const s = searches[+chip.dataset.q];
      chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
      $('[data-serp-q]', sim).textContent = s.q;
      $('[data-serp-meta]', sim).textContent = s.meta;
      if (s.neg) {
        ad.hidden = true; block.hidden = false;
        $('[data-serp-rule]', sim).textContent = s.neg; $('[data-serp-why]', sim).textContent = s.why;
      } else {
        ad.hidden = false; block.hidden = true;
        $('[data-serp-h]', sim).textContent = s.h; $('[data-serp-d]', sim).textContent = s.d;
      }
    }));
  }

  /* ---------- 05 Design switcher, 07 Timeline rail ---------- */
  const sw = $('[data-switcher] [role=tablist]'); if (sw) tabs(sw);
  const rail = $('[data-rail]'); if (rail) tabs(rail);

  /* ---------- 09 Hotspot tour ---------- */
  const tour = $('[data-tour]');
  if (tour) {
    const all = $$('[data-spot]', tour);
    all.forEach(b => b.addEventListener('click', () => {
      const n = b.dataset.spot;
      all.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.spot === n)));
    }));
  }

  /* ---------- 10 Investment builder (+ 05 planner sync) ---------- */
  const GOOGLE = { none: 0, starter: 400, growth: 800, performance: 1200 };
  const GOOGLE_MAX = { starter: 1000, growth: 2000, performance: 3000 };
  const GOOGLE_NAME = { starter: 'Starter', growth: 'Growth', performance: 'Performance' };
  const META = { none: 0, starter: 300, growth: 600, scale: 900 };
  const META_MAX = { starter: 1000, growth: 2000, scale: 3000 };
  const META_NAME = { starter: 'Starter', growth: 'Growth', scale: 'Scale' };
  const CONTENT = { none: 0, starter: 400, growth: 800, premium: 1200 };
  const CONTENT_NAME = { starter: 'Starter', growth: 'Growth', premium: 'Premium' };
  const websiteCost = p => (p > 0 ? 1500 + Math.max(0, p - 5) * 200 : 0);
  const bundleSaving = (m, c) => (m > 0 && c > 0 ? Math.round(((m + c) * 0.10) / 25) * 25 : 0);

  const g = $('#google-plan'), gs = $('#google-spend'), m = $('#meta-plan'), ms = $('#meta-spend'), c = $('#content-plan');
  const sites = $$('input[name=website]');
  const plannerRadios = $$('input[name=plan-size]');
  const plans = $$('[data-plan]');
  const err = $('#plan-error');
  const sends = $$('[data-send]');
  const planText = $('[data-plan-text]');
  let lastSpend = { g: 500, m: 500 };

  function syncPlanner(pages) {
    const show = pages || 10;
    plans.forEach(p => { p.hidden = +p.dataset.plan !== show; });
    plannerRadios.forEach(r => { r.checked = +r.value === show; });
  }

  function update() {
    if (!g) return;
    const gp = g.value, mp = m.value, cp = c.value;
    const pages = +(sites.find(s => s.checked) || { value: 0 }).value;
    const errors = [];
    // Media fields follow their plan.
    [[gp, gs, 'g'], [mp, ms, 'm']].forEach(([plan, input, k]) => {
      if (plan === 'none') { if (!input.disabled) { lastSpend[k] = input.valueAsNumber || lastSpend[k]; } input.disabled = true; input.value = ''; }
      else if (input.disabled) { input.disabled = false; input.value = lastSpend[k]; }
    });
    let gMedia = 0, mMedia = 0;
    if (gp !== 'none') {
      gMedia = gs.valueAsNumber;
      const bad = !Number.isFinite(gMedia) || gMedia < 500 || gMedia > GOOGLE_MAX[gp] || gMedia % 1;
      gs.setAttribute('aria-invalid', String(!!bad));
      if (bad) errors.push('Set Google media to a whole-dollar amount from $500 to ' + money(GOOGLE_MAX[gp]) + ' for the ' + GOOGLE_NAME[gp] + ' plan, or choose another plan.');
    } else gs.removeAttribute('aria-invalid');
    if (mp !== 'none') {
      mMedia = ms.valueAsNumber;
      const bad = !Number.isFinite(mMedia) || mMedia < 1 || mMedia > META_MAX[mp] || mMedia % 1;
      ms.setAttribute('aria-invalid', String(!!bad));
      if (bad) errors.push('Set Meta media to a whole-dollar amount up to ' + money(META_MAX[mp]) + ' for the ' + META_NAME[mp] + ' plan, or choose another plan.');
    } else ms.removeAttribute('aria-invalid');
    if (gp === 'none' && mp === 'none' && cp === 'none' && pages === 0) errors.push('Choose at least one advertising plan, a content plan or a website to build a plan.');

    const gFee = GOOGLE[gp], mFee = META[mp], cFee = CONTENT[cp];
    const saving = bundleSaving(mFee, cFee);
    const management = gFee + mFee + cFee - saving;
    const media = (gp !== 'none' ? gMedia : 0) + (mp !== 'none' ? mMedia : 0);
    const eligible = gp !== 'none' || mp !== 'none';
    const site = websiteCost(pages);
    const valid = errors.length === 0;

    const set = (k, v) => $$('[data-sum="' + k + '"]').forEach(el => { el.textContent = v; });
    set('google', gFee ? money(gFee) + '/mo' : 'Not selected');
    set('meta', mFee ? money(mFee) + '/mo' : 'Not selected');
    set('content', cFee ? money(cFee) + '/mo' : 'Not selected');
    set('bundle', saving ? '−' + money(saving) + '/mo' : '$0');
    set('media', valid ? money(media) + '/mo' : 'Check budget');
    set('media2', valid ? money(media) : 'your');
    set('pages', eligible ? 'Both included · $0' : 'Not included: select a Google or Meta advertising plan');
    set('website', pages ? pages + ' pages · ' + money(site) : 'Not selected');
    set('management', money(management));
    set('monthly', valid ? money(management + media) : 'pending');
    set('onetime', money(site));
    err.textContent = errors.join(' ');
    syncPlanner(pages);

    const lines = [
      'Troy & Tare · Proposal BW-2026-054',
      'Prepared December 18, 2026 · prices checked against boostworks.agency/pricing December 18, 2026',
      '',
      'Google Ads: ' + (gFee ? GOOGLE_NAME[gp] + ' · ' + money(gFee) + '/month' : 'Not selected'),
      'Meta Ads: ' + (mFee ? META_NAME[mp] + ' · ' + money(mFee) + '/month' : 'Not selected'),
      'Social content: ' + (cFee ? CONTENT_NAME[cp] + ' · ' + money(cFee) + '/month' : 'Not selected'),
      ...(saving ? ['Meta + content bundle saving: −' + money(saving) + '/month'] : []),
      'Monthly management total: ' + money(management) + '/month',
      'Google media: ' + (gp === 'none' ? 'n/a' : (valid ? money(gMedia) + '/month' : 'check budget')),
      'Meta media: ' + (mp === 'none' ? 'n/a' : (valid ? money(mMedia) + '/month' : 'check budget')),
      'Media is paid directly to Google and Meta and is separate from management fees. Budgets shown are placeholders until Troy & Tare sets them.',
      'Monthly planning total (management + media): ' + (valid ? money(management + media) : 'unavailable, review selections'),
      '',
      'Campaign landing pages (Social traffic + Google traffic): ' + (eligible ? 'both included at $0 with the selected Google or Meta advertising plan. They do not count toward website pages.' : 'not included. A Google or Meta advertising plan is required; a website or content plan alone does not qualify.'),
      'Website build: ' + (pages ? pages + ' pages · ' + money(site) + ' one-time (5 pages $1,500 + ' + Math.max(0, pages - 5) + ' × $200)' : 'Not selected'),
      'One-time total: ' + money(site),
      '',
      'Paid directly by Troy & Tare, not in these totals: the Shopify plan, a spot-price app, payment processing and shipping insurance. No Well Platform product is part of this plan.',
      'Final scope, terms and timing are confirmed in the service agreement. This email does not start any service.',
      ...(valid ? [] : ['', 'Needs attention: ' + errors.join(' ')])
    ];
    const text = lines.join('\n');
    if (planText) planText.textContent = text;
    sends.forEach(a => {
      if (valid) {
        a.href = 'mailto:austin@boostworks.agency?subject=' + encodeURIComponent('Troy & Tare campaign plan · BW-2026-054') + '&body=' + encodeURIComponent(text);
        a.removeAttribute('aria-disabled'); a.removeAttribute('aria-describedby');
      } else {
        a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.setAttribute('aria-describedby', 'plan-error');
        a.setAttribute('role', 'link'); a.tabIndex = 0;
      }
    });
  }
  sends.forEach(a => a.addEventListener('click', e => { if (a.getAttribute('aria-disabled') === 'true') { e.preventDefault(); err.scrollIntoView({ block: 'center' }); } }));
  [g, gs, m, ms, c, ...sites].forEach(el => el && ['input', 'change'].forEach(ev => el.addEventListener(ev, update)));
  plannerRadios.forEach(r => r.addEventListener('change', () => {
    if (!r.checked) return;
    const s = sites.find(x => x.value === r.value);
    if (s) { s.checked = true; update(); } else syncPlanner(+r.value);
  }));
  update();
  window.__ttPlan = { update, websiteCost, bundleSaving };

  /* ---------- Reveal ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(r => io.observe(r));
  } else reveals.forEach(r => r.classList.add('revealed'));
  window.addEventListener('beforeprint', () => reveals.forEach(r => r.classList.add('revealed')));

  /* ---------- Desktop scroll-spy + mobile section navigator (v3.6 §2A) ---------- */
  const desktopLinks = $$('.side nav a');
  const allLinks = $$('.side nav a, .mobile-links a');
  const sections = desktopLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const titles = desktopLinks.map(a => a.textContent.replace(/^\s*\d+\s*/, '').trim());
  const nav = $('.mobile-nav');
  const menu = $('details', nav);
  const summary = $('summary', menu);
  const mTitle = $('[data-mobile-title]', nav), mNum = $('[data-mobile-number]', nav);
  const prev = $('[data-mobile-prev]', nav), nextBtn = $('[data-mobile-next]', nav), bar = $('[data-mobile-progress]', nav);
  const mobile = window.matchMedia('(max-width: 900px)');
  let current = -1, queued = false;
  const side = $('.side');

  function adjacent(link, target, label) {
    link.setAttribute('aria-label', label); link.title = label;
    if (target) { link.setAttribute('href', target); link.removeAttribute('aria-disabled'); link.removeAttribute('tabindex'); }
    else { link.removeAttribute('href'); link.setAttribute('aria-disabled', 'true'); link.setAttribute('tabindex', '-1'); }
  }
  function sync() {
    const marker = mobile.matches ? nav.getBoundingClientRect().bottom + 24 : Math.min(180, innerHeight * .25);
    if (!mobile.matches || !menu.open) {
      current = -1;
      sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= marker) current = i; });
    }
    const s = sections[current];
    allLinks.forEach(a => {
      const on = !!s && a.getAttribute('href') === '#' + s.id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    if (side) side.dataset.zone = current >= 8 ? 'bw' : 'client';
    const t = current < 0 ? 'Proposal overview' : titles[current];
    mTitle.textContent = t; mTitle.title = t;
    mNum.textContent = current < 0 ? 'Start · 11 sections' : String(current + 1).padStart(2, '0') + ' / 11';
    adjacent(prev, current < 0 ? null : (current === 0 ? '#top' : '#' + sections[current - 1].id), current < 0 ? 'At the start of the proposal' : (current === 0 ? 'Back to the proposal overview' : 'Previous section: ' + titles[current - 1]));
    adjacent(nextBtn, current < sections.length - 1 ? '#' + sections[current + 1].id : null, current < sections.length - 1 ? 'Next section: ' + titles[current + 1] : 'Last section of the proposal');
    const avail = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (avail > 0 ? Math.max(0, Math.min(1, scrollY / avail)) : 0) + ')';
  }
  const queue = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; sync(); }); };
  const closeMenu = () => { menu.open = false; queue(); };
  $$('.mobile-links a, .mobile-actions a').forEach(a => a.addEventListener('click', e => {
    if (a.getAttribute('aria-disabled') === 'true') { e.preventDefault(); return; }
    closeMenu();
    const target = document.querySelector(a.getAttribute('href'));
    const h = target && (target.id === 'top' ? $('#hero-title') : target.querySelector('h1, h2'));
    if (h) { h.tabIndex = -1; setTimeout(() => h.focus({ preventScroll: true }), 0); }
  }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { e.preventDefault(); closeMenu(); summary.focus(); } });
  menu.addEventListener('toggle', queue);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('hashchange', closeMenu);
  addEventListener('load', queue);
  mobile.addEventListener && mobile.addEventListener('change', closeMenu);
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe($('main'));
  sync();
})();
