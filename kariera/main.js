(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

  // Nadpisy po slovech; čtečky dostanou celý text
  $$('.wds').forEach(h => {
    const text = h.textContent.trim(), words = text.split(/ +/);
    h.innerHTML = `<span class="sr">${text}</span>` + words.map((w, i) => `<span class="w" aria-hidden="true"><i style="--i:${i}">${w.split('\u00a0').join('&nbsp;')}</i></span>`).join(' ');
  });
  if (!calm && window.Lenis) new Lenis({ duration: 1.5, easing: t => Math.min(1, 1.001 - 2 ** (-10 * t)), autoRaf: true, anchors: true, prevent: n => n.id === 'menu' });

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
  const texts = calm ? [] : $$('.rise');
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
  const nav = $('#nav'), con = $('.con__v'); let last = scrollY, queued = false;
  const onScroll = () => {
    queued = false; const y = scrollY;
    if (!calm) { const b = con.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) con.style.setProperty('--jede', (b.bottom / (innerHeight + b.height)).toFixed(4)); }
    nav.classList.toggle('is-small', y > 40);
    if (Math.abs(y - last) > 6) { nav.classList.toggle('is-away', y > last && y > 500); last = y; }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  const links = $$('.nav__links a:not(.btn)');
  const spy = new IntersectionObserver(es => es.forEach(e => links.forEach(a => { if (a.hash === '#' + e.target.id) a.classList.toggle('is-on', e.isIntersecting); })), { rootMargin: '-45% 0px -54% 0px' });
  links.forEach(a => spy.observe($(a.hash)));
  const tog = $('.nav__tog'), menu = $('#menu'), root = document.documentElement;
  const setMenu = on => { root.classList.toggle('m-open', on); tog.setAttribute('aria-expanded', on); tog.textContent = on ? 'Zavřít' : 'Menu'; $('#obsah').inert = on; };
  tog.addEventListener('click', () => setMenu(!root.classList.contains('m-open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('m-open')) { setMenu(false); tog.focus(); } });
  matchMedia('(min-width:1001px)').addEventListener('change', () => setMenu(false));

  const ROZMERY = {bryksa: [1200, 955], horelica: [938, 1200], hutter: [914, 1169], pavlicek: [938, 1200], husnaj: [938, 1200], ourednicek: [938, 1200]};
  // Volné pozice: počet v tlačítku vždy odpovídá seznamu. Prázdný stav ukáže adresa s ?pozice=0
  if (new URLSearchParams(location.search).get('pozice') === '0') $$('.poz__l li').forEach(l => l.remove());
  const count = $$('.poz__l li').length;
  $$('[data-pocet]').forEach(e => { e.textContent = `(${count})`; });
  $('.poz__l').hidden = $('.poz__j').hidden = !count; $('.poz__n').hidden = !!count;

  // Přepínač: tlačítka ve skupině, vybrané má aria-pressed
  const tabs = (wrap, items, name, show) => {
    items.forEach((it, i) => { const b = el('button', { type: 'button', textContent: name(it) }); b.addEventListener('click', () => pick(i)); wrap.append(b); });
    const pick = i => { [...wrap.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i)); show(items[i]); if (wrap.scrollWidth > wrap.clientWidth) { const b = wrap.children[i]; wrap.scrollTo({ left: b.offsetLeft - wrap.clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); } };
    pick(0);
  };
  // Nová fotka nahradí starou, až když je stažená
  const swap = (img, src, alt, size) => {
    const token = img.dataset.t = String(Math.random()), n = new Image(); n.src = src;
    n.decode().catch(() => {}).then(() => { if (img.dataset.t !== token) return; img.src = src; img.alt = alt; [img.width, img.height] = size; if (!calm) img.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }); });
  };

  const LIDE = [
    ['Lukáš Bryksa', 'CEO', 'bryksa', 'Hledáme do týmu snaživé a učenlivé lidi, kteří znají svoji hodnotu a chtějí se zlepšovat. U nás se za počítač neschováš, ale zase se nemusíš bát, že bychom to neocenili.'],
    ['Pavel Horelica', 'Marketing specialista', 'horelica', 'Optimalizaci webů se věnuju přes 10 let, ale pokaždé je za tím nová výzva. Chci, aby weby našich klientů byly nejen pěkné na pohled, ale taky dohledatelné.'],
    ['Lukáš Hutter', 'Grafik', 'hutter', 'Každý nový design je pro mě cestou do neznáma, kde můžu objevovat a tvořit něco jedinečného.'],
    ['Jiří Pavlíček', 'Grafik', 'pavlicek', 'Nejvíc mě baví vidět, jak se nápady proměňují v grafiku, která zaujme, vede a inspiruje.'],
    ['Petr Husnaj', 'Vedoucí technického oddělení', 'husnaj', 'Naše práce spočívá v tvorbě a vývoji webů, aplikací a dalších digitálních nástrojů. Jednoduše řečeno, děláme věci, které fungují.'],
    ['Petr Ouředníček', 'Frontend kodér', 'ourednicek', 'Baví mě, když se můžu ponořit do kódu a vidět, jak webová stránka roste přímo před očima. Kódování je pro mě jako skládání velkého digitálního puzzle.'],
  ];
  // Krátká slova nezůstávají na konci řádku
  const nb = s => s.replace(/(^|\s)([aikosuvz])\s/gi, '$1$2\u00a0');
  tabs($('.lid__l'), LIDE, p => p[0], ([jmeno, role, k, text]) => {
    $('.lid__t blockquote').textContent = '„' + nb(text) + '“'; $('.lid__t figcaption').replaceChildren(jmeno, el('span', { className: 'mute', textContent: role }));
    swap($('.lid__p img'), `img/lide-${k}.webp`, jmeno, ROZMERY[k]);
  });

  const MISTA = [
    ['Pracovní prostor', 'kancelare', 'Kolegové při poradě u velkého dřevěného stolu', 'Velké stoly, monitory a kvalitní židle. A kdyby něco chybělo, rádi doplníme.', [1600, 900]],
    ['Společné prostory', 'spolecne', 'Kolega pracuje s notebookem v křesle, druhý stojí u vyššího stolu', 'Interaktivní zasedačky, vyšší stůl na stání, box, volací buňka nebo křeslo. Je na tobě, kde se ti dobře pracuje.', [1600, 1067]],
    ['Kuchyňka', 'kuchynka', 'Světlá kuchyňka se dvěma velkými stoly a ovocem', 'Na oběd v klidu a bez rušení. Káva, čaj a ovoce jsou samozřejmost.', [2000, 1334]],
    ['Terasa', 'terasa', 'Dřevěná terasa s lehátky a sedacími vaky IMPnet', 'Na kafe, krátký meeting v létě nebo pauzu, u které vymyslíš novou grafiku, text nebo technické řešení.', [2000, 1334]],
  ];
  tabs($('.kan__y'), MISTA, m => m[0], ([, k, alt, text, size]) => { $('.kan__t [aria-live]').textContent = nb(text); swap($('.kan__f img'), `img/${k}.webp`, alt, size); });

  // Formulář: prototyp nemá server, odeslání se jen předvede
  const form = $('#zivotopis'), done = $('.form__ok'), send = $('button[type=submit]', form);
  const rules = {
    jmeno: v => v ? '' : 'Napiš nám, jak se jmenuješ.',
    email: v => !v ? 'Bez e-mailu ti nemůžeme odpovědět.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Tohle nevypadá jako e-mail. Chybí zavináč nebo koncovka?',
    zprava: v => v ? '' : 'Stačí jedna věta o tom, co hledáš.',
  };
  const check = n => { const f = form.elements[n], msg = rules[n](f.value.trim()); $('#e-' + n).textContent = msg; f.setAttribute('aria-invalid', !!msg); return !msg; };
  Object.keys(rules).forEach(n => form.elements[n].addEventListener('input', () => { if (form.elements[n].getAttribute('aria-invalid') === 'true') check(n); }));
  $$('[type=file]', form).forEach(f => f.addEventListener('change', () => { $('span', f.parentElement).textContent = f.files[0]?.name || 'Vybrat soubor'; f.parentElement.classList.toggle('is-on', !!f.files[0]); }));
  form.addEventListener('submit', e => {
    e.preventDefault(); if (send.disabled) return; done.textContent = '';
    const bad = Object.keys(rules).filter(n => !check(n)); if (bad.length) { form.elements[bad[0]].focus(); return; }
    send.disabled = true; send.textContent = 'Odesílám…';
    setTimeout(() => {
      send.disabled = false; send.textContent = 'Odeslat';
      done.textContent = 'Takhle bude vypadat potvrzení: Díky, máme to. Petra se ti ozve do 48 hodin. (Zkušební verze, zpráva se neodeslala.)';
    }, 900);
  });
})();
