// Управление диалоговым окном товара/заявки.
document.addEventListener('DOMContentLoaded', () => {
  const dialog = document.querySelector('#order-dialog');
  const closeButton = document.querySelector('#close-order-dialog');
  if (!dialog) return;
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-order]');
    if (trigger && typeof dialog.showModal === 'function') dialog.showModal();
  });
  closeButton?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});
