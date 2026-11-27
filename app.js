/* Gautam Siddharth Kashyap · portfolio interactions */
(function () {
  'use strict';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  $('#year').textContent = new Date().getFullYear();

  /* ---------------------------------------------------- theme */
  var themeBtn = $('#theme-btn');
  function syncThemeLabel() {
    var t = document.documentElement.getAttribute('data-theme');
    $('.theme-label', themeBtn).textContent = t === 'night' ? 'Day' : 'Night';
    document.querySelector('meta[name="theme-color"]').setAttribute('content', t === 'night' ? '#0b1230' : '#f6b98a');
  }
  themeBtn.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'night' ? 'day' : 'night';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('gsk-theme', next);
    syncThemeLabel();
  });
  syncThemeLabel();

  /* ---------------------------------------------------- parallax */
  var hero = $('.hero');
  var layers = $$('.scene [data-depth]');
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    var raf = null;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5;
      var dy = (e.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        layers.forEach(function (l) {
          var d = parseFloat(l.getAttribute('data-depth'));
          l.style.transform = 'translate(' + (-dx * d * 28).toFixed(1) + 'px,' + (-dy * d * 12).toFixed(1) + 'px)';
        });
      });
    });
    hero.addEventListener('pointerleave', function () { layers.forEach(function (l) { l.style.transform = ''; }); });
  }
  if (reduceMotion) { var svg = $('.scene'); if (svg.pauseAnimations) svg.pauseAnimations(); }

  // Keep every journey pin in view: on narrower screens show more sky
  // instead of cropping the left (New Delhi) and right (Sydney) edges.
  // On phones, where even that can't fit, pan the scene to the active pin.
  var scene = $('.scene');
  var focusX = 800, shownX = null, panRaf = null;
  function sceneBox() {
    var a = hero.clientWidth / hero.clientHeight;
    var h = Math.min(1600, Math.max(1060, 1400 / a));
    var w = Math.min(1600, h * a);
    var x = Math.max(0, Math.min(1600 - w, focusX - w / 2));
    return { x: x, y: 900 - h, w: w, h: h };
  }
  function applyBox(x, b) { scene.setAttribute('viewBox', x.toFixed(1) + ' ' + b.y.toFixed(0) + ' ' + b.w.toFixed(1) + ' ' + b.h.toFixed(0)); }
  function fitScene(animate) {
    var b = sceneBox();
    if (!animate || shownX === null || reduceMotion) { shownX = b.x; applyBox(b.x, b); return; }
    var from = shownX, to = b.x, t0 = performance.now();
    cancelAnimationFrame(panRaf);
    (function step(t) {
      var k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
      shownX = from + (to - from) * e; applyBox(shownX, b);
      if (k < 1) panRaf = requestAnimationFrame(step);
    })(t0);
  }
  fitScene(false);
  window.addEventListener('resize', function () { fitScene(false); });

  /* ---------------------------------------------------- journey pins + tour */
  var STOPS = [
    { x: 180, y: 600, label: 'Jamia Hamdard', when: '2018 – 2023', title: 'BSc & MCA, Jamia Hamdard, New Delhi',
      body: 'First in my BSc class. Theses on vehicle routing with roulette-wheel PSO and on training neural networks with metaheuristics.' },
    { x: 560, y: 588, label: 'Univ. of Stirling', when: '2021 – 2023 · remote', title: 'Research Assistant, University of Stirling',
      body: 'Two years on metaheuristics and machine learning: a Soft Computing paper, three book chapters and an arXiv report.' },
    { x: 395, y: 566, label: 'IIIT Delhi', when: '2023 – 2024', title: 'Research Assistant, IIIT Delhi',
      body: 'Audio deepfake analysis with pre-trained speech models, leading to Interspeech and NAACL Findings 2024 papers.' },
    { x: 830, y: 570, label: 'Microsoft · Tech Mahindra', when: '2024 · remote', title: 'Research Assistant, Microsoft & Tech Mahindra',
      body: 'MLOps review, LLM applications beyond NLP, and audio deepfake detection with PTMs, CNNs and GANs.' },
    { x: 1250, y: 632, label: 'Macquarie University', when: '2025 – 2028', title: 'PhD, Macquarie University, Sydney',
      body: 'Aligning LLMs with human preferences and values (HHH), with papers at EMNLP, ACL, EACL and the Web Conference.' },
    { x: 1400, y: 478, label: 'Google PhD Fellow', when: '2026', title: '2026 Google PhD Fellowship in NLP', star: true,
      body: 'Recognised by Google for research on LLM alignment, the same year as Outstanding Reviewer at EMNLP and Top Reviewer at NeurIPS.' }
  ];
  var NS = 'http://www.w3.org/2000/svg';
  var pinsG = $('#pins');
  var card = $('#pin-card');
  var tourIndex = -1, tourTimer = null;

  STOPS.forEach(function (s, i) {
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'pin' + (s.star ? ' is-star' : ''));
    g.setAttribute('transform', 'translate(' + s.x + ' ' + s.y + ')');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', s.title + ', ' + s.when);
    g.innerHTML =
      '<circle class="pin-ring" r="14"/>' +
      (s.star
        ? '<path class="pin-dot" d="M0 -13 L3.8 -4 L13 -4 L5.6 2 L8.4 11 L0 5.6 L-8.4 11 L-5.6 2 L-13 -4 L-3.8 -4 Z"/>'
        : '<circle class="pin-dot" r="8"/>') +
      '<g class="pin-label" transform="translate(0 -24)"><rect rx="12" ry="12" height="44"/>' +
      '<text class="pin-name" y="-18" text-anchor="middle">' + esc(s.label) + '</text>' +
      '<text class="pin-year" y="-2" text-anchor="middle">' + esc(s.when.split(' · ')[0]) + '</text></g>';
    pinsG.appendChild(g);
    var label = $('.pin-label', g), rect = $('rect', label);
    var w = Math.max($('.pin-name', g).getComputedTextLength(), $('.pin-year', g).getComputedTextLength()) + 28;
    rect.setAttribute('width', w); rect.setAttribute('x', -w / 2); rect.setAttribute('y', -38);
    g.addEventListener('click', function () { stopTour(); showStop(i, false); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stopTour(); showStop(i, false); } });
  });

  function showStop(i, touring) {
    var s = STOPS[i];
    focusX = s.x; fitScene(true);
    $$('.pin', pinsG).forEach(function (p, j) { p.classList.toggle('is-active', j === i); });
    $('.pin-card-when', card).textContent = s.when;
    $('.pin-card-title', card).textContent = s.title;
    $('.pin-card-body', card).textContent = s.body;
    var nav = $('.pin-card-nav', card);
    nav.hidden = !touring;
    $('.pin-card-step', card).textContent = (i + 1) + ' / ' + STOPS.length;
    card.hidden = false;
    card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
  }
  function hideCard() { card.hidden = true; $$('.pin', pinsG).forEach(function (p) { p.classList.remove('is-active'); }); }
  function startTour() {
    tourIndex = 0; showStop(0, true);
    $('#tour-btn').lastChild.textContent = 'Stop tour';
    scheduleNext();
  }
  function scheduleNext() {
    clearTimeout(tourTimer);
    if (reduceMotion) return;
    tourTimer = setTimeout(function () { if (tourIndex < STOPS.length - 1) { tourIndex++; showStop(tourIndex, true); scheduleNext(); } }, 6500);
  }
  function stopTour() { clearTimeout(tourTimer); tourIndex = -1; $('#tour-btn').lastChild.textContent = 'Take the tour'; }
  $('#tour-btn').addEventListener('click', function () { if (tourIndex >= 0) { stopTour(); hideCard(); } else { window.scrollTo({ top: 0 }); startTour(); } });
  $('.tour-next', card).addEventListener('click', function () { if (tourIndex < STOPS.length - 1) { tourIndex++; showStop(tourIndex, true); scheduleNext(); } });
  $('.tour-prev', card).addEventListener('click', function () { if (tourIndex > 0) { tourIndex--; showStop(tourIndex, true); scheduleNext(); } });
  $('.pin-card-close', card).addEventListener('click', function () { stopTour(); hideCard(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) { stopTour(); hideCard(); } });

  /* ---------------------------------------------------- dock scroll-spy */
  var dockLinks = $$('.dock a[href^="#"]');
  var spyTargets = dockLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        dockLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  spyTargets.forEach(function (t) { spy.observe(t); });

  /* ---------------------------------------------------- reveal on scroll */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var rv = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.timeline li, .job, .interest, .awards li, .two-col > div, .scholar-card').forEach(function (el) { el.classList.add('reveal'); rv.observe(el); });
  }

  /* ---------------------------------------------------- CV link */
  var cv = $('#cv-link');
  fetch('cv.pdf', { method: 'HEAD' }).then(function (r) {
    if (!r.ok) throw 0;
  }).catch(function () {
    cv.href = 'https://scholar.google.com/citations?user=p8cdsVoAAAAJ';
    cv.textContent = 'Scholar ↗';
  });

})();
