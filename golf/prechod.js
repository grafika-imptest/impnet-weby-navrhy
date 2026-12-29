// Načítání webu a přechod mezi stránkami. Stejný soubor patří na každou podstránku, před main.js.
(() => {
  const root = document.documentElement, panel = document.querySelector('.pre');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  if (!panel || !root.classList.contains('pre-on')) { window.pageReady = Promise.resolve(); return; }

  // Průběh je skutečný: písmo a obrázky, které jsou vidět hned po otevření. Nejdéle se čeká 2,5 s.
  const first = root.classList.contains('pre-first'), from = first ? 0 : .25;
  const jobs = [document.fonts.ready, ...[...document.images].filter(i => i.loading !== 'lazy' && !i.closest('.pre')).map(i => i.complete || new Promise(r => { i.onload = i.onerror = r; })), wait(first ? 350 : 80), wait(first ? 700 : 160)];
  let done = 0;
  jobs.forEach(j => Promise.resolve(j).then(() => panel.style.setProperty('--p', from + (1 - from) * ++done / jobs.length)));
  window.pageReady = Promise.race([Promise.all(jobs), wait(2500)]).then(async () => {
    panel.style.setProperty('--p', 1); await wait(420); // symbol se stihne doplnit
    root.classList.add('pre-out');
    setTimeout(() => { root.classList.remove('pre-on', 'pre-first', 'pre-out'); panel.style.removeProperty('--p'); }, 900);
    await wait(180); // texty začnou najíždět, když už se panel zvedá
  });

  // Odkaz na jinou stránku webu: panel zakryje obsah a teprve pak se přejde
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const to = new URL(a.href);
    if (to.origin !== location.origin || (to.pathname === location.pathname && to.search === location.search) || /\.(pdf|zip|jpe?g|png|webp|mp4|ics)$/i.test(to.pathname)) return;
    e.preventDefault();
    root.classList.remove('pre-on', 'pre-first', 'pre-out');
    panel.style.removeProperty('--p'); void panel.offsetWidth;
    root.classList.add('pre-in');
    setTimeout(() => { location.href = to.href; }, 620);
  });
  // Tlačítko Zpět může vrátit stránku z paměti i se zakrytým obsahem
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('pre-in', 'pre-on', 'pre-first', 'pre-out'); });
})();
