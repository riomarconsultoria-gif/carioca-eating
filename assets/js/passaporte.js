/* Meu Passaporte: lugares salvos viram carimbos; o roteiro ordena as paradas, mede as distâncias e copia o texto. */
(() => {
  const CE = window.CE, {restaurants, esc, img, hoodName, cuisineName, priceTxt, haversine} = CE;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const G = window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches ? gsap : null;
  const R = id => CE.byId(restaurants, id);
  const rot = id => ((id.length * 37) % 11) - 5;

  function stamps(animate) {
    const l = window.PASS.list().map(R);
    $('#pp-n').textContent = l.length ? `Quero ir · ${l.length}` : 'Quero ir';
    $('#pp-grid').innerHTML = l.length ? l.map(r => `<article class="pstamp" data-flip-id="p-${r.id}" style="--rot:${rot(r.id)}deg">
  <a class="pstamp__a" href="ficha.html#${r.id}"><span class="pstamp__img"><img src="${img(r.img)}" alt="" loading="lazy"></span>
  <span class="pstamp__b"><span class="pstamp__code">${CE.cuiIcon(r.cuisine)} ${esc(CE.destOf(r).code)}</span><b>${esc(r.name)}</b><span>${esc(hoodName(r))} · ${esc(cuisineName(r.cuisine))} · ${priceTxt(r.price)}</span></span></a>
  <span class="pstamp__ink" aria-hidden="true">${window.SEAL.city(CE.destOf(r))}</span>
  <div class="pstamp__act">${window.PASS.inRoute(r.id) ? '<span class="pstamp__in">No roteiro</span>' : `<button type="button" class="btn btn--sm btn--green" data-route="${r.id}">Pôr no roteiro</button>`}<span class="pstamp__btns">${window.beenBtn(r.id, 'save--icon')}${window.saveBtn(r.id, 'save--icon')}</span></div>
</article>`).join('') : `<div class="pempty"><div class="pempty__page" aria-hidden="true">${window.SEAL.editorial()}</div><div><h3>O seu passaporte está em branco</h3><p class="small">Toque no coração de qualquer ficha para carimbar aqui. Tudo fica guardado só neste navegador, sem conta e sem envio.</p><div class="pempty__act"><a class="btn" href="explorar.html">Explorar lugares ${window.ARR}</a><button type="button" class="btn btn--ghost" data-surprise>${window.ICON.dice} Me surpreenda</button></div></div></div>`;
    const f = window.PASS.been().map(R);
    $('#pp-fn').textContent = f.length ? `Já fui · ${f.length}` : 'Já fui';
    $('#pp-fui').innerHTML = f.length ? f.map(r => `<article class="pstamp pstamp--fui" style="--rot:${rot(r.id)}deg">
  <a class="pstamp__a" href="ficha.html#${r.id}"><span class="pstamp__img"><img src="${img(r.img)}" alt="" loading="lazy"></span>
  <span class="pstamp__b"><span class="pstamp__code">${CE.cuiIcon(r.cuisine)} ${esc(CE.destOf(r).code)}</span><b>${esc(r.name)}</b><span>${esc(hoodName(r))} · ${esc(cuisineName(r.cuisine))}</span></span></a>
  <div class="pstamp__act"><span class="pstamp__in">Visitado</span>${window.beenBtn(r.id, 'save--icon')}</div>
</article>`).join('') : '<p class="small" style="opacity:.7">Nenhum lugar marcado como visitado ainda.</p>';
    if (G && animate && l.length) { G.from('.pstamp', {scale: 1.3, opacity: 0, rotate: '+=12', duration: .5, stagger: .06, ease: 'stamp'}); setTimeout(() => G.set('.pstamp', {clearProps: 'transform,translate,rotate,scale,opacity'}), 1400); } /* garante o estado final mesmo se a animação for interrompida */
  }

  function roteiro() {
    const l = window.PASS.route().map(R);
    const box = $('#rt');
    if (!l.length) { box.innerHTML = `<div class="rt-empty"><p>Ainda sem paradas. Use “Pôr no roteiro” num carimbo ou numa ficha para montar o seu dia.</p></div>`; $('#rt-map').innerHTML = ''; $('#rt-sum').textContent = ''; $('#rt-tools').hidden = true; return; }
    $('#rt-tools').hidden = false;
    let total = 0;
    box.innerHTML = `<ol class="rt-list">${l.map((r, i) => { const leg = i ? haversine(l[i - 1], r) : 0; total += leg;
      return `<li class="rt-stop" data-flip-id="r-${r.id}">${i ? `<span class="rt-leg">${leg < 1 ? Math.round(leg * 1000) + ' m' : leg.toFixed(leg < 10 ? 1 : 0).replace('.', ',') + ' km'}</span>` : ''}
  <span class="rt-n">${i + 1}</span><img src="${img(r.img)}" alt="" width="56" height="56" loading="lazy"><div class="rt-b"><a href="ficha.html#${r.id}">${esc(r.name)}</a><small>${esc(hoodName(r))}, ${esc(CE.destOf(r).city)} · ficha modelo</small></div>
  <div class="rt-ctl"><button type="button" class="fn__icon" data-mv="-1" data-id="${r.id}" aria-label="Subir ${esc(r.name)}" ${i ? '' : 'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button><button type="button" class="fn__icon" data-mv="1" data-id="${r.id}" aria-label="Descer ${esc(r.name)}" ${i < l.length - 1 ? '' : 'disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button><button type="button" class="fn__icon" data-un="${r.id}" aria-label="Tirar ${esc(r.name)} do roteiro">${window.ICON.close}</button></div></li>`; }).join('')}</ol>`;
    const cities = [...new Set(l.map(r => r.city))];
    $('#rt-sum').textContent = `${l.length} ${l.length === 1 ? 'parada' : 'paradas'} · ${total < 1 ? Math.round(total * 1000) + ' m' : total.toFixed(1).replace('.', ',') + ' km'} em linha reta${cities.length > 1 ? ' · ' + cities.length + ' cidades' : ''}`;
    /* mapa do roteiro: pontos nas coordenadas reais, rota em ordem */
    const xs = l.map(r => r.lon), ys = l.map(r => r.lat), pad = .12;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(x1 - x0, .01), h = Math.max(y1 - y0, .01);
    const P = r => [40 + (r.lon - x0 + w * pad) / (w * (1 + 2 * pad)) * 320, 260 - (r.lat - y0 + h * pad) / (h * (1 + 2 * pad)) * 220];
    const pts = l.map(P), d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    $('#rt-map').innerHTML = `<svg viewBox="0 0 400 300" role="img" aria-label="Desenho do roteiro com ${l.length} paradas"><rect width="400" height="300" rx="18" fill="#E6DFC8"/><g stroke="#214A39" stroke-opacity=".12" stroke-dasharray="2 6"><path d="M0 75h400M0 150h400M0 225h400M100 0v300M200 0v300M300 0v300"/></g>
<path class="rt-path" d="${d}" fill="none" stroke="#CC432D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="3 8"/>${pts.map((p, i) => `<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><circle r="13" fill="#202020"/><text y="4.5" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="Inter,sans-serif">${i + 1}</text></g>`).join('')}</svg>`;
    const gm = l.length > 1 ? `https://www.google.com/maps/dir/?api=1&origin=${l[0].lat},${l[0].lon}&destination=${l[l.length - 1].lat},${l[l.length - 1].lon}${l.length > 2 ? '&waypoints=' + l.slice(1, -1).map(r => r.lat + ',' + r.lon).join('%7C') : ''}` : CE.route(l[0]);
    const ok = l.every(r => r.coordsOk);
    $('#rt-gm').hidden = !ok; if (ok) $('#rt-gm').href = gm;
    $('#rt-sum').textContent += ok ? '' : ' · rota no mapa liberada quando os endereços forem confirmados';
    if (G) { const p = $('.rt-path'), len = p.getTotalLength(); G.fromTo(p, {strokeDasharray: `${len} ${len}`, strokeDashoffset: len}, {strokeDashoffset: 0, duration: 1, ease: 'power2.inOut', onComplete: () => gsap.set(p, {clearProps: 'all'})}); }
  }

  document.addEventListener('click', e => {
    const mv = e.target.closest('[data-mv]'); if (mv) { const st = G && window.Flip ? Flip.getState('.rt-stop') : null; window.PASS.move(mv.dataset.id, +mv.dataset.mv); if (st) Flip.from(st, {duration: .45, ease: 'ce'}); const b = $(`[data-mv="${mv.dataset.mv}"][data-id="${mv.dataset.id}"]`); if (b && !b.disabled) b.focus(); return; }
    const un = e.target.closest('[data-un]'); if (un) window.PASS.unroute(un.dataset.un);
  });
  $('#rt-copy').addEventListener('click', async () => {
    const l = window.PASS.route().map(R);
    const txt = 'Meu roteiro Carioca Eating\n' + l.map((r, i) => `${i + 1}. ${r.name} (${hoodName(r)}, ${CE.destOf(r).city})`).join('\n');
    try { await navigator.clipboard.writeText(txt); window.toast('Roteiro copiado'); } catch (err) { window.toast('Não deu para copiar neste navegador'); }
  });
  $('#rt-clear').addEventListener('click', () => { window.PASS.route().forEach(id => window.PASS.unroute(id)); });

  let first = true;
  window.PASS.on(() => { stamps(false); roteiro(); });
  stamps(true); roteiro(); first = false;
})();
