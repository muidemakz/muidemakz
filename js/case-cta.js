/* "Work with me" block at the foot of every case study. One source, added to the end of the case content. */
(function () {
  if (document.querySelector('.case-hire')) return;
  var host = document.querySelector('.case-preview-content') || document.querySelector('main.case-main');
  if (!host) return;
  var s = document.createElement('section');
  s.className = 'case-section case-hire';
  s.id = 'work-with-me';
  s.innerHTML =
    '<div class="wrap"><div class="case-hire-card">' +
    '<div class="case-hire-copy"><p class="case-label">Work with me</p>' +
    '<h2 class="case-hire-title">Let&rsquo;s build something good.</h2></div>' +
    '<div class="case-hire-actions">' +
    '<a class="case-hire-btn case-hire-btn--main" href="mailto:muidemakz@gmail.com?subject=Working%20together" target="_top">Say hi &#9993;</a>' +
    '</div></div></div>';
  host.appendChild(s);
})();
