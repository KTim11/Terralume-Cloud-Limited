/* Terralume — shared page behaviour (every page). Becomes assets/js/main.js in Phase C.
   Header glass on scroll · Services dropdown · mobile drawer ·
   flight path draw · contact form (validation + demo success). */
(() => {
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* LAB ONLY (remove in Phase C): ?only=<section id> or ?only=footer, for headless screenshots */
  const only = q.get('only');
  if (only === 'footer') { document.querySelector('main').style.display = 'none'; }
  else if (only && document.getElementById(only)) {
    const target = document.getElementById(only);
    const hideAround = parent => [...parent.children].forEach(el => {
      if (el === target || el.tagName === 'SCRIPT') return;
      if (el.contains(target)) hideAround(el); else el.style.display = 'none';
    });
    hideAround(document.querySelector('main'));
    document.querySelector('.site-footer').style.display = 'none';
  }

  /* ---- Header: glass once you scroll ---- */
  const header = document.querySelector('[data-header]');
  const menuBtn = document.querySelector('.menu-btn');
  const drawer = document.getElementById('drawer');
  const syncHeader = () => header.classList.toggle('is-scrolled', scrollY > 24 || (drawer && !drawer.hidden) || megaOpen);
  addEventListener('scroll', syncHeader, { passive: true });

  /* ---- Services dropdown (disclosure pattern: a button that shows a panel of links) ---- */
  const megaBtn = document.querySelector('[data-mega-btn]');
  const mega = document.getElementById('mega');
  const megaLi = megaBtn && megaBtn.closest('.has-mega');
  let megaOpen = false, hoverTimer = 0;

  function setMega(open, { focusBtn = false } = {}) {
    if (!mega || open === megaOpen) return;
    megaOpen = open;
    megaBtn.setAttribute('aria-expanded', open);
    if (open) {
      mega.hidden = false;
      mega.classList.remove('is-closing');
      mega.classList.add('is-open');
    } else {
      mega.classList.remove('is-open');
      if (reduce.matches) mega.hidden = true;
      else {
        mega.classList.add('is-closing');
        mega.addEventListener('animationend', function done(e) {
          if (e.animationName !== 'mega-out') return;
          mega.removeEventListener('animationend', done);
          if (!megaOpen) { mega.hidden = true; mega.classList.remove('is-closing'); }
        });
      }
      if (focusBtn) megaBtn.focus();
    }
    syncHeader();
  }
  if (mega) {
    mega.querySelectorAll('.mega-label, .mega-item').forEach((el, i) => el.style.setProperty('--i', i));
    megaBtn.addEventListener('click', () => setMega(!megaOpen));
    // Hover opens it on devices with a real pointer; a short delay stops it flickering on the way past
    if (matchMedia('(hover: hover)').matches) {
      megaLi.addEventListener('pointerenter', () => { clearTimeout(hoverTimer); hoverTimer = setTimeout(() => setMega(true), 90); });
      megaLi.addEventListener('pointerleave', () => { clearTimeout(hoverTimer); hoverTimer = setTimeout(() => setMega(false), 260); });
    }
    megaLi.addEventListener('focusout', e => { if (!megaLi.contains(e.relatedTarget)) setMega(false); });
    document.addEventListener('click', e => { if (megaOpen && !megaLi.contains(e.target)) setMega(false); });
  }

  /* ---- Mobile drawer + its Services accordion ---- */
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open);
    drawer.hidden = !open;
    menuBtn.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    syncHeader();
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => setMenu(drawer.hidden));
    drawer.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    const acc = drawer.querySelector('.drawer-acc'), sub = acc && document.getElementById(acc.getAttribute('aria-controls'));
    if (acc && sub) {
      sub.querySelectorAll('a').forEach((a, i) => a.style.setProperty('--i', i));
      acc.addEventListener('click', () => { const o = acc.getAttribute('aria-expanded') !== 'true'; acc.setAttribute('aria-expanded', o); sub.hidden = !o; });
    }
  }
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (megaOpen) setMega(false, { focusBtn: megaLi.contains(document.activeElement) });
    if (drawer && !drawer.hidden) { setMenu(false); menuBtn.focus(); }
  });
  syncHeader();

  /* ---- Flight path draws once when it comes into view ---- */
  document.querySelectorAll('[data-flight]').forEach(f => {
    if (reduce.matches || !('IntersectionObserver' in window)) { f.classList.add('is-drawn'); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { f.classList.add('is-drawn'); io.disconnect(); } }, { threshold: .35 });
    io.observe(f);
  });

  /* ---- Services page: highlight the service you are reading in the sticky sub-nav ---- */
  const subLinks = [...document.querySelectorAll('[data-subnav] a')];
  if (subLinks.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      subLinks.forEach(a => a.setAttribute('aria-current', a.hash === '#' + e.target.id ? 'true' : 'false'));
    }), { rootMargin: '-45% 0px -50% 0px' });
    subLinks.forEach(a => { const t = document.querySelector(a.hash); if (t) io.observe(t); });
  }

  /* ---- Phone booking dock: visible between the hero and the footer CTA ---- */
  const dock = document.querySelector('[data-dock]');
  const dockFrom = document.querySelector('.hero'), dockTo = document.querySelector('.footer-cta');
  if (dock && dockFrom && dockTo && 'IntersectionObserver' in window) {
    let pastHero = false, atEnd = false;
    const sync = () => dock.classList.toggle('is-shown', pastHero && !atEnd);
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(dockFrom);
    new IntersectionObserver(([e]) => { atEnd = e.isIntersecting || e.boundingClientRect.top < 0; sync(); }).observe(dockTo);
  }

  /* ---- Contact form ---- */
  const form = document.querySelector('[data-contact-form]');
  if (form) {
    // Pre-select the service from links like contact.html?service=finops
    const svc = q.get('service'), sel = form.querySelector('[name="service"]');
    if (svc && sel && [...sel.options].some(o => o.value === svc)) sel.value = svc;
    // Carry context from the Cloud Finder and sky map, e.g. contact.html?about=AWS%20for%20Mainland%20China
    const about = (q.get('about') || '').trim().slice(0, 120), msg = form.querySelector('[name="message"]');
    if (about && msg && !msg.value) msg.value = `I'd like to talk about ${about}.

`;

    const checks = {
      name: v => v.trim() !== '',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      service: v => v !== '',
      message: v => v.trim() !== '',
      consent: (v, el) => el.checked
    };
    const validate = el => {
      const ok = checks[el.name](el.value, el);
      el.closest('.field').classList.toggle('is-error', !ok);
      el.setAttribute('aria-invalid', String(!ok));
      return ok;
    };
    const fields = Object.keys(checks).map(n => form.elements[n]).filter(Boolean);
    fields.forEach(el => el.addEventListener(el.type === 'checkbox' ? 'change' : 'blur', () => {
      if (el.closest('.field').classList.contains('is-error') || el.value) validate(el);
    }));

    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = fields.filter(el => !validate(el));
      if (bad.length) { bad[0].focus(); return; }
      // Phase C: POST to [[FORM_ENDPOINT]] here; show the error toast if it fails.
      showToast();
      form.reset();
      fields.forEach(el => el.removeAttribute('aria-invalid'));
    });
  }
  function showToast() {
    const wrap = document.querySelector('[data-toast]');
    if (!wrap) return;
    wrap.innerHTML = `<div class="toast" role="status">
      <svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>
      <div><strong>Message sent. It's on its way up.</strong><p>We'll reply within 1 business day. Need us sooner? Chat on Telegram.</p></div>
      <button class="close" type="button" aria-label="Dismiss"><svg class="icon" aria-hidden="true" style="width:18px;height:18px"><use href="#i-close"/></svg></button></div>`;
    wrap.querySelector('.close').addEventListener('click', () => { wrap.innerHTML = ''; });
  }
  if (q.has('sent')) showToast();                     // LAB ONLY: ?sent shows the success toast
  if (q.has('errors') && form) form.requestSubmit();  // LAB ONLY: ?errors shows validation
  if (q.has('menu') && mega) setMega(true);           // LAB ONLY: ?menu opens the dropdown
  if (q.has('drawer') && drawer) { setMenu(true); drawer.querySelector('.drawer-acc')?.click(); }   // LAB ONLY
})();
