/* Page 02: live counter, The Little Shore interactions and wave audio. */
(function () {
  'use strict';

  // ---------- Live friendship counter ----------
  // 26 June 2025, 6:49 PM IST (UTC+5:30) = 13:19 UTC
  var START = Date.UTC(2025, 5, 26, 13, 19, 0);
  var counterEls = {
    days: document.getElementById('c-days'),
    hours: document.getElementById('c-hours'),
    minutes: document.getElementById('c-minutes'),
    seconds: document.getElementById('c-seconds')
  };

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function updateCounter() {
    var total = Math.max(0, Math.floor((Date.now() - START) / 1000));
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total % 86400) / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;
    var values = { days: String(days), hours: pad(hours), minutes: pad(minutes), seconds: pad(seconds) };
    Object.keys(values).forEach(function (k) {
      var el = counterEls[k];
      if (el && el.textContent !== values[k]) {
        el.textContent = values[k];
        el.classList.add('tick');
        window.setTimeout(function () { el.classList.remove('tick'); }, 300);
      }
    });
  }

  if (counterEls.days) {
    updateCounter();
    var counterTimer = window.setInterval(updateCounter, 1000);
    window.addEventListener('pagehide', function () { window.clearInterval(counterTimer); });
  }

  // ---------- Sit by the shore ----------
  var sitBtn = document.getElementById('btn-sit');
  var sitMsg = document.getElementById('sit-message');
  if (sitBtn && sitMsg) {
    sitMsg.innerHTML =
      '<p>Bauni, if today has been heavy, you can put it down here for a little while. You don\'t have to explain yourself to me or make it sound smaller than it is. ' +
      'Nothing you feel is too much to tell me, and nothing you keep to yourself makes you any less loved. ' +
      'Sit with the sound of the water and breathe for a bit. When you feel ready, I\'ll be right here, probably with a silly joke that you\'ll pretend not to find funny.</p>' +
      '<p class="sig" style="margin-top:0.5rem">— Aryan</p>';
    sitBtn.addEventListener('click', function () {
      var open = sitMsg.hasAttribute('hidden');
      if (open) {
        sitMsg.removeAttribute('hidden');
        sitMsg.classList.add('show');
      } else {
        sitMsg.setAttribute('hidden', '');
        sitMsg.classList.remove('show');
      }
      sitBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // ---------- Messages carried by the waves (15 unique messages) ----------
  var messages = [
    "You're allowed to have a bad day without it meaning anything about who you are. I'll still be here, probably with a dumb joke ready.",
    "Your laugh is one of my favourite sounds, and I don't say that nearly enough.",
    "If I had to describe you in three things, they would be skies, flowers and beaches, plus a little stubbornness that I secretly love.",
    "I still think about all the silly arguments we've had. I wouldn't trade a single one of them.",
    "Mommy, my chuhi, bacha, and all the rest: every nickname we've given each other is a little room in our friendship, and I enjoy visiting every one.",
    "Distance changes how we talk, but it has never changed how I think of you.",
    "You don't have to be the strong one all the time. You can hand that job to me for a while.",
    "I'm proud of you, even on the days when you're too tired to hear it from me.",
    "Let's keep finding small things to be silly about. Those are often the best parts of our friendship.",
    "You're allowed to take up space in conversations, and in my life. You always have been.",
    "If the sky is pink somewhere tonight, I hope it reminds you to look up and smile.",
    "Some of my best moments are the ones where I realise I want to tell you something right away.",
    "I can't imagine a version of this friendship I'd rather have than the one we've built together.",
    "Thank you for listening to my long messages, my short messages and every message in between.",
    "Be gentle with yourself, Bauni. I'm trying to be gentler with myself too, and I'd like to learn it alongside you."
  ];

  var waveBtn = document.getElementById('btn-wave');
  var waveMsg = document.getElementById('wave-message');
  var lastIndex = -1;
  if (waveBtn && waveMsg) {
    waveBtn.addEventListener('click', function () {
      var i;
      do { i = Math.floor(Math.random() * messages.length); } while (i === lastIndex && messages.length > 1);
      lastIndex = i;
      waveMsg.classList.remove('show');
      window.requestAnimationFrame(function () {
        waveMsg.textContent = messages[i];
        waveMsg.classList.add('show');
      });
    });
  }

  // ---------- Leave a little flower ----------
  var flowerBtn = document.getElementById('btn-flower');
  var sea = document.getElementById('sea');
  var flowerGlyphs = ['✿', '❀', '✾', '❁'];
  if (flowerBtn && sea) {
    flowerBtn.addEventListener('click', function () {
      var f = document.createElement('span');
      f.className = 'sea-flower';
      f.textContent = flowerGlyphs[Math.floor(Math.random() * flowerGlyphs.length)];
      f.style.top = (18 + Math.random() * 60).toFixed(0) + '%';
      sea.appendChild(f);
      window.setTimeout(function () { f.remove(); }, 6500);
    });
  }

  // ---------- Stay a little longer ----------
  var stayBtn = document.getElementById('btn-stay');
  var stayMsg = document.getElementById('stay-message');
  if (stayBtn && stayMsg) {
    stayBtn.addEventListener('click', function () {
      var hidden = stayMsg.hasAttribute('hidden');
      if (hidden) stayMsg.removeAttribute('hidden'); else stayMsg.setAttribute('hidden', '');
      stayBtn.setAttribute('aria-expanded', String(hidden));
    });
  }

  // ---------- Wave audio (synthesised brown noise with a slow swell) ----------
  // No recording is bundled. This generates a continuous wave-like sound with the
  // Web Audio API, so nothing has to be downloaded or licensed. To use a real beach
  // recording instead, see README.md.
  var toggleBtn = document.getElementById('audio-toggle');
  var muteBtn = document.getElementById('audio-mute');
  var volumeInput = document.getElementById('audio-volume');
  var status = document.getElementById('audio-status');
  var indicator = document.getElementById('sound-indicator');

  var ctx = null;
  var master = null;
  var userVolume = 0.6;
  var muted = false;
  var playing = false;

  function setStatus(text) { if (status) status.textContent = text; }

  function buildAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    var seconds = 6;
    var length = ctx.sampleRate * seconds;
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    var last = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
    // Fade the ends so the loop seam is soft.
    var fade = Math.floor(ctx.sampleRate * 0.25);
    for (var j = 0; j < fade; j++) {
      var g = j / fade;
      data[j] *= g;
      data[length - 1 - j] *= g;
    }
    var source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    var lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 900;

    var swell = ctx.createGain();
    swell.gain.value = 0.5;

    // Slow LFO makes the sound rise and fall like waves arriving and leaving.
    var lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    var lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.35;
    lfo.connect(lfoDepth);
    lfoDepth.connect(swell.gain);

    master = ctx.createGain();
    master.gain.value = muted ? 0 : userVolume;

    source.connect(lowpass);
    lowpass.connect(swell);
    swell.connect(master);
    master.connect(ctx.destination);

    source.start();
    lfo.start();
    return true;
  }

  function setPlaying(on) {
    playing = on;
    if (toggleBtn) {
      toggleBtn.textContent = on ? 'Pause the waves' : 'Play the waves';
      toggleBtn.setAttribute('aria-pressed', String(on));
    }
    if (indicator) indicator.classList.toggle('on', on);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      if (!ctx) {
        if (!buildAudio()) { setStatus('Audio is not supported here'); return; }
      }
      if (playing) {
        ctx.suspend();
        setPlaying(false);
        setStatus('Paused');
      } else {
        ctx.resume();
        setPlaying(true);
        setStatus(muted ? 'Playing (muted)' : 'Playing gentle waves');
      }
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', function () {
      muted = !muted;
      muteBtn.textContent = muted ? 'Unmute' : 'Mute';
      muteBtn.setAttribute('aria-pressed', String(muted));
      if (master) master.gain.setTargetAtTime(muted ? 0 : userVolume, ctx.currentTime, 0.05);
      if (playing) setStatus(muted ? 'Playing (muted)' : 'Playing gentle waves');
    });
  }

  if (volumeInput) {
    volumeInput.addEventListener('input', function () {
      userVolume = Number(volumeInput.value) / 100;
      if (master && !muted) master.gain.setTargetAtTime(userVolume, ctx.currentTime, 0.05);
    });
  }

  // Pause audio if the visitor leaves the page, so nothing keeps playing in the background.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && ctx && playing) {
      ctx.suspend();
      setPlaying(false);
      setStatus('Paused');
    }
  });
})();
