// Корзина и избранное с сохранением состояния в localStorage.
(function () {
  const CART_KEY = 'kr4-stone-shop-cart';
  const FAVORITES_KEY = 'kr4-stone-shop-favorites';

  function readArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (error) {
      console.warn('Не удалось прочитать сохранённые данные:', error);
      return [];
    }
  }

  let cart = readArray(CART_KEY);
  let favorites = readArray(FAVORITES_KEY);

  function save() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    document.dispatchEvent(new CustomEvent('shop:statechange'));
  }

  window.ShopCart = {
    getItems: () => [...cart],
    getFavorites: () => [...favorites],
    add(id) {
      const product = window.PRODUCTS?.find(item => item.id === Number(id));
      if (!product || !product.isAvailable) return false;
      const existing = cart.find(item => item.id === product.id);
      if (existing) existing.quantity += 1;
      else cart.push({ id: product.id, quantity: 1 });
      save();
      return true;
    },
    remove(id) {
      cart = cart.filter(item => item.id !== Number(id));
      save();
    },
    setQuantity(id, quantity) {
      const item = cart.find(entry => entry.id === Number(id));
      if (!item) return;
      if (!Number.isInteger(quantity) || quantity < 1) this.remove(id);
      else { item.quantity = Math.min(quantity, 99); save(); }
    },
    toggleFavorite(id) {
      const numericId = Number(id);
      favorites = favorites.includes(numericId)
        ? favorites.filter(item => item !== numericId)
        : [...favorites, numericId];
      save();
      return favorites.includes(numericId);
    },
    count() { return cart.reduce((sum, item) => sum + item.quantity, 0); },
    total() {
      return cart.reduce((sum, item) => {
        const product = window.PRODUCTS?.find(entry => entry.id === item.id);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0);
    }
  };
})();

document.addEventListener('DOMContentLoaded', () => {
  const cartContainer = document.querySelector('#cart-items');
  const favoritesContainer = document.querySelector('#favorites-list');
  if (!cartContainer && !favoritesContainer) return;
  const totalElement = document.querySelector('#cart-total');
  const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';

  function renderCart() {
    if (cartContainer) {
      cartContainer.replaceChildren();
      const items = window.ShopCart.getItems();
      if (items.length === 0) {
        const empty = document.createElement('p');
        empty.classList.add('empty-cart');
        empty.textContent = 'Корзина пока пуста. Добавьте товары из каталога.';
        cartContainer.append(empty);
      }
      items.forEach(item => {
        const product = window.PRODUCTS.find(entry => entry.id === item.id);
        if (!product) return;
        const row = document.createElement('article');
        row.classList.add('cart-row');
        const title = document.createElement('h3');
        title.textContent = product.title;
        const price = document.createElement('p');
        price.textContent = `${money(product.price)} × ${item.quantity}`;
        const quantity = document.createElement('input');
        quantity.type = 'number'; quantity.min = '1'; quantity.max = '99'; quantity.value = String(item.quantity);
        quantity.setAttribute('aria-label', `Количество: ${product.title}`);
        quantity.classList.add('quantity-input');
        quantity.addEventListener('change', () => window.ShopCart.setQuantity(product.id, Number(quantity.value)));
        const remove = document.createElement('button');
        remove.type = 'button'; remove.classList.add('button', 'button--secondary'); remove.textContent = 'Удалить';
        remove.addEventListener('click', () => window.ShopCart.remove(product.id));
        row.append(title, price, quantity, remove);
        cartContainer.append(row);
      });
    }
    if (totalElement) totalElement.textContent = `Итого: ${money(window.ShopCart.total())}`;
    if (favoritesContainer) {
      favoritesContainer.replaceChildren();
      const favoriteIds = window.ShopCart.getFavorites();
      if (favoriteIds.length === 0) {
        const empty = document.createElement('p'); empty.textContent = 'В избранном пока нет товаров.'; favoritesContainer.append(empty);
      }
      favoriteIds.forEach(id => {
        const product = window.PRODUCTS.find(entry => entry.id === id);
        if (!product) return;
        const item = document.createElement('p');
        item.classList.add('favorite-item');
        item.textContent = `${product.title} — ${money(product.price)}`;
        const remove = document.createElement('button');
        remove.type = 'button'; remove.classList.add('button', 'button--secondary'); remove.textContent = 'Убрать';
        remove.addEventListener('click', () => window.ShopCart.toggleFavorite(id));
        item.append(remove); favoritesContainer.append(item);
      });
    }
  }
  renderCart();
  document.addEventListener('shop:statechange', renderCart);
});
