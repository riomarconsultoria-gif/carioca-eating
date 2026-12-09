/* Ficha gastronômica: o que decide a visita vem primeiro (onde, quanto, quando, com quem, o que pedir),
   depois a voz da Vic e o Reel. Nada é inventado: o que falta aparece como "a confirmar", sem alarde. */
(() => {
  const CE = window.CE, {restaurants, destinations, esc, img, cuisineName, occName, priceTxt, hoodName, route, IG, cuiIcon} = CE;
  const $ = s => document.querySelector(s);
  const tbd = (t = 'a confirmar') => `<span class="tbd">${t}</span>`;
  function show() {
    const r = restaurants.find(x => x.id === location.hash.slice(1)) || restaurants[0], d = destinations.find(x => x.id === r.city);
    const go = route(r);
    document.title = `${r.name} · Carioca Eating`;
    $('#f-crumbs').innerHTML = `<a href="index.html">Início</a><span aria-hidden="true">/</span><a href="destino.html#${d.id}">${esc(d.city)}</a><span aria-hidden="true">/</span><a href="explorar.html#cozinha-${r.cuisine}">${esc(cuisineName(r.cuisine))}</a><span aria-hidden="true">/</span><span>${esc(r.name)}</span>`;
    $('#f-tags').innerHTML = `${r.demo ? '<span class="demo-tag" title="Nome, endereço, preço e horário ainda não foram confirmados pela Vic">Ficha modelo</span>' : ''}${r.partner ? '<span class="status st-ok">Parceiro · conteúdo comercial</span>' : '<span class="status st-demo">Indicado por Carioca Eating</span>'}`;
    $('#f-h').innerHTML = `<span class="f-ico" title="${esc(cuisineName(r.cuisine))}">${cuiIcon(r.cuisine, 'ico ico--c')}</span>${esc(r.name)}${r.realName ? '' : '<small class="f-h__tbd">nome provisório</small>'}`;
    $('#f-lead').innerHTML = `${esc(hoodName(r))}, ${esc(d.city)} · cozinha ${esc(cuisineName(r.cuisine).toLowerCase())}`;
    /* fatos rápidos: as quatro respostas que decidem se vale ir hoje */
    const open = CE.openNow(r);
    $('#f-act').innerHTML = `<dl class="facts">
  <div><dt>Onde</dt><dd>${esc(hoodName(r))}<small>${r.address ? esc(r.address) : tbd('endereço a confirmar')}</small></dd></div>
  <div><dt>Por pessoa</dt><dd>${priceTxt(r.price)} · ${CE.pricePP(r.price)}<small>${r.demo ? tbd('faixa modelo') : 'sem bebida'}</small></dd></div>
  <div><dt>Horário</dt><dd>${open === null ? 'A verificar' : open ? 'Aberto agora' : 'Fechado agora'}<small>${r.hours && r.hours.verified ? 'verificado em ' + esc(r.hours.checked || '') : tbd('confirmar com o lugar')}</small></dd></div>
  <div><dt>Combina com</dt><dd>${r.occ.map(occName).join(', ')}</dd></div>
</dl>
<div class="f-btns">${window.saveBtn(r.id, 'save--btn')}${window.beenBtn(r.id, 'save--btn')}
  ${r.reserve ? `<a class="btn btn--sm btn--green" href="${esc(r.reserve)}" target="_blank" rel="noopener">Reservar</a>` : '<button type="button" class="btn btn--sm btn--ghost" disabled title="Reserva online ainda não cadastrada">Reserva em breve</button>'}
  ${go ? `<a class="btn btn--sm" href="${go}" target="_blank" rel="noopener">Rota</a>` : '<button type="button" class="btn btn--sm btn--ghost" disabled title="A rota só abre com o endereço confirmado">Rota em breve</button>'}
</div>
${window.shareBar(r)}`;
    window.UI.sync();
    const pend = t => `<p class="pending-soft">${t}</p>`;
    $('#f-main').innerHTML = `<div><h2 class="f-sub">O que pedir</h2>${r.order ? `<p class="lead">${esc(r.order)}</p>` : pend('O prato que a Vic indica entra aqui, com as palavras dela.')}</div>
<div><h2 class="f-sub">A Vic diz</h2>${r.comment ? `<p class="lead">${esc(r.comment)}</p>` : pend('O comentário dela entra aqui. Nada é escrito no lugar dela.')}</div>
<div class="box f-reel"><a class="reel" href="${r.reel || IG}" target="_blank" rel="noopener" style="aspect-ratio:9/16"><img src="${img(r.img)}" alt=""><span class="reel__play" aria-hidden="true"><svg viewBox="0 0 14 14"><path d="M2 1l11 6-11 6z"/></svg></span></a><div><h3>Reel da visita</h3><p class="small" style="margin:6px 0 12px">${r.reel ? 'O vídeo original da Vic sobre este lugar.' : 'Ainda não vinculado a esta ficha. Por enquanto o botão abre o perfil da Vic.'}</p><a class="btn btn--sm" href="${r.reel || IG}" target="_blank" rel="noopener">${r.reel ? 'Assistir ao Reel' : 'Abrir o Instagram da Vic'}</a></div></div>
<div class="sheet__gallery"><img class="vt-ficha" src="${img(r.img)}" alt="${r.img.startsWith('tile-') ? 'Pictograma da cozinha: foto do lugar em breve' : 'Foto do perfil da Vic usada como demonstração'}"><div class="box" style="display:grid;place-items:center;text-align:center;padding:20px"><p class="small">Mais fotos do lugar entram com o material da Vic</p></div></div>
<dl class="kv box" style="grid-template-columns:auto 1fr;gap:10px 20px"><dt>Data da visita</dt><dd>${r.visit || tbd('a preencher')}</dd><dt>Endereço</dt><dd>${r.address || tbd()}</dd><dt>Horário</dt><dd>${r.hours && r.hours.verified ? esc(r.hours.text || '') : tbd('a verificar com o restaurante')}</dd></dl>
<div><h2 class="f-sub" style="font-size:clamp(22px,2.2vw,28px)">Comentários aprovados</h2>${(r.comments || []).length ? r.comments.map(c => `<blockquote class="box small">${esc(c)}</blockquote>`).join('') : pend('Comentários de seguidores só aparecem aqui depois de aprovados pela Vic. Nenhum foi publicado ainda.')}</div>`;
    const sc = window.SCENES.get(r.city); let mini = '';
    if (sc) { const [x, y] = sc.P([r.lon, r.lat]), w = 2600, h = 1900; mini = `<figure class="box" style="padding:0;overflow:hidden;margin:0"><svg class="scene" data-l="3" viewBox="${x - w / 2} ${y - h / 2} ${w} ${h}" style="display:block;width:100%;aspect-ratio:4/3" role="img" aria-label="Mapa ilustrado do bairro">${sc.svg}<g transform="translate(${x} ${y})">${window.SEAL.pin(r.cuisine, r.partner).replace('<svg ', '<svg x="-75" y="-200" width="150" height="200" ')}</g></svg>${r.coordsOk ? '' : '<figcaption class="small" style="padding:10px 14px">Ponto aproximado no bairro. A posição exata entra com o endereço.</figcaption>'}</figure>`; }
    $('#f-side').innerHTML = `${mini}<div class="box"><h3>Como chegar</h3><p class="small" style="margin-bottom:14px">${esc(hoodName(r))}, ${esc(d.city)}. ${go ? 'A rota abre no Google Maps.' : 'A rota fica disponível quando o endereço for confirmado: não mandamos ninguém para um ponto de demonstração.'}</p>${go ? `<a class="btn btn--sm" href="${go}" target="_blank" rel="noopener">Ver rota</a>` : `<a class="btn btn--sm btn--ghost" href="destino.html#${d.id}">Ver o bairro no atlas</a>`}</div>
<div class="box"><h3>Reserva</h3><p class="small" style="margin-bottom:14px">Quando o lugar aceitar reserva online, o botão aparece aqui. Se for link de afiliado, vem marcado.</p><button class="btn btn--sm btn--ghost" disabled>Reserva indisponível</button></div>
<div class="box" style="display:grid;grid-template-columns:96px minmax(0,1fr);gap:16px;align-items:center"><div>${r.partner ? window.SEAL.partner() : window.SEAL.editorial()}</div><p class="small">${r.partner ? 'Relação comercial com a Carioca Eating. Não é uma indicação editorial.' : 'Selo editorial: a Vic foi, provou e voltaria.'}</p></div>`;
    document.querySelectorAll('#f-side svg.scene').forEach(s => { try { s.pauseAnimations(); } catch (e) {} s.querySelectorAll('image[data-src]').forEach(im => { im.classList.add('is-ld'); im.setAttribute('href', im.dataset.src); }); });
    $('#f-rel').innerHTML = restaurants.filter(x => x.cuisine === r.cuisine && x.id !== r.id).slice(0, 4).map(window.UI.card).join('') || '<p class="small">Mais fichas desta cozinha em breve.</p>';
    let ld = document.getElementById('ld'); if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ld'; document.head.appendChild(ld); }
    /* dado estruturado só com o que é verdade: ficha modelo não publica coordenada nem faixa de preço */
    ld.textContent = JSON.stringify(Object.assign({'@context': 'https://schema.org', '@type': 'Restaurant', name: r.name, servesCuisine: cuisineName(r.cuisine), address: {'@type': 'PostalAddress', addressLocality: d.city, addressCountry: d.cc}}, r.demo ? {} : {priceRange: priceTxt(r.price), geo: {'@type': 'GeoCoordinates', latitude: r.lat, longitude: r.lon}}));
    scrollTo(0, 0);
  }
  addEventListener('hashchange', show); show();
})();
