/* ============================================================
   tune.js — "Dhunn bajao" : tap-to-play birthday song
   Primary: assets/music/jhumi-jhumi.m4a (user's song), lazy-loaded.
   Fallback: soft music-box "Happy Birthday" melody via Web Audio.
   Tries to start the moment the site opens (smooth fade-in); if the browser
   blocks sound, the first tap / scroll / key press starts it seamlessly.
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, cfg = (PB.cfg.tune || {});
  const vol = cfg.volume != null ? cfg.volume : 0.72;
  let audio = null, audioBroken = false;
  let playing = false, starting = false, usingSynth = false;
  let fadeTimer = 0, fadeStopTimer = 0;
  const subs = [];

  function emit() {
    subs.forEach(function (fn) { try { fn(playing, usingSynth); } catch (e) {} });
  }
  function subscribe(fn) { subs.push(fn); fn(playing, usingSynth); }

  function clearFade() { clearInterval(fadeTimer); fadeTimer = 0; clearTimeout(fadeStopTimer); fadeStopTimer = 0; }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.preload = 'auto';
    audio.loop = cfg.loop !== false;
    audio.volume = 0;
    audio.src = cfg.audioSrc || '';
    audio.addEventListener('error', function () {
      if (!playing || usingSynth) return;
      audioBroken = true;
      clearFade();
      try { audio.pause(); } catch (e) {}
      if (cfg.useFallbackSynth !== false) { usingSynth = true; startSynth(); emit(); }
      else { playing = false; emit(); }
    });
    audio.addEventListener('ended', function () {
      if (!audio.loop) { playing = false; clearFade(); emit(); }
    });
    return audio;
  }

  function fadeAudio(to, ms, done) {
    clearFade();
    const from = audio.volume;
    const t0 = performance.now();
    fadeTimer = setInterval(function () {
      const k = Math.min(1, (performance.now() - t0) / ms);
      audio.volume = PB.clamp(from + (to - from) * k, 0, 1);
      if (k >= 1) { clearInterval(fadeTimer); fadeTimer = 0; if (done) done(); }
    }, 40);
  }

  /* ---------------- fallback: music-box synth ---------------- */
  let actx = null, master = null, padGain = null, schedTimer = 0, sNext = 0, sIdx = 0, synthOn = false;
  const BEAT = 0.47;
  const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00 };
  // "Happy Birthday" melody (public domain), gentle 3/4 feel in F major
  const SONG = [
    ['C4', .75], ['C4', .25], ['D4', 1], ['C4', 1], ['F4', 1], ['E4', 2],
    ['C4', .75], ['C4', .25], ['D4', 1], ['C4', 1], ['G4', 1], ['F4', 2],
    ['C4', .75], ['C4', .25], ['C5', 1], ['A4', 1], ['F4', 1], ['E4', 1], ['D4', 2],
    ['Bb4', .75], ['Bb4', .25], ['A4', 1], ['F4', 1], ['G4', 1], ['F4', 2],
    ['R', 1.5]
  ];

  function makeCtx() {
    if (actx) return actx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
    master = actx.createGain(); master.gain.value = 0;
    master.connect(actx.destination);
    return actx;
  }

  function bell(freq, when, beats) {
    const dur = Math.min(2.1, Math.max(0.9, beats * BEAT * 1.9));
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.26, when + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    g.connect(master);
    const o1 = actx.createOscillator(); o1.type = 'sine'; o1.frequency.value = freq;
    o1.connect(g); o1.start(when); o1.stop(when + dur + 0.05);
    const g2 = actx.createGain();
    g2.gain.setValueAtTime(0.0001, when);
    g2.gain.exponentialRampToValueAtTime(0.07, when + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.45);
    g2.connect(master);
    const o2 = actx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = freq * 2;
    o2.connect(g2); o2.start(when); o2.stop(when + dur * 0.5 + 0.05);
    // soft lower octave warmth
    const g3 = actx.createGain();
    g3.gain.setValueAtTime(0.0001, when);
    g3.gain.exponentialRampToValueAtTime(0.06, when + 0.03);
    g3.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.9);
    g3.connect(master);
    const o3 = actx.createOscillator(); o3.type = 'sine'; o3.frequency.value = freq / 2;
    o3.connect(g3); o3.start(when); o3.stop(when + dur + 0.05);
  }

  function schedule() {
    if (!synthOn || !actx) return;
    const horizon = actx.currentTime + 0.6;
    let guard = 0;
    while (sNext < horizon && guard++ < 24) {
      const item = SONG[sIdx];
      if (item[0] !== 'R') bell(NOTE[item[0]], Math.max(sNext, actx.currentTime + 0.03), item[1]);
      sNext += item[1] * BEAT;
      sIdx = (sIdx + 1) % SONG.length;
      if (sIdx === 0) sNext += 0.5;
    }
  }

  function startSynth() {
    const ctx = makeCtx();
    if (!ctx) { playing = false; return; }
    ctx.resume();
    synthOn = true; sIdx = 0; sNext = ctx.currentTime + 0.12;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.9, ctx.currentTime + 1.1);
    // warm pad (F3 + C4)
    padGain = actx.createGain(); padGain.gain.value = 0.0001; padGain.connect(master);
    [174.61, 261.63, 349.23].forEach(function (f, i) {
      const o = actx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = actx.createGain(); g.gain.value = i === 0 ? 0.05 : 0.028;
      o.connect(g); g.connect(padGain); o.start();
    });
    padGain.gain.exponentialRampToValueAtTime(0.55, actx.currentTime + 1.6);
    clearInterval(schedTimer);
    schedTimer = setInterval(schedule, 110);
    schedule();
  }

  function stopSynth() {
    synthOn = false; clearInterval(schedTimer); schedTimer = 0;
    if (!actx) return;
    const t = actx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
    master.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    if (padGain) { try { padGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4); } catch (e) {} }
  }

  /* ---------------- autoplay + smooth first-gesture handoff ----------------
     The song tries to start the moment the site/card opens. If the browser
     blocks sound until a gesture, the very first tap / scroll / key press
     starts it — and it always fades in softly (never a sudden blast). */
  let armed = false;
  const ARM_EVENTS = ['pointerdown', 'touchstart', 'keydown', 'click', 'scroll', 'wheel'];
  function disarm() {
    if (!armed) return; armed = false;
    ARM_EVENTS.forEach(function (ev) { window.removeEventListener(ev, onGesture, true); });
  }
  function onGesture(e) {
    if (e && e.target && btn && btn.contains(e.target)) return;   // tune button has its own toggle
    if (window.__introActive) return;                             // intro video owns the first tap
    disarm();
    if (!playing && !userPaused) { starting = false; play(); }
  }
  function armGesture() {
    if (armed) return; armed = true;
    ARM_EVENTS.forEach(function (ev) { window.addEventListener(ev, onGesture, { capture: true, passive: true }); });
  }

  let userPaused = false;

  /* ---------------- public controls ---------------- */
  async function play() {
    if (playing || starting) return playing;
    if (window.__introActive) return false;
    starting = true; userPaused = false;
    if (!audioBroken && cfg.audioSrc) {
      const a = ensureAudio();
      try {
        a.volume = 0;
        await a.play();
        clearFade();
        playing = true; usingSynth = false; starting = false;
        disarm();
        fadeAudio(vol, 1400);
        emit();
        return true;
      } catch (e) {
        const nm = e && e.name;
        if (nm === 'NotAllowedError' || nm === 'AbortError') {
          // blocked until a user gesture — file is fine, just wait for the first touch/scroll/key
          starting = false;
          armGesture();
          return false;
        }
        audioBroken = true;
      }
    }
    starting = false;
    if (cfg.useFallbackSynth !== false) {
      playing = true; usingSynth = true;
      disarm();
      startSynth();
      emit();
      return true;
    }
    return false;
  }

  function armAuto() {
    armGesture();
    const attempt = function () { if (!playing && !starting && !userPaused && !window.__introActive) play(); };
    // wait until every synchronous script (incl. main.js, which sets
    // window.__introActive for the intro video) has finished parsing
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attempt);
    else setTimeout(attempt, 0);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { starting = false; attempt(); } });
    window.addEventListener('pageshow', function () { starting = false; attempt(); });
    window.addEventListener('focus', function () { starting = false; attempt(); });
  }

  function pause() {
    if (!playing) return;
    userPaused = true;
    playing = false;
    if (usingSynth) stopSynth();
    else if (audio) {
      fadeAudio(0, 480, function () {
        if (!playing && audio) { try { audio.pause(); } catch (e) {} }
      });
    }
    emit();
  }

  function toggle() { if (playing) pause(); else { starting = false; play(); } }

  PB.tune = {
    toggle: toggle, play: play, pause: pause,
    isPlaying: function () { return playing; },
    subscribe: subscribe,
    syncUI: emit
  };

  // nav button
  const btn = PB.$('tuneBtn'), label = PB.$('tuneLabel');
  if (btn) btn.addEventListener('click', function () { PB.tune.toggle(); });
  subscribe(function (on) {
    if (btn) { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.setAttribute('aria-label', on ? cfg.labelPause : cfg.labelPlay); }
    if (label) label.textContent = on ? cfg.labelPause : cfg.labelPlay;
  });

  armAuto();
})();
