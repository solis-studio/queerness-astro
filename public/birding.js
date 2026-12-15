document.documentElement.classList.add('js');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  var seen = new IntersectionObserver(function (list) {
    list.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
      var n = e.target, wait = Math.min(i, 3) * 40;
      seen.unobserve(n); n.style.setProperty('--d', wait + 'ms'); n.classList.add('popped');
      setTimeout(function () { n.classList.remove('pop', 'popped'); }, wait + 350);
    });
  }, { threshold: 0 });
  document.querySelectorAll('.trip, .camp .big, .camp .day, .me img, .rail, .bx details').forEach(function (n) { n.classList.add('pop'); seen.observe(n); });
}
addEventListener('scroll', function () {
  document.querySelectorAll('.bx details[open]').forEach(function (b) {
    var r = b.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= innerHeight) b.open = false;
  });
}, { passive: true });
