(() => {
  const S = window.SEAL, {destinations, img} = window.CE, $ = s => document.querySelector(s);
  const copyBtn = (svg, label) => { const b = document.createElement('button'); b.className = 'btn btn--sm btn--ghost'; b.textContent = 'Copiar SVG'; b.setAttribute('aria-label', 'Copiar SVG de ' + label);
    b.onclick = async () => { try { await navigator.clipboard.writeText(svg); b.textContent = 'Copiado'; } catch (e) { b.textContent = 'Cópia bloqueada aqui'; } setTimeout(() => b.textContent = 'Copiar SVG', 1800); }; return b; };
  $('#s-studies').innerHTML = S.studies.map((s, i) => `<article class="box" style="display:grid;gap:14px;${s.chosen ? 'border:2px solid var(--tomato)' : ''}"><div style="background:${i % 2 ? '#fff' : 'var(--cream)'};border-radius:10px;padding:24px;display:grid;place-items:center;aspect-ratio:16/10"><div style="width:86%">${s.svg()}</div></div><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap"><h3>${String(i + 1).padStart(2, '0')} · ${s.title}</h3>${s.chosen ? '<span class="status st-demo">Proposta provisória</span>' : ''}</div><p class="small">${s.note}</p><div data-copy="${i}"></div></article>`).join('');
  S.studies.forEach((s, i) => document.querySelector(`[data-copy="${i}"]`).appendChild(copyBtn(s.svg(), s.title)));
  const V = [['Principal', S.editorial(), '#fff'], ['Compacta', S.editorial({compact: true}), '#fff'], ['Mono (uma tinta)', S.editorial({mono: true}), '#fff'], ['Negativa', S.editorial({neg: true}), 'var(--green)'], ['Digital', S.digital(), '#fff'], ['Fabricação', S.fab(), '#fff'], ['Parceiro (comercial)', S.partner(), '#fff'], ['Parceiro mono', S.partner({mono: true}), '#fff']];
  $('#s-versions').innerHTML = V.map(([n, svg, bg], i) => `<div class="box" style="display:grid;gap:12px"><div style="background:${bg};border-radius:10px;padding:22px;display:grid;place-items:center;aspect-ratio:4/3"><div style="width:${n === 'Compacta' ? '46%' : '86%'}">${svg}</div></div><h3>${n}</h3><div data-v="${i}"></div></div>`).join('');
  V.forEach(([n, svg], i) => document.querySelector(`[data-v="${i}"]`).appendChild(copyBtn(svg, n)));
  $('#s-cities').innerHTML = destinations.map(d => `<a class="card" href="destino.html#${d.id}" style="padding:18px;display:grid;gap:8px"><div>${S.city(d)}</div><p class="small" style="text-align:center">${d.city}</p></a>`).join('');
  const m = $('#s-motion'), stamp = () => { m.innerHTML = `<div class="stamp-in">${S.editorial({ink: true})}</div>`; };
  stamp(); $('#s-replay').onclick = () => { stamp(); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { stamp(); o.disconnect(); } }, {threshold: .5}).observe(m);
  const ed = S.editorial({bg: '#F7F3EA'}), edC = S.editorial({compact: true}), pa = S.partner();
  const apps = [
    ['Vitrine', `<div class="mk-shop"><div class="mk-awn"></div><div class="mk-glass"><div class="mk-sticker">${ed}</div></div></div>`],
    ['Adesivo recortado', `<div class="mk-desk"><div class="mk-die">${ed}</div><div class="mk-die mk-die--s">${edC}</div></div>`],
    ['Placa de parede', `<div class="mk-wall"><div class="mk-plate">${S.editorial({neg: true})}</div></div>`],
    ['Embalagem para viagem', `<div class="mk-desk mk-desk--k"><div class="mk-box"><div class="mk-box__lid"></div><div class="mk-box__face">${S.editorial({mono: true})}</div></div></div>`],
    ['Ficha do site', `<div class="mk-desk" style="background:#ece6d8"><div class="mk-card"><img src="${img('prato-bistro')}" alt=""><div><b>Bistrô em Ipanema</b><span>Ipanema · Franceses · $$$</span></div><div class="mk-card__seal">${edC}</div></div></div>`],
    ['Story', `<div class="mk-desk" style="background:#d9d3c4"><div class="mk-phone"><img src="${img('vic-moqueca')}" alt=""><div class="mk-phone__seal">${ed}</div><span class="mk-phone__bar"></span></div></div>`],
    ['Material comercial', `<div class="mk-desk"><div class="mk-a4"><span>Mídia kit 2027</span><b>Carioca Eating</b><div style="width:60%">${ed}</div><div style="width:46%;margin-top:6px">${pa}</div></div></div>`]
  ];
  $('#s-apps').innerHTML = apps.map(([t, h]) => `<figure class="app"><div class="app__stage">${h}</div><figcaption><b>${t}</b><span class="demo-tag">Demonstração</span></figcaption></figure>`).join('');
})();
