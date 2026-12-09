/* Partes comuns V2: navegação flutuante com mega menus, busca global, barra inferior no celular,
   Meu Passaporte (favoritos e roteiro guardados neste navegador), Me surpreenda, rodapé e microinterações. */
(() => {
  const CE = window.CE, {destinations, cuisines, occasions, hoods, restaurants, esc, img, hl, cuisineImg, cuisineName, occName, priceTxt, hoodName, IG} = CE;
  const page = document.body.dataset.page || '';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const G = window.gsap && !RM.matches ? window.gsap : null;
  if (window.gsap) { try { gsap.registerPlugin(ScrollTrigger, Flip, SplitText, CustomEase); CustomEase.create('ce', 'M0,0 C0.2,0.8 0.2,1 1,1'); CustomEase.create('stamp', 'M0,0 C0.3,1.5 0.5,1 1,1'); } catch (e) {} }
  const arr = '<svg class="arr" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M10 5l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  window.ARR = arr;
  const I = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    pass: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10.5" r="3.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 17h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    compass: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 8.5-2 5-5 2 2-5z" fill="currentColor"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z M9 4v13.5 M15 6.5V20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    dice: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="9" r="1.5" fill="currentColor"/><circle cx="15" cy="15" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" fill="var(--fill,none)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5l3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  window.ICON = I;

  /* ---------- Meu Passaporte: guardado só neste navegador ---------- */
  const store = {get(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }};
  const subs = new Set();
  const PASS = window.PASS = {
    list: () => store.get('ce-passaporte').filter(id => CE.byId(restaurants, id)),
    has: id => PASS.list().includes(id),
    toggle(id) { const l = PASS.list(), on = !l.includes(id); store.set('ce-passaporte', on ? [...l, id] : l.filter(x => x !== id)); if (!on) PASS.unroute(id); emit(); toast(on ? 'Carimbado no seu passaporte' : 'Tirado do passaporte', on ? {href: 'passaporte.html', label: 'Ver passaporte'} : null); return on; },
    route: () => store.get('ce-roteiro').filter(id => CE.byId(restaurants, id)),
    inRoute: id => PASS.route().includes(id),
    addRoute(id) { const r = PASS.route(); if (r.includes(id)) return; store.set('ce-roteiro', [...r, id]); if (!PASS.has(id)) store.set('ce-passaporte', [...PASS.list(), id]); emit(); toast('Entrou no seu roteiro', {href: 'passaporte.html#roteiro', label: 'Ver roteiro'}); },
    unroute(id) { store.set('ce-roteiro', PASS.route().filter(x => x !== id)); emit(); },
    move(id, d) { const r = PASS.route(), i = r.indexOf(id), j = i + d; if (i < 0 || j < 0 || j >= r.length) return; [r[i], r[j]] = [r[j], r[i]]; store.set('ce-roteiro', r); emit(); },
    /* já fui: lista separada do "quero ir"; marcar como visitado tira da lista de desejos */
    been: () => store.get('ce-fui').filter(id => CE.byId(restaurants, id)),
    isBeen: id => PASS.been().includes(id),
    toggleBeen(id) { const l = PASS.been(), on = !l.includes(id); store.set('ce-fui', on ? [...l, id] : l.filter(x => x !== id)); if (on && PASS.has(id)) store.set('ce-passaporte', PASS.list().filter(x => x !== id)); emit(); toast(on ? 'Marcado como visitado' : 'Tirado de "Já fui"', on ? {href: 'passaporte.html#fui', label: 'Ver passaporte'} : null); return on; },
    on: fn => subs.add(fn)
  };
  function emit() { subs.forEach(f => f()); syncSave(); $$('[data-pass-count]').forEach(e => { const n = PASS.list().length; e.textContent = n; e.hidden = !n; }); }
  function syncBeen() { $$('[data-been]').forEach(b => { const on = PASS.isBeen(b.dataset.been); b.setAttribute('aria-pressed', on); const t = b.querySelector('.been-t'); if (t) t.textContent = on ? 'Já fui' : 'Já fui?'; }); }
  function syncSave() { syncBeen(); $$('[data-save]').forEach(b => { const on = PASS.has(b.dataset.save); b.setAttribute('aria-pressed', on); const t = b.querySelector('.save-t'); if (t) t.textContent = on ? 'Quero ir · salvo' : 'Quero ir'; b.setAttribute('aria-label', (on ? 'Tirar do passaporte: ' : 'Salvar no passaporte: ') + (CE.byId(restaurants, b.dataset.save) || {}).name); }); }
  window.beenBtn = (id, cls = '') => `<button type="button" class="save been ${cls}" data-been="${id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m8 12.4 2.7 2.6L16.2 9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="been-t">Já fui?</span></button>`;
  /* compartilhar: WhatsApp, link copiado e o menu nativo do aparelho quando existe */
  const shareURL = r => new URL('ficha.html#' + r.id, location.href).href;
  const shareText = r => `${r.name} (${hoodName(r)}, ${CE.destOf(r).city}) · indicação Carioca Eating${r.demo ? ' (ficha modelo da prévia)' : ''}`;
  window.shareBar = r => `<div class="share" role="group" aria-label="Compartilhar ${esc(r.name)}"><a class="btn btn--sm share__wa" href="https://wa.me/?text=${encodeURIComponent(shareText(r) + ' ' + shareURL(r))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-3.6A8 8 0 1 1 8 19z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.2 8.8c.3 2.6 2.4 4.9 5.2 5.6l1.1-1.3-1.8-1-.9.8c-.9-.4-1.6-1.1-2-2l.8-.9-1-1.8z" fill="currentColor"/></svg>WhatsApp</a><button type="button" class="btn btn--sm btn--ghost" data-copy="${esc(shareURL(r))}">Copiar link</button>${navigator.share ? `<button type="button" class="btn btn--sm btn--ghost" data-share="${r.id}">Mais opções</button>` : ''}</div>`;
  document.addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]'); if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); toast('Link copiado'); } catch (er) { prompt('Copie o link:', c.dataset.copy); } return; }
    const sh = e.target.closest('[data-share]'); if (sh) { const r = CE.byId(restaurants, sh.dataset.share); try { await navigator.share({title: r.name, text: shareText(r), url: shareURL(r)}); } catch (er) {} }
  });
  window.saveBtn = (id, cls = '') => `<button type="button" class="save ${cls}" data-save="${id}" aria-pressed="false">${I.heart}<span class="save-t">Salvar</span></button>`;
  document.addEventListener('click', e => {
    const s = e.target.closest('[data-save]'); if (s) { e.preventDefault(); e.stopPropagation(); const on = PASS.toggle(s.dataset.save); if (on && G) G.fromTo(s.querySelector('svg'), {scale: .4, rotate: -20}, {scale: 1, rotate: 0, duration: .5, ease: 'stamp'}); return; }
    const bn = e.target.closest('[data-been]'); if (bn) { e.preventDefault(); e.stopPropagation(); PASS.toggleBeen(bn.dataset.been); return; }
    const r = e.target.closest('[data-route]'); if (r) { e.preventDefault(); PASS.addRoute(r.dataset.route); }
  });
  addEventListener('storage', emit);

  /* ---------- avisos curtos ---------- */
  const tl = document.createElement('div'); tl.className = 'toasts'; tl.setAttribute('role', 'status'); tl.setAttribute('aria-live', 'polite');
  function toast(msg, act) {
    const t = document.createElement('div'); t.className = 'toast';
    t.innerHTML = `<span class="toast__stamp" aria-hidden="true">${window.SEAL.mark ? `<svg viewBox="0 0 40 40">${window.SEAL.mark('#F2C75C', 1, 0, 38)}</svg>` : ''}</span><span>${esc(msg)}</span>${act ? `<a href="${act.href}">${esc(act.label)}</a>` : ''}`;
    tl.append(t); while (tl.children.length > 2) tl.firstChild.remove();
    if (G) G.fromTo(t, {y: 24, opacity: 0, scale: .96}, {y: 0, opacity: 1, scale: 1, duration: .35, ease: 'ce'});
    setTimeout(() => { if (G) G.to(t, {y: 12, opacity: 0, duration: .25, onComplete: () => t.remove()}); else t.remove(); }, 3600);
  }
  window.toast = toast;

  /* ---------- cabeçalho flutuante ---------- */
  const groups = {}; destinations.forEach(d => (groups[d.country] = groups[d.country] || []).push(d));
  const links = [
    ['index.html', 'Início', 'home'],
    ['explorar.html', 'Explorar', 'explorar', 'mega-ex'],
    ['index.html#atlas', 'Atlas', 'atlas'],
    ['destino.html#buenos-aires', 'Pelo mundo', 'destino', 'mega-de'],
    ['sobre.html', 'Sobre a Vic', 'sobre'],
    ['parceiros.html', 'Parceiros', 'parceiros']
  ];
  const megaEx = `<div class="mega" id="mega-ex" hidden><div class="mega__in">
  <div class="mega__col mega__col--wide"><p class="mega__h">Por vontade</p><div class="mega__cats">${cuisines.map(([id, n]) => `<a class="mcat" href="explorar.html#cozinha-${id}"><span class="mcat__img mcat__img--i">${CE.cuiIcon(id)}</span><span>${esc(n)}</span></a>`).join('')}</div></div>
  <div class="mega__col"><p class="mega__h">Por bairro</p><ul class="mega__list mega__list--2">${hoods.map(h => `<li><a href="explorar.html#bairro-${h.id}">${esc(h.name)}</a></li>`).join('')}</ul></div>
  <div class="mega__col"><p class="mega__h">Com quem</p><ul class="mega__list">${occasions.map(([id, n]) => `<li><a href="explorar.html#ocasiao-${id}">${esc(n)}</a></li>`).join('')}</ul>
  <button type="button" class="mega__surprise" data-surprise>${I.dice}<span><b>Me surpreenda</b><small>Um lugar ao acaso entre as fichas</small></span></button></div>
</div></div>`;
  const megaDe = `<div class="mega" id="mega-de" hidden><div class="mega__in mega__in--de">
  ${Object.entries(groups).map(([c, ds]) => `<div class="mega__country"><p class="mega__h">${esc(c)}</p><ul>${ds.map(d => `<li><a class="mdest" href="destino.html#${d.id}" style="--dc:${d.color}"><span class="mdest__img"><img src="${hl(d.hl)}" alt="" loading="lazy" width="40" height="40"></span><span class="mdest__city">${esc(d.city)}</span><span class="mdest__code">${d.code}</span></a></li>`).join('')}</ul></div>`).join('')}
  <a class="mega__globe" href="index.html#atlas" data-globe-link><span class="mega__h">Atlas</span><b>Ver tudo no globo</b>${arr}</a>
</div></div>`;
  const head = `<a class="skip" href="#main">Pular para o conteúdo</a>
<header class="fn" id="fn">
  <div class="fn__bar">
    <a class="fn__logo" href="index.html" aria-label="Carioca Eating, início">${window.SEAL.logo()}<span class="fn__word">Carioca Eating</span></a>
    <a class="fn__pv" href="bastidores.html" title="Prévia privada: fichas e frases são demonstrativas">Prévia</a>
    <nav class="fn__nav" aria-label="Principal"><span class="fn__ind" aria-hidden="true"></span><ul>${links.map(([h, t, k, m]) => `<li${m ? ' class="has-mega"' : ''}><a href="${h}" data-k="${k}" ${k === page ? 'aria-current="page"' : ''}>${t}</a>${m ? `<button type="button" class="fn__more" aria-expanded="false" aria-controls="${m}" aria-label="Abrir menu ${t}">${I.chev}</button>` : ''}</li>`).join('')}</ul></nav>
    <div class="fn__tools">
      <div class="gs" id="gs"><button type="button" class="fn__icon gs__open" aria-label="Buscar no site" aria-expanded="false" aria-controls="gs-panel">${I.search}<kbd>/</kbd></button>
        <form class="gs__form" role="search" onsubmit="return false"><label class="sr" for="gs-q">Buscar destinos, bairros, restaurantes e categorias</label><input id="gs-q" type="search" placeholder="Bairro, cidade, cozinha ou lugar" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="gs-list" aria-autocomplete="list"><button type="button" class="fn__icon gs__x" aria-label="Fechar busca">${I.close}</button></form></div>
      <a class="fn__icon fn__pass" href="passaporte.html" aria-label="Meu passaporte" ${page === 'passaporte' ? 'aria-current="page"' : ''}>${I.pass}<span class="fn__pass-t" aria-hidden="true">Meu passaporte</span><span class="badge" data-pass-count hidden>0</span></a>
      <a class="btn btn--sm fn__cta" href="explorar.html" data-finder data-magnetic>Bora comer?</a>
      <button class="fn__icon menu-btn" aria-expanded="false" aria-controls="mm" aria-label="Abrir menu"><span></span></button>
    </div>
  </div>
  ${megaEx}${megaDe}
  <div class="gs__panel" id="gs-panel" hidden><div class="gs__list" id="gs-list" role="listbox" aria-label="Resultados da busca"></div></div>
</header>
<div class="mm" id="mm" hidden><div class="mm__in">
  <details open><summary>Explorar por vontade</summary><div class="mm__cats">${cuisines.map(([id, n]) => `<a class="mcat" href="explorar.html#cozinha-${id}"><span class="mcat__img mcat__img--i">${CE.cuiIcon(id)}</span><span>${esc(n)}</span></a>`).join('')}</div></details>
  <details><summary>Bairros do Rio</summary><ul class="mm__list">${hoods.map(h => `<li><a href="explorar.html#bairro-${h.id}">${esc(h.name)}</a></li>`).join('')}</ul></details>
  <details><summary>Pelo mundo</summary>${Object.entries(groups).map(([c, ds]) => `<p class="mega__h">${esc(c)}</p><ul class="mm__list">${ds.map(d => `<li><a href="destino.html#${d.id}">${esc(d.city)} <small>${d.code}</small></a></li>`).join('')}</ul>`).join('')}</details>
  <ul class="mm__main"><li><a href="index.html">Início</a></li><li><a href="index.html#atlas">Atlas</a></li><li><a href="passaporte.html">Meu passaporte</a></li><li><a href="sobre.html">Sobre a Vic</a></li><li><a href="parceiros.html">Parceiros</a></li><li><a href="bastidores.html">Bastidores da prévia</a></li></ul>
  <button type="button" class="btn btn--ghost" data-surprise>${I.dice} Me surpreenda</button>
</div></div>
<nav class="bn" aria-label="Atalhos">
  <a href="index.html" ${page === 'home' ? 'aria-current="page"' : ''}>${I.home}<span>Início</span></a>
  <a href="explorar.html" ${page === 'explorar' ? 'aria-current="page"' : ''}>${I.compass}<span>Explorar</span></a>
  <a href="explorar.html" class="bn__go" data-finder aria-label="Bora comer? Buscar onde comer">${I.search}<span>Buscar</span></a>
  <a href="index.html#atlas" data-k="atlas">${I.map}<span>Atlas</span></a>
  <a href="passaporte.html" ${page === 'passaporte' ? 'aria-current="page"' : ''}>${I.pass}<span>Passaporte</span><span class="badge" data-pass-count hidden>0</span></a>
</nav>`;
  const foot = `<footer class="foot"><div class="wrap">
<div class="foot__top"><p class="foot__big">Eu fui. Eu provei.<br><em>Eu te conto.</em></p><div class="foot__stamp" aria-hidden="true">${window.SEAL.editorial({bg: 'none'}).replaceAll('#CC432D', '#F2C75C')}</div></div>
<div class="foot__grid">
<div><p>Curadoria gastronômica carioca da Vic.<br>Contato comercial: cariocaeatingrj@gmail.com</p><p style="margin-top:14px"><a class="link" href="${IG}" target="_blank" rel="noopener">Instagram @cariocaeating</a></p></div>
<div><h4>Guias</h4><ul><li><a href="explorar.html">Todas as indicações</a></li><li><a href="explorar.html#ocasiao-a-dois">A dois</a></li><li><a href="explorar.html#ocasiao-familia">Em família</a></li><li><a href="passaporte.html">Meu passaporte</a></li></ul></div>
<div><h4>Bairros</h4><ul>${['botafogo', 'ipanema', 'leblon', 'copacabana', 'tijuca'].map(id => `<li><a href="explorar.html#bairro-${id}">${esc(hoods.find(h => h.id === id).name)}</a></li>`).join('')}</ul></div>
<div><h4>Destinos</h4><ul>${['rio', 'paris', 'nova-york', 'buenos-aires', 'roma'].map(id => `<li><a href="destino.html#${id}">${esc(destinations.find(d => d.id === id).city)}</a></li>`).join('')}</ul></div>
<div><h4>Carioca Eating</h4><ul><li><a href="sobre.html">Sobre a Vic</a></li><li><a href="sobre.html#contato">Contato</a></li><li><a href="parceiros.html">Parcerias</a></li><li><a href="privacidade.html">Política de privacidade</a></li><li><a href="bastidores.html">Bastidores da prévia</a></li></ul></div>
</div>
<div class="foot__base"><span>© 2026 Carioca Eating. Prévia privada, fora dos buscadores. Fichas, preços e frases marcados como modelo são demonstrativos.</span><a href="https://riomarconsultoria.com.br" target="_blank" rel="noopener">Desenvolvido por Riomar Consultoria</a></div></div></footer>`;
  document.body.insertAdjacentHTML('afterbegin', head);
  /* rodapé só depois dos scripts da página: evita o salto de layout enquanto o conteúdo é montado */
  const putFoot = () => { document.body.insertAdjacentHTML('beforeend', foot); document.documentElement.classList.remove('js-wait'); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', putFoot) : putFoot();
  document.body.append(tl);

  const fn = $('#fn'), bar = $('.fn__bar', fn), nav = $('.fn__nav', fn), ind = $('.fn__ind', fn);

  /* indicador ativo: um só elemento que viaja entre os links (FLIP) */
  const navLinks = $$('.fn__nav > ul > li > a', fn);
  const current = () => navLinks.find(a => a.getAttribute('aria-current') === 'location') || navLinks.find(a => a.getAttribute('aria-current') === 'page');
  function moveInd(to, instant) {
    navLinks.forEach(l => l.classList.toggle('on-ind', !!to && l === to && to === current()));
    if (!to) { ind.style.opacity = 0; return; }
    const st = window.Flip && !instant && G ? Flip.getState(ind) : null;
    const nr = nav.getBoundingClientRect(), r = to.getBoundingClientRect();
    Object.assign(ind.style, {opacity: 1, width: r.width + 'px', transform: `translateX(${r.left - nr.left}px)`});
    ind.classList.toggle('is-cur', to === current());
    if (st) Flip.from(st, {duration: .42, ease: 'ce'});
  }
  navLinks.forEach(a => { a.addEventListener('pointerenter', () => moveInd(a)); a.addEventListener('focus', () => moveInd(a)); });
  nav.addEventListener('pointerleave', () => moveInd(current()));
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) moveInd(current()); });
  const placeInd = () => moveInd(current(), true);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(placeInd); addEventListener('resize', placeInd);

  /* mega menus: abrem por hover (com intenção) ou pelo botão; Esc fecha */
  let openM = null, hoverT;
  function mega(id, on, focus) {
    const m = $('#' + id), b = $(`[aria-controls="${id}"]`, fn); if (!m) return;
    if (on && openM && openM !== id) mega(openM, false);
    if (on === !m.hidden) return;
    b.setAttribute('aria-expanded', on); fn.classList.toggle('has-open', on);
    if (on) { m.hidden = false; openM = id; if (G) { G.fromTo(m, {clipPath: 'inset(0 0 100% 0 round 22px)', y: -8}, {clipPath: 'inset(0 0 0% 0 round 22px)', y: 0, duration: .45, ease: 'ce'}); G.from($$('.mcat,.mega__list li,.mega__country,.mega__surprise,.mega__globe', m), {y: 10, opacity: 0, duration: .35, stagger: .012, ease: 'ce', delay: .06}); } if (focus) m.querySelector('a').focus(); }
    else { openM = null; if (G) G.to(m, {clipPath: 'inset(0 0 100% 0 round 22px)', duration: .22, ease: 'power2.in', onComplete: () => { m.hidden = true; }}); else m.hidden = true; }
  }
  $$('.has-mega', fn).forEach(li => {
    const b = $('.fn__more', li), id = b.getAttribute('aria-controls'), m = $('#' + id);
    b.addEventListener('click', () => mega(id, b.getAttribute('aria-expanded') !== 'true', true));
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    [li, m].forEach(el => { el.addEventListener('pointerenter', () => { if (!fine.matches) return; clearTimeout(hoverT); hoverT = setTimeout(() => mega(id, true), 90); }); el.addEventListener('pointerleave', () => { if (!fine.matches) return; clearTimeout(hoverT); hoverT = setTimeout(() => mega(id, false), 220); }); });
  });
  document.addEventListener('click', e => { if (openM && !e.target.closest('#fn')) mega(openM, false); });

  /* menu do celular */
  const mb = $('.menu-btn', fn), mm = $('#mm');
  function menu(on) { mb.setAttribute('aria-expanded', on); mb.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu'); fn.classList.toggle('is-menu', on); document.documentElement.classList.toggle('lock', on);
    if (on) { mm.hidden = false; if (G) G.fromTo(mm, {clipPath: 'circle(0% at 92% 4%)'}, {clipPath: 'circle(150% at 92% 4%)', duration: .55, ease: 'power3.out'}); }
    else if (G) G.to(mm, {clipPath: 'circle(0% at 92% 4%)', duration: .3, ease: 'power2.in', onComplete: () => { mm.hidden = true; }}); else mm.hidden = true; }
  mb.onclick = () => menu(mb.getAttribute('aria-expanded') !== 'true');
  mm.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });

  /* busca global: destinos, bairros, restaurantes, categorias e ocasiões */
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const IDX = [
    ...destinations.map(d => ({t: 'Destinos', n: d.city, s: d.country + ' · ' + d.code, h: 'destino.html#' + d.id, i: hl(d.hl), k: norm(d.city + ' ' + d.country + ' ' + d.code)})),
    ...hoods.map(h => ({t: 'Bairros', n: h.name, s: 'Rio de Janeiro', h: 'explorar.html#bairro-' + h.id, i: null, k: norm(h.name)})),
    ...cuisines.map(([id, n]) => ({t: 'Categorias', n, s: 'Cozinha', h: 'explorar.html#cozinha-' + id, i: cuisineImg(id), k: norm(n + ' ' + id)})),
    ...occasions.map(([id, n]) => ({t: 'Categorias', n, s: 'Ocasião', h: 'explorar.html#ocasiao-' + id, i: null, k: norm(n)})),
    ...restaurants.map(r => ({t: 'Restaurantes', n: r.name, s: hoodName(r) + ' · ' + cuisineName(r.cuisine) + ' · ficha modelo', h: 'ficha.html#' + r.id, i: img(r.img), k: norm(r.name + ' ' + hoodName(r) + ' ' + cuisineName(r.cuisine))}))
  ];
  const gs = $('#gs'), gq = $('#gs-q'), gp = $('#gs-panel'), gl = $('#gs-list'), gOpen = $('.gs__open', gs);
  let sel = -1;
  function gsOpen(on) {
    gs.classList.toggle('is-open', on); fn.classList.toggle('is-search', on); gOpen.setAttribute('aria-expanded', on); gq.setAttribute('aria-expanded', on);
    if (on) { if (openM) mega(openM, false); gp.hidden = false; gsRun(); requestAnimationFrame(() => gq.focus()); if (G) G.fromTo(gp, {clipPath: 'inset(0 0 100% 0 round 22px)'}, {clipPath: 'inset(0 0 0% 0 round 22px)', duration: .4, ease: 'ce'}); }
    else { gp.hidden = true; gq.value = ''; gOpen.focus({preventScroll: true}); }
  }
  function gsRun() {
    const q = norm(gq.value.trim()); sel = -1;
    const hits = q ? IDX.filter(x => x.k.includes(q)).sort((a, b) => a.k.indexOf(q) - b.k.indexOf(q)) : IDX.filter(x => ['rio', 'paris', 'nova-york', 'buenos-aires'].some(id => x.h === 'destino.html#' + id) || x.h === 'explorar.html#cozinha-japones' || x.h === 'explorar.html#bairro-botafogo' || x.h === 'explorar.html#ocasiao-a-dois');
    const by = {}; hits.slice(0, 24).forEach(x => (by[x.t] = by[x.t] || []).push(x));
    const order = ['Destinos', 'Bairros', 'Categorias', 'Restaurantes'];
    let k = 0;
    gl.innerHTML = hits.length ? (q ? '' : '<p class="gs__hint">Sugestões para começar</p>') + order.filter(t => by[t]).map(t => `<div class="gs__grp"><p class="mega__h">${t}</p>${by[t].slice(0, 6).map(x => `<a class="gs__it" role="option" id="gs-o${k++}" href="${x.h}">${x.i ? `<img src="${x.i}" alt="" width="40" height="40" loading="lazy">` : `<span class="gs__dot" aria-hidden="true">${esc(x.n[0])}</span>`}<span><b>${hiL(x.n, q)}</b><small>${esc(x.s)}</small></span></a>`).join('')}</div>`).join('')
      : `<p class="gs__none">Nada com “${esc(gq.value)}”. Tente um bairro, uma cidade ou uma cozinha.</p>`;
  }
  function hiL(s, q) { if (!q) return esc(s); const n = norm(s), i = n.indexOf(q); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length)); }
  gOpen.onclick = () => gsOpen(true);
  $('.gs__x', gs).onclick = () => gsOpen(false);
  gq.addEventListener('input', gsRun);
  gq.addEventListener('keydown', e => {
    const its = $$('.gs__it', gl);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(its.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); its.forEach((a, i) => a.classList.toggle('is-sel', i === sel)); if (its[sel]) { gq.setAttribute('aria-activedescendant', its[sel].id); its[sel].scrollIntoView({block: 'nearest'}); } }
    else if (e.key === 'Enter') { const a = its[Math.max(sel, 0)]; if (a) location.href = a.href; }
  });
  gl.addEventListener('click', e => { if (e.target.closest('a')) gsOpen(false); });
  document.addEventListener('click', e => { if (gs.classList.contains('is-open') && !e.target.closest('#gs,#gs-panel')) gsOpen(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (gs.classList.contains('is-open')) gsOpen(false); else if (openM) { const id = openM; mega(id, false); $(`[aria-controls="${id}"]`).focus(); } else if (mb.getAttribute('aria-expanded') === 'true') { menu(false); mb.focus(); } }
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); gsOpen(true); }
  });

  /* cabeçalho que se adapta ao scroll: compacto ao descer, some ao descer rápido, volta ao subir */
  let lastY = scrollY, hidden = false;
  const onScroll = () => {
    const y = scrollY, d = y - lastY; lastY = y;
    fn.classList.toggle('is-compact', y > 40);
    const busy = openM || gs.classList.contains('is-open') || fn.classList.contains('is-menu') || fn.contains(document.activeElement);
    const h = !busy && y > 420 && d > 4 ? true : d < -4 || y < 200 ? false : hidden;
    if (h !== hidden) { hidden = h; fn.classList.toggle('is-hidden', h); }
  };
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  /* navegação contextual na home: o link do trecho em leitura ganha o indicador */
  if (page === 'home') {
    const atlasA = navLinks.find(a => a.dataset.k === 'atlas'), sec = document.getElementById('atlas');
    if (sec && 'IntersectionObserver' in window) new IntersectionObserver(([en]) => { if (en.isIntersecting) atlasA.setAttribute('aria-current', 'location'); else atlasA.removeAttribute('aria-current'); placeInd(); $$('.bn [data-k=atlas]').forEach(b => b.classList.toggle('is-here', en.isIntersecting)); }, {rootMargin: '-45% 0px -45% 0px'}).observe(sec);
  }

  /* ---------- Bora comer?: busca rápida em folha, 3 resultados e "ver todos" ---------- */
  window.FINDER = () => {
    if (!window.DISCOVER) { location.href = 'explorar.html'; return; }
    const dlg = document.createElement('dialog'); dlg.className = 'finder'; dlg.setAttribute('aria-labelledby', 'fd-h');
    dlg.innerHTML = `<div class="finder__top"><h2 id="fd-h">Bora comer?</h2><form method="dialog"><button class="fn__icon" aria-label="Fechar">${I.close}</button></form></div><p class="small finder__lead">Escolha a vontade e, se quiser, onde, quanto e com quem. Os 3 melhores aparecem aqui.</p><div class="finder__disc"></div>`;
    document.body.append(dlg); let lastF = ''; const D = window.DISCOVER($('.finder__disc', dlg), {limit: 3, onChange: (st, out, first) => { const f = [st.cuisine, st.hood, st.city, st.price, st.occ, st.near, st.open].join('|'); if (first || f === lastF) return; lastF = f; requestAnimationFrame(() => { const h = $('.disc__head', dlg); if (h && !dlg.querySelector('.drawer:not([hidden])')) dlg.scrollTo({top: h.offsetTop - 70, behavior: RM.matches ? 'auto' : 'smooth'}); }); }}); $('.finder__disc', dlg).classList.add('disc--light');
    dlg.showModal(); document.documentElement.classList.add('lock');
    if (G) G.fromTo(dlg, {y: 40, opacity: 0}, {y: 0, opacity: 1, duration: .4, ease: 'ce'});
    dlg.addEventListener('close', () => { dlg.remove(); document.documentElement.classList.remove('lock'); });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    return D;
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-finder]'); if (!b || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (openM) mega(openM, false); window.FINDER(); });

  /* ---------- Me surpreenda ---------- */
  window.SURPRISE = (pool, label) => {
    pool = (pool && pool.length ? pool : restaurants);
    let last = null;
    const dlg = document.createElement('dialog'); dlg.className = 'surprise'; dlg.setAttribute('aria-labelledby', 'sp-h');
    const draw = () => {
      const opts = pool.length > 1 ? pool.filter(r => r !== last) : pool, r = opts[Math.floor(Math.random() * opts.length)]; last = r;
      dlg.innerHTML = `<form method="dialog" class="surprise__x"><button class="fn__icon" aria-label="Fechar">${I.close}</button></form>
<div class="surprise__img"><img src="${img(r.img)}" alt=""></div>
<div class="surprise__body"><p class="kicker">${esc(label || 'Me surpreenda')} <span class="demo-tag">Ficha modelo</span></p><h2 id="sp-h">${esc(r.name)}</h2><p class="small">${esc(hoodName(r))}, ${esc(CE.destOf(r).city)} · ${esc(cuisineName(r.cuisine))} · ${priceTxt(r.price) + " · " + CE.pricePP(r.price) + " por pessoa"} · ${r.occ.map(occName).join(', ')}</p>
<div class="surprise__act"><a class="btn" href="ficha.html#${r.id}">Ver ficha ${arr}</a>${window.saveBtn(r.id, 'save--btn')}<button type="button" class="btn btn--ghost" data-again>${I.dice} Outra</button></div>
${window.shareBar(r)}
<p class="small">${pool.length} ${pool.length === 1 ? 'lugar combina' : 'lugares combinam'} com o que você escolheu.</p></div>`;
      syncSave();
      if (G) G.timeline().from($('.surprise__img img', dlg), {scale: 1.15, duration: .7, ease: 'ce'}).from($('.surprise__img', dlg), {clipPath: 'circle(0% at 50% 50%)', duration: .55, ease: 'power3.out'}, 0).from($$('.surprise__body > *', dlg), {y: 14, opacity: 0, stagger: .05, duration: .4, ease: 'ce'}, .15);
      $('[data-again]', dlg).onclick = draw;
    };
    document.body.append(dlg); draw(); dlg.showModal();
    dlg.addEventListener('close', () => dlg.remove());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-surprise]'); if (!b || b.dataset.surprise === 'local') return; if (openM) mega(openM, false); window.SURPRISE(null); });

  /* elemento compartilhado: a foto clicada vira a foto da ficha na transição entre páginas */
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="ficha.html#"]'); if (!a || e.defaultPrevented) return; const im = a.querySelector('img'); if (im) im.style.viewTransitionName = 'ficha-img'; });
  addEventListener('pageshow', () => $$('img[style*="view-transition-name"]').forEach(i => i.style.viewTransitionName = ''));

  /* ---------- botões magnéticos ---------- */
  if (G && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const mag = el => { const x = gsap.quickTo(el, 'x', {duration: .4, ease: 'power3'}), y = gsap.quickTo(el, 'y', {duration: .4, ease: 'power3'});
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .3); });
      el.addEventListener('pointerleave', () => { x(0); y(0); }); };
    window.MAG = mag; $$('[data-magnetic]').forEach(mag);
  } else window.MAG = () => {};

  /* entrada das páginas internas: título em máscara, uma vez */
  const ph = $('.page-head h1');
  /* espera os scripts da página preencherem o título */
  if (G && ph && window.SplitText) requestAnimationFrame(() => { if (!ph.textContent.trim()) return; const sp = new SplitText(ph, {type: 'lines', mask: 'lines'}); if (!sp.lines.length) return; G.from(sp.lines, {yPercent: 105, duration: .9, ease: 'ce', stagger: .07}); const rest = $$('.page-head .lead,.page-head .crumbs'); if (rest.length) G.from(rest, {y: 14, opacity: 0, duration: .6, delay: .25, ease: 'ce'}); });

  /* utilidades de listagem usadas por várias páginas */
  window.UI = {
    /* cartão único de restaurante (home, explorar, destino, ficha): foto 4:3, favorito no canto da foto, preço sempre à direita */
    card: r => `<article class="dcard" data-flip-id="${r.id}"><a class="dcard__a" href="ficha.html#${r.id}"><span class="dcard__img"><img src="${img(r.img)}" alt="" loading="lazy" width="640" height="480"><span class="ph-tag">${r.img.startsWith('tile-') ? 'Foto em breve' : 'Foto ilustrativa'}</span></span><span class="dcard__b"><span class="dcard__meta">${esc(hoodName(r))} · ${esc(CE.destOf(r).city)}</span><b>${esc(r.name)}</b><span class="dcard__row"><span>${esc(cuisineName(r.cuisine))}</span><span class="dcard__p">${priceTxt(r.price)}</span></span></span></a>${window.saveBtn(r.id, 'save--float')}${r.partner ? '<span class="dcard__co">Parceiro</span>' : ''}</article>`,
    res: r => `<article class="res" data-flip-id="${r.id}"><a class="res__link" href="ficha.html#${r.id}"><img src="${img(r.img)}" alt="" loading="lazy" width="76" height="76"><div><h3>${esc(r.name)}</h3><p class="meta">${esc(hoodName(r))}, ${esc((destinations.find(d => d.id === r.city) || {}).city)} · ${esc(cuisineName(r.cuisine))} · ${r.occ.map(occName).join(', ')}</p></div><span class="price">${priceTxt(r.price)}</span></a>${window.saveBtn(r.id, 'save--icon')}</article>`,
    rail(el) { const box = el.closest('[data-rail]'); if (!box) return; const track = box.querySelector('.reels,.crave-track,.bp-rail'); box.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => track.scrollBy({left: +b.dataset.dir * track.clientWidth * .8, behavior: RM.matches ? 'auto' : 'smooth'})); },
    sync: emit
  };
  document.querySelectorAll('[data-rail]').forEach(el => window.UI.rail(el.firstElementChild || el));
  emit();
})();

