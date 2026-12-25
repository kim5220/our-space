/* Page 01: builds ~100 botanical SVG flowers and petals, and the folded note. */
(function () {
  'use strict';

  var field = document.getElementById('garden-field');
  if (field) {
    // Each entry is one variety: petal count, colours, petal length and a radius.
    var varieties = [
      { name: 'Rose', p: 8, c: '#d9a0a0', m: '#b87c7c', r: 14 },
      { name: 'Tulip', p: 3, c: '#e6b8b0', m: '#c99a8e', r: 12 },
      { name: 'Daisy', p: 12, c: '#fbf7f0', m: '#c9a86a', r: 12 },
      { name: 'Sunflower', p: 14, c: '#e4c47a', m: '#7a5a3a', r: 16 },
      { name: 'Jasmine', p: 6, c: '#f7f2e6', m: '#e9d9a6', r: 9 },
      { name: 'Lily', p: 6, c: '#f0e6ee', m: '#c9a86a', r: 13 },
      { name: 'Orchid', p: 5, c: '#d7bcd6', m: '#f5e6f0', r: 12 },
      { name: 'Lavender', p: 5, c: '#b7a6c9', m: '#8f7fa6', r: 8 },
      { name: 'Peony', p: 10, c: '#e8b4bc', m: '#d28d98', r: 15 },
      { name: 'Cherry blossom', p: 5, c: '#f2d2d6', m: '#d9a0a8', r: 11 },
      { name: 'Marigold', p: 11, c: '#e9b75e', m: '#b9832f', r: 14 },
      { name: 'Hydrangea', p: 7, c: '#a9c8d1', m: '#7fa3b0', r: 13 },
      { name: "Baby's breath", p: 9, c: '#fbf7f0', m: '#e6d5b8', r: 8 },
      { name: 'Forget-me-not', p: 5, c: '#9fb8d6', m: '#e6d5b8', r: 7 },
      { name: 'Cosmos', p: 8, c: '#e7a7b5', m: '#c9a86a', r: 13 },
      { name: 'Poppy', p: 4, c: '#d98b7a', m: '#4a3a32', r: 14 },
      { name: 'Camellia', p: 10, c: '#f0d6d2', m: '#d9b0a8', r: 14 },
      { name: 'Daffodil', p: 6, c: '#f0dc8c', m: '#c9a86a', r: 13 },
      { name: 'Carnation', p: 12, c: '#e0a6a6', m: '#c28a8a', r: 12 },
      { name: 'Wisteria', p: 5, c: '#c0b0d6', m: '#9d8cbf', r: 9 }
    ];

    // Deterministic pseudo-random so the garden looks the same on each visit.
    var seed = 26;
    function rnd() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }

    function flowerSVG(v) {
      var parts = [];
      for (var i = 0; i < v.p; i++) {
        var angle = (360 / v.p) * i;
        parts.push(
          '<ellipse cx="0" cy="-' + (v.r * 0.55).toFixed(1) + '" rx="' + (v.r * 0.38).toFixed(1) +
          '" ry="' + (v.r * 0.6).toFixed(1) + '" fill="' + v.c + '" transform="rotate(' + angle.toFixed(1) + ')"/>'
        );
      }
      parts.push('<circle r="' + (v.r * 0.18).toFixed(1) + '" fill="' + v.m + '"/>');
      return '<svg viewBox="-' + v.r + ' -' + v.r + ' ' + (v.r * 2) + ' ' + (v.r * 2) + '" aria-hidden="true" focusable="false">' +
        parts.join('') + '</svg>';
    }

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < 100; i++) {
      var v = varieties[i % varieties.length];
      var el = document.createElement('div');
      el.className = 'flower' + (i % 3 === 0 ? ' far' : '');
      el.innerHTML = flowerSVG(v);
      el.style.left = (rnd() * 100).toFixed(1) + '%';
      el.style.top = (rnd() * 100).toFixed(1) + '%';
      el.style.setProperty('--size', (26 + rnd() * 46).toFixed(0) + 'px');
      el.style.setProperty('--dur', (9 + rnd() * 10).toFixed(1) + 's');
      el.style.setProperty('--delay', (-rnd() * 12).toFixed(1) + 's');
      el.style.setProperty('--dx', ((rnd() - 0.5) * 30).toFixed(0) + 'px');
      el.style.setProperty('--rot', ((rnd() - 0.5) * 40).toFixed(0) + 'deg');
      el.setAttribute('title', v.name);
      fragment.appendChild(el);
    }
    for (var j = 0; j < 14; j++) {
      var petal = document.createElement('span');
      petal.className = 'petal';
      petal.style.left = (rnd() * 100).toFixed(1) + '%';
      petal.style.setProperty('--dur', (14 + rnd() * 10).toFixed(1) + 's');
      petal.style.setProperty('--delay', (-rnd() * 20).toFixed(1) + 's');
      fragment.appendChild(petal);
    }
    field.appendChild(fragment);
  }

  // Folded note: reveal on first tap of the button, then offer the next page.
  var openBtn = document.getElementById('open-note');
  var note = document.getElementById('note');
  if (openBtn && note) {
    openBtn.addEventListener('click', function () {
      var isClosed = note.classList.contains('is-closed');
      if (isClosed) {
        note.classList.remove('is-closed');
        note.classList.add('is-open');
        note.removeAttribute('aria-hidden');
        openBtn.setAttribute('aria-expanded', 'true');
        openBtn.textContent = 'Read the note again';
        note.setAttribute('tabindex', '-1');
        note.focus();
      } else {
        note.classList.add('is-closed');
        note.classList.remove('is-open');
        note.setAttribute('aria-hidden', 'true');
        openBtn.setAttribute('aria-expanded', 'false');
        openBtn.textContent = 'Tap here to move to the next page →';
      }
    });
    note.classList.add('is-closed');
    note.setAttribute('aria-hidden', 'true');
  }
})();
