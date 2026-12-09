/* Atlas gastronômico V3.1. Cartografia real (Overture Maps / OpenStreetMap, ODbL) em GeoJSON servido pelo próprio site,
   desenhada com MapLibre GL num estilo editorial; marcadores, bairros e marcos em HTML por cima (sem fontes de mapa externas). */
window.ATLAS = (() => {
  const {destinations, restaurants, hoods, cuisines, occasions, prices, esc, img, cuisineName, occName, priceTxt, hoodName, route, haversine, IG} = window.CE;
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const ICON = {
    plus: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 9l7-6 7 6v8H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4v12M13 4v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    grid: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h16M2 13h16M7 2v16M13 2v16" stroke="currentColor" stroke-width="1.6"/></svg>',
    list: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    l: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    r: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    full: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    brush: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 15.5c2.6.4 4.2-.6 4.6-2.6.3-1.4 1.6-2 2.8-1.3 1.3.8 1.1 3.2-.6 4.4-1.9 1.4-4.9 1.1-6.8-.5zM10.6 11.2 17 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    exit: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3v5H3M17 8h-5V3M12 17v-5h5M3 12h5v5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const groups = () => { const g = {}; destinations.forEach(d => (g[d.country] = g[d.country] || []).push(d)); return Object.entries(g); };
  const bp = d => `<button class="bp dest-tab" role="tab" id="tab-${d.id}" data-id="${d.id}" aria-selected="false" tabindex="-1" style="--dc:${d.color}" aria-label="${esc(d.kind === 'pais' ? d.country + ', cidades a confirmar' : d.city + ', ' + d.country)}${d.status === 'curadoria' ? '' : ', curadoria em breve'}">
<span class="bp__main"><span class="bp__lbl">Destino</span><span class="bp__code">${d.code}</span><span class="bp__city">${esc(d.city === d.country ? 'Cidades a confirmar' : d.city)}</span></span>
<span class="bp__stub"><span class="bp__port"><img src="${window.CE.hl(d.hl)}" alt="" width="54" height="54" loading="lazy"></span><span class="bp__seat">${d.status === 'curadoria' ? 'Mapa ilustrado' : d.kind === 'pais' ? 'Curadoria pendente' : 'Curadoria em breve'}</span></span>
<span class="bp__stamp" aria-hidden="true"></span></button>`;
  const G = () => window.gsap && !RM.matches ? window.gsap : null;
  const opt = (arr, all, lbl) => `<option value="" data-lbl="${lbl}">${all}</option>` + arr.map(a => `<option value="${a[0]}"${a[2] ? ` data-desc="${esc(a[2])}"` : ''}${a[3] ? ` data-ico="${a[3]}"` : ''}${a[4] ? ` data-glyph="${a[4]}"` : ''}>${esc(a[1])}</option>`).join('');
  const cuiOpts = cuisines.map(c => [c[0], c[1], c[2], c[0], c[1][0]]);
  const OCC_DESC = {'a-dois': 'Mesa pequena, luz baixa.', amigos: 'Para dividir e pedir mais uma.', familia: 'Cabe todo mundo, inclusive a vó.', almoco: 'Entre uma reunião e outra.', especial: 'Aniversário, pedido, comemoração.', rapidinho: 'Entra, come bem e segue o dia.'};
  const OCC_G = {'a-dois': '♥', amigos: '✦', familia: '⌂', almoco: '◐', especial: '★', rapidinho: '➝'};
  const occOpts = occasions.map(o => [o[0], o[1], OCC_DESC[o[0]] || '', '', OCC_G[o[0]] || '•']);
  const PR_DESC = ['Bem em conta.', 'Preço justo do dia a dia.', 'Para caprichar.', 'Ocasião especial.'];
  const prOpts = prices.map((p, i) => [p[0], p[1], window.CE.pricePP(p[0]) + ' por pessoa. Faixa modelo, a confirmar.', '', p[1]]);

  function mount(root, opts = {}) {
    const st = {dest: opts.start || 'rio', f: Object.assign({c: '', p: '', o: ''}, opts.filters || {}), hood: null, sel: null, token: 0, illu: true, skip: false};
    root.classList.add('atlas');
    /* ilustrações só baixam quando o atlas chega perto da tela */
    root.innerHTML = `
<div class="atlas__bar">
  <div class="bp-top"><p class="bp-now"><span class="mega__h">Embarque</span><b class="bp-now__city"></b></p>
    <div class="bp-mode" role="group" aria-label="Modo de visualização"><button type="button" data-mode="map" aria-pressed="true">Mapa</button><button type="button" data-mode="globe" aria-pressed="false">Globo</button><span class="bp-mode__ind" aria-hidden="true"></span></div>
    <div class="bp-arrows"><button class="arrow-btn" data-go="-1" aria-label="Destino anterior">${ICON.l}</button><button class="arrow-btn" data-go="1" aria-label="Próximo destino">${ICON.r}</button></div></div>
  <div class="bp-rail dest-rail" role="tablist" aria-label="Destinos da Vic, por país">${groups().map(([c, ds]) => `<div class="bp-group" role="presentation"><span class="bp-country" aria-hidden="true">${esc(c)}</span><div class="bp-cards" role="presentation">${ds.map(bp).join('')}</div></div>`).join('')}</div>
</div>
<div class="atlas__body">
  <div class="map" tabindex="0" role="application" aria-roledescription="mapa interativo" aria-label="Mapa ilustrado. Setas movem, mais e menos aproximam, zero volta ao início.">
    <div class="scene-wrap"></div>
    <div class="map-filters">
      <select class="mf" data-f="c" aria-label="Filtrar por cozinha">${opt(cuiOpts, 'Cozinha', 'Todas as cozinhas')}</select>
      <select class="mf" data-f="p" aria-label="Filtrar por preço">${opt(prOpts, 'Preço', 'Qualquer preço')}</select>
      <select class="mf" data-f="o" aria-label="Filtrar por ocasião">${opt(occOpts, 'Ocasião', 'Qualquer ocasião')}</select>
      <p class="mf-keep" role="status" hidden><span>Filtros mantidos neste destino.</span><button type="button" data-keep="ok">Manter</button><button type="button" data-keep="clear">Limpar</button></p>
    </div>
    <div class="ov"></div>
    <div class="mcard" hidden aria-hidden="true"></div>
    <div class="map-ctl" role="group" aria-label="Controles do mapa">
      <div class="map-ctl__z"><button type="button" data-a="in" aria-label="Aproximar">${ICON.plus}</button><button type="button" data-a="out" aria-label="Afastar">${ICON.minus}</button></div>
      <button type="button" data-a="home" aria-label="Voltar à visão inicial">${ICON.home}</button>
      <button type="button" data-a="illu" aria-pressed="true" aria-label="Mostrar o panorama pintado" hidden>${ICON.brush}</button>
      <button type="button" data-a="full" aria-pressed="false" aria-label="Abrir o atlas em tela cheia">${ICON.full}</button>
    </div>
    <div class="globe" hidden><canvas aria-hidden="true"></canvas><div class="globe__pins" role="group" aria-label="Destinos no globo"></div><p class="globe__hint">Arraste para girar. Toque num destino para pousar.</p><button type="button" class="btn btn--sm globe__out" hidden>Ver o globo inteiro</button></div>
    <p class="map-note"></p>
    <div class="map-stamp" aria-hidden="true"></div>
    <div class="flight" aria-hidden="true"></div>
  </div>
  <aside class="side" aria-label="Restaurantes no mapa" data-sheet="half">
    <button type="button" class="sheet__handle" aria-label="Expandir a lista"><span></span></button>
    <div class="side__head"><div><h3></h3><p aria-live="polite"></p><a class="side__list-link" href="explorar.html">Ver em lista</a></div><button type="button" class="side__fold" aria-expanded="true" aria-label="Recolher a lista">${ICON.r}</button></div>
    <ul class="side__list"></ul>
    <div class="panel" role="dialog" aria-modal="false" aria-label="Ficha rápida"></div>
  </aside>
</div>`;
    const $ = s => root.querySelector(s);
    /* voo sobre as nuvens (vídeo Higgsfield, sem som) só toca durante a troca de cidade */
    const sky = Object.assign(document.createElement('video'), {className: 'fl-sky', src: 'assets/video/nuvens.mp4', poster: 'assets/video/nuvens.jpg', muted: true, playsInline: true, preload: 'none'});
    sky.setAttribute('aria-hidden', 'true');
    root.querySelectorAll('.mf').forEach(sel => { sel.value = st.f[sel.dataset.f] || ''; });
    const map = $('.map'), wrap = $('.scene-wrap'), list = $('.side__list'), panel = $('.panel'), note = $('.map-note'), stampEl = $('.map-stamp'), flight = $('.flight'), ov = $('.ov'), card = $('.mcard');
    note.tabIndex = 0; note.setAttribute('role', 'note'); note.title = ''; note.addEventListener('click', () => note.classList.toggle('is-open')); note.addEventListener('blur', () => note.classList.remove('is-open')); /* legenda recolhida num botão de informação: não cobre nomes */
    let globeAPI = null, noteTxt = '', Wpx = 0, Hpx = 0, els = {mk: new Map(), cl: [], bl: [], lm: []}, raf = 0, listT = 0, M = null, cur = null, visible = true;

    /* ---------- dados cartográficos: arquivos do próprio site (Overture Maps / OpenStreetMap, ODbL) ---------- */
    const DATA = {};
    const getJ = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
    const load = id => DATA[id] || (DATA[id] = Promise.all([getJ(`data/map/${id}/index.json`), getJ(`data/map/${id}/base.json`)])
      .then(([idx, base]) => ({id, idx, base, got: {m: new Map(), b: new Map()}, has: {m: new Set(idx.m.map(k => k.join('_'))), b: new Set(idx.b.map(k => k.join('_')))}}))
      .catch(e => { delete DATA[id]; throw e; }));
    const FC = f => ({type: 'FeatureCollection', features: f});
    const circle = (lon, lat, m) => { const c = [], k = m / 111320; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; c.push([lon + Math.cos(a) * k / Math.cos(lat * Math.PI / 180), lat + Math.sin(a) * k]); } return FC([{type: 'Feature', properties: {}, geometry: {type: 'Polygon', coordinates: [c]}}]); };

    /* ---------- estilo editorial: papel creme, mar verde-água, parques em verde, vias brancas com hierarquia ---------- */
    const L = v => ['==', ['get', 'l'], v];
    const Z = (...s) => ['interpolate', ['exponential', 1.6], ['zoom'], ...s];
    const cw = v => ['match', ['get', 'c'], 0, v * 1.5, 1, v * 1.25, 2, v, v * .8];
    const W = (a, b, c) => Z(10, cw(a), 14, cw(b), 18, cw(c));
    /* monumentos ilustrados: crescem com o zoom, mais devagar que o mapa (largura de 110 px no enquadramento inicial) */
    /* monumentos em escala do terreno: largura da arte em metros (MON_M, já com a sombra), ampliada MON_F vezes para ficar legível; crescem junto com o mapa */
    const MON_M = {corcovado: 1231, pao: 1289, lapa: 462, irmaos: 1263, 'niteroi-mac': 500, eiffel: 548, 'ny-sky': 1078, 'ba-obelisco': 520, 'ba-caminito': 411, 'roma-coliseu': 466, 'london-bigben': 473, 'firenze-duomo': 367}, MON_F = 1.6;
    const monPx = (art, lat, z) => (MON_M[art] || 450) * MON_F / (40075016.686 * Math.cos(lat * Math.PI / 180) / (512 * 2 ** z));
    /* corpo do monumento na tela (a imagem é centrada na base): nomes de bairro desviam dele */
    const monCore = (l, x, y, z) => { const s = monPx(l.art, l.lat, z); return [x - s * .3, y - s * .46, x + s * .3, y + s * .1]; };
    const MON_SIZE = () => ['interpolate', ['exponential', 2], ['zoom'], 10, ['get', 's10'], 20, ['*', ['get', 's10'], 1024]];
    const STYLE = {state: {hp: {default: []}, hc: {default: []}}, version: 8, sources: {
      base: {type: 'geojson', data: FC([]), tolerance: .25},
      minor: {type: 'geojson', data: FC([]), tolerance: .3},
      bld: {type: 'geojson', data: FC([]), tolerance: .3},
      hl: {type: 'geojson', data: FC([])},
      mon: {type: 'geojson', data: FC([])},
      lmk: {type: 'geojson', data: FC([])},
      nb: {type: 'geojson', data: FC([])},
      rs: {type: 'geojson', data: FC([]), cluster: true, clusterRadius: 40, clusterMaxZoom: 17},
      rsel: {type: 'geojson', data: FC([])}
    }, layers: [
      {id: 'sea', type: 'background', paint: {'background-color': '#9BC8C2'}},
      {id: 'land', type: 'fill', source: 'base', filter: L('land'), paint: {'fill-color': '#F3ECDC'}},
      {id: 'rock', type: 'fill', source: 'base', filter: L('rock'), paint: {'fill-color': '#D9CFB8'}},
      {id: 'shrub', type: 'fill', source: 'base', filter: L('shrub'), paint: {'fill-color': '#C3D3A4', 'fill-opacity': .7}},
      {id: 'forest', type: 'fill', source: 'base', filter: L('forest'), paint: {'fill-color': '#86AE85'}},
      {id: 'park', type: 'fill', source: 'base', filter: L('park'), paint: {'fill-color': '#B7D19E'}},
      {id: 'park-edge', type: 'line', source: 'base', filter: L('park'), minzoom: 14, paint: {'line-color': '#93B87F', 'line-width': .8}},
      {id: 'sand', type: 'fill', source: 'base', filter: L('sand'), paint: {'fill-color': '#EDD49B'}},
      {id: 'plaza', type: 'fill', source: 'base', filter: L('plaza'), minzoom: 13, paint: {'fill-color': '#E8DDC4'}},
      {id: 'water', type: 'fill', source: 'base', filter: L('water'), paint: {'fill-color': '#9BC8C2'}},
      {id: 'water-edge', type: 'line', source: 'base', filter: ['any', L('water'), L('land')], paint: {'line-color': '#78AFA8', 'line-width': Z(11, .6, 16, 1.6)}},
      {id: 'river', type: 'line', source: 'base', filter: L('river'), paint: {'line-color': '#9BC8C2', 'line-width': Z(11, 1, 16, 5)}},
      {id: 'bld-sh', type: 'fill', source: 'bld', minzoom: 14, paint: {'fill-color': '#9B8A66', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 14.6, .3], 'fill-translate': [1.8, 2.6]}},
      {id: 'bld', type: 'fill', source: 'bld', minzoom: 14, paint: {'fill-color': '#E2D0AC', 'fill-outline-color': '#BFA77A', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 14.6, 1]}},
      {id: 'tunnel', type: 'line', source: 'base', filter: L('tunnel'), minzoom: 12, paint: {'line-color': '#B9A882', 'line-width': Z(12, .8, 17, 3), 'line-dasharray': [2, 2], 'line-opacity': .7}},
      {id: 'rail', type: 'line', source: 'base', filter: L('rail'), minzoom: 12, paint: {'line-color': '#A99D86', 'line-width': Z(12, .7, 17, 2), 'line-dasharray': [3, 2]}},
      {id: 'st-case', type: 'line', source: 'minor', minzoom: 13.4, layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': '#D8CAAA', 'line-width': Z(13.4, 1.4, 18, 14), 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13.4, 0, 14, 1]}},
      {id: 'st', type: 'line', source: 'minor', minzoom: 13.4, layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': ['case', ['==', ['get', 'p'], 1], '#F4EEDF', '#FFFDF8'], 'line-width': Z(13.4, .6, 18, 11), 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13.4, 0, 14, 1]}},
      {id: 'rd-case', type: 'line', source: 'base', filter: ['all', L('road'), ['<=', ['get', 'c'], ['step', ['zoom'], 1, 12, 2, 13, 3]]], layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': ['match', ['get', 'c'], 0, '#C99A3E', '#CDBD98'], 'line-width': W(1.6, 5, 26)}},
      {id: 'rd', type: 'line', source: 'base', filter: ['all', L('road'), ['<=', ['get', 'c'], ['step', ['zoom'], 1, 12, 2, 13, 3]]], layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': ['match', ['get', 'c'], 0, '#F4CC6A', 1, '#FFFBF1', '#FFFDF8'], 'line-width': W(.8, 3.4, 21)}},
      {id: 'hl-f', type: 'fill', source: 'hl', paint: {'fill-color': '#F2C75C', 'fill-opacity': .16}},
      {id: 'hl-l', type: 'line', source: 'hl', paint: {'line-color': '#CC432D', 'line-width': 2.4, 'line-dasharray': [3, 2.4]}},
      /* a ordem é a prioridade de colisão: o que está em cima é posicionado primeiro e os rótulos abaixo desviam dele */
      {id: 'mon', type: 'symbol', source: 'mon', layout: {'icon-image': ['get', 'img'], 'icon-anchor': 'center', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-size': MON_SIZE(), 'symbol-sort-key': ['get', 'k']}, paint: {'icon-opacity': ['interpolate', ['linear'], ['zoom'], 10.6, 0, 11.2, 1]}},
      {id: 'lmk', type: 'symbol', source: 'lmk', layout: {'icon-image': ['get', 'img'], 'icon-anchor': 'left', 'icon-offset': [-8, 0], 'icon-padding': 2, 'symbol-sort-key': ['get', 'k']}},
      {id: 'nb', type: 'symbol', source: 'nb', layout: {'icon-image': ['get', 'img'], 'icon-anchor': 'top', 'icon-offset': [0, -2], 'icon-padding': 3, 'symbol-sort-key': ['get', 'k']}},
      {id: 'rs-pin', type: 'symbol', source: 'rs', filter: ['!', ['has', 'point_count']], layout: {'icon-image': ['get', 'img'], 'icon-anchor': 'bottom', 'icon-offset': [0, 2], 'icon-allow-overlap': true, 'icon-size': ['case', ['==', ['get', 'hot'], 1], 1.18, 1], 'symbol-sort-key': ['get', 'k']}, paint: {'icon-opacity': ['case', ['in', ['get', 'id'], ['global-state', 'hp']], 0, ['==', ['get', 'dim'], 1], .55, 1]}},
      {id: 'rs-cl', type: 'symbol', source: 'rs', filter: ['has', 'point_count'], layout: {'icon-image': ['concat', 'cl|', ['to-string', ['get', 'point_count']]], 'icon-allow-overlap': true}, paint: {'icon-opacity': ['case', ['in', ['get', 'cluster_id'], ['global-state', 'hc']], 0, 1]}},
      {id: 'rsel', type: 'symbol', source: 'rsel', layout: {'icon-image': ['get', 'img'], 'icon-anchor': 'bottom', 'icon-offset': [0, 2], 'icon-size': 1.25, 'icon-allow-overlap': true}}
    ]};

    /* ---------- cidades: enquadramento, bairros (rótulos geográficos, não indicações) e marcos ---------- */
    const CITY = {
      rio: {home: [-43.205, -22.952, 12.35], pano: {src: 'assets/art/pano-rio-3d.webp', px: 4096, ext: [-43.272, -23.004, -43.100, -22.888], note: 'Ilustração em 3D feita no Blender sobre o relevo, as ruas e os prédios reais.'},
        lm: [['Cristo Redentor', -43.2105, -22.9519, 'corcovado'], ['Pão de Açúcar', -43.1558, -22.9494], ['Morro da Urca', -43.1651, -22.9516], ['Lagoa', -43.2055, -22.9735], ['Arcos da Lapa', -43.1803, -22.913, 'lapa'], ['Maracanã', -43.2302, -22.9122], ['Pedra da Gávea', -43.284, -22.999], ['Dois Irmãos', -43.243, -22.9895], ['Museu do Amanhã', -43.1795, -22.8948]]},
      niteroi: {pano: {src: 'assets/art/pano-niteroi.webp', px: 3600, ext: [-43.15, -22.935, -43.075, -22.878], fade: [15.4, 16.4], note: 'Ilustração em 3D feita no Blender sobre o relevo, as ruas e os prédios reais.'}, home: [-43.114, -22.9005, 13.25], nb: [['Icaraí', -43.1075, -22.9045], ['Ingá', -43.1305, -22.8985], ['Centro', -43.1232, -22.8938], ['Boa Viagem', -43.1315, -22.9085], ['São Francisco', -43.0925, -22.9165]],
        lm: [['MAC Niterói', -43.1257, -22.9076, 'niteroi-mac'], ['Caminho Niemeyer', -43.1249, -22.8905], ['Praia de Icaraí', -43.1165, -22.9068]]},
      paris: {pano: {src: 'assets/art/pano-paris.webp', px: 4000, ext: [2.278, 48.83, 2.408, 48.894], fade: [14.9, 15.9], note: 'Ilustração em 3D feita no Blender sobre o relevo, as ruas e os prédios reais.'}, home: [2.336, 48.8635, 12.7], nb: [['Le Marais', 2.3605, 48.8585], ['Montmartre', 2.3405, 48.8865], ['Saint-Germain', 2.3335, 48.8535], ['Quartier Latin', 2.3475, 48.8485], ['Bastille', 2.3695, 48.8532], ['Canal Saint-Martin', 2.3655, 48.8715], ['Champs-Élysées', 2.3075, 48.8698], ['Batignolles', 2.3170, 48.8845]],
        lm: [['Torre Eiffel', 2.2945, 48.8584, 'eiffel'], ['Arco do Triunfo', 2.295, 48.8738], ['Sacré-Cœur', 2.343, 48.8867], ['Notre-Dame', 2.3499, 48.853], ['Louvre', 2.3364, 48.861], ['Panthéon', 2.3462, 48.8462], ['Ópera Garnier', 2.3316, 48.8720]]},
      'nova-york': {pano: {src: 'assets/art/pano-nova-york.webp', px: 3070, ext: [-74.03, 40.692, -73.94, 40.783], fade: [15.2, 16.2], note: 'Ilustração em 3D feita no Blender sobre o relevo, as ruas e os prédios reais.'}, home: [-73.983, 40.742, 12.45], nb: [['Flatiron', -73.9897, 40.7411], ['Greenwich Village', -74.0002, 40.7336], ['SoHo', -74.0007, 40.7233], ['Chelsea', -74.0014, 40.7465], ['Lower East Side', -73.9862, 40.7150], ['Tribeca', -74.0090, 40.7163], ['Midtown', -73.9845, 40.7549], ['Upper West Side', -73.9754, 40.7870], ['Williamsburg', -73.9571, 40.7138], ['DUMBO', -73.9889, 40.7033]],
        lm: [['Empire State', -73.9857, 40.7484, 'ny-sky'], ['One World Trade', -74.0134, 40.7127], ['Central Park', -73.9654, 40.7826], ['Ponte do Brooklyn', -73.9969, 40.7061], ['Times Square', -73.9855, 40.758], ['High Line', -74.0048, 40.748], ['Washington Square', -73.9973, 40.7308]]},
      'buenos-aires': {pano: {src: 'assets/art/pano-buenos-aires.webp', px: 4000, ext: [-58.466, -34.635, -58.336, -34.575], fade: [14.9, 15.9], note: 'Ilustração em 3D feita no Blender sobre o relevo, as ruas e os prédios reais.'}, home: [-58.401, -34.6, 12.55], nb: [['Palermo', -58.4255, -34.5835], ['Recoleta', -58.3930, -34.5880], ['San Telmo', -58.3720, -34.6215], ['La Boca', -58.3610, -34.6345], ['Puerto Madero', -58.3640, -34.6110], ['Microcentro', -58.3755, -34.6030], ['Villa Crespo', -58.4370, -34.5990], ['Colegiales', -58.4500, -34.5740]],
        lm: [['Obelisco', -58.3816, -34.6037, 'ba-obelisco'], ['Casa Rosada', -58.3703, -34.6081], ['Caminito', -58.3633, -34.6394, 'ba-caminito'], ['Teatro Colón', -58.3831, -34.6011], ['Floralis Genérica', -58.3930, -34.5816], ['Bosques de Palermo', -58.4180, -34.5720]]},
      roma: {pano: {src: 'assets/art/pano-roma.webp', px: 4000, ext: [12.442, 41.873, 12.522, 41.918], fade: [15.2, 16.2], note: 'Ilustração em 3D feita no Blender sobre o relevo, as ruas e os prédios reais.'}, home: [12.481, 41.8955, 13.3], nb: [['Trastevere', 12.4680, 41.8870], ['Centro Storico', 12.4740, 41.8990], ['Monti', 12.4930, 41.8950], ['Testaccio', 12.4760, 41.8775], ['Prati', 12.4620, 41.9080], ['Esquilino', 12.5030, 41.8960], ['Aventino', 12.4810, 41.8830]],
        lm: [['Coliseu', 12.4922, 41.8902, 'roma-coliseu'], ['São Pedro', 12.4534, 41.9022], ['Pantheon', 12.4769, 41.8986], ["Castel Sant'Angelo", 12.4663, 41.9031], ['Fontana di Trevi', 12.4833, 41.9009], ['Fórum Romano', 12.4853, 41.8925], ['Circo Máximo', 12.4853, 41.8861]]},
      londres: {pano: {src: 'assets/art/pano-londres.webp', px: 4000, ext: [-0.19, 51.488, -0.055, 51.535], fade: [14.8, 15.8], note: 'Ilustração em 3D feita no Blender sobre o relevo, as ruas e os prédios reais.'}, home: [-0.128, 51.509, 12.95], lm: [['Big Ben', -0.1246, 51.5007, 'london-bigben'], ['Tower Bridge', -0.0754, 51.5055], ['British Museum', -0.1270, 51.5194], ['Borough Market', -0.0910, 51.5055], ['Covent Garden', -0.1226, 51.5117], ['Hyde Park', -0.1657, 51.5073], ["St Paul's", -0.0984, 51.5138]]},
      firenze: {pano: {src: 'assets/art/pano-firenze.webp', px: 3600, ext: [11.226, 43.757, 11.284, 43.79], fade: [15.5, 16.5], note: 'Ilustração em 3D feita no Blender sobre o relevo, as ruas e os prédios reais.'}, home: [11.2555, 43.7705, 14.1], lm: [['Duomo', 11.2560, 43.7731, 'firenze-duomo'], ['Ponte Vecchio', 11.2531, 43.7680], ['Uffizi', 11.2553, 43.7678], ['Palazzo Pitti', 11.2500, 43.7651], ['Piazzale Michelangelo', 11.2650, 43.7629], ['Mercato Centrale', 11.2534, 43.7764]]},
      portugal: {nat: 1, home: [-8.2, 39.55, 6.1], pano: {src: 'assets/art/pano-portugal.webp', ext: [-13.5, 36.6, -3.0, 42.4], fade: [-1]}},
      espanha: {nat: 1, home: [-3.6, 40.0, 5.5], pano: {src: 'assets/art/pano-espanha.webp', ext: [-10, 35.8, 4.6, 44.2], fade: [-1]}},
      belgica: {nat: 1, home: [4.5, 50.5, 7.0], pano: {src: 'assets/art/pano-belgica.webp', ext: [2.3, 49.3, 6.6, 51.7], fade: [-1]}}
    };
    const cfg = () => CITY[st.dest] || {};
    const mob = () => Wpx < 640;
    function homeCam0() { const d = destinations.find(x => x.id === st.dest), h = cfg().home || [d.lon, d.lat, 12]; return {center: [h[0], h[1]], zoom: h[2] - (mob() ? .85 : 0)}; }
    /* visão inicial: enquadra as fichas do destino descontando filtros, botões e lista; a câmera nunca sai da arte */
    function homeCam() { const h = homeCam0(), rs = inScene(); if (!M || !M.cameraForBounds || !cur || !rs.length || !Wpx) return h;
      const m = map.getBoundingClientRect(), nt = note.getBoundingClientRect(), pd = mob() ? {top: 60, bottom: ((document.querySelector('.bn') || {}).offsetHeight || 0) + 28, left: 14, right: pad().right - 8} : {top: 112, bottom: 50, left: 48, right: pad().right + 36}; /* celular: tela estreita, margens mínimas para caberem todas as fichas */
      /* se nem todos cabem no zoom mínimo (celular em pé, fichas distantes): fica no zoom mínimo, o mais aberto que a arte permite,
         centrado no maior grupo que cabe inteiro; os demais seguem na lista e a um arraste */
      const z0 = M.getMinZoom(), fit = (a, q = pd) => { const lo = a.map(r => r.lon), la = a.map(r => r.lat); return M.cameraForBounds([[Math.min(...lo), Math.min(...la)], [Math.max(...lo), Math.max(...la)]], {padding: q}); };
      /* primeiro tenta fichas + monumentos ilustrados juntos (equilíbrio entre comida e arquitetura); se não cabem, só as fichas */
      const mons = els.lm.filter(l => l.art), both = rs.concat(mons), cb = mons.length ? fit(both, {top: pd.top + 60, bottom: pd.bottom + 30, left: pd.left + 50, right: pd.right + 30}) : null; /* margem extra: o corpo e o nome do monumento ficam inteiros */
      if (cb && cb.zoom >= z0 - .01) return {center: cb.center, zoom: Math.min(cb.zoom, z0 + .5)};
      let sel = rs.slice(), c = fit(sel);
      if (c && c.zoom >= z0 - .01) return {center: c.center, zoom: Math.min(c.zoom, z0 + .5)};
      while (sel.length > 1 && (!c || c.zoom < z0 - .01)) { const mx = sel.reduce((a, r) => a + r.lon, 0) / sel.length, my = sel.reduce((a, r) => a + r.lat, 0) / sel.length; sel.sort((p, q) => Math.hypot(q.lon - mx, q.lat - my) - Math.hypot(p.lon - mx, p.lat - my)); sel.shift(); c = fit(sel); }
      return c ? {center: c.center, zoom: z0} : h; } /* pad inclui a lista sobreposta (tela cheia) */

    /* pictogramas: a mesma família de CE.ICO usada nos filtros, categorias e menu */
    const PIC = window.CE.ICO;
    const picto = (c, partner) => `<svg viewBox="0 0 40 50" aria-hidden="true"><path d="M20 49c-1.4-4.6-4.6-8-8.4-10.6A17 17 0 1 1 28.4 38.4C24.6 41 21.4 44.4 20 49z" fill="${partner ? '#1D5A3A' : '#CC432D'}"/><circle cx="20" cy="20" r="13.2" fill="none" stroke="rgba(255,255,255,.35)"/><g transform="translate(8 8)" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" color="#fff">${PIC[c] || '<circle cx="12" cy="12" r="3" fill="#fff"/>'}</g></svg>`;

    /* ---------- mapa (MapLibre GL, WebGL) ---------- */
    function webgl() { try { const c = document.createElement('canvas'); return !!(window.maplibregl && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
    function makeMap() {
      if (M) return M;
      /* sem WebGL: mesmo atlas em Canvas 2D (FlatMap), com a mesma arte, dados, marcadores e estado */
      if (!webgl()) { if (!window.FlatMap) return null; M = new FlatMap({container: wrap, center: homeCam().center, zoom: homeCam().zoom, minZoom: 10.2, maxZoom: 18.2}); M.flat = true; root.classList.add('is-flat');
        const at = document.createElement('div'); at.className = 'maplibregl-ctrl-bottom-left'; at.innerHTML = '<div class="maplibregl-ctrl maplibregl-ctrl-attrib"><div class="maplibregl-ctrl-attrib-inner"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps</a></div></div>'; wrap.appendChild(at);
      } else try {
        M = new maplibregl.Map({container: wrap, style: STYLE, center: homeCam().center, zoom: homeCam().zoom, minZoom: 10.2, maxZoom: 18.2, attributionControl: false, locale: {'CooperativeGesturesHandler.MobileHelpText': 'Use dois dedos para mover o mapa', 'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl + rolagem para aproximar', 'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ + rolagem para aproximar'}, dragRotate: false, pitchWithRotate: false, touchPitch: false, keyboard: false, scrollZoom: false, boxZoom: false, renderWorldCopies: false, fadeDuration: 0, maxTileCacheSize: 60, clickTolerance: 4});
      } catch (e) { M = null; return null; }
      root._map = M; M.touchZoomRotate.disableRotation();
      M._ready = new Promise(res => M.once('load', () => M.flat ? res() : pinImgs().then(res)));
      if (!M.flat) glEvents();
      if (!M.flat) M.addControl(new maplibregl.AttributionControl({compact: false, customAttribution: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps</a>'}), 'bottom-left');
      M.on('move', draw); M.on('zoomend', () => { clKey = ''; draw(); }); M.on('idle', () => { if (!M.flat) syncLabels(); }); M.on('zoom', zoomBtns); M.on('zoomend', zoomBtns); M.on('moveend', zoomBtns);
      M.on('moveend', () => { chunks(); clearTimeout(listT); listT = setTimeout(renderList, 60); });
      M.on('dragstart', () => { hideCard(); map.classList.add('dragging'); });
      M.on('dragend', () => map.classList.remove('dragging'));
      M.on('error', e => console.warn('[atlas]', e && e.error && e.error.message));
      return M;
    }
    function fallback() {
      wrap.innerHTML = '<div class="atlas-fb"><b>O mapa precisa de WebGL, que está desligado neste navegador.</b><span>A lista ao lado mostra todas as fichas deste destino.</span></div>';
      root.classList.add('no-map');
    }
    /* rua e prédio só carregam no zoom de bairro e só nos quadros visíveis */
    function chunks() {
      if (!M || !cur || cur.dest !== st.dest || (st.illu && cfg().pano && !M.flat)) return;
      const z = M.getZoom(), b = M.getBounds(), {E, ch} = cur.idx, want = [];
      const i0 = Math.floor((b.getWest() - E[0]) / ch), i1 = Math.floor((b.getEast() - E[0]) / ch), j0 = Math.floor((b.getSouth() - E[1]) / ch), j1 = Math.floor((b.getNorth() - E[1]) / ch);
      for (const k of z >= 13 ? ['m'] .concat(z >= 13.8 ? ['b'] : []) : []) for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const key = i + '_' + j; if (cur.has[k].has(key) && !cur.got[k].has(key)) want.push([k, key]); }
      const c = cur;
      want.forEach(([k, key]) => { c.got[k].set(key, null); getJ(`data/map/${c.id}/${k}${key}.json`).then(fc => { c.got[k].set(key, fc.features); if (c === cur) flush(k); }).catch(() => c.got[k].delete(key)); });
    }
    const flushT = {};
    function flush(k) { clearTimeout(flushT[k]); flushT[k] = setTimeout(() => { if (!M || !cur) return; const f = []; cur.got[k].forEach(v => { if (v) f.push(...v); }); M.getSource(k === 'm' ? 'minor' : 'bld').setData(FC(f)); }, 30); }

    /* ---------- camada interativa desenhada pelo motor do mapa (WebGL): presa a lon/lat, com colisão e agrupamento nativos ---------- */
    const DPR = 2, GL = {hot: null, nbKey: '', lmKey: '', w: {}};
    const FONT = () => getComputedStyle(document.body).fontFamily;
    const mctx = document.createElement('canvas').getContext('2d');
    const tw = (t, f) => { mctx.font = f; return Math.ceil(mctx.measureText(t).width); };
    function addCanvas(name, w, h, paint) { const c = document.createElement('canvas'); c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR); const x = c.getContext('2d'); x.scale(DPR, DPR); paint(x); M.addImage(name, x.getImageData(0, 0, c.width, c.height), {pixelRatio: DPR}); }
    const nbSize = (name, n) => { const f = FONT(); return 22 + tw(name, `600 13px ${f}`) + (n ? 5 + tw(String(n), `700 13px ${f}`) : 0); };
    const lmSize = name => 18 + tw(name, `600 11.5px ${FONT()}`);
    function imgFor(name) {
      const [k, a, b, c] = name.split('|'), f = FONT();
      if (k === 'cl') return addCanvas(name, 60, 60, x => { x.fillStyle = 'rgba(204,67,45,.24)'; x.beginPath(); x.arc(30, 30, 29, 0, 7); x.fill(); x.shadowColor = 'rgba(32,32,32,.28)'; x.shadowBlur = 6; x.shadowOffsetY = 2; x.fillStyle = '#CC432D'; x.beginPath(); x.arc(30, 30, 22, 0, 7); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 2; x.strokeStyle = '#fffdf7'; x.stroke(); x.fillStyle = '#fff'; x.font = `700 17px ${f}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a, 30, 31); });
      if (k === 'nb') { const n = +b, on = c === '1', w = nbSize(a, n);
        return addCanvas(name, w + 12, 42, x => { x.shadowColor = 'rgba(32,32,32,.2)'; x.shadowBlur = 8; x.shadowOffsetY = 2; x.fillStyle = on ? '#202020' : 'rgba(250,247,240,.97)'; x.beginPath(); x.roundRect(6, 6, w, 30, 15); x.fill(); x.shadowColor = 'transparent';
          x.textBaseline = 'middle'; x.font = `600 13px ${f}`; x.fillStyle = on ? '#fff' : '#202020'; x.fillText(a, 17, 21.5); if (n) { x.font = `700 13px ${f}`; x.fillStyle = on ? '#F2C75C' : '#CC432D'; x.fillText(String(n), 17 + tw(a, `600 13px ${f}`) + 5, 21.5); } }); }
      if (k === 'lm') { const w = lmSize(a);
        return addCanvas(name, w + 6, 24, x => { x.fillStyle = '#3b3830'; x.strokeStyle = '#fffdf7'; x.lineWidth = 2; x.beginPath(); x.arc(8, 12, 3.6, 0, 7); x.fill(); x.stroke();
          x.font = `600 11.5px ${f}`; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = 'rgba(255,253,247,.95)'; x.strokeText(a, 17, 12.5); x.fillStyle = '#3b3830'; x.fillText(a, 17, 12.5); }); }
    }
    const pinName = r => `pin|${PIC[r.cuisine] ? r.cuisine : 'x'}|${r.partner ? 1 : 0}`;
    function pinImgs() {
      return Promise.all([...Object.keys(PIC), 'x'].flatMap(c => [0, 1].map(pt => new Promise(res => { const name = `pin|${c}|${pt}`, im = new Image();
        im.onload = () => { if (!M.hasImage(name)) addCanvas(name, 44, 52, x => { x.shadowColor = 'rgba(32,32,32,.3)'; x.shadowBlur = 4; x.shadowOffsetY = 1.5; x.drawImage(im, 2, 0, 40, 50); }); res(); };
        im.onerror = res; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(picto(c, pt).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="100" ')); }))));
    }
    const pt = (r, props) => ({type: 'Feature', properties: props, geometry: {type: 'Point', coordinates: [r.lon, r.lat]}});
    function syncRS() {
      if (!M || M.flat || !M.getSource('rs')) return; const sel = st.sel && filtered().find(r => r.id === st.sel);
      M.getSource('rs').setData(FC(filtered().filter(r => r !== sel).map(r => pt(r, {id: r.id, img: pinName(r), hot: r.id === GL.hot ? 1 : 0, dim: sel ? 1 : 0, k: r.id === GL.hot ? 0 : 1}))));
      M.getSource('rsel').setData(FC(sel ? [pt(sel, {id: sel.id, img: pinName(sel)})] : []));
    }
    /* rótulos nunca ficam sob filtros, botões, nota ou carimbo: zonas medidas na tela a cada quadro */
    function zones(skip, only) { const m = map.getBoundingClientRect(); return [...root.querySelectorAll(only ? '.map-stamp' : '.map-filters > *:not([hidden]), .map-ctl, .map-note, .maplibregl-ctrl-attrib, .side, .panel.open' + (skip ? '' : ', .map-stamp'))].map(el => { const r = el.getBoundingClientRect(), g = el.matches('.side, .panel') ? 2 : 10; return [r.left - m.left - g, r.top - m.top - g, r.right - m.left + g, r.bottom - m.top + g]; }).filter(z => z[2] > z[0]); }
    const hit = (b, zs) => b[0] < 8 || b[1] < 8 || b[2] > Wpx - 8 || b[3] > Hpx - 8 || zs.some(z => z[0] < b[2] && z[2] > b[0] && z[1] < b[3] && z[3] > b[1]);
    function zoomBtns() { /* aproximar e afastar apagam quando o limite da cidade é atingido */
      if (!M || !M.getMinZoom || !M.getMaxZoom) return; const z = M.getZoom();
      [['in', z >= M.getMaxZoom() - .02], ['out', z <= M.getMinZoom() + .02]].forEach(([a, off]) => { const b = root.querySelector(`.map-ctl [data-a=${a}]`); if (b && b.disabled !== off) b.disabled = off; }); }
    /* monumentos no mapa WebGL: imagem com sombra suave desenhada uma vez em canvas, presa à coordenada do marco */
    const monImg = {};
    function loadMons(id) {
      const ms = els.lm.filter(l => l.art); if (!M.getSource('mon')) return; M.getSource('mon').setData(FC([])); monSize();
      /* arte já tratada (assets/art/mon): tom da cidade, base dissolvida no chão e sombra de contato; o ponto geográfico é o centro da imagem */
      Promise.all(ms.map(l => monImg[l.art] || (monImg[l.art] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = `assets/art/mon/${l.art}.webp`; }))))
        .then(ims => { if (shownId !== id || !M.getSource('mon')) return; ms.forEach((l, i) => { const n = 'mon|' + l.art; if (ims[i] && !M.hasImage(n)) M.addImage(n, ims[i]); });
          M.getSource('mon').setData(FC(ms.map((l, i) => [l, ims[i]]).filter(x => x[1]).map(([l, im]) => pt(l, {img: 'mon|' + l.art, k: -l.lat, s10: monPx(l.art, l.lat, 10) / im.naturalWidth})))); });
    }
    const monSize = () => { if (M && !M.flat && M.getLayer('mon')) M.setLayoutProperty('mon', 'icon-size', MON_SIZE()); };
    function syncLabels(force) {
      if (!M || M.flat || !cur || !M.getSource('nb')) return; const zs = zones();
      const Z = M.getZoom(), mc = Z >= 11.2 ? els.lm.filter(l => l.art).map(l => { const p = M.project([l.lon, l.lat]); return monCore(l, p.x, p.y, Z); }) : [];
      if (mc.length) filtered().forEach(r => { const p = M.project([r.lon, r.lat]); mc.push([p.x - 15, p.y - 34, p.x + 15, p.y + 4]); }); /* ao desviar de um monumento, o nome também não cai sobre um pino */
      const nb = els.bl.filter(h => { const p = M.project([h.lon, h.lat]), w = nbSize(h.name, h.n) / 2; h.dy = 0;
        for (const dy of [0, 24, -34, 48, 72, -60, 98]) { const b = [p.x - w, p.y + 4 + dy, p.x + w, p.y + 34 + dy]; if (!mc.some(z => z[0] < b[2] && z[2] > b[0] && z[1] < b[3] && z[3] > b[1])) { h.dy = dy; break; } }
        return !hit([p.x - w, p.y + 4 + h.dy, p.x + w, p.y + 34 + h.dy], zs); });
      const kn = nb.map(h => h.id + h.n + (h.id === st.hood) + h.dy).join();
      if (force || kn !== GL.nbKey) { GL.nbKey = kn; M.getSource('nb').setData(FC(nb.map(h => { if (!h.dy) return h; const p = M.project([h.lon, h.lat]), q = M.unproject([p.x, p.y + h.dy]); return {id: h.id, name: h.name, n: h.n, pr: h.pr, lon: q.lng, lat: q.lat}; }).map(h => pt(h, {id: h.id, img: `nb|${h.name}|${h.n || 0}|${h.id === st.hood ? 1 : 0}`, k: h.id === st.hood ? 0 : h.n ? 1 : 2 + (h.pr ? 0 : 1)})))); }
      const lm = els.lm.filter(l => { const p = M.project([l.lon, l.lat]); return !hit([p.x - 8, p.y - 11, p.x + lmSize(l.name), p.y + 11], zs); });
      const kl = lm.map(l => l.name).join();
      if (force || kl !== GL.lmKey) { GL.lmKey = kl; M.getSource('lmk').setData(FC(lm.map((l, i) => pt(l, {img: `lm|${l.name}`, k: i})))); }
      /* pinos e grupos que cairiam sob filtros, botões ou nota somem até a câmera sair de cima */
      const ov = (z, b) => z[0] < b[2] && z[2] > b[0] && z[1] < b[3] && z[3] > b[1], stp = root.querySelector('.map-stamp'), zp = zones(true), under = b => zp.some(z => ov(z, b)), hp = [], hc = []; let onStamp = false;
      let sf = []; try { if (M.isSourceLoaded('rs')) sf = M.querySourceFeatures('rs'); } catch (er) {} /* fonte ainda sem blocos */
      sf.forEach(f => { const p = M.project(f.geometry.coordinates), c = f.properties.point_count;
        const b = c ? [p.x - 22, p.y - 22, p.x + 22, p.y + 22] : [p.x - 15, p.y - 34, p.x + 15, p.y + 2]; if (under(b)) (c ? hc : hp).push(c ? f.properties.cluster_id : f.properties.id); else if (stp && !stp.hidden && ov(zones(null, true)[0] || [0, 0, 0, 0], b)) onStamp = true; });
      if (stp) stp.classList.toggle('is-off', onStamp); /* o carimbo é enfeite: sai de cena quando um pino passa por ele */
      const kh = hp.sort().join() + '|' + hc.sort().join();
      if (force || kh !== GL.hKey) { GL.hKey = kh; GL.hp = hp; GL.hc = hc; M.setGlobalStateProperty('hp', hp); M.setGlobalStateProperty('hc', hc); clearTimeout(GL.lt); GL.lt = setTimeout(renderList, 30); } /* estado global: muda só a opacidade, sem refazer o layout dos símbolos */
    }
    function glEvents() {
      M.on('styleimagemissing', e => { if (!M.hasImage(e.id)) try { imgFor(e.id); } catch (er) {} });
      const touch = matchMedia('(hover:none)').matches;
      const rOf = e => { const id = e.features[0].properties.id; return (GL.hp || []).includes(id) ? null : restaurants.find(r => r.id === id); };
      ['rs-pin', 'rsel'].forEach(l => {
        M.on('click', l, e => { e.preventDefault(); const r = rOf(e); if (r) select(r.id, true); });
        M.on('mouseenter', l, e => { M.getCanvas().style.cursor = 'pointer'; const r = rOf(e); if (!r) return; hot(r.id); if (!st.sel && !touch) showCard(r); });
        M.on('mouseleave', l, () => { M.getCanvas().style.cursor = ''; hot(null); hideCard(); });
      });
      M.on('click', 'rs-cl', async e => { e.preventDefault(); const f = e.features[0], src = M.getSource('rs'), id = f.properties.cluster_id, c = f.geometry.coordinates; if ((GL.hc || []).includes(id)) return;
        let z = 99; try { z = await src.getClusterExpansionZoom(id); } catch (er) {}
        if (z <= M.getMaxZoom() - .05) return flyTo({center: c, zoom: z + .25}, 650);
        let leaves = []; try { leaves = await src.getClusterLeaves(id, 50, 0); } catch (er) {}
        showLeaves(c, leaves.map(l => restaurants.find(r => r.id === l.properties.id)).filter(Boolean)); });
      M.on('mouseenter', 'rs-cl', () => { M.getCanvas().style.cursor = 'zoom-in'; });
      M.on('mouseleave', 'rs-cl', () => { M.getCanvas().style.cursor = ''; });
      M.on('click', 'nb', e => { e.preventDefault(); const h = els.bl.find(b => b.id === e.features[0].properties.id); if (h) pickHood(h); });
      M.on('mouseenter', 'nb', () => { M.getCanvas().style.cursor = 'pointer'; });
      M.on('mouseleave', 'nb', () => { M.getCanvas().style.cursor = ''; });
      M.on('click', e => { if (!e.defaultPrevented && card._leaves) hideCard(); });
      if (touch) M.cooperativeGestures.enable();
    }
    /* câmera por cidade: limites na área pintada, zoom mínimo que cobre a tela, zoom máximo pela resolução da arte */
    const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
    function cam() {
      const c = cfg(), a = c.pano, e0 = a ? a.ext : (cur ? cur.idx.E : null); if (!e0) return null;
      const ix = (e0[2] - e0[0]) * .004, iy = (e0[3] - e0[1]) * .004, e = [e0[0] + ix, e0[1] + iy, e0[2] - ix, e0[3] - iy];
      const wx = (e[2] - e[0]) / 360, wy = (merc(e[3]) - merc(e[1])) / (2 * Math.PI);
      let min = Math.log2(Math.max(Wpx / (512 * wx), Hpx / (512 * wy))) + .02;
      const art = a && st.illu ? Math.log2((a.px || 4000) / (512 * (a.ext[2] - a.ext[0]) / 360)) + .3 : 18, max = Math.max(art, min + 1.4);
      /* nenhuma ficha pode ficar sob os filtros (topo), os botões (direita) ou a nota (base): o zoom mínimo garante essa distância da borda da arte */
      const L = Math.log2, q = 512, need = (px, d) => d > 0 ? L(px / (q * d)) : max;
      const m0 = map.getBoundingClientRect(), fl = [...root.querySelectorAll('.map-filters > *:not([hidden])')].reduce((x, el) => Math.max(x, el.getBoundingClientRect().right - m0.left), 0), byW = Wpx / (512 * wx) >= Hpx / (512 * wy);
      inScene().forEach(r => { const sx = (r.lon - e[0]) / (e[2] - e[0]) * Wpx, top = byW && sx - 22 > fl + 8 ? 64 : 122; min = Math.max(min, need(top, (merc(e[3]) - merc(r.lat)) / (2 * Math.PI)), need(44, (merc(r.lat) - merc(e[1])) / (2 * Math.PI)), need(30, (r.lon - e[0]) / 360), need(92, (e[2] - r.lon) / 360)); });
      return {e, min: Math.min(min, max - 1), max};
    }
    function applyCam() {
      if (!M || M.flat || !cur || !cfg().pano && !cur.idx) return; const k = cam(); if (!k) return;
      M.setMaxBounds(null); M.setMinZoom(k.min); M.setMaxZoom(k.max); M.setMaxBounds([[k.e[0], k.e[1]], [k.e[2], k.e[3]]]); zoomBtns(); monSize();
    }
    /* parte do mapa coberta pela lista ou pela folha: o enquadramento desconta essa área */
    function pad() { const m = map.getBoundingClientRect(), s = side.getBoundingClientRect(), p = {top: 56, bottom: 24, left: 24, right: 72};
      if (s.width && s.left < m.right && s.right > m.left && s.top < m.bottom && s.bottom > m.top) { if (s.top > m.top + 40) p.bottom += Math.max(0, m.bottom - s.top); else p.right += Math.max(0, m.right - s.left); }
      if (panel.classList.contains('open') && getComputedStyle(panel).position === 'fixed') p.bottom += Math.max(0, m.bottom - (innerHeight - panel.offsetHeight)); /* folha da ficha no celular: o pino fica na faixa de mapa que sobra acima dela */
      return p; }

    /* ---------- desenho dos elementos HTML sobre o mapa (só quando a câmera muda) ---------- */
    function draw() { if (!raf) raf = requestAnimationFrame(render); }
    const P = (lon, lat) => { const p = M.project([lon, lat]); return [p.x, p.y]; };
    /* posição: sempre maplibregl.Marker (lat/lon como fonte única). Aqui só decidimos o que aparece e os agrupamentos */
    const pin = (el, ll, anchor = 'bottom', off) => { const m = new (M.flat ? FlatMap.Marker : maplibregl.Marker)({element: el, anchor, offset: off || [0, 0]}).setLngLat(ll).addTo(M); el._pin = m; return m; };
    function unpinAll() { [...els.mk.values()].concat(els.cl, els.bl.map(b => b.el), els.lm.map(l => l.el)).forEach(el => el && el._pin && el._pin.remove()); }
    let clKey = '';
    function render() {
      raf = 0; if (!M || !cur) return; const z = M.getZoom(); root.classList.toggle('is-zoomed', z > 14.6);
      ov.dataset.z = z < 12.6 ? 1 : z < 14.4 ? 2 : 3;
      if (!M.flat) { syncLabels(); if (card._r || card._leaves) placeCard(); return; }
      /* agrupamento por proximidade na tela: depende só do zoom, então refaz apenas quando o zoom muda */
      const zsF = zones(), taken = zsF.slice(), vis = filtered(), gs = []; /* áreas de segurança: controles, filtros, legenda, lista e ficha */
      for (const r of vis) { const [sx, sy] = P(r.lon, r.lat); r._sx = sx; r._sy = sy; const g = gs.find(g => Math.hypot(g.x - sx, g.y - sy) < 42); if (g) { g.push(r); g.x = g.reduce((a, q) => a + q._sx, 0) / g.length; g.y = g.reduce((a, q) => a + q._sy, 0) / g.length; } else { const n = [r]; n.x = sx; n.y = sy; gs.push(n); } }
      const shown = new Set(), cls = gs.filter(g => !(g.length === 1 || z > 16.4 || g.some(r => r.id === st.sel)));
      gs.filter(g => !cls.includes(g)).forEach(g => g.forEach(r => shown.add(r.id)));
      const key = cls.map(g => g.map(r => r.id).join(',')).join('|');
      if (key !== clKey) { clKey = key; els.cl.forEach(c => c._pin && c._pin.remove()); els.cl = [];
        for (const g of cls) { const lon = g.reduce((a, r) => a + r.lon, 0) / g.length, lat = g.reduce((a, r) => a + r.lat, 0) / g.length;
          const b = document.createElement('button'); b.type = 'button'; b.className = 'cl'; b.innerHTML = `<span>${g.length}</span>`; b.setAttribute('aria-label', `${g.length} fichas aqui. Aproximar`); b._ll = [lon, lat];
          b.onclick = e => { e.stopPropagation(); flyTo({center: [lon, lat], zoom: Math.min(17, M.getZoom() + 1.6)}, 700); };
          pin(b, [lon, lat], 'center'); els.cl.push(b); } }
      for (const c of els.cl) { const [x, y] = P(c._ll[0], c._ll[1]); taken.push([x - 26, y - 26, x + 26, y + 26]); }
      for (const [id, el] of els.mk) { const r = el._r, s = shown.has(id) && (id === st.sel || !zsF.some(q => q[0] < r._sx + 15 && q[2] > r._sx - 15 && q[1] < r._sy + 2 && q[3] > r._sy - 34)); el.hidden = !s; if (s) taken.push([r._sx - 20, r._sy - 50, r._sx + 20, r._sy]); }
      /* bairros: prioridade para o selecionado e os que têm fichas; nada sobreposto, nem ao corpo dos monumentos (desloca o rótulo, nunca o ponto) */
      if (z >= 11.2) for (const l of els.lm) if (l.art) { const [x, y] = P(l.lon, l.lat); taken.push(monCore(l, x, y, z)); }
      for (const b of els.bl) { const [sx, sy] = P(b.lon, b.lat); const w = b.w || (b.w = b.el.offsetWidth || 90); b._sx = sx; b._sy = sy; b.off = sx < w / 2 || sx > Wpx - 60 - w / 2 || sy < 66 || sy > Hpx - 30 || (z < 11.6 && !b.n && !b.el.classList.contains('is-on')); }
      const on = b => b.el.classList.contains('is-on');
      els.bl.filter(b => !b.off).sort((p, q) => (on(q) - on(p)) || ((q.n || 0) - (p.n || 0)) || ((q.pr || 0) - (p.pr || 0))).forEach(b => { b.off = true; for (const dy of [0, 24, -34, 48, 72, -60, 98]) { const y = b._sy + dy, r = [b._sx - b.w / 2 - 4, y - 16, b._sx + b.w / 2 + 4, y + 16]; if (!taken.some(q => q[0] < r[2] && q[2] > r[0] && q[1] < r[3] && q[3] > r[1])) { if (b.dy !== dy) { b.dy = dy; b.el._pin.setOffset([0, dy]); } b.off = false; taken.push(r); break; } } });
      for (const b of els.bl) b.el.classList.toggle('is-off', b.off);
      /* marcos: só com espaço livre, longe dos controles */
      for (const l of els.lm.filter(l => l.art).concat(els.lm.filter(l => !l.art))) { const [sx, sy] = P(l.lon, l.lat); let bx, show;
        if (l.art) { const s = clamp(monPx(l.art, l.lat, z), 30, 1400); l.el.style.setProperty('--s', s + 'px'); bx = [sx - s / 2, sy - s / 2, sx + s / 2, sy + s / 2]; const base = [sx - 16, sy - 24, sx + 16, sy + 8];
          show = z >= 11.2 && bx[2] > 0 && bx[0] < Wpx && bx[3] > 0 && bx[1] < Hpx && !zsF.some(q => q[0] < base[2] && q[2] > base[0] && q[1] < base[3] && q[3] > base[1]); /* monumento é arte: fica sob pinos e nomes, só some sob os controles */
          if (show && !l.img.src) l.img.src = l.img.dataset.src; l.el.classList.toggle('is-off', !show); continue; }
        const w = l.w || (l.w = l.el.offsetWidth || 110); bx = [sx - 6, sy - 12, sx + w + 2, sy + 12]; show = z >= 12.4 && bx[0] > 4 && bx[2] < Wpx - 66 && bx[1] > 56 && bx[3] < Hpx - 40 && !taken.some(q => q[0] < bx[2] && q[2] > bx[0] && q[1] < bx[3] && q[3] > bx[1]); if (show) taken.push(bx); l.el.classList.toggle('is-off', !show); }
      if (card._r) placeCard();
    }

    /* ---------- filtros e lista sincronizada ---------- */
    const inScene = () => restaurants.filter(r => r.city === st.dest);
    function filtered() {
      const f = st.f; return inScene().filter(r => (!f.c || r.cuisine === f.c) && (!f.p || r.price == f.p) && (!f.o || r.occ.includes(f.o)));
    }
    function counts() {
      const base = inScene(), f = st.f;
      root.querySelectorAll('.mf').forEach(sel => { const k = sel.dataset.f, o2 = Object.assign({}, f, {[k]: ''});
        const pool = base.filter(r => (!o2.c || r.cuisine === o2.c) && (!o2.p || r.price == o2.p) && (!o2.o || r.occ.includes(o2.o)));
        [...sel.options].forEach(o => { o.dataset.n = !o.value ? pool.length : pool.filter(r => k === 'c' ? r.cuisine === o.value : k === 'p' ? r.price == o.value : r.occ.includes(o.value)).length; }); });
    }
    const fOn = () => !!(st.f.c || st.f.p || st.f.o);
    function hoodCounts() { const fl = filtered(); els.bl.forEach(h => { const n = fl.filter(r => r.hood === h.id || r.hood === h.name).length; if (!h.el) { h.n = n; return; } if (n === h.n && h.el.dataset.f === String(fOn())) return; h.n = n; h.el.dataset.f = fOn(); h.el.innerHTML = `${esc(h.name)}${n ? `<b>${n}</b>` : ''}`; h.el.setAttribute('aria-label', `Bairro ${h.name}${n ? `, ${n} ${n === 1 ? 'ficha' : 'fichas'}${fOn() ? ' com esses filtros' : ''}` : ''}. Aproximar`); h.w = 0; }); }
    function keepNote() { const k = root.querySelector('.mf-keep'); k.hidden = !(st.kept && fOn()); }
    root.querySelector('.mf-keep').addEventListener('click', e => { const b = e.target.closest('[data-keep]'); if (!b) return; st.kept = false; if (b.dataset.keep === 'clear') setF({c: '', p: '', o: ''}); else keepNote(); });
    function setF(f) { Object.assign(st.f, f); root.querySelectorAll('.mf').forEach(sel => { if (sel.value !== st.f[sel.dataset.f]) { sel.value = st.f[sel.dataset.f]; sel.dispatchEvent(new Event('change', {bubbles: true})); } }); if (st.sel && !filtered().some(r => r.id === st.sel)) closePanel(); hideCard(); syncRS(); draw(); seeF(); renderList(); }
    function seeF() { /* filtro cujo resultado está todo fora da tela: leva a câmera até ele */
      if (!M || M.flat || !fOn() || root.classList.contains('no-map')) return; const rs = filtered(), b = M.getBounds(); if (!rs.length || rs.some(r => b.contains([r.lon, r.lat]))) return;
      const lo = rs.map(r => r.lon), la = rs.map(r => r.lat), c = M.cameraForBounds([[Math.min(...lo), Math.min(...la)], [Math.max(...lo), Math.max(...la)]], {padding: {top: 80, bottom: 50, left: 40, right: pad().right + 40}});
      if (c) flyTo({center: c.center, zoom: clamp(c.zoom, M.getMinZoom(), M.getMaxZoom() - .6)}, 800); }
    function renderList() {
      counts(); hoodCounts(); keepNote();
      const d = destinations.find(x => x.id === st.dest), all = filtered(); let rows = all, sub;
      if (M && cur && !root.classList.contains('no-map')) { const b = M.getBounds(); const hid = M.flat ? [] : GL.hp || [], inView = all.filter(r => b.contains([r.lon, r.lat]) && (!hid.includes(r.id) || r.id === st.sel)); if (inView.length < all.length) { rows = inView; sub = `${inView.length} de ${all.length} nesta área do mapa`; } }
      const hn = st.hood ? (els.bl.find(b => b.id === st.hood) || {}).name : '';
      $('.side__head h3').textContent = hn || d.city;
      { const u = new URLSearchParams(); u.set('cidade', st.dest); if (st.f.c) u.set('c', st.f.c); if (st.f.p) u.set('p', st.f.p); if (st.f.o) u.set('o', st.f.o); if (st.hood && els.bl.find(b => b.id === st.hood && hoods.some(h => h.id === b.id))) u.set('h', st.hood); $('.side__list-link').href = 'explorar.html?' + u; }
      $('.side__head p').textContent = !inScene().length ? ((destinations.find(x => x.id === st.dest) || {}).kind === 'pais' ? 'Curadoria pendente' : 'Curadoria em breve') : sub || (all.length ? `${all.length} ${all.length > 1 ? 'fichas modelo' : 'ficha modelo'} ${st.f.c || st.f.p || st.f.o ? 'com esses filtros' : 'neste destino'}` : 'Nenhuma ficha com esses filtros');
      if (!rows.length) { list.innerHTML = `<li class="side__empty">${all.length ? 'Nada nesta área. Afaste o mapa ou escolha um bairro.' : (inScene().length ? 'Nenhuma ficha com esses filtros.<button type="button" class="btn btn--sm btn--ghost" data-clear-f>Limpar filtros</button>' : 'As indicações deste destino entram quando a Vic enviar a lista.' + (fOn() ? '<button type="button" class="btn btn--sm btn--ghost" data-clear-f>Limpar filtros</button>' : ''))}</li>`; return; }
      list.innerHTML = rows.map(r => `<li><button type="button" data-id="${r.id}" class="${r.id === st.sel ? 'is-active' : ''}"><img src="${img(r.img)}" alt="" loading="lazy" width="64" height="64"><span><b>${esc(r.name)}</b><span>${esc(hoodName(r))} · ${esc(cuisineName(r.cuisine))}</span><em>${priceTxt(r.price)} · Ficha modelo</em></span><i aria-hidden="true">${ICON.r}</i></button></li>`).join('');
    }
    const hot = id => { if (M && !M.flat && GL.hot !== id) { GL.hot = id; syncRS(); } els.mk.forEach((el, k) => el.classList.toggle('is-hot', k === id)); list.querySelectorAll('button[data-id]').forEach(x => x.classList.toggle('is-hot', x.dataset.id === id)); };
    list.addEventListener('click', e => { if (e.target.closest('[data-clear-f]')) return setF({c: '', p: '', o: ''}); const b = e.target.closest('button[data-id]'); if (b) select(b.dataset.id, true); });
    list.addEventListener('pointerover', e => { const b = e.target.closest('button[data-id]'); hot(b ? b.dataset.id : null); });
    list.addEventListener('pointerleave', () => hot(null));
    root.querySelectorAll('.mf').forEach(s => s.addEventListener('change', () => { if (st.f[s.dataset.f] === s.value) return; st.f[s.dataset.f] = s.value; st.kept = false; if (st.sel && !filtered().some(r => r.id === st.sel)) closePanel(); hideCard(); syncRS(); draw(); seeF(); renderList(); }));

    /* ---------- cartão flutuante com foto (passar o mouse ou focar um marcador) ---------- */
    function showCard(r) {
      card._leaves = null; card.classList.remove('mcard--list');
      card._r = r; card.innerHTML = `<img src="${img(r.img)}" alt="" width="84" height="84"><span><em>Ficha modelo</em><b>${esc(r.name)}</b><span>${esc(hoodName(r))} · ${esc(cuisineName(r.cuisine))} · ${priceTxt(r.price)}</span></span>`;
      card.hidden = false; placeCard(); requestAnimationFrame(() => card.classList.add('on'));
    }
    function hideCard() { card.classList.remove('on', 'mcard--list'); card._r = null; card._leaves = null; card.hidden = true; card.setAttribute('aria-hidden', 'true'); }
    /* vários lugares no mesmo ponto (sem zoom para separar): lista curta presa ao grupo */
    function showLeaves(c, rs) {
      if (!rs.length) return; card._r = null; card._leaves = {lon: c[0], lat: c[1]}; card.classList.add('mcard--list'); card.removeAttribute('aria-hidden');
      card.innerHTML = `<p>${rs.length} fichas neste ponto</p>` + rs.map(r => `<button type="button" data-id="${r.id}"><img src="${img(r.img)}" alt="" width="40" height="40"><span><b>${esc(r.name)}</b><span>${esc(cuisineName(r.cuisine))} · ${priceTxt(r.price)}</span></span></button>`).join('');
      card.hidden = false; placeCard(); requestAnimationFrame(() => card.classList.add('on'));
    }
    card.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) { hideCard(); select(b.dataset.id, true); } });
    function placeCard() {
      const a = card._r || card._leaves; if (!a || !M) return; let sx = a._sx, sy = a._sy; if (!M.flat || sx == null) { const p = M.project([a.lon, a.lat]); sx = p.x; sy = p.y; }
      const w = card.offsetWidth || 280, h = card.offsetHeight || 100, top = card._r ? 62 : 30, zs = zones(), lim = {l: 8, t: 8, r: Wpx - 8, b: Hpx - 8};
      zs.forEach(z => { if (z[0] > Wpx * .6 && z[1] < Hpx * .6) lim.r = Math.min(lim.r, z[0]); });
      let y = sy - top - h; if (y < lim.t + 52) y = sy + 14; y = clamp(y, lim.t, lim.b - h);
      card.style.transform = `translate(${clamp(sx - w / 2, lim.l, Math.max(lim.l, lim.r - w))}px,${y}px)`;
    }

    /* ---------- painel editorial ---------- */
    function select(id, fly) {
      const r = restaurants.find(x => x.id === id); if (!r) return; st.sel = id; hideCard();
      els.mk.forEach((el, k) => { el.classList.toggle('is-active', k === id); el.classList.toggle('is-dim', k !== id); });
      syncRS();
      const pend = t => `<span class="pending">${t}</span>`;
      panel.innerHTML = `<div class="panel__img"><img src="${img(r.img)}" alt="${r.img.startsWith('tile-') ? '' : 'Foto do perfil da Vic usada como demonstração'}"><button type="button" class="panel__close" aria-label="Fechar ficha rápida">×</button></div>
<div class="panel__body"><span class="demo-tag">Ficha modelo · aguarda confirmação da Vic</span><h3>${esc(r.name)}</h3>
<dl class="kv"><dt>Onde</dt><dd>${esc(hoodName(r))}, ${esc((destinations.find(d => d.id === r.city) || {}).city || '')}</dd><dt>Cozinha</dt><dd>${esc(cuisineName(r.cuisine))}</dd><dt>Preço</dt><dd>${priceTxt(r.price)} <span class="small">(a confirmar)</span></dd><dt>Ocasião</dt><dd>${r.occ.map(occName).join(', ')}</dd></dl>
<div class="vic-says"><b>A Vic diz</b>${r.comment ? esc(r.comment) : pend('O comentário dela entra aqui, com as palavras dela.')}</div>
<div class="vic-says"><b>O que pedir</b>${r.order ? esc(r.order) : pend('Prato indicado pela Vic, a preencher.')}</div>
${r.partner ? `<div class="vic-says" style="background:#e3efe7"><b style="color:#1d5a3a">Parceiro · conteúdo comercial</b>Exemplo de como uma parceria aparece, separada da indicação editorial.</div>` : ''}
<div class="panel__actions">${window.saveBtn ? window.saveBtn(r.id) : ''}<button type="button" class="btn btn--sm btn--green" data-route="${r.id}">Pôr no roteiro</button></div><div class="panel__actions"><a class="btn btn--sm" href="ficha.html#${r.id}">Abrir ficha completa</a><a class="btn btn--sm btn--ghost" href="${route(r)}" target="_blank" rel="noopener">Ver rota</a><a class="btn btn--sm btn--ghost" href="${r.reel || IG}" target="_blank" rel="noopener">${r.reel ? 'Ver o Reel' : 'Reels no Instagram'}</a></div></div>`;
      panel.classList.add('open'); if (fly && M) flyTo({center: [r.lon, r.lat], zoom: M.flat ? Math.max(M.getZoom(), 15.4) : clamp(M.getZoom() + .8, M.getMinZoom(), M.getMaxZoom() - .4)}, 900); /* depois de abrir: o enquadramento conta com a folha */
      panel.querySelector('.panel__close').onclick = closePanel; renderList(); window.UI && window.UI.sync();
      if (G()) G().from(panel.querySelectorAll('.panel__body > *'), {y: 12, opacity: 0, duration: .4, stagger: .04, ease: 'ce', delay: .1});
      setTimeout(() => panel.querySelector('.panel__close').focus({preventScroll: true}), 30);
      draw();
    }
    function closePanel() { panel.classList.remove('open'); const was = st.sel; st.sel = null; syncRS(); els.mk.forEach(el => el.classList.remove('is-active', 'is-dim')); renderList(); const m = els.mk.get(was); if (m && !m.hidden) m.focus({preventScroll: true}); draw(); }

    /* ---------- bairros ---------- */
    function pickHood(b) {
      if (!b || !M) return;
      st.hood = st.hood === b.id ? null : b.id;
      els.bl.forEach(x => x.el && x.el.classList.toggle('is-on', x.id === st.hood)); syncLabels(true);
      M.getSource('hl').setData(st.hood ? circle(b.lon, b.lat, b.r) : FC([]));
      if (st.hood) { flyTo({center: [b.lon, b.lat], zoom: b.zoom - (mob() ? .5 : 0)}, 1000); els.mk.forEach(el => { el.classList.remove('mk-pop'); if (el._r.hood === b.id || el._r.hood === b.name) { void el.offsetWidth; el.classList.add('mk-pop'); } }); }
      else flyTo(homeCam(), 900);
      renderList();
    }

    /* ---------- câmera ---------- */
    function flyTo(o, dur = 900) { if (!M) return; if (!M.flat && o.center && !o.offset) { const q = pad(); o = Object.assign({offset: [(q.left - q.right) / 2, (q.top - q.bottom) / 2]}, o); } /* deslocamento, não padding: o padding mudaria o limite da câmera e mostraria a borda da arte */ if (RM.matches) M.jumpTo(o); else M.flyTo(Object.assign({duration: dur, curve: 1.3, essential: true}, o)); }

    /* ---------- cidade: troca dados, rótulos e marcadores de uma vez, sem quadro vazio ---------- */
    function build(id, data) {
      const d = destinations.find(x => x.id === id), c = CITY[id] || {};
      cur = data; cur.dest = id; shownId = id; attrib(false); st.hood = null; st.sel = null; panel.classList.remove('open'); hideCard(); soonEl.hidden = true; root.classList.remove('is-soon'); M.setMinZoom(10.2);
      M.getSource('base').setData(data.base); M.getSource('hl').setData(FC([]));
      ['minor', 'bld'].forEach(s => M.getSource(s).setData(FC([])));
      ['m', 'b'].forEach(k => { const f = []; data.got[k].forEach(v => { if (v) f.push(...v); }); if (f.length) M.getSource(k === 'm' ? 'minor' : 'bld').setData(FC(f)); });
      /* com arte do Blender a câmera fica dentro do retângulo pintado: a borda da ilustração nunca aparece */
      if (M.flat) { const E = c.pano ? c.pano.ext : data.idx.E; M.setMaxBounds([[E[0], E[1]], [E[2], E[3]]]); if (M.setMaxZoom) M.setMaxZoom(c.pano ? Math.max(Math.log2(c.pano.px / (512 * (E[2] - E[0]) / 360)) + .3, M.getMinZoom() + 1.4) : 18.2); } /* mesmo teto da versão WebGL: além disso a arte só amplia e borra */ else applyCam();
      if (M.getLayer('pano')) M.removeLayer('pano'); if (M.getSource('pano')) M.removeSource('pano');
      addPano(c);
      $('[data-a=illu]').hidden = !c.pano;
      if (d.status === 'em-breve') { soonEl.innerHTML = soonHTML(d, false, d.city); soonEl.hidden = false; root.classList.add('is-soon'); }
      /* camada HTML */
      unpinAll(); ov.innerHTML = ''; els = {mk: new Map(), cl: [], bl: [], lm: []}; clKey = '';
      const nb = id === 'rio' ? hoods.map(h => ({id: h.id, name: h.name, lon: h.lon, lat: h.lat, zoom: 12.2 + Math.log2(h.z), r: 3400 / h.z, pr: ['centro', 'copacabana', 'barra', 'ipanema', 'botafogo', 'tijuca', 'niteroi'].includes(h.id) ? 1 : 0}))
        : (c.nb || []).map(([name, lon, lat]) => ({id: name, name, lon, lat, zoom: 14.6, r: 650, pr: 0}));
      if (!M.flat) { nb.forEach(h => { h.n = inScene().filter(r => r.hood === h.id || r.hood === h.name).length; els.bl.push(h); }); (c.lm || []).forEach(([name, lon, lat, art]) => els.lm.push({name, lon, lat, art})); hoodCounts(); loadMons(id); }
      else nb.forEach(h => { const n = inScene().filter(r => r.hood === h.id || r.hood === h.name).length; const b = document.createElement('button'); b.type = 'button'; b.className = 'bl'; b.innerHTML = `${esc(h.name)}${n ? `<b>${n}</b>` : ''}`; b.setAttribute('aria-label', `Bairro ${h.name}${n ? `, ${n} ${n === 1 ? 'ficha' : 'fichas'}` : ''}. Aproximar`); Object.assign(h, {el: b, n}); b.onclick = e => { e.stopPropagation(); pickHood(h); }; pin(b, [h.lon, h.lat], 'center'); h.dy = 0; els.bl.push(h); });
      /* marcos: os que têm ilustração viram vinheta pintada no ponto exato, crescendo com o zoom */
      if (M.flat) (c.lm || []).forEach(([name, lon, lat, art]) => { const el = document.createElement('span'); el.className = 'lm-label' + (art ? ' lm-art' : ''); el.innerHTML = art ? `<img alt="" decoding="async" data-src="assets/art/mon/${art}.webp"><span><i></i>${esc(name)}</span>` : `<i></i>${esc(name)}`; el.setAttribute('aria-hidden', 'true'); if (art) pin(el, [lon, lat], 'bottom'); else pin(el, [lon, lat], 'left', [-3.5, 3]); /* o ponto do marco fica na coordenada, como no WebGL */ el._pin.getElement().style.zIndex = 0; els.lm.push({el, lon, lat, art, img: el.querySelector('img')}); });
      if (M.flat) inScene().forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mk'; b._r = r; b.innerHTML = picto(r.cuisine, r.partner); b.setAttribute('aria-label', `${r.name}, ${cuisineName(r.cuisine)}, ${hoodName(r)}. Ficha modelo`); b.style.setProperty('--d', i * 40 + 'ms');
        b.onclick = e => { e.stopPropagation(); select(r.id, true); };
        const enter = () => { hot(r.id); if (!st.sel && matchMedia('(hover:hover)').matches) showCard(r); };
        b.onmouseenter = enter; b.onfocus = () => { hot(r.id); if (!st.sel) showCard(r); }; b.onmouseleave = b.onblur = () => { hot(null); hideCard(); };
        pin(b, [r.lon, r.lat], 'bottom'); els.mk.set(r.id, b); });
      noteTxt = c.pano && st.illu ? (c.pano.note || 'Panorama pintado à mão sobre o mapa real. Aproxime para ver as ruas.') : 'Mapa desenhado a partir de dados geográficos reais.'; note.textContent = noteTxt;
      stampEl.innerHTML = window.SEAL.city(d);
      root.querySelectorAll('.dest-tab').forEach(t => { const on = t.dataset.id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) { centerTab(t); const sp = t.querySelector('.bp__stamp'); if (!sp.innerHTML) sp.innerHTML = window.SEAL.mark ? `<svg viewBox="0 0 40 40">${window.SEAL.mark('#fff', 1, 1, 38)}</svg>` : ''; } });
      $('.bp-now__city').textContent = d.city === d.country ? d.country : `${d.city}, ${d.country}`;
      map.setAttribute('aria-label', `Mapa de ${d.city}. Setas movem, mais e menos aproximam, zero volta ao início.`);
      try { sessionStorage.setItem('ce-atlas-dest', id); } catch (e) {}
      if (globeAPI) globeAPI.mark();
      ambStart(id, data);
      GL.nbKey = GL.lmKey = ''; syncRS(); render(); renderList(); syncLabels(true);
    }
    /* ---------- motion ambiental discreto: barcos em rotas validadas contra os polígonos de água, táxis sobre vias reais, bondinho no cabo real. Tudo preso a lat/lon, pausa fora da tela e some com movimento reduzido ---------- */
    const AMB = {"rio":[[[-43.165,-22.935],[-43.15028,-22.92519],[-43.14967,-22.92467],[-43.14,-22.915]],[[-43.17,-22.985],[-43.16012,-22.97512],[-43.15165,-22.96681],[-43.15126,-22.96617],[-43.15067,-22.96579],[-43.15015,-22.96534]],[[-43.16804,-22.90011],[-43.14014,-22.89502],[-43.125,-22.893]]],"niteroi":[[[-43.16,-22.898],[-43.13998,-22.895],[-43.128,-22.893]]],"nova-york":[[[-74.02,40.705],[-74.01803,40.73941],[-74.01779,40.74103],[-74.012,40.77]],[[-74.04,40.69],[-74.028,40.697],[-74.017,40.694]]],"paris":[[[2.38623,48.89194],[2.38557,48.89144],[2.37162,48.88449],[2.36335,48.87489],[2.36317,48.87439],[2.36321,48.8741],[2.36332,48.8739],[2.37229,48.86229],[2.37254,48.86146],[2.37255,48.86101],[2.37228,48.86008],[2.36862,48.85194],[2.36787,48.8508],[2.36634,48.84728],[2.3657,48.8469],[2.36438,48.84629]]],"londres":[[[-0.12495,51.49],[-0.12396,51.49166],[-0.12314,51.49344],[-0.12263,51.49536],[-0.1221,51.49929],[-0.12143,51.50321],[-0.121,51.50515],[-0.11991,51.50678],[-0.11839,51.50806],[-0.11658,51.50886],[-0.11466,51.50936],[-0.11269,51.50964],[-0.11071,51.5098],[-0.10872,51.50988],[-0.10475,51.50987],[-0.10077,51.50974],[-0.09879,51.50962],[-0.09681,51.50941],[-0.09486,51.50907],[-0.09293,51.50859],[-0.09097,51.50827],[-0.089,51.50802],[-0.08504,51.50765],[-0.08111,51.50706],[-0.07918,51.50658],[-0.07343,51.50499],[-0.06973,51.50356],[-0.06589,51.50251],[-0.06395,51.50213],[-0.06198,51.50184],[-0.06,51.5017]]],"buenos-aires":[[[-58.345,-34.585],[-58.33999,-34.60503],[-58.337,-34.62]]],"roma":[[[12.47072,41.915],[12.47104,41.9134],[12.47212,41.91032],[12.47289,41.90889],[12.4739,41.9076],[12.47435,41.90608],[12.47398,41.90453],[12.47287,41.90335],[12.47138,41.90269],[12.4698,41.90227],[12.46818,41.90205],[12.46656,41.90191],[12.46498,41.90157],[12.46373,41.90055],[12.46369,41.89899],[12.46464,41.89767],[12.46567,41.8964],[12.46951,41.89335],[12.47216,41.89147],[12.47689,41.89018],[12.47839,41.88954],[12.47963,41.88851],[12.47926,41.88696],[12.47816,41.88575],[12.47695,41.88464],[12.47565,41.88366],[12.47164,41.88084],[12.47057,41.87963],[12.46995,41.87814],[12.4701,41.87655],[12.47065,41.87501],[12.47192,41.872]]],"firenze":[[[11.275,43.76462],[11.27188,43.76463],[11.27084,43.76473],[11.26981,43.76486],[11.26776,43.76524],[11.26677,43.76555],[11.26574,43.76573],[11.26159,43.76607],[11.25951,43.76613],[11.25848,43.76624],[11.25745,43.76643],[11.2545,43.76744],[11.25158,43.76856],[11.24485,43.77135],[11.24285,43.77191],[11.23899,43.77349],[11.23701,43.77414],[11.235,43.77467]]],"rio_cable":[[-43.165,-22.955],[-43.1612,-22.9522],[-43.1566,-22.9488]]};
    const TAXI = {rio: '#F2C230', 'nova-york': '#F2C230', londres: '#2A2A2A', paris: '#F5F1E6', roma: '#F5F1E6', firenze: '#F5F1E6', 'buenos-aires': '#F2C230', niteroi: '#F2C230'};
    let amb = [], ambRaf = 0, ambT = 0;
    if (!RM.matches) { const cl = document.createElement('div'); cl.className = 'amb-clouds'; cl.setAttribute('aria-hidden', 'true'); cl.innerHTML = '<i></i><i></i><i></i>'; wrap.after(cl); }
    function ambStop() { cancelAnimationFrame(ambRaf); ambRaf = 0; amb.forEach(a => a.el._pin && a.el._pin.remove()); amb = []; }
    function ambStart(id, data) {
      ambStop(); if (RM.matches || !M) return;
      const mk = (cls, path, v, col) => { const cum = [0]; for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const len = cum[cum.length - 1]; if (!len) return;
        const el = document.createElement('i'); el.className = 'amb ' + cls; el.setAttribute('aria-hidden', 'true'); if (col) el.style.setProperty('--c', col); pin(el, path[0], 'center'); el._pin.getElement().style.zIndex = 0; amb.push({el, path, cum, len, v, t: Math.random() * len, dir: 1}); };
      (AMB[id] || []).forEach(p => mk('amb-boat', p, 1.1e-6));
      if (id === 'rio') mk('amb-cable', AMB.rio_cable, 1.6e-6);
      const h = (CITY[id] || {}).home; if (h && data && data.base) {
        const roads = data.base.features.filter(f => f.properties.l === 'road' && f.properties.c <= 1 && f.geometry.type === 'LineString' && f.geometry.coordinates.length > 4 && f.geometry.coordinates.some(([x, y]) => Math.abs(x - h[0]) < .02 && Math.abs(y - h[1]) < .015));
        for (let i = 0; i < Math.min(6, roads.length); i++) mk('amb-taxi', roads[(i * 7919) % roads.length].geometry.coordinates, 2.4e-6, TAXI[id]);
      }
      let last = 0;
      const tick = now => { ambRaf = requestAnimationFrame(tick); const dt = Math.min(64, now - (last || now)); if (now - last < 33) return; last = now; if (!visible || !M) return;
        const z = M.getZoom(), show = z > 12 && z < 17.2;
        for (const a of amb) { a.el.classList.toggle('is-off', !show); if (!show) continue;
          a.t += dt * a.v * a.dir; if (a.t > a.len) { a.t = a.len; a.dir = -1; } if (a.t < 0) { a.t = 0; a.dir = 1; }
          let i = 1; while (i < a.cum.length - 1 && a.cum[i] < a.t) i++; const k = (a.t - a.cum[i - 1]) / ((a.cum[i] - a.cum[i - 1]) || 1), p0 = a.path[i - 1], p1 = a.path[i];
          const ll = [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k]; a.el._pin.setLngLat(ll);
          const q0 = M.project(p0), q1 = M.project(p1); let ang = Math.atan2(q1.y - q0.y, q1.x - q0.x) * 57.3; if (a.dir < 0) ang += 180; a.el.style.setProperty('--r', ang.toFixed(1) + 'deg'); } };
      ambRaf = requestAnimationFrame(tick);
    }
    /* arte pintada georreferenciada: imagem presa aos cantos lon/lat do retângulo Mercator em que foi renderizada */
    const panoOp = () => st.illu ? 1 : 0;
    function addPano(c) {
      if (!c.pano) return; const [w, s, e, n] = c.pano.ext;
      M.addSource('pano', {type: 'image', url: c.pano.src, coordinates: [[w, n], [e, n], [e, s], [w, s]]});
      M.addLayer({id: 'pano', type: 'raster', source: 'pano', paint: {'raster-opacity': panoOp(c), 'raster-fade-duration': 0, 'raster-resampling': 'linear'}}, 'hl-f');
    }
    const soonHTML = (d, pais, name) => `<p class="soon__eyebrow">${pais ? 'País visitado pela Vic' : 'Destino visitado pela Vic'} · ${esc(d.country)}</p><h3>${esc(name)}</h3><p class="soon__blurb">${esc(d.blurb.replace(/\s*Cidades? a confirmar[^.]*\./i, ''))}</p>
<p class="soon__status"><span class="soon__dot" aria-hidden="true"></span>${pais ? 'Curadoria pendente. A Vic ainda vai confirmar as cidades e as indicações deste país.' : 'Curadoria em breve. As indicações entram aqui quando a Vic fechar a lista.'}</p>
<a class="btn btn--sm btn--ghost" href="${IG}" target="_blank" rel="noopener">Ver os destaques no Instagram</a>`;
    /* destino sem curadoria: mapa de localização real (Natural Earth), carimbo próprio e aviso editorial. Nada do destino anterior fica na tela */
    let shownId = null, WORLD = null;
    const soonEl = Object.assign(document.createElement('section'), {className: 'soon', hidden: true}); soonEl.setAttribute('aria-live', 'polite'); map.appendChild(soonEl);
    const world = () => WORLD || (WORLD = FC((window.LAND || []).map(r => ({type: 'Feature', properties: {l: 'land'}, geometry: {type: 'Polygon', coordinates: [r]}}))));
    const attrib = nat => { const a = root.querySelector('.maplibregl-ctrl-attrib-inner'); if (a) a.innerHTML = nat ? '<a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a>' : '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps</a>'; };
    function soon(id) {
      const d = destinations.find(x => x.id === id), pais = d.kind === 'pais', name = pais ? d.country : d.city;
      ambStop(); unpinAll(); ov.innerHTML = ''; els = {mk: new Map(), cl: [], bl: [], lm: []}; clKey = ''; cur = null; shownId = id; st.hood = null; st.sel = null; panel.classList.remove('open'); hideCard();
      M.setMaxBounds(null); M.setMinZoom(2);
      ['minor', 'bld', 'hl'].forEach(k => M.getSource(k).setData(FC([]))); M.getSource('base').setData(world());
      if (M.getLayer('pano')) M.removeLayer('pano'); if (M.getSource('pano')) M.removeSource('pano'); $('[data-a=illu]').hidden = !(CITY[id] && CITY[id].pano);
      if (CITY[id] && CITY[id].pano) addPano(CITY[id]);
      const hc = CITY[id] && CITY[id].home; M.jumpTo(hc ? {center: [hc[0], hc[1]], zoom: hc[2] - (mob() ? .9 : 0)} : {center: [d.lon, d.lat], zoom: (pais ? 5 : 6.6) - (mob() ? .7 : 0)});
      /* arte nacional: a câmera fica dentro do retângulo pintado */
      if (CITY[id] && CITY[id].pano) { const e = CITY[id].pano.ext; M.setMaxBounds([[e[0], e[1]], [e[2], e[3]]]); ; const at = root.querySelector('.maplibregl-ctrl-attrib-inner'); if (at) setTimeout(() => { at.innerHTML = '<a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps</a> · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles (Mapzen/AWS)</a>'; }, 0); }
      /* referência: outros destinos da Vic que caem por perto, para dar escala */
      destinations.filter(o => o.id !== id && haversine(o, d) < (pais ? 900 : 450)).forEach(o => { const r = document.createElement('div'); r.className = 'soon-ref'; r.innerHTML = `<i></i>${esc(o.kind === 'pais' ? o.country : o.city)}`; pin(r, [o.lon, o.lat], 'left', [-4, 0]); els.lm.push({el: r}); });
      attrib(true);
      const el = document.createElement('div'); el.className = 'soon-pin'; el.style.setProperty('--dc', d.color); el.innerHTML = `<i></i><b>${esc(name)}</b>`; pin(el, [d.lon, d.lat], 'center'); els.lm.push({el, lon: d.lon, lat: d.lat});
      soonEl.innerHTML = soonHTML(d, pais, name);
      soonEl.hidden = false; root.classList.add('is-soon');
      note.textContent = CITY[id] && CITY[id].pano ? 'Relevo e fronteiras reais, pintados em 3D. O mapa detalhado entra junto com a curadoria.' : 'Mapa de localização (Natural Earth). O mapa detalhado entra junto com a curadoria.';
      stampEl.innerHTML = window.SEAL.city(d);
      root.querySelectorAll('.dest-tab').forEach(t => { const on = t.dataset.id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on) centerTab(t); });
      $('.bp-now__city').textContent = pais ? d.country : `${d.city}, ${d.country}`;
      map.setAttribute('aria-label', `Mapa de localização de ${name}. Curadoria ${pais ? 'pendente' : 'em breve'}.`);
      try { sessionStorage.setItem('ce-atlas-dest', id); } catch (e) {}
      if (globeAPI) globeAPI.mark();
      renderList();
    }
    /* sem WebGL: fica só a lista */
    function noData(id) {
      const d = destinations.find(x => x.id === id);
      note.textContent = 'Cidade visitada pela Vic. O mapa entra quando a lista dela chegar.';
      $('.bp-now__city').textContent = d.city === d.country ? d.country : `${d.city}, ${d.country}`;
      root.querySelectorAll('.dest-tab').forEach(t => { const on = t.dataset.id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      if (M) { cur = null; ov.innerHTML = ''; els = {mk: new Map(), cl: [], bl: [], lm: []}; flyTo({center: [d.lon, d.lat], zoom: 10.2}, 0); }
      renderList();
    }
    const snap = Object.assign(document.createElement('img'), {className: 'map-snap', alt: '', hidden: true}); wrap.after(snap);
    const snapshot = () => new Promise(res => { let done = false; const fin = v => { if (!done) { done = true; res(v); } }; M.once('render', () => { try { fin(M.getCanvas().toDataURL('image/jpeg', .82)); } catch (e) { fin(null); } }); M.triggerRepaint(); setTimeout(() => fin(null), 400); });
    const idle = ms => new Promise(res => { if (!M) return res(); let done = false; const fin = () => { if (!done) { done = true; res(); } }; M.once('idle', fin); setTimeout(fin, ms); });

    /* ---------- troca de destino: o mapa anterior fica na tela até o próximo carregar ---------- */
    function press() { stampEl.classList.remove('press'); void stampEl.offsetWidth; stampEl.classList.add('press'); els.mk.forEach(el => { el.classList.remove('mk-pop'); void el.offsetWidth; el.classList.add('mk-pop'); }); }
    function flightCard(from, to) {
      const km = Math.round(haversine(from, to));
      flight.innerHTML = `<div class="fl-card"><div class="fl-top"><span>Cartão de embarque</span><span>${km.toLocaleString('pt-BR')} km em linha reta</span></div><svg viewBox="0 0 520 170" role="img" aria-label="Voo de ${esc(from.city)} para ${esc(to.city)}, ${km.toLocaleString('pt-BR')} quilômetros"><path id="fl" d="M60 120C170 20 350 20 460 120" fill="none" stroke="#CC432D" stroke-width="2.6" stroke-dasharray="560" stroke-dashoffset="560" stroke-linecap="round"/><path d="M60 120C170 20 350 20 460 120" fill="none" stroke="#202020" stroke-opacity=".14" stroke-width="1.4" stroke-dasharray="2 6"/><circle cx="60" cy="120" r="6" fill="#202020"/><circle cx="460" cy="120" r="6" fill="${to.color}"/><text x="60" y="152" text-anchor="middle" class="fl-code">${esc(from.code)}</text><text x="460" y="152" text-anchor="middle" class="fl-code" fill="${to.color}">${esc(to.code)}</text><g id="pl"><path d="M-12 0h24M0-9l6 9-6 9M-11-5l-4 5 4 5" stroke="#202020" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg><div class="fl-bot"><span>${esc(from.city)}</span><b class="fl-st">Carregando o mapa de ${esc(to.city)}…</b><span>${esc(to.city)}</span></div><button type="button" class="fl-skip">Pular</button></div>`;
      const sk = flight.querySelector('.fl-skip'); sk.onclick = () => { st.skip = true; flight.classList.add('fast'); };
      const c = flight.querySelector('.fl-card'); c.prepend(sky); sky.currentTime = 0; sky.play().catch(() => {});
      flight.classList.add('on');
      const path = flight.querySelector('#fl'), pl = flight.querySelector('#pl'), Lp = path.getTotalLength(), t0 = performance.now(), tk = st.token;
      return new Promise(res => { const tick = now => { if (tk !== st.token) return res(); const t = st.skip ? 1 : Math.min(1, (now - t0) / 1300), e = ease(t); path.style.strokeDashoffset = 560 * (1 - e); const p = path.getPointAtLength(Lp * e), p2 = path.getPointAtLength(Math.min(Lp, Lp * e + 1)); pl.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(p2.y - p.y, p2.x - p.x) * 57.3})`); if (t < 1) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
    }
    function endFlight() { flight.classList.remove('on', 'fast'); setTimeout(() => { if (!flight.classList.contains('on')) { flight.innerHTML = ''; sky.pause(); } }, 320); }
    async function go(id, how = {}) {
      if (id === shownId && id === st.dest) return;
      const from = destinations.find(d => d.id === (shownId || st.dest)), to = destinations.find(d => d.id === id), tk = ++st.token;
      st.dest = id; st.skip = false; panel.classList.remove('open'); hideCard(); st.kept = fOn() && from && from.id !== id;
      if (!M) makeMap();
      if (!M) { fallback(); noData(id); renderList(); if (opts.onChange) opts.onChange(id); return; }
      const c = CITY[id], ready = c && !c.nat ? load(c.data || id) : Promise.resolve(null);
      const anim = shownId && !how.direct && !RM.matches && from && from.id !== id;
      if (anim) { M.easeTo({zoom: M.getZoom() - 1.1, duration: 1300, easing: t => t * t}); await flightCard(from, to); }
      let data; try { data = await ready; await M._ready; } catch (e) { if (tk === st.token) { const s = flight.querySelector('.fl-st'); if (s) s.textContent = 'Não consegui carregar o mapa. Tente de novo.'; note.textContent = 'O mapa deste destino não carregou. A lista ao lado continua valendo.'; setTimeout(endFlight, 1800); } return; }
      if (tk !== st.token) return;
      /* congela o quadro atual por cima enquanto o novo destino é desenhado: nunca aparece tela vazia */
      const shot = shownId ? await snapshot() : null; if (tk !== st.token) return;
      if (shot) { snap.src = shot; snap.hidden = false; snap.classList.add('on'); ov.classList.add('swap'); wrap.classList.add('swap'); }
      M.setMaxBounds(null); M.setMinZoom(2); if (M.setMaxZoom) M.setMaxZoom(18.2); /* guarda: cópia antiga do mapa reserva em cache pode não ter setMaxZoom */
      let h = null;
      if (data) { build(id, data); h = homeCam(); M.jumpTo({center: h.center, zoom: h.zoom - (anim ? .9 : 0)}); } else soon(id);
      await idle(data ? (anim ? 3500 : 2500) : 1200);
      if (tk !== st.token) return;
      snap.classList.remove('on'); ov.classList.remove('swap'); wrap.classList.remove('swap'); setTimeout(() => { if (!snap.classList.contains('on')) { snap.hidden = true; snap.removeAttribute('src'); } }, 450);
      if (anim) { endFlight(); if (h) flyTo(h, 1100); }
      if (data) { press(); setTimeout(chunks, 50); } else { stampEl.classList.remove('press'); void stampEl.offsetWidth; stampEl.classList.add('press'); }
      if (opts.onChange) opts.onChange(id);
    }
    const step = dir => { const sc = destinations, i = sc.findIndex(d => d.id === st.dest); go(sc[(i + dir + sc.length) % sc.length].id); };
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => step(+b.dataset.go));
    const rail = $('.dest-rail');
    function centerTab(t) { const r = rail.getBoundingClientRect(), b = t.getBoundingClientRect(), x = rail.scrollLeft + (b.left - r.left) - (r.width - b.width) / 2; rail.scrollTo({left: Math.max(0, x), behavior: RM.matches ? 'auto' : 'smooth'}); }
    /* arraste, inércia, encaixe, roda, setas e degradês: CE_RAIL (site.js) */
    rail.addEventListener('click', e => { const t = e.target.closest('.dest-tab'); if (t) go(t.dataset.id); });
    rail.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); const tabs = [...rail.querySelectorAll('.dest-tab')], i = tabs.indexOf(document.activeElement), n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); go(n.dataset.id); });

    /* ---------- controles: aproximar, afastar, recentralizar, ilustração (onde houver) e tela cheia ---------- */
    st.illu = true;
    $('.map-ctl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !M) { if (b && b.dataset.a === 'full') setFull(!root.classList.contains('atlas--full')); return; } const a = b.dataset.a;
      if (a === 'in') M.zoomIn({duration: RM.matches ? 0 : 350});
      if (a === 'out') M.zoomOut({duration: RM.matches ? 0 : 350});
      if (a === 'home') { if (st.hood) pickHood(els.bl.find(x => x.id === st.hood)); else flyTo(homeCam(), 800); }
      if (a === 'illu') { st.illu = !st.illu; b.setAttribute('aria-pressed', st.illu); if (M.getLayer('pano')) M.setPaintProperty('pano', 'raster-opacity', panoOp(CITY[shownId] || {})); applyCam(); chunks(); noteTxt = st.illu ? (cfg().pano && cfg().pano.note) || 'Ilustração feita sobre o mapa real.' : 'Mapa desenhado a partir de dados geográficos reais.'; note.textContent = noteTxt; }
      if (a === 'full') setFull(!root.classList.contains('atlas--full'));
    });

    /* ---------- roda só depois de clicar no mapa (a página continua rolando), teclado ---------- */
    let hintT;
    map.addEventListener('pointerdown', e => { if (!M || e.target.closest('button,select,a,.panel,.globe,.map-filters')) return; if (!M.scrollZoom.isEnabled()) M.scrollZoom.enable(); });
    map.addEventListener('pointerleave', () => { if (M && M.scrollZoom.isEnabled() && !root.classList.contains('atlas--full')) M.scrollZoom.disable(); });
    map.addEventListener('wheel', e => { if (!M || M.scrollZoom.isEnabled() || e.target.closest('.globe,.side')) return; if (e.ctrlKey || e.metaKey) { e.preventDefault(); M.scrollZoom.enable(); return; } note.textContent = 'Clique no mapa (ou segure Ctrl) para aproximar com a rolagem.'; clearTimeout(hintT); hintT = setTimeout(() => { note.textContent = noteTxt; }, 2200); }, {passive: false});
    map.addEventListener('keydown', e => { if (e.target !== map) { if (e.key === 'Escape' && panel.classList.contains('open')) closePanel(); return; } if (!M) return; const k = e.key, o = RM.matches ? 0 : 260;
      const pan = (dx, dy) => { e.preventDefault(); M.panBy([dx * Wpx * .2, dy * Hpx * .2], {duration: o}); };
      if (k === 'ArrowLeft') pan(-1, 0); else if (k === 'ArrowRight') pan(1, 0); else if (k === 'ArrowUp') pan(0, -1); else if (k === 'ArrowDown') pan(0, 1);
      else if (k === '+' || k === '=') M.zoomIn({duration: o}); else if (k === '-' || k === '_') M.zoomOut({duration: o});
      else if (k === '0') flyTo(homeCam(), 600);
      else if (k === 'PageDown' || k === ']') { e.preventDefault(); step(1); } else if (k === 'PageUp' || k === '[') { e.preventDefault(); step(-1); }
      else if (k === 'Escape' && panel.classList.contains('open')) closePanel(); });
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) closePanel(); });

    /* ---------- tela cheia imersiva: mapa ocupa a tela, filtros flutuam, lista recolhe; no celular vira painel deslizante ---------- */
    const side = $('.side'), fullB = $('[data-a=full]');
    let backFocus = null;
    function setFull(on) {
      root.classList.toggle('atlas--full', on); document.documentElement.classList.toggle('lock', on);
      fullB.setAttribute('aria-pressed', on); fullB.setAttribute('aria-label', on ? 'Sair da tela cheia' : 'Abrir o atlas em tela cheia'); fullB.innerHTML = on ? ICON.exit : ICON.full;
      if (M) on ? M.scrollZoom.enable() : M.scrollZoom.disable();
      if (M && !M.flat && matchMedia('(hover:none)').matches) on ? M.cooperativeGestures.disable() : M.cooperativeGestures.enable();
      if (on) { backFocus = document.activeElement; setSheet(innerWidth < 981 ? 'peek' : 'half'); map.focus({preventScroll: true}); if (G()) G().fromTo(root, {clipPath: 'inset(8% 8% 8% 8% round 28px)'}, {clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: .55, ease: 'power3.out', clearProps: 'clipPath'}); }
      else { setSheet('half'); fold(false); if (backFocus) backFocus.focus({preventScroll: true}); root.scrollIntoView({block: 'start'}); }
    }
    root.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('atlas--full') && !panel.classList.contains('open')) { e.stopPropagation(); setFull(false); } });
    const foldB = $('.side__fold');
    function fold(on) { root.classList.toggle('side-folded', on); foldB.setAttribute('aria-expanded', !on); foldB.setAttribute('aria-label', on ? 'Mostrar a lista' : 'Recolher a lista'); }
    foldB.onclick = () => fold(!root.classList.contains('side-folded'));
    /* painel deslizante: três alturas, arraste pela alça ou toque nela para alternar */
    const SHEETS = ['peek', 'half', 'full'], handle = $('.sheet__handle');
    function setSheet(k) { side.dataset.sheet = k; side.style.removeProperty('--sheet-y'); handle.setAttribute('aria-label', k === 'full' ? 'Recolher a lista' : 'Expandir a lista'); }
    handle.addEventListener('click', () => { if (handle._dragged) return; const i = SHEETS.indexOf(side.dataset.sheet); setSheet(i === 2 ? 'peek' : SHEETS[i + 1]); });
    handle.addEventListener('pointerdown', e => { if (!root.classList.contains('atlas--full')) return; handle.setPointerCapture(e.pointerId); const y0 = e.clientY, h0 = side.getBoundingClientRect().height; handle._dragged = false;
      const mv = ev => { const dy = ev.clientY - y0; if (Math.abs(dy) > 6) handle._dragged = true; side.classList.add('is-drag'); side.style.setProperty('--sheet-h', Math.max(96, Math.min(innerHeight * .88, h0 - dy)) + 'px'); };
      const upS = () => { handle.removeEventListener('pointermove', mv); side.classList.remove('is-drag'); const h = side.getBoundingClientRect().height / innerHeight; side.style.removeProperty('--sheet-h'); if (handle._dragged) setSheet(h > .66 ? 'full' : h > .3 ? 'half' : 'peek'); setTimeout(() => { handle._dragged = false; }, 50); };
      handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', upS, {once: true}); handle.addEventListener('pointercancel', upS, {once: true}); });
    /* ---------- globo 3D (projeção ortográfica em canvas, desenhado só quando gira) ---------- */
    const globeEl = $('.globe'), cv = globeEl.querySelector('canvas'), pins = globeEl.querySelector('.globe__pins'), ctx = cv.getContext('2d');
    const rad = Math.PI / 180;
    pins.innerHTML = destinations.map(d => `<button type="button" class="gpin" data-id="${d.id}" style="--dc:${d.color}" aria-label="Pousar em ${esc(d.city === d.country ? d.country : d.city)}"><i></i><span>${d.code}</span></button>`).join('');
    const G3 = {lon: 0, lat: 0, R: 0, cx: 0, cy: 0, raf: 0, k: 1, hover: null};
    let LX = null;
    const LANDX = () => LX || (LX = (window.LAND || []).map(r => { let x = 0, y = 0, z = 0; const vs = r.map(([lon, lat]) => { const v = v3({lon, lat}); x += v[0]; y += v[1]; z += v[2]; return v; }), n = Math.hypot(x, y, z) || 1, c = [x / n, y / n, z / n];
      const s = Math.max(...vs.map(v => Math.sqrt(Math.max(0, 1 - (v[0] * c[0] + v[1] * c[1] + v[2] * c[2]) ** 2)))); const q = r.length > 12 ? r.filter((_, i) => i % 2 === 0) : r, D = window.d3, ori = x => (D && D.geoArea({type: 'Polygon', coordinates: [x]}) > 2 * Math.PI ? x.slice().reverse() : x);
      return {r, c, s: Math.min(1, s + .02), q, gr: {type: 'Polygon', coordinates: [ori(r)]}, gq: {type: 'Polygon', coordinates: [ori(q)]}}; }));
    const v3 = d => { const lo = d.lon * rad, la = d.lat * rad; return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; };
    const pr = (lon, lat) => { const l = (lon - G3.lon) * rad, p = lat * rad, p0 = G3.lat * rad, c = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l); return [G3.cx + G3.R * Math.cos(p) * Math.sin(l), G3.cy - G3.R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)), c]; };
    function gdraw() {
      G3.raf = 0; const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
      if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      /* área útil: desconta a lista lateral quando ela cobre o globo (tela cheia, folha do celular) */
      let ux = 0, uy = 0, uw = w, uh = h; const gr = cv.getBoundingClientRect(), sr = side.getBoundingClientRect();
      if (sr.width && sr.height && sr.left < gr.right && sr.right > gr.left && sr.top < gr.bottom && sr.bottom > gr.top) { if (sr.top > gr.top + 40) uh = Math.max(h * .5, sr.top - gr.top); else uw = Math.max(w * .5, sr.left - gr.left); }
      const bn = document.querySelector('.bn'), br = bn && bn.offsetParent !== null ? bn.getBoundingClientRect() : null; if (br && br.height && br.top < gr.bottom && br.top > gr.top + h * .5) uh = Math.min(uh, br.top - gr.top - 8); /* barra inferior do celular */
      G3.R = Math.min(uw, uh) * .4 * G3.k; G3.cx = ux + uw / 2; G3.cy = uy + uh / 2;
      const {cx, cy, R} = G3, sun = [cx - R * .45, cy - R * .5];
      /* atmosfera: halo fino e quente, nada de brilho neon */
      const atm = ctx.createRadialGradient(cx, cy, R * .98, cx, cy, R * 1.12);
      atm.addColorStop(0, 'rgba(242,199,92,.22)'); atm.addColorStop(.35, 'rgba(169,210,207,.14)'); atm.addColorStop(1, 'rgba(169,210,207,0)');
      ctx.fillStyle = atm; ctx.beginPath(); ctx.arc(cx, cy, R * 1.12, 0, 7); ctx.fill();
      /* oceano fosco, com luz vinda do alto à esquerda */
      const sea = ctx.createRadialGradient(sun[0], sun[1], R * .05, cx, cy, R * 1.02);
      sea.addColorStop(0, '#b9dbd5'); sea.addColorStop(.55, '#7fb3ad'); sea.addColorStop(1, '#3f7470');
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = sea; ctx.fill(); ctx.clip();
      ctx.strokeStyle = 'rgba(247,243,234,.16)'; ctx.lineWidth = .8;
      for (let la = -60; la <= 60; la += 30) { ctx.beginPath(); let pen = false; for (let lo = -180; lo <= 180; lo += 4) { const [x, y, c] = pr(lo, la); if (c > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; } ctx.stroke(); }
      for (let lo = -180; lo < 180; lo += 30) { ctx.beginPath(); let pen = false; for (let la = -85; la <= 85; la += 4) { const [x, y, c] = pr(lo, la); if (c > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; } ctx.stroke(); }
      /* continentes: papel creme com relevo sutil (sombra deslocada + borda) */
      const land = new Path2D();
      const coarse = GD.state !== 'idle' || globeEl.classList.contains('diving') || (idleRaf && performance.now() - lastAct > 4000), vw = v3({lon: G3.lon, lat: G3.lat});
      /* recorte esférico de verdade no horizonte (d3-geo): sem isso, anéis que passam para trás do globo invertiam o preenchimento */
      const D = window.d3, gp = D && D.geoPath(D.geoOrthographic().rotate([-G3.lon, -G3.lat]).translate([cx, cy]).scale(R).clipAngle(90).precision(coarse ? 1.5 : .6), land);
      for (const R0 of LANDX()) { if (R0.c[0] * vw[0] + R0.c[1] * vw[1] + R0.c[2] * vw[2] < -R0.s) continue; if (gp) { gp(coarse ? R0.gq : R0.gr); continue; } const ring = coarse ? R0.q : R0.r; let vis = 0; const q = ring.map(([lo, la]) => { const r = pr(lo, la); if (r[2] > 0) vis++; else { const dx = r[0] - cx, dy = r[1] - cy, k = R / (Math.hypot(dx, dy) || 1); r[0] = cx + dx * k; r[1] = cy + dy * k; } return r; }); if (!vis) continue; q.forEach(([x, y], i) => i ? land.lineTo(x, y) : land.moveTo(x, y)); land.closePath(); }
      const off = Math.max(1, R * .006);
      ctx.save(); ctx.translate(off, off * 1.4); ctx.fillStyle = 'rgba(22,52,42,.28)'; ctx.fill(land); ctx.restore();
      const paper = ctx.createLinearGradient(sun[0], sun[1], cx + R, cy + R); paper.addColorStop(0, '#FBF6EA'); paper.addColorStop(1, '#E3D6BB');
      ctx.fillStyle = paper; ctx.fill(land); ctx.strokeStyle = 'rgba(33,74,57,.42)'; ctx.lineWidth = .7; ctx.stroke(land);
      /* sombra do lado escuro, fosca */
      const shade = ctx.createRadialGradient(sun[0], sun[1], R * .6, cx, cy, R * 1.05);
      shade.addColorStop(0, 'rgba(22,52,42,0)'); shade.addColorStop(1, 'rgba(22,52,42,.38)');
      ctx.fillStyle = shade; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      /* rotas a partir do Rio, em arco elevado de grande círculo; a ativa ganha traço cheio e brilho */
      const o = destinations[0], cur = st.dest;
      for (const d of destinations.slice(1)) { const A = v3(o), B = v3(d), om = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
        if (om < .02) continue; const on = d.id === cur || d.id === G3.hover; ctx.beginPath(); let pen = false;
        for (let i = 0; i <= 48; i++) { const t = i / 48, k1 = Math.sin((1 - t) * om) / Math.sin(om), k2 = Math.sin(t * om) / Math.sin(om), P3 = [A[0] * k1 + B[0] * k2, A[1] * k1 + B[1] * k2, A[2] * k1 + B[2] * k2], lift = 1 + Math.sin(Math.PI * t) * (.04 + om * .05), lon = Math.atan2(P3[1], P3[0]) / rad, lat = Math.asin(P3[2] / Math.hypot(...P3)) / rad; let [x, y, c] = pr(lon, lat); x = cx + (x - cx) * lift; y = cy + (y - cy) * lift; if (c > -.15) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false; }
        if (on) { ctx.strokeStyle = 'rgba(204,67,45,.25)'; ctx.lineWidth = 7; ctx.stroke(); }
        ctx.strokeStyle = on ? '#CC432D' : 'rgba(204,67,45,.55)'; ctx.lineWidth = on ? 2.6 : 1.1; ctx.setLineDash(on ? [] : [2, 5]); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.strokeStyle = 'rgba(247,243,234,.35)'; ctx.lineWidth = 1; ctx.stroke();
      /* pinos próximos viram um grupo que aproxima o globo naquela região */
      pins.querySelectorAll('.gcl').forEach(b => b.remove());
      const cls = [];
      pins.querySelectorAll('.gpin').forEach(b => { const d = destinations.find(x => x.id === b.dataset.id), [x, y, c] = pr(d.lon, d.lat); b._p = [x, y]; const vis = c > .08; b.hidden = !vis; b.classList.toggle('is-on', d.id === st.dest); b.tabIndex = vis ? 0 : -1; b.style.transform = `translate(${x}px,${y}px)`; b.classList.toggle('to-l', x > w - 110);
        if (!vis) return; const near = cls.find(k => Math.hypot(k.x - x, k.y - y) < 46); if (near) { near.m.push(b); near.d.push(d); } else cls.push({x, y, m: [b], d: [d]}); });
      for (const k of cls) { if (k.m.length < 2) continue; k.m.forEach(b => { b.hidden = true; }); const x = k.m.reduce((a, b) => a + b._p[0], 0) / k.m.length, y = k.m.reduce((a, b) => a + b._p[1], 0) / k.m.length;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'gcl'; b.style.transform = `translate(${x}px,${y}px)`; b.classList.toggle('to-l', x > w - 170); b.innerHTML = `<i>${k.m.length}</i><span>${k.d.slice(0, 3).map(d => d.code).join(' · ')}${k.d.length > 3 ? ` +${k.d.length - 3}` : ''}</span>`; b.setAttribute('aria-label', `${k.m.length} destinos aqui: ${k.d.map(d => d.city).join(', ')}. Aproximar`);
        b.onclick = () => { const lon = k.d.reduce((a, d) => a + d.lon, 0) / k.d.length, lat = k.d.reduce((a, d) => a + d.lat, 0) / k.d.length; zoomG(Math.min(8, G3.k * 2.6), {lon, lat}); }; pins.appendChild(b); }
      $('.globe__out').hidden = G3.k <= 1.01;
    }
    const gq = () => { if (!G3.raf) G3.raf = requestAnimationFrame(gdraw); };
    function zoomG(k, d) { const k0 = G3.k, t0 = performance.now(), l0 = G3.lon, a0 = G3.lat, dl = d ? ((d.lon - l0 + 540) % 360) - 180 : 0, da = d ? d.lat - a0 : 0;
      const tk = now => { const t = RM.matches ? 1 : Math.min(1, (now - t0) / 700), e = ease(t); G3.k = k0 + (k - k0) * e; G3.lon = l0 + dl * e; G3.lat = a0 + da * e; gdraw(); if (t < 1) requestAnimationFrame(tk); }; requestAnimationFrame(tk); }
    function turnTo(d, dur = 900, done) { const l0 = G3.lon, a0 = G3.lat, dl = ((d.lon - l0 + 540) % 360) - 180, t0 = performance.now(); if (RM.matches) { G3.lon = d.lon; G3.lat = d.lat * .6; gq(); return done && done(); }
      const tk = now => { const t = Math.min(1, (now - t0) / dur), e = ease(t); G3.lon = l0 + dl * e; G3.lat = a0 + (d.lat * (G3.k > 1 ? 1 : .6) - a0) * e; gdraw(); if (t < 1) requestAnimationFrame(tk); else done && done(); }; requestAnimationFrame(tk); }
    /* Arraste do globo como máquina de estados: idle → pressed → dragging → settling (inércia) → idle.
       Causa do bug antigo: o pointerdown subia até o .map, que roubava a captura; o pointerup ia para o mapa
       e o globo ficava preso em "arrastando", seguindo o cursor com o botão solto. */
    const GD = {state: 'idle', id: null, x0: 0, y0: 0, lon0: 0, lat0: 0, vx: 0, vy: 0, t: 0, lx: 0, ly: 0, raf: 0};
    const DRAG_PX = 5;
    function gRelease(inertia) {
      if (GD.state === 'idle' || GD.state === 'settling') return;
      const wasDrag = GD.state === 'dragging';
      try { if (GD.id !== null && globeEl.hasPointerCapture(GD.id)) globeEl.releasePointerCapture(GD.id); } catch (e) {}
      GD.id = null; globeEl.classList.remove('dragging'); GD.state = 'idle'; gq();
      if (wasDrag && inertia && !RM.matches && performance.now() - GD.t < 80 && Math.hypot(GD.vx, GD.vy) > .02) gSettle();
    }
    function gSettle() {
      GD.state = 'settling'; let last = performance.now();
      const step = now => { if (GD.state !== 'settling') return; const dt = Math.min(32, now - last); last = now; const f = Math.pow(.92, dt / 16);
        GD.vx *= f; GD.vy *= f; G3.lon -= GD.vx * dt / G3.R * 57; G3.lat = clamp(G3.lat + GD.vy * dt / G3.R * 57, -75, 75); gdraw();
        if (Math.hypot(GD.vx, GD.vy) > .01) GD.raf = requestAnimationFrame(step); else { GD.state = 'idle'; gq(); } };
      GD.raf = requestAnimationFrame(step);
    }
    function gStop() { cancelAnimationFrame(GD.raf); gRelease(false); GD.state = 'idle'; }
    globeEl.addEventListener('pointerdown', e => {
      e.stopPropagation(); /* o mapa por baixo não pode capturar este gesto */
      GD.x0 = GD.lx = e.clientX; GD.y0 = GD.ly = e.clientY;
      if (e.button !== 0 || e.target.closest('.gpin,.gcl,.globe__out')) return;
      cancelAnimationFrame(GD.raf);
      Object.assign(GD, {state: 'pressed', id: e.pointerId, x0: e.clientX, y0: e.clientY, lon0: G3.lon, lat0: G3.lat, vx: 0, vy: 0, t: performance.now(), lx: e.clientX, ly: e.clientY});
      try { globeEl.setPointerCapture(e.pointerId); } catch (err) {}
    });
    globeEl.addEventListener('pointermove', e => {
      if (e.pointerId !== GD.id || (GD.state !== 'pressed' && GD.state !== 'dragging')) return;
      if (e.pointerType === 'mouse' && !(e.buttons & 1)) return gRelease(false); /* defesa: botão já solto */
      const dx = e.clientX - GD.x0, dy = e.clientY - GD.y0;
      if (GD.state === 'pressed') { if (Math.hypot(dx, dy) < DRAG_PX) return; GD.state = 'dragging'; globeEl.classList.add('dragging'); }
      const now = performance.now(), dt = Math.max(1, now - GD.t);
      GD.vx = (e.clientX - GD.lx) / dt; GD.vy = (e.clientY - GD.ly) / dt; GD.t = now; GD.lx = e.clientX; GD.ly = e.clientY;
      G3.lon = GD.lon0 - dx / G3.R * 57; G3.lat = clamp(GD.lat0 + dy / G3.R * 57, -75, 75); gq();
    });
    globeEl.addEventListener('pointerup', e => { if (e.pointerId === GD.id) gRelease(true); });
    globeEl.addEventListener('pointercancel', () => gRelease(false));
    globeEl.addEventListener('lostpointercapture', () => gRelease(true));
    addEventListener('pointerup', () => gRelease(true));
    addEventListener('mouseup', () => gRelease(true));
    addEventListener('blur', () => gRelease(false));
    document.addEventListener('visibilitychange', () => { if (document.hidden) gStop(); else if (!globeEl.hidden) idleGo(); });
    /* um clique que virou arraste não pode pousar num destino */
    globeEl.addEventListener('click', e => { if (Math.hypot(GD.lx - GD.x0, GD.ly - GD.y0) >= DRAG_PX && e.target.closest('.gpin,.gcl')) { e.stopPropagation(); e.preventDefault(); } }, true);
    globeEl.addEventListener('keydown', e => { const m = {ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10]}[e.key]; if (!m || e.target.closest('.gpin')) return; e.preventDefault(); G3.lon += m[0]; G3.lat = clamp(G3.lat + m[1], -70, 70); gq(); });
    /* globo → cidade em um gesto só: gira, acende a rota, aproxima e a cidade abre a partir do pouso. Clicar/arrastar de novo cancela. */
    let diveTk = 0;
    function dive(d) {
      const tk = ++diveTk; G3.hover = d.id; idleStop();
      if (RM.matches) { setMode('map'); return go(d.id); }
      const k0 = G3.k, l0 = G3.lon, a0 = G3.lat, dl = ((d.lon - l0 + 540) % 360) - 180, t0 = performance.now(), dur = 1100;
      globeEl.classList.add('diving');
      const tick = now => { if (tk !== diveTk) return globeEl.classList.remove('diving');
        const t = Math.min(1, (now - t0) / dur), e = ease(t); G3.lon = l0 + dl * e; G3.lat = a0 + (d.lat - a0) * e; G3.k = k0 + (3.2 - k0) * e * e; gdraw();
        if (t < 1) return requestAnimationFrame(tick);
        globeEl.classList.remove('diving'); G3.hover = null; go(d.id, {direct: true}); globeEl.classList.add('dive-out');
        setTimeout(() => { globeEl.classList.remove('dive-out'); if (tk === diveTk) setMode('map'); }, 650); };
      requestAnimationFrame(tick);
    }
    globeEl.addEventListener('pointerdown', () => { if (globeEl.classList.contains('diving')) { diveTk++; G3.hover = null; } }, true);
    pins.addEventListener('click', e => { const b = e.target.closest('.gpin'); if (!b) return; dive(destinations.find(x => x.id === b.dataset.id)); });
    pins.addEventListener('pointerover', e => { const b = e.target.closest('.gpin'); const id = b ? b.dataset.id : null; if (id !== G3.hover && !globeEl.classList.contains('diving')) { G3.hover = id; gq(); } });
    pins.addEventListener('pointerout', e => { if (e.target.closest('.gpin') && !globeEl.classList.contains('diving')) { G3.hover = null; gq(); } });
    pins.addEventListener('focusin', e => { const b = e.target.closest('.gpin'); if (b) { G3.hover = b.dataset.id; gq(); } });
    /* rotação lenta quando ninguém mexe: só visível, só sem movimento reduzido, para no primeiro toque */
    let idleRaf = 0, idleT = 0, lastAct = performance.now();
    function idleStop() { cancelAnimationFrame(idleRaf); idleRaf = 0; lastAct = performance.now(); }
    function idleLoop(now) { idleRaf = 0; if (globeEl.hidden || document.hidden || RM.matches || !visible) return;
      if (GD.state === 'idle' && !globeEl.classList.contains('diving') && G3.k <= 1.01 && now - lastAct > 4000) { G3.lon -= Math.min(32, now - (idleT || now)) * .004; gdraw(); }
      idleT = now; idleRaf = requestAnimationFrame(idleLoop); }
    const idleGo = () => { if (!idleRaf) idleRaf = requestAnimationFrame(idleLoop); };
    ['pointerdown', 'pointermove', 'wheel', 'keydown', 'focusin'].forEach(ev => globeEl.addEventListener(ev, () => { lastAct = performance.now(); idleT = 0; }, {passive: true}));
    function setMode(m) {
      const on = m === 'globe'; gStop(); root.classList.toggle('globe-on', on); globeEl.hidden = !on;
      root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
      const ind = $('.bp-mode__ind'), b = $(`[data-mode=${m}]`); ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft - 4}px)`;
      if (on) { if (panel.classList.contains('open')) closePanel(); const d = destinations.find(x => x.id === st.dest); G3.k = 1; G3.lon = d.lon - 60; G3.lat = 0; gdraw(); turnTo(d, 1000); globeEl.tabIndex = 0; lastAct = performance.now(); idleGo(); } else idleStop();
    }
    root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));
    $('.globe__out').onclick = () => zoomG(1);
    globeAPI = {mark: () => { if (!globeEl.hidden) gq(); }};
    new ResizeObserver(() => { if (!globeEl.hidden) gq(); }).observe(globeEl);
    requestAnimationFrame(() => setMode('map'));
    /* ---------- tamanho, visibilidade, movimento reduzido ---------- */
    const ro = new ResizeObserver(() => { const r = map.getBoundingClientRect(); if (!r.width) return; Wpx = r.width; Hpx = r.height; if (M) { M.resize(); applyCam(); draw(); } });
    ro.observe(map);
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !globeEl.hidden) idleGo(); if (visible && !M) start(); }, {threshold: .01, rootMargin: '600px'});
    io.observe(map);
    /* o mapa só nasce quando o atlas chega perto da tela */
    let started = false;
    function start() { if (started) return; started = true; const r = map.getBoundingClientRect(); Wpx = r.width; Hpx = r.height; go(st.dest, {direct: true}); }
    return {go, setFull, setMode, select, setF, filtered: () => filtered(), pickHood: id => { const b = els.bl.find(x => x.id === id); if (b) pickHood(b); return !!b; }, get state() { return st; }, get map() { return M; }};
  }
  return {mount};
})();