/* ---------- Seletor próprio: troca todo <select> por botão + lista (listbox), sem perder o select para formulários ---------- */
window.CSELECT = (() => {
  const G = window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches ? window.gsap : null;
  const sheetMQ = matchMedia('(max-width:560px)');
  let n = 0, openOne = null;
  const chev = '<svg class="csel__chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5 6 7.5l3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function enhance(sel) {
    if (sel._csel) return sel._csel;
    const id = 'csel' + (++n), lab = sel.id && document.querySelector(`label[for="${sel.id}"]`);
    const w = document.createElement('div'); w.className = 'csel ' + (sel.className ? 'csel--' + sel.className.split(' ')[0] : '');
    sel.parentNode.insertBefore(w, sel); w.appendChild(sel); sel.hidden = true; sel.tabIndex = -1;
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'csel__btn'; btn.id = id + '-b'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id + '-l');
    if (lab) { lab.htmlFor = btn.id; lab.id = lab.id || id + '-lab'; } else btn.setAttribute('aria-label', sel.getAttribute('aria-label') || '');
    btn.innerHTML = `<span class="csel__v"></span>${chev}`; btn.style.cssText = sel.style.cssText;
    const pop = document.createElement('div'); pop.className = 'csel__pop'; pop.hidden = true;
    pop.innerHTML = `<span class="csel__grip" aria-hidden="true"></span><p class="csel__h">${(lab ? lab.textContent : sel.getAttribute('aria-label') || '').replace(/^Filtrar por /, '')}</p><ul class="csel__l" id="${id}-l" role="listbox" tabindex="-1"${lab ? ` aria-labelledby="${lab.id}"` : ` aria-label="${sel.getAttribute('aria-label') || ''}"`}></ul>`;
    const back = document.createElement('div'); back.className = 'csel__back'; back.hidden = true;
    w.append(btn); document.body.append(back, pop);
    const ul = pop.querySelector('ul');
    let act = 0, typed = '', tT = 0;
    const opts = () => [...sel.options];
    const rich = () => opts().some(o => o.dataset.desc);
    function build() { const r = rich(); pop.classList.toggle('is-rich', r);
      ul.innerHTML = opts().map((o, i) => { const n = o.dataset.n, d = o.dataset, ic = !r ? '' : d.ico ? `<span class="csel__ic csel__ic--i">${window.CE.cuiIcon(d.ico)}</span>` : d.img ? `<span class="csel__ic"><img src="${d.img}" alt="" width="40" height="40" loading="lazy"></span>` : `<span class="csel__ic csel__ic--g" aria-hidden="true">${d.glyph || '∗'}</span>`;
        return `<li role="option" id="${id}-o${i}" data-i="${i}" aria-selected="${o.selected}" class="${o.value ? '' : 'is-none'}${n === '0' ? ' is-zero' : ''}">${ic}<span class="csel__t"><span>${d.lbl || o.text}</span>${r && d.desc ? `<small>${d.desc}</small>` : ''}</span>${n != null ? `<em class="csel__n" aria-label="${n} indicações">${n}</em>` : ''}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 6.2 2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></li>`; }).join(''); }
    function sync() { const o = sel.options[sel.selectedIndex]; btn.querySelector('.csel__v').textContent = o ? o.text : ''; w.classList.toggle('is-set', !!sel.value); ul.querySelectorAll('li').forEach(li => li.setAttribute('aria-selected', +li.dataset.i === sel.selectedIndex)); }
    function mark(i) { const lis = ul.children; act = Math.max(0, Math.min(lis.length - 1, i)); [...lis].forEach((li, k) => li.classList.toggle('is-act', k === act)); ul.setAttribute('aria-activedescendant', `${id}-o${act}`); lis[act] && lis[act].scrollIntoView({block: 'nearest'}); }
    function place() { if (sheetMQ.matches) { pop.classList.add('is-sheet'); pop.style.cssText = ''; return; } pop.classList.remove('is-sheet'); const r = btn.getBoundingClientRect(), wMin = pop.classList.contains('is-rich') ? 320 : 220, below = innerHeight - r.bottom - 16, above = r.top - 16, want = Math.min(420, pop.scrollHeight), up = below < Math.min(want, 240) && above > below, h = Math.max(160, Math.min(want, up ? above : below));
      pop.style.cssText = `left:${Math.max(8, Math.min(r.left, innerWidth - Math.max(wMin, r.width) - 8))}px;${up ? `bottom:${innerHeight - r.top + 8}px` : `top:${r.bottom + 8}px`};min-width:${Math.max(wMin, r.width)}px;max-height:${h}px`; pop.classList.toggle('is-up', up); }
    function open() {
      if (openOne && openOne !== api) openOne.close(); openOne = api; build(); sync();
      /* no mapa, o menu abre para baixo: traz o mapa para a tela em vez de cobrir o título */
      const m = w.closest('.map'); if (m && !sheetMQ.matches && innerHeight - btn.getBoundingClientRect().bottom < 320) m.scrollIntoView({block: 'start'});
      pop.hidden = false; place(); btn.setAttribute('aria-expanded', 'true'); w.classList.add('is-open'); mark(Math.max(0, sel.selectedIndex)); ul.focus({preventScroll: true});
      if (pop.classList.contains('is-sheet')) { back.hidden = false; document.documentElement.classList.add('lock'); if (G) { G.fromTo(pop, {yPercent: 100}, {yPercent: 0, duration: .5, ease: 'ce'}); G.fromTo(back, {opacity: 0}, {opacity: 1, duration: .3}); } }
      else if (G) { G.fromTo(pop, {clipPath: 'inset(0 0 100% 0 round 16px)'}, {clipPath: 'inset(0 0 0% 0 round 16px)', duration: .36, ease: 'power3.out'}); G.from(ul.children, {y: -8, opacity: 0, duration: .28, stagger: .018, ease: 'power2.out', delay: .05}); }
      addEventListener('scroll', onScroll, true); addEventListener('resize', close);
    }
    function close(focusBtn) {
      if (pop.hidden) return; pop.hidden = true; back.hidden = true; document.documentElement.classList.remove('lock'); btn.setAttribute('aria-expanded', 'false'); w.classList.remove('is-open'); if (openOne === api) openOne = null;
      removeEventListener('scroll', onScroll, true); removeEventListener('resize', close); if (focusBtn === true) btn.focus({preventScroll: true});
    }
    const onScroll = e => { if (!pop.contains(e.target)) place(); };
    function choose(i) {
      const changed = sel.selectedIndex !== i; sel.selectedIndex = i; sync(); close(true);
      if (changed) { sel.dispatchEvent(new Event('change', {bubbles: true})); if (G) G.fromTo(btn.querySelector('.csel__v'), {yPercent: 60, opacity: 0}, {yPercent: 0, opacity: 1, duration: .32, ease: 'power3.out'}); }
    }
    btn.addEventListener('click', () => pop.hidden ? open() : close());
    btn.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); } });
    ul.addEventListener('click', e => { const li = e.target.closest('li'); if (li) choose(+li.dataset.i); });
    ul.addEventListener('pointermove', e => { const li = e.target.closest('li'); if (li && +li.dataset.i !== act) mark(+li.dataset.i); });
    ul.addEventListener('keydown', e => {
      const k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); mark(act + (k === 'ArrowDown' ? 1 : -1)); }
      else if (k === 'Home' || k === 'End') { e.preventDefault(); mark(k === 'Home' ? 0 : 1e3); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(act); }
      else if (k === 'Escape') { e.preventDefault(); close(true); }
      else if (k === 'Tab') close();
      else if (k.length === 1) { clearTimeout(tT); typed += k.toLowerCase(); tT = setTimeout(() => typed = '', 600); const i = opts().findIndex(o => o.text.toLowerCase().startsWith(typed)); if (i >= 0) mark(i); }
    });
    back.addEventListener('click', () => close(true));
    document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !w.contains(e.target) && e.target !== back) close(); });
    sel.addEventListener('change', sync); if (sel.form) sel.form.addEventListener('reset', () => setTimeout(sync));
    /* grip do sheet: arrastar para baixo fecha */
    const grip = pop.querySelector('.csel__grip'); let y0 = null;
    grip.addEventListener('pointerdown', e => { y0 = e.clientY; grip.setPointerCapture(e.pointerId); });
    grip.addEventListener('pointermove', e => { if (y0 != null) pop.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
    grip.addEventListener('pointerup', e => { const d = e.clientY - y0; y0 = null; pop.style.transform = ''; if (d > 60) close(true); });
    const api = {open, close, sync, el: w}; sel._csel = api; sync(); return api;
  }
  const all = (root = document) => root.querySelectorAll('select:not([data-native])').forEach(enhance);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => all()) : all();
  return {enhance, all};
})();

