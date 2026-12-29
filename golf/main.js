(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = matchMedia('(max-width:700px)');
  const { FOTKY, VYBER, VIDEA, PARTNERI } = window.GOLF;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  // Nadpisy po slovech; čtečky dostanou celý text
  $$('.wds').forEach(h => {
    const text = h.textContent.trim(), words = text.split(/ +/);
    h.innerHTML = `<span class="sr">${text}</span>` + words.map((w, i) => `<span class="w" aria-hidden="true"><i style="--i:${i}">${w.split('\u00a0').join('&nbsp;')}</i></span>`).join(' ');
  });
  const lenis = !calm && window.Lenis ? new Lenis({ duration: 1.5, easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)), autoRaf: true, anchors: true, prevent: n => n.id === 'menu' || n.tagName === 'DIALOG' }) : null;

  // Texty po řádcích, stejně jako na impnet.cz
  const lines = e => {
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), range = document.createRange(), rows = []; let top = null, node;
    while ((node = walk.nextNode())) for (const m of node.data.matchAll(/[^ \-]*[ \-]?/g)) {
      if (!m[0].trim()) { if (m[0] && rows.length) rows[rows.length - 1] += m[0]; continue; }
      range.setStart(node, m.index); range.setEnd(node, m.index + 1);
      const y = range.getBoundingClientRect().top;
      if (top === null || y - top > 4) { rows.push(''); top = y; }
      rows[rows.length - 1] += m[0];
    }
    return rows;
  };
  const texts = calm ? [] : $$('.hero__side .t4,.rise');
  const rise = e => {
    const html = e.innerHTML, wait = e.matches('.hero__side *') ? .45 : 0, rows = lines(e);
    e.replaceChildren(...rows.map((r, i) => { const t = el('i', { textContent: r }); t.style.setProperty('--ld', wait + i * .08 + 's'); return el('span', { className: 'ln' }, t); }));
    e.classList.remove('lnr'); e.offsetHeight; e.classList.add('go');
    setTimeout(() => { e.innerHTML = html; e.classList.remove('go'); }, (wait + rows.length * .08 + 1.6) * 1000);
  };
  const seen = (fn, o) => new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { ob.unobserve(e.target); fn(e.target); } }), o);
  const edge = { threshold: .12, rootMargin: '0px 0px -6% 0px' };
  const io = seen(t => t.classList.add('in'), edge), ioText = seen(rise, edge), ioImg = seen(t => $$('[data-img]', t).forEach(i => i.classList.add('in')), { threshold: .04 });
  texts.forEach(t => t.classList.add('lnr'));
  (window.pageReady || document.fonts.ready).then(() => {
    $$('.wds,[data-r]').forEach(e => io.observe(e)); texts.forEach(t => ioText.observe(t)); $('.reel').classList.add('in');
  });
  $$('[data-img]').forEach(i => ioImg.observe(i.parentElement));

  // Navigace a paralax symbolu za Petrou
  const nav = $('#nav'), con = $('.inv'); let last = scrollY, queued = false;
  const ram = $('.reel'); // maska úvodu se rozevírá, než rám dojede k hornímu okraji
  const onScroll = () => {
    queued = false; const y = scrollY;
    if (!calm) { const b = con.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) con.style.setProperty('--jede', (b.bottom / (innerHeight + b.height)).toFixed(4)); }
    if (!calm && y < innerHeight * 2) { const od = ram.getBoundingClientRect().top + y - innerHeight * .12; ram.style.setProperty('--p', Math.min(1, Math.max(0, y / od)).toFixed(4)); }
    nav.classList.toggle('is-small', y > 40);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('is-away', y > last && y > 500); last = y; }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll(); addEventListener('resize', onScroll);
  const links = $$('.nav__links a:not(.btn)');
  const spy = new IntersectionObserver(es => es.forEach(e => links.forEach(a => { if (a.hash === '#' + e.target.id) a.classList.toggle('is-on', e.isIntersecting); })), { rootMargin: '-45% 0px -54% 0px' });
  links.forEach(a => spy.observe($(a.hash)));
  const tog = $('.nav__tog'), menu = $('#menu'), root = document.documentElement;
  const setMenu = on => { root.classList.toggle('m-open', on); tog.setAttribute('aria-expanded', on); tog.textContent = on ? 'Zavřít' : 'Menu'; $('#obsah').inert = on; };
  tog.addEventListener('click', () => setMenu(!root.classList.contains('m-open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('m-open')) { setMenu(false); tog.focus(); } });
  matchMedia('(min-width:1001px)').addEventListener('change', () => setMenu(false));

  // Úvodní smyčka běží jen v záběru
  const reel = $('#reel'), rb = $('.reel button'); let want = !calm;
  reel.src = narrow.matches ? 'video/uvod-m.mp4' : 'video/uvod.mp4';
  const rl = () => { rb.textContent = reel.paused ? 'Přehrát' : 'Pozastavit'; }; reel.addEventListener('play', rl); reel.addEventListener('pause', rl); rl();
  rb.addEventListener('click', () => { want = reel.paused; if (want) reel.play().catch(() => {}); else reel.pause(); });
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && want) reel.play().catch(() => {}); else reel.pause(); }), { threshold: .1 }).observe(reel);

  // Galerie: řádky se skládají podle poměru stran, takže se žádná fotka neořízne
  const years = Object.keys(FOTKY).map(Number).sort((a, b) => b - a), yBox = $('.gal__y'), rBox = $('.gal__r'), more = $('.gal__b button');
  const src = (y, n, m) => `foto/${m ? 'm/' : ''}${y}-${String(n).padStart(2, '0')}.webp`;
  const plural = (n, a, b, c) => n + ' ' + (n === 1 ? a : n < 5 && n > 0 ? b : c);
  let year = years[0], all = false, order = [];
  const fillRows = (nums, from) => {
    const pat = narrow.matches ? [1, 2] : from ? [4, 'R', 3, 'L'] : ['L', 2, 'R']; let i = 0, r = 0;
    while (i < nums.length) {
      const p = pat[r++ % pat.length], wide = n => FOTKY[year][n - 1][0] > FOTKY[year][n - 1][1] * 1.2;
      const big = typeof p === 'string' && nums.length - i > 2 && nums.slice(i, i + 3).every(wide); // jedna velká a vedle ní dvě malé nad sebou
      let k = big ? 3 : +p || 3; if (!big && nums.length - i - k === 1) k++;
      const row = el('div', { className: 'gal__row' });
      nums.slice(i, i + k).forEach(n => {
        const [w, h] = FOTKY[year][n - 1], im = el('img', { src: src(year, n, (big ? n !== nums[i + (p === 'L' ? 0 : 2)] : k > 2) || narrow.matches), width: w, height: h, alt: '', loading: 'lazy', decoding: 'async' });
        const b = el('button', { type: 'button' }, im); b.setAttribute('aria-label', `Zvětšit fotku ${order.indexOf(n) + 1} z ${order.length}, rok ${year}`);
        b.style.setProperty('--a', (w / h).toFixed(4)); im.setAttribute('data-img', ''); b.addEventListener('click', () => openBox(order.indexOf(n), b)); row.append(b);
      });
      if (big) { row.classList.add('is-big'); row.classList.toggle('is-rev', p === 'R'); const b = [...row.children], duo = el('div', { className: 'gal__duo' }); if (p === 'L') { duo.append(b[1], b[2]); row.append(duo); } else { duo.append(b[0], b[1]); row.prepend(duo); } }
      // poslední neúplný řádek se neroztahuje přes celou šířku
      const sum = nums.slice(i, i + k).reduce((s, n) => s + FOTKY[year][n - 1][0] / FOTKY[year][n - 1][1], 0);
      if (sum < 1.6 && !narrow.matches) row.classList.add('is-short');
      rBox.append(row); ioImg.observe(row); i += k;
    }
  };
  const gallery = () => {
    const pick = VYBER[year], rest = FOTKY[year].map((_, i) => i + 1).filter(n => !pick.includes(n)); order = [...pick, ...rest];
    rBox.replaceChildren(); fillRows(pick); if (all) fillRows(rest, 1);
    $('.gal__m p').textContent = `${year - 2011}. ročník, ${plural(order.length, 'fotka', 'fotky', 'fotek')}`;
    more.textContent = `Zobrazit všech ${order.length} fotek`; $('.gal__b').hidden = all;
    $$('button', yBox).forEach(b => b.setAttribute('aria-pressed', +b.dataset.y === year));
  };
  years.forEach(y => { const b = el('button', { type: 'button', textContent: y }); b.dataset.y = y; b.addEventListener('click', () => { year = y; all = false; gallery(); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); lenis?.resize(); }); yBox.append(b); });
  more.addEventListener('click', () => { all = true; const n = $$('.gal__row').length; gallery(); $$('.gal__row')[n]?.firstElementChild.focus({ preventScroll: true }); });
  narrow.addEventListener('change', gallery); gallery();

  // Prohlížeč fotek
  const box = $('.lb'), big = $('img', box); let at = 0, back = null, x0 = null;
  const show = i => {
    at = (i + order.length) % order.length; const n = order[at], [w, h] = FOTKY[year][n - 1];
    big.width = w; big.height = h; big.src = src(year, n); big.alt = `Golfový den ${year}, fotka ${at + 1}`;
    $('.lb__n').textContent = `${year}: ${at + 1} / ${order.length}`;
    new Image().src = src(year, order[(at + 1) % order.length]);
  };
  const openBox = (i, b) => { back = b; show(i); box.showModal(); lenis?.stop(); root.classList.add('lb-open'); };
  box.addEventListener('close', () => { lenis?.start(); root.classList.remove('lb-open'); back?.focus({ preventScroll: true }); });
  $('.lb__x').addEventListener('click', () => box.close());
  $('.lb__p').addEventListener('click', () => show(at - 1)); $('.lb__d').addEventListener('click', () => show(at + 1));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('pointerdown', e => { x0 = e.clientX; }); big.addEventListener('dragstart', e => e.preventDefault());
  box.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) show(at + (e.clientX < x0 ? 1 : -1)); x0 = null; });

  // Videa: soubor se stahuje až po kliknutí
  const film = $('#film'), play = $('.vid__p .btn'), list = $('.vid__l'); let vy = VIDEA[0][0];
  const setFilm = (y, go) => {
    vy = y; film.pause(); film.removeAttribute('src'); film.controls = false; film.load(); film.poster = `img/video-${y}.webp`; film.setAttribute('aria-label', `Video z Golfového dne ${y}`);
    play.hidden = false; $$('button', list).forEach(b => b.setAttribute('aria-pressed', +b.dataset.y === y)); if (go) start();
  };
  const start = () => { film.src = `video/${vy}.mp4`; film.controls = true; play.hidden = true; film.play().catch(() => {}); film.focus({ preventScroll: true }); };
  VIDEA.forEach(([y, len]) => { const b = el('button', { type: 'button' }, el('span', { textContent: y }), el('span', { textContent: len })); b.dataset.y = y; b.setAttribute('aria-label', `Přehrát video ${y}, délka ${len}`); b.addEventListener('click', () => setFilm(y, true)); list.append(el('li', {}, b)); });
  play.addEventListener('click', start); setFilm(vy);

  // Partneři: hledání bez ohledu na diakritiku
  const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), pl = $('.part__l'), q = $('#hledat'), pb = $('.part__b'), none = $('.part__n'), FIRST = 10; let full = false;
  const items = PARTNERI.map(p => {
    const who = el('div', { className: 'pt__k' });
    p.kontakty.forEach(k => { const a = el('a', { className: 'link', href: `mailto:${k.mail}?subject=${encodeURIComponent('Golfový den IMPnet')}`, textContent: 'Napsat' }); a.setAttribute('aria-label', `Napsat: ${k.os}, ${p.firma}`); who.append(el('p', {}, el('span', { textContent: k.os }), a)); });
    const web = el('div', { className: 'pt__w' }); if (p.web) { const a = el('a', { className: 'link', href: p.web, target: '_blank', rel: 'noopener', textContent: 'Web' }); a.setAttribute('aria-label', `Web ${p.firma}, otevře se v novém okně`); web.append(a); }
    return { key: fold([p.firma, p.cinnost, ...p.kontakty.map(k => k.os)].join(' ')), li: el('li', { className: 'pt' }, el('h3', { textContent: p.firma }), el('p', { className: 'pt__c', textContent: p.cinnost }), who, web) };
  });
  pl.append(...items.map(i => i.li));
  const filter = () => {
    const words = fold(q.value.trim()).split(/\s+/).filter(Boolean), hit = items.filter(i => words.every(w => i.key.includes(w)));
    items.forEach(i => { i.li.hidden = true; }); hit.forEach((i, n) => { i.li.hidden = !full && !words.length && n >= FIRST; });
    none.hidden = !!hit.length; pb.hidden = full || !!words.length;
    $('.part__s [role=status]').textContent = words.length ? 'Nalezeno: ' + hit.length : plural(items.length, 'partner', 'partneři', 'partnerů');
  };
  pb.firstElementChild.textContent = `Zobrazit všech ${items.length} partnerů`;
  pb.firstElementChild.addEventListener('click', () => { full = true; filter(); $('a', items[FIRST].li)?.focus({ preventScroll: true }); });
  q.addEventListener('input', filter); $('button', none).addEventListener('click', () => { q.value = ''; full = true; filter(); q.focus({ preventScroll: true }); });
  filter();
})();
