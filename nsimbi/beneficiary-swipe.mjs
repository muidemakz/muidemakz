// Delegated so filtered and newly rendered recipients have the same behavior.
export function beneficiarySwipe(root) {
  let gesture = null, suppressClickUntil = 0;
  const width = 88;
  function settle(row, open) {
    row.classList.remove('is-dragging');
    row.classList.toggle('is-open', open);
    row.style.removeProperty('--beneficiary-drag');
    row.querySelector('.beneficiary-actions')?.setAttribute('aria-expanded', String(open));
    const remove = row.querySelector('.beneficiary-delete');
    if (remove) { remove.disabled = !open; remove.tabIndex = open ? 0 : -1; remove.setAttribute('aria-hidden', String(!open)); }
  }
  function toggle(row) {
    const open = !row.classList.contains('is-open');
    for (const other of root.querySelectorAll('.saved-beneficiary.is-open')) if (other !== row) settle(other, false);
    settle(row, open);
  }
  root.addEventListener('pointerdown', e => {
    const front = e.target.closest('.beneficiary-front');
    if (!front || e.button !== 0 || !e.isPrimary || e.target.closest('.beneficiary-actions')) return;
    const row = front.closest('.saved-beneficiary');
    gesture = { row, front, id: e.pointerId, x: e.clientX, y: e.clientY, open: row.classList.contains('is-open'), horizontal: false, offset: 0 };
  });
  root.addEventListener('pointermove', e => {
    const g = gesture;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      if (Math.abs(dy) >= Math.abs(dx)) { gesture = null; return; }
      g.horizontal = true;
      g.front.setPointerCapture(e.pointerId);
      g.row.classList.add('is-dragging');
    }
    e.preventDefault();
    g.offset = Math.max(-width, Math.min(0, (g.open ? -width : 0) + dx));
    g.row.style.setProperty('--beneficiary-drag', g.offset + 'px');
  }, { passive: false });
  function finish(e, cancelled) {
    const g = gesture;
    if (!g || e.pointerId !== g.id) return;
    gesture = null;
    if (g.horizontal) {
      suppressClickUntil = performance.now() + 350;
      for (const other of root.querySelectorAll('.saved-beneficiary.is-open')) if (other !== g.row) settle(other, false);
      settle(g.row, cancelled ? g.open : g.offset < -width * .4);
    }
  }
  root.addEventListener('pointerup', e => finish(e, false));
  root.addEventListener('pointercancel', e => finish(e, true));
  root.addEventListener('click', e => {
    if (performance.now() < suppressClickUntil && e.target.closest('.beneficiary-front')) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') for (const row of root.querySelectorAll('.saved-beneficiary.is-open')) { settle(row, false); row.querySelector('.beneficiary-actions')?.focus(); }
  });
  return { toggle };
}
