/* Home feed for index.html (desktop). The tiles used to repeat endlessly; now they are one short list that ends.
   This only switches on the one-screen layout (the tiles scroll inside the window, the page itself does not)
   and lets the wheel over the rail scroll the tiles too. Phones use the normal page scroll. */
(function () {
  var feed = document.querySelector('.tiles');
  if (!feed || !window.matchMedia) return;

  var wide = window.matchMedia('(min-width: 861px)');
  var rail = document.querySelector('.rail');
  var root = document.documentElement;

  function enable() { root.classList.toggle('loop', wide.matches); }

  feed.setAttribute('tabindex', '0');
  feed.setAttribute('role', 'region');
  feed.setAttribute('aria-label', 'Selected work');

  /* Wheel over the rail scrolls the tiles too, since the page itself no longer scrolls. */
  if (rail) {
    rail.addEventListener('wheel', function (e) {
      if (!root.classList.contains('loop')) return;
      feed.scrollTop += e.deltaY;
      e.preventDefault();
    }, { passive: false });
  }

  if (wide.addEventListener) wide.addEventListener('change', enable);
  else wide.addListener(enable);

  enable();
})();
