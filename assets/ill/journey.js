/* Troy & Tare illustration: journey ("From inquiry to the fire"). Needs ill/core.js first.
 *
 * Markup: assets/ill/partials/journey-scroll.html (landing pages) or journey-tabs.html (proposal §02).
 * Root: <figure class="ill ill--journey jr jr--scroll|jr--tabs" data-ill="journey" data-jr-mode="scroll|tabs">
 * One stage (<svg class="jr-svg jr-s{n}">) shows step n; JS only swaps its jr-s{n} class and CSS transitions the art.
 *
 * Page API (root.__ill):
 *   api.mode            'scroll' | 'tabs'
 *   api.count           5
 *   api.step            current step, 1..5 (read-only)
 *   api.go(n)           tabs: select step n. scroll: scroll step n's text to the reading line (smooth unless reduced motion).
 *   api.next(), api.prev()
 * Events: root dispatches 'journey:change' with detail { step } whenever the active step changes.
 *
 * Scroll mode: the stage is pinned (sticky, inside its own grid only) when the viewport is >= 760px wide and >= 600px tall
 * and motion is allowed. The active step is the last one whose top has passed a reading line at 55% of the viewport
 * (rAF-throttled scroll read, so fast scrolls stay correct). Otherwise every step shows its own drawing inline,
 * which plays from the previous state into its own once, when it scrolls into view.
 * Tabs mode: role=tablist with roving tabindex, Arrow/Home/End keys, n / 5 count, Previous/Next. No auto-advance.
 * Without JS both show all five steps, each with its own drawing. Print shows all of them.
 */
