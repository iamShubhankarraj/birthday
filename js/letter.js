/* ============================================================
   letter.js — wax-seal envelope → unfolds → line-by-line chitthi
   All text comes from config (populated by main.js).
   ============================================================ */
(function () {
  'use strict';
  const PB = window.PB, $ = PB.$;
  const stage = $('letterStage'), env = $('envelope'), paper = $('letterPaper');
  const closeBtn = $('letterClose'), petalsWrap = $('letterPetals'), hint = $('envHint');
  if (!stage || !env || !paper) return;

  let state = 'closed';
  let timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function paras() { return Array.prototype.slice.call(paper.querySelectorAll('.paper-body p')); }
  function paperClose() { return paper.querySelector('.paper-close'); }

  /* ---------------- petals ---------------- */
  function spawnPetals() {
    if (!petalsWrap) return;
    petalsWrap.innerHTML = '';
    if (PB.reduced()) return;
    const glyphs = ['✦', '❀', '♥', '❁'];
    for (let i = 0; i < 15; i++) {
      const p = document.createElement('span');
      p.className = 'petal' + (i % 4 === 2 ? ' heart' : '');
      const inner = document.createElement('i');
      inner.textContent = i % 4 === 2 ? '♥' : (i % 4 === 3 ? glyphs[i % 4] : '');
      if (i % 4 !== 2) inner.style.transform = 'rotate(' + (i * 47 % 360) + 'deg)';
      p.appendChild(inner);
      p.style.left = (4 + Math.random() * 92).toFixed(1) + '%';
      p.style.animationDuration = (6.5 + Math.random() * 5.5).toFixed(2) + 's';
      p.style.animationDelay = (-Math.random() * 7).toFixed(2) + 's';
      p.style.setProperty('--dx', (Math.random() * 90 - 45).toFixed(0) + 'px');
      p.style.setProperty('--rot', (Math.random() * 420 - 180).toFixed(0) + 'deg');
      p.style.setProperty('--po', (0.55 + Math.random() * 0.35).toFixed(2));
      inner.style.opacity = (0.55 + Math.random() * 0.4).toFixed(2);
      petalsWrap.appendChild(p);
    }
  }
  function clearPetals() { if (petalsWrap) petalsWrap.innerHTML = ''; }

  /* ---------------- reveal paragraphs ---------------- */
  function revealAll(instant) {
    const ps = paras();
    ps.forEach(function (p, i) {
      if (instant) p.classList.add('in');
      else later(function () { p.classList.add('in'); }, 380 + i * 520);
    });
    if (paperClose()) {
      if (instant) paperClose().classList.add('in');
      else later(function () { paperClose().classList.add('in'); }, 380 + ps.length * 520 + 120);
    }
  }

  function openInstant() {
    clearTimers();
    env.classList.add('opening', 'peek', 'opened');
    stage.classList.add('open');
    state = 'open';
    env.setAttribute('aria-expanded', 'true');
    paper.setAttribute('aria-hidden', 'false');
    revealAll(true);
    spawnPetals();
    if (hint) hint.style.opacity = '0';
  }

  function openEnvelope() {
    if (state !== 'closed') return;
    state = 'opening';
    env.setAttribute('aria-expanded', 'true');
    if (PB.reduced()) { openInstant(); return; }
    env.classList.add('opening');
    // seal cracks → letter peeks out → flap folds → paper unfolds
    later(function () { env.classList.add('peek'); }, 420);
    later(function () { env.classList.add('opened'); }, 1050);
    later(function () {
      stage.classList.add('open');
      state = 'open';
      paper.setAttribute('aria-hidden', 'false');
      revealAll(false);
      spawnPetals();
    }, 1480);
    later(function () {
      // bring the paper comfortably into view under the fixed nav
      const r = paper.getBoundingClientRect();
      if (r.top < 70) window.scrollTo({ top: r.top + window.pageYOffset - 78, behavior: 'smooth' });
    }, 1700);
  }

  function closeLetter() {
    if (state !== 'open' && state !== 'opening') return;
    clearTimers();
    state = 'closing';
    stage.classList.remove('open');
    stage.classList.add('closing');
    clearPetals();
    env.setAttribute('aria-expanded', 'false');
    paper.setAttribute('aria-hidden', 'true');
    const finish = function () {
      stage.classList.remove('closing');
      env.classList.remove('opening', 'peek', 'opened');
      paras().forEach(function (p) { p.classList.remove('in'); });
      if (paperClose()) paperClose().classList.remove('in');
      state = 'closed';
      // move focus back to the envelope for keyboard users
      try { env.focus({ preventScroll: true }); } catch (e) { env.focus(); }
      const r = env.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.7) {
        window.scrollTo({ top: stage.getBoundingClientRect().top + window.pageYOffset - 120, behavior: PB.reduced() ? 'auto' : 'smooth' });
      }
    };
    if (PB.reduced()) finish(); else later(finish, 640);
  }

  env.addEventListener('click', openEnvelope);
  if (closeBtn) closeBtn.addEventListener('click', closeLetter);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (state === 'open' || state === 'opening')) closeLetter();
  });
  // subtle: if the mail arrives via keyboard, Enter/Space already triggers click on <button>
  PB.letter = { open: openEnvelope, close: closeLetter };
})();
