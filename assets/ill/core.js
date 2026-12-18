/* Troy & Tare illustration kit: shared runtime (no dependencies, works from file://).
   Components call TTIll.register(name, init); init(root, kit) runs once per [data-ill=name]. */
(function () {
  'use strict';
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: function () {} };
  var registry = {};
  var kit = {
    reduced: function () { return mq.matches; },
    onReducedChange: function (fn) { if (mq.addEventListener) mq.addEventListener('change', function () { fn(mq.matches); }); },
    /* Calls fn(true/false) as the element enters/leaves the viewport. Without IO, reports visible once. */
    onVisible: function (el, fn, opts) {
      if (!('IntersectionObserver' in window)) { fn(true); return function () {}; }
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting, e); }); }, opts || { threshold: 0.15 });
      io.observe(el); return function () { io.disconnect(); };
    },
    /* Scroll progress of el through the viewport, 0 (top edge enters bottom) .. 1 (bottom edge leaves top). rAF-throttled, passive. */
    onScroll: function (el, fn) {
      var ticking = false, active = true;
      function measure() { ticking = false; if (!active) return; var r = el.getBoundingClientRect(), vh = window.innerHeight || 1;
        var p = (vh - r.top) / (vh + r.height); fn(Math.max(0, Math.min(1, p)), r); }
      function req() { if (!ticking) { ticking = true; requestAnimationFrame(measure); } }
      window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req, { passive: true }); req();
      return { stop: function () { active = false; window.removeEventListener('scroll', req); window.removeEventListener('resize', req); }, update: req };
    },
    /* One-shot entrance: adds .ill-armed now and .ill-in when visible (once). */
    enter: function (root) {
      if (mq.matches || !('IntersectionObserver' in window)) return;
      root.classList.add('ill-armed');
      var off = kit.onVisible(root, function (v) { if (v) { root.classList.add('ill-in'); off(); } }, { threshold: 0.2 });
    },
    announce: function (el, text) { if (el && el.textContent !== text) el.textContent = text; },
    clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); },
    money: function (n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  };
  window.TTIll = {
    kit: kit,
    register: function (name, init) { registry[name] = init; if (document.readyState !== 'loading') boot(name); },
    api: {}
  };
  function boot(only) {
    Object.keys(registry).forEach(function (name) {
      if (only && name !== only) return;
      document.querySelectorAll('[data-ill="' + name + '"]').forEach(function (root) {
        if (root.__illReady) return; root.__illReady = true;
        try { root.__ill = registry[name](root, kit) || {}; } catch (e) { if (window.console) console.error('[TTIll ' + name + ']', e); }
      });
    });
  }
  document.addEventListener('DOMContentLoaded', function () { boot(); });
})();
