// ====================================================================
// CAMPFIRE — єдиний скрипт сайту (renderer.js)
// Розділи: 1 налаштування · 2 дані · 3 спільне · 4 кошик · 5 пошук ·
// 6 головна · 7 каталог · 8 знижки · 9 товар · 10 сторінка кошика ·
// 11 контакти · 12 оформлення замовлення
// Кожен розділ сторінки запускається лише якщо потрібні йому елементи є на сторінці.
// ====================================================================

// ---------- Спільні константи доставки (кошик і оформлення) ----------
const FREE_SHIPPING_FROM = 35; // безкоштовна доставка від $35
const SHIPPING_PRICE = 4;      // вартість доставки, якщо сума менша

// ====================================================================
// 1 НАЛАШТУВАННЯ SUPABASE  (раніше: assets/js/config.js)
// ====================================================================
// ===== Налаштування Supabase =====
// Де взяти значення: Supabase → ваш проєкт → Project Settings → API Keys / Data API.
//  - SUPABASE_URL  — адреса проєкту, виглядає як https://abcdefgh.supabase.co
//  - SUPABASE_KEY  — Publishable key (починається з sb_publishable_...)
//
// Publishable-ключ можна безпечно тримати в коді сайту: він «публічний за задумом»,
// а що саме з ним можна робити, визначають правила RLS у базі.
// НІКОЛИ не вставляйте сюди Secret key (sb_secret_...) або service_role.

const SUPABASE_URL = 'https://wykdmuirjscfsejjmyug.supabase.co';
const SUPABASE_KEY = 'sb_publishable_58gNC8nB3cr4N8J6ly344g_veJMb3Qu';

// ====================================================================
// 2a ДАНІ: ТОВАРИ  (раніше: data/products.js)
// ====================================================================
// ===== Список товарів =====
// Підключається через <script>, тому працює навіть коли відкриваєш сайт подвійним кліком (без сервера).
// oldPrice — стара ціна (якщо є, товар потрапить на сторінку знижок).
// Шляхи до картинок вказані від кореня сайту, JS сам додає "../" для сторінок у папці pages.

const PRODUCTS = [
  { id: 1,  name: "Колода гральних карт Classic", description: "Преміальна колода з 54 карт для покеру та фокусів", price: 12.99, oldPrice: null,  rating: 4.7, manufacturer: "Bicycle",   image: "assets/images/products/classic-deck.jpg" },
  { id: 2,  name: "Набір кісток D20",             description: "7 поліедричних кісток для рольових ігор",          price: 9.50,  oldPrice: 14.00, rating: 4.9, manufacturer: "Chessex",   image: "assets/images/products/d20-set.jpg" },
  { id: 3,  name: "Каркасон",                     description: "Класична гра з будівництва середньовічних міст",    price: 29.99, oldPrice: null,  rating: 4.8, manufacturer: "Hans im Glück", image: "assets/images/products/carcassonne.jpg" },
  { id: 4,  name: "Катан",                        description: "Торгуй, будуй і стань володарем острова",           price: 44.00, oldPrice: 52.00, rating: 4.8, manufacturer: "Kosmos",    image: "assets/images/products/catan.jpg" },
  { id: 5,  name: "Uno",                          description: "Швидка карткова гра для всієї родини",              price: 7.99,  oldPrice: null,  rating: 4.5, manufacturer: "Mattel",    image: "assets/images/products/uno.jpg" },
  { id: 6,  name: "Dixit",                        description: "Гра з ілюстраціями про уяву та асоціації",          price: 34.50, oldPrice: null,  rating: 4.7, manufacturer: "Libellud",  image: "assets/images/products/dixit.jpg" },
  { id: 7,  name: "Монополія",                    description: "Легендарна економічна гра для компанії",            price: 32.00, oldPrice: 39.99, rating: 4.4, manufacturer: "Hasbro",    image: "assets/images/products/monopoly.jpg" },
  { id: 8,  name: "Мафія. Подарункове видання",   description: "Гра для великої компанії з 8–20 гравців",           price: 18.90, oldPrice: null,  rating: 4.6, manufacturer: "Rozum",     image: "assets/images/products/mafia.jpg" },
  { id: 9,  name: "Pandemic",                     description: "Кооперативна гра: врятуйте світ від епідемій",      price: 39.00, oldPrice: null,  rating: 4.8, manufacturer: "Z-Man Games", image: "assets/images/products/pandemic.jpg" },
  { id: 10, name: "Шахи дерев'яні",               description: "Складана дошка з фігурами з натурального дерева",   price: 27.50, oldPrice: 33.00, rating: 4.6, manufacturer: "Wegiel",    image: "assets/images/products/chess.jpg" },
  { id: 11, name: "Колода Tarot Classic",         description: "78 карт Таро для колекціонерів",                    price: 15.99, oldPrice: null,  rating: 4.5, manufacturer: "US Games",  image: "assets/images/products/tarot.jpg" },
  { id: 12, name: "Jenga",                        description: "Вежа з блоків: хто рухнув — той програв",           price: 14.00, oldPrice: null,  rating: 4.3, manufacturer: "Hasbro",    image: "assets/images/products/jenga.jpg" }
];

