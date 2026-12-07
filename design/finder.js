/* Terralume — Cloud Finder: a big cloud that pops out the seven providers.
   Becomes assets/js/finder.js in Phase C. Needs clouds.js (TL_CLOUDS, TL_NEEDS, TL_logo).
   Interaction: click/Enter the cloud → providers pop out. Hover, focus or tap a provider → its
   details show inside the big cloud (below it on mobile). "What matters most?" chips light up
   the best fits. Esc closes. */
(() => {
  const stage = document.querySelector('[data-finder]');
  if (!stage || !window.TL_CLOUDS) return;

  const clouds = window.TL_CLOUDS, needs = window.TL_NEEDS || [];
  const byId = Object.fromEntries(clouds.map(c => [c.id, c]));
  const cloudBtn = stage.querySelector('.big-cloud');
  const list = stage.querySelector('.fp-list');
  const detail = stage.querySelector('.fp-detail');
  const chipsBox = document.querySelector('[data-needs]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Where each provider lands around the cloud (desktop), as % of the stage
  const POS = [[50, 7], [16, 19], [84, 19], [5, 56], [95, 56], [19, 91], [81, 91]];
  let open = false, active = null, need = null;

  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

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
    const pick = () => { if (open) { active = c.id; render(); } };
    b.addEventListener('mouseenter', pick);
    b.addEventListener('focus', pick);
    b.addEventListener('click', pick);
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
      active = null;
      if (!open) setOpen(true); else render();
    });
  }

  /* ---- Open / close ---- */
  function setOpen(v) {
    open = v;
    stage.classList.toggle('is-open', v);
    cloudBtn.setAttribute('aria-expanded', v);
    // Closed: the visible prompt is the name (label-in-name). Open: the prompt is hidden, so name it.
    if (v) cloudBtn.setAttribute('aria-label', 'Close the cloud'); else cloudBtn.removeAttribute('aria-label');
    if (v && !reduce.matches) {
      cloudBtn.classList.remove('puff');
      void cloudBtn.offsetWidth;            // restart the animation
      cloudBtn.classList.add('puff');
    }
    if (!v) active = null;
    render();
  }
  cloudBtn.addEventListener('click', () => setOpen(!open));
  cloudBtn.addEventListener('animationend', e => { if (e.animationName === 'puff') cloudBtn.classList.remove('puff'); });
  stage.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { setOpen(false); cloudBtn.focus(); } });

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
    list.querySelectorAll('.fp').forEach(b => {
      const c = byId[b.dataset.id];
      const match = !!need && c.tags.includes(need);
      b.classList.toggle('is-match', match);
      b.classList.toggle('is-dim', !!need && !match);
      b.setAttribute('aria-pressed', b.dataset.id === active);
    });

    if (!open) { detail.innerHTML = ''; return; }

    if (active) {
      const c = byId[active];
      const facts = [hkFact(c), chinaFact(c)];
      detail.innerHTML = `
        <div class="fd-head"><div><p class="fd-title">${esc(c.name)}</p>${c.full !== c.name ? `<p class="fd-sub">${esc(c.full)}</p>` : ''}</div></div>
        <p class="fd-line">${esc(c.line)}</p>
        <p class="fd-best"><strong>Best for:</strong> ${esc(c.best)}</p>
        <ul class="fd-facts">${facts.map(([k, t]) => `<li class="is-${k}"><span aria-hidden="true">${mark[k]}</span>${esc(t)}</li>`).join('')}</ul>
        <a class="link-arrow" href="contact.html" data-cloud="${esc(c.id)}">Ask us about ${esc(c.name)} <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>`;
      detail.querySelector('.fd-head').prepend(window.TL_logo(c, 'fd-logo'));
      return;
    }
    if (need) {
      const label = (needs.find(n => n.id === need) || {}).label || '';
      const fits = clouds.filter(c => c.tags.includes(need)).map(c => c.name);
      detail.innerHTML = `
        <p class="fd-eyebrow">Best fits · ${esc(label)}</p>
        <p class="fd-title">${esc(fits.join(', '))}</p>
        <p class="fd-hint">Hover or tap one to see why. Not sure? We’ll compare them for you on a free call.</p>`;
      return;
    }
    detail.innerHTML = `
      <p class="fd-eyebrow">Seven clouds, one team</p>
      <p class="fd-title">Hover or tap a provider</p>
      <p class="fd-hint">See what each one does best, and whether it runs in Hong Kong and mainland China.</p>`;
  }
  render();

  // LAB ONLY (remove in Phase C): ?open&pick=aws&need=china, for screenshots
  const q = new URLSearchParams(location.search);
  if (q.get('need')) chipsBox?.querySelector(`[data-need="${q.get('need')}"]`)?.click();
  if (q.has('open') && !open) setOpen(true);
  if (q.get('pick') && byId[q.get('pick')]) { active = q.get('pick'); render(); }
})();