(function () {
  'use strict';
  if (!window.TTIll) return;
  var N = 5;

  function setState(svg, n) {
    if (!svg) return;
    for (var i = 0; i <= N; i++) svg.classList.remove('jr-s' + i);
    svg.classList.add('jr-s' + n);
  }

  TTIll.register('journey', function (root, kit) {
    var mode = root.getAttribute('data-jr-mode') === 'tabs' ? 'tabs' : 'scroll';
    var stage = root.querySelector('.jr-stage .jr-svg');
    var railEl = root.querySelector('.jr-rail');
    var hooks = root.querySelectorAll('.jr-hook');
    var live = root.querySelector('.ill__live');
    var cur = 1, shown = false;
    root.classList.add('jr-js');

    function paint() {
      if (shown) setState(stage, cur);
      if (railEl) railEl.style.setProperty('--jr-p', ((cur - 1) / (N - 1)).toFixed(3));
      for (var i = 0; i < hooks.length; i++) hooks[i].classList.toggle('is-on', i < cur);
    }
    function emit() {
      root.dispatchEvent(new CustomEvent('journey:change', { detail: { step: cur } }));
    }

    /* The stage starts empty and draws step 1 when it first comes into view (skipped under reduced motion). */
    function armStage() {
      if (kit.reduced() || !('IntersectionObserver' in window)) { shown = true; paint(); return; }
      setState(stage, 0);
      var off = kit.onVisible(stage.parentNode, function (v) {
        if (!v) return;
        off(); shown = true;
        requestAnimationFrame(function () { requestAnimationFrame(paint); });
      }, { threshold: 0.3 });
    }

    var api = { mode: mode, count: N };
    Object.defineProperty(api, 'step', { get: function () { return cur; } });

    /* ======================= scroll ======================= */
    if (mode === 'scroll') {
      var steps = [].slice.call(root.querySelectorAll('.jr-step'));
      var minis = steps.map(function (s) { return s.querySelector('.jr-mini'); });
      var pinMq = window.matchMedia('(min-width: 760px) and (min-height: 600px)');
      var pinned = false, visible = true, ticking = false, io = null;

      var pick = function () {
        ticking = false;
        if (!pinned || !visible) return;
        var line = (window.innerHeight || 800) * 0.55, n = 1;
        for (var i = 0; i < steps.length; i++) if (steps[i].getBoundingClientRect().top < line) n = i + 1;
        if (n !== cur) { cur = n; mark(); paint(); emit(); }
      };
      var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(pick); } };
      var mark = function () {
        steps.forEach(function (s, i) {
          s.classList.toggle('is-active', i === cur - 1);
          if (i === cur - 1) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
        });
      };

      /* inline drawings: each plays from the previous step into its own, once */
      var armMinis = function () {
        if (io || kit.reduced() || !('IntersectionObserver' in window)) return;
        io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (!e.isIntersecting) return;
            var s = e.target, i = steps.indexOf(s);
            io.unobserve(s); s.classList.add('jr-in');
            setTimeout(function () { setState(minis[i], i + 1); }, 120);
          });
        }, { threshold: 0.35 });
        steps.forEach(function (s, i) {
          var r = s.getBoundingClientRect();
          if (r.top < (window.innerHeight || 800) * 0.9 && r.bottom > 0) return; /* already on screen: leave it drawn */
          s.classList.add('jr-armed'); setState(minis[i], i);
          io.observe(s);
        });
      };
      var finishMinis = function () {
        if (io) { io.disconnect(); io = null; }
        steps.forEach(function (s, i) { s.classList.remove('jr-armed', 'jr-in'); setState(minis[i], i + 1); });
      };

      var layout = function () {
        var want = pinMq.matches && !kit.reduced();
        if (want === pinned && root.classList.contains('jr-laid')) return;
        root.classList.add('jr-laid');
        pinned = want;
        root.classList.toggle('jr-pin', pinned);
        if (pinned) {
          finishMinis();
          if (!shown) armStage();
          mark(); pick(); paint();
          window.addEventListener('scroll', onScroll, { passive: true });
          window.addEventListener('resize', onScroll, { passive: true });
        } else {
          window.removeEventListener('scroll', onScroll);
          window.removeEventListener('resize', onScroll);
          steps.forEach(function (s) { s.classList.remove('is-active'); s.removeAttribute('aria-current'); });
          armMinis();
        }
      };
      kit.onVisible(root, function (v) { visible = v; if (v) onScroll(); }, { threshold: 0 });
      if (pinMq.addEventListener) pinMq.addEventListener('change', layout);
      kit.onReducedChange(function (r) { if (r) finishMinis(); layout(); });
      layout();

      api.go = function (n) {
        n = kit.clamp(Math.round(n) || 1, 1, N);
        var s = steps[n - 1]; if (!s) return;
        var y = s.getBoundingClientRect().top + window.pageYOffset - (pinned ? (window.innerHeight * 0.55 - 40) : 24);
        window.scrollTo({ top: Math.max(0, y), behavior: kit.reduced() ? 'auto' : 'smooth' });
      };
      api.next = function () { api.go(cur + 1); };
      api.prev = function () { api.go(cur - 1); };
      return api;
    }

    /* ======================= tabs ======================= */
    var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var count = root.querySelector('.jr-count');
    var prevB = root.querySelector('.jr-prev');
    var nextB = root.querySelector('.jr-next');
    var titles = panels.map(function (p) { var h = p && p.querySelector('.jr-title'); return h ? h.textContent : ''; });

    function select(n, opts) {
      opts = opts || {};
      n = kit.clamp(n, 1, N);
      var changed = n !== cur;
      cur = n;
      tabs.forEach(function (t, i) {
        var on = i === n - 1;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle('is-done', i < n - 1);
        if (panels[i]) {
          panels[i].hidden = !on;
          if (on && changed) { panels[i].classList.remove('jr-enter'); void panels[i].offsetWidth; panels[i].classList.add('jr-enter'); }
        }
      });
      if (count) count.textContent = n + ' / ' + N;
      prevB.setAttribute('aria-disabled', n === 1 ? 'true' : 'false');
      nextB.setAttribute('aria-disabled', n === N ? 'true' : 'false');
      if (opts.focus) tabs[n - 1].focus();
      if (opts.say) kit.announce(live, 'Step ' + n + ' of ' + N + ': ' + titles[n - 1] + '.');
      paint();
      if (changed) emit();
    }

    root.querySelector('[role="tablist"]').addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement); if (i < 0) return;
      var k = e.key, n = null;
      if (k === 'ArrowRight' || k === 'ArrowDown') n = i === N - 1 ? 1 : i + 2;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') n = i === 0 ? N : i;
      else if (k === 'Home') n = 1;
      else if (k === 'End') n = N;
      if (n === null) return;
      e.preventDefault();
      select(n, { focus: true });
    });
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { select(i + 1); }); });
    prevB.addEventListener('click', function () { if (cur > 1) select(cur - 1, { say: true }); });
    nextB.addEventListener('click', function () { if (cur < N) select(cur + 1, { say: true }); });

    select(1);
    armStage();
    api.go = function (n) { select(Math.round(n) || 1); };
    api.next = function () { select(cur + 1); };
    api.prev = function () { select(cur - 1); };
    return api;
  });
})();
