// Page chrome: reading progress, contents list, reveal on scroll, looping clips that only play while
// visible, the real-robot video gallery, the figure lightbox, and the BibTeX copy button.
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasObserver = 'IntersectionObserver' in window;
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // ---- Reading progress and contents list (scroll-spy) ----
  var bar = document.getElementById('progress');
  var links = $$('.side-nav a');
  var nav = document.querySelector('.side-nav');
  var hero = document.querySelector('.hero');
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    if (bar) bar.style.width = (max > 0 ? (100 * doc.scrollTop) / max : 0) + '%';
    var current = -1;
    sections.forEach(function (s, i) {
      if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) current = i;
    });
    links.forEach(function (a, i) { a.classList.toggle('on', i === current); });
    if (nav && hero) nav.classList.toggle('show', hero.getBoundingClientRect().bottom < window.innerHeight * 0.25);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // ---- Reveal on scroll ----
  var reveals = $$('.reveal');
  if (hasObserver && !reduceMotion) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { revealer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // ---- Muted clips: play like a GIF only while on screen ----
  // The markup keeps controls so the clips work without JavaScript; feature clips lose them here.
  var clips = $$('video.autoplay, video.feature-media, #gal-video');
  if (hasObserver && !reduceMotion) {
    var player = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        v.dataset.visible = e.isIntersecting ? '1' : '';
        if (e.isIntersecting) {
          var p = v.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.35 });
    clips.forEach(function (v) {
      if (v.classList.contains('feature-media') || v.closest('.hero-clip')) v.removeAttribute('controls');
      player.observe(v);
    });
  }

  // ---- Real-robot gallery ----
  var thumbs = $$('.gal-thumb');
  var gal = document.getElementById('gal-video');
  var badge = document.getElementById('gal-badge');
  var caption = document.getElementById('gal-caption');
  thumbs.forEach(function (t) {
    t.addEventListener('click', function () {
      if (!gal || t.getAttribute('aria-selected') === 'true') return;
      thumbs.forEach(function (o) { o.setAttribute('aria-selected', String(o === t)); });
      gal.poster = t.dataset.poster;
      gal.querySelector('source').src = t.dataset.src;
      gal.load();
      if (badge) badge.textContent = t.querySelector('span').textContent;
      if (caption) caption.textContent = t.dataset.title;
      if (!reduceMotion) {
        var p = gal.play();
        if (p && p.catch) p.catch(function () {});
      }
    });
  });

  // ---- Figures: open full size in a dialog (the links still work without JavaScript) ----
  var box = document.getElementById('lightbox');
  if (box && typeof box.showModal === 'function') {
    var big = box.querySelector('img');
    $$('.figure-link').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        var thumb = link.querySelector('img');
        big.src = link.getAttribute('href');
        big.alt = thumb ? thumb.alt : '';
        box.showModal();
      });
    });
    box.addEventListener('click', function () { box.close(); });   // a click anywhere closes it; Esc is built in
  }

  // ---- Copy BibTeX ----
  var copy = document.getElementById('copy-bibtex');
  var code = document.getElementById('bibtex-code');
  if (copy && code && navigator.clipboard) {
    var label = copy.querySelector('.copy-label');
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(code.textContent).then(function () {
        label.textContent = 'Copied';
        setTimeout(function () { label.textContent = 'Copy'; }, 1600);
      });
    });
  }
})();
