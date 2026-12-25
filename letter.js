/* Page 07: rope-untie, then a paced reader with previous/next, chapter list and progress. */
(function () {
  'use strict';

  var rope = document.getElementById('untie');
  var reader = document.getElementById('reader');
  var slides = Array.prototype.slice.call(document.querySelectorAll('[data-slide]'));
  if (!rope || !reader || !slides.length) return;

  var prev = document.getElementById('prev-slide');
  var next = document.getElementById('next-slide');
  var bar = document.getElementById('progress-bar');
  var count = document.getElementById('slide-count');
  var list = document.getElementById('chapter-list');
  var current = 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Build the chapter list from each slide's title.
  slides.forEach(function (slide, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = (i + 1) + '. ' + slide.getAttribute('data-title');
    b.setAttribute('aria-current', 'false');
    b.addEventListener('click', function () { show(i); });
    list.appendChild(b);
  });

  function show(i) {
    current = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach(function (slide, k) {
      slide.hidden = k !== current;
      if (k === current) {
        slide.style.animation = 'none';
        // Force reflow so the slide-in animation replays.
        void slide.offsetWidth;
        slide.style.animation = '';
      }
    });
    var buttons = list.querySelectorAll('button');
    buttons.forEach(function (b, k) { b.setAttribute('aria-current', String(k === current)); });
    bar.style.width = ((current + 1) / slides.length * 100).toFixed(1) + '%';
    count.textContent = (current + 1) + ' / ' + slides.length;
    prev.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    var top = reader.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }

  prev.addEventListener('click', function () { show(current - 1); });
  next.addEventListener('click', function () { show(current + 1); });

  document.addEventListener('keydown', function (e) {
    if (reader.hidden) return;
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });

  // Untie the rope once, then show the reader.
  rope.addEventListener('click', function () {
    if (rope.classList.contains('untied')) return;
    rope.classList.add('untied');
    rope.setAttribute('aria-expanded', 'true');
    rope.disabled = true;
    rope.querySelector('.label').textContent = 'Unfolding…';
    window.setTimeout(function () {
      reader.hidden = false;
      document.getElementById('rope-scene').hidden = true;
      show(0);
    }, reduce ? 0 : 1100);
  });

  show(0);
  reader.hidden = true;
})();
