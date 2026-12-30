// The page works without this file. Nothing is saved or sent.
(function () {
  'use strict';
  var root = document.currentScript.src.replace(/js\/site\.js.*$/, '');
  var each = function (selector, act) { Array.prototype.forEach.call(document.querySelectorAll(selector), act); };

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
    var picture = phone.querySelector('img'), before = document.getElementById('before'), after = document.getElementById('after');
    var still = matchMedia('(prefers-reduced-motion: reduce)');
    var address = function (number) { return root + 'img/wall-' + ((number - 1 + WALLS) % WALLS + 1) + '.webp'; };
    var load = function (number) { var image = new Image(); image.src = address(number); return image; };
    var next = load(3);
    var show = function () { picture.src = address(shown); before.src = address(shown - 1); after.src = address(shown + 1); };
    document.getElementById('hint').hidden = false;
    phone.addEventListener('click', function () {
      shown = shown % WALLS + 1;
      next = load(shown + 2);
      clearTimeout(waiting); // a quick second tap simply goes on to the one after
      if (still.matches) { show(); return; }
      phone.classList.add('off', 'pressed');
      waiting = setTimeout(function () { show(); phone.classList.remove('off', 'pressed'); }, OFF_MS);
    });
  }

  // Large screens: one phone stays in place and shows the screen that belongs to the text beside it.
  var tour = document.getElementById('tour');
  if (tour && window.IntersectionObserver) {
    var wide = matchMedia('(min-width: 900px) and (min-height: 600px)');
    var parts = Array.prototype.slice.call(tour.querySelectorAll('.shot-card')), screens = [];
    var go = function (index) {
      parts.forEach(function (part, i) { part.classList.toggle('now', i === index); });
      screens.forEach(function (screen, i) { screen.classList.toggle('on', i === index); screen.classList.toggle('past', i < index); });
    };
    var arrange = function () {
      if (wide.matches && !screens.length) {
        var pin = document.createElement('div'), frame = document.createElement('div');
        pin.className = 'pin'; frame.className = 'pin-phone'; pin.appendChild(frame);
        screens = parts.map(function (part) { return frame.appendChild(part.querySelector('picture').cloneNode(true)); });
        tour.querySelector('.cards').appendChild(pin);
        go(0);
        var middle = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) { if (entry.isIntersecting) go(parts.indexOf(entry.target)); });
        }, { rootMargin: '-50% 0px -50% 0px' });
        parts.forEach(function (part) { middle.observe(part); });
      }
      tour.classList.toggle('pinned', wide.matches);
    };
    arrange();
    wide.addEventListener('change', arrange);
  }

  // What is below the screen rises into place when it is reached.
  if (window.IntersectionObserver) {
    var arrive = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        entry.target.classList.remove('wait');
        arrive.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    each('section > h2, .aside, .tile, .night > *, .get > *, .steps li, .news article', function (item) {
      item.classList.add('rise');
      if (item.getBoundingClientRect().top > innerHeight) { item.classList.add('wait'); arrive.observe(item); }
    });
  }

  // Older browsers without popovers: the tips are at the end of the page.
  if (!('popover' in HTMLElement.prototype)) {
    each('[popovertarget]', function (button) {
      button.addEventListener('click', function () { document.getElementById('tip').scrollIntoView(); });
    });
  }

  // The app leads to #tip, which opens the tips right away.
  var tip = document.getElementById('tip');
  if (tip && tip.showPopover && location.hash === '#tip') tip.showPopover();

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
