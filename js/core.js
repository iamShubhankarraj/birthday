/* ============================================================
   core.js — shared helpers, tokens, loops, visibility
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB = window.PB || {};
  const CFG = window.PB_CONFIG || {};
  PB.cfg = CFG;

  /* ---------- token interpolation ---------- */
  PB.tokens = function () {
    const h = CFG.her || {};
    return {
      callName: h.callName || 'meri pahaadan',
      petName: h.petName || 'meri pahaadan',
      birthday: h.birthday || '[DD Month YYYY]',
      myName: CFG.myName || '[Tumhara naam]'
    };
  };
  PB.t = function (str) {
    if (str == null) return '';
    const tk = PB.tokens();
    return String(str).replace(/\{\{\s*(\w+)\s*\}\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(tk, k) ? tk[k] : m;
    });
  };
  PB.fillTokensInDOM = function (root) {
    (root || document).querySelectorAll('[data-token]').forEach(function (el) {
      el.textContent = PB.t(el.getAttribute('data-token'));
    });
  };

  /* ---------- math & easing ---------- */
  const clamp = PB.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  PB.lerp = function (a, b, t) { return a + (b - a) * t; };
  PB.invLerp = function (a, b, v) { return clamp((v - a) / (b - a), 0, 1); };
  PB.smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  PB.smoother = function (t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
  PB.easeOut = function (t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  PB.easeIn = function (t) { t = clamp(t, 0, 1); return t * t * t; };
  PB.easeInOut = function (t) { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  PB.easeOutBack = function (t) { t = clamp(t, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  PB.mulberry32 = function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  PB.fmt = function (n) { return Math.round(n).toLocaleString('en-IN'); };

  /* ---------- environment ---------- */
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  PB.reduced = function () { return mqReduce.matches; };
  PB.onReduceChange = function (fn) { (mqReduce.addEventListener ? mqReduce.addEventListener('change', fn) : mqReduce.addListener(fn)); };
  PB.isCoarse = function () { return window.matchMedia('(pointer: coarse)').matches; };
  PB.isSmall = function () { return Math.min(window.innerWidth, window.innerHeight) < 700 || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent); };
  PB.quality = function () {
    // adaptive quality factor for particle systems
    return PB.isSmall() ? 0.62 : 1;
  };
  PB.dpr = function (cap) { return Math.min(window.devicePixelRatio || 1, cap || 2); };
  PB.$ = function (id) { return document.getElementById(id); };

  /* ---------- canvas helpers ---------- */
  PB.sizeCanvas = function (canvas, ctx, dprCap) {
    const dpr = PB.dpr(dprCap || 2);
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: w, h: h, dpr: dpr };
  };
  PB.roundRect = function (ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  PB.hexToRgb = function (hex) {
    if (Array.isArray(hex)) return hex;
    let h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  PB.rgba = function (hex, a) {
    const c = PB.hexToRgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  };
  PB.mixHex = function (a, b, t) {
    const A = PB.hexToRgb(a), B = PB.hexToRgb(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  };

  /* ---------- debounced resize ---------- */
  PB.onResize = function (fn, ms) {
    let t = null, lastW = window.innerWidth, lastH = window.innerHeight;
    const run = function (force) {
      const w = window.innerWidth, h = window.innerHeight;
      if (!force && w === lastW && h === lastH) return;
      lastW = w; lastH = h; fn(w, h);
    };
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { run(false); }, ms || 140); });
    window.addEventListener('orientationchange', function () { clearTimeout(t); t = setTimeout(function () { run(false); }, 320); });
    return run;
  };

  /* ---------- visibility helper ---------- */
  PB.observe = function (el, cb, opts) {
    if (!el || !('IntersectionObserver' in window)) { cb({ isIntersecting: true, intersectionRatio: 1 }); return null; }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { cb(e, io); });
    }, opts || { threshold: 0.15 });
    io.observe(el);
    return io;
  };

  /* ---------- random helpers ---------- */
  PB.rand = function (a, b) { return a + Math.random() * (b - a); };
  PB.pick = function (arr) { return arr[(Math.random() * arr.length) | 0]; };

  /* ---------- shared rAF ticker for lightweight consumers ---------- */
  PB.onTick = function (fn) {
    // fn(dt, now); runs every frame; return false to be ignored
    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      fn(dt, now);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };
})();
