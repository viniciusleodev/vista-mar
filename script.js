(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Ano do copyright */
  var ano = d.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* Cabeçalho: fio inferior ao rolar */
  var hdr = d.querySelector('.hdr');
  function onScroll() { hdr.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Menu mobile */
  var btn = d.querySelector('.menu-btn'), nav = d.getElementById('menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  btn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); btn.focus(); }
  });
  window.matchMedia('(min-width:1081px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });

  /* Destaque do link ativo no menu */
  var links = [].slice.call(d.querySelectorAll('.nav ul a'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || !map[en.target.id]) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        map[en.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = d.getElementById(id); if (s) spy.observe(s); });
  }

  /* Revelação suave ao rolar */
  var items = [].slice.call(d.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Paralaxe leve na foto do mar */
  var sea = d.querySelector('.sea'), seaImg = d.querySelector('.sea__img');
  if (sea && seaImg && !reduce) {
    var tick = false;
    var update = function () {
      var r = sea.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom > 0 && r.top < vh) {
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        seaImg.style.transform = 'translate3d(0,' + Math.max(-12, Math.min(12, p * -28)).toFixed(1) + 'px,0) scale(1.06)';
      }
      tick = false;
    };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* Lightbox */
  var lb = d.querySelector('.lb'), lbImg = lb.querySelector('.lb__img'), lbCap = lb.querySelector('.lb__cap'), lbCount = lb.querySelector('.lb__count');
  var bClose = lb.querySelector('.lb__close'), bPrev = lb.querySelector('.lb__prev'), bNext = lb.querySelector('.lb__next');
  var group = [], idx = 0, lastFocus = null;

  function show(i) {
    idx = (i + group.length) % group.length;
    var b = group[idx], img = b.querySelector('img');
    lbImg.classList.remove('is-in');
    lbImg.onload = function () { lbImg.classList.add('is-in'); };
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = b.getAttribute('data-caption') || '';
    lbCount.textContent = group.length > 1 ? (idx + 1) + ' / ' + group.length : '';
    bPrev.style.display = bNext.style.display = group.length > 1 ? '' : 'none';
    if (lbImg.complete) lbImg.classList.add('is-in');
  }
  function open(b) {
    group = [].slice.call(d.querySelectorAll('[data-lb="' + b.getAttribute('data-lb') + '"]'));
    lastFocus = d.activeElement;
    show(group.indexOf(b));
    lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false');
    root.classList.add('lb-open');
    bClose.focus();
  }
  function close() {
    lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true');
    root.classList.remove('lb-open');
    if (lastFocus) lastFocus.focus();
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lb]');
    if (b) { open(b); return; }
    if (lb.classList.contains('is-open') && e.target === lb) close();
  });
  bClose.addEventListener('click', close);
  bPrev.addEventListener('click', function () { show(idx - 1); });
  bNext.addEventListener('click', function () { show(idx + 1); });
  d.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(idx - 1);
    else if (e.key === 'ArrowRight') show(idx + 1);
    else if (e.key === 'Tab') {
      var f = [bClose, bPrev, bNext].filter(function (x) { return x.style.display !== 'none'; });
      var i = f.indexOf(d.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();