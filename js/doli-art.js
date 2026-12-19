/* ============================================================
   doli-art.js (part 1) — helpers, doli + bearer rig, bride rig
   Hand-drawn storybook style, Canvas 2D. Scene art follows below.
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, A = PB.doliArt = {};
  A.scenes = {};
  const OUT = '#2c1911';
  const SKIN = ['#bb7c54', '#aa6d48', '#c48c63', '#b17551'];
  const TURBAN = ['#8f2c31', '#c98a2f', '#d25f2a', '#3d6949'];
  const KURTA = ['#f1e3c7', '#e9d6b1', '#f4e8d0', '#e6d2ac'];
  const TAU = Math.PI * 2;
  const lerp = PB.lerp, clamp = PB.clamp, smooth = PB.smooth, smoother = PB.smoother, rgba = PB.rgba;

  function ink(g, lw, col) { g.strokeStyle = col || OUT; g.lineWidth = lw == null ? 0.5 : lw; g.lineJoin = 'round'; g.lineCap = 'round'; }
  function fillStroke(g, fill, stroke, lw) { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { ink(g, lw); g.stroke(); } }
  function circ(g, x, y, r, fill, stroke, lw) { g.beginPath(); g.arc(x, y, r, 0, TAU); fillStroke(g, fill, stroke, lw); }
  function ell(g, x, y, rx, ry, rot, fill, stroke, lw) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); fillStroke(g, fill, stroke, lw); }
  function rrect(g, x, y, w, h, r) { PB.roundRect(g, x, y, w, h, r); }
  function poly(g, pts, fill, stroke, lw) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath(); fillStroke(g, fill, stroke, lw);
  }
  function line(g, x1, y1, x2, y2, w, col) {
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
  }
  function curve(g, pts, w, col) {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i += 2) g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  }
  function glow(g, x, y, r, color, a) {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, rgba(color, a)); rg.addColorStop(0.45, rgba(color, a * 0.45)); rg.addColorStop(1, rgba(color, 0));
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rg;
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  }
  function vgrad(g, y0, y1, stops) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    return gr;
  }
  function seg(g, a, b) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }

  /* ============================================================
     DOLI + BEARERS RIG  (all coordinates in "units"; 1u = H/100 * scale)
     ============================================================ */
  function drawPoles(g, env) {
    const gr = g.createLinearGradient(0, -2.2, 0, 2.2);
    gr.addColorStop(0, '#a06b3c'); gr.addColorStop(0.45, '#7a4a26'); gr.addColorStop(1, '#4f2c15');
    rrect(g, -44, -1.9, 88, 3.7, 1.8); fillStroke(g, gr, OUT, 0.55);
    line(g, -42, -1.2, 42, -1.2, 0.45, 'rgba(255,214,150,.45)');
    // gold bands + carved finials
    [-39, -30, 30, 39].forEach(function (x) {
      rrect(g, x - 1.1, -2.35, 2.2, 4.6, 0.9); fillStroke(g, '#e2b25a', OUT, 0.4);
      line(g, x - 0.3, -1.9, x - 0.3, 1.9, 0.35, 'rgba(255,240,200,.65)');
    });
    [-45.2, 45.2].forEach(function (x, i) {
      const s = i ? 1 : -1;
      circ(g, x, 0, 2.1, '#e2b25a', OUT, 0.5);
      circ(g, x + s * 1.7, -1.9, 1.3, '#f0c874', OUT, 0.45);
      circ(g, x + s * 1.4, 1.8, 1.1, '#c9964a', OUT, 0.4);
    });
  }

  function drawDoliBody(g, env) {
    const P = env.pose, T = P.T;
    const amp = P.walkAmp, ph = P.walk;
    const flick = 0.82 + 0.18 * Math.sin(T * 11 + Math.sin(T * 5.3) * 2);
    // ---------- glow halo from lantern (drawn first, behind everything) ----------
    const lg = clamp(P.glow, 0, 1.2);
    if (lg > 0.03) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const lx = 18.5, ly = -10.5;
      const r = 15 + 13 * lg + Math.sin(T * 9) * 1.2;
      const rg = g.createRadialGradient(lx, ly, 0, lx, ly, r);
      rg.addColorStop(0, 'rgba(255,214,140,' + (0.55 * lg * flick).toFixed(3) + ')');
      rg.addColorStop(0.35, 'rgba(255,160,70,' + (0.28 * lg * flick).toFixed(3) + ')');
      rg.addColorStop(1, 'rgba(255,140,50,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(lx, ly, r, 0, TAU); g.fill();
      g.restore();
    }
    // ---------- poles ----------
    drawPoles(g, env);

    // ---------- body silhouette ----------
    g.save();
    g.beginPath();
    g.moveTo(-12.6, -2.3);
    g.lineTo(-12.6, -19.6);
    g.bezierCurveTo(-12.2, -24.8, -6.4, -28.6, 0, -29.9);
    g.bezierCurveTo(6.4, -28.6, 12.2, -24.8, 12.6, -19.6);
    g.lineTo(12.6, -2.3);
    g.quadraticCurveTo(0, 0.6, -12.6, -2.3);
    g.closePath();
    const bg = g.createLinearGradient(-13, -30, 13, -2);
    bg.addColorStop(0, '#961f3b'); bg.addColorStop(0.45, '#7a1730'); bg.addColorStop(1, '#4a0c1f');
    fillStroke(g, bg, OUT, 0.65);
    // gold border trims
    g.save(); g.clip();
    // dome ribs
    curve(g, [-9, -22.5, -5.2, -26.6, 0, -28.9], 0.75, 'rgba(240,196,110,.85)');
    curve(g, [9, -22.5, 5.2, -26.6, 0, -28.9], 0.75, 'rgba(240,196,110,.85)');
    curve(g, [-4.5, -23, -2, -27.2, 0, -28.9], 0.45, 'rgba(255,225,160,.55)');
    curve(g, [4.5, -23, 2, -27.2, 0, -28.9], 0.45, 'rgba(255,225,160,.55)');
    // side pillar ornaments
    [-10.6, 10.6].forEach(function (x) {
      g.fillStyle = 'rgba(232,185,92,.9)'; g.fillRect(x - 0.8, -20, 1.6, 17.5);
      g.fillStyle = 'rgba(255,236,190,.55)'; g.fillRect(x - 0.8, -20, 0.5, 17.5);
      for (let y = -18; y < -4; y += 3.4) circ(g, x, y, 0.55, '#70132a');
    });
    // lower gold band + repeating motifs
    g.fillStyle = '#d8a64f'; g.fillRect(-13, -5.4, 26, 1.3);
    g.fillStyle = '#b9863c'; g.fillRect(-13, -2.6, 26, 1.0);
    for (let x = -11; x <= 11; x += 2.75) {
      g.beginPath(); g.moveTo(x, -3.2); g.lineTo(x + 0.9, -4.2); g.lineTo(x + 1.8, -3.2); g.lineTo(x + 0.9, -2.3); g.closePath();
      g.fillStyle = 'rgba(255,224,160,.75)'; g.fill();
    }
    g.restore();

    // ---------- scalloped valance (roof fringe) ----------
    const valY = -20.4;
    for (let i = 0; i < 9; i++) {
      const cx = -11.2 + i * 2.8;
      g.beginPath(); g.arc(cx, valY, 1.45, 0, Math.PI);
      g.fillStyle = i % 2 ? '#e2b25a' : '#9c2440'; fillStroke(g, null, OUT, 0.35);
      if (i % 2 === 0) circ(g, cx, valY + 1.25, 0.45, '#ffe2a0');
    }
    line(g, -12.6, valY, 12.6, valY, 1.0, '#e2b25a');

    // ---------- finial (kalash) ----------
    line(g, 0, -29.7, 0, -33.4, 0.9, '#e2b25a');
    circ(g, 0, -31.2, 1.7, '#f0c874', OUT, 0.45);
    circ(g, 0, -34.0, 0.95, '#ffe2a0', OUT, 0.4);
    g.beginPath(); g.moveTo(0, -34.8); g.lineTo(0, -37.2); g.strokeStyle = '#f0c874'; g.lineWidth = 0.55; g.stroke();
    // tiny fluttering pennant
    g.beginPath(); g.moveTo(0.2, -36.8); g.quadraticCurveTo(2.4, -36.6 + Math.sin(T * 6) * 0.5, 4.2, -35.9 + Math.sin(T * 6 + 1) * 0.5); g.quadraticCurveTo(2.2, -35.2, 0.2, -35.3); g.closePath();
    fillStroke(g, '#f0b84a', OUT, 0.3);

    // ---------- window: interior + her ----------
    const winTop = -21.6, winBot = -5.6, winHalf = 6.9;
    g.save();
    g.beginPath();
    g.moveTo(-winHalf, winBot); g.lineTo(-winHalf, winTop + 4.6);
    g.quadraticCurveTo(-winHalf, winTop, 0, winTop - 0.9);
    g.quadraticCurveTo(winHalf, winTop, winHalf, winTop + 4.6);
    g.lineTo(winHalf, winBot); g.closePath();
    const ig = g.createLinearGradient(0, winTop, 0, winBot);
    ig.addColorStop(0, '#3c1427'); ig.addColorStop(1, '#1d0a17');
    g.fillStyle = ig; g.fill();
    g.save(); g.clip();
    drawHerInside(g, env, T, amp, ph);
    g.restore();
    // gold window arch frame
    ink(g, 0.95, '#e2b25a'); g.stroke();
    g.restore();
    // inner shadow line
    ink(g, 0.4, 'rgba(44,25,17,.7)');
    g.beginPath(); g.moveTo(-winHalf - 0.9, winBot); g.lineTo(-winHalf - 0.9, winTop + 4.6);
    g.quadraticCurveTo(-winHalf - 0.9, winTop - 0.9, 0, winTop - 1.9);
    g.quadraticCurveTo(winHalf + 0.9, winTop - 0.9, winHalf + 0.9, winTop + 4.6);
    g.lineTo(winHalf + 0.9, winBot); g.stroke();

    // ---------- curtains (partly open, fully open at arrival) ----------
    const open = 0.5 + 0.32 * (P.curtain || 0) + 0.1 * (P.wave || 0) * 0.3;
    const cw = 4.4 * (1 - 0.72 * open);
    [-1, 1].forEach(function (s) {
      g.save();
      g.beginPath();
      g.moveTo(s * (winHalf + 0.4), winTop + 1.2);
      g.quadraticCurveTo(s * (winHalf - cw * 1.5), winTop + 7, s * (winHalf - cw), winBot + 0.2);
      g.lineTo(s * (winHalf + 0.4), winBot + 0.2); g.closePath();
      const cg = g.createLinearGradient(s * winHalf, 0, s * (winHalf - cw), 0);
      cg.addColorStop(0, '#8f1e3a'); cg.addColorStop(0.6, '#c0405a'); cg.addColorStop(1, '#e0738a');
      fillStroke(g, cg, OUT, 0.4);
      ink(g, 0.5, 'rgba(240,196,110,.85)');
      g.beginPath(); g.moveTo(s * (winHalf - cw + 0.35), winTop + 3); g.quadraticCurveTo(s * (winHalf - cw * 1.2), winTop + 8, s * (winHalf - cw + 0.35), winBot - 0.2); g.stroke();
      g.restore();
      // curtain tie tassel
      g.save(); g.translate(s * (winHalf - cw - 0.15), -10.2); g.rotate(Math.sin(T * 2.4 + ph) * 0.16 + s * 0.1);
      line(g, 0, 0, 0, 2.4, 0.4, '#e2b25a'); circ(g, 0, 0.5, 0.6, '#f0c874', OUT, 0.3);
      poly(g, [[-0.7, 2.2], [0.7, 2.2], [0.35, 4.4], [-0.35, 4.4]], '#b32642', OUT, 0.3);
      g.restore();
    });

    // ---------- marigold garland swag across the base ----------
    drawGarlandSwag(g, -12.2, -5.0, 12.2, -5.0, 5.6, 22, T, 0.5 + amp * 0.5);
    // roof-edge marigold string
    drawGarlandSwag(g, -11.8, -21.2, 11.8, -21.2, 2.4, 20, T + 2, 0.4 + amp * 0.5);

    // ---------- corner tassels ----------
    [-12.2, 12.2].forEach(function (x, i) {
      g.save();
      g.translate(x, -19.4);
      g.rotate(-Math.sin(ph + 0.5) * 0.32 * amp - Math.sin(ph * 2 + i) * 0.08 * amp + Math.sin(T * 1.3 + i) * 0.04);
      line(g, 0, 0, 0, 4.4, 0.45, '#e2b25a');
      circ(g, 0, 4.6, 0.85, '#f0c874', OUT, 0.3);
      g.beginPath(); g.moveTo(-1.0, 5.2); g.quadraticCurveTo(-1.3, 8.2, 0, 9.6); g.quadraticCurveTo(1.3, 8.2, 1.0, 5.2); g.closePath();
      fillStroke(g, i ? '#c22f4b' : '#e2a23a', OUT, 0.35);
      line(g, -0.3, 6.2, -0.2, 8.8, 0.3, 'rgba(255,230,170,.6)');
      line(g, 0.25, 6.2, 0.25, 8.8, 0.3, 'rgba(255,230,170,.6)');
      g.restore();
    });

    // ---------- hanging lantern (swings opposite to sway) ----------
    g.save();
    // bracket
    curve(g, [9.6, -23.4, 14.6, -29.6, 19.2, -26.6], 1.15, OUT);
    curve(g, [9.6, -23.4, 14.6, -29.6, 19.2, -26.6], 0.7, '#d8a64f');
    circ(g, 19.2, -26.4, 0.9, '#f0c874', OUT, 0.35);
    g.translate(19.2, -25.6);
    const swing = -Math.sin(ph + 0.5) * 0.34 * amp + Math.sin(ph * 2 + 0.9) * 0.1 * amp - Math.sin(P.T * 0.9) * 0.035 + Math.sin(P.T * 7.3) * 0.02 * lg;
    g.rotate(swing);
    // chain
    line(g, 0, 0, 0, 8.6, 0.55, '#c9964a');
    for (let y = 1.2; y < 8.4; y += 1.7) circ(g, 0, y, 0.55, '#f0c874', OUT, 0.28);
    // lantern body
    g.translate(0, 13.4);
    // top dome
    g.beginPath(); g.moveTo(-3.0, -3.2); g.quadraticCurveTo(-2.4, -5.9, 0, -6.1); g.quadraticCurveTo(2.4, -5.9, 3.0, -3.2); g.closePath();
    fillStroke(g, '#c9964a', OUT, 0.45);
    circ(g, 0, -6.5, 0.8, '#f0c874', OUT, 0.3);
    // glass cage
    rrect(g, -2.7, -3.2, 5.4, 6.6, 1.3);
    const glass = g.createLinearGradient(0, -3.2, 0, 3.4);
    if (lg > 0.05) { glass.addColorStop(0, '#fff0c0'); glass.addColorStop(0.5, '#ffc45e'); glass.addColorStop(1, '#e8852f'); }
    else { glass.addColorStop(0, '#d9e6ea'); glass.addColorStop(1, '#93a9b6'); }
    fillStroke(g, glass, OUT, 0.45);
    // inner flame
    if (lg > 0.05) {
      g.save(); g.globalAlpha = Math.min(1, 0.35 + lg * 0.75);
      g.beginPath(); g.moveTo(0, -1.9 + Math.sin(T * 12) * 0.2); g.quadraticCurveTo(1.35, 0.3, 0, 1.9); g.quadraticCurveTo(-1.35, 0.3, 0, -1.9);
      g.fillStyle = '#fff7d8'; g.fill(); g.restore();
    }
    // cage bars + base
    [-1.5, 1.5].forEach(function (x) { line(g, x, -3.2, x, 3.4, 0.5, '#c9964a'); });
    line(g, -2.7, 0.1, 2.7, 0.1, 0.4, 'rgba(201,150,74,.85)');
    rrect(g, -3.1, 3.3, 6.2, 1.4, 0.6); fillStroke(g, '#c9964a', OUT, 0.4);
    line(g, 0, 4.7, 0, 6.6, 0.45, '#c9964a');
    poly(g, [[-0.9, 6.4], [0.9, 6.4], [0.45, 9.0], [-0.45, 9.0]], '#b32642', OUT, 0.3);
    g.restore();
    g.restore(); // body save
  }

  function drawGarlandSwag(g, x1, y1, x2, y2, sag, n, T, swayAmp) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      let x = u * u * x1 + 2 * u * t * mx + t * t * x2;
      let y = u * u * y1 + 2 * u * t * my + t * t * y2;
      const sw = Math.sin(T * 2.2 + i * 0.7) * 0.35 * swayAmp * Math.sin(t * Math.PI);
      x += sw; y += Math.abs(sw) * 0.25;
      const r = 0.86 - 0.14 * Math.abs(t - 0.5) * 2;
      if (i % 3 === 1) { ell(g, x - 0.6, y - 0.8, 1.0, 0.5, -0.6, '#4f8a45', OUT, 0.25); ell(g, x + 0.7, y + 0.2, 0.95, 0.45, 0.5, '#3f773c', OUT, 0.25); }
      circ(g, x, y, r, i % 2 ? '#f6a52f' : '#ffc53d', OUT, 0.32);
      circ(g, x - 0.25, y - 0.28, r * 0.36, 'rgba(255,246,200,.65)');
    }
  }

  function drawHerInside(g, env, T, amp, ph) {
    const P = env.pose;
    const wave = P.wave || 0;
    const peek = 0.5 + 0.5 * Math.sin(T * 0.55 + 0.8);
    const bob = Math.sin(ph * 2 + 0.4) * 0.3 * amp + Math.sin(T * 1.4) * 0.12;
    const tilt = Math.sin(T * 1.3) * 0.045 + wave * 0.07 + 0.03;
    g.save();
    g.translate(peek * 0.55 + wave * 0.45, -11.2 + bob);
    g.rotate(tilt);
    // dupatta / shoulders
    g.beginPath();
    g.moveTo(-6.4, 5.8); g.quadraticCurveTo(-6.2, 0.8, -3.2, -0.3);
    g.quadraticCurveTo(0, -1.4, 3.2, -0.3); g.quadraticCurveTo(6.2, 0.8, 6.4, 5.8); g.closePath();
    const dg = g.createLinearGradient(-6, -1, 6, 6);
    dg.addColorStop(0, '#ee6d8c'); dg.addColorStop(0.55, '#cf3f63'); dg.addColorStop(1, '#9c2545');
    fillStroke(g, dg, OUT, 0.4);
    // pallu flowing on the left
    g.beginPath();
    g.moveTo(-5.6, 0.4); g.quadraticCurveTo(-8.2 - Math.sin(T * 2.1) * 0.7, 2.6, -7.0 - Math.sin(T * 2.1 + 0.8) * 0.9, 6.4);
    g.lineTo(-4.4, 5.8); g.quadraticCurveTo(-4.6, 2.6, -3.4, 0.4); g.closePath();
    fillStroke(g, '#b83257', OUT, 0.35);
    // gold dupatta border
    curve(g, [-6.1, 5.4, -3.2, -0.2, 0, -1.0], 0.55, '#f0c874');
    curve(g, [6.1, 5.4, 3.2, -0.2, 0, -1.0], 0.55, '#f0c874');
    // hair back
    circ(g, -0.2, -4.4, 3.7, '#1c1116');
    // face
    ell(g, 0.35, -4.1, 2.75, 3.15, 0, '#e0a780', OUT, 0.42);
    // neck
    rrect(g, -0.9, -1.7, 2.3, 2.6, 0.8); fillStroke(g, '#d1966f', OUT, 0.35);
    // dupatta hood over head
    g.beginPath();
    g.moveTo(-3.9, -2.7); g.quadraticCurveTo(-4.4, -7.8, -0.6, -8.8);
    g.quadraticCurveTo(3.6, -9.2, 4.2, -5.6); g.quadraticCurveTo(3.4, -7.0, 1.3, -7.0);
    g.quadraticCurveTo(-2.0, -6.6, -2.5, -2.4); g.closePath();
    const hg = g.createLinearGradient(-4, -9, 4, -2);
    hg.addColorStop(0, '#f4859f'); hg.addColorStop(1, '#cf3f63');
    fillStroke(g, hg, OUT, 0.42);
    curve(g, [-3.3, -2.9, -3.7, -7.0, -0.5, -7.9], 0.5, '#f6d489');
    // hair parting
    curve(g, [0.2, -7.1, 0.8, -6.0, 0.6, -4.9], 0.6, '#201318');
    // maang tikka
    circ(g, 0.75, -6.1, 0.62, '#f6d489', OUT, 0.25);
    circ(g, 0.75, -6.1, 0.25, '#d2344f');
    // eyes (blink every ~4s)
    const blink = (T % 4.2) > 4.05 ? 0.15 : 1;
    ell(g, 1.55, -4.75, 0.5, 0.36 * blink, 0, '#2a1712');
    ell(g, -0.85, -4.7, 0.46, 0.34 * blink, 0, '#2a1712');
    curve(g, [0.95, -5.5, 1.5, -5.8, 2.05, -5.45], 0.32, '#3a2018');
    curve(g, [-1.4, -5.42, -0.85, -5.7, -0.32, -5.42], 0.32, '#3a2018');
    // nose + lips + cheek
    curve(g, [0.55, -4.1, 0.95, -3.3, 0.35, -3.15], 0.3, '#a56848');
    curve(g, [0.0, -2.2, 0.5, -1.85, 1.05, -2.25], 0.52, '#b83a50');
    circ(g, -1.05, -3.3, 0.55, 'rgba(240,140,130,.35)');
    circ(g, 2.0, -3.4, 0.5, 'rgba(240,140,130,.32)');
    // jhumka
    line(g, -2.25, -3.3, -2.25, -2.3, 0.28, '#e2b25a');
    circ(g, -2.25, -1.9, 0.62, '#f6d489', OUT, 0.22);
    // waving hand
    if (wave > 0.02) {
      g.save();
      g.translate(4.9, 2.4);
      g.rotate(-1.85 + Math.sin(T * 9) * 0.5 * wave);
      rrect(g, -0.8, -3.6, 1.7, 4.2, 0.8); fillStroke(g, '#e6b089', OUT, 0.35);
      circ(g, 0, -4.0, 1.05, '#ebba94', OUT, 0.35);
      // bangles
      line(g, -0.75, -0.5, 0.85, -0.5, 0.45, '#f6d489');
      line(g, -0.75, 0.1, 0.85, 0.1, 0.45, '#d2344f');
      g.restore();
    }
    g.restore();
  }

  /* ---------------- bearer ---------------- */
  function legGeom(ph, amp, pace, lower) {
    const swing = 0.58 * amp * Math.min(1.08, pace);
    const thigh = Math.sin(ph) * swing + 0.06 + 0.34 * lower;
    const flex = 0.1 + Math.max(0, -Math.cos(ph + 0.3)) * 0.95 * amp * Math.min(1.08, pace) + 1.55 * lower;
    const L = 9.4;
    const kx = Math.sin(thigh) * L, ky = Math.cos(thigh) * L;
    const sa = thigh - flex;
    const fx = kx + Math.sin(sa) * L, fy = ky + Math.cos(sa) * L;
    return { kx: kx, ky: ky, fx: fx, fy: fy, sa: sa };
  }

  function drawBearer(g, X, idx, env, poleY, scale, yOff, isFar) {
    const P = env.pose, T = P.T, amp = P.walkAmp, ph = P.walk, lower = P.lower || 0, pace = P.pace || 1;
    const skin = SKIN[idx], turban = TURBAN[idx], kurta = KURTA[idx];
    const offs = [Math.PI + 0.45, 0.35, Math.PI, 0];
    const legPh = ph + offs[idx];
    const lean = 0.055 + 0.15 * clamp((1.04 - pace) / 0.32, 0, 1) * amp + 0.045 * amp + 0.22 * lower;
    g.save();
    g.translate(X, yOff);
    g.scale(scale, scale);
    if (isFar) g.globalAlpha = 0.94;
    // legs
    const l1 = legGeom(legPh + Math.PI, amp, pace, lower);     // far/back leg
    const l2 = legGeom(legPh, amp, pace, lower);               // near/front leg
    const lift = -Math.max(l1.fy, l2.fy);
    // ----- legs drawn from hip (0,0) in local bearer space before shift -----
    function drawLeg(lg, isBack) {
      const hipX = isBack ? -1.5 : 1.5;
      g.save(); g.translate(hipX, 0);
      // dhoti lower / shin wrap
      line(g, 0, 0, lg.kx, lg.ky, 4.5, OUT);
      line(g, lg.kx, lg.ky, lg.fx, lg.fy, 4.3, OUT);
      g.beginPath(); g.moveTo(0, -1.1); g.lineTo(lg.kx, lg.ky); g.lineTo(lg.fx, lg.fy + 0.6); g.lineTo(lg.fx - 1.6, lg.fy + 1.9); g.lineTo(lg.kx - 1.6, lg.ky + 1.3); g.lineTo(-1.5, 0.8); g.closePath();
      g.fillStyle = isBack ? '#d8c9ad' : '#f0e4cc'; g.fill();
      line(g, 0, 0, lg.kx, lg.ky, 3.4, isBack ? '#d8c9ad' : '#f0e4cc');
      line(g, lg.kx, lg.ky, lg.fx, lg.fy, 3.1, isBack ? '#d8c9ad' : '#f0e4cc');
      // knee crease
      circ(g, lg.kx, lg.ky, 2.15, isBack ? '#d8c9ad' : '#f0e4cc');
      // bare ankle + mojari
      line(g, lg.fx - Math.sin(lg.sa) * 1.6, lg.fy - Math.cos(lg.sa) * 1.6, lg.fx, lg.fy, 2.2, isBack ? '#8f5c3d' : skin);
      g.save(); g.translate(lg.fx, lg.fy); g.rotate(-0.18 + 0.3 * Math.max(0, Math.min(1, lg.fx - 0) ) * 0);
      g.beginPath(); g.moveTo(-1.6, -0.5); g.quadraticCurveTo(1.6, -1.6, 3.9, -0.5); g.quadraticCurveTo(4.3, 1.1, 1.6, 1.1); g.lineTo(-1.6, 1.0); g.closePath();
      fillStroke(g, isBack ? '#5a3320' : '#6e3f27', OUT, 0.45);
      curve(g, [1.2, 0.3, 2.6, 0.1, 3.6, 0.25], 0.35, '#e2b25a');
      g.restore();
      g.restore();
    }
    drawLeg(l1, true); drawLeg(l2, false);

    // shift up so lowest foot touches ground
    g.save();
    g.translate(0, lift);

    // ----- dhoti drape -----
    const swayD = Math.sin(legPh) * 0.9 * amp;
    g.beginPath();
    g.moveTo(-4.2, -1.2); g.quadraticCurveTo(-5.6 + swayD, 5.6, -3.4 + swayD, 9.4);
    g.quadraticCurveTo(0.4 + swayD * 0.6, 10.6, 4.4 + swayD, 8.8); g.quadraticCurveTo(5.2, 4, 4.0, -1.2); g.closePath();
    fillStroke(g, '#efe2c8', OUT, 0.5);
    curve(g, [-1.2, -0.6, -0.6 + swayD * 0.5, 5.2, 0.6 + swayD, 9.0], 0.42, 'rgba(120,90,60,.4)');
    curve(g, [2.0, -0.4, 2.6 + swayD * 0.5, 4.6, 2.8 + swayD, 8.0], 0.42, 'rgba(120,90,60,.35)');
    // red/gold waist sash
    rrect(g, -4.6, -2.3, 9.2, 2.2, 0.9); fillStroke(g, '#bf3a2c', OUT, 0.45);
    line(g, -4.0, -1.2, 4.0, -1.2, 0.4, '#f0c874');

    // ----- far arm (behind torso) -----
    const cosL = Math.cos(lean), sinL = Math.sin(lean);
    function shoulder(sx, sy) { return [sx * cosL - sy * sinL, sx * sinL + sy * cosL]; }
    const handY = poleY - lift;
    function drawArm(far) {
      const sx = far ? -3.2 : 3.3, sy = -10.4;
      const sh = shoulder(sx, sy);
      const hx = far ? 1.9 : 2.9, hy = handY;
      const ex = (sh[0] + hx) / 2 + (far ? -2.4 : 2.2), ey = (sh[1] + hy) / 2 + 1.4;
      // sleeve
      line(g, sh[0], sh[1], ex, ey, far ? 2.4 : 2.7, OUT);
      line(g, sh[0], sh[1], ex, ey, far ? 1.7 : 1.9, far ? '#dccaa8' : kurta);
      // forearm + hand
      line(g, ex, ey, hx, hy, 2.2, OUT);
      line(g, ex, ey, hx, hy, 1.5, skin);
      circ(g, hx, hy, 1.25, skin, OUT, 0.42);
    }
    drawArm(true);

    // ----- torso + head (leaning) -----
    g.save();
    g.rotate(lean);
    // kurta torso
    g.beginPath();
    g.moveTo(-4.0, -11.6); g.quadraticCurveTo(-5.1, -6, -4.6, 0.4);
    g.lineTo(4.4, 0.4); g.quadraticCurveTo(4.9, -5.4, 4.0, -11.6);
    g.quadraticCurveTo(0, -12.6, -4.0, -11.6); g.closePath();
    const kg = g.createLinearGradient(-5, -12, 5, 0);
    kg.addColorStop(0, '#fbf0da'); kg.addColorStop(0.55, kurta); kg.addColorStop(1, '#cdb58c');
    fillStroke(g, kg, OUT, 0.55);
    // placket + buttons
    curve(g, [0.6, -11.4, 0.9, -6, 0.7, 0.1], 0.35, 'rgba(110,80,50,.45)');
    [-9.6, -7.6, -5.6, -3.6].forEach(function (y) { circ(g, 1.0, y, 0.32, '#8a5a36'); });
    // fluttering gamcha on the far shoulder
    g.save();
    g.translate(-3.8, -10.6);
    g.rotate(0.3 + Math.sin(T * 3.2 + idx * 1.4) * 0.16 + Math.sin(legPh) * 0.06);
    g.beginPath(); g.moveTo(0, -0.8); g.quadraticCurveTo(-4.2, 0.2, -6.6 - Math.sin(T * 3.2 + idx) * 0.8, 4.2);
    g.quadraticCurveTo(-4.4, 5.2, -2.4, 7.2); g.quadraticCurveTo(-1.8, 3.4, 0.9, 0.8); g.closePath();
    fillStroke(g, idx % 2 ? '#d2602a' : '#c74a2d', OUT, 0.42);
    line(g, -0.6, 0.2, -5.2 + Math.sin(T * 3.2 + idx) * 0.4, 5.0, 0.4, 'rgba(255,220,150,.7)');
    g.restore();
    // neck
    rrect(g, -0.6, -13.4, 2.6, 3.0, 1.0); fillStroke(g, skin, OUT, 0.42);
    // head
    const hx = 0.9, hy = -16.3;
    circ(g, hx, hy, 3.25, skin, OUT, 0.52);
    // ear
    circ(g, hx - 2.9, hy + 0.4, 0.95, skin, OUT, 0.4);
    // face features (3/4 to the right)
    circ(g, hx + 1.25, hy - 0.45, 0.4, '#241310');
    curve(g, [hx + 0.5, hy - 1.25, hx + 1.35, hy - 1.55, hx + 2.1, hy - 1.15], 0.42, '#2e1a12');
    // nose
    curve(g, [hx + 2.4, hy - 0.2, hx + 3.35, hy + 0.9, hx + 2.4, hy + 1.25], 0.42, OUT);
    // moustache (curled!)
    curve(g, [hx + 3.0, hy + 1.75, hx + 1.7, hy + 1.35, hx + 0.2, hy + 1.95], 0.72, '#241310');
    curve(g, [hx + 0.25, hy + 1.95, hx - 0.5, hy + 1.6, hx - 0.65, hy + 2.4], 0.55, '#241310');
    curve(g, [hx + 2.6, hy + 2.55, hx + 1.6, hy + 3.0, hx + 0.7, hy + 2.7], 0.36, '#7a3a2a');
    // turban / pagdi
    g.beginPath();
    g.moveTo(hx - 3.9, hy - 0.9);
    g.quadraticCurveTo(hx - 4.6, hy - 5.2, hx - 0.8, hy - 6.0);
    g.quadraticCurveTo(hx + 3.2, hy - 6.2, hx + 3.7, hy - 2.5);
    g.quadraticCurveTo(hx + 1.4, hy - 3.6, hx - 1.2, hy - 2.4);
    g.quadraticCurveTo(hx - 2.6, hy - 1.6, hx - 2.5, hy + 0.2);
    g.closePath();
    const tg = g.createLinearGradient(hx - 4, hy - 6, hx + 3, hy - 1);
    tg.addColorStop(0, '#f2a25a'); tg.addColorStop(0.18, turban); tg.addColorStop(1, '#3d1418');
    // simpler flat turban color to keep the chosen palette
    g.fillStyle = turban; g.fill(); ink(g, 0.55); g.stroke();
    curve(g, [hx - 3.6, hy - 2.6, hx - 0.4, hy - 4.4, hx + 3.2, hy - 3.2], 0.45, 'rgba(255,230,190,.55)');
    curve(g, [hx - 3.2, hy - 4.2, hx + 0.2, hy - 5.6, hx + 2.6, hy - 4.6], 0.4, 'rgba(60,20,20,.45)');
    // turban tail fluttering behind
    g.beginPath(); g.moveTo(hx - 3.6, hy - 1.6);
    g.quadraticCurveTo(hx - 5.6 - Math.sin(T * 3.6 + idx) * 0.4, hy + 0.2, hx - 5.2 - Math.sin(T * 3.6 + idx + 0.7) * 0.6, hy + 3.0);
    g.quadraticCurveTo(hx - 4.2, hy + 2.2, hx - 3.1, hy + 0.6); g.closePath();
    fillStroke(g, turban, OUT, 0.4);
    g.restore(); // torso rotate

    // ----- near arm (front) -----
    drawArm(false);
    g.restore(); // lift
    g.restore(); // bearer
  }

  A.drawDoliRig = function (g, env) {
    const d = env.doli, P = env.pose;
    const du = env.u * d.scale;
    if (!du) return;
    g.save();
    g.translate(d.x, d.y);
    // ground shadow
    g.save(); g.globalAlpha = 0.3; g.fillStyle = '#0a0714';
    g.beginPath(); g.ellipse(0, 1.2 * du, 32 * du, 4.8 * du, 0, 0, TAU); g.fill(); g.restore();
    g.scale(d.face * du, du);
    const amp = P.walkAmp, ph = P.walk, lower = P.lower || 0;
    const doliBob = -Math.abs(Math.sin(ph)) * 0.55 * amp;
    const poleY = -31.7 + lower * 4.7 + doliBob * 0.5;
    const sway = Math.sin(ph + 0.5) * 0.05 * amp + Math.sin(ph * 2 + 0.3) * 0.014 * amp;
    // far row (behind poles + body)
    drawBearer(g, -26.4, 0, env, poleY, 0.93, -0.7, true);
    drawBearer(g, 21.7, 1, env, poleY, 0.93, -0.7, true);
    // doli body on poles
    g.save(); g.translate(0, poleY); g.rotate(sway);
    drawDoliBody(g, env);
    g.restore();
    // near row
    drawBearer(g, -21.2, 2, env, poleY, 1, 0, false);
    drawBearer(g, 27.0, 3, env, poleY, 1, 0.2, false);
    g.restore();
  };

  /* ============================================================
     BRIDE — steps out of the doli at the Bihar home
     ============================================================ */
  A.drawBride = function (g, env) {
    const d = env.doli, P = env.pose, T = P.T;
    const so = P.stepOut || 0;
    if (so <= 0.01) return;
    const du = env.u * d.scale;
    const t = smoother(clamp(so, 0, 1));
    // descend from the window, then walk forward toward home
    let lx, ly, alpha, stepBob = 0;
    const target = env.homeDoorX ? Math.max(15, Math.min(70, (env.homeDoorX - d.x) / du * (d.face || 1))) : 23.5;
    if (t < 0.6) { const u1 = smoother(t / 0.6); lx = 1.5 + (10 - 1.5) * u1; ly = -15.5 * (1 - u1); alpha = clamp(so / 0.14, 0, 1); }
    else { const u2 = smoother((t - 0.6) / 0.4); lx = 10 + (target - 10) * u2; ly = 0; alpha = 1; stepBob = -Math.abs(Math.sin(u2 * Math.PI * 5)) * 0.8 * (u2 < 0.99 ? 1 : 0); }
    g.save();
    g.translate(d.x, d.y);
    g.globalAlpha = alpha;
    // shadow
    g.save(); g.globalAlpha = 0.32 * alpha; g.fillStyle = '#08060f';
    g.beginPath(); g.ellipse(d.face * du * lx, (ly + 0.4) * du, 11 * du, 2.8 * du, 0, 0, TAU); g.fill(); g.restore();
    g.scale(d.face * du, du);
    g.translate(lx, ly + stepBob);
    // ----- lehenga / ghagra -----
    g.beginPath();
    g.moveTo(-4.0, -22.5); g.quadraticCurveTo(-8.5, -12, -11.2, -1.2);
    g.quadraticCurveTo(0, 1.4, 11.2, -1.2); g.quadraticCurveTo(8.5, -12, 4.0, -22.5); g.closePath();
    const sg = g.createLinearGradient(-9, -22, 9, 0);
    sg.addColorStop(0, '#e04a5e'); sg.addColorStop(0.45, '#bd2843'); sg.addColorStop(1, '#7c1530');
    fillStroke(g, sg, OUT, 0.6);
    // zari hem & motifs
    curve(g, [-10.6, -4.2, 0, -1.8, 10.6, -4.2], 1.15, '#f0c874');
    curve(g, [-11.0, -1.6, 0, 1.0, 11.0, -1.6], 0.6, '#ffe2a0');
    curve(g, [-6.2, -22, -7.2, -12, -9.6, -3], 0.4, 'rgba(255,215,150,.35)');
    curve(g, [0, -22, 0.6, -11, 1.2, -1], 0.4, 'rgba(255,215,150,.35)');
    curve(g, [6.2, -22, 7.2, -12, 9.6, -3], 0.4, 'rgba(255,215,150,.35)');
    for (let i = 0; i < 9; i++) {
      const ax = -8.6 + i * 2.15, ay = -8.8 - Math.cos((i - 4) / 4.4 * 1.5) * 1.2;
      g.beginPath(); g.moveTo(ax, ay - 0.9); g.lineTo(ax + 0.65, ay); g.lineTo(ax, ay + 0.9); g.lineTo(ax - 0.65, ay); g.closePath();
      g.fillStyle = 'rgba(246,212,137,.85)'; g.fill();
    }
    // ----- choli + waist -----
    g.beginPath();
    g.moveTo(-4.4, -29.2); g.quadraticCurveTo(-5.0, -25.8, -4.2, -22.0);
    g.lineTo(4.2, -22.0); g.quadraticCurveTo(5.0, -25.8, 4.4, -29.2); g.closePath();
    fillStroke(g, '#9c1f3b', OUT, 0.55);
    rrect(g, -4.6, -22.9, 9.2, 1.9, 0.8); fillStroke(g, '#e2b25a', OUT, 0.4);
    // ----- dupatta veil over head, flowing behind -----
    g.beginPath();
    g.moveTo(-5.2, -27.6);
    g.quadraticCurveTo(-6.8 - Math.sin(T * 2.2) * 0.6, -22, -8.6 - Math.sin(T * 2.2 + 0.6) * 1.1, -13.6);
    g.quadraticCurveTo(-5.6, -14.6, -3.8, -13.2);
    g.quadraticCurveTo(-3.6, -20, -2.2, -27);
    g.quadraticCurveTo(-3.6, -35.6, 0.6, -37.6);
    g.quadraticCurveTo(5.0, -36.8, 5.4, -32.6);
    g.quadraticCurveTo(6.6, -28.6, 5.4, -26.4);
    g.quadraticCurveTo(0.8, -29.4, -5.2, -27.6); g.closePath();
    const vg = g.createLinearGradient(-6, -37, 6, -20);
    vg.addColorStop(0, '#ff8aa4'); vg.addColorStop(0.55, '#e04a6e'); vg.addColorStop(1, '#a92648');
    fillStroke(g, vg, OUT, 0.55);
    curve(g, [-7.6, -16.5, -6.6, -23, -4.6, -28.2, -3.2, -34, 0.8, -36.8, 0.8, -36.8], 0.6, '#f6d489');
    curve(g, [5.0, -27.6, 5.6, -31.5, 4.2, -35.2, 2.2, -36.6, 0.6, -36.9, 0.6, -36.9], 0.6, '#f6d489');
    // ----- face -----
    ell(g, 0.7, -32.0, 2.85, 3.25, 0, '#e6ae86', OUT, 0.5);
    // hair parting
    curve(g, [0.2, -35.4, 0.9, -34.3, 0.9, -33.4], 0.65, '#211318');
    circ(g, 1.05, -34.5, 0.62, '#f6d489', OUT, 0.25); circ(g, 1.05, -34.5, 0.25, '#d2344f');
    // eyes (gentle, slightly downcast smile)
    curve(g, [1.2, -32.1, 1.85, -32.45, 2.5, -32.0], 0.48, '#2a1712');
    curve(g, [-1.2, -32.0, -0.55, -32.4, 0.1, -32.05], 0.48, '#2a1712');
    curve(g, [0.7, -31.6, 1.0, -30.9, 0.45, -30.75], 0.3, '#a56848');
    curve(g, [0.15, -29.85, 0.75, -29.45, 1.35, -29.9], 0.6, '#b83a50');
    circ(g, -1.2, -30.5, 0.55, 'rgba(240,140,130,.38)');
    circ(g, 2.3, -30.6, 0.5, 'rgba(240,140,130,.34)');
    // bindi
    circ(g, 0.55, -33.5, 0.3, '#b81f3c');
    // jhumkas + nose ring
    g.save(); g.translate(-2.25, -31.0); g.rotate(Math.sin(T * 2.4) * 0.12);
    line(g, 0, 0, 0, 1.9, 0.3, '#e2b25a'); circ(g, 0, 2.4, 1.0, '#f6d489', OUT, 0.28); circ(g, 0, 3.2, 0.45, '#d2344f');
    g.restore();
    g.save(); g.translate(3.25, -31.0); g.rotate(Math.sin(T * 2.4 + 0.5) * 0.12);
    line(g, 0, 0, 0, 1.7, 0.3, '#e2b25a'); circ(g, 0, 2.1, 0.9, '#f6d489', OUT, 0.28);
    g.restore();
    circ(g, 3.25, -30.2, 0.62, 'rgba(0,0,0,0)', '#f6d489', 0.38);
    // necklace
    curve(g, [-2.4, -28.2, 0.6, -26.2, 3.4, -28.4], 0.55, '#f0c874'); circ(g, 0.7, -26.6, 0.55, '#d2344f', OUT, 0.22);
    // ----- arms in namaste -----
    [-1, 1].forEach(function (s) {
      const sx = 4.6 * s, sy = -27.8;
      const ex = 5.7 * s, ey = -24.2;
      const hx = 1.25 * s, hy = -25.1 + Math.sin(T * 1.6) * 0.12;
      line(g, sx, sy, ex, ey, 2.7, OUT); line(g, sx, sy, ex, ey, 1.9, '#8f1c37');
      line(g, ex, ey, hx, hy, 2.4, OUT); line(g, ex, ey, hx, hy, 1.6, '#e6ae86');
      line(g, ex * 0.86, ey + 0.9, ex * 0.78, ey + 0.15, 0.75, '#f6d489');
      // palm
      g.save(); g.translate(hx, hy - 1.1); g.rotate(s * 0.18);
      rrect(g, -0.6, -1.5, 1.25, 3.0, 0.6); fillStroke(g, '#efb992', OUT, 0.36);
      g.restore();
    });
    g.restore();
  };

  /* ============================================================
     LANDSCAPE KIT
     ============================================================ */
  function mkPath(keys) {
    return function (p) {
      p = clamp(p, 0, 1);
      let i = 0;
      while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
      const a = keys[i], b = keys[i + 1];
      const t = clamp((p - a[0]) / ((b[0] - a[0]) || 1), 0, 1);
      const k = smoother(t);
      let dir;
      if (a[4] === b[4]) dir = a[4];
      else dir = t < 0.5 ? a[4] : b[4];
      return { x: lerp(a[1], b[1], k), y: lerp(a[2], b[2], k), z: lerp(a[3], b[3], k), dir: dir };
    };
  }

  function drawTrail(g, env, pathFn, col, alpha, wMul) {
    const W = env.W, H = env.H, u = env.u;
    g.save();
    for (let pass = 0; pass < 2; pass++) {
      g.fillStyle = pass === 0 ? 'rgba(52,34,22,.45)' : col;
      g.globalAlpha = pass === 0 ? alpha * 0.55 : alpha;
      g.beginPath();
      for (let p = 0; p <= 1.0001; p += 0.01) {
        const pt = pathFn(p);
        const r = u * (1.25 + (1 - clamp(pt.z, 0, 1.05)) * 3.7) * (wMul || 1) + (pass === 0 ? u * 0.3 : 0);
        const rad = Math.max(0.5, r);
        g.moveTo(pt.x * W + rad, pt.y * H);
        g.arc(pt.x * W, pt.y * H, rad, 0, TAU);
      }
      g.fill();
    }
    // little pebbles / strokes along the path
    g.globalAlpha = alpha * 0.5; g.fillStyle = 'rgba(255,244,220,.55)';
    for (let p = 0.03; p < 1; p += 0.035) {
      const pt = pathFn(p);
      const r = u * (0.2 + (1 - clamp(pt.z, 0, 1)) * 0.55);
      g.beginPath(); g.ellipse(pt.x * W + u * (1 - pt.z) * 1.2 * Math.sin(p * 90), pt.y * H + u * 0.2, r * 1.8, r * 0.7, 0.1, 0, TAU); g.fill();
    }
    g.restore();
  }

  function drawCloud(g, x, y, s, col, a, T, seed) {
    const dr = Math.sin(T * 0.07 + seed) * s * 0.25;
    g.save(); g.globalAlpha = a; g.fillStyle = col;
    g.beginPath();
    g.ellipse(x + dr, y, s * 2.0, s * 0.46, 0, 0, TAU);
    g.arc(x - s * 0.9 + dr, y - s * 0.3, s * 0.6, 0, TAU);
    g.arc(x - s * 0.08 + dr, y - s * 0.62, s * 0.78, 0, TAU);
    g.arc(x + s * 0.78 + dr, y - s * 0.34, s * 0.55, 0, TAU);
    g.fill();
    g.restore();
  }

  function drawPine(g, x, base, h, sway, tone, seed) {
    // trunk
    const tw = Math.max(1.5, h * 0.032);
    const gr = g.createLinearGradient(x - tw, 0, x + tw, 0);
    gr.addColorStop(0, tone.trunk || '#3d2718'); gr.addColorStop(0.55, '#6b472c'); gr.addColorStop(1, '#33200f');
    g.fillStyle = gr; g.fillRect(x - tw, base - h * 0.2, tw * 2, h * 0.2);
    g.strokeStyle = 'rgba(30,18,10,.7)'; g.lineWidth = Math.max(0.4, h * 0.008); g.strokeRect(x - tw, base - h * 0.2, tw * 2, h * 0.2);
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const f = i / (tiers - 1);
      const ty = base - h * (0.14 + f * 0.7);
      const hw = h * (0.27 * (1 - f * 0.8) + 0.035);
      const th = h * 0.24;
      const tx = x + sway * (0.3 + f * 0.9) * h * 0.035;
      const tipL = x - hw + sway * (0.25 + f * 0.8) * h * 0.045;
      const tipR = x + hw + sway * (0.3 + f * 0.8) * h * 0.04;
      g.beginPath();
      g.moveTo(tx, ty - th * 0.92);
      g.quadraticCurveTo(tx + hw * 0.45, ty - th * 0.5, tipR, ty + th * 0.08);
      g.quadraticCurveTo(x + hw * 0.45, ty - th * 0.06, x + hw * 0.16, ty + th * 0.06);
      g.quadraticCurveTo(x, ty + th * 0.2, x - hw * 0.16, ty + th * 0.06);
      g.quadraticCurveTo(x - hw * 0.45, ty - th * 0.06, tipL, ty + th * 0.08);
      g.quadraticCurveTo(tx - hw * 0.45, ty - th * 0.5, tx, ty - th * 0.92);
      g.closePath();
      g.fillStyle = i % 2 ? tone.mid : tone.dark; g.fill();
      g.strokeStyle = 'rgba(18,32,24,.55)'; g.lineWidth = Math.max(0.5, h * 0.009); g.stroke();
      // sunlit edge strokes
      g.strokeStyle = tone.light; g.lineWidth = Math.max(0.6, h * 0.012); g.lineCap = 'round';
      g.beginPath(); g.moveTo(tx + hw * 0.12, ty - th * 0.62); g.quadraticCurveTo(tx + hw * 0.5, ty - th * 0.25, tipR * 0.5 + x * 0.5, ty - th * 0.02); g.stroke();
      // needle texture
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = Math.max(0.4, h * 0.006);
      for (let k = 0; k < 3; k++) {
        const kx = x + (k - 1) * hw * 0.42;
        g.beginPath(); g.moveTo(tx * 0.5 + kx * 0.5, ty - th * 0.42); g.lineTo(kx, ty + th * 0.02); g.stroke();
      }
    }
  }

  function drawTeaRow(g, x, base, w, n, r, T, sway, tone, seed) {
    seed = seed || 1;
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n;
      const rr = r * (0.86 + 0.3 * Math.abs(Math.sin(i * 2.7 + seed)));
      const cx = x + f * w + Math.sin(T * 0.8 + i * 0.4 + seed) * sway * r * 0.25;
      const cy = base - rr * 0.62;
      circ(g, cx, cy, rr, tone.dark, null);
      circ(g, cx - rr * 0.28, cy - rr * 0.25, rr * 0.62, tone.mid, null);
      circ(g, cx - rr * 0.42, cy - rr * 0.42, rr * 0.28, tone.light, null);
      // tiny leaves
      g.save(); g.globalAlpha = 0.55;
      for (let k = 0; k < 3; k++) {
        ell(g, cx + (k - 1) * rr * 0.48 + Math.sin(T * 1.3 + i + k) * rr * 0.06, cy - rr * 0.12 + (k % 2) * rr * 0.3, rr * 0.24, rr * 0.1, -0.6 + k * 0.5, tone.light, null);
      }
      g.restore();
    }
  }

  function drawBird(g, x, y, s, flap, col) {
    g.save(); g.translate(x, y); g.strokeStyle = col || '#2f2a35'; g.lineWidth = Math.max(1, s * 0.16); g.lineCap = 'round'; g.lineJoin = 'round';
    const wy = Math.sin(flap) * s * 0.55;
    g.beginPath(); g.moveTo(-s, -wy * 0.7); g.quadraticCurveTo(-s * 0.45, -s * 0.5 - wy * 0.3, 0, 0);
    g.quadraticCurveTo(s * 0.45, -s * 0.5 - wy * 0.3, s, -wy * 0.7); g.stroke();
    g.restore();
  }

  function drawSmoke(g, x, y, u, T, a, col) {
    g.save();
    for (let i = 0; i < 5; i++) {
      const k = ((T * 0.16 + i * 0.2) % 1);
      const sx = x + Math.sin(k * 5 + i) * u * 1.6 + k * u * 3.2;
      const sy = y - k * u * 11;
      g.globalAlpha = a * (1 - k) * 0.75;
      g.fillStyle = col || '#f3ece2';
      g.beginPath(); g.arc(sx, sy, u * (0.55 + k * 1.9), 0, TAU); g.fill();
    }
    g.restore();
  }

  function drawCanopyTree(g, x, base, h, T, tone, seed, opt) {
    opt = opt || {};
    const sway = Math.sin(T * 0.9 + seed) * h * 0.012;
    const sw2 = Math.sin(T * 0.9 + seed + 0.8) * h * 0.016;
    // trunk
    g.save();
    const tg = g.createLinearGradient(x - h * 0.06, 0, x + h * 0.06, 0);
    tg.addColorStop(0, tone.trunkDark || '#3a2618'); tg.addColorStop(0.55, tone.trunk || '#5e3f26'); tg.addColorStop(1, '#2f1d12');
    g.fillStyle = tg;
    g.beginPath();
    g.moveTo(x - h * 0.062, base); g.quadraticCurveTo(x - h * 0.036, base - h * 0.22, x - h * 0.03 + sway * 0.4, base - h * 0.44);
    g.lineTo(x + h * 0.03 + sway * 0.4, base - h * 0.44); g.quadraticCurveTo(x + h * 0.045, base - h * 0.2, x + h * 0.075, base); g.closePath(); g.fill();
    ink(g, Math.max(0.7, h * 0.008), 'rgba(26,15,9,.65)'); g.stroke();
    // roots flare
    g.beginPath(); g.moveTo(x - h * 0.09, base); g.quadraticCurveTo(x - h * 0.05, base - h * 0.03, x - h * 0.03, base - h * 0.08); g.lineTo(x + h * 0.03, base - h * 0.08); g.quadraticCurveTo(x + h * 0.06, base - h * 0.03, x + h * 0.1, base); g.closePath(); g.fillStyle = '#4b3120'; g.fill();
    // branches
    g.strokeStyle = '#45301e'; g.lineCap = 'round';
    line(g, x, base - h * 0.34, x - h * 0.2 + sway, base - h * 0.52, h * 0.036, '#49311f');
    line(g, x, base - h * 0.36, x + h * 0.22 + sway, base - h * 0.54, h * 0.034, '#54391f');
    line(g, x + h * 0.02, base - h * 0.4, x + h * 0.04 + sw2, base - h * 0.6, h * 0.028, '#49311f');
    // canopy blobs
    const blobs = [[-0.26, -0.56, 0.2], [-0.06, -0.68, 0.24], [0.2, -0.6, 0.22], [0.32, -0.52, 0.16], [-0.34, -0.48, 0.16], [0.02, -0.54, 0.24], [-0.16, -0.72, 0.16], [0.14, -0.74, 0.17], [-0.02, -0.42, 0.2]];
    g.globalAlpha = opt.alpha || 1;
    blobs.forEach(function (b, i) {
      const bx = x + b[0] * h + (i % 2 ? sw2 : sway), by = base + b[1] * h;
      circ(g, bx, by, b[2] * h, i % 3 === 0 ? tone.dark : (i % 3 === 1 ? tone.mid : tone.mid), null);
      if (i % 2 === 0) circ(g, bx - b[2] * h * 0.24, by - b[2] * h * 0.26, b[2] * h * 0.62, tone.mid, null);
      if (i % 3 === 0) circ(g, bx - b[2] * h * 0.38, by - b[2] * h * 0.36, b[2] * h * 0.3, tone.light, null);
    });
    // leaf dabs
    g.globalAlpha = (opt.alpha || 1) * 0.5;
    for (let i = 0; i < 22; i++) {
      const a = i * 2.399, rr = h * (0.12 + 0.24 * ((i * 37 % 11) / 11));
      const lx = x + Math.cos(a) * rr * 1.5 + sw2, ly = base - h * 0.58 + Math.sin(a) * rr * 0.85;
      ell(g, lx, ly, h * 0.03, h * 0.013, a, i % 2 ? tone.light : tone.hi || tone.light, null);
    }
    g.restore();
  }

  // Small village folk (used in Palampur farewell + Bihar welcome)
  function drawFolk(g, x, base, h, o, T) {
    o = o || {};
    const main = o.main || '#c23a4a', second = o.second || '#e8b95c', skin = o.skin || '#c38a61', hair = '#1d1214';
    const sway = Math.sin(T * 1.6 + (o.phase || 0)) * 0.02 * (o.wave ? 1 : 0.3);
    g.save();
    g.translate(x, base);
    const sc = h / 20;
    g.scale(sc, sc);
    // ground shadow
    g.save(); g.globalAlpha = 0.25; g.fillStyle = '#120a08'; g.beginPath(); g.ellipse(0, 0.2, 5.2, 1.3, 0, 0, TAU); g.fill(); g.restore();
    if (o.type === 'woman') {
      // saree / lehenga
      g.beginPath(); g.moveTo(-2.4, -12.2); g.quadraticCurveTo(-4.0, -5.5, -4.6, -0.4); g.quadraticCurveTo(0, 0.9, 4.6, -0.4); g.quadraticCurveTo(4.0, -5.5, 2.4, -12.2); g.closePath();
      const gr = g.createLinearGradient(-4, -12, 4, 0); gr.addColorStop(0, o.light || '#e8647a'); gr.addColorStop(1, main);
      fillStroke(g, gr, OUT, 0.52 * sc + 0.25);
      curve(g, [-4.1, -2.4, 0, -1.2, 4.1, -2.4], 0.55, second);
      // pallu / dupatta
      g.beginPath(); g.moveTo(-2.6, -12.4); g.quadraticCurveTo(-3.6 - Math.sin(T * 2.4 + (o.phase || 0)) * 0.6, -7.5, -3.2, -3.6); g.lineTo(0.4, -4.2); g.quadraticCurveTo(0.8, -9, 2.4, -12.2); g.closePath();
      fillStroke(g, o.dupatta || '#f08aa0', OUT, 0.45);
      curve(g, [-3.0, -4.2, -3.2, -8.0, -2.2, -11.6], 0.4, second);
    } else {
      // kurta + dhoti legs
      line(g, -1.5, -5.6, -1.7, -0.5, 2.0, '#efe2c8'); line(g, 1.5, -5.6, 1.8, -0.5, 2.0, '#e2d2b3');
      ell(g, -1.6, -0.3, 1.7, 0.7, 0, '#5a3520', null); ell(g, 2.0, -0.3, 1.7, 0.7, 0, '#5a3520', null);
      g.beginPath(); g.moveTo(-2.8, -12.3); g.quadraticCurveTo(-3.4, -8.5, -3.0, -5.0); g.lineTo(3.0, -5.0); g.quadraticCurveTo(3.4, -8.5, 2.8, -12.3); g.closePath();
      fillStroke(g, main, OUT, 0.52 * sc + 0.25);
      // sash
      line(g, -2.7, -6.2, 2.8, -8.8, 0.9, second);
    }
    // neck + head
    rrect(g, -0.8, -12.9, 1.6, 1.6, 0.5); fillStroke(g, skin, OUT, 0.35);
    const hy = -15.0, tilt = (o.tilt || 0) + sway;
    g.save(); g.translate(0, -13.6); g.rotate(tilt); g.translate(0, 13.6);
    circ(g, 0, hy, 2.45, skin, OUT, 0.45);
    // hair / dupatta over head
    if (o.type === 'woman') {
      g.beginPath(); g.moveTo(-2.7, hy + 1.2); g.quadraticCurveTo(-3.2, hy - 2.9, 0, hy - 3.2); g.quadraticCurveTo(3.1, hy - 2.9, 2.7, hy + 1.0); g.quadraticCurveTo(1.6, hy - 1.4, -1.2, hy - 0.8); g.quadraticCurveTo(-2.2, hy - 0.2, -2.7, hy + 1.2); g.closePath();
      fillStroke(g, o.dupatta || '#f08aa0', OUT, 0.42);
      // maang + bindi
      circ(g, 0, hy - 0.55, 0.28, second, null);
    } else {
      // cap / turban
      g.beginPath(); g.moveTo(-2.6, hy - 0.7); g.quadraticCurveTo(-2.6, hy - 3.6, 0, hy - 3.5); g.quadraticCurveTo(2.7, hy - 3.5, 2.6, hy - 0.8); g.quadraticCurveTo(0, hy - 1.8, -2.6, hy - 0.7); g.closePath();
      fillStroke(g, o.cap || '#d2602a', OUT, 0.42);
      if (o.moustache) curve(g, [-1.2, hy + 1.2, 0, hy + 0.7, 1.3, hy + 1.3], 0.5, '#201310');
    }
    // eyes + smile
    const blink = Math.sin(T * 0.8 + (o.phase || 0)) > 0.97 ? 0.2 : 1;
    ell(g, -0.85, hy - 0.1, 0.3, 0.24 * blink, 0, '#2a1611', null); ell(g, 0.85, hy - 0.1, 0.3, 0.24 * blink, 0, '#2a1611', null);
    curve(g, [-0.8, hy + 1.15, 0, hy + 1.7, 0.85, hy + 1.1], 0.36, '#9c3a3a');
    g.restore();
    // arms
    const wv = o.wave || 0;
    if (o.namaste) {
      line(g, -2.5, -11.6, -1.2, -9.0, 1.3, skin); line(g, 2.5, -11.6, 1.2, -9.0, 1.3, skin);
      circ(g, 0, -8.8, 1.15, skin, OUT, 0.35);
    } else if (wv > 0.02) {
      // raised waving arm
      const rAng = -2.35 + Math.sin(T * 7 + (o.phase || 0)) * 0.48 * wv;
      g.save(); g.translate(2.4, -11.6); g.rotate(rAng);
      line(g, 0, 0, 0, -4.4, 1.5, o.type === 'woman' ? (o.light || '#e8647a') : main);
      circ(g, 0, -5.0, 0.85, skin, OUT, 0.34);
      g.restore();
      line(g, -2.4, -11.5, -3.2, -7.6, 1.3, skin);
    } else {
      line(g, -2.5, -11.5, -3.1, -7.4, 1.3, skin); line(g, 2.5, -11.5, 3.1, -7.4, 1.3, skin);
    }
    // aarti thali
    if (o.thali) {
      const sw = Math.sin(T * 2.1 + 0.4) * 0.6;
      const tx = 3.0 + sw, ty = -9.4;
      g.save(); g.translate(tx, ty); g.rotate(Math.sin(T * 2.1) * 0.12);
      ell(g, 0, 0, 2.5, 0.62, -0.08, '#d9a441', OUT, 0.35);
      ell(g, 0, -0.2, 1.9, 0.42, -0.08, '#8c5a22', null);
      circ(g, 0, -0.4, 0.7, '#ffb545', '#8c3a12', 0.25);
      g.beginPath(); g.moveTo(0, -1.2); g.quadraticCurveTo(0.9, -2.6, 0.25 + Math.sin(T * 9) * 0.15, -4.0); g.quadraticCurveTo(-0.8, -2.6, 0, -1.2); g.fillStyle = '#ffd875'; g.fill();
      g.restore();
      glow(g, tx, ty - 2.0, 6.5, '#ffb35a', 0.4 + 0.12 * Math.sin(T * 10));
    }
    g.restore();
  }

  /* ============================================================
     SCENE 1 — PALAMPUR, MORNING OF FAREWELL
     ============================================================ */
  (function () {
    const path1 = mkPath([
      [0.00, 0.238, 0.694, 0.16, 1],
      [0.10, 0.312, 0.704, 0.185, 1],
      [0.16, 0.352, 0.708, 0.205, 1],
      [0.26, 0.425, 0.702, 0.29, 1],
      [0.36, 0.472, 0.684, 0.375, 1],
      [0.44, 0.480, 0.676, 0.42, -1],
      [0.47, 0.474, 0.674, 0.425, 1],
      [0.56, 0.535, 0.656, 0.52, 1],
      [0.66, 0.632, 0.632, 0.655, 1],
      [0.74, 0.668, 0.616, 0.75, -1],
      [0.77, 0.674, 0.614, 0.765, 1],
      [0.88, 0.752, 0.594, 0.9, 1],
      [1.00, 0.858, 0.574, 1.04, 1]
    ]);
    const TONE = { dark: '#1f4c3b', mid: '#2d664b', light: '#5b9a6e', hi: '#8dc98f', trunk: '#5e3d24' };
    const TEAT = { dark: '#2f6b3d', mid: '#448a4c', light: '#8fc36a' };

    function drawHome(g, x, base, u, T, wave) {
      g.save(); g.translate(x, base); g.scale(u, u);
      // stone terrace base
      rrect(g, -26, -3.2, 52, 3.6, 0.8); fillStroke(g, '#a8977f', OUT, 0.55);
      // stone lower storey
      rrect(g, -22, -10.5, 44, 8.2, 0.6);
      const sg = g.createLinearGradient(0, -10.5, 0, 0); sg.addColorStop(0, '#c6b296'); sg.addColorStop(1, '#9c866a');
      fillStroke(g, sg, OUT, 0.68);
      // stone blocks
      g.save(); g.beginPath(); g.rect(-21.5, -10, 43, 7.2); g.clip();
      g.strokeStyle = 'rgba(88,68,46,.45)'; g.lineWidth = 0.38;
      for (let r = 0; r < 4; r++) {
        const yy = -10 + r * 2.2;
        g.beginPath(); g.moveTo(-22, yy); g.lineTo(22, yy); g.stroke();
        for (let c = 0; c < 9; c++) { const xx = -22 + c * 5.4 + (r % 2) * 2.7; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 2.2); g.stroke(); }
      }
      g.restore();
      // wood upper storey
      const wg = g.createLinearGradient(0, -20, 0, -10); wg.addColorStop(0, '#a4703f'); wg.addColorStop(1, '#6f4727');
      rrect(g, -22.4, -20, 44.8, 9.6, 0.5); fillStroke(g, wg, OUT, 0.68);
      g.strokeStyle = 'rgba(50,28,12,.45)'; g.lineWidth = 0.38;
      for (let i = -19; i < 22; i += 3.3) { g.beginPath(); g.moveTo(i, -19.3); g.lineTo(i, -11); g.stroke(); }
      g.fillStyle = 'rgba(255,220,160,.16)'; g.fillRect(-22, -19.8, 44, 0.9);
      // slate roof
      g.beginPath(); g.moveTo(-27.5, -19.0); g.lineTo(-1, -31.6); g.lineTo(27.0, -19.0); g.lineTo(23.0, -16.6); g.lineTo(-1, -27.6); g.lineTo(-24.6, -16.6); g.closePath();
      const rg = g.createLinearGradient(0, -31, 12, -17); rg.addColorStop(0, '#7f8fa8'); rg.addColorStop(0.5, '#4f5d76'); rg.addColorStop(1, '#333d53');
      fillStroke(g, rg, OUT, 0.72);
      g.save(); g.strokeStyle = 'rgba(200,215,235,.32)'; g.lineWidth = 0.42;
      for (let i = 1; i < 9; i++) { const t = i / 9; g.beginPath(); g.moveTo(-27.5 + 26.5 * t, -19 + 12.2 * t); g.lineTo(-24.6 + 23.6 * t, -16.6 + 10.6 * t); g.stroke(); g.beginPath(); g.moveTo(-1 + 28 * t, -31.6 + 12.2 * t); g.lineTo(-1 + 24 * t, -27.6 + 10.6 * t); g.stroke(); }
      g.restore();
      curve(g, [-26.4, -19.2, -1, -31.1, 26, -19.2], 0.7, 'rgba(240,246,255,.75)');
      // chimney
      rrect(g, 12.5, -32.5, 4.4, 11, 0.4); fillStroke(g, '#9b8a76', OUT, 0.5);
      rrect(g, 11.9, -33.6, 5.6, 1.8, 0.5); fillStroke(g, '#6d5c4d', OUT, 0.45);
      // windows
      [[-15.2, -15.6], [9.8, -15.6]].forEach(function (p) {
        rrect(g, p[0], p[1], 7.4, 6.4, 0.6); fillStroke(g, '#3b2416', OUT, 0.5);
        rrect(g, p[0] + 0.9, p[1] + 0.9, 5.6, 4.6, 0.4); fillStroke(g, '#ffd68a', null);
        line(g, p[0] + 3.7, p[1] + 0.9, p[0] + 3.7, p[1] + 5.5, 0.45, '#5a3418'); line(g, p[0] + 0.9, p[1] + 3.2, p[0] + 6.5, p[1] + 3.2, 0.45, '#5a3418');
        // flower box
        rrect(g, p[0] - 0.4, p[1] + 6.2, 8.2, 1.7, 0.5); fillStroke(g, '#7a4a28', OUT, 0.4);
        for (let i = 0; i < 5; i++) circ(g, p[0] + 0.6 + i * 1.6, p[1] + 6.0, 0.75, i % 2 ? '#f6a52f' : '#e2536e', OUT, 0.25);
      });
      // main door (warm inside)
      g.beginPath(); g.moveTo(-13.2, -2.8); g.lineTo(-13.2, -10.4); g.quadraticCurveTo(-13.2, -15.8, -8.2, -15.8); g.quadraticCurveTo(-3.2, -15.8, -3.2, -10.4); g.lineTo(-3.2, -2.8); g.closePath();
      const dg = g.createLinearGradient(0, -15.8, 0, -2.8); dg.addColorStop(0, '#5a2c1b'); dg.addColorStop(1, '#2f160d');
      fillStroke(g, dg, OUT, 0.6);
      // inner warm glow
      g.beginPath(); g.ellipse(-8.2, -7.4, 3.4, 5.8, 0, 0, TAU); g.fillStyle = 'rgba(255,186,96,.28)'; g.fill();
      // open door leaf
      g.beginPath(); g.moveTo(-13.2, -15.0); g.quadraticCurveTo(-17.5, -13.5, -17.8, -9.5); g.lineTo(-17.8, -2.8); g.lineTo(-13.2, -2.8); g.closePath();
      fillStroke(g, '#7d4a28', OUT, 0.55);
      curve(g, [-16.4, -11.4, -14.8, -11.8, -14.4, -10.2, -14.8, -8.8, -16.4, -9.2], 0.4, 'rgba(240,196,110,.7)');
      // marigold toran over the door
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, dx = -13.4 + t * 10.4;
        const dy = -16.2 - Math.sin(t * Math.PI) * 1.3 + Math.sin(t * Math.PI * 3) * 0.45 + 2.4 * t * (1 - t) * 2.4;
        circ(g, dx, dy, 0.72, i % 2 ? '#f6a52f' : '#ffc53d', OUT, 0.28);
        if (i % 4 === 1) ell(g, dx - 0.4, dy + 1.3, 0.6, 0.3, 0.6, '#4b8a41', null);
      }
      // small diya by door and steps
      glow(g, -11.4, -4.6, 4.5, '#ffb45a', 0.5);
      ell(g, -11.4, -4.4, 1.15, 0.55, 0, '#8c4a2a', OUT, 0.3);
      g.beginPath(); g.moveTo(-11.4, -5.0); g.quadraticCurveTo(-10.4, -6.6, -11.25, -8.1); g.quadraticCurveTo(-12.3, -6.6, -11.4, -5.0); g.fillStyle = '#ffd46e'; g.fill();
      // steps
      rrect(g, -15.5, -3.0, 17, 2.2, 0.5); fillStroke(g, '#b8a488', OUT, 0.45);
      rrect(g, -17.4, -1.2, 21.4, 2.0, 0.5); fillStroke(g, '#a8947a', OUT, 0.45);
      // flower pots right
      [[14.8, '#d9553a'], [19.2, '#e8a03a']].forEach(function (pp, i) {
        poly(g, [[pp[0] - 1.6, -3.0], [pp[0] + 1.6, -3.0], [pp[0] + 1.1, 0.2], [pp[0] - 1.1, 0.2]], '#a3542f', OUT, 0.4);
        circ(g, pp[0], -3.7, 1.55, '#3f773c', null); circ(g, pp[0] - 0.5, -4.6, 1.05, '#5b9a55', null);
        for (let k = 0; k < 3; k++) circ(g, pp[0] - 1.0 + k * 1.0, -5.2 - (k % 2) * 0.5, 0.62, k % 2 ? '#f6a52f' : pp[1], null);
      });
      g.restore();
      // chimney smoke (drawn in scaled coords approximating px)
      drawSmoke(g, x + 14.7 * u, base - 34 * u, u, T, 0.6, '#efe7df');
    }

    function bg(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T, p = env.p;
      // sky
      const sky = vgrad(g, 0, H * 0.6, [[0, '#4f84b8'], [0.42, '#93c0dc'], [0.74, '#e9d6b9'], [1, '#ffe7bd']]);
      g.fillStyle = sky; g.fillRect(0, 0, W, H * 0.64);
      // sun glow
      glow(g, W * 0.78, H * 0.33, W * 0.34, '#ffe2a0', 0.55);
      circ(g, W * 0.78, H * 0.33, u * 3.1, 'rgba(255,246,218,.95)', null);
      glow(g, W * 0.78, H * 0.33, u * 13, '#fff0c8', 0.5);
      // clouds
      const cd = (T * 2.2) % (W + 240);
      drawCloud(g, ((W * 0.12 + cd) % (W + 240)) - 120, H * 0.16, u * 7.5, '#fff7ec', 0.82, T, 1);
      drawCloud(g, ((W * 0.55 + cd * 0.7) % (W + 240)) - 120, H * 0.24, u * 5.5, '#fff3e0', 0.72, T, 2);
      drawCloud(g, ((W * 0.86 + cd * 0.5) % (W + 260)) - 130, H * 0.11, u * 4.6, '#fff7ec', 0.66, T, 3);
      drawCloud(g, ((W * 0.32 + cd * 0.85) % (W + 240)) - 120, H * 0.075, u * 4.1, '#fff7ec', 0.5, T, 4);
      // birds crossing
      for (let i = 0; i < 7; i++) {
        const bx = ((T * (16 + i * 2.2) + W * 0.08 + i * W * 0.035) % (W + 100)) - 50;
        const by = H * (0.2 + i * 0.016) - Math.sin((bx / W) * 5) * H * 0.025;
        drawBird(g, bx, by, u * (1.1 + (i % 3) * 0.25), T * 6.5 + i * 1.3, '#3b3a52');
      }
      // Dhauladhar range
      const peaks = [[-0.04, 0.43], [0.04, 0.36], [0.1, 0.385], [0.175, 0.31], [0.235, 0.355], [0.3, 0.285], [0.36, 0.34], [0.43, 0.30], [0.5, 0.355], [0.57, 0.27], [0.635, 0.325], [0.71, 0.30], [0.78, 0.36], [0.86, 0.31], [0.93, 0.37], [1.04, 0.335]];
      g.save();
      g.beginPath(); g.moveTo(-10, H * 0.62);
      peaks.forEach(function (pk, i) {
        const px = pk[0] * W, py = pk[1] * H;
        if (i === 0) g.lineTo(px, py);
        else { const prev = peaks[i - 1]; g.quadraticCurveTo((prev[0] * W + px) / 2 + u * 0.8, Math.min(py, prev[1] * H) * 0.98, px, py); }
      });
      g.lineTo(W + 10, H * 0.62); g.closePath();
      const mg = g.createLinearGradient(0, H * 0.26, 0, H * 0.6);
      mg.addColorStop(0, '#8c9ec8'); mg.addColorStop(0.5, '#9aa6c8'); mg.addColorStop(1, '#c8bfcb');
      g.fillStyle = mg; g.fill();
      // snow caps (hand-cut look)
      peaks.forEach(function (pk, i) {
        if (pk[1] > 0.37) return;
        const px = pk[0] * W, py = pk[1] * H;
        const sw = W * 0.032 + u * 1.8, sh = H * 0.052;
        g.beginPath(); g.moveTo(px, py + 1);
        g.lineTo(px + sw, py + sh * 1.1); g.lineTo(px + sw * 0.42, py + sh * 0.72); g.lineTo(px + sw * 0.12, py + sh * 1.25);
        g.lineTo(px - sw * 0.18, py + sh * 0.7); g.lineTo(px - sw * 0.5, py + sh * 1.2); g.lineTo(px - sw, py + sh * 1.08); g.closePath();
        g.fillStyle = 'rgba(247,249,255,.93)'; g.fill();
        g.beginPath(); g.moveTo(px - sw * 0.2, py + sh * 0.78); g.lineTo(px + sw * 0.1, py + sh * 1.25); g.lineTo(px + sw * 0.4, py + sh * 0.76); g.closePath();
        g.fillStyle = 'rgba(168,184,222,.55)'; g.fill();
      });
      g.restore();
      // second, closer blue-green ridge with pines
      g.beginPath(); g.moveTo(-10, H * 0.7);
      g.quadraticCurveTo(W * 0.12, H * 0.45, W * 0.26, H * 0.5); g.quadraticCurveTo(W * 0.4, H * 0.54, W * 0.52, H * 0.47);
      g.quadraticCurveTo(W * 0.68, H * 0.4, W * 0.82, H * 0.49); g.quadraticCurveTo(W * 0.92, H * 0.53, W + 10, H * 0.44);
      g.lineTo(W + 10, H * 0.72); g.closePath();
      const rg2 = g.createLinearGradient(0, H * 0.4, 0, H * 0.72); rg2.addColorStop(0, '#6f8ba0'); rg2.addColorStop(1, '#5e8a80');
      g.fillStyle = rg2; g.fill();
      // far pine silhouettes along ridge
      for (let i = 0; i < 26; i++) {
        const fx = (i + 0.4) / 26 * W, fy = H * (0.525 - 0.07 * Math.sin(i * 0.9) + 0.025 * Math.sin(i * 2.3));
        drawPine(g, fx, fy + u * 2, u * (6.5 + (i % 4) * 1.6), Math.sin(T * 0.8 + i) * 0.5, { dark: '#4a7c7c', mid: '#55898a', light: '#7ea9a2', trunk: '#3e5a5c' }, i);
      }
      // mist band
      const mist = g.createLinearGradient(0, H * 0.48, 0, H * 0.62);
      mist.addColorStop(0, 'rgba(255,240,220,0)'); mist.addColorStop(0.55, 'rgba(255,240,220,.36)'); mist.addColorStop(1, 'rgba(255,240,220,0)');
      g.fillStyle = mist; g.fillRect(0, H * 0.48, W, H * 0.14);

      // hillside
      g.beginPath(); g.moveTo(-10, H * 0.655);
      g.quadraticCurveTo(W * 0.22, H * 0.6, W * 0.5, H * 0.615); g.quadraticCurveTo(W * 0.8, H * 0.62, W + 10, H * 0.56);
      g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath();
      const hg = g.createLinearGradient(0, H * 0.58, 0, H); hg.addColorStop(0, '#7aa85b'); hg.addColorStop(0.35, '#5f9a4f'); hg.addColorStop(1, '#3d7440');
      g.fillStyle = hg; g.fill();
      // tea terraces on the hillside (curved contour rows)
      function contour(off, col, w, a) {
        g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round';
        g.beginPath();
        for (let i = 0; i <= 20; i++) {
          const fx = i / 20 * W;
          const baseY = H * (0.655 - 0.075 * (fx / W)) + off * u;
          const yy = baseY + Math.sin(fx / W * 6.5 + off * 0.16) * u * 1.5;
          if (i === 0) g.moveTo(fx, yy); else g.lineTo(fx, yy);
        }
        g.stroke(); g.restore();
      }
      for (let r = 0; r < 9; r++) {
        contour(8 + r * 4.6, r % 2 ? '#3c7a42' : '#8fc267', u * (1.35 + (r > 5 ? 0.8 : 0)), 0.75);
        contour(9.8 + r * 4.6, '#2f693a', u * 0.5, 0.5);
      }
      // tea bushes mid-distance (right hillside)
      for (let r = 0; r < 5; r++) {
        const rowY = H * (0.585 + r * 0.022);
        const n = Math.round(W / (u * 7.5));
        drawTeaRow(g, W * (0.52 - r * 0.03), rowY, W * 0.52, n, u * (1.5 + r * 0.42), T, 0.8, { dark: '#2f6b3d', mid: '#468c4e', light: '#8cc367' }, r + 2);
      }
      // warm morning light wash
      const lw = g.createLinearGradient(W, 0, W * 0.3, H * 0.75);
      lw.addColorStop(0, 'rgba(255,214,140,.22)'); lw.addColorStop(0.5, 'rgba(255,214,140,.05)'); lw.addColorStop(1, 'rgba(255,214,140,0)');
      g.fillStyle = lw; g.fillRect(0, 0, W, H);
      // path
      drawTrail(g, env, path1, '#e2c69a', 0.96, 1);
      // home + family
      const hx = W * 0.205, hb = H * 0.704;
      const waveAmt = clamp(1 - p * 2.4, 0, 1);
      drawHome(g, hx, hb, u * 0.94, T, waveAmt);
      // family at the door (left of the doli)
      const famY = hb + u * 1.8;
      drawFolk(g, hx - u * 15.5, famY, u * 16.5, { type: 'man', main: '#e9d9ba', second: '#d2602a', cap: '#c98a2f', moustache: true, namaste: true, phase: 0.3 }, T);
      drawFolk(g, hx - u * 9.2, famY + u * 0.3, u * 15.2, { type: 'kid', main: '#d9583e', second: '#f0c874', cap: '#3f6b4a', wave: waveAmt, phase: 1.2 }, T);
      drawFolk(g, hx - u * 21.6, famY + u * 0.2, u * 17.5, { type: 'woman', main: '#b8324a', light: '#e8647a', dupatta: '#f0a04a', second: '#f6d489', wave: waveAmt, phase: 0.7 }, T);
      // tiny far house on right ridge
      g.save(); g.globalAlpha = 0.85;
      drawHome(g, W * 0.86, H * 0.594, u * 0.38, T, 0);
      g.restore();
    }

    const items = [
      { z: 0.30, draw: function (g, env) { drawPine(g, env.W * 0.585, env.H * 0.662, env.u * 55, Math.sin(env.T * 1.1 + 1), TONE, 1); } },
      { z: 0.33, draw: function (g, env) { drawTeaRow(g, env.W * 0.47, env.H * 0.712, env.W * 0.1, 6, env.u * 2.6, env.T, 0.9, TEAT, 3); } },
      { z: 0.40, draw: function (g, env) { drawPine(g, env.W * 0.915, env.H * 0.64, env.u * 46, Math.sin(env.T * 1.1 + 2), TONE, 2); } },
      { z: 0.56, draw: function (g, env) { drawTeaRow(g, env.W * 0.60, env.H * 0.678, env.W * 0.15, 8, env.u * 2.3, env.T, 0.9, TEAT, 5); } },
      { z: 0.70, draw: function (g, env) { drawTeaRow(g, env.W * 0.70, env.H * 0.648, env.W * 0.1, 6, env.u * 1.8, env.T, 0.7, TEAT, 7); } },
      { z: 0.015, draw: function (g, env) { drawPine(g, env.W * 0.04, env.H * 0.86, env.u * 104, Math.sin(env.T * 0.9 + 0.5) * 1.5, TONE, 4); } },
      { z: 0.02, draw: function (g, env) { drawPine(g, env.W * 1.0, env.H * 0.88, env.u * 82, Math.sin(env.T * 0.9 + 1.4) * 1.5, TONE, 5); } }
    ];

    const motes = [];
    (function () { const rng = PB.mulberry32(11); for (let i = 0; i < 26; i++) motes.push({ x: rng(), y: rng(), r: 0.5 + rng() * 1.2, ph: rng() * 6.28, sp: 0.2 + rng() * 0.5 }); })();

    function front(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T;
      // drifting golden motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const x = ((m.x + T * 0.006 * m.sp) % 1.05) * W + Math.sin(T * 0.5 + m.ph) * u * 2.5;
        const y = (m.y + Math.sin(T * 0.3 + m.ph * 2) * 0.02) * H;
        g.globalAlpha = 0.35 + 0.35 * Math.sin(T * 1.4 + m.ph);
        circ(g, x, y, u * m.r * 0.3, '#fff2c8', null);
      }
      g.globalAlpha = 1;
      // foreground grass blades bottom-left
      const sw = Math.sin(T * 1.3) * 0.12;
      for (let i = 0; i < 14; i++) {
        const bx = W * (0.01 + i * 0.022), by = H * 1.01, bh = u * (7 + (i % 5) * 2.2);
        curve(g, [bx, by, bx + bh * 0.35 + sw * bh, by - bh * 0.55, bx + sw * 1.8 * bh + bh * 0.25, by - bh], Math.max(1.6, u * 0.38), i % 3 === 0 ? '#2f5d3c' : '#3f7347');
      }
      // butterfly
      const fx = W * 0.68 + Math.sin(T * 0.5) * W * 0.06, fy = H * 0.66 + Math.sin(T * 1.3) * u * 2.5;
      const fl = 0.4 + 0.6 * Math.abs(Math.sin(T * 9));
      g.save(); g.translate(fx, fy); g.scale(1, 1);
      ell(g, -u * 0.55 * fl, 0, u * 0.6 * fl + 0.6, u * 0.42, -0.4, '#ffd36e', null); ell(g, u * 0.55 * fl, 0, u * 0.6 * fl + 0.6, u * 0.42, 0.4, '#ffb347', null);
      g.restore();
    }

    A.scenes[1] = { bg: bg, items: items, front: front, path: path1, pace: function (p) { return p < 0.3 ? 0.82 : (p > 0.9 ? 0.95 : 1.0); }, glow: function (p) { return 0.08 + 0.12 * clamp((p - 0.5) / 0.5, 0, 1); }, dust: '#e9d2ab' };
  })();

  /* ============================================================
     SCENE 2 — TERRACED FIELDS, DESCENT
     ============================================================ */
  (function () {
    const path2 = mkPath([
      [0.00, 0.03, 0.352, 0.99, 1],
      [0.10, 0.18, 0.360, 0.88, 1],
      [0.22, 0.39, 0.375, 0.74, 1],
      [0.34, 0.55, 0.382, 0.665, 1],
      [0.40, 0.68, 0.396, 0.585, 1],
      [0.43, 0.755, 0.428, 0.56, 1],
      [0.455, 0.752, 0.436, 0.555, -1],
      [0.50, 0.62, 0.458, 0.505, -1],
      [0.57, 0.39, 0.470, 0.45, -1],
      [0.62, 0.20, 0.492, 0.40, -1],
      [0.645, 0.112, 0.53, 0.375, -1],
      [0.665, 0.118, 0.545, 0.37, 1],
      [0.71, 0.23, 0.592, 0.32, 1],
      [0.78, 0.49, 0.604, 0.265, 1],
      [0.83, 0.73, 0.615, 0.215, 1],
      [0.86, 0.858, 0.652, 0.19, 1],
      [0.878, 0.862, 0.662, 0.185, -1],
      [0.915, 0.72, 0.736, 0.155, -1],
      [0.96, 0.48, 0.768, 0.12, -1],
      [1.00, 0.19, 0.805, 0.095, -1]
    ]);
    const TONE = { dark: '#24583d', mid: '#3a7850', light: '#79b171', hi: '#b6dc9a', trunk: '#5a3b24' };

    function terraceBand(g, topFn, botFn, fillA, fillB, x0, x1, cropCol) {
      g.save();
      g.beginPath();
      const N = 24;
      for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N); const y = topFn(x); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      for (let i = N; i >= 0; i--) { const x = lerp(x0, x1, i / N); const y = botFn(x); g.lineTo(x, y); }
      g.closePath();
      const gr = g.createLinearGradient(0, topFn((x0 + x1) / 2), 0, botFn((x0 + x1) / 2) + H_REF * 0.1);
      gr.addColorStop(0, fillA); gr.addColorStop(1, fillB);
      g.fillStyle = gr; g.fill();
      // crop rows following the band
      g.clip();
      g.strokeStyle = cropCol; g.lineWidth = Math.max(1, U_REF * 0.65); g.lineCap = 'round';
      for (let r = 1; r <= 5; r++) {
        const f = r / 6;
        g.globalAlpha = 0.5 - f * 0.18;
        g.beginPath();
        for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N); const y = lerp(topFn(x), botFn(x), f); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke();
      }
      g.restore();
    }
    // refs set in bg (for helper above)
    let H_REF = 600, U_REF = 6;

    function bg(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T;
      H_REF = H; U_REF = u;
      // sky
      g.fillStyle = vgrad(g, 0, H * 0.42, [[0, '#5a95cf'], [0.5, '#a8d0e6'], [1, '#f4e6c8']]); g.fillRect(0, 0, W, H * 0.45);
      glow(g, W * 0.2, H * 0.15, W * 0.3, '#fff2cc', 0.5);
      circ(g, W * 0.2, H * 0.15, u * 2.6, 'rgba(255,248,225,.95)', null);
      const cd = (T * 3.2) % (W + 260);
      drawCloud(g, ((W * 0.25 + cd) % (W + 260)) - 130, H * 0.11, u * 6.4, '#ffffff', 0.85, T, 1);
      drawCloud(g, ((W * 0.68 + cd * 0.7) % (W + 260)) - 130, H * 0.075, u * 4.8, '#fffaf0', 0.75, T, 2);
      drawCloud(g, ((W * 0.95 + cd * 0.5) % (W + 240)) - 120, H * 0.17, u * 4.2, '#ffffff', 0.62, T, 3);
      for (let i = 0; i < 6; i++) {
        const bx = ((T * (18 + i * 2.5) + W * 0.1 + i * W * 0.04) % (W + 100)) - 50;
        drawBird(g, bx, H * (0.13 + i * 0.014) - Math.sin(bx / W * 4) * H * 0.02, u * (1.0 + (i % 3) * 0.25), T * 6.8 + i, '#34405a');
      }
      // distant blue-green mountains
      g.beginPath(); g.moveTo(-10, H * 0.3);
      g.quadraticCurveTo(W * 0.12, H * 0.16, W * 0.26, H * 0.23); g.quadraticCurveTo(W * 0.42, H * 0.12, W * 0.6, H * 0.22);
      g.quadraticCurveTo(W * 0.78, H * 0.13, W + 10, H * 0.24); g.lineTo(W + 10, H * 0.36); g.lineTo(-10, H * 0.36); g.closePath();
      g.fillStyle = vgrad(g, H * 0.12, H * 0.36, [[0, '#6f8fbb'], [1, '#93b4b4']]); g.fill();
      // snowy far tips
      [[0.12, 0.175, 0.04], [0.42, 0.135, 0.05], [0.78, 0.145, 0.045]].forEach(function (s) {
        g.beginPath(); g.moveTo(W * s[0], H * s[1] - 2); g.lineTo(W * (s[0] + s[2]), H * (s[1] + 0.045)); g.lineTo(W * (s[0] - s[2]), H * (s[1] + 0.05)); g.closePath();
        g.fillStyle = 'rgba(246,250,255,.85)'; g.fill();
      });
      // hillside base
      g.fillStyle = vgrad(g, H * 0.24, H, [[0, '#4f8f66'], [0.5, '#4a8a4a'], [1, '#3a6f3c']]);
      g.beginPath(); g.moveTo(-10, H * 0.3); g.quadraticCurveTo(W * 0.4, H * 0.24, W + 10, H * 0.3); g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath(); g.fill();

      // terraces: a fan of green steps descending left→right
      const levels = [
        { top: function (x) { return H * 0.285 + (x / W) * H * 0.05 + Math.sin(x / W * 5.2) * u * 1.2; }, bot: function (x) { return H * 0.365 + (x / W) * H * 0.055 + Math.sin(x / W * 5.2 + 0.5) * u * 1.4; }, a: '#86b96b', b: '#5f9a52' },
        { top: function (x) { return H * 0.39 + (x / W) * H * 0.035 + Math.sin(x / W * 4.6 + 0.8) * u * 1.5; }, bot: function (x) { return H * 0.475 + (x / W) * H * 0.032 + Math.sin(x / W * 4.6 + 1.2) * u * 1.7; }, a: '#77b060', b: '#4f8c48' },
        { top: function (x) { return H * 0.51 + (x / W) * H * 0.02 + Math.sin(x / W * 4.2 + 1.7) * u * 1.8; }, bot: function (x) { return H * 0.605 + (x / W) * H * 0.022 + Math.sin(x / W * 4.2 + 2.1) * u * 2.0; }, a: '#7cb35e', b: '#4c8845' },
        { top: function (x) { return H * 0.636 + (x / W) * H * 0.018 + Math.sin(x / W * 3.8 + 2.5) * u * 2.0; }, bot: function (x) { return H * 0.742 + (x / W) * H * 0.016 + Math.sin(x / W * 3.8 + 2.9) * u * 2.2; }, a: '#6ea655', b: '#417c3f' },
        { top: function (x) { return H * 0.775 + (x / W) * H * 0.012 + Math.sin(x / W * 3.3 + 3.3) * u * 2.2; }, bot: function (x) { return H * 0.9 + Math.sin(x / W * 3.3 + 3.7) * u * 1.6; }, a: '#67a050', b: '#3a723c' }
      ];
      levels.forEach(function (lv, i) {
        terraceBand(g, lv.top, lv.bot, lv.a, lv.b, -10, W + 10, i % 2 ? '#d9e8a0' : '#356b37');
        // stone retaining wall along the bottom edge of each terrace
        g.save();
        g.beginPath();
        for (let k = 0; k <= 30; k++) { const x = lerp(-10, W + 10, k / 30); const y = lv.bot(x); if (k === 0) g.moveTo(x, y - u * 0.3); else g.lineTo(x, y - u * 0.3); }
        g.strokeStyle = 'rgba(62,48,36,.5)'; g.lineWidth = u * (1.2 + i * 0.25); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
        g.strokeStyle = i % 2 ? '#a8947b' : '#917f69'; g.lineWidth = u * (0.8 + i * 0.2); g.stroke();
        g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = u * 0.25; g.translate(0, -u * 0.4); g.stroke();
        g.restore();
      });
      // crop rows highlight arcs on terraces
      for (let i = 0; i < 5; i++) {
        const lv = levels[i];
        g.save(); g.globalAlpha = 0.5;
        for (let r = 0; r < 2; r++) {
          g.beginPath();
          for (let k = 0; k <= 24; k++) { const x = lerp(-10, W + 10, k / 24); const y = lerp(lv.top(x), lv.bot(x), 0.3 + r * 0.32) + Math.sin(x / W * 40 + r) * u * 0.25; if (k === 0) g.moveTo(x, y); else g.lineTo(x, y); }
          g.strokeStyle = '#d7e59c'; g.lineWidth = u * 0.45; g.setLineDash([u * 1.4, u * 1.2]); g.stroke();
        }
        g.restore();
      }

      // waterfall (left-mid) pouring down between terraces
      const wfx = W * 0.115, wfTop = H * 0.245, wfBot = H * 0.56;
      glow(g, wfx, (wfTop + wfBot) / 2, u * 16, '#d9f3ff', 0.28);
      g.save();
      g.beginPath();
      g.moveTo(wfx - u * 1.6, wfTop); g.quadraticCurveTo(wfx - u * 3.4, (wfTop + wfBot) / 2, wfx - u * 2.8, wfBot);
      g.lineTo(wfx + u * 2.8, wfBot); g.quadraticCurveTo(wfx + u * 2.2, (wfTop + wfBot) / 2, wfx + u * 1.6, wfTop); g.closePath();
      g.fillStyle = vgrad(g, wfTop, wfBot, [[0, 'rgba(236,250,255,.9)'], [0.55, 'rgba(160,224,240,.85)'], [1, 'rgba(245,252,255,.95)']]); g.fill();
      g.clip();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const fx = wfx - u * 2.2 + (i % 5) * u * 1.05;
        const yy = wfTop + ((T * u * (15 + (i % 3) * 4) + i * u * 9.5) % (wfBot - wfTop + u * 14)) - u * 4;
        g.lineWidth = u * (0.3 + (i % 3) * 0.12);
        g.beginPath(); g.moveTo(fx, yy); g.lineTo(fx + Math.sin(i) * u * 0.3, yy + u * 3.4); g.stroke();
      }
      g.restore();
      // splash mist at the bottom
      glow(g, wfx, wfBot, u * 9, '#ffffff', 0.5 + 0.06 * Math.sin(T * 4));
      // pool + stream winding to lower right
      g.save();
      g.beginPath(); g.moveTo(wfx - u * 4, wfBot);
      g.bezierCurveTo(W * 0.2, H * 0.6, W * 0.3, H * 0.62, W * 0.36, H * 0.66);
      g.bezierCurveTo(W * 0.28, H * 0.7, W * 0.44, H * 0.76, W * 0.58, H * 0.82);
      g.bezierCurveTo(W * 0.7, H * 0.86, W * 0.8, H * 0.9, W * 0.94, H * 0.98);
      g.lineWidth = u * 3.2; g.strokeStyle = 'rgba(52,96,130,.55)'; g.lineCap = 'round'; g.stroke();
      g.lineWidth = u * 2.1; g.strokeStyle = '#7fc6dd'; g.stroke();
      g.lineWidth = u * 0.75; g.strokeStyle = 'rgba(240,252,255,.85)'; g.setLineDash([u * 2.4, u * 3.2]); g.lineDashOffset = -T * u * 14; g.stroke();
      g.restore();

      // little slate-roof houses on the hill
      function hut(hx, hy, s, rot) {
        g.save(); g.translate(hx, hy); g.scale(u * s, u * s); g.rotate(rot || 0);
        rrect(g, -7, -6, 14, 6.4, 0.4); fillStroke(g, '#d6c3a2', OUT, 0.55);
        g.beginPath(); g.moveTo(-9, -6); g.lineTo(0, -12.5); g.lineTo(9, -6); g.closePath(); fillStroke(g, '#586780', OUT, 0.6);
        rrect(g, -1.6, -4.8, 3.2, 5, 0.3); fillStroke(g, '#4a2c1a', OUT, 0.4);
        rrect(g, -5.6, -4.6, 2.3, 2.2, 0.3); fillStroke(g, '#ffd68a', OUT, 0.35);
        rrect(g, 3.3, -4.6, 2.3, 2.2, 0.3); fillStroke(g, '#ffd68a', OUT, 0.35);
        g.restore();
      }
      hut(W * 0.44, H * 0.30, 1.25, 0.03);
      hut(W * 0.65, H * 0.415, 1.05, -0.03);
      hut(W * 0.9, H * 0.50, 1.3, 0.02);
      drawSmoke(g, W * 0.44 + u * 3.6, H * 0.30 - u * 15.5, u * 0.8, T, 0.5, '#f1e9e0');

      // path under the doli
      drawTrail(g, env, path2, '#e6cda0', 0.95, 0.95);

      // goats grazing on terraces
      function goat(gx, gy, s, ph, flip) {
        g.save(); g.translate(gx, gy); g.scale(flip ? -s * u : s * u, s * u);
        const hb = Math.sin(T * 2.2 + ph) * 0.35;
        // legs
        [[-3.3, 0.3], [-2.2, -0.2], [2.3, 0.2], [3.3, -0.25]].forEach(function (l) { line(g, l[0], -4.2, l[0] + Math.sin(T * 2 + ph + l[1] * 3) * 0.25, 0, 0.95, '#4b382a'); });
        // body
        ell(g, 0, -5.4 + hb * 0.2, 4.1, 2.35, 0, '#f2ead9', OUT, 0.42);
        ell(g, -1.2, -6.1 + hb * 0.2, 2.2, 1.25, -0.2, '#fffaf0', null);
        ell(g, 2.3, -6.3 + hb * 0.2, 1.5, 1.0, 0.3, '#c9b79c', null);
        // head (grazing down & up)
        const hd = -0.5 + Math.sin(T * 1.1 + ph) * 0.45;
        g.save(); g.translate(4.2, -6.2 + hb * 0.2); g.rotate(hd + 0.35);
        ell(g, 1.5, -0.4, 1.7, 1.05, 0.2, '#f2ead9', OUT, 0.42);
        curve(g, [0.5, -1.1, 0.2, -2.3, -0.5, -2.8], 0.5, '#6b5642');
        curve(g, [1.1, -1.2, 1.3, -2.1, 0.8, -2.8], 0.45, '#6b5642');
        circ(g, 2.1, -0.7, 0.26, '#2a1a12', null);
        curve(g, [2.6, 0.2, 2.0, 0.9, 1.3, 0.5], 0.42, '#f6efe2');
        g.restore();
        // tail
        g.save(); g.translate(-4.0, -6.2 + hb * 0.2); g.rotate(-0.4 + Math.sin(T * 7 + ph) * 0.3);
        line(g, 0, 0, -0.9, -1.6, 0.6, '#e7dcc8'); g.restore();
        g.restore();
      }
      goat(W * 0.585, H * 0.455, 0.95, 0.4, false);
      goat(W * 0.67, H * 0.52, 1.05, 2.1, false);
      goat(W * 0.29, H * 0.61, 0.9, 3.2, true);

      // prayer flags & marigold string across the upper terrace
      function flagString(x1, y1, x2, y2, sag, n, cols, seed) {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
        curve(g, [x1, y1, mx, my, x2, y2], Math.max(1.2, u * 0.22), 'rgba(70,50,36,.7)');
        for (let i = 1; i < n; i++) {
          const t = i / n, a = 1 - t;
          const fx = a * a * x1 + 2 * a * t * mx + t * t * x2, fy = a * a * y1 + 2 * a * t * my + t * t * y2;
          const wv = Math.sin(T * 4.2 + i * 0.8 + seed) * u * 0.55;
          const fw = u * 1.35, fh = u * 1.8;
          g.beginPath(); g.moveTo(fx - fw / 2, fy); g.lineTo(fx + fw / 2, fy); g.lineTo(fx + fw / 2 + wv, fy + fh); g.lineTo(fx - fw / 2 + wv, fy + fh); g.closePath();
          g.fillStyle = cols[i % cols.length]; g.fill(); g.strokeStyle = 'rgba(42,26,16,.55)'; g.lineWidth = Math.max(0.6, u * 0.12); g.stroke();
        }
      }
      const flagCols = ['#2f6fce', '#f4f1e6', '#d94a3e', '#3f9a5c', '#f2c23a'];
      // poles
      line(g, W * 0.30, H * 0.30, W * 0.30, H * 0.48, u * 0.55, '#5b3d26');
      line(g, W * 0.58, H * 0.26, W * 0.58, H * 0.42, u * 0.5, '#5b3d26');
      flagString(W * 0.30, H * 0.31, W * 0.58, H * 0.27, u * 3.2, 13, flagCols, 1);
      line(g, W * 0.84, H * 0.43, W * 0.84, H * 0.58, u * 0.6, '#5b3d26');
      flagString(W * 0.58, H * 0.27, W * 0.84, H * 0.44, u * 3.4, 12, flagCols, 2);
      // marigold string lower
      const mg = ['#f6a52f', '#ffc53d'];
      (function () {
        const x1 = W * 0.36, y1 = H * 0.565, x2 = W * 0.99, y2 = H * 0.50, sag = u * 2.4;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
        curve(g, [x1, y1, mx, my, x2, y2], u * 0.24, 'rgba(70,50,36,.6)');
        for (let i = 1; i < 22; i++) {
          const t = i / 22, a = 1 - t;
          const fx = a * a * x1 + 2 * a * t * mx + t * t * x2, fy = a * a * y1 + 2 * a * t * my + t * t * y2 + Math.sin(T * 3 + i) * u * 0.16;
          circ(g, fx, fy + u * 0.5, u * 0.72, mg[i % 2], OUT, 0.25);
        }
      })();
    }

    const items = [
      { z: 0.36, draw: function (g, env) { drawPine(g, env.W * 0.615, env.H * 0.50, env.u * 34, Math.sin(env.T * 1.1 + 0.4), TONE, 1); } },
      { z: 0.27, draw: function (g, env) { drawPine(g, env.W * 0.94, env.H * 0.71, env.u * 46, Math.sin(env.T * 1.1 + 1.6), TONE, 2); } },
      { z: 0.21, draw: function (g, env) { drawTeaRow(g, env.W * 0.56, env.H * 0.672, env.W * 0.13, 7, env.u * 2.3, env.T, 0.8, { dark: '#2f6b3d', mid: '#448a4c', light: '#8fc36a' }, 9); } },
      { z: 0.16, draw: function (g, env) { drawCanopyTree(g, env.W * 0.07, env.H * 0.70, env.u * 48, env.T, { dark: '#22523d', mid: '#33704e', light: '#6aa66a', hi: '#a8d48c', trunk: '#5a3d26' }, 2); } },
      { z: 0.085, draw: function (g, env) { drawPine(g, env.W * 1.01, env.H * 0.86, env.u * 84, Math.sin(env.T * 0.9 + 0.8) * 1.5, TONE, 4); } }
    ];

    function front(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T;
      // foreground wildflowers & grass at bottom corners
      const sw = Math.sin(T * 1.4) * 0.14;
      for (let i = 0; i < 11; i++) {
        const bx = W * (0.985 - i * 0.018), by = H * 1.015, bh = u * (6 + (i % 4) * 2.4);
        curve(g, [bx, by, bx - bh * 0.25 + sw * bh, by - bh * 0.55, bx - sw * 1.7 * bh - bh * 0.3, by - bh], Math.max(1.6, u * 0.36), i % 2 ? '#2f5d3c' : '#41734a');
        if (i % 3 === 0) { circ(g, bx - sw * 1.7 * bh - bh * 0.3, by - bh, u * 0.72, i % 2 ? '#fff3d9' : '#ffd36e', null); circ(g, bx - sw * 1.7 * bh - bh * 0.3, by - bh, u * 0.26, '#e8902b', null); }
      }
      // spray droplets drifting from waterfall
      for (let i = 0; i < 10; i++) {
        const px = W * 0.115 + Math.sin(T * 0.6 + i * 1.7) * u * 5 + (i - 5) * u * 1.25;
        const py = H * 0.555 + Math.sin(T * 1.7 + i * 2.3) * u * 1.6 + (i % 3) * u * 1.1;
        g.globalAlpha = 0.5 + 0.3 * Math.sin(T * 2 + i);
        circ(g, px, py, u * 0.24, '#ffffff', null);
      }
      g.globalAlpha = 1;
    }

    A.scenes[2] = { bg: bg, items: items, front: front, path: path2, pace: function (p) { return p < 0.15 ? 0.95 : (p > 0.9 ? 0.88 : 1.02); }, glow: function (p) { return 0.12 + 0.1 * p; }, dust: '#e6cfa6' };
  })();

  /* ============================================================
     SCENE 3 — MAIDAN, OPEN PLAINS (the mountains fall behind)
     ============================================================ */
  (function () {
    const path3 = mkPath([
      [0.00, 0.040, 0.812, 0.82, 1],
      [0.12, 0.175, 0.772, 0.69, 1],
      [0.23, 0.305, 0.734, 0.585, 1],
      [0.34, 0.425, 0.702, 0.50, 1],
      [0.50, 0.565, 0.668, 0.40, 1],
      [0.68, 0.688, 0.628, 0.30, 1],
      [0.84, 0.788, 0.602, 0.215, 1],
      [1.00, 0.885, 0.584, 0.14, 1]
    ]);
    const TONE = { dark: '#2a5d3c', mid: '#3d7a4a', light: '#6fa85e', hi: '#a8d27e', trunk: '#5c3d24' };

    function drawKite(g, x, y, s, T, col, col2, seed) {
      const bob = Math.sin(T * 1.2 + seed) * s * 0.25;
      g.save(); g.translate(x, y + bob); g.rotate(0.45 + Math.sin(T * 1.3 + seed) * 0.22);
      g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.72, 0); g.lineTo(0, s * 1.15); g.lineTo(-s * 0.72, 0); g.closePath();
      fillStroke(g, col, 'rgba(40,30,40,.6)', Math.max(1, s * 0.055));
      g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 1.15); g.lineTo(s * 0.72, 0); g.closePath(); g.fillStyle = col2; g.fill();
      g.beginPath(); g.moveTo(0, s * 1.15);
      for (let i = 1; i <= 5; i++) { const t = i / 5; g.quadraticCurveTo(Math.sin(T * 5 + i + seed) * s * 0.35, s * 1.15 + (t - 0.1) * s * 1.7, Math.sin(T * 3 + i * 1.2 + seed) * s * 0.55, s * 1.15 + t * s * 1.8); }
      g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = Math.max(0.8, s * 0.05); g.lineCap = 'round'; g.stroke();
      g.restore();
    }

    function bg(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T;
      // ---------- sky ----------
      g.fillStyle = vgrad(g, 0, H * 0.5, [[0, '#4f88c4'], [0.42, '#93c0de'], [0.78, '#f3dfbd'], [1, '#ffe9c2']]); g.fillRect(0, 0, W, H * 0.5);
      glow(g, W * 0.17, H * 0.2, W * 0.3, '#ffe7b0', 0.55);
      circ(g, W * 0.17, H * 0.2, u * 2.8, 'rgba(255,248,224,.96)', null);
      const cd = (T * 2.6) % (W + 280);
      drawCloud(g, ((W * 0.3 + cd) % (W + 280)) - 140, H * 0.12, u * 7.2, '#fffaf0', 0.85, T, 1);
      drawCloud(g, ((W * 0.7 + cd * 0.65) % (W + 280)) - 140, H * 0.2, u * 5.6, '#fff5e6', 0.75, T, 2);
      drawCloud(g, ((W * 0.95 + cd * 0.45) % (W + 260)) - 130, H * 0.07, u * 4.4, '#fffaf0', 0.62, T, 3);

      // ---------- kites + strings ----------
      const ax = W * 0.41, ay = H * 0.74;
      [[W * 0.66 + Math.sin(T * 0.4) * u * 2, H * 0.17, u * 3.3, '#e2536e', '#f6d489', 1],
       [W * 0.76 + Math.sin(T * 0.33 + 1) * u * 2.2, H * 0.27, u * 2.5, '#2f8f8a', '#ffe2a0', 2],
       [W * 0.56 + Math.sin(T * 0.5 + 2) * u * 1.6, H * 0.075, u * 2.1, '#f29a2e', '#c23a4a', 3]].forEach(function (k) {
        g.beginPath(); g.moveTo(k[0], k[1] + u);
        g.quadraticCurveTo((k[0] + ax) / 2 + u * 6, (k[1] + ay) / 2 + u * 15, ax, ay);
        g.strokeStyle = 'rgba(255,246,226,.4)'; g.lineWidth = Math.max(0.6, u * 0.13); g.stroke();
        drawKite(g, k[0], k[1], k[2], T, k[3], k[4], k[5]);
      });

      // ---------- birds ----------
      for (let i = 0; i < 8; i++) {
        const bx = ((T * (14 + i * 2.0) + W * 0.02 + i * W * 0.045) % (W + 100)) - 50;
        drawBird(g, bx, H * (0.24 + (i % 4) * 0.022) - Math.sin(bx / W * 5 + i) * H * 0.02, u * (1 + (i % 3) * 0.22), T * 6.4 + i * 1.1, '#3a3f58');
      }

      // ---------- far mountains (left, fading behind) ----------
      g.save();
      const mp = [[-0.03, 0.43], [0.03, 0.335], [0.075, 0.37], [0.13, 0.30], [0.18, 0.345], [0.235, 0.315], [0.29, 0.375], [0.34, 0.36], [0.4, 0.41], [0.46, 0.425]];
      g.beginPath(); g.moveTo(-10, H * 0.5);
      mp.forEach(function (pk, i) {
        const px = pk[0] * W, py = pk[1] * H;
        if (i === 0) g.lineTo(px, py);
        else { const pr = mp[i - 1]; g.quadraticCurveTo((pr[0] * W + px) / 2, Math.min(py, pr[1] * H) * 0.985, px, py); }
      });
      g.lineTo(W * 0.6, H * 0.46); g.lineTo(W * 0.6, H * 0.5); g.closePath();
      g.fillStyle = vgrad(g, H * 0.28, H * 0.5, [[0, 'rgba(124,146,190,.85)'], [1, 'rgba(170,178,200,.35)']]); g.fill();
      mp.forEach(function (pk) {
        if (pk[1] > 0.345) return;
        const px = pk[0] * W, py = pk[1] * H, sw = W * 0.018 + u, sh = H * 0.032;
        g.beginPath(); g.moveTo(px, py + 1); g.lineTo(px + sw, py + sh); g.lineTo(px, py + sh * 1.35); g.lineTo(px - sw, py + sh); g.closePath();
        g.fillStyle = 'rgba(246,249,255,.75)'; g.fill();
      });
      g.restore();

      // ---------- horizon haze + far treeline ----------
      const hz = g.createLinearGradient(0, H * 0.38, 0, H * 0.5);
      hz.addColorStop(0, 'rgba(255,236,205,0)'); hz.addColorStop(0.6, 'rgba(255,236,205,.55)'); hz.addColorStop(1, 'rgba(255,236,205,0)');
      g.fillStyle = hz; g.fillRect(0, H * 0.38, W, H * 0.12);
      g.fillStyle = '#5a7f6b';
      g.beginPath(); g.moveTo(-10, H * 0.468);
      for (let i = 0; i <= 40; i++) {
        const fx = i / 40 * (W + 10), fy = H * 0.46 - (i % 3 === 0 ? u * 1.3 : 0) - Math.abs(Math.sin(i * 1.9)) * u * 1.5;
        g.lineTo(fx, fy); g.lineTo(fx + u * 1.2, H * 0.47);
      }
      g.lineTo(W + 10, H * 0.48); g.lineTo(-10, H * 0.485); g.closePath(); g.fill();

      // ---------- fields ----------
      g.fillStyle = vgrad(g, H * 0.46, H, [[0, '#9bb765'], [0.3, '#7fa953'], [0.7, '#5f9646'], [1, '#407a3c']]);
      g.fillRect(0, H * 0.47, W, H * 0.53);
      // mustard patch (left, glowing yellow)
      g.beginPath(); g.moveTo(-10, H * 0.535); g.quadraticCurveTo(W * 0.18, H * 0.49, W * 0.4, H * 0.56);
      g.quadraticCurveTo(W * 0.34, H * 0.66, W * 0.12, H * 0.8); g.lineTo(-10, H * 0.84); g.closePath();
      g.fillStyle = vgrad(g, H * 0.5, H * 0.84, [[0, '#f0cf3f'], [0.55, '#e2b62f'], [1, '#c3992a']]); g.fill();
      g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#a67d1f'; g.lineWidth = Math.max(1, u * 0.4);
      for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(W * 0.02 + i * W * 0.045, H * 0.52 + i * H * 0.004); g.quadraticCurveTo(W * 0.12 + i * W * 0.03, H * 0.66, W * 0.0 + i * W * 0.06, H * 0.82); g.stroke(); }
      g.restore();
      // young wheat patch (right)
      g.beginPath(); g.moveTo(W * 0.62, H * 0.5); g.quadraticCurveTo(W * 0.8, H * 0.48, W + 10, H * 0.5); g.lineTo(W + 10, H * 0.72); g.quadraticCurveTo(W * 0.86, H * 0.66, W * 0.68, H * 0.56); g.closePath();
      g.fillStyle = vgrad(g, H * 0.48, H * 0.72, [[0, '#b7d36d'], [1, '#86b151']]); g.fill();
      // ploughed earth strip (bottom-left corner)
      g.beginPath(); g.moveTo(-10, H * 0.88); g.quadraticCurveTo(W * 0.14, H * 0.82, W * 0.3, H * 0.9); g.lineTo(W * 0.26, H * 1.02); g.lineTo(-10, H * 1.02); g.closePath();
      g.fillStyle = vgrad(g, H * 0.82, H, [[0, '#9c6e44'], [1, '#6f4a2c']]); g.fill();
      g.save(); g.strokeStyle = 'rgba(60,36,18,.4)'; g.lineWidth = Math.max(1, u * 0.5);
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-10, H * 0.885 + i * u * 2.6); g.quadraticCurveTo(W * 0.12, H * 0.83 + i * u * 2.8, W * 0.29, H * 0.9 + i * u * 2.3); g.stroke(); }
      g.restore();
      // faint field contour arcs across the green
      g.save(); g.globalAlpha = 0.35; g.strokeStyle = '#d4e59a'; g.lineWidth = Math.max(1, u * 0.45); g.setLineDash([u * 2.2, u * 1.6]);
      for (let r = 0; r < 4; r++) { g.beginPath(); for (let i = 0; i <= 20; i++) { const fx = W * (0.38 + i / 20 * 0.3); const fy = H * (0.52 + r * 0.035) + Math.sin(i * 0.5 + r) * u * 0.8; if (i === 0) g.moveTo(fx, fy); else g.lineTo(fx, fy); } g.stroke(); }
      g.restore();

      // ---------- tiny far village on horizon ----------
      (function () {
        const vx = W * 0.56, vy = H * 0.468, s = u * 0.36;
        g.save(); g.translate(vx, vy); g.scale(s, s);
        [[0, 0, 16, 8, '#5c6a7c'], [20, 1, 13, 7, '#647588'], [-20, 2, 12, 6, '#586779'], [40, 3, 15, 7, '#5c6a7c']].forEach(function (h) {
          g.fillStyle = '#d8c5a3'; g.fillRect(h[0], h[1] - h[3], h[2], h[3]);
          g.beginPath(); g.moveTo(h[0] - 2, h[1] - h[3]); g.lineTo(h[0] + h[2] / 2, h[1] - h[3] - 6); g.lineTo(h[0] + h[2] + 2, h[1] - h[3]); g.closePath(); g.fillStyle = h[4]; g.fill();
          g.fillStyle = 'rgba(255,206,120,.75)'; g.fillRect(h[0] + h[2] * 0.4, h[1] - h[3] * 0.6, 2.2, 2.6);
        });
        // temple spire
        g.fillStyle = '#e8d7b8'; g.fillRect(76, -16, 9, 16); g.beginPath(); g.moveTo(73, -16); g.quadraticCurveTo(80.5, -34, 80.5, -40); g.quadraticCurveTo(80.5, -34, 88, -16); g.closePath(); g.fill();
        g.fillStyle = '#e2b25a'; g.fillRect(80, -44, 1, 8); g.beginPath(); g.moveTo(81, -44); g.lineTo(87, -42); g.lineTo(81, -40); g.closePath(); g.fillStyle = '#e2536e'; g.fill();
        g.restore();
        drawSmoke(g, vx + u * 6, vy - u * 5, u * 0.5, T, 0.35, '#f4ede4');
      })();

      // ---------- road ----------
      drawTrail(g, env, path3, '#e4c795', 0.96, 1.08);

      // ---------- tillers in the field (left mid) ----------
      drawFolk(g, W * 0.13, H * 0.705, u * 13.5, { type: 'man', main: '#f1e3c7', second: '#c74a2d', cap: '#d8c9a8', moustache: true, phase: 0.6 }, T);
      drawFolk(g, W * 0.2, H * 0.725, u * 12.5, { type: 'woman', main: '#d9533c', light: '#f08a5a', dupatta: '#f2b24a', second: '#f6d489', wave: 0.7, phase: 1.7 }, T);
    }

    // haystack
    function drawHay(g, x, base, s, T) {
      g.save(); g.translate(x, base); g.scale(s, s);
      g.save(); g.globalAlpha = 0.28; g.fillStyle = '#120c06'; g.beginPath(); g.ellipse(0, 0.4, 11, 2.6, 0, 0, TAU); g.fill(); g.restore();
      g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(-10.5, -11, -4, -17); g.quadraticCurveTo(0, -21.5, 4.2, -17); g.quadraticCurveTo(10.6, -11, 9, 0); g.closePath();
      const hg = g.createLinearGradient(-9, -18, 9, 0); hg.addColorStop(0, '#f2cf7a'); hg.addColorStop(0.5, '#d9a94a'); hg.addColorStop(1, '#a67c32');
      fillStroke(g, hg, OUT, 0.6);
      g.save(); g.clip(); g.strokeStyle = 'rgba(120,84,30,.5)'; g.lineWidth = 0.42;
      for (let i = -8; i <= 8; i += 1.7) { g.beginPath(); g.moveTo(i * 0.55, -22); g.quadraticCurveTo(i * 1.05, -10, i * 1.15, 1); g.stroke(); }
      g.restore();
      // stray straws
      for (let i = 0; i < 5; i++) { g.save(); g.translate(Math.sin(i * 2.2) * 6, -19); g.rotate(Math.sin(T * 1.4 + i) * 0.12 + (i - 2) * 0.3); line(g, 0, 0, 0, -4.5, 0.5, '#dfb052'); g.restore(); }
      g.restore();
    }

    // neem / desi tree with spreading crown
    function drawNeem(g, x, base, h, T, seed) {
      const sw = Math.sin(T * 0.8 + seed) * h * 0.014, sw2 = Math.sin(T * 0.8 + seed + 0.7) * h * 0.018;
      g.save();
      g.save(); g.globalAlpha = 0.26; g.fillStyle = '#0d0906'; g.beginPath(); g.ellipse(x, base + h * 0.01, h * 0.2, h * 0.035, 0, 0, TAU); g.fill(); g.restore();
      const tg = g.createLinearGradient(x - h * 0.05, 0, x + h * 0.05, 0);
      tg.addColorStop(0, '#3a2616'); tg.addColorStop(0.5, '#6a482a'); tg.addColorStop(1, '#33200f');
      g.fillStyle = tg;
      g.beginPath(); g.moveTo(x - h * 0.055, base); g.quadraticCurveTo(x - h * 0.03, base - h * 0.2, x - h * 0.035 + sw * 0.3, base - h * 0.36);
      g.lineTo(x + h * 0.035 + sw * 0.3, base - h * 0.36); g.quadraticCurveTo(x + h * 0.045, base - h * 0.18, x + h * 0.075, base); g.closePath(); g.fill();
      ink(g, Math.max(0.7, h * 0.008), 'rgba(26,15,9,.65)'); g.stroke();
      // three spreading boughs
      line(g, x - h * 0.01, base - h * 0.3, x - h * 0.22 + sw, base - h * 0.46, h * 0.036, '#4b301b');
      line(g, x + h * 0.01, base - h * 0.3, x + h * 0.24 + sw, base - h * 0.45, h * 0.034, '#553a1f');
      line(g, x, base - h * 0.32, x + h * 0.02 + sw2, base - h * 0.52, h * 0.032, '#4b301b');
      line(g, x - h * 0.12, base - h * 0.4, x - h * 0.3 + sw2, base - h * 0.52, h * 0.024, '#553a1f');
      line(g, x + h * 0.13, base - h * 0.39, x + h * 0.32 + sw2, base - h * 0.5, h * 0.022, '#4b301b');
      // layered flat crown clouds
      const blobs = [[-0.3, -0.52, 0.17], [0.3, -0.51, 0.18], [-0.14, -0.6, 0.2], [0.14, -0.6, 0.2], [0, -0.68, 0.22], [-0.36, -0.56, 0.12], [0.37, -0.55, 0.13], [0, -0.52, 0.24], [-0.2, -0.66, 0.14], [0.2, -0.67, 0.15]];
      blobs.forEach(function (b, i) {
        const bx = x + b[0] * h + (i % 2 ? sw2 : sw), by = base + b[1] * h;
        circ(g, bx, by, b[2] * h, i % 3 === 0 ? '#2c6139' : '#387547', null);
        if (i % 2 === 0) circ(g, bx - b[2] * h * 0.26, by - b[2] * h * 0.28, b[2] * h * 0.6, i % 4 === 0 ? '#4f8f55' : '#3f7e4b', null);
        if (i % 3 === 0) circ(g, bx - b[2] * h * 0.4, by - b[2] * h * 0.4, b[2] * h * 0.3, '#7fb26c', null);
      });
      // leaf flecks
      g.globalAlpha = 0.55;
      for (let i = 0; i < 26; i++) {
        const a = i * 2.399, rr = h * (0.14 + 0.26 * ((i * 41 % 13) / 13));
        ell(g, x + Math.cos(a) * rr * 1.45 + sw2, base - h * 0.57 + Math.sin(a) * rr * 0.72, h * 0.03, h * 0.012, a, i % 2 ? '#a5d287' : '#7fb26c', null);
      }
      g.restore();
    }

    function drawMustard(g, x, base, w, n, s, T, seed) {
      for (let i = 0; i < n; i++) {
        const f = (i + 0.5) / n, cx = x + f * w + Math.sin(T * 1.1 + i + seed) * s * 0.12, cy = base - s * (0.5 + ((i * 7 + seed) % 5) * 0.09);
        line(g, cx, base + s * 0.2, cx + Math.sin(i) * s * 0.14, cy, Math.max(0.9, s * 0.11), '#4f8a3f');
        circ(g, cx, cy, s * 0.26, '#f2c62f', null); circ(g, cx - s * 0.14, cy - s * 0.1, s * 0.17, '#ffe36b', null);
        circ(g, cx + s * 0.15, cy + s * 0.04, s * 0.15, '#e0a51f', null);
      }
    }

    const items = [
      { z: 0.29, draw: function (g, env) { drawNeem(g, env.W * 0.905, env.H * 0.615, env.u * 56, env.T, 1); } },
      { z: 0.30, draw: function (g, env) { drawCanopyTree(g, env.W * 0.055, env.H * 0.655, env.u * 34, env.T, { dark: '#2a5d3c', mid: '#3d7a4a', light: '#6fa85e', hi: '#a8d27e' }, 3); } },
      { z: 0.455, draw: function (g, env) { drawHay(g, env.W * 0.175, env.H * 0.782, env.u * 1.05, env.T); } },
      { z: 0.52, draw: function (g, env) { drawHay(g, env.W * 0.265, env.H * 0.752, env.u * 0.8, env.T); } },
      { z: 0.60, draw: function (g, env) { drawMustard(g, env.W * 0.505, env.H * 0.80, env.W * 0.1, 9, env.u * 2.5, env.T, 2); } },
      { z: 0.70, draw: function (g, env) { drawMustard(g, env.W * 0.735, env.H * 0.80, env.W * 0.09, 8, env.u * 2.7, env.T, 5); } },
      { z: 0.86, draw: function (g, env) { drawMustard(g, env.W * -0.02, env.H * 0.92, env.W * 0.2, 10, env.u * 4.2, env.T, 8); } }
    ];

    const motes = [];
    (function () { const rng = PB.mulberry32(23); for (let i = 0; i < 22; i++) motes.push({ x: rng(), y: rng(), r: 0.5 + rng() * 1.0, ph: rng() * 6.28, sp: 0.2 + rng() * 0.5 }); })();

    function front(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T;
      // drifting seeds / pollen
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const x = ((m.x + T * 0.012 * m.sp) % 1.05) * W + Math.sin(T * 0.6 + m.ph) * u * 2.5;
        const y = (m.y * 0.9 + 0.05 + Math.sin(T * 0.4 + m.ph * 2) * 0.02) * H;
        g.globalAlpha = 0.3 + 0.3 * Math.sin(T * 1.5 + m.ph);
        circ(g, x, y, u * m.r * 0.28, '#fff3cc', null);
      }
      g.globalAlpha = 1;
      // wheat stalks bottom-left and bottom-right
      const sw = Math.sin(T * 1.25) * 0.14;
      for (let i = 0; i < 9; i++) {
        const bx = W * (0.008 + i * 0.021), by = H * 1.01, bh = u * (9 + (i % 4) * 2.6);
        const tx = bx + bh * 0.28 + sw * bh, ty = by - bh;
        curve(g, [bx, by, bx + bh * 0.05, by - bh * 0.55, tx, ty], Math.max(1.5, u * 0.32), i % 2 ? '#6b9440' : '#4f7f3a');
        for (let k = 0; k < 4; k++) ell(g, tx + (k - 1.2) * u * 0.5, ty + u * (0.6 + k * 0.5), u * 0.62, u * 0.3, 0.5, k % 2 ? '#f2d268' : '#e0b34a', OUT, 0.22);
        line(g, tx, ty + u * 2.4, tx + u * 0.4, ty - u * 1.2, 0.45, '#f2d268');
      }
      for (let i = 0; i < 8; i++) {
        const bx = W * (0.995 - i * 0.02), by = H * 1.015, bh = u * (8 + (i % 4) * 2.2);
        curve(g, [bx, by, bx + bh * 0.1, by - bh * 0.55, bx - bh * 0.22 - sw * bh, by - bh], Math.max(1.5, u * 0.3), i % 2 ? '#3f7a45' : '#5b9047');
      }
      // branch with leaves top-right frame
      g.save(); g.globalAlpha = 0.9;
      curve(g, [W + 8, -4, W * 0.9, H * 0.05, W * 0.82, H * 0.035 + sw * u * 2], Math.max(2, u * 0.55), '#2a1a10');
      for (let i = 0; i < 12; i++) {
        const lx = W * (0.82 + i * 0.017), ly = H * 0.03 + Math.sin(i * 1.3) * u * 2.2 + sw * u * 1.6;
        ell(g, lx, ly + (i % 2) * u * 1.5, u * 1.9, u * 0.62, 0.5 + (i % 3) * 0.4, i % 3 === 0 ? '#7fb26c' : '#3f7e4b', OUT, 0.25);
      }
      g.restore();
    }

    A.scenes[3] = { bg: bg, items: items, front: front, path: path3, pace: function () { return 1.02; }, glow: function (p) { return 0.1 + 0.12 * p; }, dust: '#ecd6ac' };
  })();

  /* ============================================================
     SCENE 4 — GANGA PAAR, DUSK AT THE RIVER
     ============================================================ */
  (function () {
    const path4 = mkPath([
      [0.00, 0.03, 0.805, 0.86, 1],
      [0.14, 0.18, 0.80, 0.70, 1],
      [0.30, 0.36, 0.778, 0.60, 1],
      [0.52, 0.52, 0.762, 0.52, 1],
      [0.72, 0.70, 0.75, 0.44, 1],
      [0.88, 0.84, 0.738, 0.36, 1],
      [1.00, 0.95, 0.722, 0.30, 1]
    ]);
    // pre-computed shimmer strokes
    const SHIM = [];
    (function () {
      const rng = PB.mulberry32(77);
      for (let i = 0; i < 90; i++) SHIM.push({ x: rng(), y: rng(), w: 0.02 + rng() * 0.07, ph: rng() * 6.28, sp: 0.3 + rng() * 0.7, a: 0.25 + rng() * 0.5 });
    })();

    function drawTemple(g, x, base, h, col, T) {
      g.save(); g.fillStyle = col;
      g.fillRect(x - h * 0.28, base - h * 0.14, h * 0.56, h * 0.14);
      g.beginPath(); g.moveTo(x - h * 0.28, base - h * 0.14);
      g.bezierCurveTo(x - h * 0.24, base - h * 0.5, x - h * 0.1, base - h * 0.72, x, base - h * 1.02);
      g.bezierCurveTo(x + h * 0.1, base - h * 0.72, x + h * 0.24, base - h * 0.5, x + h * 0.28, base - h * 0.14);
      g.closePath(); g.fill();
      g.beginPath(); g.arc(x, base - h * 1.06, h * 0.075, 0, TAU); g.fill();
      g.fillRect(x - h * 0.012, base - h * 1.24, h * 0.024, h * 0.16);
      // flag
      g.beginPath(); g.moveTo(x, base - h * 1.24); g.quadraticCurveTo(x + h * 0.14, base - h * 1.26 + Math.sin(T * 4 + x) * h * 0.02, x + h * 0.24, base - h * 1.19 + Math.sin(T * 4 + x) * h * 0.03);
      g.quadraticCurveTo(x + h * 0.12, base - h * 1.13, x, base - h * 1.14); g.closePath(); g.fillStyle = '#f08a3a'; g.fill();
      // lit doorway
      g.fillStyle = 'rgba(255,190,96,.85)'; g.fillRect(x - h * 0.07, base - h * 0.12, h * 0.14, h * 0.12);
      g.restore();
    }

    function drawBoat(g, x, y, s, T, ph, lit) {
      const bob = Math.sin(T * 1.6 + ph) * s * 0.12, tilt = Math.sin(T * 1.3 + ph + 0.6) * 0.035;
      g.save(); g.translate(x, y + bob); g.rotate(tilt); g.scale(s, s);
      // reflection shadow
      g.save(); g.globalAlpha = 0.3; g.fillStyle = '#140d2c'; g.beginPath(); g.ellipse(0, 1.6, 10, 1.5, 0, 0, TAU); g.fill(); g.restore();
      // hull
      g.beginPath(); g.moveTo(-11, -1.6); g.quadraticCurveTo(-8, 1.8, 0, 2.0); g.quadraticCurveTo(8.5, 1.8, 11.5, -2.0);
      g.quadraticCurveTo(6, -0.4, 0, -0.3); g.quadraticCurveTo(-6, -0.4, -11, -1.6); g.closePath();
      const hg = g.createLinearGradient(0, -2.2, 0, 2.2); hg.addColorStop(0, '#6b4526'); hg.addColorStop(0.5, '#3d2618'); hg.addColorStop(1, '#22130c');
      fillStroke(g, hg, '#160d16', 0.5);
      curve(g, [-10.4, -1.6, 0, -0.5, 11, -1.9], 0.5, 'rgba(255,196,120,.5)');
      // curved prow post
      curve(g, [9.4, -1.4, 10.8, -4.6, 11.8, -6.4], 0.9, '#2a1810');
      // little canopy
      g.beginPath(); g.moveTo(-6.4, -0.8); g.quadraticCurveTo(-4, -4.6, 0.4, -4.4); g.quadraticCurveTo(4.4, -4.2, 5.6, -0.6); g.closePath();
      fillStroke(g, '#7a5428', '#160d16', 0.45);
      for (let i = 0; i < 3; i++) { curve(g, [-4.2 + i * 3.2, -0.9, -3.2 + i * 3.2, -3.4, -0.6 + i * 3.2, -4.2], 0.4, 'rgba(60,34,16,.6)'); }
      if (lit) { glow(g, -2, -1.6, 8, '#ffb45a', 0.6); circ(g, -2, -1.4, 0.8, '#ffd875', null); }
      // boatman silhouette standing at the stern
      g.fillStyle = '#1d1224';
      g.beginPath(); g.moveTo(-9.4, -1.4); g.lineTo(-9.8, -6.4); g.quadraticCurveTo(-8.6, -7.6, -7.6, -6.3); g.lineTo(-7.6, -1.4); g.closePath(); g.fill();
      circ(g, -8.7, -8.0, 1.25, '#1d1224', null);
      g.beginPath(); g.moveTo(-10.2, -8.2); g.lineTo(-8.7, -10); g.lineTo(-7.2, -8.2); g.closePath(); g.fill();
      // oar
      g.save(); g.translate(-8.2, -6.6); g.rotate(0.5 + Math.sin(T * 1.6 + ph) * 0.35);
      line(g, 0, -3, 0, 9.5, 0.75, '#2a1a12'); ell(g, 0, 10.2, 0.9, 2.3, 0, '#2a1a12', null);
      g.restore();
      if (lit) glow(g, -8, -6, 5, '#ffb45a', 0.35);
      g.restore();
    }

    function drawFloatDiya(g, x, y, s, T, ph) {
      const bob = Math.sin(T * 2 + ph) * s * 0.25;
      g.save(); g.translate(x, y + bob); g.scale(s, s);
      glow(g, 0, -0.6, 7.5 + Math.sin(T * 9 + ph) * 0.8, '#ffb85e', 0.55);
      ell(g, 0, 0, 2.3, 0.72, 0, '#c7592a', '#3a1a10', 0.3);
      ell(g, 0, -0.05, 1.5, 0.42, 0, '#ffe3a0', null);
      g.beginPath(); g.moveTo(0, -0.5); g.quadraticCurveTo(1.0, -1.9, 0.15 + Math.sin(T * 11 + ph) * 0.16, -3.2); g.quadraticCurveTo(-0.9, -1.9, 0, -0.5); g.fillStyle = '#fff0b8'; g.fill();
      g.restore();
    }

    function bg(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T;
      const SUNX = W * 0.585, HOR = H * 0.50;
      // ---------- sky ----------
      g.fillStyle = vgrad(g, 0, H * 0.52, [[0, '#1f2352'], [0.3, '#51307a'], [0.58, '#a83f6c'], [0.82, '#e86a52'], [1, '#ffb262']]);
      g.fillRect(0, 0, W, H * 0.54);
      // first stars
      for (let i = 0; i < 22; i++) { const sx = ((i * 79.7) % 100) / 100 * W, sy = ((i * 37.3) % 100) / 100 * H * 0.26; g.globalAlpha = (0.35 + 0.35 * Math.sin(T * 1.6 + i)) * (1 - sy / (H * 0.3)); circ(g, sx, sy, u * 0.2, '#fff5dd', null); }
      g.globalAlpha = 1;
      // sun
      glow(g, SUNX, HOR - u * 2, W * 0.4, '#ffb35c', 0.62);
      circ(g, SUNX, HOR - u * 1.5, u * 9.2, '#ffd27a', null);
      circ(g, SUNX, HOR - u * 1.5, u * 7.2, '#ffe6a6', null);
      // streaked clouds
      [[0.2, 0.14, 9, '#6a3a7a', 0.55], [0.62, 0.1, 11, '#8a3f74', 0.5], [0.84, 0.2, 7, '#d65c5e', 0.6], [0.4, 0.27, 8, '#f08a5a', 0.62], [0.12, 0.33, 6.5, '#ffab6a', 0.55], [0.75, 0.36, 5.6, '#ffc078', 0.55]].forEach(function (c, i) {
        const cx = (((c[0] * W + T * (2.2 + i * 0.5)) % (W + 300)) + W + 300) % (W + 300) - 150;
        g.save(); g.globalAlpha = c[4]; g.fillStyle = c[3];
        g.beginPath(); g.ellipse(cx, c[1] * H, u * c[2], u * 1.05, 0, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(cx + u * c[2] * 0.7, c[1] * H + u * 0.5, u * c[2] * 0.6, u * 0.6, 0, 0, TAU); g.fill();
        g.restore();
      });
      // birds — a loose V heading home
      for (let i = 0; i < 11; i++) {
        const side = i % 2 ? 1 : -1, rank = Math.ceil(i / 2);
        const bx = W * 0.2 + ((T * 13 + i * 3) % (W * 0.55)), by = H * 0.2 + Math.sin(T * 0.4 + i) * u * 1.6 - rank * u * 1.9 - Math.abs(bx - W * 0.42) * 0.03;
        drawBird(g, bx, by, u * (1.15 - rank * 0.05), T * 6 + i * 0.9, '#2a1c3c');
      }

      // ---------- far bank: ghats, temples, chhatris ----------
      g.save();
      const FAR = '#2a1f45';
      g.fillStyle = FAR;
      g.beginPath(); g.moveTo(-10, HOR + 2); g.lineTo(-10, H * 0.455); g.quadraticCurveTo(W * 0.1, H * 0.44, W * 0.22, H * 0.456);
      g.lineTo(W * 0.3, H * 0.448); g.quadraticCurveTo(W * 0.5, H * 0.462, W * 0.66, H * 0.446); g.quadraticCurveTo(W * 0.84, H * 0.432, W + 10, H * 0.452);
      g.lineTo(W + 10, HOR + 2); g.closePath(); g.fill();
      // buildings cluster left
      [[0.03, 0.055, 0.05], [0.085, 0.04, 0.075], [0.125, 0.07, 0.045], [0.2, 0.05, 0.06], [0.26, 0.08, 0.042], [0.68, 0.06, 0.05], [0.75, 0.05, 0.07], [0.82, 0.09, 0.04], [0.9, 0.06, 0.06]].forEach(function (b, i) {
        const bx = b[0] * W, bw = b[1] * W, bh = b[2] * H, by = H * 0.458;
        g.fillStyle = i % 2 ? '#2a1f45' : '#33234e'; g.fillRect(bx, by - bh, bw, bh + u * 2);
        if (i % 3 === 0) { g.beginPath(); g.ellipse(bx + bw * 0.5, by - bh, bw * 0.32, u * 1.7, 0, 0, TAU); g.fill(); g.fillRect(bx + bw * 0.47, by - bh - u * 3.2, bw * 0.06, u * 2); }
        g.fillStyle = 'rgba(255,196,104,.85)';
        for (let k = 0; k < 3; k++) if ((i + k) % 2 === 0) g.fillRect(bx + bw * (0.2 + k * 0.25), by - bh * 0.62, u * 0.7, u * 1.0);
      });
      drawTemple(g, W * 0.16, H * 0.466, u * 21, '#2a1a44', T);
      drawTemple(g, W * 0.235, H * 0.462, u * 13, '#2f1f4a', T + 1);
      drawTemple(g, W * 0.625, H * 0.462, u * 16, '#2a1a44', T + 2);
      drawTemple(g, W * 0.705, H * 0.46, u * 10, '#2f1f4a', T + 3);
      // ghat steps silhouettes
      for (let s = 0; s < 4; s++) {
        const sy = H * 0.462 + s * u * 1.15, sx = W * (0.105 + s * 0.012);
        g.fillStyle = 'rgba(38,26,62,.92)'; g.fillRect(sx, sy, W * 0.11 - s * W * 0.012, u * 1.2);
        g.fillRect(W * 0.57 + s * W * 0.01, sy, W * 0.075 - s * W * 0.01, u * 1.2);
      }
      // aarti fires at the ghats
      glow(g, W * 0.15, HOR - u * 0.5, u * 11, '#ffb454', 0.6 + 0.1 * Math.sin(T * 7));
      glow(g, W * 0.605, HOR - u * 0.5, u * 8, '#ffb454', 0.55 + 0.1 * Math.sin(T * 8 + 1));
      // tiny aarti figures
      for (let i = 0; i < 5; i++) { circ(g, W * (0.135 + i * 0.008), HOR - u * 1.4, u * 0.7, '#1c1230', null); }
      g.restore();

      // ---------- river ----------
      const rg = vgrad(g, HOR - 2, H * 0.76, [[0, '#f39a62'], [0.16, '#d86a6c'], [0.42, '#8a4478'], [0.72, '#463670'], [1, '#2b2a5c']]);
      g.fillStyle = rg; g.fillRect(0, HOR - 1, W, H * 0.76 - HOR + 2);
      // reflection of far bank
      g.save(); g.globalAlpha = 0.4; g.fillStyle = '#241a40';
      for (let i = 0; i < 26; i++) {
        const rx = (i + 0.5) / 26 * W + Math.sin(T * 1.1 + i) * u * 0.8;
        const rh = H * (0.02 + 0.025 * Math.abs(Math.sin(i * 2.3)));
        g.fillRect(rx - W * 0.018, HOR, W * 0.036, rh);
      }
      g.restore();
      // sun glitter path
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const k = i / 25, yy = HOR + u * 0.4 + k * (H * 0.26);
        const spread = u * (3.5 + k * 15), cxx = SUNX + Math.sin(T * 1.4 + i * 1.7) * u * (1 + k * 2.6);
        const ww = spread * (0.55 + 0.45 * Math.sin(T * 2.6 + i * 2.1));
        g.globalAlpha = (0.5 - k * 0.3) * (0.6 + 0.4 * Math.sin(T * 3 + i));
        g.fillStyle = '#ffd182'; g.beginPath(); g.ellipse(cxx, yy, Math.max(1, ww), u * (0.28 + k * 0.34), 0, 0, TAU); g.fill();
      }
      g.restore();
      // shimmer dashes
      g.save(); g.lineCap = 'round';
      for (let i = 0; i < SHIM.length; i++) {
        const s = SHIM[i];
        const k = s.y, yy = HOR + u * 0.6 + k * (H * 0.24);
        const xx = ((s.x + T * 0.006 * s.sp) % 1.05) * W;
        const nearSun = Math.exp(-Math.pow((xx - SUNX) / (W * 0.2), 2));
        g.globalAlpha = s.a * (0.22 + 0.6 * nearSun) * (0.6 + 0.4 * Math.sin(T * 2 + s.ph));
        g.strokeStyle = nearSun > 0.4 ? '#ffe0a0' : '#d9a0b8';
        g.lineWidth = Math.max(1, u * (0.28 + k * 0.3));
        g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + W * s.w * (0.5 + k * 0.7), yy); g.stroke();
      }
      g.restore();

      // ---------- the bridge + a passing train ----------
      (function () {
        const by = H * 0.468, bh = u * 5.4;
        const x0 = W * 0.3, x1 = W + 12;
        // piers
        for (let i = 0; i < 5; i++) {
          const px = x0 + (i + 0.35) * (x1 - x0) / 5;
          g.fillStyle = '#231a3c'; g.fillRect(px - u * 1.5, by - u * 1.2, u * 3.0, H * 0.14);
          g.fillStyle = 'rgba(255,170,100,.25)'; g.fillRect(px - u * 1.5, by - u * 1.2, u * 0.6, H * 0.14);
          // pier reflection
          g.save(); g.globalAlpha = 0.3; g.fillStyle = '#170f2c'; g.fillRect(px - u * 1.4, H * 0.6, u * 2.8, H * 0.07); g.restore();
        }
        // deck
        const dg = g.createLinearGradient(0, by - u * 2.2, 0, by + u * 0.6); dg.addColorStop(0, '#3a2c58'); dg.addColorStop(1, '#1e1634');
        g.fillStyle = dg; g.fillRect(x0 - u * 4, by - u * 1.5, x1 - x0 + u * 4, u * 2.0);
        // truss
        g.strokeStyle = '#30244e'; g.lineWidth = Math.max(1.2, u * 0.42); g.lineJoin = 'round';
        const seg = (x1 - x0) / 15;
        g.beginPath();
        for (let i = 0; i <= 15; i++) { const px = x0 + i * seg; g.moveTo(px, by - u * 1.4); g.lineTo(px, by - u * 1.4 - bh); }
        g.stroke();
        g.beginPath();
        for (let i = 0; i < 15; i++) {
          const pa = x0 + i * seg, pb = pa + seg;
          g.moveTo(pa, by - u * 1.4 - bh); g.lineTo(pb, by - u * 1.4);
          if (i % 2 === 0) { g.moveTo(pa, by - u * 1.4 - bh); g.lineTo(pb, by - u * 1.4 - bh); }
          else { g.moveTo(pa, by - u * 1.4); g.lineTo(pb, by - u * 1.4 - bh); }
        }
        g.stroke();
        g.strokeStyle = 'rgba(255,180,110,.5)'; g.lineWidth = Math.max(1, u * 0.24);
        g.beginPath(); g.moveTo(x0, by - u * 1.5); g.lineTo(x1, by - u * 1.5); g.stroke();
        // the train: warm lit windows sliding right → left
        const tl = (x1 - x0) + W * 0.35;
        const tHead = x1 - ((T * 26) % (tl + W * 0.1)) + W * 0.02;
        const nCar = 6, cw = W * 0.058, ch = u * 3.0;
        for (let c = 0; c < nCar; c++) {
          const cx = tHead + c * (cw + u * 1.1);
          if (cx < x0 - cw || cx > x1 + cw) continue;
          // engine at c === 0
          g.fillStyle = '#231a3a';
          if (c === 0) { rrect(g, cx, by - u * 1.36 - ch, cw * 1.05, ch, u * 0.5); g.fill(); g.fillRect(cx + cw * 0.2, by - u * 1.36 - ch - u * 2.0, cw * 0.34, u * 2.0); }
          else { rrect(g, cx, by - u * 1.36 - ch, cw, ch, u * 0.45); g.fill(); }
          g.fillStyle = 'rgba(255,214,132,.95)';
          for (let k = 0; k < 5; k++) if ((k + c) % 5 !== 1) g.fillRect(cx + cw * (0.1 + k * 0.165), by - u * 1.36 - ch * 0.72, cw * 0.1, ch * 0.36);
          g.fillStyle = 'rgba(255,170,90,.6)'; g.fillRect(cx + cw * 0.08, by - u * 1.36 - ch * 0.16, cw * 0.84, u * 0.32);
        }
        // smoke from engine trailing right
        if (tHead > x0 - W * 0.05 && tHead < x1 + W * 0.08) {
          for (let k = 0; k < 5; k++) {
            const px = tHead + cw * 0.36 + k * u * 3.0, py = by - u * 4.4 - bh * 0.3 - k * u * 1.05;
            g.globalAlpha = 0.32 * (1 - k / 5.5); circ(g, px, py, u * (1.0 + k * 0.55), '#d9b9c9', null);
          }
          g.globalAlpha = 1;
        }
      })();

      // ---------- boats & floating diyas ----------
      drawBoat(g, W * 0.36 + Math.sin(T * 0.22) * u * 5, H * 0.575, u * 1.45, T, 0.4, true);
      drawBoat(g, W * 0.855 + Math.sin(T * 0.18 + 1) * u * 4, H * 0.615, u * 1.95, T, 2.2, true);
      for (let i = 0; i < 9; i++) {
        const fx = ((i * 0.13 + T * 0.011 * (0.7 + (i % 3) * 0.2)) % 1.06 - 0.02) * W;
        const fy = H * (0.565 + (i % 4) * 0.026) + Math.sin(T * 0.9 + i) * u * 0.5;
        drawFloatDiya(g, fx, fy, u * (0.9 + (i % 3) * 0.3), T, i * 1.7);
      }

      // ---------- near bank ----------
      g.beginPath(); g.moveTo(-10, H * 0.725);
      g.quadraticCurveTo(W * 0.3, H * 0.705, W * 0.58, H * 0.715); g.quadraticCurveTo(W * 0.84, H * 0.7, W + 10, H * 0.678);
      g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath();
      g.fillStyle = vgrad(g, H * 0.68, H, [[0, '#6e5a40'], [0.22, '#4f5a3c'], [0.6, '#32422f'], [1, '#1d2a22']]); g.fill();
      // wet ledge highlight
      curve(g, [-10, H * 0.728, W * 0.3, H * 0.708, W * 0.58, H * 0.718, W * 0.84, H * 0.703, W + 10, H * 0.681], u * 1.2, 'rgba(255,180,120,.28)');
      // ghat steps coming down at the left
      for (let s = 0; s < 5; s++) {
        const sy = H * 0.706 + s * u * 2.3, sx = W * 0.015 + s * W * 0.012, sw = W * 0.135 - s * W * 0.004;
        rrect(g, sx, sy, sw, u * 1.9, u * 0.3); fillStroke(g, s % 2 ? '#8a7660' : '#9b866d', OUT, 0.45);
        line(g, sx + u, sy + u * 0.5, sx + sw - u, sy + u * 0.5, 0.4, 'rgba(255,220,170,.35)');
      }
      // diyas on the steps
      [[0.045, 0.73], [0.09, 0.745], [0.125, 0.725]].forEach(function (d, i) {
        const dx = W * d[0], dy = H * d[1];
        glow(g, dx, dy - u * 2.4, u * 7, '#ffb45a', 0.5 + 0.1 * Math.sin(T * 9 + i));
        ell(g, dx, dy, u * 1.2, u * 0.55, 0, '#8c4a2a', OUT, 0.3);
        g.beginPath(); g.moveTo(dx, dy - u * 0.4); g.quadraticCurveTo(dx + u * 0.9, dy - u * 2, dx + u * 0.1, dy - u * 3.4); g.quadraticCurveTo(dx - u * 0.9, dy - u * 2, dx, dy - u * 0.4); g.fillStyle = '#ffe08a'; g.fill();
      });
      // road along the bank
      drawTrail(g, env, path4, '#cbb292', 0.92, 1.0);
    }

    const items = [
      { z: 0.33, draw: function (g, env) { drawCanopyTree(g, env.W * 0.045, env.H * 0.775, env.u * 64, env.T, { dark: '#1d3a3a', mid: '#2a4f48', light: '#557a5a', hi: '#8aa86a' }, 2); } },
      { z: 0.36, draw: function (g, env) {
        const W = env.W, H = env.H, u = env.u, T = env.T;
        // small riverside shrine under the tree
        g.save(); g.translate(W * 0.108, H * 0.782); g.scale(u, u);
        rrect(g, -4.8, -3.4, 9.6, 3.4, 0.4); fillStroke(g, '#9b866d', OUT, 0.45);
        rrect(g, -3.4, -9.6, 6.8, 6.4, 0.3); fillStroke(g, '#c9b596', OUT, 0.5);
        g.beginPath(); g.moveTo(-4.6, -9.4); g.quadraticCurveTo(-1.6, -12.4, 0, -15.2); g.quadraticCurveTo(1.6, -12.4, 4.6, -9.4); g.closePath(); fillStroke(g, '#d9a04c', OUT, 0.5);
        circ(g, 0, -16.0, 0.8, '#f0c874', OUT, 0.3);
        rrect(g, -1.5, -7.4, 3, 4.2, 1.4); fillStroke(g, '#ffcf7a', '#8c4a1a', 0.35);
        glow(g, 0, -5.6, 7, '#ffb45a', 0.55 + 0.08 * Math.sin(T * 8));
        g.restore();
      } },
      { z: 0.50, draw: function (g, env) {
        const W = env.W, H = env.H, u = env.u, T = env.T;
        // tulsi chaura with a glowing diya on the right side of the path
        g.save(); g.translate(W * 0.925, H * 0.79); g.scale(u * 1.15, u * 1.15);
        g.save(); g.globalAlpha = 0.3; g.fillStyle = '#0b0716'; g.beginPath(); g.ellipse(0, 0.4, 8.6, 2.2, 0, 0, TAU); g.fill(); g.restore();
        rrect(g, -6.4, -3.2, 12.8, 3.4, 0.5); fillStroke(g, '#a8947b', OUT, 0.5);
        rrect(g, -3.6, -13, 7.2, 10, 0.5); fillStroke(g, '#c2ad8f', OUT, 0.5);
        g.beginPath(); g.moveTo(-4.4, -13); g.quadraticCurveTo(-2, -17.2, 0, -19.6); g.quadraticCurveTo(2, -17.2, 4.4, -13); g.closePath(); fillStroke(g, '#8b949e', OUT, 0.5);
        // tulsi plant
        for (let i = 0; i < 9; i++) { const a = -2.2 + i * 0.55; ell(g, Math.sin(a) * 2.6, -21.5 - Math.cos(a) * 2.2, 1.9, 0.8, a, i % 2 ? '#3f7a48' : '#599a58', OUT, 0.28); }
        line(g, 0, -20, 0, -24.5, 0.7, '#3a2a1a');
        // diya on the ledge
        glow(g, 0, -5.4, 9, '#ffb45a', 0.55 + 0.1 * Math.sin(T * 9 + 1));
        ell(g, 0, -4.0, 1.3, 0.6, 0, '#8c4a2a', OUT, 0.3);
        g.beginPath(); g.moveTo(0, -4.4); g.quadraticCurveTo(1.0, -6.2, 0.12 + Math.sin(T * 10) * 0.15, -7.9); g.quadraticCurveTo(-1.0, -6.2, 0, -4.4); g.fillStyle = '#ffe08a'; g.fill();
        g.restore();
      } },
      { z: 0.72, draw: function (g, env) {
        const W = env.W, H = env.H, u = env.u, T = env.T;
        // tall palms/grass tuft silhouette right
        for (let i = 0; i < 7; i++) {
          const bx = W * (0.60 + i * 0.014), bh = u * (13 + (i % 4) * 3.4), sw = Math.sin(T * 1.2 + i * 0.6) * bh * 0.1;
          curve(g, [bx, H * 0.745, bx + sw * 0.4, H * 0.745 - bh * 0.55, bx + sw, H * 0.745 - bh], Math.max(1.4, u * 0.34), i % 2 ? '#1d3228' : '#263d2c');
        }
      } }
    ];

    function front(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T;
      // reeds bottom-left
      for (let i = 0; i < 12; i++) {
        const bx = W * (0.005 + i * 0.013), bh = u * (15 + (i % 5) * 3.6), sw = Math.sin(T * 1.3 + i * 0.5) * bh * 0.12;
        curve(g, [bx, H * 1.02, bx + sw * 0.4, H * 1.02 - bh * 0.55, bx + sw, H * 1.02 - bh], Math.max(1.6, u * 0.4), i % 2 ? '#122119' : '#1b2f22');
        if (i % 3 === 1) ell(g, bx + sw, H * 1.02 - bh - u * 1.4, u * 0.5, u * 1.7, 0.12, '#3d2a1c', null);
      }
      // reeds bottom-right
      for (let i = 0; i < 10; i++) {
        const bx = W * (0.995 - i * 0.012), bh = u * (11 + (i % 4) * 3.2), sw = Math.sin(T * 1.25 + i * 0.6 + 1) * bh * 0.12;
        curve(g, [bx, H * 1.02, bx - bh * 0.06 + sw * 0.4, H * 1.02 - bh * 0.55, bx - bh * 0.1 + sw, H * 1.02 - bh], Math.max(1.6, u * 0.38), i % 2 ? '#16261d' : '#1f3526');
      }
      // fireflies close to the ghat
      for (let i = 0; i < 7; i++) {
        const fx = W * (0.08 + Math.sin(T * 0.5 + i * 1.9) * 0.07 + i * 0.01), fy = H * 0.8 + Math.sin(T * 0.9 + i * 2.3) * u * 4;
        g.globalAlpha = 0.4 + 0.5 * Math.sin(T * 2.2 + i);
        glow(g, fx, fy, u * 2.4, '#ffcf7a', 0.9); circ(g, fx, fy, u * 0.35, '#fff0c0', null);
      }
      g.globalAlpha = 1;
    }

    A.scenes[4] = { bg: bg, items: items, front: front, path: path4, pace: function () { return 0.94; }, glow: function (p) { return 0.62 + 0.1 * p; }, dust: '#d9bfa0' };
  })();

  /* ============================================================
     SCENE 5 — WALIPUR, BIHAR · NIGHT COURTYARD, HOME AT LAST
     ============================================================ */
  (function () {
    const path5 = mkPath([
      [0.00, 0.030, 0.740, 0.86, 1],
      [0.14, 0.155, 0.745, 0.77, 1],
      [0.28, 0.270, 0.749, 0.68, 1],
      [0.42, 0.385, 0.750, 0.61, 1],
      [0.53, 0.455, 0.750, 0.565, 1],
      [0.78, 0.455, 0.750, 0.565, 1],
      [1.00, 0.455, 0.750, 0.565, 1]
    ]);
    const STARS = [];
    (function () { const rng = PB.mulberry32(41); for (let i = 0; i < 90; i++) STARS.push({ x: rng(), y: Math.pow(rng(), 1.3) * 0.5, r: 0.16 + rng() * 0.5, ph: rng() * 6.28, sp: 0.7 + rng() * 2.2 }); })();
    const FLIES = [];
    (function () { const rng = PB.mulberry32(59); for (let i = 0; i < 12; i++) FLIES.push({ x: rng(), y: rng(), ph: rng() * 6.28, sp: 0.4 + rng() * 0.8, ax: 0.02 + rng() * 0.05, ay: 0.02 + rng() * 0.04 }); })();

    function flameAt(g, x, y, s, T, ph) {
      glow(g, x, y - 2.3 * s, 5.6 * s, '#ffb45a', 0.55 + 0.12 * Math.sin(T * 9 + ph));
      ell(g, x, y, 1.15 * s, 0.5 * s, 0, '#8c4a2a', '#2a120a', 0.3);
      g.beginPath(); g.moveTo(x, y - 0.4 * s);
      g.quadraticCurveTo(x + 0.95 * s, y - 1.9 * s, x + 0.1 * s + Math.sin(T * 10 + ph) * 0.22 * s, y - 3.3 * s);
      g.quadraticCurveTo(x - 0.95 * s, y - 1.9 * s, x, y - 0.4 * s);
      g.fillStyle = '#ffe08a'; g.fill();
      g.beginPath(); g.moveTo(x, y - 0.5 * s); g.quadraticCurveTo(x + 0.45 * s, y - 1.5 * s, x + 0.05 * s, y - 2.2 * s); g.quadraticCurveTo(x - 0.45 * s, y - 1.5 * s, x, y - 0.5 * s);
      g.fillStyle = '#fff7d6'; g.fill();
    }

    function drawHomeNight(g, hx, hy, s, T, p) {
      g.save(); g.translate(hx, hy); g.scale(s, s);
      const OL = '#150d1c';
      // ground shadow
      g.save(); g.globalAlpha = 0.42; g.fillStyle = '#05040c'; g.beginPath(); g.ellipse(0, 2.4, 39, 5.2, 0, 0, TAU); g.fill(); g.restore();
      // ---------- plinth ----------
      rrect(g, -32, -5.6, 64, 5.6, 0.9);
      fillStroke(g, vgrad(g, -5.6, 0, [[0, '#6e5d72'], [0.25, '#4c4059'], [1, '#2a2238']]), OL, 0.7);
      for (let i = -28; i < 32; i += 8.2) line(g, i, -5.2, i - 0.4, 0, 0.35, 'rgba(20,12,28,.45)');
      line(g, -31.4, -5.1, 31.4, -5.1, 0.55, 'rgba(255,196,130,.35)');
      // ---------- wall ----------
      rrect(g, -24, -31, 48, 25.6, 0.5);
      fillStroke(g, vgrad(g, -31, -5.4, [[0, '#4f4a72'], [0.42, '#896a74'], [0.78, '#c88a60'], [1, '#e8a660']]), OL, 0.8);
      g.save(); g.beginPath(); g.rect(-23.6, -30.6, 47.2, 25) ; g.clip();
      g.globalAlpha = 0.3; g.strokeStyle = '#3a2a48'; g.lineWidth = 0.3;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-24, -27 + i * 3.8 + Math.sin(i) * 0.5); g.lineTo(24, -27.4 + i * 3.8 + Math.cos(i) * 0.5); g.stroke(); }
      g.globalAlpha = 0.42; g.fillStyle = '#c8455a'; g.fillRect(-24, -10.4, 48, 1.5); g.fillStyle = '#3f7d82'; g.fillRect(-24, -8.6, 48, 0.7);
      g.restore();
      // warm wash from lamps
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55;
      const ww = g.createRadialGradient(-6, -12, 0, -6, -12, 22); ww.addColorStop(0, 'rgba(255,170,85,.75)'); ww.addColorStop(0.5, 'rgba(255,140,60,.25)'); ww.addColorStop(1, 'rgba(255,140,60,0)');
      g.fillStyle = ww; g.fillRect(-24, -31, 48, 26); g.restore();

      // ---------- roof (khaprail) ----------
      g.beginPath(); g.moveTo(-30.5, -30.2); g.lineTo(-18, -47.8); g.lineTo(18, -47.8); g.lineTo(30.5, -30.2); g.lineTo(29.4, -27.8); g.lineTo(-29.4, -27.8); g.closePath();
      fillStroke(g, vgrad(g, -48, -28, [[0, '#5d3644'], [0.5, '#7c4036'], [1, '#33233a']]), OL, 0.85);
      g.save(); g.clip();
      // tile rows (scallops)
      for (let r = 0; r < 5; r++) {
        const y = -47.8 + r * 4.1;
        const half = 18 + (r * 12.5 / 4);
        g.strokeStyle = 'rgba(24,12,24,.6)'; g.lineWidth = 0.45;
        for (let x = -half; x <= half; x += 2.5) {
          g.beginPath(); g.arc(x + ((r % 2) ? 1.2 : 0), y + 3.4, 1.25, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
        }
        g.beginPath(); g.moveTo(-half, y + 3.9); g.lineTo(half, y + 3.9); g.strokeStyle = 'rgba(18,9,20,.5)'; g.lineWidth = 0.4; g.stroke();
      }
      // warm sheen on left slope (moon/sky light)
      g.globalAlpha = 0.22; g.fillStyle = '#cfd6ff';
      g.beginPath(); g.moveTo(-29, -31); g.lineTo(-18, -47.5); g.lineTo(-10, -47.5); g.lineTo(-21, -31); g.closePath(); g.fill();
      g.restore();
      // ridge
      rrect(g, -19.6, -50.4, 39.2, 3.1, 1.4); fillStroke(g, vgrad(g, -50.4, -47.2, [[0, '#4a3c5a'], [1, '#241b34']]), OL, 0.6);
      line(g, -17.6, -49.4, 17.6, -49.4, 0.4, 'rgba(220,210,255,.35)');
      // roof mumty + shadow
      rrect(g, 9.6, -55.4, 9.2, 7.4, 0.5); fillStroke(g, '#332b46', OL, 0.6);
      rrect(g, 8.2, -57.2, 12, 2.2, 0.6); fillStroke(g, '#463a5c', OL, 0.6);
      rrect(g, 12.2, -53.6, 4, 5.4, 1.4); fillStroke(g, '#181226', OL, 0.4);
      // antenna wire
      line(g, -11, -50.4, -11, -58, 0.4, '#241b34'); line(g, -13.4, -56.4, -8.6, -56.4, 0.35, '#241b34'); line(g, -12.6, -57.4, -9.4, -57.4, 0.3, '#241b34');

      // ---------- veranda awning (chhajja) ----------
      g.beginPath(); g.moveTo(-16.6, -30.6); g.lineTo(4.6, -30.6); g.lineTo(6.6, -26.4); g.lineTo(-18.6, -26.4); g.closePath();
      fillStroke(g, vgrad(g, -30.6, -26.4, [[0, '#4c2c2a'], [1, '#2c1a26']]), OL, 0.7);
      line(g, -18.2, -26.6, 6.2, -26.6, 0.5, 'rgba(255,180,110,.55)');
      // posts
      [-15.8, 3.6].forEach(function (px) {
        rrect(g, px - 0.75, -26.6, 1.5, 21.2, 0.4); fillStroke(g, vgrad(g, 0, -26, [[0, '#8c5530'], [1, '#4a2c20']]), OL, 0.5);
        line(g, px - 0.3, -25.8, px - 0.3, -6.2, 0.3, 'rgba(255,200,130,.3)');
      });
      // garland swag across the veranda beam
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, bx = -15.8 + t * 19.4, by = -26.1 + Math.sin(t * Math.PI) * 2.6 + Math.sin(T * 2 + i) * 0.08;
        circ(g, bx, by + 1.15, 0.78, i % 2 ? '#f6a52f' : '#ffc53d', '#5a2a12', 0.22);
        if (i % 4 === 2) { ell(g, bx - 0.5, by + 2.3, 0.85, 0.36, 0.7, '#3d6f3c', '#1c3218', 0.2); ell(g, bx + 0.55, by + 2.4, 0.8, 0.34, -0.7, '#4d8346', '#1c3218', 0.2); }
      }
      // ---------- door (centre at x = -6) ----------
      g.beginPath(); g.moveTo(-8.7, -21); g.quadraticCurveTo(-8.7, -25.2, -6, -25.2); g.quadraticCurveTo(-3.3, -25.2, -3.3, -21); g.lineTo(-3.3, -8.8); g.lineTo(-8.7, -8.8); g.closePath();
      fillStroke(g, '#1f120f', OL, 0.5);
      g.beginPath(); g.moveTo(-10.6, -5.6); g.lineTo(-10.6, -23); g.quadraticCurveTo(-10.6, -28.4, -6, -28.4); g.quadraticCurveTo(-1.4, -28.4, -1.4, -23); g.lineTo(-1.4, -5.6); g.closePath();
      fillStroke(g, vgrad(g, -28.4, -5.6, [[0, '#fff1c8'], [0.45, '#ffd27e'], [1, '#f29a45']]), '#3a1c12', 0.9);
      // interior hints: hanging lamp + pot
      glow(g, -6, -15.5, 8, '#fff3cf', 0.7);
      line(g, -6, -28.2, -6, -19.4, 0.4, '#8a5a2a'); circ(g, -6, -18.8, 1.0, '#fff8e0', '#b5722a', 0.3);
      ell(g, -8.6, -7.2, 1.5, 1.5, 0, '#b5622e', '#5a2812', 0.3); ell(g, -8.6, -8.6, 1.0, 0.4, 0, '#d98444', null);
      // open door leaves
      g.beginPath(); g.moveTo(-10.6, -5.6); g.lineTo(-10.6, -27.6); g.lineTo(-14.2, -25.6); g.lineTo(-14.2, -5.6); g.closePath();
      fillStroke(g, vgrad(g, -28, -5, [[0, '#7d4526'], [1, '#4d2818']]), OL, 0.6);
      curve(g, [-11.6, -8.6, -11.6, -17, -11.6, -24.6], 0.4, 'rgba(240,190,110,.45)');
      curve(g, [-13.2, -8.6, -13.2, -16, -13.2, -23.4], 0.4, 'rgba(240,190,110,.35)');
      g.beginPath(); g.moveTo(-1.4, -5.6); g.lineTo(-1.4, -27.6); g.lineTo(1.9, -25.9); g.lineTo(1.9, -5.6); g.closePath();
      fillStroke(g, vgrad(g, -28, -5, [[0, '#8a4d2a'], [1, '#552c1a']]), OL, 0.6);
      curve(g, [0.8, -8.6, 0.8, -17, 0.8, -24.8], 0.4, 'rgba(240,190,110,.5)');
      circ(g, 0.3, -15.4, 0.55, '#f0c874', OL, 0.25);
      // threshold step
      rrect(g, -12.4, -6.2, 13, 1.5, 0.5); fillStroke(g, '#c2a383', OL, 0.5);
      rrect(g, -14, -3.9, 16.2, 1.6, 0.5); fillStroke(g, '#9c8468', OL, 0.45);
      // toran (marigold + mango leaves) across the door top
      for (let i = 0; i <= 15; i++) {
        const t = i / 15, gx = -11.2 + t * 10.4, gy = -27.2 + Math.sin(t * Math.PI) * 2.2 + Math.sin(T * 2.3 + i * 0.8) * 0.09;
        circ(g, gx, gy, 0.8, i % 2 ? '#f6a52f' : '#ffc53d', '#5a2a12', 0.22);
        circ(g, gx - 0.22, gy - 0.22, 0.28, 'rgba(255,246,200,.65)', null);
        if (i % 3 === 0) { ell(g, gx - 0.45, gy + 1.7, 0.95, 0.36, 0.9, '#3d6f3c', '#183018', 0.2); ell(g, gx + 0.5, gy + 1.8, 0.9, 0.34, -0.9, '#4d8346', '#183018', 0.2); }
      }
      // ---------- windows ----------
      [[6.0, -23.2, 7.4, 8.0], [16.4, -22.4, 5.6, 6.4]].forEach(function (wd, wi) {
        const wx = wd[0], wy = wd[1], ww2 = wd[2], wh2 = wd[3];
        rrect(g, wx, wy, ww2, wh2, 0.5); fillStroke(g, '#27171a', OL, 0.6);
        rrect(g, wx + 0.8, wy + 0.8, ww2 - 1.6, wh2 - 1.9, 0.35);
        fillStroke(g, vgrad(g, wy, wy + wh2, [[0, '#ffe6a6'], [1, '#ffb04a']]), '#5a2e14', 0.4);
        // little silhouettes on the sill inside
        if (wi === 0) { circ(g, wx + 2.3, wy + wh2 - 2.2, 0.95, 'rgba(120,60,30,.6)', null); circ(g, wx + 4.9, wy + wh2 - 2.0, 0.8, 'rgba(120,60,30,.5)', null); }
        line(g, wx + ww2 / 2, wy + 0.8, wx + ww2 / 2, wy + wh2 - 1.1, 0.55, '#3a2016');
        line(g, wx + 0.8, wy + wh2 * 0.5, wx + ww2 - 0.8, wy + wh2 * 0.5, 0.55, '#3a2016');
        glow(g, wx + ww2 / 2, wy + wh2 / 2, 8.5, '#ffbe66', 0.32);
        // sill + marigolds
        rrect(g, wx - 0.9, wy + wh2, ww2 + 1.8, 1.5, 0.5); fillStroke(g, '#4a3040', OL, 0.45);
        for (let k = 0; k < 4; k++) { circ(g, wx + 1.0 + k * (ww2 - 2) / 3, wy + wh2 - 0.3, 0.72, k % 2 ? '#f6a52f' : '#e2536e', '#3a1810', 0.22); }
      });
      // ---------- fairy lights along the eave ----------
      const fx1 = -29.2, fy1 = -29.4, fx2 = 29.2, fy2 = -29.4;
      for (let i = 0; i <= 22; i++) {
        const t = i / 22, bx = fx1 + t * (fx2 - fx1), by = fy1 + Math.sin(t * Math.PI) * 2.8 + 0.4;
        if (i < 22) { const t2 = (i + 1) / 22; line(g, bx, by, fx1 + t2 * (fx2 - fx1), fy1 + Math.sin(t2 * Math.PI) * 2.8 + 0.4, 0.22, 'rgba(20,12,24,.85)'); }
        const cols = ['#ffd36e', '#ff9bb0', '#9be2ff', '#c6ff9b', '#ffb86b'];
        const tw = 0.55 + 0.45 * Math.sin(T * 3.1 + i * 1.9);
        glow(g, bx, by + 0.7, 3.4, cols[i % 5], 0.55 * tw + 0.2);
        circ(g, bx, by + 0.7, 0.62, cols[i % 5], 'rgba(30,16,24,.6)', 0.22);
        circ(g, bx - 0.15, by + 0.5, 0.22, 'rgba(255,255,255,' + (0.5 * tw).toFixed(2) + ')', null);
      }
      // ---------- hanging lantern on the veranda ----------
      g.save(); g.translate(1.6, -26.4); g.rotate(Math.sin(T * 1.4) * 0.09 + Math.sin(T * 0.6) * 0.05);
      line(g, 0, 0, 0, 3.4, 0.35, '#d9a441');
      glow(g, 0, 6.6, 7.5, '#ffb45a', 0.6 + 0.1 * Math.sin(T * 8));
      rrect(g, -1.3, 3.4, 2.6, 6.2, 1.2); fillStroke(g, '#ffd27a', '#7a3c14', 0.35);
      line(g, 0, 3.4, 0, 9.6, 0.3, '#a05a22'); line(g, -1.3, 5.6, 1.3, 5.6, 0.3, '#a05a22'); line(g, -1.3, 7.6, 1.3, 7.6, 0.3, '#a05a22');
      rrect(g, -1.7, 3.0, 3.4, 0.9, 0.4); fillStroke(g, '#d9a441', '#3a1c10', 0.3);
      rrect(g, -1.5, 9.5, 3.0, 0.8, 0.3); fillStroke(g, '#d9a441', '#3a1c10', 0.3);
      line(g, 0, 10.3, 0, 11.6, 0.35, '#b32642');
      g.restore();
      // ---------- diyas along the plinth ----------
      flameAt(g, -17.4, -5.9, 1.05, T, 0.4);
      flameAt(g, 4.6, -5.9, 1.1, T, 1.3);
      flameAt(g, 12.8, -5.9, 0.95, T, 2.2);
      flameAt(g, 22.2, -5.9, 1.0, T, 3.1);
      // ---------- matka near the step ----------
      ell(g, 5.2, -7.4, 2.1, 2.2, 0, '#8a4a2a', OL, 0.45); ell(g, 4.6, -8.1, 0.7, 1.1, 0.2, 'rgba(255,190,130,.35)', null);
      ell(g, 5.2, -9.4, 1.35, 0.5, 0, '#3a1c12', OL, 0.3);
      // ---------- charpai on the right ----------
      g.save(); g.translate(25.2, 2.6);
      g.save(); g.globalAlpha = 0.35; g.fillStyle = '#05040c'; g.beginPath(); g.ellipse(0, 0.6, 8.2, 1.8, 0, 0, TAU); g.fill(); g.restore();
      [[-6.4, 0.2], [-6.0, -2.6], [6.4, 0.2], [6.0, -2.6]].forEach(function (lg) { line(g, lg[0], lg[1], lg[0] * 0.96, -3.2, 0.95, '#4a2c1c'); line(g, lg[0], lg[1], lg[0] * 0.96, -3.2, 0.45, 'rgba(255,190,120,.35)'); });
      rrect(g, -7.2, -4.2, 14.4, 2.4, 0.8); fillStroke(g, '#b99358', OL, 0.5);
      g.save(); g.beginPath(); g.rect(-6.8, -3.9, 13.6, 1.9); g.clip(); g.strokeStyle = 'rgba(90,58,26,.55)'; g.lineWidth = 0.3; for (let i = -7; i < 8; i += 1.3) { g.beginPath(); g.moveTo(i, -4.2); g.lineTo(i + 0.5, -1.6); g.stroke(); } g.restore();
      rrect(g, -5.8, -5.4, 4.6, 1.6, 0.7); fillStroke(g, '#c23a52', OL, 0.35);
      g.restore();
      g.restore();
    }

    function bg(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T, p = env.p;
      const homeScale = clamp(W / (H * 1.08), 0.64, 1.02);
      const hs = u * homeScale;
      const hx = W * 0.635, hy = H * 0.752;
      const doorX = hx - 6 * hs;
      env.homeDoorX = doorX; env.homeBaseY = hy; env.homeScale = homeScale;
      // ---------- night sky ----------
      g.fillStyle = vgrad(g, 0, H * 0.64, [[0, '#050816'], [0.38, '#0b1430'], [0.72, '#1a234c'], [1, '#3b2f5a']]); g.fillRect(0, 0, W, H * 0.66);
      for (let i = 0; i < STARS.length; i++) {
        const st = STARS[i];
        g.globalAlpha = (0.35 + 0.5 * Math.abs(Math.sin(T * st.sp * 0.5 + st.ph))) * (1 - st.y * 1.3);
        circ(g, st.x * W + Math.sin(T * 0.1 + i) * u * 0.3, st.y * H, u * st.r, i % 7 === 0 ? '#ffe7bf' : '#e8eeff', null);
      }
      g.globalAlpha = 1;
      // moon
      const mx = W * 0.845, my = H * 0.15, mr = u * 5.0;
      glow(g, mx, my, mr * 5.2, '#b9c8ff', 0.38);
      circ(g, mx, my, mr, '#f7f1dd', null);
      circ(g, mx - mr * 0.3, my - mr * 0.2, mr * 0.26, 'rgba(176,170,170,.28)', null);
      circ(g, mx + mr * 0.34, my + mr * 0.3, mr * 0.2, 'rgba(176,170,170,.24)', null);
      circ(g, mx + mr * 0.1, my - mr * 0.42, mr * 0.13, 'rgba(176,170,170,.2)', null);
      // thin clouds
      [[0.74, 0.2, 9, 0.3], [0.9, 0.24, 6.5, 0.24], [0.56, 0.11, 7, 0.2], [0.3, 0.17, 8, 0.16]].forEach(function (c, i) {
        const cx = (((c[0] * W + T * (1.6 + i * 0.4)) % (W + 280)) + W + 280) % (W + 280) - 140;
        g.save(); g.globalAlpha = c[3]; g.fillStyle = '#8f9ad0';
        g.beginPath(); g.ellipse(cx, c[1] * H, u * c[2], u * 0.9, 0, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(cx + u * c[2] * 0.6, c[1] * H + u * 0.5, u * c[2] * 0.55, u * 0.55, 0, 0, TAU); g.fill();
        g.restore();
      });
      // ---------- distant treeline & village silhouette ----------
      g.fillStyle = '#0a1026';
      g.beginPath(); g.moveTo(-10, H * 0.635);
      for (let i = 0; i <= 34; i++) {
        const fx = i / 34 * (W + 10), fy = H * 0.612 - Math.abs(Math.sin(i * 1.7)) * u * 3.6 - Math.abs(Math.sin(i * 0.6 + 1)) * u * 3.0;
        g.lineTo(fx, fy); g.lineTo(fx + u * 1.6, H * 0.62);
      }
      g.lineTo(W + 10, H * 0.66); g.lineTo(-10, H * 0.66); g.closePath(); g.fill();
      // distant hut + tube light
      rrect(g, W * 0.11, H * 0.575, u * 7, u * 4.8, u * 0.3); g.fillStyle = '#141a34'; g.fill();
      g.beginPath(); g.moveTo(W * 0.1, H * 0.578); g.lineTo(W * 0.11 + u * 3.5, H * 0.555); g.lineTo(W * 0.11 + u * 8.4, H * 0.578); g.closePath(); g.fillStyle = '#1a2140'; g.fill();
      glow(g, W * 0.11 + u * 5.2, H * 0.588, u * 7, '#9fe8ff', 0.35); g.fillStyle = '#c8f4ff'; g.fillRect(W * 0.11 + u * 4.6, H * 0.585, u * 1.3, u * 0.7);
      // two palms
      [[W * 0.285, H * 0.615, u * 34], [W * 0.355, H * 0.62, u * 26]].forEach(function (pp, k) {
        g.save(); g.translate(pp[0], pp[1]); g.strokeStyle = '#0a1026'; g.lineCap = 'round';
        g.lineWidth = u * 0.75; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(pp[2] * 0.06, -pp[2] * 0.5, pp[2] * 0.1 + Math.sin(T * 1.1 + k) * u * 0.6, -pp[2]); g.stroke();
        const topx = pp[2] * 0.1 + Math.sin(T * 1.1 + k) * u * 0.6, topy = -pp[2];
        for (let i = 0; i < 7; i++) {
          const a = -2.7 + i * 0.78 + Math.sin(T * 1.3 + i + k) * 0.06;
          g.lineWidth = u * 0.55; g.beginPath(); g.moveTo(topx, topy); g.quadraticCurveTo(topx + Math.cos(a) * pp[2] * 0.22, topy + Math.sin(a) * pp[2] * 0.22 - u * 1.2, topx + Math.cos(a) * pp[2] * 0.4, topy + Math.sin(a) * pp[2] * 0.36 + u * 1.2); g.stroke();
        }
        g.restore();
      });
      // ---------- ground ----------
      g.beginPath(); g.moveTo(-10, H * 0.63); g.quadraticCurveTo(W * 0.25, H * 0.6, W * 0.5, H * 0.612); g.quadraticCurveTo(W * 0.78, H * 0.602, W + 10, H * 0.592); g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath();
      g.fillStyle = vgrad(g, H * 0.59, H, [[0, '#131a34'], [0.3, '#211d38'], [0.62, '#2a2032'], [1, '#120e1c']]); g.fill();
      // left boundary wall of the lane
      g.save();
      const wy = H * 0.632, wxe = hx - 34 * hs;
      g.fillStyle = vgrad(g, wy - u * 6, wy + u * 2, [[0, '#2a2a4a'], [1, '#1a1930']]);
      g.beginPath(); g.moveTo(-10, wy + u * 3); g.lineTo(-10, wy - u * 5.2); g.lineTo(wxe, wy - u * 3.4); g.lineTo(wxe, wy + u * 3.2); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(150,150,210,.25)'; g.lineWidth = Math.max(1, u * 0.55); g.beginPath(); g.moveTo(-10, wy - u * 5.2); g.lineTo(wxe, wy - u * 3.4); g.stroke();
      // gate pillars at the lane's end
      [[W * 0.04, u * 15], [W * 0.13, u * 13]].forEach(function (gp) {
        g.fillStyle = '#1c1c36'; g.fillRect(gp[0], wy - gp[1], u * 3.0, gp[1] + u * 3);
        rrect(g, gp[0] - u * 0.5, wy - gp[1] - u * 1.1, u * 4.0, u * 1.3, u * 0.5); g.fillStyle = '#2c2c50'; g.fill();
      });
      g.restore();
      // lane trail
      drawTrail(g, env, path5, '#4c4460', 0.6, 0.85);
      // ---------- rangoli in front of the door ----------
      (function () {
        const rx = doorX - 1.2 * u, ry = hy + 4.6 * u;
        g.save(); g.translate(rx, ry);
        const R = u * 9.4, RY = u * 3.0;
        g.globalAlpha = 0.92;
        // outer rings
        [1, 0.82, 0.3].forEach(function (k, i) { g.beginPath(); g.ellipse(0, 0, R * k, RY * k, 0, 0, TAU); g.strokeStyle = ['#f6d489', '#ff9bb0', '#fff3df'][i]; g.lineWidth = u * (i === 0 ? 0.62 : 0.45); g.stroke(); });
        // petal loops
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU, px = Math.cos(a) * R * 0.66, py = Math.sin(a) * RY * 0.66;
          g.beginPath(); g.ellipse(px, py, R * 0.16, RY * 0.2, a, 0, TAU);
          g.fillStyle = ['#f6a52f', '#e2536e', '#ffd36e', '#58b7a8'][i % 4]; g.fill();
          circ(g, Math.cos(a + 0.26) * R * 0.66, Math.sin(a + 0.26) * RY * 0.66, u * 0.42, '#fff3df', null);
        }
        circ(g, 0, 0, u * 1.5, '#e2536e', '#f6d489', u * 0.35);
        // diyas on the rangoli rim
        [[-0.78, 0.4], [0.78, 0.4], [0, -0.95]].forEach(function (d, i) { flameAt(g, d[0] * R, d[1] * RY, u * 0.95, T, i * 2.1); });
        g.restore();
      })();
      // ---------- warm light pool ----------
      g.save(); g.globalCompositeOperation = 'lighter';
      const pg = g.createRadialGradient(doorX, hy + 1 * u, 0, doorX, hy + 1 * u, 34 * u);
      pg.addColorStop(0, 'rgba(255,170,88,.42)'); pg.addColorStop(0.4, 'rgba(255,140,70,.18)'); pg.addColorStop(1, 'rgba(255,140,70,0)');
      g.fillStyle = pg; g.beginPath(); g.ellipse(doorX, hy + 3 * u, 34 * u, 15 * u, 0, 0, TAU); g.fill();
      g.restore();
      // ---------- the home ----------
      drawHomeNight(g, hx, hy, hs, T, p);
      // smoke from the kitchen chimney (roof right)
      drawSmoke(g, hx + 13.6 * hs, hy - 56 * hs, u * 0.8, T, 0.3, '#b9b0d0');
    }

    const items = [
      { z: 0.42, draw: function (g, env) { drawCanopyTree(g, env.W * 0.075, env.H * 0.715, env.u * 56, env.T, { dark: '#0f2030', mid: '#183530', light: '#2a5042', hi: '#4f7350', trunk: '#3a2a26' }, 4); } },
      { z: 0.27, draw: function (g, env) {
        const W = env.W, H = env.H, u = env.u, T = env.T;
        const tx = W * 0.905, tb = H * 0.722, th = u * 76;
        drawCanopyTree(g, tx, tb, th, T, { dark: '#0c1d2a', mid: '#143030', light: '#254a3c', hi: '#456b4c', trunk: '#38281f' }, 5);
        // warm lanterns nestled in the mango tree
        [[-0.2, -0.56], [0.16, -0.66], [0.3, -0.48]].forEach(function (o, i) {
          const lx = tx + o[0] * th + Math.sin(T * 1.2 + i * 1.7) * u * 0.7, ly = tb + o[1] * th + Math.cos(T * 1.5 + i) * u * 0.5;
          const tw = 0.65 + 0.35 * Math.sin(T * 2.6 + i * 2.1);
          glow(g, lx, ly, u * 6.5, '#ffb45a', 0.55 * tw + 0.15);
          circ(g, lx, ly, u * 0.95, i % 2 ? '#ffd27a' : '#ff9bb0', '#3a1c12', 0.3);
        });
      } },
      { z: 0.50, draw: function (g, env) {
        const hs = env.homeScale * env.u;
        drawFolk(g, env.W * 0.635 + 2.9 * hs, env.homeBaseY + 1.8 * env.u, 20 * hs, { type: 'woman', main: '#c23a4a', light: '#e8647a', dupatta: '#f0a04a', second: '#f6d489', thali: true, phase: 0.4 }, env.T);
      } },
      { z: 0.507, draw: function (g, env) {
        const hs = env.homeScale * env.u;
        drawFolk(g, env.W * 0.635 + 9.4 * hs, env.homeBaseY + 2.1 * env.u, 20.5 * hs, { type: 'man', main: '#efe2c8', second: '#c74a2d', cap: '#c98a2f', moustache: true, namaste: true, phase: 1.1 }, env.T);
      } },
      { z: 0.515, draw: function (g, env) {
        const hs = env.homeScale * env.u;
        drawFolk(g, env.W * 0.635 + 15.2 * hs, env.homeBaseY + 2.3 * env.u, 17.5 * hs, { type: 'kid', main: '#d9583e', second: '#f0c874', cap: '#3f6b4a', wave: 1, phase: 2.0 }, env.T);
      } },
      { z: 0.70, draw: function (g, env) {
        const W = env.W, H = env.H, u = env.u, T = env.T;
        const px = W * 0.185, pb = H * 0.782, ph = u * 40;
        g.save();
        // shadow + base
        g.save(); g.globalAlpha = 0.35; g.fillStyle = '#04030a'; g.beginPath(); g.ellipse(px, pb + u * 0.4, u * 4.6, u * 1.4, 0, 0, TAU); g.fill(); g.restore();
        // post
        g.fillStyle = vgrad(g, pb - ph, pb, [[0, '#3a334e'], [1, '#1c1830']]);
        g.beginPath(); g.moveTo(px - u * 1.15, pb); g.lineTo(px - u * 0.7, pb - ph); g.lineTo(px + u * 0.7, pb - ph); g.lineTo(px + u * 1.15, pb); g.closePath(); fillStroke(g, null, '#0e0a18', 0.5);
        rrect(g, px - u * 1.6, pb - u * 1.2, u * 3.2, u * 1.5, u * 0.5); fillStroke(g, '#2a2440', '#0e0a18', 0.5);
        // curved arm
        curve(g, [px, pb - ph, px + u * 3, pb - ph - u * 5, px + u * 8.5, pb - ph - u * 1.2], u * 0.95, '#0e0a18');
        curve(g, [px, pb - ph, px + u * 3, pb - ph - u * 5, px + u * 8.5, pb - ph - u * 1.2], u * 0.55, '#c9964a');
        // hanging lantern
        g.save(); g.translate(px + u * 8.5, pb - ph - u * 1.0); g.rotate(Math.sin(T * 1.2) * 0.07 + Math.sin(T * 0.5) * 0.04);
        line(g, 0, 0, 0, u * 3.2, u * 0.45, '#c9964a');
        const fx = Math.sin(T * 9) * 0.3, fy = u * 10.2;
        glow(g, 0, fy, u * 21, '#ffb45a', 0.55 + 0.06 * Math.sin(T * 7));
        g.beginPath(); g.moveTo(-u * 2.6, u * 3.4); g.quadraticCurveTo(-u * 2.1, u * 1.6, 0, u * 1.3); g.quadraticCurveTo(u * 2.1, u * 1.6, u * 2.6, u * 3.4); g.closePath(); fillStroke(g, '#c9964a', '#2a140c', 0.5);
        rrect(g, -u * 2.4, u * 3.4, u * 4.8, u * 6.4, u * 1.2); fillStroke(g, '#ffd27a', '#2a140c', 0.5);
        ell(g, fx * 0.3, fy - 0.4, u * 1.0, u * 1.9, 0, '#fff6d6', null);
        [-1.3, 1.3].forEach(function (k) { line(g, k * u, u * 3.4, k * u, u * 9.8, u * 0.45, '#a8762e'); });
        rrect(g, -u * 2.8, u * 9.7, u * 5.6, u * 1.3, u * 0.5); fillStroke(g, '#c9964a', '#2a140c', 0.45);
        line(g, 0, u * 11, 0, u * 12.6, u * 0.45, '#c9964a'); poly(g, [[-u * 0.8, u * 12.4], [u * 0.8, u * 12.4], [u * 0.4, u * 15.2], [-u * 0.4, u * 15.2]], '#b32642', '#2a140c', 0.35);
        g.restore();
        g.restore();
      } }
    ];

    function front(g, env) {
      const W = env.W, H = env.H, u = env.u, T = env.T;
      // fireflies drifting across the courtyard
      for (let i = 0; i < FLIES.length; i++) {
        const f = FLIES[i];
        const fx = (f.x + Math.sin(T * f.sp + f.ph) * f.ax) * W, fy = (0.62 + f.y * 0.34 + Math.sin(T * f.sp * 1.3 + f.ph * 2) * f.ay) * H;
        const a = Math.max(0, Math.sin(T * 1.7 * f.sp + f.ph));
        if (a < 0.04) continue;
        g.globalAlpha = a;
        glow(g, fx, fy, u * 3.2, '#ffd97a', 0.8); circ(g, fx, fy, u * 0.34, '#fff6cf', null);
      }
      g.globalAlpha = 1;
      // dark foliage corners
      const sw = Math.sin(T * 1.1) * 0.1;
      for (let i = 0; i < 9; i++) {
        const bx = W * (0.005 + i * 0.02), bh = u * (7 + (i % 4) * 2.6);
        curve(g, [bx, H * 1.02, bx + bh * 0.2 + sw * bh, H * 1.02 - bh * 0.55, bx + sw * 2 * bh + bh * 0.3, H * 1.02 - bh], Math.max(1.6, u * 0.42), i % 2 ? '#080c18' : '#0d1424');
      }
      for (let i = 0; i < 9; i++) {
        const bx = W * (0.995 - i * 0.019), bh = u * (6.5 + (i % 4) * 2.3);
        curve(g, [bx, H * 1.02, bx - bh * 0.12 + sw * bh, H * 1.02 - bh * 0.55, bx - bh * 0.2 - sw * bh * 1.8, H * 1.02 - bh], Math.max(1.6, u * 0.4), i % 2 ? '#080c18' : '#0d1424');
      }
      // one last flower bed on the bottom-right with lit marigolds
      for (let i = 0; i < 6; i++) {
        const fx = W * (0.885 + i * 0.014), fy = H * 0.975 - (i % 3) * u * 1.2;
        circ(g, fx, fy, u * 0.95, i % 2 ? '#c97a2a' : '#b8462a', '#1a0e10', 0.3);
        circ(g, fx - u * 0.25, fy - u * 0.25, u * 0.32, 'rgba(255,214,150,.5)', null);
      }
    }

    A.scenes[5] = { bg: bg, items: items, front: front, path: path5, pace: function (p) { return p < 0.5 ? 0.92 : 0.8; }, glow: function (p) { return 0.5 + 0.3 * clamp(p / 0.6, 0, 1); }, dust: '#8f86a8' };
  })();
})();
