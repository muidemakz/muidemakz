export function startButtonLoading(button, label) {
  if (!button) return () => {};
  const wasDisabled = button.disabled;
  const previousBusy = button.getAttribute('aria-busy');
  const previousLabel = button.getAttribute('aria-label');
  const original = label ? document.createDocumentFragment() : null;
  if (original) {
    original.append(...button.childNodes);
    button.textContent = label;
    button.setAttribute('aria-label', label);
  }
  const spinner = document.createElement('span');
  spinner.className = 'button-spinner';
  spinner.setAttribute('aria-hidden', 'true');
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  button.dataset.buttonLoading = '';
  button.append(spinner);
  return () => {
    spinner.remove();
    if (original) {
      button.replaceChildren(original);
      if (previousLabel === null) button.removeAttribute('aria-label');
      else button.setAttribute('aria-label', previousLabel);
    }
    delete button.dataset.buttonLoading;
    if (previousBusy === null) button.removeAttribute('aria-busy');
    else button.setAttribute('aria-busy', previousBusy);
    button.disabled = wasDisabled;
  };
}

export async function withActionProgress(button, label, work) {
  const stop = startButtonLoading(button, label);
  const visibleFor = new Promise(resolve => setTimeout(resolve, 420));
  try {
    return await work();
  } finally {
    await visibleFor;
    stop();
  }
}

const activeNotices = new WeakMap();
export function showActionNotice(message, {error=false, scope=document.body}={}) {
  activeNotices.get(scope)?.dismiss(true);
  const notice = document.createElement('div');
  notice.className = 'action-notice';
  if (error) notice.dataset.error = '';
  notice.setAttribute('role', 'status');
  scope.append(notice);
  notice.textContent = message;
  let removeTimer;
  const holdTimer = setTimeout(dismiss, error ? 5200 : 3600);
  const active = {dismiss};
  activeNotices.set(scope, active);

  function remove() {
    clearTimeout(removeTimer);
    notice.remove();
    if (activeNotices.get(scope) === active) activeNotices.delete(scope);
  }

  function dismiss(immediately=false) {
    clearTimeout(holdTimer);
    if (immediately || !notice.isConnected || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      remove();
      return;
    }
    notice.dataset.exiting = '';
    notice.addEventListener('animationend', remove, {once:true});
    removeTimer = setTimeout(remove, 240);
  }
}

export async function copyWithFeedback(button, value, {success, failure, scope, onFailure}={}) {
  try {
    await withActionProgress(button, 'Copying…', () => navigator.clipboard.writeText(value));
    showActionNotice(success || 'Copied.', {scope});
  } catch {
    onFailure?.();
    showActionNotice(failure || 'Could not copy. Try again.', {error:true, scope});
  }
}
