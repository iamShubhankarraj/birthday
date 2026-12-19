/* ============================================================
   flower.js — the 22,000-phrase flower
   Every particle is the phrase from config, flown in and
   accumulated onto a bloom buffer; then it breathes & twinkles.
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, $ = PB.$;
  const wrap = $('flowerWrap'), canvas = $('flowerCanvas');
  if (!wrap || !canvas) return;
  const ctx = canvas.getContext('2d');
  const countEl = $('flowerCount'), caption = $('flowerCaption'), replayBtn = $('flowerReplay');
  const CFG = PB.cfg.phool || {};
  const TOTAL = Math.max(100, CFG.count || 22000);
  const PHRASE = PB.t(CFG.phrase || 'Happy Birthday');
  const TAU = Math.PI * 2;

  /* palette: colour + phrase sprite size (CSS px) */
  const COLORS = [
    { hex: '#ffb23e', size: 5.5 }, { hex: '#ffd166', size: 5.5 }, { hex: '#ffe9a8', size: 5.5 }, { hex: '#ff8f2e', size: 5.5 },
    { hex: '#e23a6e', size: 6.0 }, { hex: '#ff5c8c', size: 6.0 }, { hex: '#ff7fa6', size: 6.0 }, { hex: '#ffc2d4', size: 6.0 },
    { hex: '#f04e7c', size: 6.5 }, { hex: '#ff6b8b', size: 6.5 }, { hex: '#ff96a6', size: 6.5 }, { hex: '#ffd0b8', size: 6.5 },
    { hex: '#ff5e86', size: 7.0 }, { hex: '#ff86a8', size: 7.0 }, { hex: '#ffb3c8', size: 7.0 }, { hex: '#ffd6e0', size: 7.0 }, { hex: '#ffd98a', size: 7.0 },
    { hex: '#2f9e6e', size: 6.5 }, { hex: '#3fbf85', size: 6.5 }, { hex: '#6fdb9e', size: 6.5 }, { hex: '#23906a', size: 6.5 },
    { hex: '#2b8a63', size: 6.0 }, { hex: '#3aa676', size: 6.0 }, { hex: '#7ae0a8', size: 6.0 }
  ];
  const TOP_MAX = 4; // colour indices 0..3 belong to the golden centre (top buffer)

  /* ---------------- state ---------------- */
  let W = 0, H = 0, dpr = 1, CX = 0, CY = 0, RAD = 100, S = 1;
  let bufMain, bctx, bufTop, tctx;
  let sprites = [];
  let hx, hy, rot, alpha, col, landT, flyT, sx, sy, bx, by; // typed arrays, sorted by landing time
  let N = 0, lastLanding = 0, maxFly = 1.4;
  const twIdx = [];
  const buckets = COLORS.map(function () { return []; });
  let state = 'idle', started = false, autoTimer = 0;
  let TT = 0, anim = 0, landIdx = 0, hiIdx = 0, shownCount = -1;
  let inView = false, last = performance.now(), pulse = 0, lastTap = 0;

  const reduced = PB.reduced;

  /* ---------------- sprites ---------------- */
  function buildSprites() {
    sprites = COLORS.map(function (c) {
      const fs = c.size * S;
      const cvs = document.createElement('canvas');
      let x = cvs.getContext('2d');
      const font = 'italic 600 ' + fs.toFixed(2) + 'px "Cormorant Garamond", Georgia, "Times New Roman", serif';
      x.font = font;
      const tw = x.measureText(PHRASE).width;
      const pad = 1.5 * S;
      cvs.width = Math.max(2, Math.ceil(tw + pad * 2));
      cvs.height = Math.max(2, Math.ceil(fs * 1.3));
      x = cvs.getContext('2d');
      x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = c.hex;
      x.fillText(PHRASE, cvs.width / 2, cvs.height / 2);
      return cvs;
    });
  }

  /* ---------------- particle geometry ---------------- */
  function layerCounts() {
    const base = [2800, 3600, 5200, 6600, 2200, 1600];
    const sum = 22000, out = [];
    let used = 0, fr = [];
    for (let i = 0; i < base.length; i++) {
      const v = base[i] * TOTAL / sum; const f = Math.floor(v);
      out.push(f); used += f; fr.push([v - f, i]);
    }
    fr.sort(function (a, b) { return b[0] - a[0]; });
    for (let k = 0; used < TOTAL; k++, used++) out[fr[k % fr.length][1]]++;
    return out;
  }

  function buildParticles() {
    const rand = PB.mulberry32(20260214);
    const rnd = function (a, b) { return a + (b - a) * rand(); };
    const pick = function (arr) { return arr[(rand() * arr.length) | 0]; };
    const list = [];
    const cx = CX, cy = CY, R = RAD;
    function push(x, y, rt, a, c, o, f) { list.push({ x: x, y: y, r: rt, a: a, c: c, o: o, f: f }); }
    const cnt = layerCounts();

    /* 1 — golden centre: phyllotaxis spiral (lands first) */
    (function () {
      const n = cnt[0], rMax = 0.235 * R;
      for (let i = 0; i < n; i++) {
        const f = i / n, rr = Math.pow(f, 0.58) * rMax * rnd(0.93, 1.07), ang = i * 2.399963 + rnd(-0.07, 0.07);
        const c = f < 0.3 ? pick([0, 0, 3, 1]) : pick([1, 2, 1, 0, 2]);
        push(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, ang + rnd(-0.1, 0.1), rnd(0.28, 0.6), c, 0.012 + 0.36 * f, rnd(0.55, 1.0));
      }
    })();

    /* petal layers */
    function petalLayer(count, nP, theta0, r0, r1, halfW, o) {
      const axes = [];
      for (let k = 0; k < nP; k++) axes.push(theta0 + (k + rnd(-0.5, 0.5) * 0.24) * TAU / nP);
      for (let i = 0; i < count; i++) {
        const k = i % nP, ax = axes[k];
        let u1, u2; do { u1 = rand() * 2 - 1; u2 = rand() * 2 - 1; } while (u1 * u1 + u2 * u2 > 1);
        const t = u1 * 0.5 + 0.5, v = u2;
        const prof = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), o.pow);
        const rr0 = r0 * rnd(0.93, 1.08), rr1 = r1 * rnd(0.93, 1.09);
        let rr = rr0 + (rr1 - rr0) * t;
        if (o.notch) rr -= (rr1 - rr0) * o.notch * Math.exp(-v * v * 15) * PB.smooth(PB.clamp((t - 0.78) / 0.22, 0, 1));
        rr += R * 0.012 * Math.sin(v * 5 + k * 1.9) * t;
        const side = v * halfW * prof;
        const x = cx + Math.cos(ax) * rr - Math.sin(ax) * side;
        const y = cy + Math.sin(ax) * rr + Math.cos(ax) * side;
        let c = pick(o.cols);
        if ((Math.abs(v) > 0.68 && t > 0.42 && rand() < 0.42) || (t > 0.9 && rand() < 0.5)) c = o.edgeCol;
        const order = o.o0 + (o.o1 - o.o0) * Math.min(1, 0.52 * t + 0.24 * Math.abs(v) + 0.22 * rand() + (k / nP) * 0.07);
        push(x, y, ax + v * (o.twist || 0.3) + rnd(-0.08, 0.08), rnd(o.a0, o.a1), c, order, rnd(0.72, 1.2));
      }
    }
    // inner (6 petals, rose)
    petalLayer(cnt[1], 6, 0.35, 0.09 * R, 0.55 * R, 0.2 * R, { cols: [4, 5, 5, 6, 4, 7], edgeCol: 7, pow: 0.6, notch: 0, o0: 0.13, o1: 0.56, a0: 0.24, a1: 0.52, twist: 0.28 });
    // middle (7 petals, coral-rose)
    petalLayer(cnt[2], 7, 0.12, 0.15 * R, 0.75 * R, 0.225 * R, { cols: [8, 9, 9, 10, 8, 9], edgeCol: 11, pow: 0.68, notch: 0.035, o0: 0.31, o1: 0.8, a0: 0.2, a1: 0.46, twist: 0.34 });
    // outer (8 petals, blush pink with golden rims)
    petalLayer(cnt[3], 8, 0.5, 0.2 * R, 0.92 * R, 0.235 * R, { cols: [12, 13, 13, 14, 12, 15], edgeCol: 16, pow: 0.76, notch: 0.05, o0: 0.5, o1: 0.97, a0: 0.16, a1: 0.4, twist: 0.4 });

    /* leaves (2, below the bloom) */
    (function () {
      const n = cnt[4], axes = [1.13 + rnd(-0.05, 0.05), Math.PI - 1.13 + rnd(-0.05, 0.05)];
      for (let i = 0; i < n; i++) {
        const k = i % 2, ax = axes[k];
        let u1, u2; do { u1 = rand() * 2 - 1; u2 = rand() * 2 - 1; } while (u1 * u1 + u2 * u2 > 1);
        const t = u1 * 0.5 + 0.5, v = u2;
        const prof = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), 0.92);
        const rr0 = 0.2 * R, rr1 = (1.04 + k * 0.05) * R * rnd(0.95, 1.04);
        const rr = rr0 + (rr1 - rr0) * t + R * 0.02 * Math.sin(v * 6 + t * 8) * t;
        const side = v * 0.215 * R * prof;
        const x = cx + Math.cos(ax) * rr - Math.sin(ax) * side;
        const y = cy + Math.sin(ax) * rr + Math.cos(ax) * side;
        let c = pick([17, 18, 18, 20, 17, 19]);
        if (Math.abs(v) > 0.7 && rand() < 0.5) c = 19;
        push(x, y, ax + v * 0.24 + rnd(-0.07, 0.07), rnd(0.2, 0.46), c, 0.4 + 0.52 * Math.min(1, 0.66 * t + 0.2 * Math.abs(v) + 0.14 * rand()), rnd(0.75, 1.2));
      }
    })();

    /* stem (curving down from the bloom) */
    (function () {
      const n = cnt[5];
      for (let i = 0; i < n; i++) {
        const t = rand(), b = rnd(-1, 1);
        const ys = cy + R * (0.3 + t * 0.94);
        const xs = cx + R * (0.03 * Math.sin(t * 3.6 + 0.4) - 0.055 * t);
        const w = R * (0.04 - 0.013 * t);
        const x = xs + b * w * Math.sqrt(1 - 0.5 * b * b * b * b);
        push(x, ys, Math.PI / 2 + b * 0.12 + 0.04 * Math.sin(t * 3 + 1) + rnd(-0.06, 0.06), rnd(0.26, 0.56), pick([21, 22, 22, 23, 21]), 0.5 + 0.44 * ((1 - t) * 0.72 + 0.28 * rand()), rnd(0.6, 1.05));
      }
    })();

    /* sort by landing time */
    for (let i = 0; i < list.length; i++) list[i].lt = Math.max(0.02, Math.pow(list[i].o, 1.04) * 4.7 + rnd(-0.035, 0.035));
    list.sort(function (a, b) { return a.lt - b.lt; });
    N = list.length;
    hx = new Float32Array(N); hy = new Float32Array(N); rot = new Float32Array(N); alpha = new Float32Array(N);
    col = new Uint8Array(N); landT = new Float32Array(N); flyT = new Float32Array(N);
    sx = new Float32Array(N); sy = new Float32Array(N); bx = new Float32Array(N); by = new Float32Array(N);
    lastLanding = 0; maxFly = 0.5;
    for (let i = 0; i < N; i++) {
      const p = list[i];
      hx[i] = p.x; hy[i] = p.y; rot[i] = p.r; alpha[i] = p.a; col[i] = p.c; landT[i] = p.lt; flyT[i] = p.f;
      if (p.lt > lastLanding) lastLanding = p.lt;
      if (p.f > maxFly) maxFly = p.f;
      // where it flies in from: a loose ring swirling around the bloom
      const a = rand() * TAU, d = R * rnd(1.02, 1.8), ex = Math.cos(a) * d * 1.06, ey = Math.sin(a) * d * 0.9 - R * 0.1;
      sx[i] = cx + ex; sy[i] = cy + ey;
      const mx = p.x - sx[i], my = p.y - sy[i], dl = Math.sqrt(mx * mx + my * my) || 1;
      const bend = rnd(0.16, 0.42) * R * (rand() < 0.5 ? -1 : 1);
      bx[i] = (-my / dl) * bend; by[i] = (mx / dl) * bend;
    }
    twIdx.length = 0;
    for (let i = 5; i < N; i += 27) twIdx.push(i);
  }

  /* ---------------- buffers ---------------- */
  function sizeBuffers() {
    const pw = Math.max(2, Math.round(W * S)), ph = Math.max(2, Math.round(H * S));
    bufMain.width = pw; bufMain.height = ph; bufTop.width = pw; bufTop.height = ph;
    bctx = bufMain.getContext('2d'); tctx = bufTop.getContext('2d');
    bctx.setTransform(S, 0, 0, S, 0, 0); tctx.setTransform(S, 0, 0, S, 0, 0);
    bctx.clearRect(0, 0, W, H); tctx.clearRect(0, 0, W, H);
  }

  function drawParticle(i) {
    const c = col[i], spr = sprites[c];
    if (!spr) return;
    const g = c <= TOP_MAX ? tctx : bctx;
    const sw = spr.width / S, sh = spr.height / S;
    g.save();
    g.translate(hx[i], hy[i]); g.rotate(rot[i]);
    g.globalAlpha = alpha[i];
    g.drawImage(spr, -sw, -sh / 2, sw, sh); // anchored at the outer end, text trails inward
    g.restore();
  }
  function drawRange(a, b) { for (let i = a; i < b; i++) drawParticle(i); }

  /* ---------------- counter / caption ---------------- */
  function setCount(n) {
    n = Math.min(TOTAL, Math.max(0, Math.round(n)));
    if (n === shownCount) return;
    shownCount = n;
    if (countEl) countEl.textContent = PB.fmt(n);
  }

  function finish(instant) {
    landIdx = N; TT = lastLanding;
    setCount(N);
    state = 'done';
    wrap.classList.add('bloomed');
    if (caption) caption.classList.add('in');
  }

  /* ---------------- blossom control ---------------- */
  function startBlossom(force) {
    started = true;
    clearTimeout(autoTimer);
    if (W === 0) layout();
    bctx.clearRect(0, 0, W, H); tctx.clearRect(0, 0, W, H);
    TT = 0; landIdx = 0; hiIdx = 0; setCount(0); pulse = 0;
    wrap.classList.remove('bloomed');
    if (caption) caption.classList.remove('in');
    state = 'blooming';
    if (reduced()) { drawRange(0, N); finish(true); }
  }
  function replay() { startBlossom(true); }

  /* ---------------- layout ---------------- */
  function layout() {
    const sz = PB.sizeCanvas(canvas, ctx, 2);
    const nw = sz.w, nh = sz.h, nd = Math.min(2, Math.round(sz.dpr * 100) / 100);
    if (Math.abs(nw - W) < 0.5 && Math.abs(nh - H) < 0.5 && nd === dpr && N > 0) return;
    const prev = state;
    W = nw; H = nh; dpr = PB.dpr(2); S = dpr;
    CX = W * 0.5; CY = H * 0.452; RAD = Math.min(W * 0.4, H * 0.392);
    if (!bufMain) { bufMain = document.createElement('canvas'); bufTop = document.createElement('canvas'); }
    buildSprites();
    sizeBuffers();
    buildParticles();
    if (prev === 'done') { drawRange(0, N); landIdx = N; TT = lastLanding; shownCount = -1; setCount(N); }
    else if (prev === 'blooming') {
      landIdx = 0; hiIdx = 0; TT = 0; setCount(0);
      if (reduced()) { drawRange(0, N); finish(true); }
    }
  }

  /* ---------------- frame loop ---------------- */
  function drawFlyers() {
    for (let c = 0; c < buckets.length; c++) buckets[c].length = 0;
    for (let i = landIdx; i < hiIdx; i++) {
      const launch = landT[i] - flyT[i];
      if (launch > TT) continue;
      buckets[col[i]].push(i);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let c = 0; c < buckets.length; c++) {
      const b = buckets[c];
      if (!b.length) continue;
      ctx.fillStyle = COLORS[c].hex;
      ctx.globalAlpha = 0.82;
      ctx.beginPath();
      for (let j = 0; j < b.length; j++) {
        const i = b[j];
        const q = Math.min(1, (TT - (landT[i] - flyT[i])) / flyT[i]);
        const e = 1 - Math.pow(1 - q, 3);
        const arc = Math.sin(q * Math.PI);
        const x = sx[i] + (hx[i] - sx[i]) * e + bx[i] * arc;
        const y = sy[i] + (hy[i] - sy[i]) * e + by[i] * arc;
        const r = 2.0 - 1.15 * e;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (state === 'idle' || !sprites.length) return;
    const t = anim;
    const prog = state === 'done' ? 1 : Math.min(1, landIdx / Math.max(1, N));
    const soft = reduced() ? 0.8 : 0.75 + 0.25 * Math.sin(t * 1.1) + pulse * 0.6;
    // aura behind the bloom
    const au = ctx.createRadialGradient(CX, CY, RAD * 0.08, CX, CY, RAD * 1.3);
    au.addColorStop(0, 'rgba(255,128,160,' + (0.17 * prog * soft).toFixed(3) + ')');
    au.addColorStop(0.5, 'rgba(196,78,140,' + (0.08 * prog * soft).toFixed(3) + ')');
    au.addColorStop(1, 'rgba(110,40,120,0)');
    ctx.fillStyle = au; ctx.fillRect(0, 0, W, H);

    const rm = reduced();
    const breath = rm ? 1 : 1 + 0.013 * Math.sin(t * 1.35) + 0.004 * Math.sin(t * 2.9);
    const sway = rm ? 0 : Math.sin(t * 0.55) * 0.011;
    ctx.save();
    ctx.translate(CX, CY + (rm ? 0 : Math.sin(t * 1.05) * RAD * 0.006));
    ctx.rotate(sway); ctx.scale(breath, breath); ctx.translate(-CX, -CY);
    if (state === 'done' || landIdx > 0) {
      ctx.drawImage(bufMain, 0, 0, bufMain.width, bufMain.height, 0, 0, W, H);
      ctx.drawImage(bufTop, 0, 0, bufTop.width, bufTop.height, 0, 0, W, H);
    }
    // twinkling shimmer over landed phrases
    if (!rm && landIdx > 0) {
      ctx.globalCompositeOperation = 'lighter';
      for (let j = 0; j < twIdx.length; j++) {
        const i = twIdx[j];
        if (i >= landIdx) break;
        const tw = Math.sin(t * 2.2 + i * 0.618) * Math.sin(t * 0.9 + i * 0.31);
        if (tw < 0.42) continue;
        const k = (tw - 0.42) / 0.58, spr = sprites[col[i]];
        if (!spr) continue;
        const sw = spr.width / S, sh = spr.height / S;
        ctx.save();
        ctx.translate(hx[i], hy[i]); ctx.rotate(rot[i]);
        ctx.scale(1 + 0.05 * k, 1 + 0.05 * k);
        ctx.globalAlpha = Math.min(0.85, (0.3 + 0.45 * k) * (0.75 + 0.5 * pulse));
        ctx.drawImage(spr, -sw, -sh / 2, sw, sh);
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();

    if (state === 'blooming') drawFlyers();

    // a few drifting sparkles once bloomed
    if (!rm && state === 'done') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) {
        const a = i * 2.399 + t * 0.05 * (i % 2 ? 1 : -1), rr = RAD * (1.02 + 0.16 * Math.sin(t * 0.4 + i * 1.7));
        const x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr * 0.92;
        const al = Math.max(0, Math.sin(t * 1.3 + i * 2.1)) * (0.5 + 0.4 * pulse);
        if (al < 0.04) continue;
        ctx.globalAlpha = al; ctx.fillStyle = i % 3 === 0 ? '#ffe2a8' : '#ffb8cc';
        const r = 1.0 + (i % 3) * 0.45;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!inView || document.hidden) return;
    if (W === 0) layout();
    anim += dt;
    if (pulse > 0) pulse = Math.max(0, pulse - dt * 1.6);
    if (state === 'blooming') {
      TT += dt;
      while (landIdx < N && landT[landIdx] <= TT) { drawParticle(landIdx); landIdx++; }
      while (hiIdx < N && landT[hiIdx] - flyT[hiIdx] <= TT) hiIdx++;
      if (landIdx < N) setCount(TOTAL * Math.pow(landIdx / N, 1.08));
      if (landIdx >= N) finish();
    }
    render();
  }

  /* ---------------- boot ---------------- */
  layout();
  PB.observe(wrap, function (e) {
    inView = e.isIntersecting;
    if (inView && !started && state === 'idle') {
      clearTimeout(autoTimer);
      autoTimer = setTimeout(function () { if (state === 'idle') startBlossom(); }, reduced() ? 60 : 380);
    }
  }, { threshold: 0.3 });
  PB.onResize(function () { layout(); });
  if (replayBtn) replayBtn.addEventListener('click', replay);

  // tap the bloom for hearts
  canvas.addEventListener('pointerdown', function (e) {
    if (state !== 'done') return;
    const now = performance.now();
    if (now - lastTap < 240) return;
    lastTap = now; pulse = 1;
    if (PB.fx && PB.fx.spawnHearts) PB.fx.spawnHearts(e.clientX, e.clientY, 3, { dy: 110 + Math.random() * 40, spread: 56, minSize: 15 });
  });
  PB.onReduceChange(function () { if (reduced() && state === 'blooming') { drawRange(landIdx, N); landIdx = N; finish(true); } });
  // once the real display font is ready, redraw sprites (and whatever already landed)
  function refreshFonts() {
    if (W === 0) return;
    const had = landIdx;
    buildSprites(); sizeBuffers();
    if (had > 0 && state !== 'idle') drawRange(0, had);
  }
  if (document.fonts) {
    if (document.fonts.load) {
      Promise.all([
        document.fonts.load('italic 600 20px "Cormorant Garamond"', PHRASE),
        document.fonts.load('600 20px "Cormorant Garamond"', PHRASE)
      ]).then(refreshFonts).catch(function () {});
    }
    if (document.fonts.ready) document.fonts.ready.then(refreshFonts);
  }
  requestAnimationFrame(frame);
})();
