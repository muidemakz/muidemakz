(() => {
  const dialog = document.querySelector('#ls-view');
  if (!dialog?.showModal) return;
  const links = [...document.querySelectorAll('.ls-open')];
  const image = dialog.querySelector('img');
  let current;
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    dialog.querySelector('p').textContent = image.alt;
    if (!dialog.open) dialog.showModal();
  }
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(index);
  }));
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('button')) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') show(current + 1);
    if (event.key === 'ArrowLeft') show(current - 1);
  });
})();
