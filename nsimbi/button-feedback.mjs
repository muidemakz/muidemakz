export function startButtonLoading(button) {
  if (!button) return () => {};
  const wasDisabled = button.disabled;
  const previousBusy = button.getAttribute('aria-busy');
  const spinner = document.createElement('span');
  spinner.className = 'button-spinner';
  spinner.setAttribute('aria-hidden', 'true');
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  button.dataset.buttonLoading = '';
  button.append(spinner);
  return () => {
    spinner.remove();
    delete button.dataset.buttonLoading;
    if (previousBusy === null) button.removeAttribute('aria-busy');
    else button.setAttribute('aria-busy', previousBusy);
    button.disabled = wasDisabled;
  };
}
