/* Terralume — shared page behaviour (every page). Becomes assets/js/main.js in Phase C.
   Header glass on scroll · Services dropdown · mobile drawer ·
   flight path draw · scroll reveals · smooth arrival at #sections · contact form (validation + demo success). */
(() => {
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ZH = document.documentElement.lang.startsWith('zh');   // Chinese pages (zh-cn/)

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

  /* ---- Flight path draws once when it comes into view (the step cards follow the plane) ---- */
  document.querySelectorAll('[data-flight]').forEach(f => {
    if (reduce.matches || !('IntersectionObserver' in window)) { f.classList.add('is-drawn'); return; }
    f.classList.add('is-armed');
    addEventListener('beforeprint', () => f.classList.add('is-drawn'));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { f.classList.add('is-drawn'); io.disconnect(); } }, { threshold: .35 });
    io.observe(f);
  });

  /* ---- Scroll reveals: content drifts up out of a light haze as it enters ----
     Marketing sections only: the hero, the contact form and the legal pages stay still.
     Groups reveal their children one after another (capped); singles reveal on their own. */
  const RV_HAZE = '.section-head, .svc-set-head, .group-head, .plan-copy, .story-text, .mission, .footer-cta';
  const RV_SINGLE = RV_HAZE + ', .plan-doc, .sm-stage, .svc-block, .story-art, .flight-note';
  const RV_GROUP = '.grid-3, .svc-cards, .reasons, .about-cards, .sol-grid, .place, .faq--night'
    + (matchMedia('(min-width: 901px)').matches ? '' : ', .steps');   // wide screens: steps follow the flight path instead
  const RV_SKIP = '.hero, .page-hero, .legal, .contact-grid, .site-header, .mega, .drawer';
  if ('IntersectionObserver' in window && !q.has('open') && !q.has('only')) {   // LAB ONLY flags: ?open / ?only show everything at once for screenshots
    const done = el => { el.classList.remove('rv', 'rv--haze', 'is-in'); el.style.removeProperty('--rv-i'); };
    const show = (el, instant) => {
      if (instant) { el.style.transition = 'none'; el.classList.add('is-in'); requestAnimationFrame(() => { done(el); el.style.removeProperty('transition'); }); return; }
      el.classList.add('is-in');
      const t = setTimeout(() => done(el), 1600 + 80 * (+el.style.getPropertyValue('--rv-i') || 0));
      el.addEventListener('transitionend', function end(e) {
        if (e.target !== el || e.propertyName !== 'opacity') return;
        el.removeEventListener('transitionend', end); clearTimeout(t); done(el);
      });
    };
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      else if (e.boundingClientRect.bottom < 0) { show(e.target, true); io.unobserve(e.target); }   // already scrolled past: no show
    }), { rootMargin: '0px 0px -8% 0px' });
    const mark = (el, i = 0) => {
      if (el.closest(RV_SKIP) || el.closest('.rv') || el.querySelector('.rv')) return;   // never nest reveals
      el.classList.add('rv');
      if (el.matches(RV_HAZE)) el.classList.add('rv--haze');
      if (i) el.style.setProperty('--rv-i', Math.min(i, 5));
      io.observe(el);
    };
    document.querySelectorAll(RV_GROUP).forEach(g => [...g.children].forEach((c, i) => mark(c, i)));
    document.querySelectorAll(RV_SINGLE).forEach(el => mark(el));
    addEventListener('beforeprint', () => document.querySelectorAll('.rv').forEach(done));
  }

  /* ---- Arriving from another page at page.html#section: glide down to it ----
     The inline script in <head> takes the hash off before the browser jumps (fresh visits only,
     not reload or back/forward), so the page opens at the top and scrolls smoothly from there. */
  const arrive = window.TL_ARRIVE;
  if (arrive) {
    const go = () => {
      history.replaceState(history.state, '', location.pathname + location.search + arrive);
      let target = null;
      try { target = document.getElementById(decodeURIComponent(arrive.slice(1))); } catch (e) {}
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!target.matches('a[href], button, input, select, textarea, [tabindex]')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });   // keyboard and screen-reader users continue from the section
    };
    if (document.readyState === 'complete') setTimeout(go, 250);
    else addEventListener('load', () => setTimeout(go, 250), { once: true });
  }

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

  /* ---- Footer dome reveal: scroll (or drag) past the end of the page and the page scrolls on a little
     further while the sunrise scene rises into the new room as a dome. No space is kept for it at rest.
     While you keep pulling it stays; once you stop it finishes rising, holds for HOLD ms (the cloud gathers meanwhile), then sinks back. Scrolling up sinks it at once. ---- */
  const scene = document.querySelector('.footer-scene');
  if (scene && !reduce.matches && !only) {
    document.documentElement.classList.add('has-reveal');
    const HOLD = 4200, NUDGE = 24;   // ms on screen after the last input (long enough to watch the cloud gather) · pulls smaller than this are ignored
    let pull = 0, x = 0, raf = 0, idle = 0, hold = 0, touchY = null;
    const max = () => scene.offsetHeight;
    const atEnd = () => scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const ease = d => max() * (1 - Math.exp(-d / max()));            // rubber band: harder the higher it goes
    const unease = s => -max() * Math.log(1 - Math.min(s / max(), .999));

    const legal = document.querySelector('.footer-legal'), GAP = 32;   // space between the legal line and the dome's top
    const paint = () => {
      const shown = x > .5, H = max(), stick = atEnd();
      scene.classList.toggle('is-out', shown);
      scene.style.transform = shown ? `translate(-50%, ${H - x}px)` : '';
      // Grow the page by as much dome as is showing, and stay pinned to the new end while at it
      legal.style.setProperty('--lift', shown ? `${x * (H + GAP) / H}px` : '');
      if (stick) scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    };
    const tween = (to, ms, curve, done) => {
      cancelAnimationFrame(raf);
      const from = x, t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / ms);
        x = from + (to - from) * curve(k); paint();
        if (k < 1) raf = requestAnimationFrame(step); else { raf = 0; done && done(); }
      };
      raf = requestAnimationFrame(step);
    };
    const outCubic = k => 1 - (1 - k) ** 3, inOutCubic = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    const sink = () => { clearTimeout(hold); tween(0, 650, inOutCubic, () => { pull = 0; }); };
    // Input has stopped: rise the rest of the way, stay up until HOLD after the last input, then sink
    const settle = () => {
      if (x < NUDGE) { sink(); return; }
      tween(max(), 320, outCubic, () => { pull = unease(x); });
      clearTimeout(hold); hold = setTimeout(sink, HOLD);
    };
    const pullBy = dy => {
      clearTimeout(hold);
      if (raf) { cancelAnimationFrame(raf); raf = 0; pull = unease(x); }   // caught mid-rise or mid-sink
      pull = Math.max(0, pull + dy);
      x = ease(pull); paint();
    };

    addEventListener('wheel', e => {
      if (e.ctrlKey) return;                          // pinch-zoom
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (dy < 0) { if (x > 0) { clearTimeout(idle); sink(); } return; }   // heading back up: sink, let the page scroll
      if (!(x > 0 || atEnd())) return;
      e.preventDefault();
      pullBy(dy * .6);
      clearTimeout(idle); idle = setTimeout(settle, 160);   // still wheeling (or trackpad momentum) = still holding
    }, { passive: false });

    addEventListener('touchstart', e => { touchY = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
    addEventListener('touchmove', e => {
      if (touchY === null) return;
      const y = e.touches[0].clientY, dy = touchY - y; touchY = y;
      if (!(x > 0 || (dy > 0 && atEnd()))) return;
      e.preventDefault();
      pullBy(dy);                                     // finger down = holding: no timers until it lifts
    }, { passive: false });
    const letGo = () => { if (touchY !== null && x > 0) settle(); touchY = null; };
    addEventListener('touchend', letGo, { passive: true });
    addEventListener('touchcancel', letGo, { passive: true });

    if (q.has('pull')) addEventListener('load', () => { scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }); x = max(); paint(); });   // LAB ONLY: ?pull holds it open
  }

  /* ---- Contact form ---- */
  const form = document.querySelector('[data-contact-form]');
  if (form) {
    // Pre-select the service from links like contact.html?service=finops
    const svc = q.get('service'), sel = form.querySelector('[name="service"]');
    if (svc && sel && [...sel.options].some(o => o.value === svc)) sel.value = svc;
    // Carry context from the Cloud Finder and sky map, e.g. contact.html?about=AWS%20for%20Mainland%20China
    const about = (q.get('about') || '').trim().slice(0, 120), msg = form.querySelector('[name="message"]');
    if (about && msg && !msg.value) msg.value = ZH ? `我想咨询：${about}。

` : `I'd like to talk about ${about}.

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
      <div>${ZH ? '<strong>留言已发送，正在送达。</strong><p>我们会在 1 个工作日内回复。急需联系？请在 Telegram 上找我们。</p>' : '<strong>Message sent. It\'s on its way up.</strong><p>We\'ll reply within 1 business day. Need us sooner? Chat on Telegram.</p>'}</div>
      <button class="close" type="button" aria-label="${ZH ? '关闭' : 'Dismiss'}"><svg class="icon" aria-hidden="true" style="width:18px;height:18px"><use href="#i-close"/></svg></button></div>`;
    wrap.querySelector('.close').addEventListener('click', () => { wrap.innerHTML = ''; });
  }
  if (q.has('sent')) showToast();                     // LAB ONLY: ?sent shows the success toast
  if (q.has('errors') && form) form.requestSubmit();  // LAB ONLY: ?errors shows validation
  if (q.has('menu') && mega) setMega(true);           // LAB ONLY: ?menu opens the dropdown
  if (q.has('drawer') && drawer) { setMenu(true); drawer.querySelector('.drawer-acc')?.click(); }   // LAB ONLY
})();
