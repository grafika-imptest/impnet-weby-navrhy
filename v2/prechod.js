// Načítání webu a přechod mezi stránkami. Stejný soubor patří na každou podstránku, před main.js.
(() => {
  const root = document.documentElement, panel = document.querySelector('.pre');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  if (!panel || !root.classList.contains('pre-on')) { window.pageReady = Promise.resolve(); return; }

  // Panel čeká na písmo; při první návštěvě aspoň tak dlouho, aby logo stihlo najet
  const first = root.classList.contains('pre-first');
  window.pageReady = Promise.all([Promise.race([document.fonts.ready, wait(2500)]), wait(first ? 950 : 200)]).then(async () => {
    root.classList.add('pre-full'); await wait(first ? 260 : 160);
    root.classList.add('pre-out');
    setTimeout(() => root.classList.remove('pre-on', 'pre-first', 'pre-full', 'pre-out'), 900);
    await wait(180); // texty začnou najíždět, když už se panel zvedá
  });

  // Odkaz na jinou stránku webu: panel zakryje obsah a teprve pak se přejde
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const to = new URL(a.href);
    if (to.origin !== location.origin || (to.pathname === location.pathname && to.search === location.search) || /\.(pdf|zip|jpe?g|png|webp|mp4|ics)$/i.test(to.pathname)) return;
    e.preventDefault();
    root.classList.remove('pre-on', 'pre-first', 'pre-full', 'pre-out');
    root.classList.add('pre-in');
    setTimeout(() => { location.href = to.href; }, 620);
  });
  // Tlačítko Zpět může vrátit stránku z paměti i se zakrytým obsahem
  addEventListener('pageshow', e => { if (e.persisted) root.classList.remove('pre-in', 'pre-on', 'pre-first', 'pre-full', 'pre-out'); });
})();
