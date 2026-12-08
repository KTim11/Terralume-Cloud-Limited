/* Terralume — Cloud Finder: a big cloud that pops out the seven providers.
   Becomes assets/js/finder.js in Phase C. Needs clouds.js (TL_CLOUDS, TL_NEEDS, TL_logo).
   Without JS (or before it runs) the providers sit in place around the cloud. With JS the stage
   is "armed": providers wait inside the cloud and pop out once it scrolls into view (at once with
   reduced motion). Hover or focus a provider to preview it; click or tap to select it (again, Esc
   or "Clear" to clear). Only selections are announced. "What matters most?" chips light up the
   best fits; clouds that reach mainland China only through a local operator get a dashed ring. */
(() => {
  const stage = document.querySelector('[data-finder]');
  if (!stage || !window.TL_CLOUDS) return;

  const clouds = window.TL_CLOUDS, needs = window.TL_NEEDS || [];
  const byId = Object.fromEntries(clouds.map(c => [c.id, c]));
  const cloudArt = stage.querySelector('.big-cloud');
  const list = stage.querySelector('.fp-list');
  const detail = stage.querySelector('.fp-detail');
  const status = document.querySelector('[data-finder-status]');
  const chipsBox = document.querySelector('[data-needs]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Where each provider lands around the cloud (desktop), as % of the stage
  const POS = [[50, 7], [16, 19], [84, 19], [5, 56], [95, 56], [19, 91], [81, 91]];
  let open = false, active = null, preview = null, need = null;

  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const say = t => { if (status) status.textContent = t; };
  const needLabel = () => (needs.find(n => n.id === need) || {}).label || '';

  /* ---- Build provider bubbles ---- */
  clouds.forEach((c, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fp';
    b.dataset.id = c.id;
    b.setAttribute('aria-pressed', 'false');
    b.style.setProperty('--x', POS[i % POS.length][0] + '%');
    b.style.setProperty('--y', POS[i % POS.length][1] + '%');
    b.style.setProperty('--i', i);
    b.append(window.TL_logo(c, 'fp-logo'));
    const name = document.createElement('span');
    name.className = 'fp-name';
    name.textContent = c.name;
    b.append(name);
    li.append(b);
    list.append(li);
    const show = () => { if (open) { preview = c.id; render(); } };
    const hide = () => { if (preview === c.id) { preview = null; render(); } };
    b.addEventListener('mouseenter', show);
    b.addEventListener('mouseleave', hide);
    b.addEventListener('focus', show);
    b.addEventListener('blur', hide);
    b.addEventListener('click', () => { if (!open) setOpen(true); select(active === c.id ? null : c.id); });
  });

  function select(id) {
    active = id; preview = null; render();
    say(id ? `${byId[id].name} selected. ${byId[id].line}` : 'Selection cleared.');
  }
  stage.addEventListener('keydown', e => { if (e.key === 'Escape' && active) select(null); });
  detail.addEventListener('click', e => {
    if (!e.target.closest('[data-clear]')) return;
    const was = active;
    select(null);
    list.querySelector(`[data-id="${was}"]`)?.focus();   // keep focus near where it was, without reopening the preview
    preview = null; render();
  });

  /* ---- Need chips ---- */
  if (chipsBox) {
    needs.forEach(n => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.need = n.id;
      b.textContent = n.label;
      b.setAttribute('aria-pressed', 'false');
      chipsBox.append(b);
    });
    chipsBox.addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (!b) return;
      need = need === b.dataset.need ? null : b.dataset.need;
      chipsBox.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x.dataset.need === need));
      active = null; preview = null;
      if (!open) setOpen(true); else render();   // a chip used before the reveal opens it at once
      if (need) {
        const fits = clouds.filter(c => c.tags.includes(need));
        say(`Best fits for ${needLabel()}: ${fits.map(c => c.name).join(', ')}.`);
      } else say('Showing all seven clouds.');
    });
  }

  /* ---- Open / close ---- */
  function setOpen(v) {
    open = v;
    stage.classList.toggle('is-open', v);
    if (v && !reduce.matches) cloudArt.classList.add('puff');
    render();
  }
  cloudArt.addEventListener('animationend', e => { if (e.animationName === 'puff') cloudArt.classList.remove('puff'); });
  // Reveal once, when most of the stage is on screen. No observer or reduced motion: open straight away.
  if (reduce.matches || !('IntersectionObserver' in window)) setOpen(true);
  else {
    stage.classList.add('is-armed');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!open) setOpen(true); io.disconnect(); } }, { threshold: .35 });
    io.observe(stage);
    addEventListener('beforeprint', () => { if (!open) setOpen(true); });
  }

  /* ---- Detail panel ---- */
  function chinaFact(c) {
    if (!c.china) return ['no', 'No mainland China regions'];
    if (/partner|21vianet/i.test(c.china)) return ['via', 'Mainland China via a local operator'];
    return ['yes', 'Mainland China regions'];
  }
  function hkFact(c) {
    if (c.hk === true) return ['yes', 'Hong Kong region'];
    if (c.hk === false) return ['no', 'No Hong Kong region'];
    return ['ask', 'Hong Kong: ask us'];
  }
  const mark = { yes: '✓', via: '✓', no: '–', ask: '?' };

  function render() {
    const shown = preview || active;
    list.querySelectorAll('.fp').forEach(b => {
      const c = byId[b.dataset.id];
      const match = !!need && c.tags.includes(need);
      b.classList.toggle('is-match', match);
      b.classList.toggle('is-via', match && need === 'china' && chinaFact(c)[0] === 'via');
      b.classList.toggle('is-dim', !!need && !match);
      b.classList.toggle('is-preview', b.dataset.id === preview && preview !== active);
      b.setAttribute('aria-pressed', b.dataset.id === active);
    });

    if (shown) {
      const c = byId[shown];
      const facts = [hkFact(c), chinaFact(c)];
      const about = c.name + (need ? ` for ${needLabel()}` : '');
      detail.innerHTML = `
        <div class="fd-head"><div><p class="fd-title">${esc(c.name)}</p>${c.full !== c.name ? `<p class="fd-sub">${esc(c.full)}</p>` : ''}</div></div>
        <p class="fd-line">${esc(c.line)}</p>
        <p class="fd-best"><strong>Best for:</strong> ${esc(c.best)}</p>
        <ul class="fd-facts">${facts.map(([k, t]) => `<li class="is-${k}"><span aria-hidden="true">${mark[k]}</span>${esc(t)}</li>`).join('')}</ul>
        <div class="fd-actions"><a class="link-arrow" href="contact.html?about=${encodeURIComponent(about)}">Ask us about ${esc(c.name)} <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>${shown === active ? '<button class="fd-clear" type="button" data-clear>Clear</button>' : ''}</div>`;
      detail.querySelector('.fd-head').prepend(window.TL_logo(c, 'fd-logo'));
      return;
    }
    if (need) {
      const fits = clouds.filter(c => c.tags.includes(need));
      // Mainland China: say which clouds run there themselves and which go through a local operator
      const direct = need === 'china' ? fits.filter(c => chinaFact(c)[0] === 'yes') : fits;
      const via = need === 'china' ? fits.filter(c => chinaFact(c)[0] === 'via') : [];
      detail.innerHTML = `
        <p class="fd-eyebrow">Best fits · ${esc(needLabel())}</p>
        <p class="fd-title">${esc(direct.map(c => c.name).join(', '))}</p>
        ${via.length ? `<p class="fd-line">Also possible through a local operator, on separate accounts (dashed ring): ${esc(via.map(c => c.name).join(', '))}.</p>` : ''}
        <p class="fd-hint">Select one to see why. Not sure? We’ll compare them on a free call, and tell you if staying where you are is the better deal.</p>`;
      return;
    }
    detail.innerHTML = `
      <p class="fd-eyebrow">Seven clouds, one team</p>
      <p class="fd-title">Select a provider</p>
      <p class="fd-hint">See what each one does best, and whether it runs in Hong Kong and mainland China.</p>`;
  }
  render();

  // LAB ONLY (remove in Phase C): ?open&pick=aws&need=china, for screenshots
  const q = new URLSearchParams(location.search);
  if (q.get('need')) chipsBox?.querySelector(`[data-need="${q.get('need')}"]`)?.click();
  if (q.has('open') && !open) setOpen(true);
  if (q.get('pick') && byId[q.get('pick')]) { active = q.get('pick'); render(); }
})();
