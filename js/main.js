/* ============================================================
   main.js — static text, nav, reveal, smooth scroll
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, $ = PB.$, CFG = PB.cfg;
  const t = PB.t;
  const set = function (id, text) { const el = $(id); if (el) el.textContent = text; };

  /* ---------- static copy from config (all tokens interpolated) ---------- */
  const H = CFG.hero || {};
  set('heroKicker', t(H.kicker || ''));
  const heroTitle = $('heroTitle');
  if (heroTitle) {
    heroTitle.innerHTML = '';
    const l1 = document.createElement('span'); l1.className = 'hb-line'; l1.textContent = t(H.title || 'Happy Birthday');
    heroTitle.appendChild(l1);
    if (H.titleAccent) {
      const l2 = document.createElement('span'); l2.className = 'hb-name'; l2.textContent = t(H.titleAccent);
      heroTitle.appendChild(l2);
    }
  }
  set('heroSub', t(H.subtitle));
  set('scrollHint', t(H.scrollHint));
  set('skyHint', t(H.skyHint));

  const S = CFG.safar || {};
  set('safarKicker', t(S.kicker));
  set('safarHeading', t(S.heading));
  set('safarSub', t(S.subheading));
  set('doliToggle', t(S.playLabel));
  set('doliReplay', t(S.replayLabel));
  set('arrivalRibbon', t(S.arrivalLine));
  const SP = S.plan || {};
  set('safarPlanTag', t(SP.tag || 'Asli plan'));
  set('safarPlanLine', t(SP.line || ''));
  set('safarPlanNote', t(SP.note || ''));
  set('planKicker', t(SP.overlayKicker || 'Ye hai asli plan'));
  set('planTitle', t(SP.overlayTitle || ''));
  set('planLine', t(SP.overlayLine || ''));
  set('planNote', t(SP.overlayNote || ''));

  const C = CFG.chitthi || {};
  set('chitthiKicker', t(C.kicker));
  set('chitthiHeading', t(C.heading));
  set('envCaption', t(C.heading));
  set('envHint', t(C.hint));
  set('letterDate', t(C.dateLine));
  set('letterSalutation', t(C.salutation));
  set('letterClosing', t(C.closing));
  set('letterSign', t(C.signature));
  set('letterClose', t(C.closeLabel));
  const envBtn = $('envelope');
  if (envBtn) envBtn.setAttribute('aria-label', t(C.openLabel));
  const lb = $('letterBody');
  if (lb) {
    lb.innerHTML = '';
    (C.paragraphs || []).forEach(function (p) {
      const el = document.createElement('p'); el.textContent = t(p); lb.appendChild(el);
    });
  }

  const F = CFG.phool || {};
  set('phoolKicker', t(F.kicker));
  set('phoolHeading', t(F.heading));
  set('flowerCaption', t(F.caption));
  set('flowerTotal', PB.fmt(F.count || 22000));
  set('flowerReplay', t(F.replayLabel));
  set('flowerTapHint', t(F.tapHint));

  const K = CFG.cake || {};
  set('cakeKicker', t(K.kicker));
  set('cakeHeading', t(K.heading));
  set('cakeSub', t(K.subheading));
  set('blowLabel', t(K.blowLabel));
  set('blowHint', t(K.blowHint));
  set('micBtn', t(K.micLabel));
  set('relightBtn', t(K.relightLabel));
  set('wishTitle', t(K.wish));
  set('wishSub', t(K.wishSub));
  const ctb = $('cakeTuneBtn');
  if (ctb) ctb.textContent = t(CFG.tune && CFG.tune.labelPlay);

  const Z = CFG.closing || {};
  set('closingLine', t(Z.line));
  set('closingSub', t(Z.sub));
  set('closingSign', t(Z.signature));
  set('watchAgain', t(Z.again) + ' ↑');
  set('footerNote', t(Z.footer));
  document.title = t((H.title || 'Happy Birthday') + ' ' + (H.titleAccent || 'meri pahaadan'));

  /* ---------- tune buttons mirror ---------- */
  if (PB.tune) {
    const T = CFG.tune || {};
    PB.tune.subscribe(function (on) {
      if (ctb) {
        ctb.textContent = t(on ? T.labelPause : T.labelPlay);
        ctb.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    });
    if (ctb) ctb.addEventListener('click', function () { PB.tune.toggle(); });
  }

  /* ---------- nav scrolled state + active link ---------- */
  const nav = $('nav');
  const links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const secIds = ['safar', 'chitthi', 'phool', 'cake'];
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-38% 0px -55% 0px', threshold: 0 });
    secIds.forEach(function (id) { const el = $(id); if (el) spy.observe(el); });
  }

  /* ---------- reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !PB.reduced()) {
    const rio = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { rio.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- watch again: back to top, and let the hero restart typing ---------- */
  const again = $('watchAgain');
  if (again) {
    again.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: PB.reduced() ? 'auto' : 'smooth' });
      if (window.PB && PB.heroRestart) PB.heroRestart();
    });
  }
  const brand = document.querySelector('.nav-brand');
  if (brand) {
    brand.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: PB.reduced() ? 'auto' : 'smooth' });
    });
  }

  /* ---------- intro video: full screen -> minimise -> song ---------- */
  (function () {
    const V = CFG.video || {};
    const overlay = $('introVideo'), box = $('introVideoBox'), player = $('introPlayer');
    const veil = $('introVeil'), playBtn = $('introPlay'), playLabel = $('introPlayLabel'), skipBtn = $('introSkip'), loading = $('introLoading');
    const slotVid = $('birthdayVideo'), ph = $('topVideoPlaceholder'), soundBtn = $('topVideoSound');
    set('topVideoCaption', t(V.caption || ''));
    if (!overlay || !player || !V.src) { if (overlay) overlay.classList.add('done'); return; }
    window.__introActive = true;
    document.body.classList.add('intro-lock');
    let finished = false, blobUrl = null;

    function startSong() {
      window.__introActive = false;
      if (PB.tune && PB.tune.play) PB.tune.play();
    }
    function finishIntro() {
      if (finished) return; finished = true;
      /* minimise: shrink the fullscreen box toward the top slot, then hand over */
      const slot = $('topVideoFrame');
      document.body.classList.remove('intro-lock');
      window.scrollTo(0, 0);
      if (slot && slotVid) {
        const r = slot.getBoundingClientRect();
        box.style.position = 'fixed';
        box.style.left = '0px'; box.style.top = '0px';
        box.style.width = '100vw'; box.style.height = '100dvh';
        requestAnimationFrame(function () {
          box.style.left = r.left + 'px';
          box.style.top = r.top + 'px';
          box.style.width = r.width + 'px';
          box.style.height = r.height + 'px';
          box.style.borderRadius = '18px';
        });
        setTimeout(function () {
          overlay.classList.add('done');
          slotVid.src = blobUrl || V.src;
          slotVid.muted = true; slotVid.loop = true;
          if (ph) ph.classList.add('hidden');
          if (soundBtn) soundBtn.classList.remove('hidden');
          const pr = slotVid.play(); if (pr && pr.catch) pr.catch(function () {});
          startSong();
        }, 950);
      } else {
        overlay.classList.add('done');
        startSong();
      }
    }
    let userTapped = false;
    function showLoading(on) { if (loading) loading.classList.toggle('hidden', !on); }
    function playIntro() {
      userTapped = true;
      playLabel.textContent = 'Video load ho rahi hai…';
      showLoading(true);
      skipBtn.classList.remove('hidden');
      player.muted = false;
      const pr = player.play();
      if (pr && pr.catch) pr.catch(function () {
        /* autoplay with sound blocked, or load failed: bring the button back */
        showLoading(false);
        veil.classList.remove('hidden');
        playLabel.textContent = 'Video chalao';
        if (!userTapped) skipBtn.classList.add('hidden');
      });
    }
    player.addEventListener('playing', function () {
      showLoading(false);
      veil.classList.add('hidden');
      skipBtn.classList.remove('hidden');
    });
    player.addEventListener('waiting', function () { if (userTapped) showLoading(true); });
    player.addEventListener('stalled', function () { if (userTapped) showLoading(true); });
    player.addEventListener('error', function () {
      showLoading(false);
      veil.classList.remove('hidden');
      playLabel.textContent = 'Phir se try karo';
    });
    /* tap on the video itself always does something visible */
    player.addEventListener('click', function () {
      if (veil.classList.contains('hidden')) {
        if (player.paused) playIntro(); else player.pause();
      }
    });
    playBtn.addEventListener('click', function () {
      if (player.error || player.networkState === 3) { player.load(); }
      playIntro();
    });
    skipBtn.addEventListener('click', function () { try { player.pause(); } catch (e) {} finishIntro(); });
    player.addEventListener('ended', finishIntro);
    if (soundBtn && slotVid) soundBtn.addEventListener('click', function () {
      slotVid.muted = !slotVid.muted;
      soundBtn.textContent = slotVid.muted ? 'Awaaz on karo' : 'Awaaz band karo';
      if (!slotVid.muted && PB.tune && PB.tune.pause) PB.tune.pause();
      const pr = slotVid.play(); if (pr && pr.catch) pr.catch(function () {});
    });

    /* load fast + play on tap: native progressive streaming (faststart mp4),
       button enabled immediately so a tap always works */
    if (V.poster) player.poster = V.poster;
    player.src = V.src;
    player.preload = 'auto';
    player.load();
    playBtn.disabled = false;
    playLabel.textContent = 'Video chalao';
    player.addEventListener('progress', function () {
      try {
        if (player.duration && player.buffered.length) {
          const pct = Math.round(player.buffered.end(player.buffered.length - 1) / player.duration * 100);
          if (!player.paused) return;
          playLabel.textContent = pct >= 100 ? 'Video chalao' : 'Video chalao · ' + pct + '% taiyaar';
        }
      } catch (e) {}
    });
    let autoTried = false;
    player.addEventListener('canplaythrough', function () {
      if (!userTapped) playLabel.textContent = 'Video chalao';
      if (!autoTried && !userTapped) { autoTried = true; playIntro(); userTapped = false; }
    });
  })();
})();
