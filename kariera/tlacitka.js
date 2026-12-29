// Hover tlačítek jako v první verzi: písmena se po jednom protočí nahoru a tlačítko se lehce přitáhne ke kurzoru.
// Soubor je stejný ve všech webech. Písmena se rozdělí až při prvním najetí, takže se text jinde nemění.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const SEL = '.btn,.link,.reel button,.brv__v button,.lb button';
  const css = document.createElement('style');
  css.textContent = `
.reel button,.brv__v button,.lb button{display:inline-flex;align-items:center;justify-content:center}
.roll{display:inline-flex;flex:none;overflow:hidden;line-height:1.3;white-space:nowrap}
.roll i{display:block;flex:none;font-style:normal;text-shadow:0 1.3em 0 currentColor;transition:transform .55s cubic-bezier(.76,0,.24,1);transition-delay:calc(var(--i)*16ms)}
.is-roll .roll i{transform:translateY(-1.3em)}
.roll-t{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.is-mag.is-mag{transition:background .3s,color .3s,border-color .3s,translate .5s cubic-bezier(.22,1,.36,1)}`;
  document.head.append(css);

  const split = el => {
    if (el.querySelector('.roll')) return;
    const size = parseFloat(getComputedStyle(el).fontSize), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(), ch = [];
    // Šířka každého písmena se změří předem, aby se text rozdělením neposunul
    while (walk.nextNode()) { const n = walk.currentNode; for (let i = 0; i < n.data.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const w = r.getBoundingClientRect().width; if (w) ch.push([n.data[i], w / size]); } }
    if (!ch.length) return;
    const text = document.createElement('span'), roll = document.createElement('span');
    text.className = 'roll-t'; text.textContent = el.textContent; roll.className = 'roll'; roll.setAttribute('aria-hidden', 'true');
    ch.forEach(([c, w], i) => { const e = document.createElement('i'); e.textContent = /\s/.test(c) ? '\u00a0' : c; e.style.width = w.toFixed(4) + 'em'; e.style.setProperty('--i', i); roll.append(e); });
    el.replaceChildren(text, roll);
  };
  const find = t => { const el = t.closest?.(SEL); if (el) return [el, el]; const a = t.closest?.('a'), l = a?.querySelector('.link'); return l ? [l, a] : null; };
  const on = el => { if (el.disabled || el.classList.contains('is-roll')) return; split(el); el.offsetWidth; el.classList.add('is-roll'); };
  const off = el => { el.classList.remove('is-roll'); el.style.translate = ''; };

  addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const f = find(e.target); if (!f || f[1].contains(e.relatedTarget)) return;
    const [el, area] = f; on(el);
    const pull = el === area && el.offsetWidth < 340 && !el.closest('.pt');
    const move = m => { const b = el.getBoundingClientRect(); el.style.translate = `${((m.clientX - b.left - b.width / 2) * .3).toFixed(1)}px ${((m.clientY - b.top - b.height / 2) * .4).toFixed(1)}px`; };
    if (pull) { el.classList.add('is-mag'); el.addEventListener('pointermove', move); }
    area.addEventListener('pointerleave', () => { off(el); el.removeEventListener('pointermove', move); }, { once: true });
  });
  addEventListener('focusin', e => { const f = find(e.target); if (f && e.target.matches(':focus-visible')) { on(f[0]); e.target.addEventListener('blur', () => off(f[0]), { once: true }); } });
})();
