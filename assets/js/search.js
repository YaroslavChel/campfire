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
