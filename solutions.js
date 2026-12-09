/* Terralume — Solutions page behaviour (solutions.html).
   1. Each card's illustration plays once when the card comes into view.
   2. Clicking a card opens its detail dialog (native <dialog>: focus is kept inside, Esc closes).
   3. Links like solutions.html#costs scroll to the card and open it. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = [...document.querySelectorAll('.b-card')];

  /* ---- 1. Play illustrations on arrival ---- */
  const labOpen = new URLSearchParams(location.search).has('open');   // LAB ONLY: ?open shows finished illustrations (screenshots)
  if (!reduce && !labOpen && 'IntersectionObserver' in window) {
    cards.forEach(c => c.classList.add('is-armed'));
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      // Let the browser paint the start state first, then play
      requestAnimationFrame(() => requestAnimationFrame(() => e.target.classList.add('is-in')));
      io.unobserve(e.target);
    }), { threshold: 0.3 });
    cards.forEach(c => io.observe(c));
  }
  if (reduce) document.querySelectorAll('.b-vis svg').forEach(s => s.pauseAnimations && s.pauseAnimations());

  /* ---- 2. Dialogs ---- */
  const open = id => {
    const d = document.getElementById('d-' + id);
    if (!d || d.open) return;
    d.showModal();
    document.documentElement.style.overflow = 'hidden';   // keep the page still behind the dialog
  };
  const close = d => {
    if (!d.open || d.classList.contains('is-closing')) return;
    const finish = () => { d.classList.remove('is-closing'); d.close(); };
    if (reduce) return finish();
    d.classList.add('is-closing');
    d.addEventListener('animationend', function done(e) {
      if (e.target !== d) return;
      d.removeEventListener('animationend', done); finish();
    });
  };
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => open(b.dataset.open)));
  document.querySelectorAll('.b-dialog').forEach(d => {
    d.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
    d.addEventListener('cancel', e => { e.preventDefault(); close(d); });          // Esc: animate out
    d.addEventListener('click', e => { if (e.target === d) close(d); });           // click on the dimmed area
    d.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => close(d)));
  });

  /* ---- 3. Industries: tabs (click, or arrow keys / Home / End when a tab has focus) ---- */
  const tabs = [...document.querySelectorAll('.ind-tab')];
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab, panel = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      if (on) { panel.hidden = false; requestAnimationFrame(() => panel.classList.add('is-on')); }
      else { panel.classList.remove('is-on'); panel.hidden = true; }
    });
    if (focus) tab.focus();
    if (!wideTabs.matches) tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
  const wideTabs = matchMedia('(min-width: 901px)');
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });

  /* ---- 4. Arriving with #card in the address: open it once the page has settled ---- */
  const hash = (window.TL_ARRIVE || location.hash).slice(1);
  if (hash && document.getElementById('d-' + hash)) addEventListener('load', () => setTimeout(() => open(hash), 900), { once: true });
})();
