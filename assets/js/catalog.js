// ===== Каталог: показ карток, пошук, сортування =====
// Дані беремо зі змінної PRODUCTS (файл data/products.js)

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('catalog-grid');
  const countEl = document.getElementById('catalog-count');
  const emptyEl = document.getElementById('catalog-empty');
  const sortSelect = document.getElementById('sort-select');

  const query = (new URLSearchParams(location.search).get('q') || '').trim().toLowerCase();

  // Захист від вставки HTML у текст
  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const formatPrice = (value) => '$' + value.toFixed(2);

  // HTML однієї картки
  function renderCard(product, index) {
    const image = '../' + product.image;
    const oldPrice = product.oldPrice
      ? `<span class="card__old-price">${formatPrice(product.oldPrice)}</span>`
      : '';

    return `
      <article class="card" style="animation-delay: ${index * 40}ms">
        <a href="product.html?id=${product.id}" class="card__image">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(product.name)}" loading="lazy" onerror="this.remove()">
        </a>

        <div class="card__body">
          <h3 class="card__name"><a href="product.html?id=${product.id}">${escapeHtml(product.name)}</a></h3>

          <div class="rating">
            <span class="stars" style="--rating: ${product.rating}" aria-label="Рейтинг ${product.rating} з 5"></span>
            <span class="rating__value">${product.rating}</span>
          </div>

          <p class="card__desc">${escapeHtml(product.description)}</p>

          <div class="card__price">
            <span class="price">${formatPrice(product.price)}</span>
            ${oldPrice}
          </div>

          <button class="btn" type="button"
                  data-add-to-cart
                  data-id="${product.id}"
                  data-name="${escapeHtml(product.name)}"
                  data-price="${product.price}"
                  data-image="${escapeHtml(product.image)}">
            Додати до кошика
          </button>
        </div>
      </article>`;
  }

  // Сортування
  function sortProducts(list, mode) {
    const sorted = [...list];
    switch (mode) {
      case 'price-asc':  sorted.sort((a, b) => a.price - b.price); break;
      case 'price-desc': sorted.sort((a, b) => b.price - a.price); break;
      case 'rating':     sorted.sort((a, b) => b.rating - a.rating); break;
      case 'name':       sorted.sort((a, b) => a.name.localeCompare(b.name, 'uk')); break;
    }
    return sorted;
  }

  // Показати товари
  function render() {
    // Пошук за назвою, описом і виробником
    let list = PRODUCTS.filter((p) =>
      !query || `${p.name} ${p.description} ${p.manufacturer}`.toLowerCase().includes(query)
    );
    list = sortProducts(list, sortSelect.value);

    grid.innerHTML = list.map(renderCard).join('');
    emptyEl.hidden = list.length > 0;

    countEl.textContent = query
      ? `Результати за запитом «${query}»: ${list.length}`
      : `Товарів: ${list.length}`;
  }

  sortSelect.addEventListener('change', render);
  render();
});
