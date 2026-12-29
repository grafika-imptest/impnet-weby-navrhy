// Přepínací lišta mezi návrhy vlevo dole. Patří jen k prezentaci; na ostrém webu se tenhle skript nevloží.
(() => {
  const base = new URL('../', document.currentScript.src), here = location.pathname.replace(/index\.html$/, '');
  const at = p => here === new URL(p, base).pathname;
  const kar = at('kariera/') || at('kariera/verze-b.html');
  const link = (p, text, on, short) => `<a href="${new URL(p, base)}"${on ? ' aria-current="page"' : ''}>${short ? `<b>${text}</b><i aria-hidden="true">${short}</i>` : text}</a>`;
  const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host{position:fixed;left:16px;bottom:16px;z-index:39;max-width:calc(100vw - 32px)}
    nav{display:flex;flex-wrap:wrap-reverse;gap:8px}
    div{display:flex;padding:4px;background:#0d0d0d;border-radius:999px;box-shadow:0 0 0 1px rgb(255 255 255/.24)}
    a{display:flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;color:#fff;text-decoration:none;font:400 16px/1 "Host Grotesk",Arial,sans-serif;letter-spacing:-.015em;white-space:nowrap;transition:background .25s,color .25s}
    a[aria-current]{background:#fff;color:#0d0d0d}a:focus-visible{outline:2px solid #fff;outline-offset:-4px}a[aria-current]:focus-visible{outline-color:#0d0d0d}
    b{font-weight:400}i{display:none;font-style:normal}
    @media(hover:hover){a:not([aria-current]):hover{background:#333}}
    @media(max-width:700px){:host{left:10px;bottom:10px;max-width:calc(100vw - 20px)}a{padding:0 12px;font-size:15px}b:has(+i){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}i{display:inline}}
    @media print{:host{display:none}}
  </style><nav aria-label="Přepínání návrhů"><div>${link('navrhy/', 'Přehled', at('navrhy/'))}${link('v2/', 'IMPnet', at('v2/'))}${link('golf/', 'Golfový den', at('golf/'), 'Golf')}${link('kariera/', 'Kariéra', kar)}${link('navrhy/proc.html', 'Proč takhle', at('navrhy/proc.html'), 'Proč')}</div>${kar ? `<div>${link('kariera/', 'Verze A', at('kariera/'))}${link('kariera/verze-b.html', 'Verze B', !at('kariera/'))}</div>` : ''}</nav>`;
  document.body.append(host);
  // Konec patičky zůstane čitelný i pod lištou
  const st = document.createElement('style'); st.textContent = '.foot{padding-bottom:96px!important}@media(max-width:700px){.foot{padding-bottom:' + (kar ? 140 : 90) + 'px!important}}'; document.head.append(st);
})();
