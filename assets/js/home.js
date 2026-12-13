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