// ====================================================================
// 2b ДАНІ: ВІДГУКИ  (раніше: data/reviews.json)
// ====================================================================
// ===== Відгуки покупців (приклади) =====
// productId — id товару з data/products.js.
// Відгуки, які користувачі залишають на сайті, зберігаються в браузері (localStorage).

const REVIEWS = [
  { productId: 1, author: "Олег",    rating: 5, text: "Чудова колода, карти приємно тасуються.", date: "2026-11-20" },
  { productId: 1, author: "Марія",   rating: 4, text: "Якісне покриття, рекомендую для фокусів.", date: "2026-11-02" },
  { productId: 2, author: "Андрій",  rating: 5, text: "Кубики рівні, кольори яскраві. Беру вже другий набір.", date: "2026-12-01" },
  { productId: 3, author: "Ірина",   rating: 5, text: "Грали всією родиною, дуже затягує!", date: "2026-10-15" },
  { productId: 4, author: "Максим",  rating: 4, text: "Класика, але для початку потрібно трохи часу розібратися в правилах.", date: "2026-09-28" },
  { productId: 5, author: "Софія",   rating: 5, text: "Швидка гра на будь-яку компанію.", date: "2026-11-11" },
  { productId: 9, author: "Дмитро",  rating: 5, text: "Кооператив на найвищому рівні.", date: "2026-12-05" }
];

// ====================================================================
// 3 СПІЛЬНЕ  (раніше: assets/js/main.js)
// ====================================================================
// ===== Спільна логіка для всіх сторінок =====

document.addEventListener('DOMContentLoaded', () => {
  // Підсвічуємо активний пункт меню
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach((link) => {
    if (link.getAttribute('href').endsWith(currentPage)) {
      link.classList.add('is-active');
    }
  });

  // Тінь у шапки під час прокручування
  const header = document.querySelector('.header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
});

// ====================================================================
// 4 КОШИК  (раніше: assets/js/cart.js)
// ====================================================================
// ===== Кошик (зберігається в localStorage браузера) =====

const CART_KEY = 'campfire-cart';

// Отримати вміст кошика
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

// Зберегти кошик і оновити лічильник
function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // localStorage недоступний (наприклад, приватний режим) — просто пропускаємо
  }
  updateCartCount();
}

// Додати товар у кошик
function addToCart(product) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart(cart);
}

// Видалити товар із кошика
function removeFromCart(id) {
  saveCart(getCart().filter((item) => item.id !== id));
}

// Загальна кількість товарів
function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

// Оновити число біля іконки кошика
function updateCartCount() {
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = getCartCount();
    el.classList.remove('bump');
    void el.offsetWidth; // перезапуск анімації
    el.classList.add('bump');
  });
}

// Кнопки "Додати до кошика" на будь-якій сторінці
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add-to-cart]');
  if (!button) return;

  addToCart({
    id: Number(button.dataset.id),
    name: button.dataset.name,
    price: Number(button.dataset.price),
    image: button.dataset.image,
  });

  // Короткий відгук на кнопці
  const originalText = button.textContent;
  button.textContent = '✓ Додано';
  button.classList.add('is-added');
  button.disabled = true;

  setTimeout(() => {
    button.textContent = originalText;
    button.classList.remove('is-added');
    button.disabled = false;
  }, 1200);
});

document.addEventListener('DOMContentLoaded', updateCartCount);

// ====================================================================
// 5 ПОШУК  (раніше: assets/js/search.js)
// ====================================================================
// ===== Пошук у шапці =====
// Форма сама відкриває каталог із запитом: catalog.html?q=...
// Тут лише не даємо відправити порожній запит.

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.search');
  if (!form) return;

  const input = form.querySelector('input[name="q"]');

  // Якщо ми вже в каталозі з запитом — показуємо його в полі
  const query = new URLSearchParams(location.search).get('q');
  if (query) input.value = query;

  form.addEventListener('submit', (event) => {
    if (!input.value.trim()) {
      event.preventDefault();
      input.focus();
    }
  });
});

