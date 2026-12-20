/* ============================================================
   doli.js — Doli Safar journey engine
   Five fixed-viewpoint stages, depth-sorted doli, five stops,
   auto-start in view, Ruko / Doli chalao, replay, arrival.
   Scene artwork + character rigs live in js/doli-art.js
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, $ = PB.$, CFG = PB.cfg.safar, A = PB.doliArt;
  const stage = $('doliStage'), canvas = $('doliCanvas');
  if (!stage || !canvas || !A) return;
  const ctx = canvas.getContext('2d');

  /* ---------------- UI refs ---------------- */
  const chip = $('sceneChip'), stopCard = $('stopCard'), stopTitle = $('stopTitle'), stopLines = $('stopLines');
  const ribbon = $('arrivalRibbon'), toggleBtn = $('doliToggle'), replayBtn = $('doliReplay');
  const planCard = $('planCard');
  const progress = $('progress'), progressFill = $('progressFill'), progressDoli = $('progressDoli'), nodesWrap = $('progressNodes');

  /* ---------------- data ---------------- */
  const stops = (CFG.stops || []).slice(0, 5).map(function (s, i) {
    return {
      idx: i, when: PB.clamp(s.when != null ? s.when : (0.2 + i * 0.16), 0.05, 0.9), pause: s.pause || 0,
      label: PB.t(s.label || ''), title: PB.t(s.title || ''), lines: (s.lines || []).map(PB.t)
    };
  });
  while (stops.length < 5) stops.push({ idx: stops.length, when: 0.3, pause: 5, label: ['Palampur', 'Khet', 'Maidan', 'Ganga', 'Ghar'][stops.length] || 'Padav', title: '', lines: [] });
  const LAST = 4;
  const finalWhen = PB.clamp(stops[LAST].when || 0.78, 0.7, 0.86);
  stops[LAST].when = finalWhen;
  const sceneTitles = (CFG.sceneTitles || []).map(PB.t);
  const durations = [8.2, 8.0, 5.4, 6.6, 7.4];
  const PLAN_SEC = 2.9;             // "asli plan" card shown before the doli starts walking

  /* ---------------- progress nodes ---------------- */
  const nodeEls = [];
  stops.forEach(function (s, i) {
    const el = document.createElement('div');
    el.className = 'pnode';
    el.style.setProperty('--f', (i / (stops.length - 1)).toFixed(4));
    el.innerHTML = '<i></i><span>' + s.label.replace(/</g, '&lt;') + '</span>';
    nodesWrap.appendChild(el); nodeEls.push(el);
  });

  /* ---------------- state ---------------- */
  let W = 0, H = 0, u = 4, dpr = 2;
  let stageIdx = 0, p = 0, playing = true, userPaused = false, inView = false, finished = false;
  let pauseLeft = 0, stopDone = [false, false, false, false, false], arrived = false;
  let started = false, planLeft = PLAN_SEC, planShown = false;
  let veil = 1, veilDir = 0;        // fade-in at start
  let trans = null;                 // {phase:'out'|'in', t, to}
  let T = 0, walkPhase = 0, walkAmp = 0, face = 1, followFace = null;
  let pose = {}, doli = { x: 0, y: 0, z: 0.5, scale: 1, face: 1, dir: 1 };
  let dust = [], dustAcc = 0;
  let last = performance.now();
  let confettiDone = false, ribbonTimer = 0, waveSeed = 0;

  function scenes() { return A.scenes; }
  function scene() { return A.scenes[stageIdx + 1]; }

  /* ---------------- sizing ---------------- */
  function resize() {
    const sz = PB.sizeCanvas(canvas, ctx, PB.isCoarse() ? 2 : 2);
    W = sz.w; H = sz.h; dpr = sz.dpr; u = H / 100;
  }

  /* ---------------- stop card / chip ---------------- */
  function showStop(s) {
    stopTitle.textContent = s.title;
    stopLines.innerHTML = '';
    s.lines.forEach(function (l) { const sp = document.createElement('span'); sp.textContent = l; stopLines.appendChild(sp); });
    stopCard.classList.add('show');
  }
  function hideStop() { stopCard.classList.remove('show'); }
  function setChip(txt) {
    chip.style.opacity = '0'; chip.style.transform = 'translateY(-6px)';
    setTimeout(function () { chip.textContent = txt; chip.style.opacity = ''; chip.style.transform = ''; }, 160);
  }

  /* ---------------- controls ---------------- */
  function syncButtons() {
    if (finished) { toggleBtn.classList.add('hidden'); replayBtn.classList.remove('hidden'); return; }
    toggleBtn.classList.remove('hidden'); replayBtn.classList.add('hidden');
    const label = userPaused ? PB.t(CFG.playLabel) : PB.t(CFG.pauseLabel);
    if (toggleBtn.textContent !== label) toggleBtn.textContent = label;
    toggleBtn.setAttribute('aria-pressed', userPaused ? 'false' : 'true');
  }
  toggleBtn.addEventListener('click', function () {
    if (finished) return;
    if (!started) {
      // skip the plan card and start the doli right away
      started = true; planLeft = 0; planCard && planCard.classList.remove('show');
      userPaused = false;
    } else {
      userPaused = !userPaused;
    }
    syncButtons();
  });
  replayBtn.addEventListener('click', function () { resetJourney(); });

  function resetJourney() {
    stageIdx = 0; p = 0; playing = true; userPaused = false; finished = false;
    pauseLeft = 0; stopDone = [false, false, false, false, false]; arrived = false;
    trans = null; veil = 1; veilDir = 0; walkAmp = 0; face = 1; followFace = null;
    started = false; planLeft = PLAN_SEC; planShown = false;
    dust = []; confettiDone = false; ribbonTimer = 0;
    stopCard.classList.remove('show'); ribbon.classList.remove('show');
    planCard && planCard.classList.remove('show');
    stage.classList.remove('arrived');
    chip.textContent = sceneTitles[0] || ''; chip.style.opacity = '';
    syncButtons();
  }

  /* ---------------- arrival celebration ---------------- */
  function triggerArrival() {
    if (arrived) return;
    arrived = true; finished = true;
    stage.classList.add('arrived');
    ribbon.textContent = PB.t(CFG.arrivalLine);
    ribbon.classList.add('show');
    ribbonTimer = 1; // stays visible
    showStop(stops[LAST]);
    syncButtons();
    // gentle sparse confetti once, from the courtyard/home side of the stage
    if (!confettiDone) {
      confettiDone = true;
      const r = stage.getBoundingClientRect();
      const ox = r.left + r.width * 0.5, oy = r.top + r.height * 0.34;
      PB.fx.burstConfetti({ x: ox, y: oy, count: 54, power: 1.02, spread: 1.1 });
      // hearts drifting over the courtyard
      const pts = [[0.5, 0.56], [0.4, 0.48], [0.6, 0.5], [0.5, 0.62]];
      pts.forEach(function (pt, i) {
        setTimeout(function () {
          const rr = stage.getBoundingClientRect();
          PB.fx.spawnHearts(rr.left + rr.width * pt[0], rr.top + rr.height * pt[1], 2, { dy: 120, spread: 80, minSize: 16 });
        }, 260 + i * 320);
      });
    }
  }

  /* ---------------- update ---------------- */
  function switchStage(i) {
    stageIdx = i; p = 0; pauseLeft = 0; dust = []; face = 1; followFace = null;
    stopCard.classList.remove('show');
    setChip(sceneTitles[i] || '');
  }

  function tick(dt) {
    T += dt;
    const sc = scene();

    // transition veil
    if (trans) {
      trans.t += dt;
      if (trans.phase === 'out') {
        veil = PB.smooth(Math.min(1, trans.t / 0.4));
        if (trans.t >= 0.4) { switchStage(trans.to); trans = { phase: 'in', t: 0 }; veil = 1; }
      } else {
        veil = 1 - PB.smooth(Math.min(1, trans.t / 0.55));
        if (trans.t >= 0.55) { trans = null; veil = 0; }
      }
    } else if (veil > 0) {
      veil = Math.max(0, veil - dt / 0.65);
    }

    // "asli plan" card before the doli starts walking
    if (!started) {
      if (inView) {
        if (!planShown) { planShown = true; planCard && planCard.classList.add('show'); }
        if (playing && !userPaused) {
          planLeft -= dt;
          if (planLeft <= 0) { started = true; planCard && planCard.classList.remove('show'); }
        }
      }
    }

    const stop = stops[stageIdx];
    let advancing = false;

    if (!trans && started && playing && !userPaused && !finished) {
      if (pauseLeft > 0) {
        pauseLeft -= dt;
        if (pauseLeft <= 0) { pauseLeft = 0; hideStop(); }
      } else {
        const maxP = stageIdx === LAST ? finalWhen : 1;
        if (p < maxP - 1e-6) {
          p = Math.min(maxP, p + dt / durations[stageIdx]);
          advancing = true;
        }
        if (!stopDone[stageIdx] && p >= stop.when - 1e-4) {
          stopDone[stageIdx] = true;
          if (stageIdx === LAST) {
            triggerArrival();
          } else {
            showStop(stop);
            if (stop.pause > 0) { pauseLeft = stop.pause; advancing = false; }
          }
        }
        if (stageIdx < LAST && p >= 1 && !trans) {
          trans = { phase: 'out', t: 0, to: stageIdx + 1 }; advancing = false;
        }
      }
    }

    // walking amplitude (smoothly starts/stops the stride)
    const targetAmp = advancing ? 1 : 0;
    walkAmp += (targetAmp - walkAmp) * Math.min(1, dt * (targetAmp ? 2.6 : 4.5));
    if (walkAmp < 0.004) walkAmp = 0;
    const pace = sc.pace ? sc.pace(p) : 1;
    if (walkAmp > 0) walkPhase += dt * 1.72 * pace * (0.25 + 0.75 * walkAmp) * Math.PI * 2;

    // final-stage choreography
    let lower = 0, curtain = 0, stepOut = 0;
    if (stageIdx === LAST) {
      lower = p >= 0.64 ? 1 : PB.smoother(PB.clamp((p - 0.53) / 0.11, 0, 1));
      curtain = p >= 0.64 ? PB.smoother(PB.clamp((p - 0.64) / 0.065, 0, 1)) : 0;
      stepOut = p >= 0.705 ? PB.smoother(PB.clamp((p - 0.705) / 0.075, 0, 1)) : 0;
      // doli halts at its courtyard spot before lowering
      if (p >= 0.53) advancing = false;
    }

    // occasional wave from inside the doli
    const cyc = (T + waveSeed) % 8.5;
    let wave = 0;
    if (cyc > 5.1 && cyc < 6.8) wave = Math.sin((cyc - 5.1) / 1.7 * Math.PI);
    if (pauseLeft > 0 && stageIdx !== LAST) wave = 0.55 + 0.45 * Math.abs(Math.sin(T * 2.2));
    if (stageIdx === 0 && p < 0.14) wave = Math.max(wave, 0.6 + 0.4 * Math.abs(Math.sin(T * 2.4)));
    if (stageIdx === 3 && p > 0.42 && p < 0.66) wave = Math.max(wave, 0.35 + 0.3 * Math.sin(T * 1.6));
    if (stageIdx === LAST && arrived) wave = 0;

    const glowBase = sc.glow ? sc.glow(p) : 0.35;
    pose = {
      W: W, H: H, u: u, T: T, p: p, scene: stageIdx + 1,
      walk: walkPhase, moving: advancing, walkAmp: walkAmp, pace: pace,
      rest: 1 - walkAmp, wave: wave, glow: glowBase,
      lower: lower, curtain: curtain, stepOut: stepOut, arrived: arrived,
      veil: veil
    };

    // path + facing
    const pt = sc.path(p, W / H);
    let dir = pt.dir;
    if (!dir) {
      if (followFace != null) dir = Math.abs(pt.x - followFace) > 0.004 ? Math.sign(pt.x - followFace) : (doli.dir || 1);
      else dir = 1;
    }
    // hysteresis so tiny curves don't flip the doli
    if ((pt.dir === 1 || pt.dir === -1)) dir = pt.dir;
    followFace = pt.x;
    const prevDir = pose.dir || 1;
    if (dir !== 1 && dir !== -1) dir = prevDir;
    // smooth facing turn (squash through 0 like a hand-drawn turnaround)
    face += (dir - face) * Math.min(1, dt * 7.5);
    if (Math.abs(face - dir) < 0.01) face = dir;
    const z = PB.clamp(pt.z != null ? pt.z : 0.5, 0.05, 1.15);
    const scaleMul = sc.scaleMul || 1;
    const fit = Math.min(1, W / (98 * u));
    const sca = PB.lerp(1.1, 0.36, z) * scaleMul * (pt.scale || 1) * fit;
    doli.x = pt.x * W; doli.y = pt.y * H; doli.z = z; doli.scale = sca; doli.face = face; doli.dir = dir;
    pose.doli = doli;

    // footstep dust
    if (advancing && walkAmp > 0.45 && sc.dust && !trans) {
      dustAcc += dt;
      const interval = 0.085 / pace;
      while (dustAcc > interval) {
        dustAcc -= interval;
        const du = u * sca;
        const x = doli.x - dir * (14 + Math.random() * 16) * du;
        const y = doli.y - (0.2 + Math.random() * 1.2) * du;
        dust.push({ x: x, y: y, vx: -dir * (6 + Math.random() * 16) * (du / 4), vy: -(4 + Math.random() * 12) * (du / 4), r: (1.4 + Math.random() * 2.2) * (du / 4), age: 0, life: 0.7 + Math.random() * 0.5 });
      }
    } else { dustAcc = 0; }
    for (let i = dust.length - 1; i >= 0; i--) {
      const d = dust[i]; d.age += dt;
      if (d.age > d.life) { dust.splice(i, 1); continue; }
      d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= (1 - dt * 1.2); d.vy *= (1 - dt * 1.4);
    }

    updateProgress();
  }

  function updateProgress() {
    const span = stageIdx + Math.min(1, p / (stageIdx === LAST ? finalWhen : 1));
    if (stageIdx === LAST && arrived) { /* complete */ }
    const frac = PB.clamp(span / (stops.length - 1 + 1), 0, 1);
    progress.style.setProperty('--p', frac.toFixed(4));
    for (let i = 0; i < nodeEls.length; i++) {
      const done = i < stageIdx || (i === stageIdx && (arrived || (i < LAST && p > 0.985)));
      nodeEls[i].classList.toggle('done', done);
      nodeEls[i].classList.toggle('active', i === stageIdx && !(arrived));
    }
  }

  /* ---------------- drawing ---------------- */
  function drawDust(g) {
    if (!dust.length) return;
    const sc = scene();
    const col = sc.dust || '#e6cfae';
    g.save();
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i]; const k = d.age / d.life;
      g.globalAlpha = (1 - k) * 0.34;
      g.fillStyle = col;
      g.beginPath(); g.arc(d.x, d.y, d.r * (0.6 + k * 1.7), 0, 6.283); g.fill();
    }
    g.restore();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const sc = scene();
    const env = pose;
    env.pose = pose; env.doli = doli;
    // background (sky, mountains, far fields)
    ctx.save(); sc.bg(ctx, env); ctx.restore();
    // depth-sorted items + doli (far first → near last)
    const list = sc.items.map(function (it) { return { z: it.z, draw: it.draw }; });
    if (stageIdx === LAST && pose.stepOut > 0.02 && A.drawBride) {
      list.push({ z: doli.z + 0.03, draw: function (g, e) { A.drawBride(g, e); } });
    }
    list.push({ z: doli.z, draw: function (g, e) { A.drawDoliRig(g, e); } });
    list.sort(function (a, b) { return b.z - a.z; });
    for (let i = 0; i < list.length; i++) {
      ctx.save(); list[i].draw(ctx, env); ctx.restore();
    }
    // keep doli pose available to the bride rig
    env.doli = doli;
    drawDust(ctx);
    // foreground framing life
    if (sc.front) { ctx.save(); sc.front(ctx, env); ctx.restore(); }
    // transition veil
    if (veil > 0.002) {
      ctx.save();
      ctx.globalAlpha = veil;
      const vg = ctx.createLinearGradient(0, 0, 0, H);
      vg.addColorStop(0, '#070912'); vg.addColorStop(0.55, '#0d0c1c'); vg.addColorStop(1, '#17100f');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      const rg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.55);
      rg.addColorStop(0, 'rgba(232,196,119,.12)'); rg.addColorStop(1, 'rgba(232,196,119,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.05) dt = 0.05;
    if (!inView || document.hidden) return;
    if (W === 0) resize();
    tick(dt);
    draw();
  }

  /* ---------------- visibility + boot ---------------- */
  PB.observe(stage, function (entry) {
    inView = entry.isIntersecting;
    if (inView) last = performance.now();
  }, { threshold: [0, 0.18, 0.4] });
  // some browsers need explicit re-check for threshold arrays
  PB.observe(stage, function (entry) { if (entry.isIntersecting) inView = true; }, { threshold: 0.12 });
  document.addEventListener('visibilitychange', function () { last = performance.now(); });

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(function () { resize(); });
    ro.observe(stage);
  }
  PB.onResize(function () { resize(); });

  /* dev hook (QA + easy debugging): PB.safar.freeze(stageIndex 0..4, p) / .state() / .resume() */
  PB.safar = {
    state: function () { return { stageIdx: stageIdx, p: p, playing: playing, userPaused: userPaused, finished: finished, arrived: arrived, pauseLeft: pauseLeft, inView: inView, started: started, planLeft: planLeft }; },
    freeze: function (i, at) {
      trans = null; veil = 0; stageIdx = PB.clamp(i | 0, 0, LAST); p = PB.clamp(at != null ? at : 0.5, 0, 1);
      userPaused = true; finished = false; arrived = false; pauseLeft = 0; dust = []; followFace = null; face = 1;
      started = true; planLeft = 0; planShown = true; planCard && planCard.classList.remove('show');
      stopDone = [0, 1, 2, 3, 4].map(function (k) { return k < stageIdx; });
      stopCard.classList.remove('show'); ribbon.classList.remove('show'); stage.classList.remove('arrived');
      chip.textContent = sceneTitles[stageIdx] || ''; chip.style.opacity = '';
      syncButtons(); resize();
    },
    resume: function () { started = true; planLeft = 0; planCard && planCard.classList.remove('show'); userPaused = false; syncButtons(); }
  };

  resize();
  chip.textContent = sceneTitles[0] || '';
  syncButtons();
  updateProgress();
  // initial static draw
  tick(0); draw();
  window.addEventListener('load', function () { resize(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { resize(); });
  requestAnimationFrame(frame);
})();
