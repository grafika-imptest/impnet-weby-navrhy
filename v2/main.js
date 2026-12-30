(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nadpisy po slovech; čtečky dostanou celý text
  $$('.wds').forEach(h => {
    const words = h.textContent.trim().split(/ +/);
    h.setAttribute('aria-label', h.textContent.trim().replace(/\u00a0/g, ' '));
    h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><i style="--i:${i}">${w.split('\u00a0').join('&nbsp;')}</i></span>`).join(' ');
  });

  const count = el => {
    const to = +el.dataset.n, plus = el.textContent.includes('+') ? '+' : '', t0 = performance.now(), from = Math.round(to * .8);
    const tick = t => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3)) + plus; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target); e.target.classList.add('in');
    if (e.target.dataset.n && !calm) count(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });

  // Plynulý scroll kolečkem s dlouhým dojezdem; dotyk zůstává nativní
  if (!calm && window.Lenis) {
    new Lenis({ duration: 1.5, easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)), autoRaf: true, anchors: true, prevent: n => n.id === 'menu' });
  }

  // Texty po řádcích: řádky se zjistí z hotové sazby, takže se zalomení animací nezmění
  const lines = el => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange(), rows = []; let top = null, node;
    while ((node = walk.nextNode())) for (const m of node.data.matchAll(/[^ \-]*[ \-]?/g)) {
      if (!m[0].trim()) { if (m[0] && rows.length) rows[rows.length - 1] += m[0]; continue; }
      range.setStart(node, m.index); range.setEnd(node, m.index + 1);
      const y = range.getBoundingClientRect().top;
      if (top === null || y - top > 4) { rows.push(''); top = y; }
      rows[rows.length - 1] += m[0];
    }
    return rows;
  };
  const texts = calm ? [] : $$('.hero__side .t4,.svc:not(.svc--brave) h3,.svc__txt>p,.ref__p,.case h3,.case__cat,.case__cap>p,.step h3,.step p,.about__b p,.nums dt,.part__p,.posts__l h3,.rev blockquote');
  const order = el => { const g = el.closest('.svc,.case,.step,.post'); return g ? texts.filter(t => g.contains(t)).indexOf(el) : 0; };
  const rise = el => {
    const html = el.innerHTML, wait = (el.matches('.hero__side *') ? .45 : 0) + order(el) * .09 + (+el.closest('.step')?.style.getPropertyValue('--n') || 0) * .12;
    const rows = lines(el);
    el.replaceChildren(...rows.map((r, i) => {
      const s = document.createElement('span'), t = document.createElement('i');
      s.className = 'ln'; t.textContent = r; t.style.setProperty('--ld', wait + i * .08 + 's'); s.append(t); return s;
    }));
    el.classList.remove('lnr'); el.offsetHeight; el.classList.add('go');
    setTimeout(() => { el.innerHTML = html; el.classList.remove('go'); }, (wait + rows.length * .08 + 1.6) * 1000);
  };
  const ioText = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ioText.unobserve(e.target); rise(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  texts.forEach(t => t.classList.add('lnr'));

  // Start až s načteným písmem, jinak by se řádky měřily na náhradním
  (window.pageReady || document.fonts.ready).then(() => {
    $$('.wds,[data-r],.step,[data-n]').forEach(e => io.observe(e));
    texts.forEach(t => ioText.observe(t));
    $('.reel').classList.add('in'); // úvodní sestřih naběhne hned, i když je vidět jen jeho horní část
  });
  // Obrázky jsou před odhalením oříznuté na nulu, proto se hlídá jejich rodič
  const ioImg = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; ioImg.unobserve(e.target);
    $$('[data-img]', e.target).forEach(i => i.classList.add('in'));
  }), { threshold: .08 });
  $$('[data-img]').forEach(i => ioImg.observe(i.parentElement));

  // Navigace: dolů se schová, nahoru vrátí
  const nav = $('#nav'); let last = scrollY;
  // Symbol se posouvá jinou rychlostí než portrét před ním: 1 = plocha vjíždí zdola, 0 = odjela nahoru
  const obrysy = calm ? [] : $$('.post--1,.con__v');
  let queued = false;
  const ram = $('.reel'); // maska úvodu se rozevírá, než rám dojede k hornímu okraji
  const onScroll = () => {
    queued = false; const y = scrollY;
    obrysy.forEach(el => { const b = el.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) el.style.setProperty('--jede', (b.bottom / (innerHeight + b.height)).toFixed(4)); });
    if (!calm && y < innerHeight * 2) { const od = ram.getBoundingClientRect().top + y - innerHeight * .12; ram.style.setProperty('--p', Math.min(1, Math.max(0, y / od)).toFixed(4)); }
    nav.classList.toggle('is-small', y > 40);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('is-away', y > last && y > 500); last = y; }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll(); addEventListener('resize', onScroll);
  const links = $$('.nav__links a:not(.btn)');
  const spy = new IntersectionObserver(es => es.forEach(e => links.forEach(a => { if (a.hash === '#' + e.target.id) a.classList.toggle('is-on', e.isIntersecting); })), { rootMargin: '-45% 0px -54% 0px' });
  links.forEach(a => spy.observe($(a.hash)));

  // Mobilní menu
  const tog = $('.nav__tog'), menu = $('#menu'), root = document.documentElement;
  const setMenu = on => {
    root.classList.toggle('m-open', on); tog.setAttribute('aria-expanded', on); tog.textContent = on ? 'Zavřít' : 'Menu';
    $('#obsah').inert = on;
  };
  tog.addEventListener('click', () => setMenu(!root.classList.contains('m-open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('m-open')) { setMenu(false); tog.focus(); } });
  matchMedia('(min-width:1001px)').addEventListener('change', () => setMenu(false));

  // Služby: jeden řádek je vždy otevřený
  const rows = $$('.svc'), pick = r => rows.forEach(x => x.classList.toggle('is-on', x === r));
  rows.forEach(r => { r.addEventListener('pointerenter', () => pick(r)); r.addEventListener('focusin', () => pick(r)); });
  if (matchMedia('(min-width:1001px)').matches) pick(rows[0]);

  // Videa běží jen v záběru
  const small = innerWidth < 701, wants = new Map();
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && (wants.has(v) ? wants.get(v) : !calm)) v.play().catch(() => {}); else v.pause();
  }), { threshold: .2 });
  // Delší videa mají tlačítko na pozastavení
  const player = (v, src, btn) => {
    v.src = src; wants.set(v, !calm);
    const label = () => { btn.textContent = v.paused ? 'Přehrát' : 'Pozastavit'; };
    v.addEventListener('play', label); v.addEventListener('pause', label); label();
    btn.addEventListener('click', () => { wants.set(v, v.paused); if (v.paused) v.play().catch(() => {}); else v.pause(); });
    vio.observe(v);
  };
  player($('#reel'), small ? 'img/showreel-m.mp4?c=3' : 'img/showreel.mp4?c=3', $('.reel button'));
  $$('[data-auto]').forEach(v => vio.observe(v));

  // BRAVE: kapitola se rozsvítí podle času videa, klik na ni video přetočí
  const brave = $('#brave'), kaps = $$('.brv__k li'), at = kaps.map(k => +k.firstElementChild.dataset.t);
  brave.poster = small ? 'img/brave-plakat-m.webp' : 'img/brave-plakat.webp';
  player(brave, small ? 'img/brave-m.mp4' : 'img/brave.mp4', $('.brv__v button'));
  const chapter = () => {
    const i = at.filter(t => brave.currentTime >= t - .05).length - 1;
    kaps.forEach((k, n) => { k.classList.toggle('is-on', n === i); k.firstElementChild.setAttribute('aria-current', n === i); });
  };
  brave.addEventListener('timeupdate', chapter); brave.addEventListener('seeking', chapter);
  kaps.forEach((k, i) => k.firstElementChild.addEventListener('click', () => { brave.currentTime = at[i] + .25; wants.set(brave, true); brave.play().catch(() => {}); }));

  // Poptávka: prototyp nemá server, vyplněná zpráva se připraví v e-mailu návštěvníka
  const form = $('#poptavka'), done = $('.form__ok'), mail = 'vojtech.gibala@impnet.cz';
  const rules = {
    jmeno: v => v ? '' : 'Napište nám, jak se jmenujete.',
    email: v => !v ? 'Bez e-mailu vám nemůžeme odpovědět.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Tohle nevypadá jako e-mail. Chybí zavináč nebo koncovka?',
    zprava: v => v ? '' : 'Stačí jedna věta o tom, co potřebujete.',
  };
  const check = n => {
    const el = form.elements[n], msg = rules[n](el.value.trim());
    $('#e-' + n).textContent = msg; el.setAttribute('aria-invalid', !!msg); return !msg;
  };
  Object.keys(rules).forEach(n => form.elements[n].addEventListener('input', () => { if (form.elements[n].getAttribute('aria-invalid') === 'true') check(n); }));
  form.addEventListener('submit', e => {
    e.preventDefault(); done.textContent = '';
    const bad = Object.keys(rules).filter(n => !check(n));
    if (bad.length) { form.elements[bad[0]].focus(); return; }
    const d = Object.fromEntries(new FormData(form)), tel = d.telefon.trim();
    const body = d.zprava.trim() + '\n\n' + d.jmeno.trim() + '\n' + d.email.trim() + (tel ? '\n' + tel : '');
    location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Poptávka z webu: ' + d.tema) + '&body=' + encodeURIComponent(body);
    done.innerHTML = 'Zpráva je připravená ve vašem e-mailu, zbývá ji odeslat. Neotevřel se? Napište na <a href="mailto:' + mail + '">' + mail + '</a>.';
  });
})();