// ====================================================================
// 6 ГОЛОВНА  (раніше: assets/js/home.js)
// ====================================================================
// ===== Головна сторінка =====
// Плавна поява блоків (банер, рекомендований товар, переваги) під час прокручування

document.addEventListener('DOMContentLoaded', () => {
  const blocks = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    blocks.forEach((block) => block.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  blocks.forEach((block) => observer.observe(block));
});

// ====================================================================
// 7 КАТАЛОГ  (раніше: assets/js/catalog.js)
// ====================================================================
// ===== Каталог: показ карток, пошук, сортування =====
// Дані беремо зі змінної PRODUCTS (файл data/products.js)

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('catalog-grid')) return; // на цій сторінці немає потрібних елементів, виходимо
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

// ====================================================================
// 8 ЗНИЖКИ  (раніше: assets/js/sale.js)
// ====================================================================
// ===== Сторінка знижок =====
// Показуємо товари з PRODUCTS, у яких є oldPrice (стара ціна), від найбільшої знижки

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('sale-grid')) return; // на цій сторінці немає потрібних елементів, виходимо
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

// ====================================================================
// 9 ТОВАР  (раніше: assets/js/product.js)
// ====================================================================
// ===== Сторінка товару =====
// Товар беремо з PRODUCTS за адресою product.html?id=3
// Відгуки: приклади з REVIEWS + ті, що додав користувач (localStorage)

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('product-root')) return; // на цій сторінці немає потрібних елементів, виходимо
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

// ====================================================================
// 10 СТОРІНКА КОШИКА  (раніше: assets/js/cart-page.js)
// ====================================================================
// ===== Сторінка кошика =====
// Використовує функції з cart.js: getCart(), saveCart(), removeFromCart()


document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('cart-list')) return; // на цій сторінці немає потрібних елементів, виходимо
  const cartBox = document.getElementById('cart');
  const listEl = document.getElementById('cart-list');
  const emptyEl = document.getElementById('cart-empty');

  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatPrice = (value) => '$' + value.toFixed(2);

  // HTML одного товару
  function renderItem(item) {
    const image = item.image ? '../' + item.image : '';
    return `
      <article class="cart-item" data-id="${item.id}">
        <a href="product.html?id=${item.id}" class="cart-item__image">
          <img src="${escapeHtml(image)}" alt="${escapeHtml(item.name)}" onerror="this.remove()">
        </a>

        <div>
          <a href="product.html?id=${item.id}" class="cart-item__name">${escapeHtml(item.name)}</a>
          <p class="cart-item__price">${formatPrice(item.price)} за шт.</p>
        </div>

        <div class="qty">
          <button type="button" data-action="minus" aria-label="Менше">−</button>
          <output>${item.quantity}</output>
          <button type="button" data-action="plus" aria-label="Більше">+</button>
        </div>

        <div class="cart-item__total">${formatPrice(item.price * item.quantity)}</div>

        <button type="button" class="cart-item__remove" data-action="remove" aria-label="Видалити товар">✕</button>
      </article>`;
  }

  // Перемалювати кошик
  function render() {
    const cart = getCart();

    cartBox.hidden = cart.length === 0;
    emptyEl.hidden = cart.length !== 0;
    listEl.innerHTML = cart.map(renderItem).join('');
    // Анімація появи лише при першому показі, а не при кожному кліку
    setTimeout(() => listEl.classList.add('is-static'), 500);

    // Підсумок
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= FREE_SHIPPING_FROM || subtotal === 0 ? 0 : SHIPPING_PRICE;

    document.getElementById('summary-count').textContent = count;
    document.getElementById('summary-subtotal').textContent = formatPrice(subtotal);
    document.getElementById('summary-shipping').textContent = shipping ? formatPrice(shipping) : 'Безкоштовно';
    document.getElementById('cart-total').textContent = formatPrice(subtotal + shipping);

    document.getElementById('summary-hint').textContent = subtotal > 0 && shipping
      ? `Додайте ще на ${formatPrice(FREE_SHIPPING_FROM - subtotal)} — і доставка буде безкоштовною`
      : '';
  }

  // Кліки по кнопках товару (+, −, видалити)
  listEl.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const id = Number(button.closest('.cart-item').dataset.id);
    const cart = getCart();
    const item = cart.find((i) => i.id === id);
    if (!item) return;

    switch (button.dataset.action) {
      case 'plus':
        item.quantity = Math.min(20, item.quantity + 1);
        break;
      case 'minus':
        item.quantity = Math.max(1, item.quantity - 1);
        break;
      case 'remove':
        removeFromCart(id);
        render();
        return;
    }

    saveCart(cart);
    render();
  });

  // Очистити кошик
  document.getElementById('clear-cart').addEventListener('click', () => {
    if (confirm('Видалити всі товари з кошика?')) {
      saveCart([]);
      render();
    }
  });

  render();
});

