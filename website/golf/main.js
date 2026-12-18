// Golf & Games Classic page: sponsorship filters and active nav link.
(function () {
  var chips = document.querySelectorAll('.chip'), cards = document.querySelectorAll('.sp');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      c.classList.add('on'); c.setAttribute('aria-pressed', 'true');
      var f = c.dataset.f;
      cards.forEach(function (k) {
        var show = f === 'all' || (f === 'u5000' ? Number(k.dataset.price) < 5000 : k.dataset.kind === f);
        k.hidden = !show;
      });
    });
  });
  var links = document.querySelectorAll('.nav-links a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { io.observe(s); });
  }
})();
