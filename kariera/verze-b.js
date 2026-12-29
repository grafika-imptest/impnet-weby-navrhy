(() => {
  // Portréty do tlačítek s kolegy; --w srovnává velikost hlav mezi fotkami
  const LIDE = [['bryksa', '134%', 1200, 955], ['horelica', '96%', 938, 1200], ['hutter', '96%', 914, 1169], ['pavlicek', '96%', 938, 1200], ['husnaj', '96%', 938, 1200], ['ourednicek', '96%', 938, 1200]];
  document.querySelectorAll('.lid__l button').forEach((b, i) => {
    const [k, w, width, height] = LIDE[i], box = document.createElement('span');
    const img = Object.assign(document.createElement('img'), { alt: '', loading: 'lazy', width, height, src: `img/lide-${k}.webp` });
    img.style.setProperty('--w', w); box.append(img); b.prepend(box);
  });

  // Pás fotek: prst, kolečko, šipky na klávesnici i dvě tlačítka
  const pas = document.querySelector('.pas__l'), [prev, next] = document.querySelectorAll('.pas__b button');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = () => { prev.disabled = pas.scrollLeft < 8; next.disabled = pas.scrollLeft > pas.scrollWidth - pas.clientWidth - 8; };
  const go = d => pas.scrollBy({ left: d * pas.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
  pas.addEventListener('scroll', state, { passive: true }); addEventListener('resize', state); state();
})();
