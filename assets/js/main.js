/* ═══════════════════════════════════════════════════════════
   FORMULA UNU DRIVING SCHOOL — main.js
   Vanilla JS. No dependencies.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── 1. PRELOADER ─────────────────────────────────────── */
  var preloader = $('#preloader');
  function dismissPreloader() {
    if (!preloader || preloader.classList.contains('is-done')) return;
    preloader.classList.add('is-done');
    setTimeout(function () { preloader.remove(); }, 700);
  }
  window.addEventListener('load', function () { setTimeout(dismissPreloader, reduced ? 0 : 700); });
  setTimeout(dismissPreloader, 3200); // hard failsafe

  /* ─── 2. YEAR ──────────────────────────────────────────── */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ─── 3. STICKY HEADER + SCROLL PROGRESS + BACK TO TOP ─── */
  var header = $('#header');
  var fill   = $('#scrollbarFill');
  var toTop  = $('#toTop');

  function onScroll() {
    var y   = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('is-stuck', y > 12);
    if (fill)   fill.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (toTop)  toTop.classList.toggle('is-on', y > 700);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ─── 4. MOBILE NAV ────────────────────────────────────── */
  var burger = $('#burger');
  var nav    = $('#nav');
  function closeNav() {
    if (!nav) return;
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('is-locked', open);
    });
    $$('.nav__link, .nav__cta a', nav).forEach(function (a) {
      a.addEventListener('click', closeNav);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ─── 5. SCROLL REVEAL ─────────────────────────────────── */
  var revealables = $$('.reveal, .reveal-scale');
  if (!('IntersectionObserver' in window) || reduced) {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealIO = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var d = parseInt(en.target.dataset.delay || '0', 10);
        setTimeout(function () { en.target.classList.add('is-in'); }, d);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealables.forEach(function (el) { revealIO.observe(el); });
  }

  /* ─── 6. COUNT-UP STATS ────────────────────────────────── */
  function countUp(el) {
    var target   = parseFloat(el.dataset.count);
    var decimals = parseInt(el.dataset.decimals || '0', 10);
    var suffix   = el.dataset.suffix || '';
    var dur      = 1500;
    var t0       = null;

    if (reduced) {
      el.textContent = target.toLocaleString('en-GB', {
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      }) + suffix;
      return;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = val.toLocaleString('en-GB', {
        minimumFractionDigits: decimals, maximumFractionDigits: decimals
      }) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countUp(en.target);
        obs.unobserve(en.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countIO.observe(el); });
  } else {
    counters.forEach(countUp);
  }

  /* ─── 7. HERO GAUGE ────────────────────────────────────── */
  var gauge = $('#gaugeFill');
  if (gauge) {
    var C = 2 * Math.PI * 50; // r = 50
    gauge.style.strokeDasharray = C;
    gauge.style.strokeDashoffset = C;
    setTimeout(function () { gauge.style.strokeDashoffset = C * (1 - 0.96); }, 900);
  }

  /* ─── 8. SIGNATURE STROKE ──────────────────────────────── */
  var sig = $('.signature');
  if (sig && 'IntersectionObserver' in window) {
    var sigIO = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        obs.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    sigIO.observe(sig);
  } else if (sig) {
    sig.classList.add('is-in');
  }

  /* ─── 9. SERVICE TABS ──────────────────────────────────── */
  var tabsRoot = $('[data-tabs]');
  if (tabsRoot) {
    var tabBtns = $$('.tabs__btn', tabsRoot);
    var panes   = $$('.pane', tabsRoot);
    var ink     = $('.tabs__ink', tabsRoot);

    function moveInk(btn) {
      if (!ink || !btn) return;
      ink.style.width = btn.offsetWidth + 'px';
      ink.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
    }
    function selectTab(btn) {
      tabBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      panes.forEach(function (p) {
        var on = p.dataset.pane === btn.dataset.tab;
        p.classList.toggle('is-active', on);
        if (on) { p.removeAttribute('hidden'); } else { p.setAttribute('hidden', ''); }
      });
      moveInk(btn);
    }
    tabBtns.forEach(function (b) {
      b.addEventListener('click', function () { selectTab(b); });
    });
    tabsRoot.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = tabBtns.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var next = tabBtns[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length];
      next.focus();
      selectTab(next);
    });
    // Position the indicator once fonts have settled, and on resize.
    var initInk = function () { moveInk($('.tabs__btn.is-active', tabsRoot)); };
    initInk();
    window.addEventListener('resize', initInk);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(initInk);
    setTimeout(initInk, 400);
  }

  /* ─── 10. PRICING SWITCH ───────────────────────────────── */
  var switchRoot = $('.switch');
  if (switchRoot) {
    var swBtns = $$('.switch__btn', switchRoot);
    var swInk  = $('.switch__ink', switchRoot);

    function moveSwInk(btn) {
      if (!swInk || !btn) return;
      swInk.style.width = btn.offsetWidth + 'px';
      swInk.style.transform = 'translateX(' + (btn.offsetLeft - 5) + 'px)';
    }
    function setPricing(mode) {
      $$('[data-' + mode + ']').forEach(function (el) {
        var v = el.dataset[mode];
        if (v === undefined) return;
        if (el.classList.contains('plan__num')) {
          // animate the number swap
          el.style.transition = 'opacity .18s ease, transform .18s ease';
          el.style.opacity = '0';
          el.style.transform = 'translateY(-6px)';
          setTimeout(function () {
            el.textContent = v;
            el.style.opacity = '1';
            el.style.transform = 'none';
          }, 180);
        } else {
          el.textContent = v;
        }
      });
    }
    swBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        swBtns.forEach(function (x) {
          var on = x === b;
          x.classList.toggle('is-active', on);
          x.setAttribute('aria-selected', String(on));
        });
        moveSwInk(b);
        setPricing(b.dataset.price);
      });
    });
    var initSw = function () { moveSwInk($('.switch__btn.is-active', switchRoot)); };
    initSw();
    window.addEventListener('resize', initSw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(initSw);
    setTimeout(initSw, 400);
  }

  /* ─── 11. CAROUSELS (drag + autoplay + dots) ───────────── */
  function Carousel(root, opts) {
    opts = opts || {};
    var track = $('[data-track]', root);
    var slides = Array.prototype.slice.call(track.children);
    var dotsBox = $('[data-dots]', root);
    var index = 0;
    var perView = 1;
    var maxIndex = 0;
    var autoplayId = null;

    function measure() {
      var slideW = slides[0].getBoundingClientRect().width;
      var trackW = track.getBoundingClientRect().width;
      var gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || '0') || 0;
      perView = Math.max(1, Math.round((trackW + gap) / (slideW + gap)));
      maxIndex = Math.max(0, slides.length - perView);
      if (index > maxIndex) index = maxIndex;
      return { slideW: slideW, gap: gap };
    }

    function apply(animate) {
      var m = measure();
      track.style.transition = animate === false ? 'none' : '';
      track.style.transform = 'translate3d(' + (-index * (m.slideW + m.gap)) + 'px,0,0)';
      renderDots();
      updateNav();
    }

    function renderDots() {
      if (!dotsBox) return;
      var count = maxIndex + 1;
      if (dotsBox.children.length !== count) {
        dotsBox.innerHTML = '';
        for (var i = 0; i < count; i++) {
          var b = document.createElement('button');
          b.type = 'button';
          b.setAttribute('aria-label', 'Go to slide ' + (i + 1));
          (function (n) { b.addEventListener('click', function () { go(n); }); })(i);
          dotsBox.appendChild(b);
        }
      }
      Array.prototype.forEach.call(dotsBox.children, function (b, i) {
        b.classList.toggle('is-active', i === index);
      });
    }

    function updateNav() {
      if (opts.prev) opts.prev.disabled = index <= 0;
      if (opts.next) opts.next.disabled = index >= maxIndex;
    }

    function go(n) {
      index = Math.max(0, Math.min(n, maxIndex));
      apply();
    }
    function next() { go(index >= maxIndex ? 0 : index + 1); }
    function prev() { go(index <= 0 ? maxIndex : index - 1); }

    if (opts.prev) opts.prev.addEventListener('click', function () { prev(); restart(); });
    if (opts.next) opts.next.addEventListener('click', function () { next(); restart(); });

    /* drag / swipe */
    var startX = 0, curX = 0, dragging = false, baseOffset = 0;
    function pointerDown(e) {
      dragging = true;
      startX = curX = (e.touches ? e.touches[0].clientX : e.clientX);
      var m = measure();
      baseOffset = -index * (m.slideW + m.gap);
      track.classList.add('is-drag');
      stop();
    }
    function pointerMove(e) {
      if (!dragging) return;
      curX = (e.touches ? e.touches[0].clientX : e.clientX);
      track.style.transform = 'translate3d(' + (baseOffset + (curX - startX)) + 'px,0,0)';
    }
    function pointerUp() {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-drag');
      var delta = curX - startX;
      if (Math.abs(delta) > 60) { delta < 0 ? next() : prev(); } else { apply(); }
      restart();
    }
    track.addEventListener('mousedown', pointerDown);
    track.addEventListener('touchstart', pointerDown, { passive: true });
    window.addEventListener('mousemove', pointerMove);
    window.addEventListener('touchmove', pointerMove, { passive: true });
    window.addEventListener('mouseup', pointerUp);
    window.addEventListener('touchend', pointerUp);
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });

    /* autoplay */
    function start() {
      if (reduced || !opts.autoplay) return;
      stop();
      autoplayId = setInterval(next, opts.autoplay);
    }
    function stop() { if (autoplayId) { clearInterval(autoplayId); autoplayId = null; } }
    function restart() { stop(); start(); }

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);

    var rz;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () { apply(false); }, 120);
    });

    apply(false);
    start();
    return { go: go, next: next, prev: prev };
  }

  var storiesRoot = $('[data-carousel="stories"]');
  if (storiesRoot) {
    Carousel(storiesRoot, {
      prev: $('[data-story-prev]'),
      next: $('[data-story-next]'),
      autoplay: 7000
    });
  }
  var reviewsRoot = $('[data-carousel="reviews"]');
  if (reviewsRoot) {
    Carousel(reviewsRoot, {
      prev: $('[data-reviews-prev]'),
      next: $('[data-reviews-next]'),
      autoplay: 5500
    });
  }

  /* ─── 12. ACCORDION ────────────────────────────────────── */
  var acc = $('[data-acc]');
  if (acc) {
    $$('.acc__item', acc).forEach(function (item) {
      var q = $('.acc__q', item);
      q.addEventListener('click', function () {
        var open = item.classList.contains('is-open');
        $$('.acc__item', acc).forEach(function (other) {
          other.classList.remove('is-open');
          $('.acc__q', other).setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          item.classList.add('is-open');
          q.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ─── 13. SCROLLSPY ────────────────────────────────────── */
  var spyLinks = $$('.nav__link');
  var spyTargets = spyLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (spyTargets.length && 'IntersectionObserver' in window) {
    var spyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        spyLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyTargets.forEach(function (t) { spyIO.observe(t); });
  }

  /* ─── 14. CUSTOM CURSOR ────────────────────────────────── */
  var cursor = $('#cursor');
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (cursor && fine && !reduced) {
    var cx = 0, cy = 0, rx = 0, ry = 0;
    var dot  = $('.cursor__dot', cursor);
    var ring = $('.cursor__ring', cursor);

    window.addEventListener('mousemove', function (e) {
      cx = e.clientX; cy = e.clientY;
      cursor.classList.add('is-on');
      dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
    });
    (function loop() {
      rx += (cx - rx) * 0.16;
      ry += (cy - ry) * 0.16;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();

    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('a, button, [data-tilt], .chip, .gal__cell, input, select, textarea');
      cursor.classList.toggle('is-hover', !!t);
    });
    document.addEventListener('mouseleave', function () { cursor.classList.remove('is-on'); });
  }

  /* ─── 15. MAGNETIC BUTTONS ─────────────────────────────── */
  if (fine && !reduced) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var mx = e.clientX - r.left - r.width / 2;
        var my = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + mx * 0.16 + 'px,' + (my * 0.24 - 2) + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ─── 16. 3D TILT CARDS ────────────────────────────────── */
  if (fine && !reduced) {
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform =
          'perspective(900px) rotateY(' + (px * 6) + 'deg) rotateX(' + (-py * 6) + 'deg) translateY(-4px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ─── 17. HERO PARALLAX ────────────────────────────────── */
  if (fine && !reduced) {
    var pxEls = $$('[data-parallax]');
    var hero = $('.hero');
    if (hero && pxEls.length) {
      hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        pxEls.forEach(function (el) {
          var s = parseFloat(el.dataset.parallax) || 10;
          el.style.transform = 'translate3d(' + (nx * s) + 'px,' + (ny * s) + 'px,0)';
        });
      });
      hero.addEventListener('mouseleave', function () {
        pxEls.forEach(function (el) { el.style.transform = ''; });
      });
    }
  }

  /* ─── 18. BOOKING FORM ─────────────────────────────────── */
  var form = $('#bookingForm');
  if (form) {
    var okBox = $('#formOk');

    function setError(input, msg) {
      var field = input.closest('.field');
      if (!field) return;
      var err = $('[data-err]', field);
      field.classList.toggle('is-bad', !!msg);
      if (err) err.textContent = msg || '';
    }

    function validate() {
      var ok = true;

      var name = $('#f-name');
      if (!name.value.trim() || name.value.trim().length < 2) {
        setError(name, 'Please tell us your name.'); ok = false;
      } else setError(name, '');

      var phone = $('#f-phone');
      var digits = phone.value.replace(/[^\d]/g, '');
      if (digits.length < 10) {
        setError(phone, 'Enter a valid UK phone number.'); ok = false;
      } else setError(phone, '');

      var email = $('#f-email');
      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
        setError(email, 'That email address looks incomplete.'); ok = false;
      } else setError(email, '');

      var area = $('#f-area');
      if (!area.value) { setError(area, 'Pick the area you want lessons in.'); ok = false; }
      else setError(area, '');

      return ok;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var bad = $('.field.is-bad input, .field.is-bad select', form);
        if (bad) bad.focus();
        return;
      }
      var btn = $('button[type="submit"]', form);
      var label = $('span', btn);
      var original = label.textContent;
      label.textContent = 'Sending…';
      btn.disabled = true;

      // No backend on a static host — swap this block for your form endpoint
      // (Formspree / Netlify Forms / Vercel serverless) when you go live.
      setTimeout(function () {
        form.reset();
        btn.disabled = false;
        label.textContent = original;
        if (okBox) {
          okBox.hidden = false;
          okBox.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
        }
      }, 900);
    });

    $$('input, select, textarea', form).forEach(function (el) {
      el.addEventListener('input', function () { setError(el, ''); });
      el.addEventListener('change', function () { setError(el, ''); });
    });
  }

  /* ─── 19. LAZY IMAGE FADE-IN ───────────────────────────── */
  $$('img[loading="lazy"]').forEach(function (img) {
    if (img.complete) return;
    img.style.opacity = '0';
    img.style.transition = 'opacity .6s ease';
    img.addEventListener('load', function () { img.style.opacity = '1'; });
    img.addEventListener('error', function () { img.style.opacity = '1'; });
  });
})();
