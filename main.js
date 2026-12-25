/* Shared behaviour for every page. Written to degrade gracefully:
   if JavaScript or animation is unavailable, all content is still visible. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Scroll-triggered reveals (IntersectionObserver)
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Layered parallax (only elements marked data-depth; disabled for reduced motion)
  var depthEls = Array.prototype.slice.call(document.querySelectorAll('[data-depth]'));
  if (depthEls.length && !reduce) {
    var ticking = false;
    var isSmall = window.matchMedia('(max-width: 480px)').matches;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY;
        depthEls.forEach(function (el) {
          var d = parseFloat(el.getAttribute('data-depth')) || 0;
          if (isSmall) d = d * 0.5; // simplify on phones
          el.style.transform = 'translate3d(0,' + (y * d).toFixed(1) + 'px,0)';
        });
        ticking = false;
      });
    }, { passive: true });
  }

  // Soft page transition for internal .html links
  if (!reduce) {
    document.querySelectorAll('a[href$=".html"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        document.body.classList.add('leaving');
        window.setTimeout(function () { window.location.href = a.href; }, 280);
      });
    });
  }
})();
