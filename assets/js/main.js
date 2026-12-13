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