// ====================================================================
// 11 КОНТАКТИ  (раніше: assets/js/contacts.js)
// ====================================================================
// ===== Сторінка контактів: форма зворотного зв'язку =====
// Перевіряє поля й показує повідомлення про успіх.
// Повідомлення зберігаються в localStorage (поки немає сервера).
// Щоб надсилати на пошту, у функції submitMessage() замініть збереження на fetch() до вашого сервера.

const MESSAGES_KEY = 'campfire-messages';

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('feedback-form')) return; // на цій сторінці немає потрібних елементів, виходимо
  const form = document.getElementById('feedback-form');
  const successEl = document.getElementById('form-success');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Правила перевірки: повертають текст помилки або порожній рядок
  const rules = {
    name: (v) => (v.length < 2 ? 'Введіть ім’я (мінімум 2 символи)' : ''),
    email: (v) => (!EMAIL_RE.test(v) ? 'Введіть коректну електронну пошту' : ''),
    message: (v) => (v.length < 10 ? 'Повідомлення занадто коротке (мінімум 10 символів)' : ''),
  };

  function showError(field, text) {
    form.querySelector(`[data-error="${field}"]`).textContent = text;
    form.elements[field].closest('.field').classList.toggle('has-error', Boolean(text));
  }

  function validate() {
    let valid = true;
    for (const field of Object.keys(rules)) {
      const error = rules[field](form.elements[field].value.trim());
      showError(field, error);
      if (error) valid = false;
    }
    return valid;
  }

  // Збереження повідомлення
  function submitMessage(data) {
    try {
      const all = JSON.parse(localStorage.getItem(MESSAGES_KEY)) || [];
      all.push({ ...data, date: new Date().toISOString() });
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(all));
    } catch {
      // localStorage недоступний — просто показуємо успіх
    }
  }

  // Прибираємо помилку, коли людина починає виправляти поле
  form.addEventListener('input', (event) => {
    const field = event.target.name;
    if (rules[field]) showError(field, '');
    successEl.hidden = true;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate()) return;

    submitMessage({
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      message: form.elements.message.value.trim(),
    });

    form.reset();
    successEl.hidden = false;
  });
});

// ====================================================================
// 12 ОПЛАТА  (раніше: assets/js/checkout.js)
// ====================================================================
// ===== Доставка й оплата =====
// Показує товари з кошика, рахує суму з доставкою та промокодом,
// перевіряє дані доставки й оформлює замовлення.
// Використовує функції з cart.js: getCart(), saveCart()


// Промокоди (приклад): знижка у відсотках. Змініть на свої.
const PROMO_CODES = {
  CAMPFIRE10: 10,
  WELCOME5: 5,
};

const ORDERS_KEY = 'campfire-orders';

// Заокруглення до копійок (щоб не було 16.990000000000002)
const money = (value) => Math.round(value * 100) / 100;

// Унікальний номер замовлення, наприклад CF-7K2M9QXA (без схожих символів 0/O, 1/I)
function makeOrderNumber() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return 'CF-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

