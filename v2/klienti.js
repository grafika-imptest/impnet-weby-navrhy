// Klienti: najetí na logo ukáže projekt. S myší nebo klávesnicí karta pluje u loga,
// na dotyku stojí nad mřížkou a přepíná se klepnutím. Stejný soubor má IMPnet i Kariéra.
(() => {
  const s = document.querySelector('.kli'); if (!s || !window.gsap) return;
  const loga = [...s.querySelectorAll('.kli__l a')], karta = s.querySelector('.kli__k'), pas = s.querySelector('.kli__f');
  const jmeno = s.querySelector('.kli__t b'), popis = s.querySelector('.kli__t span'), odkaz = s.querySelector('.kli__k a');
  const mys = matchMedia('(hover:hover) and (min-width:1001px)'), klid = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 'power3.out', cas = klid ? 0 : .7;
  let ted = -1, videt = false;

  // Obrázky se stahují, až když se sekce blíží
  const obr = loga.map(a => { const i = new Image(); i.alt = ''; i.width = 960; i.height = 640; i.decoding = 'async'; if (a.dataset.plna != null) i.className = 'je-plna'; pas.append(i); return i; });
  gsap.set(obr, { yPercent: 101 });
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { obr.forEach((i, n) => i.src = loga[n].dataset.obr); o.disconnect(); } }, { rootMargin: '600px 0px' }).observe(s);

  const ukaz = n => {
    if (n === ted) return;
    const smer = n > ted ? 1 : -1, stary = obr[ted], hned = !cas || ted < 0 || (mys.matches && !videt);
    obr.forEach((i, k) => { if (k !== n && i !== stary) { gsap.killTweensOf(i); gsap.set(i, { yPercent: 101 }); } });
    if (stary) gsap.to(stary, { yPercent: -101 * smer, duration: hned ? 0 : cas, ease, overwrite: true });
    gsap.fromTo(obr[n], { yPercent: 101 * smer }, { yPercent: 0, duration: hned ? 0 : cas, ease, overwrite: true });
    const a = loga[n]; ted = n;
    jmeno.textContent = a.dataset.jmeno; popis.textContent = a.dataset.co; odkaz.href = a.href; odkaz.setAttribute('aria-label', 'Celá reference: ' + a.dataset.jmeno);
    if (cas) gsap.fromTo([jmeno, popis], { y: 14 * smer, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease, overwrite: true });
    loga.forEach((x, k) => { x.classList.toggle('je', k === n); mys.matches ? x.removeAttribute('aria-pressed') : x.setAttribute('aria-pressed', k === n); });
  };

  let px, py;
  const misto = (x, y, hned) => {
    const w = karta.offsetWidth, h = karta.offsetHeight, m = 16;
    x = x + 108 + w > innerWidth - m ? x - 108 - w : x + 108; y = Math.max(76, Math.min(innerHeight - h - m, y - h / 2));
    if (hned || !cas) { gsap.killTweensOf(karta, 'x,y'); gsap.set(karta, { x, y }); px = gsap.quickTo(karta, 'x', { duration: .65, ease }); py = gsap.quickTo(karta, 'y', { duration: .65, ease }); }
    else { px(x); py(y); }
  };
  const otevri = () => { if (videt) return; videt = true; s.classList.add('je-hover'); gsap.to(karta, { autoAlpha: 1, scale: 1, duration: klid ? 0 : .45, ease, overwrite: 'auto' }); };
  const zavri = () => { if (!videt) return; videt = false; s.classList.remove('je-hover'); gsap.to(karta, { autoAlpha: 0, scale: .86, duration: klid ? 0 : .28, ease: 'power2.in', overwrite: 'auto' }); };

  const mriz = s.querySelector('.kli__l');
  loga.forEach((a, n) => {
    a.addEventListener('pointerenter', e => { if (mys.matches && e.pointerType === 'mouse') { misto(e.clientX, e.clientY, !videt); ukaz(n); otevri(); } });
    a.addEventListener('focus', () => { if (mys.matches && a.matches(':focus-visible')) { const r = a.getBoundingClientRect(); misto(r.right - 60, r.top + r.height / 2, !videt); ukaz(n); otevri(); } });
    a.addEventListener('blur', zavri);
    a.addEventListener('click', e => { if (!mys.matches) { e.preventDefault(); ukaz(n); } });
    a.addEventListener('keydown', e => { if (e.key === 'Escape') zavri(); else if (!mys.matches && e.key === ' ') { e.preventDefault(); ukaz(n); } });
  });
  mriz.addEventListener('pointermove', e => { if (videt && e.pointerType === 'mouse') misto(e.clientX, e.clientY); });
  mriz.addEventListener('pointerleave', zavri);
  addEventListener('scroll', () => { if (videt && !mriz.matches(':hover')) zavri(); }, { passive: true });

  const rezim = () => {
    gsap.killTweensOf(karta); videt = false; s.classList.remove('je-hover');
    s.classList.toggle('je-dotyk', !mys.matches);
    if (mys.matches) { gsap.set(karta, { x: 0, y: 0, scale: .86, autoAlpha: 0 }); loga.forEach(x => { x.classList.remove('je'); x.removeAttribute('aria-pressed'); x.removeAttribute('role'); }); }
    else { gsap.set(karta, { clearProps: 'all' }); const n = Math.max(ted, 0); ted = -1; gsap.set(obr, { yPercent: 101 }); ukaz(n); loga.forEach(x => x.setAttribute('role', 'button')); }
  };
  mys.addEventListener('change', rezim); rezim();
})();
