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
    '<h2 class="case-hire-title">Have a product that needs this kind of thinking?</h2>' +
    '<p class="case-hire-text">I design fintech and B2B products end to end, from research to shipped, and lead design teams when needed.</p></div>' +
    '<div class="case-hire-actions">' +
    '<a class="case-hire-btn case-hire-btn--main" href="mailto:muidemakz@gmail.com?subject=Working%20together" target="_top">Say hi &#9993;</a>' +
    '<a class="case-hire-btn" href="Excellent_Makanju_Resume_2026.pdf" target="_blank" rel="noopener">Resume</a>' +
    '<a class="case-hire-btn" href="https://www.linkedin.com/in/makanju-excellent-211b0a44/" target="_blank" rel="noopener">LinkedIn</a>' +
    '</div></div></div>';
  host.appendChild(s);
})();
