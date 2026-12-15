/* AP Labs: scroll reveal. Content stays visible unless this script runs,
   IntersectionObserver exists and the visitor has not asked for reduced motion. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  root.classList.add('motion');

  function start() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!items.length) return;

    // Stagger siblings that reveal together.
    items.forEach(function (el) {
      var i = 0, s = el.previousElementSibling;
      while (s) { if (s.classList.contains('reveal')) i++; s = s.previousElementSibling; }
      el.style.setProperty('--d', Math.min(i, 5) * 80 + 'ms');
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add('is-in');
        // Hand the element back to its own hover transitions once it has settled.
        setTimeout(function () {
          el.classList.remove('reveal', 'is-in');
          el.style.removeProperty('--d');
        }, 1400);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    items.forEach(function (el) { io.observe(el); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
