/* ============================================================
   cake.js — royal 3-tier cake, 5 candles, hold-to-blow
   + optional mic blow (opt-in, graceful fallback)
   SVG cake art + canvas flames / halos / sparks / smoke.
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, $ = PB.$, K = PB.cfg.cake || {}, t = PB.t;
  const stage = $('cakeStage'), art = $('cakeArt'), canvas = $('cakeCanvas');
  if (!stage || !art || !canvas) return;
  const ctx = canvas.getContext('2d');
  const blowBtn = $('blowBtn'), blowFill = $('blowFill'), blowLabel = $('blowLabel'), blowHint = $('blowHint');
  const micBtn = $('micBtn'), relightBtn = $('relightBtn'), tuneBtn = $('cakeTuneBtn'), noteEl = $('cakeNote'), wishCard = $('wishCard');
  const TAU = Math.PI * 2;

  /* ============================================================
     1. THE CAKE — hand-built SVG (viewBox 0 0 800 770)
     ============================================================ */
  const CANDLE_DX = [-100, -50, 0, 50, 100];
  const CANDLES = CANDLE_DX.map(function (dx) {
    const f = Math.sqrt(Math.max(0, 1 - (dx / 143) * (dx / 143)));
    const baseY = 268 + 21 * f - 1;
    return { x: 400 + dx, baseY: baseY, topY: baseY - 74, wickY: baseY - 74 - 8 };
  });

  function buildSVG() {
    const rng = PB.mulberry32(20261214);
    const rose = function (x, y, r, deep, mid, hi) {
      const f = function (n) { return n.toFixed(1); };
      return '<g transform="translate(' + x + ' ' + y + ')">' +
        '<circle r="' + f(r) + '" fill="' + deep + '"/>' +
        '<path d="M ' + f(-r * .55) + ' ' + f(-r * .05) + ' a ' + f(r * .56) + ' ' + f(r * .56) + ' 0 1 1 ' + f(r * .5) + ' ' + f(r * .62) + '" fill="none" stroke="' + mid + '" stroke-width="' + f(r * .34) + '" stroke-linecap="round"/>' +
        '<path d="M ' + f(-r * .26) + ' ' + f(r * .1) + ' a ' + f(r * .3) + ' ' + f(r * .3) + ' 0 1 1 ' + f(r * .24) + ' ' + f(r * .34) + '" fill="none" stroke="' + hi + '" stroke-width="' + f(r * .26) + '" stroke-linecap="round"/>' +
        '<circle r="' + f(r * .18) + '" fill="' + hi + '"/></g>';
    };
    const marigold = function (x, y, r, c1, c2) {
      let s = '<g transform="translate(' + x + ' ' + y + ')">';
      for (let i = 0; i < 9; i++) {
        const a = i * TAU / 9, px = Math.cos(a) * r * 0.5, py = Math.sin(a) * r * 0.5;
        s += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="' + (r * .42).toFixed(1) + '" ry="' + (r * .27).toFixed(1) + '" transform="rotate(' + (a * 180 / Math.PI).toFixed(0) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" fill="' + (i % 2 ? c1 : c2) + '"/>';
      }
      s += '<circle r="' + (r * .42).toFixed(1) + '" fill="' + c2 + '"/><circle cx="' + (-r * .12).toFixed(1) + '" cy="' + (-r * .12).toFixed(1) + '" r="' + (r * .16).toFixed(1) + '" fill="#ffeaa8"/></g>';
      return s;
    };
    const leaf = function (x, y, len, rot, fill) {
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + len + '" ry="' + (len * .4).toFixed(1) + '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')" fill="' + fill + '"/>';
    };
    const pearlsRim = function (cx, cy, rx, ry, n, r, fill) {
      let s = '';
      for (let i = 0; i < n; i++) {
        const th = Math.PI * (0.07 + 0.86 * (i / (n - 1)));
        s += '<circle cx="' + (cx + rx * Math.cos(th)).toFixed(1) + '" cy="' + (cy + ry * Math.sin(th) + 1).toFixed(1) + '" r="' + r + '" fill="' + fill + '" stroke="rgba(90,46,50,.38)" stroke-width="1.1"/>';
      }
      return s;
    };
    const shells = function (x0, x1, n, y, r, fill, stroke) {
      let s = '';
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1), x = x0 + (x1 - x0) * k, yy = y - 5 * Math.cos((k - 0.5) * Math.PI) + 5;
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + yy.toFixed(1) + '" r="' + r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.2"/>' +
          '<circle cx="' + (x - r * .25).toFixed(1) + '" cy="' + (yy - r * .25).toFixed(1) + '" r="' + (r * .3).toFixed(1) + '" fill="rgba(255,255,255,.55)"/>';
      }
      return s;
    };
    const swag = function (cx, y0, hw, depth, beads) {
      const x0 = cx - hw, x1 = cx + hw, cy = y0 + depth;
      let s = '<path d="M' + x0 + ' ' + y0 + ' Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y0 + '" fill="none" stroke="url(#gGoldH)" stroke-width="4.2" stroke-linecap="round"/>';
      for (let i = 0; i <= beads; i++) {
        const k = i / beads, x = (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * cx + k * k * x1, y = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * cy + k * k * y0;
        if (i === 0 || i === beads) s += marigold(x.toFixed(1), (y - 2).toFixed(1), 11, '#f6a52f', '#ffc53d');
        else s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (i % 2 ? 4.6 : 3.4) + '" fill="' + (i % 2 ? '#fff3d6' : '#f0c36a') + '" stroke="rgba(90,46,20,.45)" stroke-width="1"/>';
      }
      return s;
    };
    const dripPath = function (xL, xR, y0, base, n, minL, maxL) {
      const step = (xR - xL) / n, yb = y0 + base;
      let d = 'M' + xL + ' ' + y0 + ' A212 30 0 0 0 ' + xR + ' ' + y0 + ' L' + xR + ' ' + yb;
      for (let i = 0; i < n; i++) {
        const xa = xR - i * step, xb = xa - step, xm = (xa + xb) / 2;
        const len = yb + minL + rng() * (maxL - minL);
        const wob = (rng() - 0.5) * step * 0.2;
        d += ' C' + (xa - step * 0.12).toFixed(1) + ' ' + yb + ' ' + (xm + step * 0.26).toFixed(1) + ' ' + (len - 5).toFixed(1) + ' ' + (xm + wob).toFixed(1) + ' ' + len.toFixed(1);
        d += ' C' + (xm - step * 0.26).toFixed(1) + ' ' + (len - 5).toFixed(1) + ' ' + (xb + step * 0.12).toFixed(1) + ' ' + yb + ' ' + xb.toFixed(1) + ' ' + yb;
      }
      return d + ' L' + xL + ' ' + yb + ' Z';
    };

    const defs =
      '<defs>' +
      '<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1cf"/><stop offset=".35" stop-color="#f0cf8c"/><stop offset=".7" stop-color="#c9964a"/><stop offset="1" stop-color="#8a5c24"/></linearGradient>' +
      '<linearGradient id="gGoldH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d5220"/><stop offset=".16" stop-color="#e2b96c"/><stop offset=".4" stop-color="#fff3d6"/><stop offset=".62" stop-color="#e2b96c"/><stop offset=".86" stop-color="#b5823a"/><stop offset="1" stop-color="#6f4a1e"/></linearGradient>' +
      '<linearGradient id="gT1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e1f3a"/><stop offset=".12" stop-color="#a63d5e"/><stop offset=".36" stop-color="#d96a88"/><stop offset=".5" stop-color="#e9839c"/><stop offset=".72" stop-color="#c45072"/><stop offset=".9" stop-color="#93304f"/><stop offset="1" stop-color="#611a32"/></linearGradient>' +
      '<linearGradient id="gT2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c7850"/><stop offset=".12" stop-color="#dcbd94"/><stop offset=".36" stop-color="#fbe9cd"/><stop offset=".5" stop-color="#fff5e2"/><stop offset=".74" stop-color="#ecd1a8"/><stop offset=".92" stop-color="#bd9869"/><stop offset="1" stop-color="#8a6842"/></linearGradient>' +
      '<linearGradient id="gT3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#832a44"/><stop offset=".14" stop-color="#bf4c6c"/><stop offset=".38" stop-color="#ef839c"/><stop offset=".52" stop-color="#f79bb0"/><stop offset=".74" stop-color="#dc6483"/><stop offset=".92" stop-color="#ad3b5c"/><stop offset="1" stop-color="#761f3a"/></linearGradient>' +
      '<linearGradient id="gIcing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2d0b6"/><stop offset=".2" stop-color="#fff9ee"/><stop offset=".5" stop-color="#ffffff"/><stop offset=".8" stop-color="#fbf0dd"/><stop offset="1" stop-color="#d9c4a4"/></linearGradient>' +
      '<linearGradient id="gCandleA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9ab86"/><stop offset=".3" stop-color="#fff4e2"/><stop offset=".62" stop-color="#fbe6cd"/><stop offset="1" stop-color="#b5946e"/></linearGradient>' +
      '<linearGradient id="gCandleB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b98a5a"/><stop offset=".3" stop-color="#ffe8bc"/><stop offset=".62" stop-color="#f7d28e"/><stop offset="1" stop-color="#a27344"/></linearGradient>' +
      '<radialGradient id="gShadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".58"/><stop offset=".6" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb45a" stop-opacity=".22"/><stop offset=".55" stop-color="#ff8a4a" stop-opacity=".08"/><stop offset="1" stop-color="#ff8a4a" stop-opacity="0"/></radialGradient>' +
      '</defs>';

    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 770" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' + defs;
    // soft warm halo + floor shadow
    s += '<ellipse cx="400" cy="430" rx="380" ry="330" fill="url(#gHalo)"/>';
    s += '<ellipse cx="400" cy="700" rx="336" ry="38" fill="url(#gShadow)"/>';

    /* ---------- cake stand ---------- */
    s += '<path d="M376 588 C384 620 360 638 334 660 L466 660 C440 638 416 620 424 588 Z" fill="url(#gGoldH)" stroke="#3d2410" stroke-width="2.4" stroke-linejoin="round"/>';
    s += '<path d="M300 640 C330 632 360 646 400 646 C440 646 470 632 500 640" fill="none" stroke="#fff3d6" stroke-width="4" opacity=".55" stroke-linecap="round"/>';
    s += '<path d="M246 678 C246 656 312 650 400 650 C488 650 554 656 554 678 C554 696 488 706 400 706 C312 706 246 696 246 678 Z" fill="url(#gGoldH)" stroke="#3d2410" stroke-width="2.4"/>';
    s += '<ellipse cx="400" cy="668" rx="112" ry="9" fill="rgba(255,250,232,.34)"/>';
    s += '<ellipse cx="400" cy="596" rx="306" ry="34" fill="url(#gGold)" stroke="#3d2410" stroke-width="2.6"/>';
    s += '<ellipse cx="400" cy="592" rx="290" ry="27" fill="#f9e2b2" opacity=".5"/>';
    s += '<ellipse cx="400" cy="597" rx="300" ry="30" fill="none" stroke="#fff3d6" stroke-width="2" opacity=".5"/>';
    // beads around plate rim
    (function () {
      for (let i = 0; i < 25; i++) {
        const th = Math.PI * (0.08 + 0.84 * i / 24);
        s += '<circle cx="' + (400 + 294 * Math.cos(th)).toFixed(1) + '" cy="' + (597 + 30 * Math.sin(th)).toFixed(1) + '" r="4.4" fill="#fff0cc" stroke="rgba(90,52,18,.5)" stroke-width="1"/>';
      }
    })();

    /* ---------- BOTTOM TIER (rose velvet) ---------- */
    s += '<path d="M120 452 L680 452 L680 554 C680 588 658 594 632 594 L168 594 C142 594 120 588 120 554 Z" fill="url(#gT1)" stroke="#3f1325" stroke-width="2.8"/>';
    s += '<ellipse cx="400" cy="452" rx="280" ry="40" fill="#f2a6b8" stroke="#3f1325" stroke-width="2.8"/>';
    s += '<ellipse cx="400" cy="452" rx="262" ry="32" fill="#fbc9d4" opacity=".5"/>';
    s += '<rect x="121" y="486" width="558" height="18" fill="rgba(56,10,28,.16)"/>';
    // gold ribbon band
    s += '<rect x="120" y="534" width="560" height="15" fill="url(#gGoldH)"/>';
    s += '<line x1="121" y1="535" x2="679" y2="535" stroke="#fff3d6" stroke-width="1.4" opacity=".7"/>';
    s += '<line x1="121" y1="548" x2="679" y2="548" stroke="#4a2c12" stroke-width="1.4" opacity=".6"/>';
    // swags + bead garlands
    s += swag(224, 486, 74, 46, 8) + swag(400, 486, 74, 52, 8) + swag(576, 486, 74, 46, 8);
    // pearls on rim
    s += pearlsRim(400, 452, 276, 37, 27, 4.8, '#fff4e2');
    // piped shells along the base
    s += shells(150, 650, 29, 588, 8.2, '#ffe9dc', 'rgba(90,32,50,.45)');
    // little gold rosettes at swag joints
    s += rose(326, 490, 13, '#8a5a22', '#e2b96c', '#fff0cc') + rose(474, 490, 13, '#8a5a22', '#e2b96c', '#fff0cc');
    // flower clusters at both ends
    s += leaf(168, 570, 30, -38, '#3f7a4a') + leaf(200, 584, 32, 16, '#2f6640') + leaf(150, 590, 24, 62, '#4b8a52');
    s += marigold(150, 580, 15, '#f59a2e', '#ffc53d') + rose(186, 576, 30, '#7a1f38', '#c24563', '#f58aa0') + rose(214, 590, 19, '#832340', '#d0566f', '#ffb0bf') + marigold(238, 578, 12, '#f6a52f', '#ffd166');
    s += leaf(640, 572, 30, 38, '#3f7a4a') + leaf(606, 586, 32, -16, '#2f6640') + leaf(656, 592, 24, -62, '#4b8a52');
    s += marigold(656, 582, 15, '#f59a2e', '#ffc53d') + rose(618, 577, 30, '#7a1f38', '#c24563', '#f58aa0') + rose(590, 591, 19, '#832340', '#d0566f', '#ffb0bf') + marigold(566, 579, 12, '#f6a52f', '#ffd166');

    /* ---------- MIDDLE TIER (ivory vanilla + dripping icing) ---------- */
    s += '<path d="M188 352 L612 352 L612 434 C612 456 596 462 580 462 L220 462 C204 462 188 456 188 434 Z" fill="url(#gT2)" stroke="#4c3218" stroke-width="2.6"/>';
    s += '<rect x="189" y="384" width="422" height="16" fill="rgba(70,44,18,.14)"/>';
    s += '<rect x="188" y="416" width="424" height="13" fill="url(#gGoldH)"/>';
    s += '<line x1="189" y1="417" x2="611" y2="417" stroke="#fff8e6" stroke-width="1.2" opacity=".8"/>';
    s += shells(222, 578, 23, 454, 6.8, '#fff6e6', 'rgba(120,84,44,.4)');
    // top surface + drips
    s += '<ellipse cx="400" cy="352" rx="212" ry="30" fill="#fff8ea" stroke="#4c3218" stroke-width="2.4"/>';
    s += '<path d="' + dripPath(188, 612, 352, 9, 11, 10, 40) + '" fill="url(#gIcing)" stroke="rgba(120,84,44,.5)" stroke-width="1.6" stroke-linejoin="round"/>';
    s += '<path d="M200 356 A212 30 0 0 0 600 356" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="4" stroke-linecap="round" opacity=".7"/>';
    s += rose(240, 440, 20, '#7a1f38', '#c24563', '#f58aa0') + rose(260, 448, 11, '#f59a2e', '#ffc53d', '#ffe6a0');
    s += rose(560, 440, 20, '#7a1f38', '#c24563', '#f58aa0') + rose(540, 448, 11, '#f59a2e', '#ffc53d', '#ffe6a0');
    s += leaf(220, 448, 16, -24, '#3f7a4a') + leaf(580, 448, 16, 24, '#3f7a4a');

    /* ---------- TOP TIER (rose gold) ---------- */
    s += '<path d="M256 268 L544 268 L544 338 C544 360 530 366 514 366 L286 366 C270 366 256 360 256 338 Z" fill="url(#gT3)" stroke="#3f1325" stroke-width="2.6"/>';
    s += '<rect x="257" y="286" width="286" height="12" fill="rgba(56,10,28,.16)"/>';
    s += '<rect x="256" y="324" width="288" height="11" fill="url(#gGoldH)"/>';
    s += shells(274, 526, 17, 358, 5.8, '#ffe6ea', 'rgba(110,36,60,.45)');
    s += '<ellipse cx="400" cy="268" rx="144" ry="22" fill="#ffdbe2" stroke="#3f1325" stroke-width="2.6"/>';
    s += '<ellipse cx="400" cy="268" rx="130" ry="16" fill="#fff0f3" opacity=".65"/>';
    s += pearlsRim(400, 268, 140, 20, 17, 3.9, '#fff8ea');

    /* ---------- 5 CANDLES ---------- */
    for (let i = 0; i < CANDLES.length; i++) {
      const c = CANDLES[i], x = c.x, top = c.topY, base = c.baseY, w = 15;
      const even = i % 2 === 0, stripe = even ? '#e0607c' : '#eab355';
      s += '<g>';
      s += '<ellipse cx="' + x + '" cy="' + (base + 1) + '" rx="13" ry="4.6" fill="rgba(64,16,32,.4)"/>';
      s += '<clipPath id="cclip' + i + '"><rect x="' + (x - w / 2) + '" y="' + top + '" width="' + w + '" height="' + (base - top) + '" rx="6.5"/></clipPath>';
      s += '<rect x="' + (x - w / 2) + '" y="' + top + '" width="' + w + '" height="' + (base - top) + '" rx="6.5" fill="url(#' + (even ? 'gCandleA' : 'gCandleB') + ')"/>';
      s += '<g clip-path="url(#cclip' + i + ')">';
      for (let k = 0; k < 4; k++) {
        const y = top + 13 + k * 16;
        s += '<path d="M' + (x - 8) + ' ' + y + ' Q' + x + ' ' + (y + 9) + ' ' + (x + 8) + ' ' + y + ' L' + (x + 8) + ' ' + (y + 6.5) + ' Q' + x + ' ' + (y + 15.5) + ' ' + (x - 8) + ' ' + (y + 6.5) + ' Z" fill="' + stripe + '"/>';
      }
      s += '</g>';
      s += '<rect x="' + (x - w / 2) + '" y="' + top + '" width="' + w + '" height="' + (base - top) + '" rx="6.5" fill="none" stroke="rgba(70,40,22,.55)" stroke-width="1.3"/>';
      // melted wax lip + drips
      s += '<ellipse cx="' + x + '" cy="' + (top + 2) + '" rx="7.6" ry="3.2" fill="#fff8ec" stroke="rgba(90,54,30,.4)" stroke-width="1"/>';
      s += '<path d="M' + (x - 7) + ' ' + (top + 2) + ' q1 13 3.2 5 q1.2 17 3.4 2 q1.4 10 3.2 0 l-0.4 -7 z" fill="#fff6e8"/>';
      s += '<line x1="' + x + '" y1="' + (top + 1) + '" x2="' + x + '" y2="' + (c.wickY) + '" stroke="#2a1a12" stroke-width="2.6" stroke-linecap="round"/>';
      s += '</g>';
    }
    return s + '</svg>';
  }

  art.innerHTML = buildSVG();

  /* ============================================================
     2. STATE
     ============================================================ */
  const HOLD = 1.9;                                   // seconds of holding for all 5
  const THRESH = [0.2, 0.36, 0.52, 0.68, 0.84];       // extinguish moments along holdT
  const ORDER = [0, 4, 1, 3, 2];                      // outer candles first, centre last
  const lit = [1, 1, 1, 1, 1], flame = [1, 1, 1, 1, 1];
  let outCount = 0, phase = 'lit';
  let holdT = 0, holding = false, blowPower = 0;
  let smoke = [], sparks = [];
  let T = 0, lastNow = performance.now(), sparkNext = 0;
  let W = 0, H = 0, SX = 1, SY = 1, dpr = 1;
  let inView = false, glowShown = -1, fillShown = -1, pulseAt = 0;
  let timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  /* mic */
  let micOn = false, micBusy = false, micStream = null, micCtx = null, micAnalyser = null, micF32 = null, micU8 = null;
  let micBase = 0.02, micCalib = 0, micBlowing = 0, micLabelTxt = '';

  function setNote(txt) { if (noteEl) noteEl.textContent = txt || ''; }

  /* ============================================================
     3. CANVAS
     ============================================================ */
  function layout() {
    const sz = PB.sizeCanvas(canvas, ctx, 2);
    W = sz.w; H = sz.h; dpr = sz.dpr;
    SX = W / 800; SY = H / 770;
  }

  function drawFlame(c, i, f) {
    const x = c.x * SX, y = c.wickY * SY;
    const rm = PB.reduced();
    const fl = rm ? 0.94 + 0.06 * Math.sin(T * 5 + i) : 0.88 + 0.12 * Math.sin(T * 11 + i * 2.1) + 0.06 * Math.sin(T * 23.7 + i * 1.3);
    // the next candle in line gets progressively nervous
    let stress = 0;
    if (outCount < 5 && ORDER[outCount] === i) {
      const lo = outCount ? THRESH[outCount - 1] : 0, hi = THRESH[outCount];
      stress = PB.clamp((holdT - lo) / Math.max(0.001, hi - lo), 0, 1);
    }
    const bend = rm ? 0 : (Math.sin(T * 19 + i * 2.3) * 0.1 + Math.sin(T * 7.3 + i) * 0.06) * (0.7 + blowPower * 2.6) + blowPower * 0.34 * ((i % 2) ? 1 : -0.55);
    const h = (34 + 4 * Math.sin(T * 9 + i)) * SY * f * fl * (1 - 0.24 * blowPower) * (1 - 0.2 * stress * Math.max(0, Math.sin(T * 37 + i)));
    const w = 10.5 * SX * f * (1 + 0.08 * Math.sin(T * 13 + i) + 0.12 * stress * Math.sin(T * 29 + i));

    // halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hr = 86 * SX;
    const hg = ctx.createRadialGradient(x, y - h * 0.55, 0, x, y - h * 0.55, hr);
    hg.addColorStop(0, 'rgba(255,178,88,' + (0.34 * f).toFixed(3) + ')');
    hg.addColorStop(0.45, 'rgba(255,140,60,' + (0.12 * f).toFixed(3) + ')');
    hg.addColorStop(1, 'rgba(255,120,50,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y - h * 0.55, hr, 0, TAU); ctx.fill();
    ctx.restore();

    // outer flame
    const g = ctx.createLinearGradient(0, y, 0, y - h);
    g.addColorStop(0, 'rgba(255,116,40,' + (0.94 * f).toFixed(3) + ')');
    g.addColorStop(0.42, 'rgba(255,178,66,' + (0.97 * f).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,240,176,' + (0.86 * f).toFixed(3) + ')');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + w, y - h * 0.12, x + w * 0.95 + bend * h * 0.25, y - h * 0.52, x + bend * h * 0.45, y - h);
    ctx.bezierCurveTo(x - w * 0.95 + bend * h * 0.25, y - h * 0.52, x - w, y - h * 0.12, x, y);
    ctx.closePath(); ctx.fill();
    // inner core
    ctx.fillStyle = 'rgba(255,250,226,' + (0.92 * f).toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.06);
    ctx.bezierCurveTo(x + w * 0.5, y - h * 0.14, x + w * 0.46 + bend * h * 0.12, y - h * 0.36, x + bend * h * 0.3, y - h * 0.62);
    ctx.bezierCurveTo(x - w * 0.46 + bend * h * 0.12, y - h * 0.36, x - w * 0.5, y - h * 0.14, x, y - h * 0.06);
    ctx.closePath(); ctx.fill();
    // blue base + glowing wick
    ctx.fillStyle = 'rgba(120,170,255,' + (0.5 * f).toFixed(3) + ')';
    ctx.beginPath(); ctx.ellipse(x, y - 0.5, w * 0.52, Math.max(1.2, 3.2 * SY), 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,150,70,' + (0.85 * f).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y + 7 * SY, 2.1 * SX, 0, TAU); ctx.fill();
  }

  function puff(x, y, spread, power) {
    return {
      x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread * 0.5,
      vx: (Math.random() - 0.5) * 20 + (Math.random() < 0.5 ? -1 : 1) * 6, vy: -(16 + Math.random() * 30) * power,
      r: 3.5 + Math.random() * 5, life: 0, max: 1.5 + Math.random() * 1.2, ph: Math.random() * TAU, a: 0.26 + Math.random() * 0.22
    };
  }

  function extinguish(idx, pos) {
    lit[idx] = 0;
    const c = CANDLES[idx], x = c.x * SX, y = c.wickY * SY;
    const n = PB.reduced() ? 7 : 13;
    for (let i = 0; i < n; i++) smoke.push(puff(x, y - 4 * SY, 12 * SX, 1));
    for (let i = 0; i < 4; i++) sparks.push({ x: x, y: y - 3 * SY, vx: (Math.random() - 0.5) * 46, vy: -30 - Math.random() * 46, life: 0, max: 0.45 + Math.random() * 0.4, r: 1 + Math.random() * 1.3 });
    pulseAt = 1;
  }

  function finish() {
    if (phase !== 'lit') return;
    phase = 'blown'; holding = false; micBlowing = 0; blowPower = 0;
    stopMic(true);
    if (blowBtn) { blowBtn.classList.add('hidden'); blowBtn.setAttribute('aria-disabled', 'true'); }
    if (micBtn) micBtn.classList.add('hidden');
    if (noteEl) noteEl.textContent = '';
    if (relightBtn) relightBtn.classList.remove('hidden');
    if (tuneBtn) tuneBtn.classList.remove('hidden');
    if (blowLabel) blowLabel.textContent = t(K.blownLabel || 'Wish poori!');
    if (blowHint) blowHint.textContent = t(K.blownHint || '');
    const r = stage.getBoundingClientRect();
    const cx = r.left + r.width * 0.5, cy = r.top + r.height * 0.24;
    later(function () {
      if (phase !== 'blown') return;
      if (PB.fx && PB.fx.burstConfetti) PB.fx.burstConfetti({ x: cx, y: cy, count: 60, spread: 1.12, power: 1.05 });
    }, 240);
    later(function () { if (phase === 'blown' && PB.fx) PB.fx.spawnHearts(cx - r.width * 0.16, cy + r.height * 0.1, 3, { dy: 120, spread: 84, minSize: 16 }); }, 560);
    later(function () { if (phase === 'blown') { if (wishCard) wishCard.classList.add('show'); } }, 620);
    later(function () { if (phase === 'blown' && PB.fx) PB.fx.spawnHearts(cx + r.width * 0.17, cy + r.height * 0.18, 3, { dy: 130, spread: 92, minSize: 16 }); }, 1250);
  }

  function relight() {
    clearTimers();
    phase = 'lit'; outCount = 0; holdT = 0; holding = false; blowPower = 0; micBlowing = 0;
    for (let i = 0; i < 5; i++) { lit[i] = 1; }
    if (wishCard) wishCard.classList.remove('show');
    if (relightBtn) relightBtn.classList.add('hidden');
    if (tuneBtn) tuneBtn.classList.add('hidden');
    if (blowBtn) { blowBtn.classList.remove('hidden'); blowBtn.removeAttribute('aria-disabled'); }
    if (micBtn) micBtn.classList.remove('hidden');
    if (blowLabel) blowLabel.textContent = t(K.blowLabel || 'Phoonk maro');
    if (blowHint) blowHint.textContent = t(K.blowHint || '');
    setNote('');
    try { if (blowBtn) blowBtn.focus({ preventScroll: true }); } catch (e) {}
  }

  function update(dt) {
    T += dt;
    if (pulseAt > 0) pulseAt = Math.max(0, pulseAt - dt * 2.2);

    /* ---- mic analysis ---- */
    let micWant = 0;
    if (micOn && micAnalyser && phase === 'lit') {
      let rms = 0;
      if (micF32 && micAnalyser.getFloatTimeDomainData) {
        micAnalyser.getFloatTimeDomainData(micF32);
        let sum = 0; for (let i = 0; i < micF32.length; i++) { const v = micF32[i]; sum += v * v; }
        rms = Math.sqrt(sum / micF32.length);
      } else if (micU8) {
        micAnalyser.getByteTimeDomainData(micU8);
        let sum = 0; for (let i = 0; i < micU8.length; i++) { const v = (micU8[i] - 128) / 128; sum += v * v; }
        rms = Math.sqrt(sum / micU8.length);
      }
      if (micCalib > 0) { micBase = Math.max(0.003, micBase * 0.8 + rms * 0.2); micCalib -= dt; }
      const thr = Math.max(0.05, micBase * 3.1 + 0.032);
      const raw = PB.clamp((rms - thr) / 0.11, 0, 1);
      micBlowing += (raw - micBlowing) * Math.min(1, dt * (raw > micBlowing ? 16 : 5.5));
      if (micBlowing < 0.02) micBlowing = 0;
      micWant = micBlowing;
      if (micBlowing > 0.12) holdT += dt * (0.55 + 1.15 * micBlowing) / HOLD;
    }

    /* ---- hold-to-blow ---- */
    const blowingNow = holding || micWant > 0.15;
    if (holding && phase === 'lit') holdT += dt / HOLD;
    if (!blowingNow && phase === 'lit') holdT = Math.max(0, holdT - dt * 0.26);
    holdT = PB.clamp(holdT, 0, 1);
    const target = phase === 'lit' ? Math.max(holding ? 0.72 + 0.28 * (holdT % 1) : 0, micWant) : 0;
    blowPower += (target - blowPower) * Math.min(1, dt * 9);

    if (phase === 'lit') {
      while (outCount < 5 && holdT >= THRESH[outCount]) { extinguish(ORDER[outCount], outCount); outCount++; }
      if (outCount >= 5) finish();
    }

    /* ---- flames ease toward targets ---- */
    const rm = PB.reduced();
    let sum = 0;
    for (let i = 0; i < 5; i++) {
      const tgt = lit[i];
      flame[i] += (tgt - flame[i]) * Math.min(1, dt * (tgt > flame[i] ? 5 : 13));
      if (lit[i] && flame[i] > 0.995) flame[i] = 1;
      if (!lit[i] && flame[i] < 0.012) flame[i] = 0;
      sum += flame[i];
    }

    /* ---- ambient sparks ---- */
    if (!rm && phase === 'lit' && T > sparkNext) {
      sparkNext = T + 0.12 + Math.random() * 0.2;
      const live = [];
      for (let i = 0; i < 5; i++) if (flame[i] > 0.6) live.push(i);
      if (live.length) {
        const c = CANDLES[live[(Math.random() * live.length) | 0]];
        sparks.push({ x: c.x * SX + (Math.random() - 0.5) * 12 * SX, y: (c.wickY - 30) * SY, vx: (Math.random() - 0.5) * 26, vy: -26 - Math.random() * 42, life: 0, max: 0.5 + Math.random() * 0.7, r: 0.7 + Math.random() * 1.2 });
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life += dt; if (p.life >= p.max) { sparks.splice(i, 1); continue; }
      p.vy += 18 * dt; p.vx += Math.sin(T * 6 + p.life * 9) * 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const p = smoke[i];
      p.life += dt; if (p.life >= p.max) { smoke.splice(i, 1); continue; }
      p.vy += (-12 - p.vy) * Math.min(1, dt * 1.2);
      p.vx += Math.sin(T * 1.9 + p.ph) * 16 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.r += dt * (9 + p.r * 0.5);
    }

    /* ---- glow + fill UI ---- */
    const glow = PB.clamp(sum / 5, 0, 1);
    if (Math.abs(glow - glowShown) > 0.012 || (glow === 0 && glowShown !== 0)) {
      glowShown = glow; stage.style.setProperty('--glow', glow.toFixed(3));
    }
    if (blowFill) {
      const fp = Math.round(holdT * 1000) / 10;
      if (fp !== fillShown) { fillShown = fp; blowFill.style.width = fp + '%'; }
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // smoke first (soft, behind the flame tips)
    if (smoke.length) {
      for (let i = 0; i < smoke.length; i++) {
        const p = smoke[i], k = p.life / p.max;
        const a = p.a * Math.pow(1 - k, 1.4) * PB.smooth(Math.min(1, p.life / 0.12));
        if (a < 0.005) continue;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, 'rgba(226,218,236,' + a.toFixed(3) + ')');
        g.addColorStop(0.55, 'rgba(190,182,210,' + (a * 0.55).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(170,160,196,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      }
    }
    // flames
    for (let i = 0; i < 5; i++) {
      if (flame[i] > 0.01) drawFlame(CANDLES[i], i, flame[i]);
    }
    // sparks
    if (sparks.length) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < sparks.length; i++) {
        const p = sparks[i], k = p.life / p.max, a = Math.max(0, 1 - k);
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = k < 0.4 ? '#fff0b8' : '#ffb45a';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + 0.5 * a), 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000)); lastNow = now;
    if (document.hidden) return;
    if (!inView) return;
    if (W === 0) layout();
    update(dt);
    draw();
  }

  /* ============================================================
     4. HOLD-TO-BLOW INPUT
     ============================================================ */
  function startHold(e) {
    if (phase !== 'lit') return;
    if (e && e.type === 'pointerdown') {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { blowBtn.setPointerCapture(e.pointerId); } catch (err) {}
    }
    holding = true;
  }
  function endHold() { holding = false; }

  if (blowBtn) {
    blowBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); startHold(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { blowBtn.addEventListener(ev, endHold); });
    blowBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    blowBtn.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
        e.preventDefault();
        if (!e.repeat) startHold(e);
      }
    });
    blowBtn.addEventListener('keyup', function (e) {
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') { e.preventDefault(); endHold(); }
    });
    blowBtn.addEventListener('blur', endHold);
    // a stray click (e.g. assistive tech) should not do anything odd
    blowBtn.addEventListener('click', function (e) { e.preventDefault(); });
  }
  window.addEventListener('blur', endHold);
  document.addEventListener('visibilitychange', function () { if (document.hidden) endHold(); });

  /* ============================================================
     5. MIC (opt-in only, never automatic)
     ============================================================ */
  const MIC_LABEL = t(K.micLabel || 'Mic se phoonk maro');
  micLabelTxt = MIC_LABEL;
  if (micBtn) {
    micBtn.textContent = MIC_LABEL;
    if (K.micHint) micBtn.title = t(K.micHint);
  }

  async function enableMic() {
    if (micBusy) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setNote(t(K.micUnsupported || K.micDenied || '')); return;
    }
    micBusy = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { stream.getTracks().forEach(function (tr) { tr.stop(); }); throw new Error('nosupport'); }
      const ac = new AC();
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 1024; an.smoothingTimeConstant = 0.3;
      src.connect(an);
      if (ac.state === 'suspended' && ac.resume) { try { await ac.resume(); } catch (e) {} }
      micStream = stream; micCtx = ac; micAnalyser = an; micF32 = null; micU8 = null;
      if (an.getFloatTimeDomainData) micF32 = new Float32Array(an.fftSize); else micU8 = new Uint8Array(an.fftSize);
      micOn = true; micBase = 0.02; micCalib = 0.8; micBlowing = 0;
      micBtn.setAttribute('aria-pressed', 'true');
      setNote(t(K.micOn || ''));
    } catch (err) {
      micOn = false;
      if (micBtn) micBtn.setAttribute('aria-pressed', 'false');
      const nm = err && err.name;
      setNote(t(nm === 'NotFoundError' || nm === 'NotReadableError' || nm === 'SecurityError' || nm === 'nosupport' ? (K.micUnsupported || K.micDenied || '') : (K.micDenied || '')));
    } finally { micBusy = false; }
  }

  function stopMic(silent) {
    if (micStream) { try { micStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {} }
    if (micCtx) { try { if (micCtx.close) micCtx.close(); } catch (e) {} }
    micStream = null; micCtx = null; micAnalyser = null; micF32 = null; micU8 = null;
    const was = micOn;
    micOn = false; micBlowing = 0;
    if (micBtn) micBtn.setAttribute('aria-pressed', 'false');
    if (was && !silent) setNote(t(K.micOff || K.micDenied || ''));
  }

  if (micBtn) {
    micBtn.addEventListener('click', function () {
      if (phase !== 'lit') return;
      if (micOn) stopMic(false); else enableMic();
    });
  }
  if (relightBtn) relightBtn.addEventListener('click', relight);

  /* ============================================================
     6. BOOT
     ============================================================ */
  layout();
  PB.observe(stage, function (e) {
    inView = e.isIntersecting;
    if (inView) layout();
    else { endHold(); }
  }, { threshold: 0.2 });
  PB.onResize(function () { if (W > 0) layout(); });
  PB.onReduceChange(function () { blowPower = 0; });

  // dev hook (handy for QA): PB.cake.blowAll() simulates a completed blow
  PB.cake = {
    state: function () { return { phase: phase, outCount: outCount, holdT: holdT, micOn: micOn }; },
    blowAll: function () { if (phase !== 'lit') return; outCount = 0; const saved = ORDER.slice(); holdT = 0.85; phase = 'lit'; while (outCount < 5 && holdT >= THRESH[outCount]) { extinguish(saved[outCount], outCount); outCount++; } finish(); },
    relight: relight
  };

  requestAnimationFrame(frame);
})();
