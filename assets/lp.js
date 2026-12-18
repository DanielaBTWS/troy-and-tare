/* Troy & Tare campaign pages: theme switch, reveals, sample price builder, bar/coin compare, preview forms.
   Everything reads without JS; forms are previews and never send. */
(function () {
  'use strict';
  var d = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var money = function (n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  /* theme: light by default, choice saved */
  var tb = $('[data-theme-toggle]');
  function syncTheme() { if (tb) tb.setAttribute('aria-pressed', d.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); }
  if (tb) tb.addEventListener('click', function () {
    var n = d.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    d.setAttribute('data-theme', n);
    try { localStorage.setItem('tt-theme', n); } catch (e) {}
    syncTheme();
  });
  syncTheme();

  /* one-time reveals */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });
  window.addEventListener('beforeprint', function () { rv.forEach(function (el) { el.classList.add('in'); }); });

  /* sample price builder (Google page) */
  var SPOT = { au: 4000, ag: 50, pt: 1600 };          /* sample spot per troy ounce */
  var PREM = { au: 0.03, ag: 0.09, pt: 0.056 };       /* sample premium as a share of spot */
  var CARD = 0.04;                                     /* sample card surcharge */
  var PRODUCTS = {
    'au-bar-1': { m: 'au', oz: 1, name: '1 oz gold bar' },
    'au-coin-1': { m: 'au', oz: 1, name: '1 oz gold coin', extra: 0.02 },
    'ag-bar-10': { m: 'ag', oz: 10, name: '10 oz silver bar' },
    'ag-coin-1': { m: 'ag', oz: 1, name: '1 oz silver coin', extra: 0.03 },
    'pt-bar-1': { m: 'pt', oz: 1, name: '1 oz platinum bar' }
  };
  var q = $('[data-quote]');
  if (q) {
    var sel = $('#q-product', q), qty = $('#q-qty', q), pay = 'wire';
    var out = function (k, v) { $$('[data-q="' + k + '"]', q).forEach(function (el) { el.textContent = v; }); };
    var live = $('[data-q-live]', q);
    var metalBtns = $$('[data-metal]', q);
    function calc() {
      var p = PRODUCTS[sel.value], n = Math.max(1, Math.min(100, parseInt(qty.value, 10) || 1));
      var spot = SPOT[p.m] * p.oz * n;
      var prem = spot * (PREM[p.m] + (p.extra || 0));
      var sub = spot + prem, fee = pay === 'card' ? sub * CARD : 0, tot = sub + fee;
      out('spot', money(spot)); out('premium', money(prem)); out('fee', pay === 'card' ? money(fee) : '$0.00'); out('total', money(tot));
      out('wire', money(sub)); out('card', money(sub * (1 + CARD)));
      out('label', n + ' × ' + p.name);
      metalBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-metal') === p.m)); });
      if (live) live.textContent = n + ' × ' + p.name + ', paid by ' + (pay === 'card' ? 'card' : 'wire') + ': ' + money(tot) + ' (sample).';
    }
    metalBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-metal');
        var first = Object.keys(PRODUCTS).filter(function (k) { return PRODUCTS[k].m === m; })[0];
        sel.value = first; calc();
      });
    });
    $$('[data-pay]', q).forEach(function (b) {
      b.addEventListener('click', function () {
        pay = b.getAttribute('data-pay');
        $$('[data-pay]', q).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        calc();
      });
    });
    sel.addEventListener('change', calc); qty.addEventListener('input', calc);
    var lockBtn = $('[data-lock]', q), lockMsg = $('[data-lock-msg]', q), timer = null;
    if (lockBtn) lockBtn.addEventListener('click', function () {
      clearInterval(timer);
      var left = 600;
      var tick = function () {
        var m = Math.floor(left / 60), s = left % 60;
        lockMsg.textContent = 'Preview: price held for ' + m + ':' + (s < 10 ? '0' : '') + s + '. At launch, the store holds the price for 10 minutes at checkout.';
        if (left-- <= 0) { clearInterval(timer); lockMsg.textContent = 'Preview: the 10 minutes are up, so the price would refresh from spot.'; }
      };
      tick(); timer = setInterval(tick, 1000);
    });
    calc();
  }

  /* bar or coin (Social page) */
  var cmp = $('[data-compare]');
  if (cmp) {
    var art = $('.cmp-art', cmp);
    $$('[data-cmp]', cmp).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-cmp');
        $$('[data-cmp]', cmp).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $$('[data-cmp-panel]', cmp).forEach(function (p) { p.hidden = p.getAttribute('data-cmp-panel') !== k; });
        art.setAttribute('data-show', k);
      });
    });
  }

  /* preview forms: validate, never send */
  $$('form[data-preview]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('.form-msg', f), bad = null;
      $$('input[required]', f).forEach(function (i) {
        var ok = i.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value.trim()) : i.value.trim() !== '';
        i.setAttribute('aria-invalid', String(!ok));
        if (!ok && !bad) bad = i;
      });
      if (bad) { msg.className = 'form-msg err'; msg.textContent = bad.type === 'email' ? 'Enter an email address like name@example.com.' : 'Fill in ' + (bad.labels && bad.labels[0] ? bad.labels[0].textContent.toLowerCase() : 'this field') + '.'; bad.focus(); return; }
      msg.className = 'form-msg ok';
      msg.textContent = f.getAttribute('data-preview') || 'Preview only: nothing was sent.';
    });
  });
})();

/* 2026-12-18: contrast sections take the opposite theme of the page; headings rise from a mask. */
(function () {
  var d = document.documentElement, cs = [].slice.call(document.querySelectorAll('[data-contrast]'));
  function sync() { var dark = d.getAttribute('data-theme') === 'dark'; cs.forEach(function (s) { s.setAttribute('data-theme', dark ? 'light' : 'dark'); }); }
  sync();
  if ('MutationObserver' in window) new MutationObserver(sync).observe(d, { attributes: true, attributeFilter: ['data-theme'] });
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  var hs = [].slice.call(document.querySelectorAll('main h2, .sec h2'));
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
  hs.forEach(function (h) { if (h.getBoundingClientRect().top > innerHeight) { h.classList.add('lp-h'); io.observe(h); } });
})();
