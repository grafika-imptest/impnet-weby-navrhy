// Paralax fotek jako v šabloně BRAVE shopu: fotka je v rámu o kus větší a při scrollu jede pomaleji než rám.
// Soubor je stejný ve všech webech. Posun nikdy nepřesáhne přesah fotky, takže se v rámu neobjeví prázdné místo.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Fotky v rámu. Vyříznutí lidé, loga, mockupy rozhraní a pás fotek zůstávají v klidu
  const FOTKY = '[data-img]:not(.post)>img,[data-img]>video,.svc__pic:not(.is-fit)>img,.po__o:not(.po__o--logo)>img,.kan__f>img,.gal__row img';
  const css = document.createElement('style');
  css.textContent = `
.js .par.par.par.par{scale:var(--zv,1.2);translate:0 var(--py,0);will-change:translate}
.js [data-img]:not(.in)>.par.par.par.par{scale:1.32}
.reel>.par.par.par.par{scale:calc(1.22 - .12*var(--p,1))}
.case__pic .par{--zv:1.13}
@media(max-width:700px){.par{--zv:1.16}}`;
  document.head.append(css);

  const live = new Set(), io = new IntersectionObserver(es => es.forEach(e => {
    e.target.par.forEach(m => e.isIntersecting ? live.add(m) : live.delete(m)); if (e.isIntersecting) paint();
  }), { rootMargin: '20% 0px' });
  const presah = m => (parseFloat(getComputedStyle(m).getPropertyValue('--zv')) || 1.2) * .48 - .48;
  const add = (m, cap) => {
    if (m.classList.contains('par')) return;
    const f = m.parentElement; m.classList.add('par'); m.cap = cap || presah(m); (f.par ??= []).push(m); io.observe(f);
  };
  const paint = () => {
    const vh = innerHeight;
    live.forEach(m => {
      const r = m.parentElement.getBoundingClientRect();
      const t = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2))); // 1 = rám vjíždí zdola, -1 = odjel nahoru
      m.style.setProperty('--py', (-t * r.height * m.cap).toFixed(1) + 'px');
    });
  };
  const scan = root => root.querySelectorAll(FOTKY).forEach(m => add(m));
  scan(document);
  const reel = document.querySelector('.reel>video'); if (reel) add(reel, .046);
  // Galerie se skládá skriptem, nové řádky se přidají samy
  const gal = document.querySelector('.gal__r'); if (gal) new MutationObserver(() => scan(gal.parentElement)).observe(gal, { childList: true });
  addEventListener('scroll', paint, { passive: true }); addEventListener('resize', () => { document.querySelectorAll('.par').forEach(m => { if (m !== reel) m.cap = presah(m); }); paint(); }); paint();
})();
