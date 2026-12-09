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

  // Words, in English or (on the zh-cn pages) Simplified Chinese
  const T = document.documentElement.lang.startsWith('zh') ? {
    list: a => a.join('、'), selected: (n, l) => `已选择 ${n}。${l}`, cleared: '已取消选择。',
    fits: (l, a) => `最适合“${l}”的平台：${a}。`, all: '显示全部七大云平台。',
    cnNo: '无中国内地区域', cnVia: '通过本地运营商进入中国内地', cnYes: '设有中国内地区域',
    hkYes: '设有香港区域', hkNo: '无香港区域', hkAsk: '香港：请咨询我们',
    bestFor: '最适合：', about: (n, l) => n + (l ? `（${l}）` : ''), ask: n => `咨询 ${n}`, clear: '清除',
    fitsHead: l => `最佳选择 · ${l}`, via: a => `也可通过本地运营商以独立账户接入（虚线圈）：${a}。`,
    fitsHint: '点击任一平台查看推荐理由。仍不确定？欢迎预约免费通话，我们帮您逐一比较；如果维持现状更划算，我们也会如实告知。',
    introHead: '七大云平台，一支团队', introTitle: '请选择一个服务商', introHint: '了解每个平台的强项，以及它是否在香港和中国内地设有区域。'
  } : {
    list: a => a.join(', '), selected: (n, l) => `${n} selected. ${l}`, cleared: 'Selection cleared.',
    fits: (l, a) => `Best fits for ${l}: ${a}.`, all: 'Showing all seven clouds.',
    cnNo: 'No mainland China regions', cnVia: 'Mainland China via a local operator', cnYes: 'Mainland China regions',
    hkYes: 'Hong Kong region', hkNo: 'No Hong Kong region', hkAsk: 'Hong Kong: ask us',
    bestFor: 'Best for:', about: (n, l) => n + (l ? ` for ${l}` : ''), ask: n => `Ask us about ${n}`, clear: 'Clear',
    fitsHead: l => `Best fits · ${l}`, via: a => `Also possible through a local operator, on separate accounts (dashed ring): ${a}.`,
    fitsHint: 'Select one to see why. Not sure? We’ll compare them on a free call, and tell you if staying where you are is the better deal.',
    introHead: 'Seven clouds, one team', introTitle: 'Select a provider', introHint: 'See what each one does best, and whether it runs in Hong Kong and mainland China.'
  };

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
    say(id ? T.selected(byId[id].name, byId[id].line) : T.cleared);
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
        say(T.fits(needLabel(), T.list(fits.map(c => c.name))));
      } else say(T.all);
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
    if (!c.china) return ['no', T.cnNo];
    if (/partner|21vianet/i.test(c.china)) return ['via', T.cnVia];
    return ['yes', T.cnYes];
  }
  function hkFact(c) {
    if (c.hk === true) return ['yes', T.hkYes];
    if (c.hk === false) return ['no', T.hkNo];
    return ['ask', T.hkAsk];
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
      const about = T.about(c.name, need && needLabel());
      detail.innerHTML = `
        <div class="fd-head"><div><p class="fd-title">${esc(c.name)}</p>${c.full !== c.name ? `<p class="fd-sub">${esc(c.full)}</p>` : ''}</div></div>
        <p class="fd-line">${esc(c.line)}</p>
        <p class="fd-best"><strong>${T.bestFor}</strong> ${esc(c.best)}</p>
        <ul class="fd-facts">${facts.map(([k, t]) => `<li class="is-${k}"><span aria-hidden="true">${mark[k]}</span>${esc(t)}</li>`).join('')}</ul>
        <div class="fd-actions"><a class="link-arrow" href="contact.html?about=${encodeURIComponent(about)}">${esc(T.ask(c.name))} <svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></a>${shown === active ? '<button class="fd-clear" type="button" data-clear>' + T.clear + '</button>' : ''}</div>`;
      detail.querySelector('.fd-head').prepend(window.TL_logo(c, 'fd-logo'));
      return;
    }
    if (need) {
      const fits = clouds.filter(c => c.tags.includes(need));
      // Mainland China: say which clouds run there themselves and which go through a local operator
      const direct = need === 'china' ? fits.filter(c => chinaFact(c)[0] === 'yes') : fits;
      const via = need === 'china' ? fits.filter(c => chinaFact(c)[0] === 'via') : [];
      detail.innerHTML = `
        <p class="fd-eyebrow">${esc(T.fitsHead(needLabel()))}</p>
        <p class="fd-title">${esc(T.list(direct.map(c => c.name)))}</p>
        ${via.length ? `<p class="fd-line">${esc(T.via(T.list(via.map(c => c.name))))}</p>` : ''}
        <p class="fd-hint">${esc(T.fitsHint)}</p>`;
      return;
    }
    detail.innerHTML = `
      <p class="fd-eyebrow">${esc(T.introHead)}</p>
      <p class="fd-title">${esc(T.introTitle)}</p>
      <p class="fd-hint">${esc(T.introHint)}</p>`;
  }
  render();

  // LAB ONLY (remove in Phase C): ?open&pick=aws&need=china, for screenshots
  const q = new URLSearchParams(location.search);
  if (q.get('need')) chipsBox?.querySelector(`[data-need="${q.get('need')}"]`)?.click();
  if (q.has('open') && !open) setOpen(true);
  if (q.get('pick') && byId[q.get('pick')]) { active = q.get('pick'); render(); }
})();
