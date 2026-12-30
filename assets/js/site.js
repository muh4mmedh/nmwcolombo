/* CMB Modifications: opening hours, the bike part picker, the products, and the WhatsApp enquiry. Used by both pages. No dependencies. */
(() => {
  'use strict';

  const PHONE = '94729444566';
  const ERP = 'https://cmb-modifications-erp.netlify.app'; // the shop's ERP, where the products come from
  const TIME_ZONE = 'Asia/Colombo';

  // Opening hours in minutes after midnight, Sunday first. null = closed.
  const day = (open, close) => [open, close];
  const HOURS = [
    null,                           // Sunday
    day(10 * 60 + 45, 19 * 60 + 45), // Monday
    day(10 * 60 + 45, 19 * 60 + 45), // Tuesday
    day(10 * 60 + 45, 19 * 60 + 45), // Wednesday
    day(10 * 60 + 45, 19 * 60 + 45), // Thursday
    day(14 * 60 + 30, 19 * 60 + 45), // Friday
    day(10 * 60 + 45, 19 * 60 + 45), // Saturday
  ];
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // x, y: where the part sits on the photo (0 to 1). zoom: how far the camera moves in.
  // hidden: the photo doesn't show it, so it gets no marker. The chain runs on the far side of this wheel.
  const PARTS = {
    exhaust:    { x: 0.290, y: 0.761, zoom: 2.1,  title: 'Exhaust',             text: 'High-performance exhaust systems for your make and model.',                                      cta: 'Ask about exhausts',      ask: 'an exhaust' },
    engine:     { x: 0.281, y: 0.657, zoom: 2.2,  title: 'Engine and ECU',      text: 'Engine tuning and ECU remaps, plus pistons, big-bore kits and camshafts from NMW Racing.',       cta: 'Ask about tuning',        ask: 'engine tuning or an ECU remap' },
    suspension: { x: 0.250, y: 0.565, zoom: 2.3,  title: 'Suspension',          text: 'Suspension upgrades, front and rear.',                                                           cta: 'Ask about suspension',    ask: 'suspension' },
    lights:     { x: 0.483, y: 0.415, zoom: 2.0,  title: 'Lights',              text: 'Replacement and upgrade lighting for your bike.',                                                 cta: 'Ask about lights',        ask: 'lights' },
    body:       { x: 0.375, y: 0.451, zoom: 1.7,  title: 'Body kit',            text: 'Custom body kits to change how the bike looks.',                                                  cta: 'Ask about body kits',     ask: 'a body kit' },
    brakes:     { x: 0.480, y: 0.787, zoom: 2.0,  title: 'Brakes',              text: 'Brake pads and discs, including the NMW Racing range.',                                           cta: 'Ask about brakes',        ask: 'brakes' },
    drive:      { x: 0.149, y: 0.677, zoom: 2.0,  hidden: true, title: 'Chain and sprockets', text: 'Chains and sprockets, OEM or aftermarket.',                                                       cta: 'Ask about a chain or sprockets', ask: 'a chain or sprockets' },
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 1024px)');
  const waLink = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

  /* ---------- opening hours ---------- */

  const clock = (mins) => {
    const h = Math.floor(mins / 60), m = String(mins % 60).padStart(2, '0');
    return `${((h + 11) % 12) + 1}:${m} ${h < 12 ? 'AM' : 'PM'}`;
  };

  function shopNow(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
    const get = (type) => parts.find((p) => p.type === type).value;
    return { day: DAY_NAMES.indexOf(get('weekday')), mins: Number(get('hour')) * 60 + Number(get('minute')) };
  }

  function shopStatus({ day: d, mins }) {
    const today = HOURS[d];
    if (today && mins >= today[0] && mins < today[1]) return `Open now until ${clock(today[1])}`;
    if (today && mins < today[0]) return `Closed now. Opens today at ${clock(today[0])}`;
    for (let i = 1; i <= 7; i++) {
      const next = (d + i) % 7;
      if (HOURS[next]) return `Closed now. Opens ${i === 1 ? 'tomorrow' : DAY_NAMES[next]} at ${clock(HOURS[next][0])}`;
    }
    return 'Call for opening hours';
  }

  function showStatus() {
    const now = shopNow();
    const text = shopStatus(now);
    $$('[data-status], [data-status-long]').forEach((el) => { el.textContent = text; });
    $$('[data-hours] tr').forEach((row) => row.classList.toggle('is-today', Number(row.dataset.day) === now.day));
  }
  showStatus();
  setInterval(showStatus, 30_000);

  /* ---------- header ---------- */

  const top = $('[data-top]'), menu = $('.menu');
  let zoomed = false;
  const onScroll = () => top.classList.toggle('is-solid', zoomed || scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => {
    top.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  };
  menu.addEventListener('click', () => setMenu(!top.classList.contains('is-open')));
  $$('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- the bike ---------- */

  const bikeInputs = $$('[data-bike]');
  const bikeName = () => (bikeInputs.find((i) => i.value.trim()) || { value: '' }).value.trim();
  const picker = $('[data-stage]') && bikePicker(); // only the home page has the bike

  function bikePicker() {
    const stage = $('[data-stage]'), cam = $('.cam-bike'), hero = $('[data-hero]');
    const intro = $('[data-intro]'), panel = $('[data-part-panel]'), chips = $$('[data-chips] .chip');
    let current = null;

    const spots = Object.entries(PARTS).filter(([, part]) => !part.hidden).map(([id, part], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'spot';
      b.dataset.part = id;
      b.style.cssText = `left:${part.x * 100}%;top:${part.y * 100}%;--i:${i}`;
      b.innerHTML = `<i></i><span>${part.title}</span>`;
      b.addEventListener('click', () => select(id));
      $('[data-spots]').append(b);
      return b;
    });

    function aim() {
      if (!current) {
        ['--tx', '--ty'].forEach((p) => stage.style.setProperty(p, '0px'));
        stage.style.setProperty('--zoom', '1');
        return;
      }
      const { x, y, zoom } = PARTS[current];
      const targetX = stage.clientWidth * (wide.matches ? 0.34 : 0.5);
      const targetY = (stage.clientHeight + top.offsetHeight) / 2 + (wide.matches ? 0 : 50); // middle of what shows below the header
      // Put the part on target, but never so far over that the edge of the photo shows.
      const move = (target, start, size, view, at) => Math.min(-start, Math.max(view - start - size * zoom, target - start - at * size * zoom));
      stage.style.setProperty('--tx', `${move(targetX, cam.offsetLeft, cam.offsetWidth, stage.clientWidth, x)}px`);
      stage.style.setProperty('--ty', `${move(targetY, cam.offsetTop, cam.offsetHeight, stage.clientHeight, y)}px`);
      stage.style.setProperty('--zoom', String(zoom));
    }

    function sharpen() { // ask the browser for the largest photo once someone looks closely
      $$('[data-hires]').forEach((s) => { s.sizes = '2950px'; });
    }

    function updateAsk() {
      if (!current) return;
      const bike = bikeName(), part = PARTS[current];
      $('[data-part-ask]').href = waLink(`Hi CMB Modifications.${bike ? ` My bike is a ${bike}.` : ''} I'm asking about ${part.ask}.`);
    }

    function select(id) {
      current = id;
      const part = PARTS[id];
      sharpen();
      $('[data-part-title]').textContent = part.title;
      $('[data-part-text]').textContent = part.text;
      $('[data-part-cta]').textContent = part.cta;
      intro.hidden = true;
      panel.hidden = false;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.part === id)));
      stage.classList.add('is-zoomed');
      zoomed = true;
      onScroll();
      aim();
      updateAsk();
      // On a phone, bring the button into view without losing sight of the bike.
      if (!wide.matches) requestAnimationFrame(() => $('[data-part-ask]').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }));
    }

    function reset() {
      if (!current) return;
      const chip = chips.find((c) => c.dataset.part === current);
      const hadFocus = panel.contains(document.activeElement);
      current = null;
      intro.hidden = false;
      panel.hidden = true;
      chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
      stage.classList.remove('is-zoomed');
      zoomed = false;
      onScroll();
      aim();
      if (hadFocus && chip) chip.focus({ preventScroll: true });
    }

    chips.forEach((chip) => {
      chip.setAttribute('role', 'button');
      chip.setAttribute('aria-pressed', 'false');
      const spot = spots.find((s) => s.dataset.part === chip.dataset.part);
      chip.addEventListener('click', (e) => {
        e.preventDefault();
        if (chip.dataset.part === current) return reset();
        select(chip.dataset.part);
      });
      chip.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); chip.click(); } });
      for (const [on, off] of [['pointerenter', 'pointerleave'], ['focus', 'blur']]) {
        chip.addEventListener(on, () => spot?.classList.add('is-hint'));
        chip.addEventListener(off, () => spot?.classList.remove('is-hint'));
      }
    });
    $('[data-back]').addEventListener('click', reset);
    addEventListener('keydown', (e) => { if (e.key === 'Escape') reset(); });

    let resizeTimer;
    addEventListener('resize', () => {
      stage.classList.add('is-still');
      aim();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => stage.classList.remove('is-still'), 120);
    });

    // The headline stands behind the bike, so let it drift a little with the pointer.
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calm.matches) {
      let x = 0, y = 0, tx = 0, ty = 0, running = false;
      const tick = () => {
        x += (tx - x) * 0.09; y += (ty - y) * 0.09;
        stage.style.setProperty('--mx', x.toFixed(3));
        stage.style.setProperty('--my', y.toFixed(3));
        running = Math.abs(tx - x) + Math.abs(ty - y) > 0.004;
        if (running) requestAnimationFrame(tick);
      };
      hero.addEventListener('pointermove', (e) => {
        tx = (e.clientX / innerWidth) * 2 - 1;
        ty = (e.clientY / innerHeight) * 2 - 1;
        if (!running) { running = true; requestAnimationFrame(tick); }
      }, { passive: true });
    }

    return { updateAsk };
  }

  /* ---------- products: items ticked "Show on the website" in the ERP. The home page shows them all, products.html only what's in stock ---------- */

  const STEP = 12; // how many products show at first, and how many more each time
  const productsPart = $('[data-products]'), wall = $('[data-product-list]'), kinds = $('[data-product-kinds]'), more = $('[data-product-more]');
  const card = $('[data-product]'), cardPhoto = $('[data-product-photo]');
  const tiles = new Map(); // product: its tile
  const search = $('[data-product-search]'), note = $('[data-product-note]'), noteAsk = $('[data-product-note-ask]'), stockPage = Boolean(note); // these are only on products.html
  let products = [], kind = '', showing = STEP, opened = null;

  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const fitText = (fits) => (!fits || /^(universal|all|any|most|fits)\b/i.test(fits) ? fits : `Fits ${fits}`);

  // Rows of four, then threes where the number needs them, so every row is full.
  function rowsFor(n) {
    if (n < 6) return n === 5 ? [3, 2] : [n];
    const threes = (4 - (n % 4)) % 4;
    return [...Array((n - threes * 3) / 4).fill(4), ...Array(threes).fill(3)];
  }

  function tileFor(p) {
    if (tiles.has(p)) return tiles.get(p);
    const tile = make('li', 'tile'), photo = make('div', 'tile-photo'), body = make('div', 'tile-body'), name = make('h3', ''), button = make('button', '', p.name);
    button.type = 'button';
    photo.append(Object.assign(make('img', ''), { alt: '', loading: 'lazy', decoding: 'async', onerror() { this.style.visibility = 'hidden'; } })); // a plain panel, not a broken picture
    name.append(button);
    body.append(name);
    if (p.fits) body.append(make('p', 'tile-fits', fitText(p.fits)));
    if (p.description) body.append(make('p', 'tile-text', p.description));
    tile.append(photo, body);
    tile.addEventListener('click', () => openProduct(p));
    tiles.set(p, tile);
    return tile;
  }

  function showProducts() {
    const words = (search?.value ?? '').toLowerCase().split(/\s+/).filter(Boolean);
    const matching = products.filter((p) => (!kind || p.category === kind) && words.every((w) => `${p.name} ${p.fits} ${p.category} ${p.description}`.toLowerCase().includes(w)));
    const visible = matching.slice(0, matching.length > showing + 4 ? showing : matching.length); // no button for the last few
    const places = rowsFor(visible.length).flatMap((inRow) => Array.from({ length: inRow }, (_, i) => ({ inRow, at: inRow === 1 ? 'only' : ['first', 'mid', 'last'][i === 0 ? 0 : i < inRow - 1 ? 1 : 2] })));
    wall.replaceChildren(...visible.map((p, i) => {
      const tile = tileFor(p);
      tile.dataset.at = places[i].at;
      tile.style.setProperty('--in-row', places[i].inRow);
      tile.style.setProperty('--span', 12 / places[i].inRow);
      return tile;
    }));
    for (const p of visible) { // the small photo is sharp enough for a small tile
      const tile = tiles.get(p), img = $('img', tile), size = tile.clientWidth * devicePixelRatio > 620 ? p.large : p.photo;
      if (img.src !== size && img.src !== p.large) img.src = size;
    }
    const left = matching.length - visible.length;
    more.hidden = !left;
    $('span', more).textContent = `Show ${Math.min(STEP, left)} more`;
    $$('.chip', kinds).forEach((chip) => chip.setAttribute('aria-pressed', String(chip.value === kind)));
    if (!stockPage) return;
    if (matching.length) return say(`${matching.length} ${matching.length === 1 ? 'product' : 'products'} in stock`);
    const wanted = search.value.trim();
    say(`Nothing in stock matches${wanted ? ` “${wanted}”` : ''}${kind ? ` in ${kind}` : ''}. Message us and we’ll check for you.`, `Hi CMB Modifications. I'm looking for ${wanted || `something in ${kind}`}. Can you get it?`);
  }

  /** The line above the list on products.html. With a question, it offers to ask it on WhatsApp. */
  function say(text, question) {
    note.textContent = text;
    noteAsk.hidden = !question;
    if (question) noteAsk.href = waLink(question);
  }

  search?.addEventListener('input', () => { showing = STEP; showProducts(); });

  more.addEventListener('click', () => {
    const next = showing;
    showing += STEP;
    showProducts();
    $('button', wall.children[next]).focus({ preventScroll: true });
  });

  // Grows the photo out of the list when a product opens, and back into it when it closes.
  function morph(from, to, change) {
    if (!document.startViewTransition || calm.matches) return change();
    from.style.viewTransitionName = 'product-photo';
    document.startViewTransition(async () => {
      from.style.viewTransitionName = '';
      await change();
      to.style.viewTransitionName = 'product-photo';
    }).finished.finally(() => { to.style.viewTransitionName = ''; });
  }

  function askPrice() {
    if (!opened) return;
    const bike = bikeName();
    $('[data-product-ask]').href = waLink(`Hi CMB Modifications.${bike ? ` My bike is a ${bike}.` : ''} How much is "${opened.name}" from your website${opened.inStock ? '? It says you have it in stock.' : ', and can you get it?'}`);
  }

  function openProduct(p) {
    const tilePhoto = $('.tile-photo', tiles.get(p));
    morph(tilePhoto, cardPhoto, () => {
      opened = p;
      cardPhoto.src = $('img', tilePhoto).currentSrc || p.photo;
      cardPhoto.alt = p.name;
      $('[data-product-name]').textContent = p.name;
      $('[data-product-fits]').textContent = fitText(p.fits);
      $('[data-product-text]').textContent = p.description;
      $('[data-product-stock]').textContent = p.inStock ? 'In stock' : 'Out of stock right now';
      $('[data-product-stock]').classList.toggle('is-in', p.inStock);
      askPrice();
      card.showModal();
      $('.product-card').scrollTop = 0;
      return cardPhoto.decode().catch(() => {});
    });
    const large = Object.assign(new Image(), { src: p.large });
    large.decode().then(() => { if (opened === p) cardPhoto.src = large.src; }, () => {});
  }

  function closeProduct() {
    if (!opened) return;
    const tilePhoto = $('.tile-photo', tiles.get(opened));
    opened = null;
    morph(cardPhoto, tilePhoto, () => card.close());
  }
  $('[data-product-close]').addEventListener('click', closeProduct);
  card.addEventListener('cancel', (e) => { e.preventDefault(); closeProduct(); }); // Escape, or Back on Android
  card.addEventListener('click', (e) => { if (e.target === card) closeProduct(); }); // beside the card

  fetch(`${ERP}/api/website/products`).then((res) => (res.ok ? res.json() : Promise.reject(new Error(`The ERP answered ${res.status}`)))).then((list) => {
    const at = (path) => new URL(path, ERP).href;
    products = list.products.filter((p) => !stockPage || p.inStock).map((p) => ({ ...p, photo: at(p.photo), large: at(p.large) }));
    if (!products.length) {
      if (stockPage) say('Nothing is listed as in stock right now. Message us and we’ll check for you.', "Hi CMB Modifications. I'm looking for a part.");
      return;
    }
    const names = [...new Set(products.map((p) => p.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    if (products.length > 6 && names.length > 1) {
      kinds.hidden = false;
      kinds.append(...['', ...names].map((name) => Object.assign(make('button', 'chip', name || 'All'), { type: 'button', value: name })));
      kinds.addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        kind = chip.value;
        showing = STEP;
        showProducts();
      });
    }
    if (stockPage) {
      search.closest('[hidden]').hidden = false;
      return showProducts();
    }
    // If the list arrives after someone has scrolled past it, keep what they're reading where it is.
    const page = document.documentElement.style, after = productsPart.nextElementSibling, was = after.getBoundingClientRect().top;
    page.overflowAnchor = 'none';
    productsPart.hidden = false;
    showProducts();
    if (was < innerHeight / 2) scrollBy({ top: after.getBoundingClientRect().top - was, behavior: 'instant' });
    page.overflowAnchor = '';
  }).catch((e) => {
    console.warn('The products couldn’t be loaded.', e);
    if (stockPage) say('The list couldn’t be loaded. Reload the page, or message us and we’ll check for you.', "Hi CMB Modifications. I'm looking for a part.");
  });

  /* ---------- enquiry ---------- */

  const form = $('[data-enquiry]');
  const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

  function message() {
    const data = new FormData(form);
    const bike = String(data.get('bike') || '').trim(), year = String(data.get('year') || '').trim();
    const needs = data.getAll('need'), note = String(data.get('note') || '').trim();
    let text = 'Hi CMB Modifications.';
    if (bike) text += ` My bike is a ${bike}${year ? ` (${year})` : ''}.`;
    else if (year) text += ` My bike is a ${year} model.`;
    if (needs.length) text += ` I'm asking about ${list(needs)}.`;
    if (note) text += `\n${note}`;
    if (!bike && !year && !needs.length && !note) text += ' I have a question about my bike.';
    return text;
  }

  function updateEnquiry() {
    const text = message();
    $('[data-preview]').textContent = text;
    $('[data-enquiry-send]').href = waLink(text);
  }

  bikeInputs.forEach((input) => input.addEventListener('input', () => {
    bikeInputs.forEach((other) => { if (other !== input) other.value = input.value; });
    picker?.updateAsk();
    askPrice();
    if (form) updateEnquiry();
  }));
  if (form) {
    form.addEventListener('input', updateEnquiry);
    form.addEventListener('submit', (e) => { e.preventDefault(); $('[data-enquiry-send]').click(); });
    updateEnquiry();
  }
})();
