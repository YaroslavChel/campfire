// ===== Сторінка товару =====
// Товар беремо з PRODUCTS за адресою product.html?id=3
// Відгуки: приклади з REVIEWS + ті, що додав користувач (localStorage)

document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('product-root');
  const missingEl = document.getElementById('product-missing');
  const crumbName = document.getElementById('crumb-name');

  const id = Number(new URLSearchParams(location.search).get('id'));
  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    missingEl.hidden = false;
    crumbName.textContent = 'Не знайдено';
    return;
  }

  document.title = `${product.name} — CAMPFIRE`;
  crumbName.textContent = product.name;

  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatPrice = (value) => '$' + value.toFixed(2);

  // ----- Відгуки -----
  const REVIEWS_KEY = 'campfire-reviews';

  function getUserReviews() {
    try {
      return JSON.parse(localStorage.getItem(REVIEWS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function getReviews() {
    return [...getUserReviews(), ...REVIEWS]
      .filter((r) => r.productId === product.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  function renderReviews() {
    const list = getReviews();
    const box = document.getElementById('reviews-list');
    document.getElementById('reviews-count').textContent = list.length ? `(${list.length})` : '';

    box.innerHTML = list.length
      ? list.map((r) => `
          <article class="review">
            <div class="review__top">
              <span class="review__author">${escapeHtml(r.author)}</span>
              <span class="review__date">${escapeHtml(r.date)}</span>
            </div>
            <span class="stars" style="--rating: ${r.rating}" aria-label="Оцінка ${r.rating} з 5"></span>
            <p>${escapeHtml(r.text)}</p>
          </article>`).join('')
      : '<p class="reviews__empty">Відгуків поки немає. Станьте першим!</p>';
  }

  // ----- Розмітка товару -----
  const oldPrice = product.oldPrice
    ? `<span class="product__old-price">${formatPrice(product.oldPrice)}</span>
       <span class="product__discount">−${Math.round((1 - product.price / product.oldPrice) * 100)}%</span>`
    : '';

  root.innerHTML = `
    <section class="product">
      <div class="product__image">
        <img src="../${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" onerror="this.remove()">
      </div>

      <div class="product__info">
        <h1 class="product__name">${escapeHtml(product.name)}</h1>

        <div class="rating">
          <span class="stars" style="--rating: ${product.rating}" aria-label="Рейтинг ${product.rating} з 5"></span>
          <span class="rating__value">${product.rating}</span>
        </div>

        <div class="product__price">
          <span class="price">${formatPrice(product.price)}</span>
          ${oldPrice}
        </div>

        <p class="product__desc">${escapeHtml(product.description)}</p>
        <p class="product__maker">Виробник: <strong>${escapeHtml(product.manufacturer)}</strong></p>

        <div class="product__buy">
          <div class="qty">
            <button type="button" id="qty-minus" aria-label="Менше">−</button>
            <output id="qty-value">1</output>
            <button type="button" id="qty-plus" aria-label="Більше">+</button>
          </div>
          <button class="btn" type="button" id="add-btn">Додати до кошика</button>
        </div>
      </div>
    </section>

    <section class="reviews">
      <div class="reviews__head">
        <h2 class="section-title">Відгуки <span id="reviews-count"></span></h2>
      </div>
      <div class="reviews__list" id="reviews-list"></div>

      <form class="review-form" id="review-form">
        <h3>Залишити відгук</h3>
        <input name="author" placeholder="Ваше ім’я" maxlength="40" required>
        <select name="rating" aria-label="Оцінка">
          <option value="5">★★★★★ — відмінно</option>
          <option value="4">★★★★ — добре</option>
          <option value="3">★★★ — нормально</option>
          <option value="2">★★ — погано</option>
          <option value="1">★ — дуже погано</option>
        </select>
        <textarea name="text" placeholder="Ваш відгук" maxlength="500" required></textarea>
        <button class="btn" type="submit">Надіслати</button>
      </form>
    </section>`;

  // ----- Кількість і додавання в кошик -----
  let qty = 1;
  const qtyValue = document.getElementById('qty-value');
  const setQty = (n) => {
    qty = Math.min(20, Math.max(1, n));
    qtyValue.textContent = qty;
  };
  document.getElementById('qty-minus').addEventListener('click', () => setQty(qty - 1));
  document.getElementById('qty-plus').addEventListener('click', () => setQty(qty + 1));

  const addBtn = document.getElementById('add-btn');
  addBtn.addEventListener('click', () => {
    for (let i = 0; i < qty; i++) {
      addToCart({ id: product.id, name: product.name, price: product.price, image: product.image });
    }

    addBtn.textContent = '✓ Додано';
    addBtn.classList.add('is-added');
    setTimeout(() => {
      addBtn.textContent = 'Додати до кошика';
      addBtn.classList.remove('is-added');
    }, 1200);
  });

  // ----- Форма відгуку -----
  document.getElementById('review-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;

    const review = {
      productId: product.id,
      author: form.author.value.trim(),
      rating: Number(form.rating.value),
      text: form.text.value.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    if (!review.author || !review.text) return;

    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify([review, ...getUserReviews()]));
    } catch {
      // localStorage недоступний — відгук не збережеться після перезавантаження
    }

    form.reset();
    renderReviews();
  });

  renderReviews();
});
