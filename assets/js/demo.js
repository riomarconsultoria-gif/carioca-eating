(() => {
  const {hoods, cuisines, restaurants, img, esc} = window.CE, $ = s => document.querySelector(s);
  const r = restaurants.filter(x => x.hood === 'botafogo');
  $('#d-guide').innerHTML = `<p class="small" style="font-weight:600;margin-bottom:12px">Guia: Restaurantes em Botafogo</p>
<div class="res-list" style="border-color:var(--line)">
<div style="display:grid;grid-template-columns:76px minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px;margin-bottom:10px;background:#e3efe7;border-radius:12px"><div style="width:76px;height:76px;border-radius:10px;background:var(--green);display:grid;place-items:center;color:#fff;font-weight:700">Logo</div><div><p class="small" style="color:#1d5a3a;font-weight:700">Patrocinado · Parceiro Carioca Eating</p><h3 style="font-size:19px">Restaurante parceiro de exemplo</h3><p class="small">Página de parceiro com cardápio e reserva</p></div><div style="width:84px">${window.SEAL.partner()}</div></div>
${r.map(x => `<div style="display:grid;grid-template-columns:76px minmax(0,1fr) auto;gap:16px;align-items:center;padding:12px 0;border-top:1px solid var(--line)"><img src="${img(x.img)}" alt="" style="width:76px;height:76px;object-fit:cover;border-radius:10px"><div><p class="small" style="color:var(--tomato-d);font-weight:700">Indicação editorial</p><h3 style="font-size:19px">${esc(x.name)}</h3></div><div style="width:56px">${window.SEAL.editorial({compact: true})}</div></div>`).join('')}</div>`;
  const kit = [['47 mil', 'seguidores no Instagram', 'medido no perfil'], ['550+', 'publicações', 'medido no perfil'], ['11', 'destinos no guia', 'confirmados com a Vic'], ['A medir', 'visitas mensais ao site', 'depois do lançamento'], ['A medir', 'bairros e cozinhas mais buscados', 'analytics do site'], ['A medir', 'cliques em rota e reserva', 'por ficha e por parceiro']];
  $('#d-kit').innerHTML = kit.map(([n, l, s]) => `<div class="box"><b style="display:block;font-size:38px;letter-spacing:-.04em;font-weight:700;font-variation-settings:'opsz' 32;${n === 'A medir' ? 'color:var(--muted)' : ''}">${n}</b><p style="font-weight:600">${l}</p><p class="small">${s}</p></div>`).join('');
  const fill = (el, arr) => el.innerHTML = arr.map(a => `<option value="${a[0]}">${esc(a[1])}</option>`).join('');
  fill($('#c-bairro'), hoods.map(h => [h.id, h.name])); fill($('#c-coz'), cuisines);
  const KEY = 'ce-demo-drafts'; let drafts = []; try { drafts = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(drafts)); } catch (e) {} };
  const ST = [['rascunho', 'Rascunho', 'st-todo'], ['revisao', 'Em revisão', 'st-demo'], ['publicado', 'Publicado na prévia', 'st-ok']];
  function list() {
    $('#cms-list').innerHTML = drafts.map((d, i) => { const s = ST.find(x => x[0] === d.st); const nx = ST[ST.indexOf(s) + 1];
      return `<div class="box" style="display:grid;gap:8px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3>${esc(d.nome)}</h3><span class="status ${s[2]}">${s[1]}</span></div><p class="small">${esc((hoods.find(h => h.id === d.bairro) || {}).name)} · ${esc((cuisines.find(c => c[0] === d.coz) || [])[1])} · ${esc(d.preco)}</p>${d.pedir ? `<p class="small"><b>O que pedir:</b> ${esc(d.pedir)}</p>` : ''}${d.com ? `<p class="small"><b>Comentário:</b> ${esc(d.com)}</p>` : ''}<p class="small"><a class="link" href="${esc(d.reel)}" target="_blank" rel="noopener">Reel vinculado</a></p><div style="display:flex;gap:8px;flex-wrap:wrap">${nx ? `<button class="btn btn--sm" data-n="${i}">${nx[0] === 'revisao' ? 'Enviar para revisão' : 'Aprovar e publicar'}</button>` : ''}<button class="btn btn--sm btn--ghost" data-del="${i}">Apagar</button></div></div>`; }).join('');
  }
  $('#cms-list').onclick = e => { const n = e.target.dataset.n, d = e.target.dataset.del; if (n != null) { const s = ST.findIndex(x => x[0] === drafts[n].st); drafts[n].st = ST[s + 1][0]; } if (d != null) drafts.splice(d, 1); save(); list(); };
  $('#cms-f').addEventListener('submit', e => { e.preventDefault(); const v = id => $('#' + id).value.trim();
    const er = {'c-reel': /^https:\/\/(www\.)?instagram\.com\/reel\/[\w-]+/.test(v('c-reel')) ? '' : 'Cole um link de Reel do Instagram.', 'c-nome': v('c-nome') ? '' : 'Qual o nome do lugar?'};
    Object.entries(er).forEach(([k, t]) => $('#' + k + '-e').textContent = t); const bad = Object.keys(er).find(k => er[k]); if (bad) return $('#' + bad).focus();
    drafts.unshift({reel: v('c-reel'), nome: v('c-nome'), bairro: v('c-bairro'), coz: v('c-coz'), preco: v('c-preco'), pedir: v('c-pedir'), com: v('c-com'), st: 'rascunho'}); save(); list(); e.target.reset(); });
  list();
})();