// Надсилає замовлення в таблицю orders у Supabase.
// Повертає: 'saved' — збережено, 'failed' — помилка, 'not-configured' — Supabase ще не налаштований.
async function saveOrderToSupabase(order) {
  const configured =
    typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL.startsWith('http') &&
    typeof SUPABASE_KEY !== 'undefined' && !SUPABASE_KEY.startsWith('ВАШ');
  if (!configured) return 'not-configured';

  const response = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_KEY,       // publishable-ключ іде саме в apikey
      Prefer: 'return=minimal',   // відповідь без даних: читати замовлення з сайту не можна
    },
    body: JSON.stringify({
      number: order.number,
      fullname: order.customer.fullname,
      phone: order.customer.phone,
      email: order.customer.email,
      city: order.customer.city,
      address: order.customer.address,
      payment: order.payment,
      promo_code: order.promoCode || null,
      items: order.items.map(({ id, name, price, quantity }) => ({ id, name, price, quantity })),
      subtotal: money(order.totals.subtotal),
      discount: money(order.totals.discount),
      shipping: money(order.totals.shipping),
      total: money(order.totals.total),
    }),
  });

  return response.ok ? 'saved' : 'failed';
}

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('checkout-form')) return; // на цій сторінці немає потрібних елементів, виходимо
  const form = document.getElementById('checkout-form');
  const emptyEl = document.getElementById('checkout-empty');
  const doneEl = document.getElementById('checkout-done');
  const listEl = document.getElementById('order-list');
  const promoInput = document.getElementById('promo-input');
  const promoMsg = document.getElementById('promo-msg');

  let discountPercent = 0;
  let promoCode = '';

  const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const formatPrice = (value) => '$' + value.toFixed(2);

  const cart = getCart();

  // Якщо кошик порожній — показуємо повідомлення замість форми
  if (cart.length === 0) {
    form.hidden = true;
    emptyEl.hidden = false;
    return;
  }

  // ----- Список товарів -----
  listEl.innerHTML = cart.map((item) => `
    <li class="order-item">
      <div class="order-item__image">
        <img src="../${escapeHtml(item.image || '')}" alt="" onerror="this.remove()">
      </div>
      <div class="order-item__info">
        <div class="order-item__name">${escapeHtml(item.name)}</div>
        <div class="order-item__qty">${item.quantity} × ${formatPrice(item.price)}</div>
      </div>
      <div class="order-item__price">${formatPrice(item.price * item.quantity)}</div>
    </li>`).join('');

  // ----- Підсумок -----
  function getTotals() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discount = Math.round(subtotal * discountPercent) / 100;
    const afterDiscount = subtotal - discount;
    const shipping = afterDiscount >= FREE_SHIPPING_FROM ? 0 : SHIPPING_PRICE;
    return { subtotal, discount, shipping, total: afterDiscount + shipping };
  }

  function renderTotals() {
    const t = getTotals();
    document.getElementById('sum-subtotal').textContent = formatPrice(t.subtotal);
    document.getElementById('sum-discount').textContent = '−' + formatPrice(t.discount);
    document.getElementById('sum-discount-row').hidden = t.discount === 0;
    document.getElementById('sum-shipping').textContent = t.shipping ? formatPrice(t.shipping) : 'Безкоштовно';
    document.getElementById('order-total').textContent = formatPrice(t.total);
  }

  // ----- Промокод -----
  function applyPromo() {
    const code = promoInput.value.trim().toUpperCase();
    promoMsg.className = 'promo__msg';

    if (!code) {
      promoMsg.textContent = 'Введіть промокод';
      promoMsg.classList.add('is-error');
      return;
    }

    if (PROMO_CODES[code]) {
      discountPercent = PROMO_CODES[code];
      promoCode = code;
      promoMsg.textContent = `Промокод застосовано: −${discountPercent}%`;
      promoMsg.classList.add('is-ok');
    } else {
      discountPercent = 0;
      promoCode = '';
      promoMsg.textContent = 'Такого промокоду не існує';
      promoMsg.classList.add('is-error');
    }
    renderTotals();
  }

  document.getElementById('promo-apply').addEventListener('click', applyPromo);
  promoInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault(); // щоб Enter не відправляв усю форму
      applyPromo();
    }
  });

  // ----- Перевірка даних доставки -----
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const rules = {
    fullname: (v) => (v.length < 3 ? 'Введіть ім’я та прізвище' : ''),
    phone: (v) => (v.replace(/\D/g, '').length < 10 ? 'Введіть коректний номер телефону' : ''),
    email: (v) => (!EMAIL_RE.test(v) ? 'Введіть коректну електронну пошту' : ''),
    city: (v) => (v.length < 2 ? 'Вкажіть місто' : ''),
    address: (v) => (v.length < 5 ? 'Вкажіть адресу або відділення' : ''),
  };

  // ----- Дані картки (лише для Visa та Mastercard) -----
  const cardBox = document.getElementById('card-fields');
  const paymentMethod = () => form.elements.payment.value;
  const isCardPayment = () => ['Visa', 'Mastercard'].includes(paymentMethod());

  // Перевірка номера за алгоритмом Луна (відсіює випадково набрані номери)
  function luhnValid(digits) {
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
      let n = Number(digits[digits.length - 1 - i]);
      if (i % 2 === 1) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
    }
    return sum % 10 === 0;
  }

  const isVisa = (d) => d.startsWith('4');
  const isMastercard = (d) => {
    const two = Number(d.slice(0, 2));
    const four = Number(d.slice(0, 4));
    return (two >= 51 && two <= 55) || (four >= 2221 && four <= 2720);
  };

  const cardRules = {
    cardname: (v) => (v.length < 3 ? 'Введіть ім’я, як на картці' : ''),
    cardnumber: (v) => {
      const d = v.replace(/\D/g, '');
      if (d.length !== 16 || !luhnValid(d)) return 'Введіть коректний номер картки (16 цифр)';
      if (paymentMethod() === 'Visa' && !isVisa(d)) return 'Цей номер не належить Visa';
      if (paymentMethod() === 'Mastercard' && !isMastercard(d)) return 'Цей номер не належить Mastercard';
      return '';
    },
    cardexp: (v) => {
      const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);
      if (!m) return 'Формат: ММ/РР';
      // картка діє до кінця вказаного місяця
      const expired = new Date(2000 + Number(m[2]), Number(m[1]), 1) <= new Date();
      return expired ? 'Термін дії картки минув' : '';
    },
    cardcvv: (v) => (!/^\d{3}$/.test(v) ? '3 цифри' : ''),
  };

  const allRules = { ...rules, ...cardRules };

  // Показуємо поля картки лише для Visa / Mastercard
  function toggleCardFields() {
    cardBox.hidden = !isCardPayment();
  }
  form.querySelectorAll('input[name="payment"]').forEach((radio) =>
    radio.addEventListener('change', toggleCardFields)
  );
  toggleCardFields();

  // Автоформатування: номер — групами по 4, термін — ММ/РР, CVV — лише цифри
  form.elements.cardnumber.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  });
  form.elements.cardexp.addEventListener('input', (e) => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  });
  form.elements.cardcvv.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
  });

  function showError(field, text) {
    form.querySelector(`[data-error="${field}"]`).textContent = text;
    form.elements[field].closest('.field').classList.toggle('has-error', Boolean(text));
  }

  form.addEventListener('input', (event) => {
    if (allRules[event.target.name]) showError(event.target.name, '');
  });

  // ----- Оформлення замовлення -----
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    let valid = true;
    let firstBad = null;
    const activeRules = isCardPayment() ? allRules : rules;
    for (const field of Object.keys(activeRules)) {
      const error = activeRules[field](form.elements[field].value.trim());
      showError(field, error);
      if (error && valid) firstBad = form.elements[field];
      if (error) valid = false;
    }
    if (!valid) {
      firstBad.focus();
      return;
    }

    const totals = getTotals();
    const orderNumber = makeOrderNumber();

    const order = {
      number: orderNumber,
      date: new Date().toISOString(),
      customer: {
        fullname: form.elements.fullname.value.trim(),
        phone: form.elements.phone.value.trim(),
        email: form.elements.email.value.trim(),
        city: form.elements.city.value.trim(),
        address: form.elements.address.value.trim(),
      },
      payment: form.elements.payment.value,
      promoCode,
      items: cart,
      totals,
    };

    // Блокуємо кнопку, щоб замовлення не відправилось двічі
    const payBtn = document.getElementById('pay-btn');
    payBtn.disabled = true;

    // 1) Надсилаємо замовлення в Supabase
    const orderError = document.getElementById('order-error');
    orderError.hidden = true;

    let result;
    try {
      result = await saveOrderToSupabase(order);
    } catch {
      result = 'failed'; // немає інтернету або інша помилка зв'язку
    }

    // Не вдалося зберегти: кошик не чистимо, покупець може спробувати ще раз
    if (result === 'failed') {
      orderError.hidden = false;
      payBtn.disabled = false;
      return;
    }

    // 2) Supabase ще не налаштований (config.js) — зберігаємо в браузері, щоб можна було тестувати
    if (result === 'not-configured') {
      console.warn('Supabase не налаштований (assets/js/config.js): замовлення збережено лише в браузері.');
      try {
        const orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
        orders.push(order);
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      } catch {
        // localStorage недоступний — просто продовжуємо
      }
    }

    saveCart([]); // очищаємо кошик
    form.hidden = true;
    document.getElementById('order-number').textContent = orderNumber;
    doneEl.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  renderTotals();
});
