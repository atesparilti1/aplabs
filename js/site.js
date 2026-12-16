/* AP Labs: motion layer.
   Nothing here is required to read the site. The .motion class is added only when
   IntersectionObserver exists and the visitor has not asked for reduced motion,
   so without this script every element stays in its final, visible state. */
(function () {
  var root = document.documentElement;
  var mm = window.matchMedia ? function (q) { return window.matchMedia(q).matches; } : function () { return false; };
  if (mm('(prefers-reduced-motion: reduce)') || !('IntersectionObserver' in window)) return;
  root.classList.add('motion');

  var raf = window.requestAnimationFrame
    ? function (fn) { return window.requestAnimationFrame(fn); }
    : function (fn) { return setTimeout(fn, 16); };

  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* Scroll reveal, with a stagger for siblings that appear together. */
  function reveal() {
    var items = all('.reveal');
    if (!items.length) return;

    items.forEach(function (el) {
      var i = 0, s = el.previousElementSibling;
      while (s) { if (s.classList.contains('reveal')) i++; s = s.previousElementSibling; }
      el.style.setProperty('--d', Math.min(i, 5) * 90 + 'ms');
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add('is-in');
        // Once settled, hand the element back to its own hover transitions.
        setTimeout(function () {
          el.classList.remove('reveal', 'is-in');
          el.style.removeProperty('--d');
        }, 1600);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    items.forEach(function (el) { io.observe(el); });
  }

  /* Scroll linked effects: top progress bar and the self drawing process line. */
  function scrollFx() {
    var bar = document.querySelector('.progress');
    var procs = all('.process').map(function (el) { return { el: el, steps: all('li', el) }; });
    if (!bar && !procs.length) return;
    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight || root.clientHeight;
      if (bar) {
        var max = root.scrollHeight - vh;
        var y = window.pageYOffset || root.scrollTop || 0;
        bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0).toFixed(4) + ')';
      }
      var vertical = mm('(max-width: 860px)');
      procs.forEach(function (proc) {
        var el = proc.el;
        var r = el.getBoundingClientRect();
        var size = vertical ? el.offsetHeight : el.offsetWidth;
        if (!size) return;
        var p = vertical
          ? clamp((vh * 0.72 - r.top) / r.height)
          : clamp((vh * 0.86 - r.top) / (vh * 0.42));
        el.style.setProperty('--p', p.toFixed(4));
        proc.steps.forEach(function (li) {
          var pos = (vertical ? li.offsetTop : li.offsetLeft) / size;
          li.classList.toggle('is-on', p >= 1 || p > pos + 0.03);
        });
      });
    }

    function request() {
      if (ticking) return;
      ticking = true;
      raf(update);
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    window.addEventListener('load', request);
    update();
  }

  /* Soft spotlight that follows the cursor on capability cards. */
  function spotlight() {
    if (!mm('(hover: hover) and (pointer: fine)')) return;
    all('.spot').forEach(function (card) {
      var glow = document.createElement('span');
      glow.className = 'spot-glow';
      glow.setAttribute('aria-hidden', 'true');
      card.appendChild(glow);
      var x = 0, y = 0, queued = false;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        x = e.clientX - r.left;
        y = e.clientY - r.top;
        if (queued) return;
        queued = true;
        raf(function () {
          queued = false;
          glow.style.setProperty('--mx', x.toFixed(1) + 'px');
          glow.style.setProperty('--my', y.toFixed(1) + 'px');
        });
      });
    });
  }

  function start() { reveal(); scrollFx(); spotlight(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