/* ---------- Carrossel horizontal único (categorias, destinos, Reels, carimbos, maquetes, abas)
   Toque e trackpad: rolagem nativa com encaixe CSS. Mouse: arraste com inércia e encaixe no fim.
   Roda vertical sobre o carrossel anda na horizontal até a ponta e devolve a rolagem à página.
   Arraste acima de 6 px cancela o clique que viria no fim do gesto. ---------- */
window.CE_RAIL = (() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)'), SEL = '.disc__rail, .dest-rail, .reels, .dstamps, .minis__grid, .st__tabs';
  const kids = el => [...el.children].filter(c => c.offsetWidth && getComputedStyle(c).position !== 'absolute');
  const snapX = (el, x) => { const r = el.getBoundingClientRect(), pl = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0, max = el.scrollWidth - el.clientWidth; let best = x, bd = 1e9;
    for (const c of kids(el)) { const s = Math.min(max, Math.max(0, el.scrollLeft + c.getBoundingClientRect().left - r.left - pl)), d = Math.abs(s - x); if (d < bd) { bd = d; best = s; } } return best; };
  function enhance(el) {
    if (el._rail || getComputedStyle(el).overflowX !== 'auto') return; el._rail = true; el.classList.add('is-rail'); el.style.scrollPaddingInline = Math.max(40, parseFloat(getComputedStyle(el).paddingLeft) || 0) + 'px'; /* o item encaixado fica fora do degradê da ponta */
    const wrap = document.createElement('div'), cs = getComputedStyle(el); wrap.className = 'rail-wrap'; wrap.style.flex = cs.flex; wrap.style.gridColumn = cs.gridColumn; el.before(wrap); wrap.append(el);
    const own = el.closest('[data-rail]') && el.closest('[data-rail]').querySelector('[data-dir]'); /* a seção já tem setas próprias */
    if (!own) for (const d of [-1, 1]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'rail-arr rail-arr--' + (d < 0 ? 'l' : 'r'); b.setAttribute('aria-label', d < 0 ? 'Voltar' : 'Avançar'); b.tabIndex = -1;
      b.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
      b.onclick = () => go(snapX(el, el.scrollLeft + d * el.clientWidth * .8)); wrap.append(b); }
    let settleT; const free = () => { el.classList.add('is-drag'); clearTimeout(settleT); };
    const go = x => { free(); el.scrollTo({left: x, behavior: RM.matches ? 'auto' : 'smooth'}); settleT = setTimeout(() => el.classList.remove('is-drag'), 450); };
    const settle = () => go(snapX(el, el.scrollLeft));
    const ends = () => { const max = el.scrollWidth - el.clientWidth, l = el.scrollLeft > 4, r = el.scrollLeft < max - 4; for (const n of [el, wrap]) { n.classList.toggle('has-l', l); n.classList.toggle('has-r', r); } };
    el.addEventListener('scroll', ends, {passive: true}); new ResizeObserver(ends).observe(el); requestAnimationFrame(ends);
    /* arraste com o mouse */
    const D = {id: null, moved: false, block: false, raf: 0};
    const coast = () => { if (performance.now() - D.t > 90 || RM.matches) D.v = 0; let v = D.v * 16;
      const f = () => { v *= .94; const before = el.scrollLeft; if (Math.abs(v) > .4) { el.scrollLeft -= v; if (el.scrollLeft !== before) { D.raf = requestAnimationFrame(f); return; } } settle(); }; D.raf = requestAnimationFrame(f); };
    const end = () => { if (D.id === null) return; try { el.releasePointerCapture(D.id); } catch (e) {} D.id = null; el.classList.remove('is-grab'); if (D.moved) { D.block = true; setTimeout(() => { D.block = false; }, 80); coast(); } };
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0 || el.scrollWidth <= el.clientWidth + 2) return; cancelAnimationFrame(D.raf); Object.assign(D, {id: e.pointerId, x0: e.clientX, s0: el.scrollLeft, lx: e.clientX, t: performance.now(), v: 0, moved: false}); el.classList.add('is-grab'); });
    el.addEventListener('pointermove', e => { if (D.id !== e.pointerId) return; if (!(e.buttons & 1)) return end(); const dx = e.clientX - D.x0;
      if (!D.moved && Math.abs(dx) > 6) { D.moved = true; free(); try { el.setPointerCapture(e.pointerId); } catch (er) {} }
      if (D.moved) { const now = performance.now(); D.v = .8 * ((e.clientX - D.lx) / Math.max(1, now - D.t)) + .2 * D.v; D.t = now; D.lx = e.clientX; el.scrollLeft = D.s0 - dx; } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => el.addEventListener(k, end)); addEventListener('blur', end);
    el.addEventListener('click', e => { if (D.block) { e.preventDefault(); e.stopPropagation(); } }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
    /* roda: vertical vira horizontal enquanto houver para onde ir; trackpad na horizontal segue nativo */
    let wheelT; el.addEventListener('wheel', e => { if (e.ctrlKey) return; const max = el.scrollWidth - el.clientWidth;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { if (max > 0) { free(); clearTimeout(wheelT); wheelT = setTimeout(settle, 160); } return; }
      const d = e.deltaY * (e.deltaMode === 1 ? 32 : 1); if (max <= 0 || (d > 0 && el.scrollLeft >= max - 1) || (d < 0 && el.scrollLeft <= 1)) return;
      e.preventDefault(); free(); el.scrollLeft += d; clearTimeout(wheelT); wheelT = setTimeout(settle, 160); }, {passive: false});
  }
  const scan = () => document.querySelectorAll(SEL).forEach(enhance);
  let q = 0; const later = () => { if (!q) q = requestAnimationFrame(() => { q = 0; scan(); }); };
  const start = () => { scan(); new MutationObserver(later).observe(document.body, {childList: true, subtree: true}); addEventListener('resize', later); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
  return {enhance, scan};
})();
