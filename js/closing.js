/* ============================================================
   closing.js — the quiet after: night courtyard in Bihar
   home silhouette with a lit doorway, mango tree, diyas,
   the resting doli, fireflies, stars & a soft moon.
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, $ = PB.$;
  const canvas = $('closingCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const TAU = Math.PI * 2;

  /* ---------------- tiny canvas kit ---------------- */
  function glow(g, x, y, r, col, a) {
    if (r <= 0 || a <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, PB.rgba(col, a)); gr.addColorStop(0.45, PB.rgba(col, a * 0.36)); gr.addColorStop(1, PB.rgba(col, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  }
  function vgrad(g, y0, y1, stops) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    for (let i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    return gr;
  }
  function fillStroke(g, fill, stroke, lw) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
  }
  function circ(g, x, y, r, fill, stroke, lw) {
    g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, TAU); fillStroke(g, fill, stroke, lw);
  }
  function ell(g, x, y, rx, ry, rot, fill, stroke, lw) {
    g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); fillStroke(g, fill, stroke, lw);
  }
  function rr(g, x, y, w, h, r) { PB.roundRect(g, x, y, w, h, r || 0); }
  function line(g, x1, y1, x2, y2, lw, col) {
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = col; g.lineWidth = Math.max(0.4, lw); g.lineCap = 'round'; g.stroke();
  }
  function curve(g, p, lw, col) {
    g.beginPath(); g.moveTo(p[0], p[1]);
    if (p.length >= 8) g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
    else if (p.length >= 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    else g.lineTo(p[2], p[3]);
    g.strokeStyle = col; g.lineWidth = Math.max(0.4, lw); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  }

  /* ---------------- pre-computed sky ---------------- */
  const STARS = [], FLIES = [];
  (function () {
    const r = PB.mulberry32(777);
    for (let i = 0; i < 84; i++) STARS.push({ x: r(), y: Math.pow(r(), 1.25) * 0.56, s: 0.14 + r() * 0.42, ph: r() * TAU, sp: 0.5 + r() * 2.0 });
    for (let i = 0; i < 14; i++) FLIES.push({ x: r(), y: r(), ph: r() * TAU, sp: 0.35 + r() * 0.75, ax: 0.02 + r() * 0.05, ay: 0.03 + r() * 0.05 });
  })();

  /* ---------------- pieces ---------------- */
  function drawMoon(g, x, y, r, T) {
    glow(g, x, y, r * 6.5, '#aebcff', 0.34);
    circ(g, x, y, r, '#f8f2e0', null, 0);
    // waxing gibbous shade
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    g.fillStyle = 'rgba(198,190,196,.34)'; g.beginPath(); g.arc(x + r * 0.48, y + r * 0.1, r * 0.98, 0, TAU); g.fill();
    g.globalAlpha = 0.22; circ(g, x - r * 0.3, y - r * 0.25, r * 0.2, '#9d97a6', null, 0);
    circ(g, x - r * 0.18, y + r * 0.34, r * 0.14, '#9d97a6', null, 0);
    circ(g, x - r * 0.45, y + r * 0.06, r * 0.09, '#9d97a6', null, 0);
    g.restore();
  }

  function drawMountains(g, W, H, u, T) {
    // far (hazy, moonlit)
    g.beginPath(); g.moveTo(-10, H * 0.63);
    g.lineTo(W * 0.0, H * 0.565); g.lineTo(W * 0.055, H * 0.59); g.lineTo(W * 0.115, H * 0.512);
    g.lineTo(W * 0.16, H * 0.556); g.lineTo(W * 0.225, H * 0.478); g.lineTo(W * 0.275, H * 0.53);
    g.lineTo(W * 0.33, H * 0.505); g.lineTo(W * 0.395, H * 0.565); g.lineTo(W * 0.46, H * 0.545);
    g.lineTo(W * 0.52, H * 0.585); g.lineTo(W * 0.6, H * 0.565); g.lineTo(W * 0.7, H * 0.6);
    g.lineTo(W * 0.8, H * 0.575); g.lineTo(W + 10, H * 0.61); g.lineTo(W + 10, H * 0.72); g.lineTo(-10, H * 0.72); g.closePath();
    g.fillStyle = vgrad(g, H * 0.47, H * 0.66, [[0, '#1b2650'], [1, '#111a3c']]); g.fill();
    // snow / moonlit facets near the tall peaks
    g.save(); g.globalAlpha = 0.5; g.fillStyle = '#7f92cf';
    [[0.225, 0.478, 0.05, 0.046], [0.115, 0.512, 0.04, 0.038], [0.33, 0.505, 0.035, 0.032]].forEach(function (p) {
      const px = p[0] * W, py = p[1] * H;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + p[2] * W * 0.5, py + p[3] * H); g.lineTo(px + p[2] * W * 0.1, py + p[3] * H * 0.82); g.lineTo(px - p[2] * W * 0.15, py + p[3] * H * 0.94); g.lineTo(px - p[2] * W * 0.5, py + p[3] * H * 1.05); g.closePath(); g.fill();
    });
    g.restore();
    // near hills
    g.beginPath(); g.moveTo(-10, H * 0.67);
    g.quadraticCurveTo(W * 0.12, H * 0.6, W * 0.26, H * 0.635); g.quadraticCurveTo(W * 0.42, H * 0.67, W * 0.58, H * 0.64);
    g.quadraticCurveTo(W * 0.8, H * 0.605, W + 10, H * 0.645); g.lineTo(W + 10, H * 0.76); g.lineTo(-10, H * 0.76); g.closePath();
    g.fillStyle = vgrad(g, H * 0.6, H * 0.72, [[0, '#0e1734'], [1, '#0a1228']]); g.fill();
    // a couple of far village lights
    for (let i = 0; i < 5; i++) {
      const lx = W * (0.03 + i * 0.035) + Math.sin(T * 0.4 + i) * u * 0.3, ly = H * 0.648 + (i % 2) * u * 1.2;
      glow(g, lx, ly, u * 3.2, '#ffb45a', 0.35 + 0.12 * Math.sin(T * 1.7 + i * 1.3));
      circ(g, lx, ly, u * 0.34, '#ffd98a', null, 0);
    }
  }

  function drawHome(g, hx, hy, s, T) {
    g.save(); g.translate(hx, hy); g.scale(s, s);
    const OL = '#150d1c';
    // ground shadow
    g.save(); g.globalAlpha = 0.45; g.fillStyle = '#03040a'; g.beginPath(); g.ellipse(0, 2.2, 40, 5.4, 0, 0, TAU); g.fill(); g.restore();
    // plinth
    rr(g, -32, -5.8, 64, 5.8, 0.9);
    fillStroke(g, vgrad(g, -5.8, 0, [[0, '#6a5a70'], [0.28, '#473c54'], [1, '#282036']]), OL, 0.7);
    line(g, -31.4, -5.3, 31.4, -5.3, 0.55, 'rgba(255,196,130,.36)');
    // wall
    rr(g, -24, -31, 48, 25.4, 0.5);
    fillStroke(g, vgrad(g, -31, -5.6, [[0, '#4a4670'], [0.42, '#856774'], [0.76, '#c4865f'], [1, '#e6a45f']]), OL, 0.8);
    g.save(); rr(g, -23.6, -30.6, 47.2, 24.8, 0.3); g.clip();
    g.globalAlpha = 0.3; g.strokeStyle = '#3a2a48'; g.lineWidth = 0.3;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-24, -27 + i * 3.8 + Math.sin(i) * 0.4); g.lineTo(24, -27.4 + i * 3.8 + Math.cos(i) * 0.4); g.stroke(); }
    g.globalAlpha = 0.42; g.fillStyle = '#c8455a'; g.fillRect(-24, -10.6, 48, 1.5); g.fillStyle = '#3f7d82'; g.fillRect(-24, -8.8, 48, 0.7);
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55;
    const ww = g.createRadialGradient(-6, -12, 0, -6, -12, 22); ww.addColorStop(0, 'rgba(255,170,85,.75)'); ww.addColorStop(0.5, 'rgba(255,140,60,.24)'); ww.addColorStop(1, 'rgba(255,140,60,0)');
    g.fillStyle = ww; g.fillRect(-24, -31, 48, 26); g.restore();
    // roof
    g.beginPath(); g.moveTo(-30.5, -30.2); g.lineTo(-18, -47.8); g.lineTo(18, -47.8); g.lineTo(30.5, -30.2); g.lineTo(29.4, -27.8); g.lineTo(-29.4, -27.8); g.closePath();
    fillStroke(g, vgrad(g, -48, -28, [[0, '#5d3644'], [0.5, '#7c4036'], [1, '#33233a']]), OL, 0.85);
    g.save(); g.clip();
    for (let r = 0; r < 5; r++) {
      const y = -47.8 + r * 4.1, half = 18 + (r * 12.5 / 4);
      g.strokeStyle = 'rgba(24,12,24,.55)'; g.lineWidth = 0.45;
      for (let x = -half; x <= half; x += 2.6) { g.beginPath(); g.arc(x + ((r % 2) ? 1.2 : 0), y + 3.4, 1.25, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
    }
    g.globalAlpha = 0.22; g.fillStyle = '#d2d8ff';
    g.beginPath(); g.moveTo(-29, -31); g.lineTo(-18, -47.5); g.lineTo(-10, -47.5); g.lineTo(-21, -31); g.closePath(); g.fill();
    g.restore();
    rr(g, -19.6, -50.4, 39.2, 3.1, 1.4); fillStroke(g, vgrad(g, -50.4, -47.2, [[0, '#4c3e5c'], [1, '#241b34']]), OL, 0.6);
    line(g, -17.6, -49.4, 17.6, -49.4, 0.4, 'rgba(220,210,255,.35)');
    // roof mumty + antenna
    rr(g, 9.6, -55.4, 9.2, 7.4, 0.5); fillStroke(g, '#332b46', OL, 0.6);
    rr(g, 8.2, -57.2, 12, 2.2, 0.6); fillStroke(g, '#483c60', OL, 0.6);
    rr(g, 12.2, -53.6, 4, 5.4, 1.4); fillStroke(g, '#181226', OL, 0.4);
    line(g, -11, -50.4, -11, -58, 0.4, '#241b34'); line(g, -13.4, -56.4, -8.6, -56.4, 0.35, '#241b34'); line(g, -12.6, -57.4, -9.4, -57.4, 0.3, '#241b34');
    // veranda awning + posts
    g.beginPath(); g.moveTo(-16.6, -30.6); g.lineTo(4.6, -30.6); g.lineTo(6.6, -26.4); g.lineTo(-18.6, -26.4); g.closePath();
    fillStroke(g, vgrad(g, -30.6, -26.4, [[0, '#4c2c2a'], [1, '#2c1a26']]), OL, 0.7);
    line(g, -18.2, -26.6, 6.2, -26.6, 0.5, 'rgba(255,180,110,.55)');
    [-15.8, 3.6].forEach(function (px) {
      rr(g, px - 0.75, -26.6, 1.5, 21.2, 0.4); fillStroke(g, vgrad(g, 0, -26, [[0, '#8c5530'], [1, '#4a2c20']]), OL, 0.5);
      line(g, px - 0.3, -25.8, px - 0.3, -6.2, 0.3, 'rgba(255,200,130,.3)');
    });
    // marigold swag on veranda + toran on door
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, bx = -15.8 + t * 19.4, by = -26 + Math.sin(t * Math.PI) * 2.5 + Math.sin(T * 2 + i) * 0.07;
      circ(g, bx, by + 1.2, 0.78, i % 2 ? '#f6a52f' : '#ffc53d', '#5a2a12', 0.22);
      if (i % 4 === 2) { ell(g, bx - 0.5, by + 2.3, 0.85, 0.36, 0.7, '#3d6f3c', null, 0); ell(g, bx + 0.55, by + 2.4, 0.8, 0.34, -0.7, '#4d8346', null, 0); }
    }
    // door frame + glowing interior
    g.beginPath(); g.moveTo(-10.6, -5.6); g.lineTo(-10.6, -23); g.quadraticCurveTo(-10.6, -28.4, -6, -28.4); g.quadraticCurveTo(-1.4, -28.4, -1.4, -23); g.lineTo(-1.4, -5.6); g.closePath();
    fillStroke(g, vgrad(g, -28.4, -5.6, [[0, '#fff1c8'], [0.45, '#ffd27e'], [1, '#f29a45']]), '#3a1c12', 0.9);
    glow(g, -6, -15.5, 9, '#fff3cf', 0.72);
    line(g, -6, -28.2, -6, -19.4, 0.4, '#8a5a2a'); circ(g, -6, -18.8, 1.0, '#fff8e0', '#b5722a', 0.3);
    ell(g, -8.6, -7.4, 1.5, 1.5, 0, '#b5622e', '#5a2812', 0.3); ell(g, -8.6, -8.8, 1.0, 0.4, 0, '#d98444', null, 0);
    // open door leaves
    g.beginPath(); g.moveTo(-10.6, -5.6); g.lineTo(-10.6, -27.6); g.lineTo(-14.2, -25.6); g.lineTo(-14.2, -5.6); g.closePath();
    fillStroke(g, vgrad(g, -28, -5, [[0, '#7d4526'], [1, '#4d2818']]), OL, 0.6);
    curve(g, [-11.7, -8.6, -11.7, -17, -11.7, -24.4], 0.4, 'rgba(240,190,110,.45)');
    g.beginPath(); g.moveTo(-1.4, -5.6); g.lineTo(-1.4, -27.6); g.lineTo(1.9, -25.9); g.lineTo(1.9, -5.6); g.closePath();
    fillStroke(g, vgrad(g, -28, -5, [[0, '#8a4d2a'], [1, '#552c1a']]), OL, 0.6);
    curve(g, [0.8, -8.6, 0.8, -17, 0.8, -24.6], 0.4, 'rgba(240,190,110,.5)');
    circ(g, 0.3, -15.4, 0.55, '#f0c874', OL, 0.25);
    for (let i = 0; i <= 15; i++) {
      const t = i / 15, gx = -11.2 + t * 10.4, gy = -27.3 + Math.sin(t * Math.PI) * 2.2 + Math.sin(T * 2.3 + i * 0.8) * 0.08;
      circ(g, gx, gy, 0.8, i % 2 ? '#f6a52f' : '#ffc53d', '#5a2a12', 0.22);
      if (i % 3 === 0) { ell(g, gx - 0.45, gy + 1.7, 0.95, 0.36, 0.9, '#3d6f3c', null, 0); ell(g, gx + 0.5, gy + 1.8, 0.9, 0.34, -0.9, '#4d8346', null, 0); }
    }
    rr(g, -12.4, -6.2, 13, 1.5, 0.5); fillStroke(g, '#c2a383', OL, 0.5);
    rr(g, -14, -3.9, 16.2, 1.6, 0.5); fillStroke(g, '#9c8468', OL, 0.45);
    // windows
    [[6.0, -23.2, 7.4, 8.0], [16.4, -22.4, 5.6, 6.4]].forEach(function (wd, wi) {
      const wx = wd[0], wy = wd[1], ww2 = wd[2], wh2 = wd[3];
      rr(g, wx, wy, ww2, wh2, 0.5); fillStroke(g, '#27171a', OL, 0.6);
      rr(g, wx + 0.8, wy + 0.8, ww2 - 1.6, wh2 - 1.9, 0.35);
      fillStroke(g, vgrad(g, wy, wy + wh2, [[0, '#ffe6a6'], [1, '#ffb04a']]), '#5a2e14', 0.4);
      if (wi === 0) { circ(g, wx + 2.3, wy + wh2 - 2.4, 0.95, 'rgba(120,60,30,.6)', null, 0); circ(g, wx + 4.9, wy + wh2 - 2.1, 0.8, 'rgba(120,60,30,.5)', null, 0); }
      line(g, wx + ww2 / 2, wy + 0.8, wx + ww2 / 2, wy + wh2 - 1.1, 0.55, '#3a2016');
      line(g, wx + 0.8, wy + wh2 * 0.5, wx + ww2 - 0.8, wy + wh2 * 0.5, 0.55, '#3a2016');
      glow(g, wx + ww2 / 2, wy + wh2 / 2, 8.5, '#ffbe66', 0.3);
      rr(g, wx - 0.9, wy + wh2, ww2 + 1.8, 1.5, 0.5); fillStroke(g, '#4a3040', OL, 0.45);
      for (let k = 0; k < 4; k++) circ(g, wx + 1.0 + k * (ww2 - 2) / 3, wy + wh2 - 0.3, 0.72, k % 2 ? '#f6a52f' : '#e2536e', '#3a1810', 0.22);
    });
    // fairy lights along the eave
    const cols = ['#ffd36e', '#ff9bb0', '#9be2ff', '#c6ff9b', '#ffb86b'];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22, bx = -29.2 + t * 58.4, by = -29.2 + Math.sin(t * Math.PI) * 2.8;
      if (i < 22) { const t2 = (i + 1) / 22; line(g, bx, by, -29.2 + t2 * 58.4, -29.2 + Math.sin(t2 * Math.PI) * 2.8, 0.22, 'rgba(20,12,24,.8)'); }
      const tw = 0.55 + 0.45 * Math.sin(T * 3.1 + i * 1.9);
      glow(g, bx, by + 0.7, 3.4, cols[i % 5], 0.5 * tw + 0.18);
      circ(g, bx, by + 0.7, 0.62, cols[i % 5], 'rgba(30,16,24,.6)', 0.22);
    }
    // hanging lantern on veranda
    g.save(); g.translate(1.6, -26.4); g.rotate(Math.sin(T * 1.3) * 0.09 + Math.sin(T * 0.55) * 0.05);
    line(g, 0, 0, 0, 3.4, 0.35, '#d9a441');
    glow(g, 0, 6.6, 8, '#ffb45a', 0.58 + 0.1 * Math.sin(T * 8));
    rr(g, -1.3, 3.4, 2.6, 6.2, 1.2); fillStroke(g, '#ffd27a', '#7a3c14', 0.35);
    line(g, 0, 3.4, 0, 9.6, 0.3, '#a05a22'); line(g, -1.3, 5.6, 1.3, 5.6, 0.3, '#a05a22'); line(g, -1.3, 7.6, 1.3, 7.6, 0.3, '#a05a22');
    rr(g, -1.7, 3.0, 3.4, 0.9, 0.4); fillStroke(g, '#d9a441', '#3a1c10', 0.3);
    rr(g, -1.5, 9.5, 3.0, 0.8, 0.3); fillStroke(g, '#d9a441', '#3a1c10', 0.3);
    line(g, 0, 10.3, 0, 11.6, 0.35, '#b32642');
    g.restore();
    // diyas on the plinth
    [[-17.4, 0.4], [4.8, 1.3], [13.2, 2.2], [22.4, 3.1]].forEach(function (d) {
      flame(g, d[0], -5.9, 1.0, T, d[1], 1);
    });
    // tulsi / matka at the corner
    ell(g, 5.4, -7.6, 2.1, 2.2, 0, '#8a4a2a', OL, 0.45); ell(g, 4.8, -8.3, 0.7, 1.1, 0.2, 'rgba(255,190,130,.35)', null, 0);
    ell(g, 5.4, -9.6, 1.35, 0.5, 0, '#3a1c12', OL, 0.3);
    g.restore();
  }

  function flame(g, x, y, s, T, ph, a) {
    const fl = 0.86 + 0.14 * Math.sin(T * 9 + ph) + 0.06 * Math.sin(T * 15.3 + ph * 2);
    glow(g, x, y - 2.2 * s, 6.4 * s, '#ffb45a', (0.5 + 0.12 * Math.sin(T * 10 + ph)) * a);
    ell(g, x, y, 1.2 * s, 0.52 * s, 0, '#8c4a2a', '#2a120a', 0.3 * s);
    const h = (3.1 + 0.4 * Math.sin(T * 8 + ph)) * s * fl;
    const lean = Math.sin(T * 6 + ph) * 0.3 * s;
    g.beginPath(); g.moveTo(x, y - 0.35 * s);
    g.quadraticCurveTo(x + 0.92 * s, y - h * 0.5, x + lean * 0.55, y - h);
    g.quadraticCurveTo(x - 0.92 * s, y - h * 0.5, x, y - 0.35 * s);
    g.fillStyle = 'rgba(255,224,138,' + a.toFixed(2) + ')'; g.fill();
    g.beginPath(); g.moveTo(x, y - 0.45 * s);
    g.quadraticCurveTo(x + 0.42 * s, y - h * 0.42, x + lean * 0.3, y - h * 0.66);
    g.quadraticCurveTo(x - 0.42 * s, y - h * 0.42, x, y - 0.45 * s);
    g.fillStyle = 'rgba(255,248,218,' + (0.92 * a).toFixed(2) + ')'; g.fill();
  }

  function tree(g, x, base, h, T, seed) {
    const sway = Math.sin(T * 0.55 + seed) * h * 0.008;
    // trunk
    g.beginPath(); g.moveTo(x - h * 0.06, base + h * 0.01);
    g.quadraticCurveTo(x - h * 0.035, base - h * 0.3, x - h * 0.045 + sway, base - h * 0.56);
    g.lineTo(x + h * 0.04 + sway, base - h * 0.54);
    g.quadraticCurveTo(x + h * 0.03, base - h * 0.28, x + h * 0.07, base + h * 0.01); g.closePath();
    fillStroke(g, vgrad(g, base - h * 0.56, base, [[0, '#3d2f3a'], [1, '#1a1422']]), '#080612', Math.max(1, h * 0.014));
    curve(g, [x + sway, base - h * 0.5, x - h * 0.14, base - h * 0.62, x - h * 0.24, base - h * 0.72], h * 0.034, '#1f1828');
    curve(g, [x + sway, base - h * 0.5, x + h * 0.15, base - h * 0.62, x + h * 0.26, base - h * 0.72], h * 0.034, '#1f1828');
    // canopy shadow mass
    const blobs = [[-0.24, -0.73, 0.22], [0.22, -0.76, 0.24], [0.0, -0.87, 0.27], [-0.06, -0.68, 0.22], [0.3, -0.65, 0.18], [-0.36, -0.66, 0.17], [0.08, -0.98, 0.19], [-0.18, -0.9, 0.18]];
    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i], bx = x + b[0] * h + sway * 2, by = base + b[1] * h;
      circ(g, bx, by, b[2] * h, i < 4 ? '#0c1b30' : '#122834', null, 0);
    }
    // moonlit leaves
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399, rr = h * (0.12 + 0.3 * ((i * 37 % 13) / 13));
      const lx = x - h * 0.08 + Math.cos(a) * rr * 1.15 + sway * 2, ly = base - h * 0.83 + Math.sin(a) * rr * 0.62;
      g.save(); g.globalAlpha = 0.5 + 0.2 * Math.sin(T * 1.1 + i);
      ell(g, lx, ly, h * 0.035, h * 0.016, a, i % 3 === 0 ? '#32584c' : '#1f4042', null, 0);
      g.restore();
    }
  }

  function drawRangoli(g, x, y, R, RY, T) {
    g.save(); g.translate(x, y);
    [1, 0.8, 0.3].forEach(function (k, i) {
      g.beginPath(); g.ellipse(0, 0, R * k, RY * k, 0, 0, TAU);
      g.strokeStyle = ['#f6d489', '#ff9bb0', '#fff3df'][i]; g.lineWidth = (i === 0 ? 0.7 : 0.5) * R * 0.06; g.stroke();
    });
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, px = Math.cos(a) * R * 0.64, py = Math.sin(a) * RY * 0.64;
      g.beginPath(); g.ellipse(px, py, R * 0.15, RY * 0.2, a, 0, TAU);
      g.fillStyle = ['#f6a52f', '#e2536e', '#ffd36e', '#58b7a8'][i % 4]; g.fill();
      circ(g, Math.cos(a + 0.26) * R * 0.64, Math.sin(a + 0.26) * RY * 0.64, R * 0.04, '#fff3df', null, 0);
    }
    circ(g, 0, 0, R * 0.14, '#e2536e', '#f6d489', R * 0.035);
    g.restore();
  }

  function drawRestingDoli(g, x, by, s, T) {
    g.save(); g.translate(x, by); g.scale(s, s);
    const OL = '#0c0816';
    // ground shadow
    g.save(); g.globalAlpha = 0.45; g.fillStyle = '#03030a'; g.beginPath(); g.ellipse(0, 1.4, 35, 4.8, 0, 0, TAU); g.fill(); g.restore();
    // resting blocks under the poles
    [[-18, 2.2], [19, 2.2]].forEach(function (b) {
      rr(g, b[0] - 3.4, b[1] - 6.2, 6.8, 6.2, 1.2); fillStroke(g, vgrad(g, b[1] - 6.2, b[1], [[0, '#4a3a4a'], [1, '#241c30']]), OL, 0.5);
      line(g, b[0] - 3.0, b[1] - 5.8, b[0] + 3.0, b[1] - 5.8, 0.4, 'rgba(255,206,150,.25)');
    });
    g.rotate(-0.03);
    // parallel poles
    rr(g, -32, -10.4, 64, 2.6, 1.3); fillStroke(g, vgrad(g, -10.4, -7.8, [[0, '#b98a52'], [1, '#56361e']]), OL, 0.45);
    rr(g, -33.5, -5.0, 67, 2.9, 1.45); fillStroke(g, vgrad(g, -5.0, -2.1, [[0, '#dbaa68'], [1, '#6a4424']]), OL, 0.45);
    // decorative bands on poles
    [-26, 26].forEach(function (px) { rr(g, px - 1.0, -5.2, 2.0, 3.3, 0.5); fillStroke(g, '#e2536e', OL, 0.25); });
    // doli body
    rr(g, -17.5, -37, 35, 27.5, 3.6);
    fillStroke(g, vgrad(g, -37, -9.5, [[0, '#8a3348'], [0.45, '#b64a66'], [0.8, '#8c304c'], [1, '#5a2038']]), OL, 0.7);
    rr(g, -15.2, -34.8, 30.4, 23, 2.6); g.strokeStyle = 'rgba(246,214,150,.5)'; g.lineWidth = 0.55; g.stroke();
    // window arch with tied curtains (the doli rests, empty, at peace)
    g.beginPath(); g.moveTo(-6.6, -11.5); g.lineTo(-6.6, -24.5); g.quadraticCurveTo(-6.6, -31, 0, -31); g.quadraticCurveTo(6.6, -31, 6.6, -24.5); g.lineTo(6.6, -11.5); g.closePath();
    fillStroke(g, vgrad(g, -31, -11.5, [[0, '#22173a'], [1, '#3a1f3c']]), '#3a1c26', 0.6);
    curve(g, [-7.4, -30, -11, -22, -8.4, -12.4], 1.7, '#e8b45a');
    curve(g, [7.4, -30, 11, -22, 8.4, -12.4], 1.7, '#e8b45a');
    curve(g, [-7.4, -29, -9.6, -22, -7.9, -13.4], 0.4, 'rgba(255,220,170,.45)');
    curve(g, [7.4, -29, 9.6, -22, 7.9, -13.4], 0.4, 'rgba(255,220,170,.45)');
    // garland along the bottom edge of the body
    for (let i = 0; i <= 11; i++) {
      const gx = -15 + i * 30 / 11, gy = -10.2 + Math.sin(i / 11 * Math.PI) * 2.0 + Math.sin(T * 2 + i) * 0.05;
      circ(g, gx, gy, 0.82, i % 2 ? '#f6a52f' : '#ffc53d', '#4a2010', 0.22);
    }
    // dome (chhatri)
    g.beginPath(); g.moveTo(-23, -36.4); g.quadraticCurveTo(-19.5, -45.2, -7.2, -48.8); g.quadraticCurveTo(0, -54, 7.2, -48.8); g.quadraticCurveTo(19.5, -45.2, 23, -36.4); g.closePath();
    fillStroke(g, vgrad(g, -54, -36, [[0, '#e8b863'], [0.35, '#c95b72'], [0.72, '#93304f'], [1, '#5c1c34']]), OL, 0.75);
    // dome ribs + sheen
    curve(g, [-13.5, -37.4, -9, -46.6, 0, -51.4], 0.5, 'rgba(255,228,170,.4)');
    curve(g, [13.5, -37.4, 9, -46.6, 0, -51.4], 0.5, 'rgba(60,18,40,.4)');
    curve(g, [-21.6, -38.2, -14, -41, -6.6, -42.4], 2.2, 'rgba(255,226,170,.32)');
    // eaves scallops + marigold garland
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, ex = -22.4 + t * 44.8, ey = -36.1 + Math.sin(t * Math.PI) * 1.8;
      circ(g, ex, ey, 0.9, i % 2 ? '#f6a52f' : '#ffc53d', '#4a2010', 0.22);
      circ(g, ex - 0.22, ey - 0.22, 0.3, 'rgba(255,246,200,.6)', null, 0);
    }
    // finial
    line(g, 0, -53.2, 0, -58, 0.9, '#e2b96c');
    circ(g, 0, -59.4, 1.7, '#f6dfae', OL, 0.35);
    circ(g, 0, -57.2, 0.95, '#e2b96c', OL, 0.3);
    // tassels at the eaves
    [[-23, 0.7], [23, -0.3]].forEach(function (ts, k) {
      const sw = Math.sin(T * 1.3 + k) * 0.6;
      line(g, ts[0], -36 + ts[1], ts[0] + sw, -30 + ts[1], 0.5, '#e2536e');
      circ(g, ts[0] + sw, -29 + ts[1], 0.9, '#f0c36a', OL, 0.25);
    });
    // hanging lantern from the front pole
    g.save(); g.translate(28.5, -3.6); g.rotate(Math.sin(T * 1.15) * 0.08 + Math.sin(T * 0.48) * 0.045);
    line(g, 0, 0, 0, 5.6, 0.42, '#c9964a');
    glow(g, 0, 12, 14, '#ffb45a', 0.4 + 0.07 * Math.sin(T * 8));
    g.beginPath(); g.moveTo(-2.5, 5.8); g.quadraticCurveTo(-2, 4.2, 0, 4.0); g.quadraticCurveTo(2, 4.2, 2.5, 5.8); g.closePath(); fillStroke(g, '#c9964a', '#2a140c', 0.35);
    rr(g, -2.2, 5.8, 4.4, 6.6, 1.1); fillStroke(g, '#ffd27a', '#2a140c', 0.4);
    ell(g, Math.sin(T * 8) * 0.2, 9.3, 0.85, 1.7, 0, '#fff6d6', null, 0);
    line(g, -1.2, 5.9, -1.2, 12.2, 0.35, '#a8762e'); line(g, 1.2, 5.9, 1.2, 12.2, 0.35, '#a8762e');
    rr(g, -2.6, 12.3, 5.2, 1.1, 0.45); fillStroke(g, '#c9964a', '#2a140c', 0.35);
    line(g, 0, 13.4, 0, 15.2, 0.4, '#c9964a'); circ(g, 0, 15.8, 0.75, '#b32642', null, 0);
    g.restore();
    g.restore();
  }

  function lanternPost(g, x, base, h, T, u) {
    g.save();
    g.save(); g.globalAlpha = 0.35; g.fillStyle = '#03030a'; g.beginPath(); g.ellipse(x, base + u * 0.4, u * 4.6, u * 1.4, 0, 0, TAU); g.fill(); g.restore();
    g.beginPath(); g.moveTo(x - u * 1.15, base); g.lineTo(x - u * 0.7, base - h); g.lineTo(x + u * 0.7, base - h); g.lineTo(x + u * 1.15, base); g.closePath();
    fillStroke(g, vgrad(g, base - h, base, [[0, '#3a334e'], [1, '#1c1830']]), '#0e0a18', 0.5);
    rr(g, x - u * 1.6, base - u * 1.2, u * 3.2, u * 1.5, u * 0.5); fillStroke(g, '#2a2440', '#0e0a18', 0.5);
    curve(g, [x, base - h, x + u * 3, base - h - u * 5, x + u * 8.5, base - h - u * 1.2], u * 0.95, '#0e0a18');
    curve(g, [x, base - h, x + u * 3, base - h - u * 5, x + u * 8.5, base - h - u * 1.2], u * 0.55, '#c9964a');
    g.save(); g.translate(x + u * 8.5, base - h - u * 1.0); g.rotate(Math.sin(T * 1.2) * 0.07 + Math.sin(T * 0.5) * 0.04);
    line(g, 0, 0, 0, u * 3.2, u * 0.45, '#c9964a');
    const fy = u * 10.2;
    glow(g, 0, fy, u * 22, '#ffb45a', 0.55 + 0.06 * Math.sin(T * 7));
    g.beginPath(); g.moveTo(-u * 2.6, u * 3.4); g.quadraticCurveTo(-u * 2.1, u * 1.6, 0, u * 1.3); g.quadraticCurveTo(u * 2.1, u * 1.6, u * 2.6, u * 3.4); g.closePath(); fillStroke(g, '#c9964a', '#2a140c', 0.5);
    rr(g, -u * 2.4, u * 3.4, u * 4.8, u * 6.4, u * 1.2); fillStroke(g, '#ffd27a', '#2a140c', 0.5);
    ell(g, Math.sin(T * 9) * 0.3, fy - 0.4, u * 1.0, u * 1.9, 0, '#fff6d6', null, 0);
    [-1.3, 1.3].forEach(function (k) { line(g, k * u, u * 3.4, k * u, u * 9.8, u * 0.45, '#a8762e'); });
    rr(g, -u * 2.8, u * 9.7, u * 5.6, u * 1.3, u * 0.5); fillStroke(g, '#c9964a', '#2a140c', 0.45);
    line(g, 0, u * 11, 0, u * 12.6, u * 0.45, '#c9964a');
    g.beginPath(); g.moveTo(-u * 0.8, u * 12.4); g.lineTo(u * 0.8, u * 12.4); g.lineTo(u * 0.4, u * 15.2); g.lineTo(-u * 0.4, u * 15.2); g.closePath(); fillStroke(g, '#b32642', '#2a140c', 0.35);
    g.restore();
    g.restore();
  }

  /* ---------------- scene ---------------- */
  let W = 0, H = 0, u = 1, dpr = 1, inView = false, T = 0, last = performance.now(), dirty = true;

  function render() {
    const g = ctx;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const rm = PB.reduced();

    /* sky */
    g.fillStyle = vgrad(g, 0, H * 0.68, [[0, '#040616'], [0.4, '#0b1330'], [0.72, '#1a234c'], [1, '#3a2e55']]);
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const a = (0.32 + 0.5 * Math.abs(Math.sin(T * s.sp * 0.5 + s.ph))) * (1 - s.y * 1.35);
      if (a < 0.03) continue;
      g.globalAlpha = a; circ(g, s.x * W + (rm ? 0 : Math.sin(T * 0.1 + i) * u * 0.25), s.y * H, u * s.s, i % 7 === 0 ? '#ffe7bf' : '#e6edff', null, 0);
    }
    g.globalAlpha = 1;
    drawMoon(g, W * 0.245, H * 0.175, u * 4.3, T);
    // thin clouds
    [[0.3, 0.17, 11, 0.24], [0.52, 0.1, 8, 0.18], [0.22, 0.3, 9, 0.16], [0.72, 0.22, 10, 0.16], [0.88, 0.12, 7, 0.14]].forEach(function (c, i) {
      const cx = (((c[0] * W + T * (1.4 + i * 0.35)) % (W + 320)) + W + 320) % (W + 320) - 160;
      g.save(); g.globalAlpha = c[3]; g.fillStyle = '#8a96d0';
      g.beginPath(); g.ellipse(cx, c[1] * H, u * c[2], u * 0.9, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(cx + u * c[2] * 0.6, c[1] * H + u * 0.5, u * c[2] * 0.55, u * 0.55, 0, 0, TAU); g.fill();
      g.restore();
    });
    drawMountains(g, W, H, u, T);

    /* courtyard ground */
    const hy = H * 0.695, hs = u * 0.92, hx = W * 0.645;
    g.beginPath(); g.moveTo(-10, H * 0.67); g.quadraticCurveTo(W * 0.25, H * 0.635, W * 0.5, H * 0.652); g.quadraticCurveTo(W * 0.78, H * 0.64, W + 10, H * 0.635);
    g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath();
    g.fillStyle = vgrad(g, H * 0.63, H, [[0, '#121a34'], [0.3, '#1f1d38'], [0.62, '#2a2134'], [1, '#100d1b']]); g.fill();
    // back wall (courtyard boundary)
    const wy = H * 0.652;
    g.fillStyle = vgrad(g, wy - u * 7, wy + u * 2, [[0, '#20264a'], [1, '#161a34']]);
    g.beginPath(); g.moveTo(-10, wy + u * 3); g.lineTo(-10, wy - u * 6); g.lineTo(hx - 36 * hs, wy - u * 4.4); g.lineTo(hx - 36 * hs, wy + u * 3); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(160,170,230,.22)'; g.lineWidth = Math.max(1, u * 0.55);
    g.beginPath(); g.moveTo(-10, wy - u * 6); g.lineTo(hx - 36 * hs, wy - u * 4.4); g.stroke();
    // gate pillars
    [[W * 0.025, u * 16], [W * 0.085, u * 14]].forEach(function (gp) {
      g.fillStyle = '#181c38'; g.fillRect(gp[0], wy - u * 2 - gp[1], u * 3.2, gp[1] + u * 5);
      rr(g, gp[0] - u * 0.5, wy - u * 2 - gp[1] - u * 1.1, u * 4.2, u * 1.3, u * 0.5); g.fillStyle = '#282c52'; g.fill();
    });

    /* warm pool of light from the home's doorway */
    const doorX = hx - 6 * hs;
    g.save(); g.globalCompositeOperation = 'lighter';
    const pg = g.createRadialGradient(doorX, hy + u, 0, doorX, hy + u, 38 * u);
    pg.addColorStop(0, 'rgba(255,170,88,.4)'); pg.addColorStop(0.4, 'rgba(255,140,70,.17)'); pg.addColorStop(1, 'rgba(255,140,70,0)');
    g.fillStyle = pg; g.beginPath(); g.ellipse(doorX - 2 * u, hy + 5 * u, 40 * u, 17 * u, 0, 0, TAU); g.fill();
    g.restore();

    /* the home */
    drawHome(g, hx, hy, hs, T);

    /* a path of diyas from the gate to the door */
    const pathPts = [[0.115, 0.792], [0.18, 0.805], [0.46, 0.812], [0.505, 0.79], [0.545, 0.772], [0.585, 0.757]];
    for (let i = 0; i < pathPts.length; i++) {
      const px = pathPts[i][0] * W, py = pathPts[i][1] * H;
      ell(g, px, py + u * 0.6, u * 3.2, u * 1.0, 0, 'rgba(4,4,12,.4)', null, 0);
      flame(g, px, py, u * 0.95, T, i * 1.9, 1);
    }
    // rangoli in front of the door
    drawRangoli(g, doorX + 0.5 * u, hy + 7.6 * u, u * 10.4, u * 3.3, T);
    [[-0.8, 0.35], [0.8, 0.35], [0, -0.92]].forEach(function (d, i) {
      flame(g, doorX + 0.5 * u + d[0] * u * 10.4, hy + 7.6 * u + d[1] * u * 3.3, u * 0.95, T, i * 2.3 + 0.7, 1);
    });

    /* mango tree, right — the doli rests under its shade */
    tree(g, W * 0.945, H * 0.735, u * 66, T, 2.3);
    [[-0.2, -0.56], [0.15, -0.66], [0.3, -0.46]].forEach(function (o, i) {
      const tx = W * 0.945, tb = H * 0.735, th = u * 66;
      const lx = tx + o[0] * th + Math.sin(T * 1.2 + i * 1.7) * u * 0.7, ly = tb + o[1] * th + Math.cos(T * 1.5 + i) * u * 0.5;
      const tw = 0.62 + 0.38 * Math.sin(T * 2.6 + i * 2.1);
      glow(g, lx, ly, u * 7, '#ffb45a', 0.5 * tw + 0.14);
      circ(g, lx, ly, u * 1.0, i % 2 ? '#ffd27a' : '#ff9bb0', '#3a1c12', 0.3);
      line(g, lx, ly - u * 1.2, lx, ly - u * 3.6, u * 0.35, 'rgba(20,12,24,.8)');
    });
    // neem tree far-left behind the wall
    tree(g, W * 0.02, wy + u * 2, u * 44, T, 5.1);

    /* the resting doli, arrived home */
    const ds = u * Math.min(0.86, W / (H * 1.72));
    const dx = Math.max(W * 0.5, W - ds * 41 - u * 1.5);
    // soft patch of lantern light on the ground
    glow(g, dx + ds * 20, H * 0.845, u * 20, '#ffb45a', 0.22);
    lanternPost(g, dx - ds * 34.5, H * 0.846, u * 40, T, u);
    drawRestingDoli(g, dx, H * 0.842, ds, T);

    /* fireflies */
    for (let i = 0; i < FLIES.length; i++) {
      const f = FLIES[i];
      const fx = (f.x + Math.sin(T * f.sp + f.ph) * f.ax) * W, fy = (0.52 + f.y * 0.42 + Math.sin(T * f.sp * 1.3 + f.ph * 2) * f.ay) * H;
      const a = Math.max(0, Math.sin(T * 1.6 * f.sp + f.ph));
      if (a < 0.05) continue;
      g.globalAlpha = a;
      glow(g, fx, fy, u * 3.4, '#ffd97a', 0.8); circ(g, fx, fy, u * 0.36, '#fff6cf', null, 0);
    }
    g.globalAlpha = 1;

    /* foreground foliage silhouettes at the bottom corners */
    const sw = rm ? 0 : Math.sin(T * 1.1) * 0.1;
    for (let i = 0; i < 9; i++) {
      const bx = W * (0.004 + i * 0.019), bh = u * (6 + (i % 4) * 2.4);
      curve(g, [bx, H * 1.01, bx + bh * 0.2 + sw * bh, H * 1.01 - bh * 0.55, bx + sw * 2 * bh + bh * 0.3, H * 1.01 - bh], Math.max(1.6, u * 0.45), i % 2 ? '#070b17' : '#0c1322');
    }
    for (let i = 0; i < 9; i++) {
      const bx = W * (0.996 - i * 0.018), bh = u * (6 + (i % 4) * 2.2);
      curve(g, [bx, H * 1.01, bx - bh * 0.12 + sw * bh, H * 1.01 - bh * 0.55, bx - bh * 0.2 - sw * bh * 1.8, H * 1.01 - bh], Math.max(1.6, u * 0.42), i % 2 ? '#070b17' : '#0c1322');
    }
    // tiny lit marigolds in the corner
    for (let i = 0; i < 5; i++) {
      const fx = W * (0.9 + i * 0.017), fy = H * 0.965 - (i % 3) * u * 1.1;
      circ(g, fx, fy, u * 1.0, i % 2 ? '#c97a2a' : '#b8462a', '#1a0e10', 0.3);
      circ(g, fx - u * 0.25, fy - u * 0.25, u * 0.34, 'rgba(255,214,150,.5)', null, 0);
    }
    // gentle vignette
    const vg = g.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,3,10,.5)');
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }

  function layout() {
    const sz = PB.sizeCanvas(canvas, ctx, 2);
    W = sz.w; H = sz.h; dpr = sz.dpr; u = H / 100;
    dirty = true;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (document.hidden || !inView) return;
    if (W === 0) layout();
    if (PB.reduced()) { if (dirty) { dirty = false; render(); } return; }
    T += dt;
    render();
  }

  layout();
  PB.observe(canvas, function (e) {
    inView = e.isIntersecting;
    if (inView) { layout(); }
  }, { threshold: 0.15 });
  PB.onResize(function () { layout(); });
  PB.onReduceChange(function () { dirty = true; });
  requestAnimationFrame(frame);
})();
