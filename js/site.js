// The page works without this file. Nothing is saved or sent.
(function () {
  'use strict';
  var root = document.currentScript.src.replace(/js\/site\.js.*$/, '');

  // iPhone, iPad and computer visitors are told that the app is only for Android.
  var agent = navigator.userAgent;
  var note = document.getElementById('device');
  // iPads say that they are a Mac, but a Mac has no touch screen.
  var isApplePhone = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  if (note && (isApplePhone || !/Android/.test(agent))) {
    note.querySelector('span').textContent = isApplePhone ? note.dataset.iphone : note.dataset.computer;
    note.querySelector('b').hidden = isApplePhone;
    note.hidden = false;
  }

  // The phone at the top: each tap turns it off, and on again with the next wallpaper.
  var phone = document.getElementById('phone');
  if (phone) {
    var WALLS = 6, OFF_MS = 260, shown = 1, waiting = 0;
    var picture = phone.querySelector('img');
    var still = matchMedia('(prefers-reduced-motion: reduce)');
    var load = function (number) { var image = new Image(); image.src = root + 'img/wall-' + number + '.webp'; return image; };
    var next = load(2);
    document.getElementById('hint').hidden = false;
    phone.addEventListener('click', function () {
      shown = shown % WALLS + 1;
      var source = root + 'img/wall-' + shown + '.webp';
      next = load(shown % WALLS + 1);
      clearTimeout(waiting); // a quick second tap simply goes on to the one after
      if (still.matches) { picture.src = source; return; }
      phone.classList.add('off', 'pressed');
      waiting = setTimeout(function () { picture.src = source; phone.classList.remove('off', 'pressed'); }, OFF_MS);
    });
  }

  var copy = document.getElementById('copy');
  if (copy && navigator.clipboard) {
    var label = copy.textContent;
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(document.getElementById('hash').textContent).then(function () {
        copy.textContent = copy.dataset.done;
        setTimeout(function () { copy.textContent = label; }, 1600);
      });
    });
  }
})();
