/* ============================================================
   effects.js — disciplined confetti + gentle tap hearts
   Confetti ONLY via PB.fx.burstConfetti(), hard-cleared in 3s.
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, CFG = PB.cfg;
  const fx = PB.fx = {};

  /* ---------------- CONFETTI ---------------- */
  const cvs = PB.$('fxConfetti');
  const ctx = cvs.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [], running = false, endAt = 0, rafId = 0, last = 0;
  const MAX_LIFE = 2.9;
  const PALETTE = [CFG.colors.gold, CFG.colors.goldSoft, CFG.colors.rose, CFG.colors.blush, CFG.colors.ivory, '#f0b45c', '#d46a8c'];

  function resize() {
    dpr = PB.dpr(2);
    W = window.innerWidth; H = window.innerHeight;
    cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', function () { if (!running) resize(); else { clearTimeout(resize._t); resize._t = setTimeout(resize, 150); } });

  function drawPiece(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, Math.cos(p.tilt + p.age * p.twist));
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    if (p.shape === 0) { // slender ribbon
      ctx.fillRect(-p.r, -p.r * 2.6, p.r * 2, p.r * 5.2);
    } else if (p.shape === 1) { // petal
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.5, p.r * 2.7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else { // soft dot
      ctx.beginPath(); ctx.arc(0, 0, p.r * 1.35, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.04, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age < p.delay) continue;
      const a = p.age - p.delay;
      if (a > MAX_LIFE || now > endAt) { parts.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.dragY, dt * 60);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const fadeStart = MAX_LIFE - 0.75;
      p.alpha = a < 0.08 ? a / 0.08 : (a > fadeStart ? Math.max(0, 1 - (a - fadeStart) / 0.75) : 1);
      drawPiece(p);
    }
    if (parts.length === 0 || now > endAt) { hardStop(); return; }
    rafId = requestAnimationFrame(frame);
  }

  function hardStop() {
    running = false; parts = []; cancelAnimationFrame(rafId); rafId = 0;
    ctx.clearRect(0, 0, W, H);
  }

  /**
   * burstConfetti({ x, y, count, spread, power, drift })
   * x, y in CSS pixels (viewport). Sparse, soft gold/pink colours, cleared within ~3s.
   */
  fx.burstConfetti = function (opts) {
    opts = opts || {};
    if (running) hardStop();
    resize();
    const reduced = PB.reduced();
    const count = Math.min(64, Math.round((opts.count || 48) * (reduced ? 0.35 : 1)));
    const x = PB.clamp(opts.x != null ? opts.x : W / 2, W * 0.12, W * 0.88);
    const y = PB.clamp(opts.y != null ? opts.y : H * 0.4, H * 0.14, H * 0.8);
    const power = (opts.power || 1) * (reduced ? 0.5 : 1);
    const spread = opts.spread || 1;
    const drift = opts.drift != null ? opts.drift : 0.15;
    parts = [];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1 * spread;
      const sp = (180 + Math.random() * 330) * power;
      parts.push({
        x: x + (Math.random() - 0.5) * 26, y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * sp + (Math.random() - 0.5) * 70,
        vy: Math.sin(ang) * sp * (0.75 + Math.random() * 0.35),
        grav: 260 + Math.random() * 120,
        drag: 0.955 + Math.random() * 0.02, dragY: 0.975 + Math.random() * 0.012,
        rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 9 * (0.5 + Math.random()),
        tilt: Math.random() * Math.PI, twist: 4 + Math.random() * 6,
        r: 2 + Math.random() * 2.6,
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        shape: (Math.random() * 3) | 0,
        age: 0, delay: Math.random() * 0.16, alpha: 0
      });
    }
    endAt = performance.now() + 3000;
    running = true; last = performance.now();
    rafId = requestAnimationFrame(frame);
    // safety hard clear
    setTimeout(function () { if (running && performance.now() >= endAt - 40) hardStop(); }, 3010);
  };

  /* ---------------- TAP HEARTS ---------------- */
  const layer = PB.$('heartsLayer');
  const ROMANTIC = ['safar', 'chitthi', 'phool', 'cake', 'closing'];
  let lastHeart = 0, alive = 0;
  const GLYPHS = ['♥', '♥', '♡', '❥', '♥'];
  let downX = 0, downY = 0, downId = null, downValid = false;

  function isBlocked(target) {
    if (!target || !target.closest) return false;
    return !!target.closest('button, a, input, textarea, select, label, .no-hearts, #nav, #top, .journey-ui, .cake-controls, .paper-actions, .flower-counter, .flower-wrap > button');
  }
  function sectionOf(target) {
    for (let i = 0; i < ROMANTIC.length; i++) {
      const sec = PB.$(ROMANTIC[i]);
      if (sec && target.closest('#' + ROMANTIC[i])) return sec;
    }
    return null;
  }

  fx.spawnHearts = function (x, y, n, opts) {
    opts = opts || {};
    if (PB.reduced()) n = Math.min(n, 1);
    n = Math.min(n || 2, 4);
    if (alive >= 18) n = Math.min(n, 1);
    for (let i = 0; i < n; i++) {
      if (alive >= 20) break;
      const h = document.createElement('span');
      h.className = 'tap-heart' + (Math.random() < 0.28 ? ' gold' : '');
      h.textContent = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      const dx = (Math.random() - 0.5) * (opts.spread || 56);
      const dy = (opts.dy || 108) + Math.random() * 44;
      h.style.left = (x + (Math.random() - 0.5) * 24) + 'px';
      h.style.top = (y + (Math.random() - 0.5) * 16) + 'px';
      h.style.fontSize = (opts.minSize || 14) + Math.random() * 7 + 'px';
      h.style.setProperty('--dx', dx.toFixed(1) + 'px');
      h.style.setProperty('--dy', dy.toFixed(1) + 'px');
      h.style.setProperty('--r0', ((Math.random() - 0.5) * 24).toFixed(1) + 'deg');
      h.style.setProperty('--r1', ((Math.random() - 0.5) * 44).toFixed(1) + 'deg');
      h.style.animationDuration = (1.7 + Math.random() * 0.6).toFixed(2) + 's';
      h.style.animationDelay = (i * 0.06).toFixed(2) + 's';
      layer.appendChild(h);
      alive++;
      const done = function () { if (h.parentNode) h.parentNode.removeChild(h); alive = Math.max(0, alive - 1); };
      h.addEventListener('animationend', done, { once: true });
      setTimeout(done, 2800);
    }
  };

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    downId = e.pointerId; downX = e.clientX; downY = e.clientY;
    downValid = !isBlocked(e.target) && !!sectionOf(e.target);
  }, { passive: true });
  document.addEventListener('pointerup', function (e) {
    if (e.pointerId !== downId || !downValid) { downValid = false; return; }
    downValid = false;
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (moved > 14) return;
    if (isBlocked(e.target) || !sectionOf(e.target)) return;
    const now = performance.now();
    if (now - lastHeart < 210) return;
    lastHeart = now;
    fx.spawnHearts(e.clientX, e.clientY, 2 + ((Math.random() * 2) | 0));
  }, { passive: true });
  document.addEventListener('pointercancel', function () { downValid = false; }, { passive: true });
})();
