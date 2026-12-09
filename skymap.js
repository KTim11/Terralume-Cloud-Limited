/* Terralume — Sky map: cloud regions shown as stars on a night sky.
   Becomes assets/js/skymap.js in Phase C. Needs clouds.js and regions.js.
   Hover or focus a star to preview it; click or tap to select it (again, or Esc, to clear).
   Provider chips dim the other stars. Only the selection is announced to screen readers.
   Brighter star = more clouds in that city. Hong Kong (home) is the sun-coloured star. */
(() => {
  const root = document.querySelector('[data-skymap]');
  if (!root || !window.TL_REGIONS || !window.TL_CLOUDS) return;

  const R = window.TL_REGIONS, C = window.TL_CLOUDS, M = window.TL_MAP;
  const cloudById = Object.fromEntries(C.map(c => [c.id, c]));
  const W = 1100, H = 880;                                   // svg units: 10 per degree
  const X = lon => (lon - M.w) / (M.e - M.w) * W;
  const Y = lat => (M.n - lat) / (M.n - M.s) * H;
  const home = R.find(r => r.home);

  const svg = root.querySelector('.sm-lines');
  const starsBox = root.querySelector('.sm-stars');
  const card = root.querySelector('.sm-card');
  const chips = root.querySelector('[data-sm-filter]');
  const listBox = root.querySelector('[data-sm-list]');
  const status = root.querySelector('[data-sm-status]');
  const ask = root.querySelector('[data-sm-ask]');
  const listDetails = root.querySelector('.sm-list');
  const NS = 'http://www.w3.org/2000/svg';
  let active = null, preview = null, filter = null;

  const T = document.documentElement.lang.startsWith('zh') ? {
    equator: '赤道', list: a => a.join('、'), of: (n, t) => `${t} 个云平台中的 ${n} 个`, allClouds: '全部云平台',
    selected: (c, n, t) => `已选择${c}：${t} 个云平台中有 ${n} 个在此设有区域。`, cleared: '已取消选择。',
    home: '（我们的总部）', askCity: c => `咨询${c} `, askAny: '咨询某个区域 ', aboutCity: c => `${c}的云区域`, aboutAny: '云区域',
    homeTag: '我们的总部', line: (n, t) => `七大云平台中有 <strong>${n} 个</strong>在此设有区域。`,
    noteHome: '我们的团队就在这里，按香港时间工作。', noteCn: '在中国内地托管的公开网站需要办理 ICP备案，我们会与您一起准备。',
    oneHead: '仅显示一个云平台', runs: (n, t, list) => `在其中 <strong>${n} 座城市</strong>设有区域：${list}。`,
    introHead: '亚太地区', introTitle: (r, c) => `${r} 座城市，${c} 个云平台`,
    introLine: '点击一颗星，查看哪些云平台在那里运行。星星越亮，选择越多。',
    legend: '<span class="sc-key sc-key--home" aria-hidden="true"></span>香港，我们的总部 <span class="sc-key" aria-hidden="true"></span>云区域'
  } : {
    equator: 'EQUATOR', list: a => a.join(', '), of: (n, t) => `${n} of ${t} clouds`, allClouds: 'All clouds',
    selected: (c, n, t) => `${c} selected: ${n} of ${t} clouds run a region here.`, cleared: 'Selection cleared.',
    home: ' (our home)', askCity: c => `Ask about ${c} `, askAny: 'Ask about a region ', aboutCity: c => 'cloud regions in ' + c, aboutAny: 'cloud regions',
    homeTag: 'Our home', line: (n, t) => `<strong>${n} of ${t}</strong> of the seven clouds run a region here.`,
    noteHome: 'Our team is based here and works Hong Kong hours.', noteCn: 'Public websites hosted in mainland China need an ICP filing. We prepare it with you.',
    oneHead: 'Showing one cloud', runs: (n, t, list) => `Runs regions in <strong>${n} of these ${t} cities</strong>: ${list}.`,
    introHead: 'Asia-Pacific', introTitle: (r, c) => `${r} cities, ${c} clouds`,
    introLine: 'Select a star to see which clouds run there. The brighter the star, the more choice you have.',
    legend: '<span class="sc-key sc-key--home" aria-hidden="true"></span>Hong Kong, our home <span class="sc-key" aria-hidden="true"></span>Cloud region'
  };
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const el = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

  /* ---- Faint graticule: every 20°, equator a little brighter ---- */
  const grat = el('g', { class: 'sm-grat' });
  for (let lon = 80; lon <= 170; lon += 20) grat.append(el('line', { x1: X(lon), x2: X(lon), y1: 0, y2: H }));
  for (let lat = 40; lat >= -40; lat -= 20) grat.append(el('line', { x1: 0, x2: W, y1: Y(lat), y2: Y(lat) }));
  grat.append(el('line', { x1: 0, x2: W, y1: Y(0), y2: Y(0), class: 'sm-eq' }));
  const eqLabel = el('text', { x: 8, y: Y(0) - 8, class: 'sm-eq-label' }); eqLabel.textContent = T.equator;
  grat.append(eqLabel);
  svg.append(grat);

  /* ---- Constellation: an arc from Hong Kong, our base, to every city ---- */
  const links = {};
  const hx = X(home.lon), hy = Y(home.lat);
  R.filter(r => !r.home).forEach(r => {
    const x = X(r.lon), y = Y(r.lat), mx = (hx + x) / 2, my = (hy + y) / 2;
    const dx = x - hx, dy = y - hy, len = Math.hypot(dx, dy) || 1, bend = len * 0.12;
    const cx = mx - dy / len * bend, cy = my + dx / len * bend;   // always bow to the same side
    const p = el('path', { d: `M${hx} ${hy} Q${cx} ${cy} ${x} ${y}`, class: 'sm-link' });
    links[r.id] = p;
    svg.append(p);
  });

  /* ---- Stars (real buttons, placed over the svg by %) ---- */
  R.forEach((r, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `sm-star sm-star--${r.label}` + (r.home ? ' is-home' : '');
    b.dataset.id = r.id;
    b.setAttribute('aria-pressed', 'false');
    b.style.setProperty('--x', (X(r.lon) / W * 100) + '%');
    b.style.setProperty('--y', (Y(r.lat) / H * 100) + '%');
    b.style.setProperty('--s', (5 + r.clouds.length * 1.4) + 'px');   // more clouds → bigger, brighter
    b.style.setProperty('--d', (-(i * 0.73) % 4) + 's');
    b.innerHTML = `<span class="sm-dot" aria-hidden="true"></span><span class="sm-label">${esc(r.city)}</span>` +
      `<span class="visually-hidden">, ${T.of(r.clouds.length, C.length)}</span>`;
    const show = () => { preview = r.id; render(); };
    const hide = () => { if (preview === r.id) { preview = null; render(); } };
    b.addEventListener('mouseenter', show);
    b.addEventListener('mouseleave', hide);
    b.addEventListener('focus', show);
    b.addEventListener('blur', hide);
    b.addEventListener('click', () => select(active === r.id ? null : r.id));
    li.append(b);
    starsBox.append(li);
  });

  /* ---- Provider filter chips ---- */
  const addChip = (id, label) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.cloud = id || '';
    b.textContent = label;
    b.setAttribute('aria-pressed', String(!id));
    chips.append(b);
  };
  addChip(null, T.allClouds);
  C.forEach(c => addChip(c.id, c.name));
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    filter = b.dataset.cloud || null;
    chips.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.cloud || null) === filter)));
    if (active && filter && !byId(active).clouds.includes(filter)) active = null;
    render();
  });

  function select(id) {
    active = id; preview = null; render();
    if (status) status.textContent = id ? T.selected(byId(id).city, byId(id).clouds.length, C.length) : T.cleared;
  }
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && active) select(null); });
  // Phones: the map is too small to tap accurately, so the list leads and the map illustrates
  if (listDetails && matchMedia('(max-width: 600px)').matches) listDetails.open = true;

  /* ---- Text version of the map ---- */
  if (listBox) {
    listBox.innerHTML = R.map(r => `<li><strong>${esc(r.city)}</strong>${r.home ? T.home : ''}: ${esc(T.list(r.clouds.map(id => cloudById[id].name)))}</li>`).join('');
  }
  document.querySelectorAll('[data-stat="cities"]').forEach(n => { n.textContent = R.length; });

  function byId(id) { return R.find(r => r.id === id); }

  /* ---- Card ---- */
  function cloudPills(ids) {
    const ul = document.createElement('ul');
    ul.className = 'sc-clouds';
    ids.forEach(id => {
      const c = cloudById[id], li = document.createElement('li');
      if (filter === id) li.className = 'is-on';
      li.append(window.TL_logo(c, 'sc-logo'), document.createTextNode(c.name));
      ul.append(li);
    });
    return ul;
  }

  function render() {
    const shown = preview || active;
    if (ask) {
      const r = active && byId(active);
      ask.href = 'contact.html?about=' + encodeURIComponent(r ? T.aboutCity(r.city) : T.aboutAny);
      ask.firstChild.textContent = r ? T.askCity(r.city) : T.askAny;
    }
    starsBox.querySelectorAll('.sm-star').forEach(b => {
      const r = byId(b.dataset.id);
      const off = !!filter && !r.clouds.includes(filter);
      b.classList.toggle('is-off', off);
      b.setAttribute('aria-pressed', String(b.dataset.id === active));
      const link = links[r.id];
      if (link) {
        link.classList.toggle('is-off', off);
        link.classList.toggle('is-on', r.id === shown);
      }
    });

    if (shown) {
      const r = byId(shown);
      card.innerHTML = `
        <p class="sc-eyebrow">${esc(r.country)}</p>
        <p class="sc-title">${esc(r.city)}${r.home ? ` <span class="sc-home">${T.homeTag}</span>` : ''}</p>
        <p class="sc-line">${T.line(r.clouds.length, C.length)}</p>`;
      card.append(cloudPills(r.clouds));
      const note = r.home ? T.noteHome
        : r.cn ? T.noteCn
        : '';
      if (note) card.insertAdjacentHTML('beforeend', `<p class="sc-note">${esc(note)}</p>`);
      return;
    }
    if (filter) {
      const c = cloudById[filter];
      const cities = R.filter(r => r.clouds.includes(filter));
      card.innerHTML = `
        <p class="sc-eyebrow">${T.oneHead}</p>
        <p class="sc-title">${esc(c.name)}</p>
        <p class="sc-line">${T.runs(cities.length, R.length, esc(T.list(cities.map(r => r.city))))}</p>`;
      return;
    }
    card.innerHTML = `
      <p class="sc-eyebrow">${T.introHead}</p>
      <p class="sc-title">${T.introTitle(R.length, C.length)}</p>
      <p class="sc-line">${T.introLine}</p>
      <p class="sc-legend">${T.legend}</p>`;
  }
  render();

  // LAB ONLY (remove in Phase C): ?star=tokyo&cloud=aws, for screenshots
  const q = new URLSearchParams(location.search);
  if (q.get('cloud')) chips.querySelector(`[data-cloud="${q.get('cloud')}"]`)?.click();
  if (q.get('star') && byId(q.get('star'))) { active = q.get('star'); render(); }
})();
