/* Terralume — About page: highlight the section you are reading in the sticky index. */
(() => {
  const links = [...document.querySelectorAll('.aa-index a')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.setAttribute('aria-current', a.hash === '#' + e.target.id ? 'true' : 'false'));
  }), { rootMargin: '-40% 0px -55% 0px' });
  links.forEach(a => { const t = document.querySelector(a.hash); if (t) io.observe(t); });
})();
