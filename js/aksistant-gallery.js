(() => {
  const view = document.querySelector('#aks-view');
  if (!view?.showModal) return;
  const art = view.querySelector('img');
  const links = [...document.querySelectorAll('.aks-zoom,.aks-sheet')];
  let current;
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    art.src = link.href;
    art.alt = link.querySelector('img').alt;
    view.querySelector('p').textContent = art.alt;
    if (!view.open) view.showModal();
  }
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(index);
  }));
  view.addEventListener('click', () => view.close());
  view.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
})();
