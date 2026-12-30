(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const nav = $('#nav'), b = $('.mm__b'), mm = $('#mm'), root = document.documentElement, obory = $$('.mm__i');
  b.after(mm); // nabídka hned za tlačítkem, aby na ni navázala klávesa Tab

  let mysi = false, cas, otevreno = 0, y0 = 0;
  const je = () => mm.classList.contains('is-open');
  const stav = (on, hover = false) => {
    clearTimeout(cas); if (on === je()) { if (on && !hover) mysi = false; return; }
    mm.classList.toggle('is-open', on); root.classList.toggle('mm-on', on); b.setAttribute('aria-expanded', on);
    if (on) { mysi = hover; otevreno = performance.now(); y0 = scrollY; vyber(obory[0]); mm.scrollTop = 0; }
  };
  const vyber = o => obory.forEach(x => x.classList.toggle('is-on', x === o));

  // Myš: otevře po krátkém zastavení, zavře až po opuštění celé nabídky
  const mys = e => e.pointerType === 'mouse';
  b.addEventListener('pointerenter', e => { if (mys(e)) { clearTimeout(cas); cas = setTimeout(() => stav(true, true), 110); } });
  mm.addEventListener('pointerenter', () => clearTimeout(cas));
  [b, mm].forEach(x => x.addEventListener('pointerleave', e => { if (mys(e)) { clearTimeout(cas); if (mysi) cas = setTimeout(() => stav(false), 260); } }));
  // Klik hned po najetí nabídku jen podrží otevřenou
  b.addEventListener('click', () => { if (je() && mysi && performance.now() - otevreno < 600) mysi = false; else stav(!je()); });
  $('.mm__z').addEventListener('click', () => stav(false));
  document.addEventListener('pointerdown', e => { if (je() && !nav.contains(e.target)) stav(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && je()) { const uvnitr = mm.contains(document.activeElement); stav(false); if (uvnitr) b.focus(); } });
  nav.addEventListener('focusout', e => { if (je() && e.relatedTarget && !mm.contains(e.relatedTarget) && e.relatedTarget !== b) stav(false); });
  addEventListener('scroll', () => { if (je() && Math.abs(scrollY - y0) > 60) stav(false); }, { passive: true });
  mm.addEventListener('click', e => { if (e.target.closest('a')) stav(false); });
  matchMedia('(max-width:1000px)').addEventListener('change', () => stav(false));

  // Obor se přepne najetím nebo fokusem. Cestou šikmo k seznamu služeb se nepřeskočí
  let px = 0, volba;
  obory.forEach(o => {
    const a = $('.mm__o', o);
    a.addEventListener('pointermove', e => { const doprava = e.clientX - px > 2; px = e.clientX; if (o.classList.contains('is-on')) { clearTimeout(volba); return; } clearTimeout(volba); volba = setTimeout(() => vyber(o), doprava ? 220 : 50); });
    a.addEventListener('pointerleave', () => clearTimeout(volba));
    o.addEventListener('focusin', () => vyber(o));
  });

  // Podtržení odkazu, když je na stránce vidět sekce služeb
  new IntersectionObserver(es => es.forEach(e => b.classList.toggle('is-tady', e.isIntersecting)), { rootMargin: '-45% 0px -54% 0px' }).observe($('#sluzby'));

  // Mobil: rozbalovací obory
  $$('.mo button').forEach(t => t.addEventListener('click', () => { const on = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', on); $('#' + t.getAttribute('aria-controls')).hidden = !on; }));
})();
