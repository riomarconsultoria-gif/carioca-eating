/* Explorar: a mesma descoberta da home, em versão clara, com o guia do endereço (#bairro-x, #cozinha-x, #ocasiao-x, #cidade-x) virando título. */
(() => {
  const {restaurants, hoods, cuisines, occasions, destinations, byId} = window.CE;
  const $ = s => document.querySelector(s);
  const fromQS = () => { const u = new URLSearchParams(location.search), o = {}; [['q', 'q'], ['c', 'cuisine'], ['cidade', 'city'], ['h', 'hood'], ['p', 'price'], ['o', 'occ'], ['aberto', 'open']].forEach(([a, k]) => { if (u.get(a)) o[k] = u.get(a); }); if (o.hood && !o.city) o.city = (restaurants.find(r => r.hood === o.hood) || {city: 'rio'}).city; return o; };
  const parse = () => { const m = location.hash.slice(1).match(/^(bairro|cozinha|ocasiao|cidade)-(.+)$/); if (!m) return fromQS(); const [, g, id] = m;
    return g === 'bairro' ? {hood: id, city: (restaurants.find(r => r.hood === id) || {city: 'rio'}).city} : g === 'cozinha' ? {cuisine: id} : g === 'ocasiao' ? {occ: id} : {city: id}; };
  const base = {h: 'Onde comer, do seu jeito', lead: 'Escolha uma vontade, um bairro, um preço ou com quem você vai. Cada combinação de um filtro só vira um guia com endereço próprio.', crumb: 'Explorar'};
  function title(st) {
    const set = Object.entries(st).filter(([k, v]) => v && k !== 'q');
    if (set.length !== 1 && !(set.length === 2 && st.hood && st.city)) return base;
    if (st.hood) { const h = byId(hoods, st.hood) || {name: st.hood}; return {h: `Restaurantes em ${h.name}`, lead: `Onde comer em ${h.name}, na ordem em que a Vic levaria você.`, crumb: h.name, hash: 'bairro-' + st.hood}; }
    if (st.cuisine) { const c = cuisines.find(x => x[0] === st.cuisine); return {h: `${c[1]} que a Vic indica`, lead: c[2], crumb: c[1], hash: 'cozinha-' + st.cuisine}; }
    if (st.occ) { const o = occasions.find(x => x[0] === st.occ); return {h: `Para ir ${o[1].toLowerCase()}`, lead: 'Lugares escolhidos pelo clima, não só pelo prato.', crumb: o[1], hash: 'ocasiao-' + st.occ}; }
    if (st.city) { const d = byId(destinations, st.city); return {h: `Onde comer em ${d.city}`, lead: d.blurb, crumb: d.city, hash: 'cidade-' + st.city}; }
    return base;
  }
  const apply = st => { const t = title(st); $('#ex-h').textContent = t.h; $('#ex-lead').textContent = t.lead; $('#crumb').textContent = t.crumb; document.title = t.h + ' · Carioca Eating';
    const want = t.hash ? '#' + t.hash : (d ? d.qs() : location.search); if (location.search + location.hash !== want) history.replaceState(null, '', location.pathname + want); };
  const root = $('#ex-disc'); root.classList.add('disc--light');
  let d = null; d = window.DISCOVER(root, {initial: parse(), onChange: apply});
  addEventListener('hashchange', () => d.set(parse()));
})();
