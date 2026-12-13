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
