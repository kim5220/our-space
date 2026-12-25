/* Page 08: envelope grid, letter dialog, opened-state tracking and random pick. */
(function () {
  'use strict';

  var letters = window.ARCHIVE_LETTERS || [];
  var grid = document.getElementById('env-grid');
  var dialog = document.getElementById('letter-dialog');
  var dialogNum = document.getElementById('dialog-num');
  var dialogTitle = document.getElementById('dialog-title');
  var dialogBody = document.getElementById('dialog-body');
  var closeBtn = document.getElementById('dialog-close');
  var randomBtn = document.getElementById('random-letter');
  var countEl = document.getElementById('archive-count');
  if (!grid || !dialog || !letters.length) return;

  var opened = {};
  var buttons = [];
  var lastTrigger = null;

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function updateCount() {
    var n = Object.keys(opened).length;
    countEl.textContent = n + ' of ' + letters.length + ' opened';
  }

  function openLetter(index, trigger) {
    var letter = letters[index];
    lastTrigger = trigger || null;
    opened[index] = true;
    if (buttons[index]) buttons[index].classList.add('opened');
    updateCount();

    dialogNum.textContent = 'Letter ' + pad(index + 1) + ' of ' + letters.length;
    dialogTitle.textContent = letter.title;
    dialogBody.innerHTML = '';
    letter.paras.forEach(function (text) {
      var p = document.createElement('p');
      p.textContent = text;
      dialogBody.appendChild(p);
    });

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    dialog.querySelector('.sheet').scrollTop = 0;
    closeBtn.focus();
  }

  function closeLetter() {
    if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
    if (lastTrigger) lastTrigger.focus();
  }

  // Build the envelopes
  letters.forEach(function (letter, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mini-env';
    b.setAttribute('aria-label', 'Letter ' + pad(i + 1) + ': ' + letter.title);
    b.innerHTML =
      '<span class="num">LETTER ' + pad(i + 1) + '</span>' +
      '<span class="ttl"></span>' +
      '<span class="seal-dot" aria-hidden="true"></span>';
    b.querySelector('.ttl').textContent = letter.title;
    b.addEventListener('click', function () { openLetter(i, b); });
    b.style.transitionDelay = (i % 3) * 0.08 + 's';
    grid.appendChild(b);
    buttons.push(b);
  });

  randomBtn.addEventListener('click', function () {
    var i = Math.floor(Math.random() * letters.length);
    openLetter(i, randomBtn);
  });

  closeBtn.addEventListener('click', closeLetter);
  dialog.addEventListener('click', function (e) {
    // Clicking the backdrop (outside the sheet) closes the letter.
    if (e.target === dialog) closeLetter();
  });
  dialog.addEventListener('close', function () {
    if (lastTrigger) lastTrigger.focus();
  });

  updateCount();
})();
