// ===== Сторінка знижок =====
// Показуємо товари з PRODUCTS, у яких є oldPrice (стара ціна), від найбільшої знижки

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('sale-grid');
  const countEl = document.getElementById('sale-count');
  const emptyEl = document.getElementById('sale-empty');
  const maxEl = document.getElementById('sale-max');

  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatPrice = (value) => '$' + value.toFixed(2);

  // Знижка у відсотках і сума економії
  const percentOff = (p) => Math.round((1 - p.price / p.oldPrice) * 100);
  const saved = (p) => p.oldPrice - p.price;

  // Лише товари зі зниженою ціною, найбільша знижка першою
  const sale = PRODUCTS
    .filter((p) => p.oldPrice && p.oldPrice > p.price)
    .sort((a, b) => percentOff(b) - percentOff(a));

  function renderCard(product, index) {
    return `
      <article class="card" style="animation-delay: ${index * 40}ms">
        <a href="product.html?id=${product.id}" class="card__image">
          <span class="card__discount">−${percentOff(product)}%</span>
          <img src="../${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" onerror="this.remove()">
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
            <span class="card__old-price">${formatPrice(product.oldPrice)}</span>
          </div>
          <p class="card__save">Ви збережете ${formatPrice(saved(product))} (${percentOff(product)}%)</p>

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

  grid.innerHTML = sale.map(renderCard).join('');
  emptyEl.hidden = sale.length > 0;
  countEl.textContent = sale.length ? `Товарів зі знижкою: ${sale.length}` : '';
  maxEl.textContent = sale.length ? `до −${percentOff(sale[0])}%` : '';
  maxEl.hidden = sale.length === 0;
});
