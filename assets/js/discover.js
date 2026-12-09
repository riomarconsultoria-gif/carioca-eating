/* Descoberta: categorias visuais, gavetas Onde / Quanto / Com quem, filtros ativos removíveis,
   resultados que se reorganizam com Flip e "Me surpreenda" com os filtros do momento. Usado na home e em Explorar. */
window.DISCOVER = (root, opt = {}) => {
  const CE = window.CE, {restaurants, hoods, cuisines, occasions, prices, destinations, esc, img, hl, cuisineImg, cuisineName, occName, priceTxt, hoodName} = CE;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const G = window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches ? gsap : null;
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const st = Object.assign({q: '', cuisine: '', city: '', hood: '', price: '', occ: '', near: '', open: ''}, opt.initial || {});
  let pos = null; /* posição do usuário: só na memória da página, nunca salva */
  const limit = opt.limit || 99;
  const cities = destinations.filter(d => restaurants.some(r => r.city === d.id));
  const priceWord = {1: CE.pricePP(1), 2: CE.pricePP(2), 3: CE.pricePP(3), 4: CE.pricePP(4)};
  const count = f => restaurants.filter(f).length;
  const id = 'd' + Math.random().toString(36).slice(2, 7);

  root.classList.add('disc');
  root.innerHTML = `
<div class="disc__cats" role="group" aria-label="Escolha uma vontade">
  <div class="disc__rail">${cuisines.map(([cid, n]) => `<button type="button" class="dcat" data-c="${cid}" aria-pressed="false"><span class="dcat__img dcat__img--i">${CE.cuiIcon(cid)}</span><span class="dcat__n">${esc(n)}</span><span class="dcat__k">${count(r => r.cuisine === cid)}</span></button>`).join('')}</div>
  <span class="dcat__mark" aria-hidden="true"></span>
</div>
<div class="disc__bar">
  <div class="disc__q"><label class="sr" for="${id}-q">Nome do lugar</label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="${id}-q" type="search" placeholder="Ex.: japonês Botafogo" autocomplete="off"></div>
  <div class="disc__drawers">
    <button type="button" class="dbtn" data-d="onde" aria-expanded="false" aria-controls="${id}-onde"><span class="dbtn__k">Onde</span><span class="dbtn__v" data-v="onde">Qualquer lugar</span></button>
    <button type="button" class="dbtn" data-d="quanto" aria-expanded="false" aria-controls="${id}-quanto"><span class="dbtn__k">Quanto</span><span class="dbtn__v" data-v="quanto">Qualquer preço</span></button>
    <button type="button" class="dbtn" data-d="quem" aria-expanded="false" aria-controls="${id}-quem"><span class="dbtn__k">Com quem</span><span class="dbtn__v" data-v="quem">Qualquer ocasião</span></button>
  </div>
  <button type="button" class="btn disc__surprise" data-surprise="local" data-magnetic>${window.ICON.dice}<span>Me surpreenda</span></button>
</div>
<div class="drawer" id="${id}-onde" data-dr="onde" hidden><div class="drawer__in"><span class="drawer__grip" aria-hidden="true"></span>
  <p class="mega__h">Cidade</p><div class="dchips dchips--city">${cities.map(d => `<button type="button" class="dchip dchip--city" data-k="city" data-v="${d.id}" aria-pressed="false" style="--dc:${d.color}"><img src="${hl(d.hl)}" alt="" width="28" height="28" loading="lazy">${esc(d.city)}</button>`).join('')}</div>
  <p class="mega__h" style="margin-top:18px">Bairro</p><div class="dchips" data-hoods></div><button type="button" class="btn drawer__done" data-done>Ver resultados</button></div></div>
<div class="drawer" id="${id}-quanto" data-dr="quanto" hidden><div class="drawer__in"><span class="drawer__grip" aria-hidden="true"></span><div class="dchips">${prices.map(([p, t]) => `<button type="button" class="dchip dchip--price" data-k="price" data-v="${p}" aria-pressed="false"><b>${t}</b>${priceWord[p] || ''}</button>`).join('')}</div><p class="small drawer__note">Por pessoa, sem bebida. Nas fichas modelo a faixa é demonstrativa.</p><button type="button" class="btn drawer__done" data-done>Ver resultados</button></div></div>
<div class="drawer" id="${id}-quem" data-dr="quem" hidden><div class="drawer__in"><span class="drawer__grip" aria-hidden="true"></span><div class="dchips">${occasions.map(([o, n]) => `<button type="button" class="dchip" data-k="occ" data-v="${o}" aria-pressed="false">${esc(n)}</button>`).join('')}</div><button type="button" class="btn drawer__done" data-done>Ver resultados</button></div></div>
<div class="disc__quick" role="group" aria-label="Atalhos"><button type="button" class="qchip" data-quick="near" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>Perto de mim</button><button type="button" class="qchip" data-quick="open" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>Aberto agora</button><span class="qnote" aria-live="polite"></span></div>
<div class="disc__scrim" aria-hidden="true"></div>
<div class="disc__active" aria-label="Filtros ativos"></div>
<div class="disc__head"><p class="disc__count" aria-live="polite"></p><div class="disc__view" role="group" aria-label="Ver resultados em"><a class="is-on" aria-current="true" data-view="list">Lista</a><a data-view="map" href="#">Mapa</a></div><span class="demo-tag">Fichas modelo</span></div>
<div class="dgrid"></div>`;
  if (window.MAG) $$('[data-magnetic]').forEach(window.MAG);

  const hoodOpts = () => {
    const c = st.city, list = !c || c === 'rio' ? hoods.filter(h => restaurants.some(r => r.hood === h.id)).map(h => [h.id, h.name]) : [...new Set(restaurants.filter(r => r.city === c).map(r => r.hood))].map(h => [h, h]);
    $('[data-hoods]').innerHTML = list.map(([v, n]) => `<button type="button" class="dchip" data-k="hood" data-v="${esc(v)}" aria-pressed="${st.hood === v}">${esc(n)}</button>`).join('');
  };
  /* distância: medida até o centro do bairro (coordenada real), nunca até o ponto da ficha modelo */
  const ref = r => { const h = CE.byId(hoods, r.hood); if (h) return h; const d = CE.byId(destinations, r.city); return d || r; };
  const dist = r => pos ? CE.haversine(pos, ref(r)) : null;
  const filtered = () => { const qs0 = norm(st.q.trim()).split(/\s+/).filter(t => t.length > 1 && !['em', 'no', 'na', 'de', 'do', 'da'].includes(t)).map(t => t.replace(/s$/, '')); const out = restaurants.filter(r => { const hay = norm(r.name + ' ' + hoodName(r) + ' ' + cuisineName(r.cuisine) + ' ' + CE.destOf(r).city + ' ' + r.occ.map(occName).join(' ')); return qs0.every(t => hay.includes(t)) && (!st.cuisine || r.cuisine === st.cuisine) && (!st.city || r.city === st.city) && (!st.hood || r.hood === st.hood) && (!st.price || r.price == st.price) && (!st.occ || r.occ.includes(st.occ)) && (!st.open || CE.openNow(r) === true); });
    return st.near && pos ? out.sort((a, b) => dist(a) - dist(b)) : out; };
  /* filtros viram endereço: a lista, o mapa e o "ver todos" falam a mesma língua */
  const qs = () => { const m = {q: 'q', cuisine: 'c', city: 'cidade', hood: 'h', price: 'p', occ: 'o', open: 'aberto'}, u = new URLSearchParams(); Object.entries(m).forEach(([k, a]) => { if (st[k]) u.set(a, st[k]); }); const t = u.toString(); return t ? '?' + t : ''; };
  const mapHref = () => { const u = new URLSearchParams(); if (st.cuisine) u.set('c', st.cuisine); if (st.price) u.set('p', st.price); if (st.occ) u.set('o', st.occ); if (st.hood) u.set('h', st.hood); const t = u.toString(); return `destino.html${t ? '?' + t : ''}#${st.city || 'rio'}`; };
  const label = {cuisine: v => cuisineName(v), city: v => (CE.byId(destinations, v) || {}).city, hood: v => (CE.byId(hoods, v) || {name: v}).name, price: v => priceWord[v] + ' por pessoa', occ: v => occName(v), near: () => 'Perto de mim', open: () => 'Aberto agora'};
  const card = r => window.UI.card(r);

  /* marca ativa: um único elemento que muda de cartão (Flip) */
  const mark = $('.dcat__mark');
  function placeMark() {
    const b = st.cuisine && $(`.dcat[data-c="${st.cuisine}"]`);
    const state = G && window.Flip ? Flip.getState(mark) : null;
    if (b) b.querySelector('.dcat__img').append(mark); else $('.disc__cats').append(mark);
    mark.classList.toggle('is-on', !!b);
    if (state) Flip.from(state, {duration: .5, ease: 'ce', scale: true});
    if (b) { const rail = $('.disc__rail'), x = b.offsetLeft - rail.clientWidth / 2 + b.offsetWidth / 2; rail.scrollTo({left: x, behavior: G ? 'smooth' : 'auto'}); }
  }
  function render(first) {
    $$('.dcat').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st.cuisine));
    $$('.dchip').forEach(b => b.setAttribute('aria-pressed', String(st[b.dataset.k]) === b.dataset.v));
    $('[data-v=onde]').textContent = st.hood ? label.hood(st.hood) : st.city ? label.city(st.city) : 'Qualquer lugar';
    $('[data-v=quanto]').textContent = st.price ? priceWord[st.price] : 'Qualquer preço';
    $('[data-v=quem]').textContent = st.occ ? label.occ(st.occ) : 'Qualquer ocasião';
    $$('.dbtn').forEach(b => b.classList.toggle('is-set', b.dataset.d === 'onde' ? !!(st.city || st.hood) : b.dataset.d === 'quanto' ? !!st.price : !!st.occ));
    const act = ['cuisine', 'city', 'hood', 'price', 'occ', 'near', 'open'].filter(k => st[k] && !(k === 'city' && st.hood));
    $$('[data-quick]').forEach(b => b.setAttribute('aria-pressed', !!st[b.dataset.quick]));
    $('[data-view=map]').href = mapHref();
    $('.disc__active').innerHTML = act.map(k => `<button type="button" class="achip" data-rm="${k}" aria-label="Remover filtro ${esc(label[k](st[k]))}">${esc(label[k](st[k]))}${window.ICON.close}</button>`).join('') + (act.length > 1 ? '<button type="button" class="achip achip--all" data-rm="all">Limpar tudo</button>' : '');
    const out = filtered(), cards = $$('.dcard');
    const state = !first && G && window.Flip && cards.length ? Flip.getState(cards) : null;
    $('.disc__count').textContent = out.length ? `${out.length} ${out.length > 1 ? 'lugares' : 'lugar'} para você${st.near && pos ? ', do mais perto ao mais longe' : ''}` : 'Nada com essa combinação';
    const why = st.open ? 'Nenhuma ficha tem horário verificado ainda, então nada aparece como aberto agora. O horário entra quando a Vic confirmar com cada lugar.' : `Tente tirar um filtro. A prévia tem ${restaurants.length} fichas modelo enquanto a lista real da Vic não chega.`;
    $('.dgrid').innerHTML = out.length ? out.slice(0, limit).map(r => { const c = card(r), k = dist(r); return st.near && k != null ? c.replace('<span class="dcard__b">', `<span class="dcard__b"><span class="dcard__dist">${k < 1 ? Math.round(k * 1000) + ' m' : k.toFixed(k < 10 ? 1 : 0).replace('.', ',') + ' km'} até o bairro</span>`) : c; }).join('') + (out.length > limit ? `<a class="dmore" href="explorar.html${qs()}">Ver todos os ${out.length} ${window.ARR}</a>` : '')
      : `<div class="dempty"><p>${why}</p><button type="button" class="btn btn--ghost" data-rm="all">Limpar filtros</button></div>`;
    window.UI && window.UI.sync();
    if (state) Flip.from(state, {targets: $$('.dcard'), duration: .55, ease: 'ce', absolute: true, stagger: .015, onEnter: els => gsap.fromTo(els, {opacity: 0, scale: .9, y: 16}, {opacity: 1, scale: 1, y: 0, duration: .45, ease: 'ce', stagger: .03})});
    else if (G && !first) gsap.from($$('.dcard'), {opacity: 0, y: 16, duration: .4, stagger: .03, ease: 'ce'});
    if (opt.onChange) opt.onChange(st, out, first);
  }
  function drawer(name) {
    $$('.dbtn').forEach(b => {
      const on = b.dataset.d === name && b.getAttribute('aria-expanded') !== 'true', d = $(`[data-dr=${b.dataset.d}]`), was = !d.hidden;
      b.setAttribute('aria-expanded', on); if (b.dataset.d === name || !name) root.classList.toggle('has-sheet', !!(on));
      if (on && !was) { d.hidden = false; if (G) gsap.fromTo(d, {height: 0}, {height: 'auto', duration: .45, ease: 'ce'}), gsap.from(d.querySelectorAll('.dchip'), {y: 8, opacity: 0, duration: .3, stagger: .015, ease: 'ce'}); }
      else if (!on && was) { if (G) gsap.to(d, {height: 0, duration: .3, ease: 'power2.inOut', onComplete: () => { d.hidden = true; d.style.height = ''; }}); else d.hidden = true; }
    });
  }
  root.addEventListener('click', e => {
    const c = e.target.closest('.dcat'); if (c) { st.cuisine = st.cuisine === c.dataset.c ? '' : c.dataset.c; placeMark(); render(); return; }
    if (e.target.closest('[data-done]') || e.target.classList.contains('disc__scrim')) { drawer(''); return; }
    const d = e.target.closest('.dbtn'); if (d) { drawer(d.dataset.d); return; }
    const ch = e.target.closest('.dchip'); if (ch) { const k = ch.dataset.k; st[k] = String(st[k]) === ch.dataset.v ? '' : ch.dataset.v; if (k === 'city') { st.hood = ''; hoodOpts(); } if (k === 'hood' && st.hood && !st.city) st.city = (restaurants.find(r => r.hood === st.hood) || {}).city || ''; render();
      if (st[k] && k !== 'city' && matchMedia('(max-width:640px)').matches) setTimeout(() => drawer(''), 220); /* folha no celular: escolha única fecha sozinha */
      return; }
    const rm = e.target.closest('[data-rm]'); if (rm) { const k = rm.dataset.rm; if (k === 'all') Object.keys(st).forEach(x => st[x] = ''), $('input', root).value = '', $('.qnote').textContent = ''; else { st[k] = ''; if (k === 'city') st.hood = ''; } hoodOpts(); placeMark(); render(); return; }
    const qk = e.target.closest('[data-quick]'); if (qk) { const k = qk.dataset.quick; if (k === 'open') { st.open = st.open ? '' : '1'; render(); return; }
      if (st.near) { st.near = ''; render(); return; }
      const qn = $('.qnote'); if (!navigator.geolocation) { qn.textContent = 'Este navegador não informa a localização. Escolha o bairro em Onde.'; drawer('onde'); return; }
      qn.textContent = 'Procurando você…'; navigator.geolocation.getCurrentPosition(p => { pos = {lat: p.coords.latitude, lon: p.coords.longitude}; st.near = '1'; qn.textContent = ''; render(); }, () => { qn.textContent = 'Sem permissão de localização. Escolha o bairro em Onde.'; drawer('onde'); }, {timeout: 8000, maximumAge: 300000}); return; }
    if (e.target.closest('.disc__surprise')) { const f = filtered(); window.SURPRISE(f.length ? f : restaurants, f.length && f.length < restaurants.length ? 'Sugestão com os seus filtros' : 'Me surpreenda'); }
  });
  $('input', root).addEventListener('input', e => { st.q = e.target.value; render(); });
  hoodOpts(); render(true); placeMark();
  return {qs, mapHref, set(o) { Object.keys(st).forEach(k => st[k] = ''); Object.assign(st, o); $('input', root).value = st.q || ''; hoodOpts(); placeMark(); render(); }, get state() { return {...st}; }, filtered};
};
