(() => {
  const {destinations, restaurants, esc, img} = window.CE;
  const $ = s => document.querySelector(s);
  const ids = destinations.map(d => d.id);
  const start = ids.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'rio';
  function head(id) {
    const d = destinations.find(x => x.id === id), list = restaurants.filter(r => r.city === id);
    document.title = `Onde comer ${d.city === d.country ? ({Portugal: 'em', Espanha: 'na', 'Bélgica': 'na'}[d.country] || 'em') + ' ' + d.country : 'em ' + d.city} · Carioca Eating`;
    const whole = d.city === d.country, prep = {Portugal: 'em', Espanha: 'na', 'Bélgica': 'na'}[d.country] || 'em', name = whole ? `${prep} ${d.country}` : `em ${d.city}`;
    $('#d-ctry').textContent = d.country; $('#d-crumb').textContent = whole ? 'Cidades a confirmar' : d.city; $('#d-country').textContent = whole ? `${d.country} · ${d.code}` : `${d.country} · ${d.code} · cidade`; $('#d-h').textContent = `Onde comer ${name}`;
    $('#d-photo').src = window.CE.hl(d.hl); $('#d-atlas-link').href = `index.html#atlas-${d.id}`; document.querySelector('.d-port').style.setProperty('--dc', d.color); $('#d-lead').textContent = d.blurb;
    $('#d-stamp').innerHTML = window.SEAL.city(d, {flat: false});
    $('#d-list-h').textContent = d.city === d.country ? `Onde eu comi ${({Portugal: 'em', Espanha: 'na', 'Bélgica': 'na'}[d.country] || 'em')} ${d.country}` : `Onde eu comi em ${d.city}`;
    $('#d-grid').innerHTML = list.length ? list.map(window.UI.card).join('') : `<div class="box"><h3>Lista a caminho</h3><p class="small">A Vic tem destaque de ${esc(d.city)} no Instagram. As fichas entram quando ela mandar os nomes.</p></div>`;
    const intl = d.country !== 'Brasil'; $('#d-aff-sec').hidden = !intl;
    if (intl) { $('#d-aff-h').textContent = `Onde ficar e o que fazer ${name}`;
      const row = (ico, t, s) => `<div class="aff__row"><span class="aff__ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ico}</svg></span><span><b>${t}</b><small>${s}</small></span><em>Em breve</em></div>`;
      $('#d-aff').innerHTML = `<div class="aff__h"><span class="aff__tag">Link comercial · estrutura</span><b style="color:var(--ink)">${esc(d.city)}</b></div>${row('<path d="M3 11l9-7 9 7v9H3z"/><path d="M10 20v-5h4v5"/>', 'Hospedagem', 'Parceiro de reservas a definir')}${row('<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>', 'Passeios', 'Operador a definir')}${row('<path d="M8 3v18M16 3v18M3 8h18M3 16h18"/>', 'Experiências', 'Aula, mercado ou degustação')}`; }
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  }
  head(start);
  const U = new URLSearchParams(location.search), filters = {c: U.get('c') || '', p: U.get('p') || '', o: U.get('o') || ''};
  const at = window.ATLAS.mount($('#d-atlas'), {start, onChange: head, filters});
  /* bairro vindo da busca: espera os bairros do mapa existirem e aproxima */
  if (U.get('h')) { let n = 0; const t = setInterval(() => { n++; try { if (at.map && at.map.loaded && at.map.loaded() && at.pickHood(U.get('h'))) clearInterval(t); } catch (e) {} if (n > 40) clearInterval(t); }, 250); }
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (ids.includes(id)) at.go(id); });
})();
