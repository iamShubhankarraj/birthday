/* ============================================================
   hero.js — ASCII fireworks sky + live-typed fireworks.py
   The typing drives the rocket (ascent / fuse) and the burst
   (flash / crown). Tap the sky to launch your own firework.
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, $ = PB.$;
  const wrap = $('skyWrap'), canvas = $('skyCanvas');
  if (!wrap || !canvas) return;
  const ctx = canvas.getContext('2d');
  const editorBody = $('editorBody');
  const QUALITY = PB.quality();
  const MONO = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';

  /* ============================================================
     1. CODE WINDOW
     ============================================================ */
  const CODE_LINES = [
    'def fireworks(t):',
    '    sky = NightSky(t)',
    '    sky.city_lights()',
    '    if t < BREAK:',
    '        path = ascent(CENTER, BREAK)',
    '        heat = flame(t / BREAK)',
    '        sky.fuse(path, t, heat, "|!:.+\'")',
    '    else:',
    '        age = t - BREAK',
    '        sky.flash(CENTER, age)',
    '        spread = age * (1 - .27 * exp(-age))',
    '        sky.crown(CENTER, spread)'
  ];
  const LINE_LENS = CODE_LINES.map(function (l) { return l.length; });
  const CUM = [0];
  CODE_LINES.forEach(function (l, i) { CUM.push(CUM[i] + l.length); });
  const TOTAL_CHARS = CUM[CODE_LINES.length];
  const ASC_START = CUM[4];
  const ASC_CHARS = CUM[7] - CUM[4];          // lines 4,5,6 : rocket ascent + fuse
  const BURST_AT = CUM[9];                    // line 9 begins : flash + crown

  const TOKEN_RE = /("(?:[^"\\]|\\.)*")|(\b(?:def|if|else|return|for|in|and|or|not|True|False|None)\b)|(\b\d*\.?\d+\b)|(\b[A-Z][A-Z0-9_]*\b)|(\b[a-zA-Z_]\w*(?=\())|([=<>+\-*/().,%])/g;
  const CLS = ['tk-str', 'tk-kw', 'tk-num', 'tk-cls', 'tk-fn', 'tk-op'];
  const charClass = CODE_LINES.map(function (line) {
    const arr = new Array(line.length).fill('');
    let m; TOKEN_RE.lastIndex = 0;
    while ((m = TOKEN_RE.exec(line))) {
      let ci = 0;
      for (let k = 1; k <= 6; k++) { if (m[k] != null) { ci = k - 1; break; } }
      for (let j = m.index; j < m.index + m[0].length; j++) arr[j] = CLS[ci];
    }
    return arr;
  });
  function esc(ch) { return ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '&' ? '&amp;' : ch; }
  function lineHTML(li, upto, withCursor) {
    let out = '';
    const cls = charClass[li];
    for (let i = 0; i < upto; i++) {
      const c = cls[i];
      out += c ? '<span class="' + c + '">' + esc(CODE_LINES[li][i]) + '</span>' : esc(CODE_LINES[li][i]);
    }
    if (withCursor) out += '<span class="cur"></span>';
    return out;
  }
  // editor DOM
  const lnEls = [], srcEls = [], htmlCache = new Array(CODE_LINES.length).fill(null);
  CODE_LINES.forEach(function (_, i) {
    const row = document.createElement('div'); row.className = 'cline';
    const ln = document.createElement('span'); ln.className = 'ln'; ln.textContent = String(i + 1);
    const src = document.createElement('span'); src.className = 'src';
    row.appendChild(ln); row.appendChild(src); editorBody.appendChild(row);
    lnEls.push(ln); srcEls.push(src);
  });
  function posFromCount(n) {
    n = Math.max(0, Math.min(TOTAL_CHARS, Math.round(n)));
    for (let li = 0; li < CODE_LINES.length; li++) {
      if (n <= CUM[li + 1]) return { line: li, col: n - CUM[li] };
    }
    return { line: CODE_LINES.length - 1, col: LINE_LENS[LINE_LENS.length - 1] };
  }
  let lastActiveLine = -1;
  function renderTyped(n) {
    const p = posFromCount(n);
    for (let li = 0; li < CODE_LINES.length; li++) {
      let html;
      if (li < p.line) html = lineHTML(li, LINE_LENS[li], false);
      else if (li === p.line) html = lineHTML(li, p.col, true);
      else html = '';
      if (html !== htmlCache[li]) { srcEls[li].innerHTML = html; htmlCache[li] = html; }
    }
    if (p.line !== lastActiveLine) {
      if (lastActiveLine >= 0 && lnEls[lastActiveLine]) lnEls[lastActiveLine].parentNode.classList.remove('active');
      if (lnEls[p.line]) lnEls[p.line].parentNode.classList.add('active');
      lastActiveLine = p.line;
    }
  }
  const probe = document.createElement('canvas').getContext('2d');
  function fitCode() {
    const bodyW = editorBody.clientWidth - 14;
    const bodyH = editorBody.clientHeight - 8;
    if (bodyW <= 0 || bodyH <= 0) return;
    probe.font = '500 100px ' + MONO;
    let maxW = 0;
    for (let i = 0; i < CODE_LINES.length; i++) maxW = Math.max(maxW, probe.measureText(CODE_LINES[i]).width);
    const em = maxW / 100;                       // width of longest line per 1px of font-size
    const gutterEm = 2.3;                        // line number gutter (em)
    const fsW = bodyW / (em + gutterEm + 0.45);
    const fsH = bodyH / (CODE_LINES.length * 1.6);
    const fs = Math.max(7.2, Math.min(15, fsW, fsH));
    editorBody.style.setProperty('--code-fs', fs.toFixed(2) + 'px');
    editorBody.style.setProperty('--code-lh', '1.6');
    editorBody.style.setProperty('--gutter', gutterEm + 'em');
  }

  /* ============================================================
     2. SKY LAYOUT + SPRITES + CITY
     ============================================================ */
  const PALETTES = {
    gold: ['#ffe9b0', '#ffd074', '#f7b955', '#fff6dc', '#e8c477', '#ffc266'],
    rose: ['#ff5f9e', '#ff8fb3', '#ffb3c8', '#e83e78', '#fff0f4', '#ffd36e'],
    teal: ['#6ff2e2', '#63c8ff', '#a7f3d0', '#fff3c4', '#c38bff', '#9ad8ff'],
    violet: ['#c38bff', '#ff7ad9', '#7f9cff', '#ffe29a', '#ff6fae', '#b8a2ff'],
    rainbow: ['#ff5fa2', '#ff4fd8', '#b388ff', '#4fe3d0', '#62a8ff', '#ffd166']
  };
  const OUTER_GOLD = ['#ffe9b0', '#ffd074', '#fff6dc', '#f7b955'];
  const RAINBOW_CLUSTER = ['#ff5fa2', '#ff4fd8', '#b388ff', '#4fe3d0', '#62a8ff', '#ffd166'];
  const CLUSTER_BY_PAL = {
    gold: RAINBOW_CLUSTER, rose: ['#ff4f8b', '#ff7ab0', '#ff5fd0', '#ffa3c4', '#ffd166', '#c86bff'],
    teal: ['#4fe3d0', '#62a8ff', '#7de2c3', '#b388ff', '#ffd166', '#ff7ac8'],
    violet: ['#c38bff', '#ff6ad5', '#7f9cff', '#ffd166', '#ff8fb3', '#9fe0ff'],
    rainbow: RAINBOW_CLUSTER
  };
  const GLYPHS = ['*', 'x', 'o', '+', '.', "'", ':', '*', '+', '.'];
  const STREAK_GLYPHS = ['*', '+', 'x', 'o', "'", '.', '*'];
  const TRAIL_GLYPHS = ['|', '!', ':', '.', '+', "'"];

  const spriteCache = new Map();
  function getSprite(color, glyph, size) {
    size = Math.round(size);
    const key = color + '|' + glyph + '|' + size;
    let s = spriteCache.get(key);
    if (s) return s;
    const cell = Math.ceil(size * 2.5);
    const c = document.createElement('canvas');
    c.width = cell * 2; c.height = cell * 2;
    const g = c.getContext('2d');
    g.scale(2, 2);
    g.font = '700 ' + size + 'px ' + MONO;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = color; g.shadowBlur = size * 0.8;
    g.fillStyle = color;
    g.fillText(glyph, cell / 2, cell / 2 + size * 0.04);
    g.shadowBlur = size * 0.35;
    g.fillText(glyph, cell / 2, cell / 2 + size * 0.04);
    s = { c: c, cell: cell };
    spriteCache.set(key, s);
    return s;
  }
  function drawGlyph(color, glyph, size, x, y, alpha) {
    if (alpha <= 0.015) return;
    const s = getSprite(color, glyph, size);
    ctx.globalAlpha = alpha > 1 ? 1 : alpha;
    ctx.drawImage(s.c, x - s.cell / 2, y - s.cell / 2, s.cell, s.cell);
  }

  let w = 0, h = 0, dpr = 2, horizonY = 0, waterY = 0;
  let mainCenter = { x: 0, y: 0 }, mainRadius = 120, stars = [], cityLayer = null, cityLights = [], beacons = [];
  let titleBottom = 120;

  function buildStars() {
    const rng = PB.mulberry32(20260214);
    stars = [];
    const count = Math.round(Math.min(130, (w * h) / 5200));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: rng() * w, y: rng() * (horizonY * 0.82) + 4,
        glyph: rng() < 0.3 ? '*' : (rng() < 0.55 ? '+' : (rng() < 0.7 ? '.' : "'")),
        size: 7 + rng() * 5, phase: rng() * 6.28, speed: 0.5 + rng() * 1.6,
        alpha: 0.25 + rng() * 0.55, hue: rng() < 0.25 ? '#ffe6b8' : (rng() < 0.3 ? '#bcd2ff' : '#e8ecff')
      });
    }
  }
  function glyphSet(g, n) {
    // draw one horizontal line of glyphs from x1 to x2
    g.font = '700 9px ' + MONO; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let x = x1; x < x2; x += 7) { g.fillStyle = col; g.fillText(glyphs[((x - x1) / 7 | 0) % glyphs.length], x, y); }
  }

  function buildCity() {
    const c = document.createElement('canvas');
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rng = PB.mulberry32(77123);
    cityLights = []; beacons = [];
    const isMob = w < 640;
    const baseY = horizonY + 1;
    const CELL = isMob ? 6 : 7, ROW = isMob ? 8 : 9;

    // ----- buildings (glyph-mosaic silhouette) -----
    const blds = [];
    let x = -4;
    while (x < w + 4) {
      const bw = (isMob ? 15 : 20) + rng() * (isMob ? 24 : 38);
      const d = Math.abs((x + bw / 2) / w - 0.5) * 2;      // 0 center → 1 edge
      let bh;
      if (d < 0.24) bh = h * (0.028 + rng() * 0.04);
      else bh = h * ((0.045 + rng() * 0.075) + Math.max(0, d - 0.2) * (0.085 + rng() * 0.065));
      bh = Math.min(bh, h * 0.24);
      blds.push({ x: x, bw: bw, bh: bh, seed: rng() });
      x += bw + 2 + rng() * (isMob ? 5 : 9);
    }
    blds.forEach(function (b) {
      const top = baseY - b.bh;
      // dark body + gradient
      const grd = g.createLinearGradient(0, top, 0, baseY);
      grd.addColorStop(0, '#0b1433'); grd.addColorStop(1, '#050912');
      g.fillStyle = grd; g.fillRect(b.x, top, b.bw, b.bh + 3);
      // glyph texture
      g.font = '700 ' + (isMob ? 7 : 8) + 'px ' + MONO; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(52,80,150,.5)';
      const tex = ['#', 'M', 'W', 'H', '|', ':', '#'];
      for (let gx = b.x + CELL * 0.5; gx < b.x + b.bw - 1; gx += CELL) {
        for (let gy = top + ROW * 0.6; gy < baseY - 1; gy += ROW) {
          if (rng() < 0.62) g.fillText(tex[(rng() * tex.length) | 0], gx, gy);
        }
      }
      // roof line glyphs
      g.fillStyle = 'rgba(110,140,220,.55)';
      for (let gx = b.x + CELL * 0.5; gx < b.x + b.bw - 1; gx += CELL) g.fillText(rng() < 0.5 ? '-' : '=', gx, top + 1);
      // windows
      const cols = Math.max(1, Math.floor((b.bw - 4) / (CELL * 1.55)));
      const rows = Math.max(1, Math.floor((b.bh - 8) / (ROW * 1.45)));
      const lit = 0.22 + rng() * 0.26;
      for (let cx = 0; cx < cols; cx++) {
        for (let ry = 0; ry < rows; ry++) {
          if (rng() > lit) continue;
          const wx = b.x + 4 + (cx + 0.5) * ((b.bw - 8) / cols);
          const wy = top + 7 + (ry + 0.5) * ((b.bh - 12) / rows);
          const col = rng() < 0.78 ? (rng() < 0.5 ? '#ffd27a' : '#ffb45c') : '#ffe9c2';
          g.save();
          g.font = '700 ' + (isMob ? 8 : 9) + 'px ' + MONO;
          g.shadowColor = col; g.shadowBlur = 5; g.fillStyle = col; g.globalAlpha = 0.65 + rng() * 0.35;
          g.fillText(rng() < 0.6 ? '+' : (rng() < 0.5 ? ':' : '*'), wx, wy);
          g.restore();
          if (cityLights.length < 110 && rng() < 0.34) cityLights.push({ x: wx, color: col, w: 0.5 + rng() * 0.5 });
        }
      }
      // antenna + beacon on taller buildings near edges
      if (b.bh > h * 0.14 && rng() < 0.6) {
        const ax = b.x + b.bw * (0.3 + rng() * 0.4);
        g.strokeStyle = 'rgba(120,150,220,.5)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(ax, top); g.lineTo(ax, top - 9); g.stroke();
        if (rng() < 0.6) beacons.push({ x: ax, y: top - 10, phase: rng() * 6.28, color: '#ff8a6a' });
      }
    });

    // ----- two cable-stayed bridges -----
    function drawBridge(cx, span, pylonH, cables) {
      const deckY = horizonY + 2.5;
      const topY = deckY - pylonH;
      // cables first (behind deck)
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 1; i <= cables; i++) {
          const f = i / cables;
          const dx = cx + side * (span * 0.5) * f;
          const dy = deckY - 2;
          const sx = cx, sy = topY + 5;
          const len = Math.hypot(dx - sx, dy - sy);
          const steps = Math.max(3, Math.round(len / 6.2));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = sx + (dx - sx) * t;
            const py = sy + (dy - sy) * t;
            g.font = '700 ' + (isMob ? 8 : 9) + 'px ' + MONO; g.textAlign = 'center'; g.textBaseline = 'middle';
            const ch = side < 0 ? (t < 0.5 ? '/' : '\\') : (t < 0.5 ? '\\' : '/');
            g.fillStyle = 'rgba(140,170,235,.42)';
            g.fillText(ch === '/' ? "'" : (s % 2 ? '.' : ','), px, py);
            if (s % Math.max(2, Math.round(steps / 4)) === 0 && s > 0) {
              g.save(); g.shadowColor = '#ffd58a'; g.shadowBlur = 5; g.fillStyle = '#ffe2a6';
              g.fillText('.', px, py); g.restore();
            }
          }
        }
      }
      // pylon
      g.font = '700 ' + (isMob ? 10 : 12) + 'px ' + MONO; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let py = deckY - 4; py > topY; py -= 8) {
        g.fillStyle = 'rgba(150,180,240,.7)';
        g.fillText('H', cx - 3, py); g.fillText('H', cx + 3, py);
      }
      // deck
      g.font = '700 ' + (isMob ? 9 : 11) + 'px ' + MONO;
      for (let dx = cx - span * 0.5; dx <= cx + span * 0.5; dx += 7) {
        g.fillStyle = 'rgba(120,150,215,.72)';
        g.fillText('=', dx, deckY);
      }
      // deck lights
      for (let lx = cx - span * 0.5 + 6; lx <= cx + span * 0.5 - 4; lx += isMob ? 22 : 26) {
        g.save(); g.shadowColor = '#ffcf7a'; g.shadowBlur = 6; g.fillStyle = '#ffe2a6';
        g.fillText(rng() < 0.5 ? '*' : '+', lx, deckY - 3); g.restore();
        cityLights.push({ x: lx, color: '#ffd27a', w: 0.7 + rng() * 0.3 });
      }
      // pylon top beacon
      beacons.push({ x: cx, y: topY - 2, phase: rng() * 6.28, color: '#ffb066' });
      g.save(); g.shadowColor = '#ffb066'; g.shadowBlur = 7; g.fillStyle = '#ffd9a0';
      g.fillText('*', cx, topY - 1); g.restore();
    }
    const span = Math.min(w * 0.36, isMob ? 150 : 460);
    drawBridge(w * 0.235, span, h * (isMob ? 0.17 : 0.21), isMob ? 10 : 14);
    drawBridge(w * 0.765, span * 0.94, h * (isMob ? 0.155 : 0.19), isMob ? 10 : 14);

    // ----- shoreline strip & tiny boats -----
    g.fillStyle = 'rgba(4,7,16,.9)'; g.fillRect(0, horizonY + 4, w, waterY - horizonY - 2);
    g.font = '700 ' + (isMob ? 7 : 8) + 'px ' + MONO; g.textBaseline = 'middle'; g.textAlign = 'center';
    const wave = ['~', '-', '~', '_', '~'];
    for (let sx = 3; sx < w; sx += 8) {
      g.fillStyle = 'rgba(86,116,190,' + (0.25 + rng() * 0.3).toFixed(2) + ')';
      g.fillText(wave[(rng() * wave.length) | 0], sx, horizonY + 8 + rng() * (waterY - horizonY - 8));
    }
    // little lantern boats
    beacons.push({ x: w * 0.4, y: waterY + (h - waterY) * 0.34, phase: 1, color: '#ffb066', boat: true });
    beacons.push({ x: w * 0.62, y: waterY + (h - waterY) * 0.52, phase: 3, color: '#ff9d7a', boat: true });
    cityLayer = c;
  }

  function layout() {
    const sz = PB.sizeCanvas(canvas, ctx, PB.isCoarse() ? 2 : 2);
    w = sz.w; h = sz.h; dpr = sz.dpr;
    horizonY = Math.round(h * 0.82);
    waterY = Math.round(h * 0.875);
    const copy = wrap.querySelector('.hero-copy');
    const wrapRect = wrap.getBoundingClientRect();
    if (copy) {
      const r = copy.getBoundingClientRect();
      titleBottom = Math.max(48, r.bottom - wrapRect.top);
    }
    mainRadius = Math.max(54, Math.min(w * 0.27, h * 0.34));
    const cy = Math.min(horizonY - mainRadius * 0.55, Math.max(horizonY - mainRadius * 0.72, titleBottom + mainRadius * 0.22));
    mainCenter = { x: w * 0.5, y: Math.max(h * 0.36, cy) };
    buildStars();
    buildCity();
  }

  /* ============================================================
     3. FIREWORK ENGINE
     ============================================================ */
  const rockets = [], bursts = [];
  let starTime = 0;
  let frameNo = 0;

  function createBurst(bx, by, opts) {
    opts = opts || {};
    const R = (opts.radius || mainRadius) * (opts.scale || 1);
    const q = (opts.q || 1) * QUALITY;
    const shape = opts.shape || 'crown';
    const palName = opts.palette || 'gold';
    const rng = Math.random;
    const b = {
      x: bx, y: by, age: 0, shape: shape, R: R, scale: (opts.scale || 1),
      particles: [], maxAge: 2.5,
      mainColor: (palName === 'gold' ? '#ffd27a' : (PALETTES[palName] || PALETTES.gold)[0]),
      strength: opts.strength || 1
    };
    const P = b.particles;
    const clusterCols = CLUSTER_BY_PAL[palName] || RAINBOW_CLUSTER;

    function addParticle(fx, fy, o) {
      P.push({
        fx: fx, fy: fy, k: o.k || 2.5, g: o.g != null ? o.g : 42,
        life: o.life || 2.1, t0: o.t0 || 0, size: o.size || 11,
        color: o.color, glyph: o.glyph, trail: o.trail || 0, trailGap: o.trailGap || 0.03,
        tw: rng() * 6.28, tws: 7 + rng() * 9, twMin: o.twMin != null ? o.twMin : 0.72,
        fadePow: o.fadePow || 0.8, layer: o.layer || 0
      });
    }

    if (shape === 'heart') {
      const s = R / 16.5;
      const nOut = Math.round(118 * q) + 18;
      for (let i = 0; i < nOut; i++) {
        const th = (i / nOut) * Math.PI * 2 + (rng() - 0.5) * 0.05;
        const hx = 16 * Math.pow(Math.sin(th), 3);
        const hy = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th));
        const jit = 0.93 + rng() * 0.12;
        addParticle(hx * s * jit, hy * s * jit, {
          k: 2.1 + rng() * 0.5, g: 26, life: 1.9 + rng() * 0.7,
          size: 11 + rng() * 5, color: i % 4 === 0 ? '#ffd98a' : PALETTES.rose[(rng() * 4) | 0] + '', glyph: STREAK_GLYPHS[(rng() * STREAK_GLYPHS.length) | 0],
          trail: rng() < 0.45 ? 3 : 0, trailGap: 0.03, layer: 2
        });
      }
      const nIn = Math.round(110 * q);
      for (let i = 0; i < nIn; i++) {
        const th = rng() * Math.PI * 2;
        const rr = Math.sqrt(rng()) * 0.8;
        const hx = 16 * Math.pow(Math.sin(th), 3) * rr;
        const hy = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) * rr;
        addParticle(hx * s, hy * s, {
          k: 2.5 + rng() * 0.6, g: 38, life: 1.6 + rng() * 0.6,
          size: 9 + rng() * 5, color: ['#ff8fb3', '#ffb3c8', '#ffe6ee', '#ffd166', '#ff6aa5', '#ff4fd8'][(rng() * 6) | 0],
          glyph: GLYPHS[(rng() * GLYPHS.length) | 0], trail: 0, layer: 1
        });
      }
      const nSp = Math.round(34 * q);
      for (let i = 0; i < nSp; i++) {
        const a = rng() * 6.28, rr = R * (0.25 + rng() * 0.85);
        addParticle(Math.cos(a) * rr, Math.sin(a) * rr * 0.9, {
          k: 1.3 + rng(), g: 20, life: 1.4 + rng(), size: 8 + rng() * 4,
          color: '#fff3d0', glyph: rng() < 0.5 ? '+' : '*', twMin: 0.15, layer: 3
        });
      }
      b.maxAge = 2.75;
      return b;
    }

    // ----- crown / peony / ring -----
    const isPeony = shape === 'peony';
    const isRing = shape === 'ring';
    const streakN = isPeony ? 0 : Math.round((shape === 'crown' ? 78 : 56) * q) + 14;
    // outer radial gold streaks
    for (let i = 0; i < streakN; i++) {
      const a = (i / streakN) * Math.PI * 2 + (rng() - 0.5) * 0.08;
      const rr = R * (0.93 + rng() * 0.12);
      const col = isRing ? (palName === 'rose' ? '#ffc4d6' : (PALETTES[palName] || OUTER_GOLD)[i % 4]) : OUTER_GOLD[(rng() * OUTER_GOLD.length) | 0];
      addParticle(Math.cos(a) * rr, Math.sin(a) * rr, {
        k: 1.55 + rng() * 0.35, g: 34, life: 1.7 + rng() * 0.65,
        size: 12 + rng() * 6, color: col,
        glyph: i % 5 === 0 ? '*' : STREAK_GLYPHS[(rng() * STREAK_GLYPHS.length) | 0],
        trail: 5, trailGap: 0.036, twMin: 0.62, layer: 2
      });
    }
    // inner dense colourful clusters
    const clusters = isRing ? 0 : (isPeony ? 5 : 6);
    const perCluster = Math.round((isPeony ? 38 : 33) * q) + 6;
    for (let c = 0; c < clusters; c++) {
      const baseA = (c / clusters) * Math.PI * 2 + (rng() - 0.5) * 0.35 + 0.2;
      const rf = (isPeony ? 0.3 + (c % 3) * 0.2 : 0.26 + (c % 3) * 0.21 + rng() * 0.05);
      const cd = R * rf;
      const cc = clusterCols[c % clusterCols.length];
      const cc2 = clusterCols[(c + 2) % clusterCols.length];
      for (let i = 0; i < perCluster; i++) {
        const a = baseA + (rng() + rng() - 1) * 0.2;
        const rr = cd * (0.78 + rng() * 0.42);
        const col = rng() < 0.72 ? cc : (rng() < 0.6 ? cc2 : '#fff1d6');
        addParticle(Math.cos(a) * rr, Math.sin(a) * rr, {
          k: 2.4 + rng() * 0.8, g: 52, life: 1.45 + rng() * 0.7,
          size: 9 + rng() * 5.5, color: col, glyph: GLYPHS[(rng() * GLYPHS.length) | 0],
          trail: rng() < 0.35 ? 2 : 0, trailGap: 0.028, twMin: 0.7, layer: 1
        });
      }
    }
    // ring support
    if (isRing) {
      const nR = Math.round(46 * q);
      const cols = PALETTES[palName] || PALETTES.gold;
      for (let i = 0; i < nR; i++) {
        const a = (i / nR) * Math.PI * 2, rr = R * 0.58;
        addParticle(Math.cos(a) * rr, Math.sin(a) * rr, {
          k: 2.2, g: 36, life: 1.5 + rng() * 0.4, size: 10 + rng() * 4,
          color: cols[i % cols.length], glyph: GLYPHS[(rng() * GLYPHS.length) | 0], layer: 1
        });
      }
    }
    // scattered twinkling sparkles
    const nSp = Math.round(46 * q) + 8;
    for (let i = 0; i < nSp; i++) {
      const a = rng() * 6.28;
      const rr = R * (0.12 + Math.pow(rng(), 0.7) * 0.8);
      addParticle(Math.cos(a) * rr, Math.sin(a) * rr, {
        k: 1.4 + rng() * 0.9, g: 24, life: 1.5 + rng() * 1.0,
        size: 7.5 + rng() * 4.5, color: rng() < 0.6 ? '#fff2cf' : (PALETTES[palName] || PALETTES.gold)[(rng() * 4) | 0],
        glyph: rng() < 0.5 ? '+' : (rng() < 0.5 ? '*' : "'"), twMin: 0.12, layer: 3
      });
    }
    b.maxAge = isPeony ? 2.35 : 2.65;
    return b;
  }

  function spawnRocket(o) {
    rockets.push({
      x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1, age: 0, dur: o.dur || 0.8,
      scale: o.scale || 0.6, power: o.power || 1, onBurst: o.onBurst || null,
      curve: (Math.random() - 0.5) * (o.curve != null ? o.curve : 16), delay: o.delay || 0,
      color: o.color || '#ffe9b8'
    });
  }

  function launchBurstRocket(x, y, opts) {
    // x, y = burst target; rocket rises from the skyline
    const baseX = PB.clamp(x + (Math.random() - 0.5) * 24, w * 0.05, w * 0.95);
    spawnRocket({
      x0: baseX, y0: horizonY + 6, x1: x, y1: y,
      dur: opts.dur || PB.rand(0.62, 0.92), scale: opts.scale || 0.62, power: opts.power || 0.8,
      onBurst: function () {
        bursts.push(createBurst(x, y, opts));
      }
    });
  }

  // main take rocket is driven by typing progress
  const mainRocket = { active: false, progress: 0, fade: 0 };

  function fireMainBurst() {
    if (take.burstFired) return;
    take.burstFired = true;
    bursts.push(createBurst(mainCenter.x, mainCenter.y, {
      shape: take.shape, palette: take.palette, scale: 1, radius: mainRadius, strength: 1.35
    }));
  }

  /* ---------------- update & draw ---------------- */
  function update(dt) {
    frameNo++;
    // rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      if (r.delay > 0) { r.delay -= dt; continue; }
      r.age += dt;
      if (r.age >= r.dur) {
        rockets.splice(i, 1);
        if (r.onBurst) r.onBurst();
      }
    }
    // bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.age += dt;
      if (b.age > b.maxAge) bursts.splice(i, 1);
    }
    // ambient fireworks
    if (ambientNext <= 0) { launchAmbient(); ambientNext = PB.rand(1.0, 2.1) / (QUALITY < 0.8 ? 1.25 : 1); }
  }

  function launchAmbient() {
    if (bursts.length + rockets.length > 4) return;
    const side = Math.random() < 0.5 ? -1 : 1;
    const bx = w * (0.5 + side * PB.rand(0.2, 0.38));
    const by = PB.lerp(titleBottom + 10, mainCenter.y + mainRadius * 0.15, Math.random());
    const y = PB.clamp(by, h * 0.2, horizonY - h * 0.14);
    const pals = ['rose', 'teal', 'violet', 'gold', 'rainbow'];
    const r = Math.random();
    const shape = r < 0.14 ? 'heart' : (r < 0.38 ? 'peony' : (r < 0.52 ? 'ring' : 'crown'));
    launchBurstRocket(bx, y, {
      shape: shape, palette: pals[(Math.random() * pals.length) | 0],
      scale: PB.rand(0.46, 0.68) * (shape === 'heart' ? 0.9 : 1), dur: PB.rand(0.7, 1.05), power: 0.72
    });
  }

  function rocketPos(r, p) {
    // ease-out rise with a gentle arc
    const ep = 1 - Math.pow(1 - p, 2.1);
    return {
      x: r.x0 + (r.x1 - r.x0) * ep + Math.sin(ep * Math.PI) * r.curve,
      y: r.y0 + (r.y1 - r.y0) * ep
    };
  }

  function drawRocket(r) {
    if (r.delay > 0) return;
    const p = PB.clamp(r.age / r.dur, 0, 1);
    const pos = rocketPos(r, p);
    const sc = r.scale;
    // sparkling fuse trail
    for (let j = 1; j <= 9; j++) {
      const pj = p - j * 0.028;
      if (pj <= 0) break;
      const tp = rocketPos(r, pj);
      const jx = (j % 2 ? 1 : -1) * Math.sin(j * 1.7 + frameNo * 0.35) * (1.2 + j * 0.4);
      const ch = TRAIL_GLYPHS[(j + (frameNo >> 2)) % TRAIL_GLYPHS.length];
      drawGlyph(j < 3 ? '#fff3d2' : (j < 6 ? '#ffd074' : '#ffae52'), ch, (11 - j * 0.55) * (0.85 + sc * 0.25), tp.x + jx, tp.y + j * 0.9, (1 - j / 10) * 0.85);
    }
    // head
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 18 * (0.6 + sc));
    g.addColorStop(0, 'rgba(255,246,220,.9)'); g.addColorStop(0.35, 'rgba(255,205,120,.45)'); g.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(pos.x, pos.y, 18 * (0.6 + sc), 0, 6.283); ctx.fill();
    drawGlyph('#fff6e0', '*', 14 * (0.7 + sc * 0.4), pos.x, pos.y, 0.95);
  }

  function drawMainRocketHint() {
    if (!mainRocket.active) return;
    const p = mainRocket.progress;
    if (p <= 0) return;
    const r = { x0: mainCenter.x, y0: horizonY + 6, x1: mainCenter.x, y1: mainCenter.y, curve: 0 };
    const pos = rocketPos(r, p);
    for (let j = 1; j <= 9; j++) {
      const pj = p - j * 0.026;
      if (pj <= 0) break;
      const tp = rocketPos(r, pj);
      const jx = (j % 2 ? 1 : -1) * Math.sin(j * 1.6 + frameNo * 0.4) * (1.2 + j * 0.5);
      const ch = TRAIL_GLYPHS[(j + (frameNo >> 2)) % TRAIL_GLYPHS.length];
      drawGlyph(j < 3 ? '#fff6de' : (j < 6 ? '#ffd47e' : '#ffab4e'), ch, 12.5 - j * 0.6, tp.x + jx, tp.y + j * 1.0, (1 - j / 10) * 0.9);
    }
    const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 22);
    g.addColorStop(0, 'rgba(255,248,226,.95)'); g.addColorStop(0.4, 'rgba(255,208,120,.5)'); g.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = g; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(pos.x, pos.y, 22, 0, 6.283); ctx.fill();
    drawGlyph('#fff8e6', '*', 16, pos.x, pos.y, 1);
  }

  function drawBackground() {
    // deep night gradient
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#02040c'); g.addColorStop(0.38, '#060c22'); g.addColorStop(0.7, '#0d1636'); g.addColorStop(0.83, '#1a2247'); g.addColorStop(1, '#070c1c');
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // horizon glow
    const hg = ctx.createRadialGradient(w * 0.5, horizonY, 0, w * 0.5, horizonY, w * 0.75);
    hg.addColorStop(0, 'rgba(62,86,168,.34)'); hg.addColorStop(0.55, 'rgba(36,52,120,.16)'); hg.addColorStop(1, 'rgba(10,16,44,0)');
    ctx.fillStyle = hg; ctx.fillRect(0, horizonY - h * 0.42, w, h * 0.42 + 4);
    // stars (tiny characters)
    ctx.font = '700 10px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      ctx.globalAlpha = s.alpha * (0.58 + 0.42 * Math.sin(starTime * s.speed + s.phase));
      ctx.fillStyle = s.hue;
      ctx.font = '700 ' + s.size.toFixed(1) + 'px ' + MONO;
      ctx.fillText(s.glyph, s.x, s.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawBursts() {
    ctx.globalCompositeOperation = 'lighter';
    for (let bi = 0; bi < bursts.length; bi++) {
      const b = bursts[bi];
      const age = b.age;
      if (age < 0) continue;
      // initial flash
      if (age < 0.42) {
        const k = 1 - age / 0.42;
        const fr = b.R * (0.35 + age * 2.4);
        const fg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, fr);
        fg.addColorStop(0, PB.rgba('#fff6e2', 0.72 * k * k));
        fg.addColorStop(0.35, PB.rgba(b.mainColor, 0.36 * k * k));
        fg.addColorStop(1, PB.rgba(b.mainColor, 0));
        ctx.globalAlpha = 1; ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(b.x, b.y, fr, 0, 6.283); ctx.fill();
      }
      // core afterglow
      if (age < 1.0) {
        const k = 1 - age;
        const cr = b.R * 0.22 * (0.6 + k);
        const cg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, cr);
        cg.addColorStop(0, PB.rgba('#fff2d4', 0.55 * k)); cg.addColorStop(1, PB.rgba(b.mainColor, 0));
        ctx.globalAlpha = 1; ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(b.x, b.y, cr, 0, 6.283); ctx.fill();
      }
      const P = b.particles;
      // draw layer 1 (clusters), then 2 (streaks), then 3 (sparkles) for nicer glow
      for (let layer = 1; layer <= 3; layer++) {
        for (let i = 0; i < P.length; i++) {
          const p = P[i];
          if (p.layer !== layer) continue;
          let remainingLife = p.life - age;
          if (remainingLife <= 0) continue;
          const f = age / p.life;
          let baseA = 1 - PB.smooth((f - 0.5) / 0.5);
          baseA *= Math.min(1, age / 0.05);
          const tw = p.twMin + (1 - p.twMin) * (0.5 + 0.5 * Math.sin(age * p.tws + p.tw));
          // main glyph + trails
          const steps = p.trail;
          for (let s = 0; s <= steps; s++) {
            const a2 = age - s * p.trailGap;
            if (a2 <= 0) break;
            const e = 1 - Math.exp(-p.k * a2);
            const px = b.x + p.fx * e;
            const py = b.y + p.fy * e + 0.5 * p.g * a2 * a2 * 0.55;
            let alpha = baseA * tw * (s === 0 ? 1 : Math.pow(0.62, s));
            if (s === 0) alpha *= (0.82 + 0.18 * tw);
            drawGlyph(s === 0 ? p.color : '#ffdf9e', s === 0 ? p.glyph : (s === 1 ? '.' : (s === 2 ? ':' : "'")), s === 0 ? p.size : p.size * (1 - s * 0.1), px, py, alpha);
          }
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  function drawCityAndWater() {
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (cityLayer) ctx.drawImage(cityLayer, 0, 0, w, h);
    // beacons + boats
    for (let i = 0; i < beacons.length; i++) {
      const b = beacons[i];
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(starTime * 1.4 + b.phase));
      ctx.save();
      ctx.shadowColor = b.color; ctx.shadowBlur = 9;
      ctx.fillStyle = b.color; ctx.globalAlpha = b.boat ? 0.85 : pulse;
      ctx.font = '700 ' + (b.boat ? 10 : 9) + 'px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (b.boat) {
        ctx.fillText('*', b.x, b.y);
        ctx.globalAlpha = 0.6; ctx.fillStyle = '#3f5a96';
        ctx.shadowBlur = 0; ctx.fillText('\\___/', b.x, b.y + 8);
      } else {
        ctx.fillText('*', b.x, b.y);
      }
      ctx.restore();
    }
    // ---- water: reflection of lights & fireworks as shimmering glyphs ----
    ctx.save();
    ctx.beginPath(); ctx.rect(0, waterY, w, h - waterY); ctx.clip();
    const wg = ctx.createLinearGradient(0, waterY, 0, h);
    wg.addColorStop(0, 'rgba(8,13,34,.72)'); wg.addColorStop(0.5, 'rgba(5,9,24,.82)'); wg.addColorStop(1, 'rgba(3,6,16,.94)');
    ctx.fillStyle = wg; ctx.fillRect(0, waterY, w, h - waterY);
    ctx.globalCompositeOperation = 'lighter';
    // soft colour pools from active bursts
    for (let i = 0; i < bursts.length; i++) {
      const b = bursts[i];
      const k = PB.clamp(1 - b.age / b.maxAge, 0, 1) * b.strength;
      if (k <= 0.03) continue;
      const rx = b.R * 0.95, ry = Math.max(14, (h - waterY) * 0.62);
      const rg = ctx.createRadialGradient(b.x, waterY + ry * 0.35, 0, b.x, waterY + ry * 0.35, rx);
      rg.addColorStop(0, PB.rgba(b.mainColor, 0.26 * k)); rg.addColorStop(1, PB.rgba(b.mainColor, 0));
      ctx.save(); ctx.translate(b.x, waterY + ry * 0.35); ctx.scale(1, ry / rx); ctx.translate(-b.x, -(waterY + ry * 0.35));
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(b.x, waterY + ry * 0.35, rx, 0, 6.283); ctx.fill();
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
    // glyph columns
    const cols = Math.max(24, Math.floor(w / (w < 640 ? 9 : 11)));
    const dx = w / cols;
    const rows = Math.max(3, Math.floor((h - waterY) / (w < 640 ? 8 : 9)));
    const rowH = (h - waterY) / rows;
    const waveGlyphs = ['~', '-', '~', ':', '=', '.', '~', "'"];
    const t = starTime;
    // city light columns
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const baseFont = Math.round(w < 640 ? 9 : 11);
    ctx.font = '700 ' + baseFont + 'px ' + MONO;
    let lastColor = '';
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * dx;
      // light sources influencing this column
      let warm = 0, bestCol = null, bestW = 0;
      for (let i = 0; i < cityLights.length; i++) {
        const L = cityLights[i];
        if (Math.abs(L.x - x) < dx * 1.6) { warm += L.w; if (L.w > bestW) { bestW = L.w; bestCol = L.color; } }
      }
      let fw = 0, fcol = null, fwBest = 0;
      for (let i = 0; i < bursts.length; i++) {
        const b = bursts[i];
        const g = Math.exp(-Math.pow((x - b.x) / (b.R * 0.85), 2)) * PB.clamp(1 - b.age / b.maxAge, 0, 1) * b.strength;
        if (g > 0.08) { fw += g; if (g > fwBest) { fwBest = g; fcol = b.mainColor; } }
      }
      for (let r2 = 0; r2 < rows; r2++) {
        const depth = r2 / Math.max(1, rows - 1);
        const phase = t * 2.3 + c * 0.72 + r2 * 1.55;
        const shim = 0.5 + 0.5 * Math.sin(phase);
        const rowFade = Math.pow(1 - depth, 1.25);
        let a = warm * 0.3 * rowFade * (0.45 + 0.55 * shim) + fw * 0.62 * rowFade * (0.5 + 0.5 * shim);
        // shoreline base shimmer
        a += (1 - depth) * 0.12 * (0.4 + 0.6 * shim);
        if (a < 0.045) continue;
        if (Math.random() < 0.04) continue;           // occasional gaps make it feel liquid
        const glyphIdx = ((c * 3 + r2 * 5 + ((t * 2 + c * 0.3 + r2) | 0)) % waveGlyphs.length + waveGlyphs.length) % waveGlyphs.length;
        const col = fw > 0.22 && fcol ? fcol : (bestCol || '#ffd27a');
        if (col !== lastColor) { ctx.fillStyle = col; lastColor = col; }
        ctx.globalAlpha = Math.min(0.92, a);
        const jitterX = Math.sin(phase * 0.9) * dx * 0.18;
        ctx.fillText(waveGlyphs[glyphIdx], x + jitterX, waterY + (r2 + 0.5) * rowH + Math.sin(phase) * 1.2);
      }
    }
    ctx.globalAlpha = 1;
    // moon-ish glint on water
    ctx.restore();
  }

  /* ============================================================
     4. TYPING STATE MACHINE (drives main firework)
     ============================================================ */
  const TAKES = [
    { shape: 'crown', palette: 'gold', hold: 2500 },
    { shape: 'crown', palette: 'rose', hold: 2300 },
    { shape: 'heart', palette: 'rose', hold: 2600 },
    { shape: 'crown', palette: 'teal', hold: 2300 },
    { shape: 'heart', palette: 'gold', hold: 2600 },
    { shape: 'crown', palette: 'violet', hold: 2400 }
  ];
  const state = { phase: 'typing', typed: 0, wait: 420, holdT: 0, eraseDur: 0.34, eraseT: 0 };
  let takeIdx = -1, take = { shape: 'crown', palette: 'gold', hold: 2400, burstFired: true };
  let ambientNext = 1.6;
  let active = true, visible = true, reduced = PB.reduced(), tapAnimating = 0;

  function startTake(idx) {
    takeIdx = (idx + TAKES.length) % TAKES.length;
    take = Object.assign({}, TAKES[takeIdx], { burstFired: false });
    state.phase = 'typing'; state.typed = 0; state.wait = 520;
    mainRocket.active = true; mainRocket.progress = 0;
  }
  function startStatic() {
    mainRocket.active = false;
    state.phase = 'static'; state.typed = TOTAL_CHARS;
    renderTyped(TOTAL_CHARS);
    // place a few frozen bloomed bursts so the sky still feels celebratory
    bursts.length = 0; rockets.length = 0;
    const b1 = createBurst(mainCenter.x, mainCenter.y, { shape: 'crown', palette: 'gold', scale: 1, radius: mainRadius, strength: 1.2 });
    b1.age = 1.02;
    const b2 = createBurst(w * 0.2, mainCenter.y - mainRadius * 0.1, { shape: 'peony', palette: 'rose', scale: 0.52, radius: mainRadius, strength: 0.8 });
    b2.age = 1.25;
    const b3 = createBurst(w * 0.8, mainCenter.y + mainRadius * 0.05, { shape: 'ring', palette: 'teal', scale: 0.5, radius: mainRadius, strength: 0.8 });
    b3.age = 1.1;
  }

  function advanceTyping(dt) {
    if (reduced) return;
    if (state.phase === 'typing') {
      state.wait -= dt * 1000;
      let guard = 0;
      while (state.wait <= 0 && state.typed < TOTAL_CHARS && guard++ < 6) {
        const before = state.typed;
        state.typed++;
        const pos = posFromCount(state.typed);
        const nextPos = posFromCount(state.typed + 1);
        let delay = 14 + Math.random() * 24;
        if (state.typed <= 4) delay = 70;                               // "def " typed deliberately
        if (state.typed === before + 1 && CODE_LINES[pos.line][pos.col - 1] === ':') delay = 130;
        if (state.typed === CUM[pos.line]) delay = 150;                // end of line pause
        else if (nextPos.line === pos.line && /^ {4}\S/.test(CODE_LINES[nextPos.line].slice(nextPos.col))) delay += 70; // after indent
        state.wait += delay;
        // trigger burst exactly when the flash/crown lines begin
        if (state.typed === BURST_AT) {
          mainRocket.active = false;
          fireMainBurst();
        }
      }
      if (state.typed >= TOTAL_CHARS) {
        state.phase = 'hold'; state.holdT = take.hold / 1000; state.wait = 0;
        if (!take.burstFired) { mainRocket.active = false; fireMainBurst(); }
      }
      // rocket ascent is driven by the ascent/fuse lines being typed
      if (mainRocket.active) {
        mainRocket.progress = PB.clamp((state.typed - ASC_START) / ASC_CHARS, 0, 1);
      }
    } else if (state.phase === 'hold') {
      state.holdT -= dt;
      if (state.holdT <= 0) { state.phase = 'erase'; state.eraseT = 0; }
    } else if (state.phase === 'erase') {
      state.eraseT += dt;
      const k = PB.clamp(state.eraseT / state.eraseDur, 0, 1);
      state.typed = Math.round(TOTAL_CHARS * (1 - k));
      if (k >= 1) startTake(takeIdx + 1);
    }
  }

  function draw(animateDt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    drawBackground();
    // rockets + main typing rocket (behind skyline)
    if (!reduced || tapAnimating > 0) {
      for (let i = 0; i < rockets.length; i++) drawRocket(rockets[i]);
      if (mainRocket.active && !reduced) drawMainRocketHint();
    }
    drawBursts();
    drawCityAndWater();
    // subtle vignette at top/bottom of sky
    const vg = ctx.createLinearGradient(0, 0, 0, h);
    vg.addColorStop(0, 'rgba(3,5,14,.34)'); vg.addColorStop(0.16, 'rgba(3,5,14,0)'); vg.addColorStop(0.9, 'rgba(3,5,14,0)'); vg.addColorStop(1, 'rgba(3,5,14,.5)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.06) dt = 0.06;
    if (!visible || document.hidden) return;
    if (reduced) {
      if (tapAnimating > 0) {
        tapAnimating -= dt;
        ambientNext = 1.2;
        update(dt);
        starTime += dt * 0.3;
        draw(dt);
      }
      return;
    }
    starTime += dt;
    if (state.phase === 'typing' || state.phase === 'hold' || state.phase === 'erase') {
      if (state.phase !== 'erase') ambientNext -= dt;
      advanceTyping(dt);
      renderTyped(state.typed);
    }
    update(dt);
    draw(dt);
  }

  /* ---------------- interactions ---------------- */
  function tapSky(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left, y = clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    const tx = PB.clamp(x, w * 0.08, w * 0.92);
    const ty = PB.clamp(y, h * 0.16, horizonY - h * 0.13);
    const r = Math.random();
    const shape = r < 0.28 ? 'heart' : (r < 0.5 ? 'ring' : 'crown');
    const pals = ['rose', 'teal', 'violet', 'rainbow', 'gold'];
    launchBurstRocket(tx, ty, {
      shape: shape, palette: shape === 'heart' ? (Math.random() < 0.55 ? 'rose' : 'gold') : pals[(Math.random() * pals.length) | 0],
      scale: PB.rand(0.72, 0.9), dur: 0.62, power: 0.9
    });
    if (reduced) { tapAnimating = 3.2; }
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    tapSky(e.clientX, e.clientY);
  });

  /* ---------------- boot ---------------- */
  function rebuild() {
    layout();
    fitCode();
    if (reduced) startStatic();
    renderTyped(state.typed);
    draw(0);
  }

  const io = PB.observe(wrap, function (entry) { visible = entry.isIntersecting; if (visible) last = performance.now(); }, { threshold: 0.02 });
  PB.onReduceChange(function () {
    reduced = PB.reduced();
    if (reduced) startStatic();
    else { startTake(takeIdx + 1); ambientNext = 0.8; }
    renderTyped(state.typed);
  });
  // pausing for visibility
  PB.observe($('top'), function (entry) { if (!entry.isIntersecting) { visible = false; } else if (!document.hidden) { visible = true; } }, { threshold: 0 });
  document.addEventListener('visibilitychange', function () { last = performance.now(); });

  PB.onResize(function () {
    rebuild();
    if (!reduced && state.phase !== 'typing' && state.phase !== 'hold' && state.phase !== 'erase') startTake(0);
  });
  window.addEventListener('load', function () { fitCode(); layout(); renderTyped(state.typed); draw(0); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { fitCode(); layout(); renderTyped(state.typed); draw(0); });
  }

  PB.heroRestart = function () {
    visible = true; last = performance.now(); ambientNext = 0.5;
    bursts.length = 0; rockets.length = 0;
    if (!reduced) startTake(takeIdx + 1); else startStatic();
    renderTyped(state.typed); draw(0);
  };

  renderTyped(0);
  rebuild();
  startTake(0);
  requestAnimationFrame(frame);
})();
