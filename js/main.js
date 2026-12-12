// Общие функции: переключение темы, обновление счётчика корзины и меню.
document.addEventListener('DOMContentLoaded', () => {
  const themeButton = document.querySelector('#theme-toggle');
  const cartCount = document.querySelectorAll('[data-cart-count]');
  const savedTheme = localStorage.getItem('kr4-stone-shop-theme');
  if (savedTheme === 'dark') document.body.classList.add('theme-dark');

  function updateCartCounter() {
    const count = window.ShopCart?.count() ?? 0;
    cartCount.forEach(element => { element.textContent = String(count); });
  }

  updateCartCounter();
  document.addEventListener('shop:statechange', updateCartCounter);
  themeButton?.addEventListener('click', () => {
    document.body.classList.toggle('theme-dark');
    const theme = document.body.classList.contains('theme-dark') ? 'dark' : 'light';
    localStorage.setItem('kr4-stone-shop-theme', theme);
    themeButton.textContent = theme === 'dark' ? '☀ Светлая тема' : '☾ Тёмная тема';
  });
  if (themeButton && document.body.classList.contains('theme-dark')) themeButton.textContent = '☀ Светлая тема';
});
