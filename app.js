(() => {
  const CARS = window.CARS || [];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const byId = Object.fromEntries(CARS.map(c => [c.id, c]));

  const LAKH = 100000, CRORE = 10000000;
  const money = p => p >= CRORE ? `৳ ${(p / CRORE).toFixed(2).replace(/\.?0+$/, '')} Cr` : `৳ ${Math.round(p / LAKH)} Lakh`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const count = (key, val) => CARS.filter(c => c[key] === val).length;
  const uniq = arr => [...new Set(arr)].filter(Boolean);

  if (hasGsap && !reduced) document.documentElement.classList.add('js');
  $('#yr').textContent = new Date().getFullYear();

  /* ================= SMOOTH SCROLL ================= */
  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollTo = target => lenis ? lenis.scrollTo(target, { offset: -70, duration: 1.4 }) : $(target).scrollIntoView({ behavior: 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2 || !$(id)) return;
    e.preventDefault();
    nav.classList.remove('is-open');
    scrollTo(id);
  }));

  /* ================= NAV ================= */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    $('#burger').setAttribute('aria-expanded', open);
  });

  /* ================= HERO 3D STAGE ================= */
  const FEATURED = ['2024-toyota-land-cruiser-lc300', '2020-range-rover-autobiography-review', '2025-toyota-land-cruiser-prado',
    'mercedes-benz-c-class-2024-bset-sedan', 'brand-new-land-cruiser-zx-2023', 'bmw-328i-sport-version-2024-best-sedan', 'honda-civic-2020-best-review',
    'toyota-vellfire-executive-lounge-hybrid-ready-st', '2023-toyota-rav4-hybrid-adventure-trd'].map(id => byId[id]).filter(Boolean);
  const NAMES = { // display names for the hero (listing titles carry SEO words)
    '2024-toyota-land-cruiser-lc300': 'Land Cruiser LC300', '2020-range-rover-autobiography-review': 'Range Rover Autobiography',
    '2025-toyota-land-cruiser-prado': 'Land Cruiser Prado', 'mercedes-benz-c-class-2024-bset-sedan': 'C-Class',
    'brand-new-land-cruiser-zx-2023': 'Land Cruiser ZX', 'bmw-328i-sport-version-2024-best-sedan': '328i Sport', 'honda-civic-2020-best-review': 'Civic',
    'toyota-vellfire-executive-lounge-hybrid-ready-st': 'Vellfire Executive Lounge', '2023-toyota-rav4-hybrid-adventure-trd': 'RAV4 Adventure Hybrid'
  };
  const track = $('#track'), info = $('#heroInfo'), bar = $('#bar');
  let active = 0, timer = null, swapT = null;
  const AUTOPLAY = 6500;

  // every featured car needs a background-removed assets/cars/<id>-hero.webp
  track.innerHTML = FEATURED.map((c, i) => `<div class="slide" data-i="${i}" role="group" aria-label="${esc(c.brand)} ${esc(NAMES[c.id])}">
      <img src="assets/cars/${c.id}-hero.webp" alt="${esc(c.title)}" ${i > 2 ? 'loading="lazy"' : ''}></div>`).join('');
  const slides = $$('.slide', track);
  $('#tot').textContent = String(FEATURED.length).padStart(2, '0');
  // one segment per car; the autoplay bar lives inside the active segment
  $('#segs').insertAdjacentHTML('beforeend', FEATURED.map((c, i) => `<button class="pip" data-i="${i}" aria-label="Show ${esc(NAMES[c.id])}"><i></i></button>`).join(''));
  const segs = $$('.pip');
  segs.forEach(s => s.addEventListener('click', () => go(+s.dataset.i)));

  // one car on stage; the outgoing one drives off one side, the next rolls in from the other
  // active car gets no transform at all: a composited 3D layer is resampled by the GPU and looks soft
  const slideTransform = off => off ? `translate3d(${Math.sign(off) * 55}%,0,-260px)` : 'none';
  function layout() {
    const n = FEATURED.length;
    slides.forEach((el, i) => {
      let off = i - active;
      if (off > n / 2) off -= n;
      if (off < -n / 2) off += n;
      const a = Math.abs(off);
      el.dataset.base = slideTransform(off);
      el.style.transform = el.dataset.base;
      el.style.opacity = a ? 0 : 1;
      el.style.filter = a ? 'brightness(.3) blur(6px)' : 'none';
      el.style.zIndex = 10 - a;
      el.style.pointerEvents = a ? 'none' : 'auto';
      el.classList.toggle('is-active', a === 0);
      el.setAttribute('aria-hidden', a !== 0);
    });
    segs.forEach((s, i) => { s.classList.toggle('is-active', i === active); s.classList.toggle('is-done', i < active); });
    const slot = $('i', segs[active]);
    if (bar.parentNode !== slot) slot.appendChild(bar); // re-inserting would cancel the running progress transition
  }
  function fillInfo() {
    const c = FEATURED[active];
    $('#hCond').textContent = c.condition === 'New' ? 'Brand new' : 'Reconditioned';
    $('#hBrand').textContent = c.brand;
    $('#hModel').textContent = NAMES[c.id];
    $('#hSpecs').innerHTML = [c.year, c.fuel, c.drive, c.transmission, c.body].filter(Boolean).map(s => `<li>${esc(s)}</li>`).join('');
    $('#hPrice').textContent = money(c.price);
    const word = $('#heroWord');
    word.textContent = c.brand.toUpperCase();
    word.style.fontSize = `min(${(95 / c.brand.length).toFixed(1)}vw, 280px)`; // long brand names still fit
    $('#cur').textContent = String(active + 1).padStart(2, '0');
  }
  function go(i) {
    active = (i + FEATURED.length) % FEATURED.length;
    layout();
    info.classList.add('is-swapping');
    clearTimeout(swapT);
    swapT = setTimeout(() => { fillInfo(); info.classList.remove('is-swapping'); }, reduced ? 0 : 380);
    if (hasGsap && !reduced) gsap.fromTo('#heroWord', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', delay: .2 });
    restartTimer();
  }
  function restartTimer() {
    clearTimeout(timer);
    bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)';
    if (reduced) return;
    void bar.offsetWidth; // restart the CSS transition
    bar.style.transition = `transform ${AUTOPLAY}ms linear`; bar.style.transform = 'scaleX(1)';
    timer = setTimeout(() => go(active + 1), AUTOPLAY);
  }
  function pause() { clearTimeout(timer); bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; }

  $('#next').addEventListener('click', () => go(active + 1));
  $('#prev').addEventListener('click', () => go(active - 1));
  track.addEventListener('click', e => {
    const s = e.target.closest('.slide'); if (!s) return;
    const i = +s.dataset.i;
    i === active ? openCar(FEATURED[i]) : go(i);
  });
  $('#hView').addEventListener('click', () => openCar(FEATURED[active]));
  addEventListener('keydown', e => {
    if (!$('#modal').hidden || scrollY > innerHeight * .6) return;
    if (e.key === 'ArrowRight') go(active + 1);
    if (e.key === 'ArrowLeft') go(active - 1);
  });
  // swipe
  let sx = null;
  track.addEventListener('pointerdown', e => { sx = e.clientX; }, { passive: true });
  addEventListener('pointerup', e => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1));
  });
  // no mouse tilt: rotating the photo in 3D made it render blurry
  if (fine && !reduced) {
    $('#stage').addEventListener('mouseenter', pause);
    $('#stage').addEventListener('mouseleave', restartTimer);
  }
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : restartTimer());
  addEventListener('resize', layout);
  layout(); fillInfo(); restartTimer();

  /* ================= STATS ================= */
  $('#statCars').dataset.count = CARS.length;

  /* ================= BRANDS ================= */
  const brands = uniq(CARS.map(c => c.brand)).sort((a, b) => count('brand', b) - count('brand', a));
  $('#brandGrid').innerHTML = brands.map(b => `<button class="brand reveal" data-brand="${esc(b)}"><i class="brand__logo" style="--logo: url('assets/brands/${b.toLowerCase().replace(/\s+/g, '-')}.svg')" aria-hidden="true"></i><b>${esc(b)}</b><span>${count('brand', b)} ${count('brand', b) > 1 ? 'cars' : 'car'}</span></button>`).join('');
  $$('.brand').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    el.addEventListener('click', () => { resetFilters(false); state.brand = el.dataset.brand; syncUI(); render(); scrollTo('#inventory'); });
  });

  /* ================= BODY TYPES ================= */
  // each of these has a background-removed assets/cars/<id>-hero.webp
  const TYPE_IMG = { SUV: '2025-toyota-land-cruiser-prado', Sedan: 'bmw-328i-sport-version-2024-best-sedan', Microbus: 'toyota-vellfire-executive-lounge-hybrid-ready-st', Hatchback: 'new-toyota-yaris-cross-z-hybrid-2024', Van: 'toyota-freezer-low-box-van-2020' };
  const bodies = uniq(CARS.map(c => c.body)).sort((a, b) => count('body', b) - count('body', a));
  $('#typeRail').innerHTML = bodies.map((b, i) => {
    const src = TYPE_IMG[b] ? `assets/cars/${TYPE_IMG[b]}-hero.webp` : CARS.find(c => c.body === b).images[0];
    return `<button class="type" data-body="${esc(b)}">
      <span class="type__name"><small>${String(i + 1).padStart(2, '0')}</small><b>${esc(b)}</b></span>
      <img src="${src}" alt="" loading="lazy">
      <span class="type__meta"><span>${count('body', b)} in stock</span><i class="type__go" aria-hidden="true">→</i></span></button>`;
  }).join('');
  $$('.type').forEach(el => el.addEventListener('click', () => { resetFilters(false); state.body = [el.dataset.body]; syncUI(); render(); scrollTo('#inventory'); }));

  /* ================= INVENTORY & FILTERS ================= */
  const STEP = 5 * LAKH;
  const prices = CARS.map(c => c.price);
  const P_MIN = Math.floor(Math.min(...prices) / STEP) * STEP, P_MAX = Math.ceil(Math.max(...prices) / STEP) * STEP;
  const years = uniq(CARS.map(c => c.year)).sort();
  const PAGE = 12;
  const blank = () => ({ q: '', cond: '', brand: '', model: '', pMin: P_MIN, pMax: P_MAX, yMin: years[0], yMax: years.at(-1), body: [], fuel: [], sort: 'new' });
  let state = blank(), shown = PAGE;

  const fBrand = $('#fBrand'), fModel = $('#fModel'), pMin = $('#pMin'), pMax = $('#pMax'), yMin = $('#yMin'), yMax = $('#yMax');
  fBrand.innerHTML = `<option value="">All brands</option>` + brands.map(b => `<option>${esc(b)}</option>`).join('');
  [pMin, pMax].forEach(r => Object.assign(r, { min: P_MIN, max: P_MAX, step: STEP }));
  const yearOpts = years.map(y => `<option>${y}</option>`).join('');
  yMin.innerHTML = yearOpts; yMax.innerHTML = yearOpts;

  const chipGroup = (el, key, values) => {
    el.innerHTML = values.map(v => `<button class="chip" data-v="${esc(v)}">${esc(v)}<small>${count(key, v)}</small></button>`).join('');
    el.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      const arr = state[key], v = b.dataset.v;
      state[key] = arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
      shown = PAGE; syncUI(); render();
    });
  };
  chipGroup($('#fBody'), 'body', bodies);
  chipGroup($('#fFuel'), 'fuel', uniq(CARS.map(c => c.fuel)));

  function fillModels() {
    const models = uniq(CARS.filter(c => !state.brand || c.brand === state.brand).map(c => c.model)).sort();
    if (!models.includes(state.model)) state.model = '';
    fModel.innerHTML = `<option value="">All models</option>` + models.map(m => `<option>${esc(m)}</option>`).join('');
    fModel.value = state.model;
  }
  function syncUI() {
    $('#q').value = state.q;
    $$('#fCond button').forEach(b => b.classList.toggle('on', b.dataset.v === state.cond));
    fBrand.value = state.brand; fillModels();
    pMin.value = state.pMin; pMax.value = state.pMax;
    const span = P_MAX - P_MIN;
    $('#pFill').style.left = `${(state.pMin - P_MIN) / span * 100}%`;
    $('#pFill').style.right = `${100 - (state.pMax - P_MIN) / span * 100}%`;
    $('#priceOut').textContent = `${money(state.pMin)} – ${money(state.pMax)}`;
    yMin.value = state.yMin; yMax.value = state.yMax;
    $$('#fBody .chip').forEach(b => b.classList.toggle('on', state.body.includes(b.dataset.v)));
    $$('#fFuel .chip').forEach(b => b.classList.toggle('on', state.fuel.includes(b.dataset.v)));
    $('#sort').value = state.sort;
  }
  function filtered() {
    const q = state.q.trim().toLowerCase();
    const list = CARS.filter(c =>
      (!q || `${c.title} ${c.brand} ${c.model}`.toLowerCase().includes(q)) &&
      (!state.cond || c.condition === state.cond) &&
      (!state.brand || c.brand === state.brand) &&
      (!state.model || c.model === state.model) &&
      c.price >= state.pMin && c.price <= state.pMax &&
      c.year >= state.yMin && c.year <= state.yMax &&
      (!state.body.length || state.body.includes(c.body)) &&
      (!state.fuel.length || state.fuel.includes(c.fuel)));
    const sorters = { new: (a, b) => b.year - a.year || b.price - a.price, pa: (a, b) => a.price - b.price, pd: (a, b) => b.price - a.price, ya: (a, b) => a.year - b.year };
    return list.sort(sorters[state.sort]);
  }
  const card = c => `<button class="card" data-id="${c.id}">
      <div class="card__img"><img src="${c.images[0]}" alt="${esc(c.title)}" loading="lazy"><span class="tag ${c.condition === 'New' ? 'new' : ''}">${c.condition === 'New' ? 'Brand new' : 'Recon'}</span></div>
      <div class="card__body">
        <p class="card__brand">${esc(c.brand)} · ${c.year}</p>
        <h3>${esc(c.title)}</h3>
        <ul class="card__specs">${[c.body, c.fuel, c.drive].filter(Boolean).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        <div class="card__foot"><span class="card__price">${money(c.price)}</span><span class="card__go"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div>
      </div></button>`;

  function activeChips() {
    const chips = [];
    if (state.q) chips.push(['q', `“${state.q}”`]);
    if (state.cond) chips.push(['cond', state.cond]);
    if (state.brand) chips.push(['brand', state.brand]);
    if (state.model) chips.push(['model', state.model]);
    if (state.pMin !== P_MIN || state.pMax !== P_MAX) chips.push(['price', `${money(state.pMin)} – ${money(state.pMax)}`]);
    if (state.yMin !== years[0] || state.yMax !== years.at(-1)) chips.push(['year', `${state.yMin} – ${state.yMax}`]);
    state.body.forEach(v => chips.push(['body:' + v, v]));
    state.fuel.forEach(v => chips.push(['fuel:' + v, v]));
    $('#activeChips').innerHTML = chips.map(([k, l]) => `<button class="chip" data-k="${esc(k)}" aria-label="Remove filter ${esc(l)}">${esc(l)}</button>`).join('');
  }
  $('#activeChips').addEventListener('click', e => {
    const k = e.target.closest('.chip')?.dataset.k; if (!k) return;
    const b = blank();
    if (k === 'price') { state.pMin = b.pMin; state.pMax = b.pMax; }
    else if (k === 'year') { state.yMin = b.yMin; state.yMax = b.yMax; }
    else if (k.includes(':')) { const [key, v] = k.split(':'); state[key] = state[key].filter(x => x !== v); }
    else { state[k] = b[k]; if (k === 'brand') state.model = ''; }
    shown = PAGE; syncUI(); render();
  });

  let prevCount = 0;
  function render(append = false) {
    const list = filtered();
    const grid = $('#grid');
    $('#count').textContent = list.length;
    $('#empty').hidden = list.length > 0;
    $('#more').hidden = shown >= list.length;
    activeChips();
    const from = append ? prevCount : 0;
    const html = list.slice(from, shown).map(card).join('');
    if (append) grid.insertAdjacentHTML('beforeend', html); else grid.innerHTML = html;
    prevCount = Math.min(shown, list.length);
    const fresh = $$('.card', grid).slice(from);
    if (hasGsap && !reduced) gsap.fromTo(fresh, { opacity: 0, y: 40, rotateX: -8 }, { opacity: 1, y: 0, rotateX: 0, duration: .9, ease: 'expo.out', stagger: .05, clearProps: 'transform' });
    if (hasGsap) ScrollTrigger.refresh();
  }

  // inputs
  let qT;
  $('#q').addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { state.q = e.target.value; shown = PAGE; render(); }, 180); });
  $('#fCond').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.cond = b.dataset.v; shown = PAGE; syncUI(); render(); });
  fBrand.addEventListener('change', () => { state.brand = fBrand.value; state.model = ''; shown = PAGE; syncUI(); render(); });
  fModel.addEventListener('change', () => { state.model = fModel.value; shown = PAGE; render(); });
  const onPrice = e => {
    let lo = +pMin.value, hi = +pMax.value;
    if (lo > hi) e.target === pMin ? (lo = hi) : (hi = lo);
    state.pMin = lo; state.pMax = hi; shown = PAGE; syncUI(); render();
  };
  pMin.addEventListener('input', onPrice); pMax.addEventListener('input', onPrice);
  const onYear = e => {
    let lo = +yMin.value, hi = +yMax.value;
    if (lo > hi) e.target === yMin ? (hi = lo) : (lo = hi);
    state.yMin = lo; state.yMax = hi; shown = PAGE; syncUI(); render();
  };
  yMin.addEventListener('change', onYear); yMax.addEventListener('change', onYear);
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('#more').addEventListener('click', () => { shown += PAGE; render(true); });
  function resetFilters(doRender = true) { state = blank(); shown = PAGE; if (doRender) { syncUI(); render(); } }
  $('#reset').addEventListener('click', () => resetFilters());
  $('#reset2').addEventListener('click', () => resetFilters());
  // mobile drawer
  const filters = $('#filters');
  $('#filtersOpen').addEventListener('click', () => filters.classList.add('is-open'));
  $('#filtersClose').addEventListener('click', () => filters.classList.remove('is-open'));

  // card clicks + 3D tilt
  const grid = $('#grid');
  grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openCar(byId[c.dataset.id]); });
  if (fine && !reduced) {
    grid.addEventListener('mousemove', e => {
      const c = e.target.closest('.card'); if (!c) return;
      const r = c.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `translateY(-6px) rotateX(${-y * 7}deg) rotateY(${x * 9}deg)`;
    });
    grid.addEventListener('mouseout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) c.style.transform = ''; });
  }

  syncUI(); render();

  /* ================= MODAL ================= */
  const modal = $('#modal');
  let current = null, lastFocus = null;
  function openCar(c) {
    if (!c) return;
    current = c; lastFocus = document.activeElement;
    $('#mImg').src = c.images[0]; $('#mImg').alt = c.title;
    $('#mThumbs').innerHTML = c.images.length > 1 ? c.images.map((src, i) => `<button class="${i ? '' : 'on'}" data-src="${src}" aria-label="Photo ${i + 1}"><img src="${src}" alt=""></button>`).join('') : '';
    $('#mCond').textContent = c.condition === 'New' ? 'Brand new' : 'Reconditioned';
    $('#mBrand').textContent = c.brand;
    $('#mTitle').textContent = c.title;
    $('#mPrice').innerHTML = `${money(c.price)}<small>indicative price</small>`;
    const specs = [['Brand', c.brand], ['Model', c.model], ['Year', c.year], ['Condition', c.condition], ['Body', c.body], ['Fuel', c.fuel], ['Drive', c.drive], ['Transmission', c.transmission], ['Engine', c.engine], ['Exterior', c.exterior], ['Interior', c.interior]];
    $('#mSpecs').innerHTML = specs.filter(s => s[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('#mDesc').innerHTML = (c.desc || []).map(p => `<p>${esc(p)}</p>`).join('');
    emi();
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    lenis?.stop(); pause();
    if (hasGsap && !reduced) {
      gsap.fromTo('.modal__backdrop', { opacity: 0 }, { opacity: 1, duration: .4 });
      gsap.fromTo('.modal__panel', { opacity: 0, y: 60, rotateX: 8, scale: .96 }, { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: .8, ease: 'expo.out', transformPerspective: 1200 });
    }
    $('.modal__x').focus();
  }
  function closeCar() {
    modal.hidden = true;
    document.body.style.overflow = '';
    lenis?.start(); restartTimer();
    lastFocus?.focus();
  }
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeCar(); });
  addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeCar();
    if (e.key === 'Tab') { // keep focus inside the dialog
      const f = $$('button, a, input, summary, [tabindex]', modal).filter(el => el.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#mThumbs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#mThumbs button').forEach(x => x.classList.toggle('on', x === b));
    $('#mImg').src = b.dataset.src;
  });

  function emi() {
    if (!current) return;
    const principal = current.price * (1 - (+$('#eDown').value || 0) / 100);
    const r = (+$('#eRate').value || 0) / 1200, n = Math.max(1, +$('#eMonths').value || 1);
    const m = r ? principal * r / (1 - Math.pow(1 + r, -n)) : principal / n;
    $('#eOut').textContent = `৳ ${Math.round(m).toLocaleString('en-IN')}`;
  }
  ['#eDown', '#eRate', '#eMonths'].forEach(s => $(s).addEventListener('input', emi));

  // No backend yet: the request opens the visitor's email app addressed to the showroom.
  $('#drive').addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target);
    const body = `Name: ${d.get('name')}\nPhone: ${d.get('phone')}\nCar: ${current.title} (${current.year})`;
    location.href = `mailto:carselection002@gmail.com?subject=${encodeURIComponent('Test drive request: ' + current.title)}&body=${encodeURIComponent(body)}`;
  });

  /* ================= AWARDS ================= */
  const NATIONAL = ['2018-2019', '2015-2016'];
  const fy = Array.from({ length: 11 }, (_, i) => `${2022 - i}-${2023 - i}`);
  $('#timeline').innerHTML = fy.map(y => `<li class="reveal ${NATIONAL.includes(y) ? 'nat' : ''}"><b>${y.replace('-20', '–')}</b><span>Highest Taxpayer · ${NATIONAL.includes(y) ? 'National' : 'Dhaka'}</span></li>`).join('');

  /* ================= SCROLL ANIMATIONS ================= */
  // count-up numbers
  const countUp = el => {
    const end = +el.dataset.count, plain = 'plain' in el.dataset;
    if (!hasGsap || reduced) { el.textContent = end; return; }
    const o = { v: plain ? end - 40 : 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
  };
  if (!hasGsap || reduced) { $$('[data-count]').forEach(countUp); return; }

  gsap.registerPlugin(ScrollTrigger);

  // hero intro
  gsap.from('.hero__head > *', { opacity: 0, y: 40, duration: 1.2, ease: 'expo.out', stagger: .1, delay: .1 });
  gsap.from('#track', { opacity: 0, scale: .85, rotateX: 18, y: 60, duration: 1.6, ease: 'expo.out', delay: .25 });
  gsap.from('.hero__info, .hero__controls', { opacity: 0, y: 30, duration: 1.1, ease: 'expo.out', delay: .6, stagger: .1 });
  // hero recedes in 3D as you scroll away
  gsap.to('.stage', { scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }, rotateX: 22, scale: .86, y: 80, opacity: .3, ease: 'none' });
  gsap.to('#heroWord', { scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }, yPercent: 60, ease: 'none' });

  $$('[data-count]').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => countUp(el) }));

  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .07 })
  });

  // body types: pinned horizontal scroll on desktop
  ScrollTrigger.matchMedia({
    '(min-width: 761px)': () => {
      const rail = $('#typeRail');
      const dist = () => Math.max(0, rail.scrollWidth - innerWidth);
      if (!dist()) return;
      gsap.to(rail, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '#types', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true }
      });
    }
  });

  // story: words light up as you read; showroom photo eases in at full frame (no crop)
  const big = $('#storyBig');
  big.innerHTML = big.innerHTML.split(/(<em>.*?<\/em>|\s+)/).map(w => w.trim() ? `<span class="w">${w}</span>` : w).join('');
  gsap.to('#storyBig .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: big, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  gsap.fromTo('.story__img', { scale: .92, opacity: .4 }, { scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.story__img', start: 'top bottom', end: 'center center', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
