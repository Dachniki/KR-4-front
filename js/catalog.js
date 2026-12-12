// Рендеринг каталога, поиск, фильтры, сортировка и пагинация.
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.querySelector('#products-grid');
  if (!grid || !Array.isArray(window.PRODUCTS)) return;

  const searchInput = document.querySelector('#product-search');
  const categorySelect = document.querySelector('#category-filter');
  const sortSelect = document.querySelector('#sort-filter');
  const availabilitySelect = document.querySelector('#availability-filter');
  const countElement = document.querySelector('#products-count');
  const emptyState = document.querySelector('#empty-state');
  const clearButton = document.querySelector('#clear-filters');
  const pagination = document.querySelector('#pagination');
  const pageSize = 6;
  let currentPage = 1;

  const formatPrice = value => new Intl.NumberFormat('ru-RU').format(value) + ' ₽';

  function createCard(product) {
    const article = document.createElement('article');
    article.classList.add('product-card');

    const image = document.createElement('img');
    image.classList.add('product-card__image');
    image.src = product.image;
    image.alt = product.title;
    image.loading = 'lazy';
    image.addEventListener('error', () => { image.hidden = true; });

    const content = document.createElement('div');
    content.classList.add('product-card__content');

    const category = document.createElement('span');
    category.classList.add('product-card__category');
    category.textContent = product.categoryName;

    const title = document.createElement('h3');
    title.classList.add('product-card__title');
    title.textContent = product.title;

    const description = document.createElement('p');
    description.classList.add('product-card__description');
    description.textContent = product.description;

    const rating = document.createElement('p');
    rating.classList.add('product-card__rating');
    rating.textContent = `★ ${product.rating.toFixed(1)} / 5`;

    const price = document.createElement('p');
    price.classList.add('product-card__price');
    price.textContent = formatPrice(product.price);

    const availability = document.createElement('span');
    availability.classList.add('availability');
    availability.classList.add(product.isAvailable ? 'availability--yes' : 'availability--no');
    availability.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';

    const actions = document.createElement('div');
    actions.classList.add('product-card__actions');
    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.classList.add('button', 'button--primary');
    addButton.textContent = 'В корзину';
    addButton.dataset.action = 'add-to-cart';
    addButton.dataset.productId = String(product.id);
    addButton.disabled = !product.isAvailable;

    const favoriteButton = document.createElement('button');
    favoriteButton.type = 'button';
    favoriteButton.classList.add('button', 'button--secondary', 'favorite-button');
    favoriteButton.dataset.action = 'favorite';
    favoriteButton.dataset.productId = String(product.id);
    const isFavorite = window.ShopCart?.getFavorites().includes(product.id);
    favoriteButton.textContent = isFavorite ? '♥ В избранном' : '♡ В избранное';
    favoriteButton.setAttribute('aria-pressed', String(Boolean(isFavorite)));

    actions.append(addButton, favoriteButton);
    content.append(category, title, description, rating, price, availability, actions);
    article.append(image, content);
    return article;
  }

  function getFilteredProducts() {
    const query = (searchInput?.value || '').trim().toLocaleLowerCase('ru');
    const category = categorySelect?.value || 'all';
    const availability = availabilitySelect?.value || 'all';
    const sort = sortSelect?.value || 'default';

    let result = window.PRODUCTS.filter(product => {
      const matchesName = product.title.toLocaleLowerCase('ru').includes(query);
      const matchesCategory = category === 'all' || product.category === category;
      const matchesAvailability = availability === 'all'
        || (availability === 'available' && product.isAvailable)
        || (availability === 'unavailable' && !product.isAvailable);
      return matchesName && matchesCategory && matchesAvailability;
    });

    if (sort === 'price-asc') result = [...result].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') result = [...result].sort((a, b) => b.price - a.price);
    if (sort === 'title') result = [...result].sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    return result;
  }

  function renderPagination(totalPages) {
    if (!pagination) return;
    pagination.replaceChildren();
    if (totalPages <= 1) return;
    for (let page = 1; page <= totalPages; page += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.classList.add('page-button');
      if (page === currentPage) button.classList.add('page-button--active');
      button.textContent = String(page);
      button.setAttribute('aria-label', `Страница ${page}`);
      button.addEventListener('click', () => { currentPage = page; render(); });
      pagination.append(button);
    }
  }

  function render() {
    const filtered = getFilteredProducts();
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    currentPage = Math.min(currentPage, totalPages);
    const start = (currentPage - 1) * pageSize;
    const visibleProducts = filtered.slice(start, start + pageSize);
    grid.replaceChildren();
    visibleProducts.forEach(product => grid.append(createCard(product)));
    if (countElement) countElement.textContent = `Найдено товаров: ${filtered.length}`;
    if (emptyState) emptyState.hidden = filtered.length !== 0;
    renderPagination(totalPages);
  }

  [searchInput, categorySelect, sortSelect, availabilitySelect].forEach(element => {
    if (!element) return;
    element.addEventListener(element === searchInput ? 'input' : 'change', () => {
      currentPage = 1;
      render();
    });
  });

  clearButton?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    if (categorySelect) categorySelect.value = 'all';
    if (sortSelect) sortSelect.value = 'default';
    if (availabilitySelect) availabilitySelect.value = 'all';
    currentPage = 1;
    render();
  });

  grid.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = Number(button.dataset.productId);
    if (button.dataset.action === 'add-to-cart') {
      const added = window.ShopCart?.add(id);
      if (added) {
        button.textContent = 'Добавлено ✓';
        window.setTimeout(() => { button.textContent = 'В корзину'; }, 1000);
      }
    }
    if (button.dataset.action === 'favorite') {
      const active = window.ShopCart?.toggleFavorite(id);
      button.textContent = active ? '♥ В избранном' : '♡ В избранное';
      button.setAttribute('aria-pressed', String(Boolean(active)));
    }
  });

  document.addEventListener('shop:statechange', render);
  render();
});
