/* Cenas ilustradas do atlas. Geografia em lon/lat reais (contornos simplificados à mão sobre o
   Limite de Bairros do Rio e cartas públicas); ilustrações em vista lateral sobre a planta,
   como nos mapas turísticos ilustrados. Unidade interna: metros. */
window.SCENES = (() => {
  const rnd = s => () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ s >>> 15, s | 1), s ^= s + Math.imul(s ^ s >>> 7, s | 61), ((s ^ s >>> 14) >>> 0) / 4294967296);
  const f = v => Math.round(v);
  function proj(lon0, lat0) {
    const kx = Math.cos(lat0 * Math.PI / 180) * 111320, ky = 110540;
    return ([lon, lat]) => [(lon - lon0) * kx, (lat0 - lat) * ky];
  }
  const ptsAttr = (P, pts) => pts.map(p => P(p).map(f).join(',')).join(' ');
  const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const smooth = (P, pts, close) => { const q = pts.map(P); if (q.length < 3) return 'M' + q.map(p => p.map(f).join(' ')).join('L'); let d = `M${f(q[0][0])} ${f(q[0][1])}`; for (let i = 1; i < q.length; i++) { const [x0, y0] = q[i - 1], [x1, y1] = q[i]; d += ` Q${f(x0)} ${f(y0)} ${f((x0 + x1) / 2)} ${f((y0 + y1) / 2)}`; } const l = q[q.length - 1]; d += ` L${f(l[0])} ${f(l[1])}`; return close ? d + 'Z' : d; };

  /* ---------- primitivas em vista lateral ---------- */
  const DEFS = `
<linearGradient id="gForest" x1="0" x2="1"><stop offset="0" stop-color="#4f8a5f"/><stop offset=".55" stop-color="#2f6b4f"/><stop offset="1" stop-color="#1d4a37"/></linearGradient>
<linearGradient id="gHill" x1="0" x2="1"><stop offset="0" stop-color="#7aa46a"/><stop offset=".6" stop-color="#4d8457"/><stop offset="1" stop-color="#335f45"/></linearGradient>
<linearGradient id="gGranite" x1="0" x2="1"><stop offset="0" stop-color="#d8cbb6"/><stop offset=".5" stop-color="#ab9b86"/><stop offset="1" stop-color="#7c6e60"/></linearGradient>
<linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93c6c2"/><stop offset="1" stop-color="#6aa7aa"/></linearGradient>
<pattern id="wv" width="520" height="300" patternUnits="userSpaceOnUse"><path d="M20 60q30-22 60 0M250 170q30-22 60 0M400 40q24-18 48 0M120 250q26-20 52 0" fill="none" stroke="#e9f6f2" stroke-opacity=".55" stroke-width="12" stroke-linecap="round"/><animateTransform class="amb" attributeName="patternTransform" type="translate" from="0 0" to="520 0" dur="40s" repeatCount="indefinite"/></pattern>
<pattern id="win" width="14" height="16" patternUnits="userSpaceOnUse"><rect x="3" y="4" width="7" height="8" fill="#33433f" fill-opacity=".28"/></pattern>
<symbol id="tree" viewBox="0 0 100 100" overflow="visible"><ellipse cx="62" cy="97" rx="40" ry="8" fill="#1b3a2b" opacity=".18"/><rect x="46" y="62" width="8" height="36" fill="#6b4f37"/><circle cx="50" cy="45" r="30" fill="#3d7a52"/><circle cx="62" cy="52" r="22" fill="#2a5d40"/><circle cx="40" cy="36" r="14" fill="#63a06e"/></symbol>
<symbol id="pine" viewBox="0 0 100 100" overflow="visible"><path d="M50 98 52 40" stroke="#6b4f37" stroke-width="6"/><ellipse cx="50" cy="36" rx="46" ry="16" fill="#2f6b4f"/><ellipse cx="40" cy="31" rx="26" ry="8" fill="#5a9465"/></symbol>
<symbol id="palm" viewBox="0 0 100 100" overflow="visible"><path d="M50 99C52 70 47 50 54 28" stroke="#7b5a3a" stroke-width="5" fill="none"/><g fill="#3e8a57"><path d="M54 28C40 18 22 22 10 36 28 26 42 28 54 30z"/><path d="M54 28C66 16 84 18 94 32 78 24 66 26 54 31z"/><path d="M54 28C46 12 36 4 22 2 36 10 46 18 53 30z"/><path d="M54 28C62 10 74 4 88 6 74 12 64 18 55 31z"/><path d="M54 28C50 38 40 50 32 58 46 44 52 38 55 30z" fill="#2c6a42"/></g></symbol>
<symbol id="shop" viewBox="0 0 100 100" overflow="visible"><rect x="12" y="38" width="76" height="60" fill="#f6efe1" stroke="#202020" stroke-width="3"/><path d="M8 38h84l-6-18H14z" fill="#cc432d"/><path d="M22 20l-3 18M36 20l-2 18M50 20v18M64 20l2 18M78 20l3 18" stroke="#f7f3ea" stroke-width="5"/><rect x="40" y="62" width="20" height="36" fill="#214a39"/><rect x="18" y="52" width="16" height="16" fill="#f2c75c"/><rect x="66" y="52" width="16" height="16" fill="#f2c75c"/></symbol>
<symbol id="boat" viewBox="0 0 100 100" overflow="visible"><path d="M10 72h80l-12 18H22z" fill="#f7f3ea" stroke="#202020" stroke-width="3"/><path d="M50 70V14l30 52z" fill="#f7f3ea"/><path d="M48 70V24L24 66z" fill="#cc432d"/><path d="M14 94q36 8 72 0" stroke="#e9f6f2" stroke-width="4" fill="none" opacity=".8"/></symbol>
<symbol id="ferry" viewBox="0 0 100 60" overflow="visible"><path d="M4 38h92l-10 16H14z" fill="#f7f3ea" stroke="#202020" stroke-width="3"/><rect x="22" y="22" width="56" height="16" fill="#214a39"/><rect x="30" y="26" width="40" height="6" fill="#f2c75c"/><rect x="44" y="10" width="10" height="12" fill="#cc432d"/></symbol>
<symbol id="cloud" viewBox="0 0 200 90"><path d="M30 78c-22 0-26-30-4-34 0-24 34-32 46-14 10-26 54-26 62 4 24-6 40 18 26 34 18 4 14 18 0 18z" fill="#fffdf7"/><path d="M30 78h130c10 0 14-6 14-10-30 8-110 8-144 10z" fill="#e8e4da"/></symbol>`;

  function profile(w, h, peaks, rng, n = 28) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = (t - .5) * w;
      let y = 0; for (const [c, s, a] of peaks) y = Math.max(y, a * Math.exp(-((t - c) ** 2) / (2 * s * s)));
      y *= Math.sin(Math.PI * t) ** .35; y *= 1 + (rng() - .5) * .06;
      pts.push([x, -y * h]);
    }
    return pts;
  }
  let curId = '';
  function mountain(x, y, w, h, kind, rng, peaks) {
    peaks = peaks || [[.5, .22, 1]];
    const pr = profile(w, h, peaks, rng), d = 'M' + pr.map(p => f(x + p[0]) + ' ' + f(y + p[1])).join('L') + 'Z';
    const fill = kind === 'granite' ? 'url(#gGranite)' : kind === 'hill' ? 'url(#gHill)' : 'url(#gForest)';
    let top = pr.reduce((a, p) => p[1] < a[1] ? p : a), ridge = 'M' + pr.filter(p => p[0] <= top[0]).map(p => f(x + p[0]) + ' ' + f(y + p[1])).join('L');
    let s = `<g class="mtn"><ellipse cx="${f(x + w * .12)}" cy="${f(y)}" rx="${f(w * .56)}" ry="${f(Math.max(40, h * .12))}" fill="#1b3a2b" opacity=".16"/><path d="${d}" fill="${fill}"/>${kind !== 'granite' && curId ? `<path d="${d}" fill="url(#tf-${curId})" opacity=".6"/>` : ''}<path d="${ridge}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="${f(Math.max(6, w * .006))}" stroke-linejoin="round"/>`;
    if (kind === 'granite') for (let i = 0; i < 5; i++) { const px = x + (rng() - .5) * w * .5, py = y - h * (.2 + rng() * .4); s += `<path d="M${f(px)} ${f(py)}l${f(w * .02)} ${f(h * .3)}" stroke="#6b5d50" stroke-opacity=".35" stroke-width="${f(w * .008)}"/>`; }
    if (kind !== 'granite') { s += `<g class="d2">`; for (let i = 0; i < Math.min(26, w / 160); i++) { const t = rng(), p = pr[Math.round(t * (pr.length - 1))], k = rng(), cx = x + p[0], cy = y + p[1] * k * .9 + 10; if (p[1] > -h * .05) continue; s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(w * (.018 + rng() * .02))}" fill="${rng() > .5 ? '#5d9a68' : '#245a3f'}" opacity=".8"/>`; } s += `</g>`; }
    else { s += `<path d="M${f(x - w * .5)} ${f(y)}q${f(w * .25)} ${f(-h * .22)} ${f(w * .5)} ${f(-h * .12)}t${f(w * .5)} ${f(h * .12)}z" fill="#3f7b51"/>`; }
    return {y, s: s + '</g>', top: [x + top[0], y + top[1]]};
  }
  const use = (id, x, y, sz, cls = '', extra = '') => `<use href="#${id}" class="${cls}" x="${f(x - sz / 2)}" y="${f(y - sz)}" width="${f(sz)}" height="${f(sz)}" ${extra}/>`;
  function building(x, y, w, h, col, roof, rng, kind) {
    const dx = w * .35, dy = w * .22;
    let s = `<g class="bld d2"><path d="M${f(x)} ${f(y)}h${f(w)}l${f(dx)} ${f(-dy)}v${f(-h)}l${f(-dx)} ${f(dy)}h${f(-w)}z" fill="${col}"/><path d="M${f(x + w)} ${f(y)}l${f(dx)} ${f(-dy)}v${f(-h)}l${f(-dx)} ${f(dy)}z" fill="#000" opacity=".18"/><path d="M${f(x)} ${f(y - h)}l${f(dx)} ${f(-dy)}h${f(w)}l${f(-dx)} ${f(dy)}z" fill="${roof}"/><rect x="${f(x)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" fill="url(#win)" class="d3"/>`;
    if (kind === 'mansard') s += `<path d="M${f(x)} ${f(y - h)}l${f(w * .1)} ${f(-w * .35)}h${f(w * .8)}l${f(w * .1)} ${f(w * .35)}z" fill="#6f7f86"/>`;
    return {y, s: s + '</g>'};
  }
  const palette = (rng, cols) => cols[Math.floor(rng() * cols.length)];

  /* --------- cena genérica a partir de uma configuração --------- */
  function make(cfg) {
    curId = cfg.id;
    const P = proj(cfg.lon0, cfg.lat0), rng = rnd(cfg.seed || 7);
    const [a, b] = [P([cfg.ext[0], cfg.ext[3]]), P([cfg.ext[2], cfg.ext[1]])];
    const box = {x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1]};
    const items = [], flat = [], lands = [];
    /* texturas pintadas (Higgsfield) amarram a base vetorial ao traço das ilustrações; somem na vista cartográfica */
    const T = f(Math.max(box.w, box.h) / 4), tx = (k, n) => `<pattern id="t${k}-${cfg.id}" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><image href="assets/art/tex-${n}.webp" width="${T}" height="${T}" preserveAspectRatio="none"/></pattern>`;
    const TEX = tx('l', 'land') + tx('s', 'sea') + tx('f', 'forest');
    let ground = '';
    const sea = cfg.landBase ? `<rect x="${f(box.x - 4000)}" y="${f(box.y - 4000)}" width="${f(box.w + 8000)}" height="${f(box.h + 8000)}" fill="${cfg.landBase}"/><rect class="illu tex" x="${f(box.x - 4000)}" y="${f(box.y - 4000)}" width="${f(box.w + 8000)}" height="${f(box.h + 8000)}" fill="url(#tl-${cfg.id})" opacity=".6"/>` :
      `<rect x="${f(box.x - 4000)}" y="${f(box.y - 4000)}" width="${f(box.w + 8000)}" height="${f(box.h + 8000)}" fill="url(#gSea)"/><rect class="illu tex" x="${f(box.x - 4000)}" y="${f(box.y - 4000)}" width="${f(box.w + 8000)}" height="${f(box.h + 8000)}" fill="url(#ts-${cfg.id})" opacity=".7"/><rect class="illu" x="${f(box.x - 4000)}" y="${f(box.y - 4000)}" width="${f(box.w + 8000)}" height="${f(box.h + 8000)}" fill="url(#wv)"/>`;
    for (const L of cfg.land || []) {
      const pts = ptsAttr(P, L);
      ground += `<polygon class="illu" points="${pts}" fill="#7fb6b3" stroke="#a9d6cf" stroke-width="700" stroke-linejoin="round" opacity=".6"/>`;
      ground += `<polygon class="illu" points="${pts}" transform="translate(0 90)" fill="#b8a57a"/>`;
      ground += `<polygon points="${pts}" fill="${cfg.landCol || '#E8E0C6'}" stroke="#5c8f8c" stroke-width="1.2" vector-effect="non-scaling-stroke"/><polygon class="illu tex" points="${pts}" fill="url(#tl-${cfg.id})" opacity=".6"/>`;
      lands.push(L.map(P));
    }
    for (const W of cfg.water || []) ground += `<path d="${smooth(P, W, true)}" fill="#8cc3bf" stroke="#5c8f8c" stroke-width="1.2" vector-effect="non-scaling-stroke"/><path class="illu tex" d="${smooth(P, W, true)}" fill="url(#ts-${cfg.id})" opacity=".7"/>`;
    for (const R of cfg.rivers || []) ground += `<path d="${smooth(P, R.pts)}" fill="none" stroke="#6fb0b0" stroke-width="${R.w}" stroke-linecap="round" stroke-linejoin="round"/><path class="illu" d="${smooth(P, R.pts)}" fill="none" stroke="#9fd0cb" stroke-width="${R.w * .45}" stroke-linecap="round" stroke-dasharray="40 160" opacity=".7"><animate class="amb" attributeName="stroke-dashoffset" from="0" to="-400" dur="9s" repeatCount="indefinite"/></path>`;
    for (const G of cfg.parks || []) ground += `<path d="${smooth(P, G, true)}" fill="#a9c78f" stroke="#86a96f" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    for (const S of cfg.sand || []) { const d = smooth(P, S.pts); ground += `<path class="illu" d="${d}" fill="none" stroke="#efdcae" stroke-width="${S.w || 110}" stroke-linecap="round" stroke-linejoin="round"/>`; if (S.surf) ground += `<path class="illu" d="${d}" transform="translate(${S.surf[0]} ${S.surf[1]})" fill="none" stroke="#fffdf7" stroke-width="22" stroke-linecap="round" stroke-dasharray="120 90" opacity=".85"><animate class="amb" attributeName="stroke-dashoffset" values="0;-60;0" dur="7s" repeatCount="indefinite"/></path>`; if (S.walk) ground += `<path class="illu d2" d="${d}" transform="translate(${S.walk[0]} ${S.walk[1]})" fill="none" stroke="#2b2b2b" stroke-width="26" stroke-dasharray="34 30"/>`; }
    if (cfg.lagoaRing) ground += `<path d="${smooth(P, lagoa.concat([lagoa[0]]), true)}" fill="none" stroke="#fffaf0" stroke-width="60" opacity=".85"/>`;
    for (const Rd of cfg.roads || []) ground += `<path d="${smooth(P, Rd)}" fill="none" stroke="#fffaf0" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".9"/>`;
    /* plano: graticule para a vista cartográfica */
    const g = cfg.grid || .01;
    let grat = '<g class="flatonly">';
    for (let lon = Math.ceil(cfg.ext[0] / g) * g; lon < cfg.ext[2]; lon += g) { const [x] = P([lon, cfg.lat0]); grat += `<path d="M${f(x)} ${f(box.y)}V${f(box.y + box.h)}" stroke="#2c4f49" stroke-opacity=".25" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }
    for (let lat = Math.ceil(cfg.ext[1] / g) * g; lat < cfg.ext[3]; lat += g) { const [, y] = P([cfg.lon0, lat]); grat += `<path d="M${f(box.x)} ${f(y)}H${f(box.x + box.w)}" stroke="#2c4f49" stroke-opacity=".25" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }
    grat += '</g>';

    /* vegetação espalhada dentro de áreas */
    for (const Z of cfg.forests || []) {
      const poly = Z.pts.map(P), xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
      ground += `<polygon class="illu" points="${poly.map(p => p.map(f).join(',')).join(' ')}" fill="url(#tf-${cfg.id})" opacity=".9"/>`;
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      for (let i = 0, k = 0; i < Z.n * 4 && k < Z.n; i++) { const x = x0 + rng() * (x1 - x0), y = y0 + rng() * (y1 - y0); if (!inPoly(x, y, poly)) continue; k++; items.push({y, s: use(Z.sym || 'tree', x, y, Z.size * (.7 + rng() * .6), 'illu')}); }
    }
    for (const M of cfg.mountains || []) { const [x, y] = P([M[0], M[1]]); const m = mountain(x, y, M[2], M[3], M[4], rng, M[5]); m.s = `<g class="illu">${m.s}</g>`; items.push(m); if (M[6]) cfg._tops = Object.assign(cfg._tops || {}, {[M[6]]: m.top}); }
    for (const T of cfg.trees || []) { const [x, y] = P(T); items.push({y, s: use(T[2] || 'tree', x, y, T[3] || 90, 'illu')}); }
    /* fileiras de prédios atrás das praias e manchas urbanas */
    for (const B of cfg.rows || []) {
      const q = B.pts.map(P); let acc = 0;
      for (let i = 1; i < q.length; i++) { const [x0, y0] = q[i - 1], [x1, y1] = q[i], L = Math.hypot(x1 - x0, y1 - y0);
        for (let t = acc; t < L; t += B.step) { const x = x0 + (x1 - x0) * t / L + B.off[0], y = y0 + (y1 - y0) * t / L + B.off[1]; const w = B.w * (.8 + rng() * .4), h = B.h * (.6 + rng() * .8);
          items.push(building(x - w / 2, y, w, h, palette(rng, B.cols), B.roof || '#d9cfba', rng, B.kind)); }
        acc = 0; }
    }
    for (const C of cfg.blocks || []) { const [cx, cy] = P([C[0], C[1]]); for (let i = 0; i < Math.round(C[2] * (cfg.blockK || 1)); i++) { const a = rng() * Math.PI * 2, r = Math.sqrt(rng()) * C[3], x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .7; if (lands.length && !lands.some(l => inPoly(x, y, l))) continue; if ((cfg.avoid || []).some(z => inPoly(x, y, z.map(P)))) continue; const w = C[5] * (.7 + rng() * .6); items.push(building(x - w / 2, y, w, C[4] * (.5 + rng()), palette(rng, C[6]), C[7] || '#d9cfba', rng, C[8])); } }
    /* ilustrações raster em camadas: âncora na base, largura em metros, nível de detalhe por classe; o href entra sob demanda */
    for (const A of cfg.art || []) { const [x, y] = P([A.lon, A.lat]), w = A.w, h = w * (ART_AR[A.n] || 1); items.push({y: y + (A.zb || 0), s: `<image class="illu art ${A.lod > 1 ? 'd' + A.lod : ''}" ${A.flip ? `transform="translate(${f(2 * x)} 0) scale(-1 1)"` : ''} data-src="assets/art/${A.n}.webp" data-lod="${A.lod || 1}" x="${f(x - w / 2)}" y="${f(y - h)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="xMidYMax meet"/>`}); }
    for (const L of cfg.landmarks || []) { const [x, y] = P([L.lon, L.lat]), k = L.k || cfg.lmScale || 1; items.push({y: y + (L.zb || 0), s: `<g class="illu lm${L.art ? ' has-art' : ''}" ${k !== 1 ? `transform="translate(${f(x)} ${f(y)}) scale(${k}) translate(${f(-x)} ${f(-y)})"` : ''}>${L.draw(x, y, cfg)}</g>`}); }
    items.sort((p, q) => p.y - q.y);
    let moving = '';
    for (const M of cfg.boats || []) { const d = smooth(P, M.path); moving += `<g class="illu"><path id="bp${M.id}" d="${d}" fill="none"/><use href="#${M.sym || 'boat'}" x="${-M.size / 2}" y="${-M.size}" width="${M.size}" height="${M.size}"><animateMotion class="amb" dur="${M.dur}s" repeatCount="indefinite" ${M.loop ? '' : 'keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear"'}><mpath href="#bp${M.id}"/></animateMotion></use></g>`; }
    for (const A of cfg.anchored || []) { const [x, y] = P(A); moving += `<g class="illu" transform="translate(${f(x)} ${f(y)})"><g><use href="#boat" x="-60" y="-120" width="120" height="120"/><animateTransform class="amb" attributeName="transform" type="translate" values="0 0;0 -14;0 0" dur="${4 + (A[2] || 0)}s" repeatCount="indefinite"/></g></g>`; }
    const extra = cfg.extra ? cfg.extra(P, cfg) : '';
    /* panorama pintado único (nível 1) e seus quadrantes em alta (nível 2) por cima de toda a cena procedural:
       uma só luz, escala e paleta; a cena vetorial continua por baixo só como borda e na vista cartográfica */
    let pano = '';
    if (cfg.pano) { const N = cfg.pano, [x0, y0] = P([N.ext[0], N.ext[3]]), [x1, y1] = P([N.ext[2], N.ext[1]]), w = x1 - x0, h = y1 - y0, n = N.tiles || 1;
      pano = `<g class="illu pano"><image class="art" data-src="assets/art/${N.src}.webp" data-lod="1" x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" preserveAspectRatio="none"/>`;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) pano += `<image class="art d2" data-src="assets/art/${N.src}-${j}${i}.webp" data-lod="2" x="${f(x0 + w * i / n)}" y="${f(y0 + h * j / n)}" width="${f(w / n + 1)}" height="${f(h / n + 1)}" preserveAspectRatio="none"/>`;
      pano += '</g>'; }
    const svg = `<defs>${DEFS}${TEX}</defs>${sea}${ground}${grat}<g class="items">${items.map(i => i.s).join('')}</g>${extra}${moving}${pano}`;
    return {P, box, svg};
  }

  /* ---------- landmarks ---------- */
  const LM = {
    cristo: (x, y, cfg) => { const t = cfg._tops && cfg._tops.corcovado || [x, y]; const [X, Y] = t, k = 2.6; return `<g transform="translate(${f(X)} ${f(Y + 8)}) scale(${k})"><rect x="-10" y="-22" width="20" height="22" fill="#e9e1d1"/><path d="M-5 -22L-8 -74H8L5 -22Z" fill="#f6f1e6"/><path d="M1 -22L8 -74L5 -22Z" fill="#cfc5b2"/><path d="M-40 -76H40V-70L6 -68H-6L-40 -70Z" fill="#f6f1e6"/><path d="M6 -70L40 -70V-76L6 -74Z" fill="#cfc5b2"/><circle cy="-82" r="6" fill="#f6f1e6"/></g>`; },
    paoDeAcucar: (x, y) => { const w = 560, h = 640; return `<g><ellipse cx="${f(x + 60)}" cy="${f(y)}" rx="320" ry="60" fill="#1b3a2b" opacity=".18"/><path d="M${f(x - w / 2)} ${f(y)}C${f(x - w / 2)} ${f(y - h * .6)} ${f(x - w * .3)} ${f(y - h)} ${f(x)} ${f(y - h)}C${f(x + w * .3)} ${f(y - h)} ${f(x + w * .44)} ${f(y - h * .55)} ${f(x + w / 2)} ${f(y)}Z" fill="url(#gGranite)"/><path d="M${f(x - w * .42)} ${f(y - h * .45)}C${f(x - w * .34)} ${f(y - h * .85)} ${f(x - w * .18)} ${f(y - h * .97)} ${f(x)} ${f(y - h)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="14"/><path d="M${f(x - w * .55)} ${f(y)}q${f(w * .2)} -120 ${f(w * .45)} -90t${f(w * .62)} 90z" fill="#3f7b51"/><circle cx="${f(x - 30)}" cy="${f(y - h)}" r="22" fill="#2f6b4f"/></g>`; },
    arcos: (x, y) => { let s = `<g transform="translate(${f(x - 270)} ${f(y)})">`; s += `<rect x="0" y="-150" width="540" height="30" fill="#f6f1e6"/><rect x="0" y="-150" width="540" height="8" fill="#e5dccb"/>`; for (let i = 0; i < 9; i++) s += `<path d="M${i * 60} 0V-120H${i * 60 + 60}V0H${i * 60 + 48}V-70a18 18 0 0 0-36 0V0Z" fill="#f6f1e6" stroke="#cfc5b2" stroke-width="3"/>`; return s + `<rect x="200" y="-166" width="60" height="16" fill="#f2c75c"/><rect x="206" y="-162" width="16" height="8" fill="#202020" opacity=".4"/></g>`; },
    maraca: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cx="40" cy="0" rx="360" ry="70" fill="#1b3a2b" opacity=".15"/><ellipse cx="0" cy="-60" rx="330" ry="120" fill="#e9e1d1"/><ellipse cx="0" cy="-80" rx="280" ry="92" fill="#cfc5b2"/><ellipse cx="0" cy="-74" rx="200" ry="58" fill="#6fae6a"/><path d="M-330 -60v40a330 120 0 0 0 660 0v-40a330 120 0 0 1-660 0z" fill="#f6f1e6"/></g>`,
    amanha: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-260 0h520l-40-40H-220z" fill="#e9e1d1"/><path d="M-300 -40L340 -70 260 -90-260 -56z" fill="#f6f1e6" stroke="#cfc5b2" stroke-width="6"/><path d="M-200 -60l60-40M-120 -64l60-46M-40 -68l60-50M40 -72l60-52M120 -76l60-50" stroke="#cfc5b2" stroke-width="10"/></g>`,
    bondinho: (x, y, cfg) => { const T = cfg._tops || {}; const a = cfg._P([-43.1645, -22.9552]), b = T.urca, pp = cfg._P([-43.1566, -22.9488]), c = [pp[0] - 20, pp[1] - 640]; if (!b || !c) return ''; const d1 = `M${f(a[0])} ${f(a[1] - 40)}L${f(b[0])} ${f(b[1])}`, d2 = `M${f(b[0])} ${f(b[1])}L${f(c[0])} ${f(c[1])}`;
      const cab = (id, d, dur, beg) => `<path id="${id}" d="${d}" fill="none"/><g><rect x="-26" y="-6" width="52" height="40" rx="6" fill="#cc432d" stroke="#202020" stroke-width="4"/><rect x="-18" y="2" width="36" height="12" fill="#f7f3ea"/><path d="M0 -6v-14" stroke="#202020" stroke-width="4"/><animateMotion class="amb" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" keyPoints="0;1;1;0;0" keyTimes="0;.4;.5;.9;1" calcMode="linear"><mpath href="#${id}"/></animateMotion></g>`;
      return `<path d="${d1}" stroke="#202020" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="${d2}" stroke="#202020" stroke-width="4" vector-effect="non-scaling-stroke"/>${cab('cb1', d1, 16, 0)}${cab('cb2', d2, 18, 3)}`; },
    ponte: (x, y, cfg) => { const P = cfg._P; const p = [[-43.207, -22.8805], [-43.17, -22.874], [-43.13, -22.868]].map(P); return `<path d="M${p.map(q => q.map(f).join(' ')).join('L')}" fill="none" stroke="#f6f1e6" stroke-width="70"/><path d="M${p.map(q => q.map(f).join(' ')).join('L')}" fill="none" stroke="#9c9486" stroke-width="16" stroke-dasharray="60 60"/>`; },
    eiffel: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cx="60" cy="0" rx="120" ry="24" fill="#1b3a2b" opacity=".18"/><path d="M-90 0C-50-120-26-260-10-470H10C26-260 50-120 90 0H58C40-60 20-90 0-96-20-90-40-60-58 0Z" fill="#8a6a4f"/><path d="M-62-150H62M-34-300H34" stroke="#6a4f39" stroke-width="16"/><path d="M0-470V-520" stroke="#6a4f39" stroke-width="8"/><path d="M10-470C26-260 50-120 90 0H72C50-120 30-260 4-470Z" fill="#6a4f39" opacity=".6"/></g>`,
    arc: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-110 0V-170H110V0H60V-80a60 60 0 0 0-120 0V0Z" fill="#efe6d4" stroke="#cfc5b2" stroke-width="6"/><rect x="-118" y="-196" width="236" height="30" fill="#e2d7c2"/></g>`,
    sacre: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><rect x="-120" y="-120" width="240" height="120" fill="#f6f1e6"/><path d="M-60-120a60 70 0 0 1 120 0z" fill="#f6f1e6" stroke="#d6ccb8" stroke-width="6"/><path d="M0-190v-30" stroke="#d6ccb8" stroke-width="10"/><path d="M-120-120a26 34 0 0 1 52 0zM68-120a26 34 0 0 1 52 0z" fill="#f6f1e6" stroke="#d6ccb8" stroke-width="5"/></g>`,
    notre: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><rect x="-80" y="-170" width="50" height="170" fill="#d9cdb7"/><rect x="30" y="-170" width="50" height="170" fill="#d9cdb7"/><rect x="-30" y="-120" width="60" height="120" fill="#e5dac5"/><circle cy="-80" r="18" fill="#b98f62"/><path d="M80-60h140v60H80z" fill="#cfc1a8"/><path d="M150-60v-110" stroke="#6f7f86" stroke-width="10"/></g>`,
    louvre: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-80 0L0-90 80 0Z" fill="#a8cfd2" stroke="#6f9ea3" stroke-width="5"/><path d="M0-90L80 0H30z" fill="#87b6ba"/></g>`,
    empire: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cx="80" cy="0" rx="120" ry="20" fill="#000" opacity=".15"/><path d="M-60 0V-260H-44V-380H-28V-440H28V-380H44V-260H60V0Z" fill="#d8cdb8"/><path d="M28-440V-380H44V-260H60V0H30V-440Z" fill="#b2a690"/><path d="M-14-440V-500H14V-440M0-500V-570" stroke="#b2a690" stroke-width="10" fill="#d8cdb8"/></g>`,
    wtc: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-46 0V-60L-30-480H30L46-60V0Z" fill="#a9c3c9"/><path d="M0-480L30-480 46-60V0H0Z" fill="#7f9ea6"/><path d="M0-480V-580" stroke="#7f9ea6" stroke-width="8"/></g>`,
    chrysler: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><rect x="-40" y="-300" width="80" height="300" fill="#d8d1c3"/><path d="M-40-300a40 60 0 0 1 80 0zM-26-340a26 40 0 0 1 52 0z" fill="#c9c3b6" stroke="#8e8a80" stroke-width="5"/><path d="M0-380v-50" stroke="#8e8a80" stroke-width="6"/></g>`,
    liberty: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-50 0h100l-16-60h-68z" fill="#cfc5b2"/><path d="M-14-60l-6-110h40l-6 110z" fill="#7fb5a3"/><circle cy="-182" r="12" fill="#7fb5a3"/><path d="M16-160l20-60" stroke="#7fb5a3" stroke-width="10"/><circle cx="38" cy="-226" r="9" fill="#f2c75c"/></g>`,
    bridgeBk: (x, y, cfg) => { const P = cfg._P, a = P([-73.9993, 40.7085]), b = P([-73.9905, 40.7020]); return `<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" stroke="#9c9486" stroke-width="40"/><g fill="#b98f62">${[0.3, 0.7].map(t => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; return `<path d="M${f(x - 18)} ${f(y)}v-120h36v120z"/>`; }).join('')}</g>`; },
    obelisco: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><ellipse cx="50" cy="0" rx="80" ry="16" fill="#000" opacity=".15"/><path d="M-26 0L-16-300 0-330 16-300 26 0Z" fill="#f6f1e6"/><path d="M0-330 16-300 26 0H4Z" fill="#d6ccb8"/></g>`,
    rosada: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><rect x="-150" y="-90" width="300" height="90" fill="#e6a9a0"/><rect x="-40" y="-120" width="80" height="30" fill="#e6a9a0"/><path d="M-150-90h300" stroke="#c98a80" stroke-width="8"/></g>`,
    caminito: (x, y) => { const c = ['#cc432d', '#f2c75c', '#5f9c9c', '#2f6b4f', '#e6a9a0']; let s = `<g transform="translate(${f(x - 150)} ${f(y)})">`; c.forEach((k, i) => s += `<rect x="${i * 60}" y="${-80 - (i % 2) * 24}" width="60" height="${80 + (i % 2) * 24}" fill="${k}" stroke="#202020" stroke-width="3"/>`); return s + '</g>'; },
    mujer: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-160 0H160" stroke="#f6f1e6" stroke-width="16"/><path d="M-20 0L40-200" stroke="#f6f1e6" stroke-width="12"/><path d="M40-200L-140 0M40-200L-80 0M40-200L-20 0" stroke="#d6ccb8" stroke-width="3"/></g>`,
    colosseo: (x, y) => { let s = `<g transform="translate(${f(x)} ${f(y)})"><ellipse cx="40" cy="0" rx="260" ry="40" fill="#000" opacity=".14"/><path d="M-220 0V-150C-120-190 80-200 220-160V0Z" fill="#dcc79f"/><path d="M120-160C170-170 200-166 220-160V0H120Z" fill="#c4ab80"/>`; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) s += `<path d="M${-200 + i * 44} ${-20 - r * 44}v-18a12 12 0 0 1 24 0v18z" fill="#8a6f4c" opacity=".55"/>`; return s + '</g>'; },
    pietro: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><rect x="-160" y="-120" width="320" height="120" fill="#efe6d4"/><rect x="-60" y="-190" width="120" height="70" fill="#efe6d4"/><path d="M-70-190a70 90 0 0 1 140 0z" fill="#b5c3bf" stroke="#8c9e9a" stroke-width="5"/><path d="M0-280v-30" stroke="#8c9e9a" stroke-width="8"/></g>`,
    pantheon: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-90 0V-80H90V0z" fill="#d8c8a8"/><path d="M-100-80L0-130 100-80z" fill="#cdbb98"/><path d="M-60-80a90 60 0 0 1 120 0" fill="#bfae8c"/></g>`,
    angelo: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><path d="M-130 0v-50h260V0z" fill="#c8ab86"/><rect x="-80" y="-140" width="160" height="90" fill="#d6bd98"/><rect x="-26" y="-190" width="52" height="50" fill="#c8ab86"/></g>`,
    duomo: (x, y) => `<g transform="translate(${f(x)} ${f(y)})"><rect x="-120" y="-80" width="240" height="80" fill="#efe6d4"/><path d="M-70-80a70 110 0 0 1 140 0z" fill="#c9653d"/><rect x="140" y="-220" width="40" height="220" fill="#efe6d4"/></g>`
  };

  /* ---------- Rio de Janeiro ---------- */
  const rioCoast = [[-43.52, -23.05], [-43.505, -23.041], [-43.49, -23.035], [-43.47, -23.031], [-43.455, -23.026], [-43.43, -23.02], [-43.4, -23.014], [-43.37, -23.011], [-43.34, -23.01], [-43.315, -23.01], [-43.3, -23.012], [-43.292, -23.016], [-43.285, -23.014], [-43.28, -23.007], [-43.272, -23.001], [-43.262, -22.998], [-43.252, -22.996], [-43.246, -22.993], [-43.24, -22.99], [-43.234, -22.988], [-43.222, -22.987], [-43.212, -22.986], [-43.2, -22.987], [-43.193, -22.988], [-43.19, -22.9905], [-43.186, -22.9885], [-43.184, -22.985], [-43.181, -22.98], [-43.177, -22.974], [-43.172, -22.968], [-43.167, -22.964], [-43.163, -22.962], [-43.157, -22.963], [-43.156, -22.96], [-43.16, -22.958], [-43.163, -22.957], [-43.159, -22.954], [-43.152, -22.951], [-43.151, -22.948], [-43.156, -22.946], [-43.162, -22.944], [-43.167, -22.946], [-43.17, -22.949], [-43.176, -22.951], [-43.182, -22.949], [-43.184, -22.944], [-43.18, -22.94], [-43.175, -22.938], [-43.172, -22.933], [-43.172, -22.926], [-43.17, -22.92], [-43.165, -22.916], [-43.158, -22.915], [-43.158, -22.905], [-43.166, -22.903], [-43.172, -22.902], [-43.176, -22.896], [-43.185, -22.893], [-43.2, -22.89], [-43.215, -22.885], [-43.23, -22.878], [-43.232, -22.86], [-43.52, -22.86]];
  const niteroi = [[-43.13, -22.86], [-43.128, -22.875], [-43.123, -22.884], [-43.116, -22.892], [-43.11, -22.902], [-43.108, -22.91], [-43.103, -22.916], [-43.109, -22.921], [-43.118, -22.928], [-43.123, -22.936], [-43.116, -22.942], [-43.108, -22.94], [-43.1, -22.946], [-43.094, -22.955], [-43.08, -22.958], [-43.06, -22.962], [-43.06, -22.86]];
  const lagoa = [[-43.212, -22.9625], [-43.2045, -22.9645], [-43.2022, -22.9705], [-43.2045, -22.978], [-43.2115, -22.9815], [-43.219, -22.9785], [-43.2208, -22.972], [-43.2178, -22.9655]];
  const ART_AR = {'ba-caminito': 572 / 760, 'ba-obelisco': 760 / 557, boats: 559 / 820, boteco: 820 / 812, cafe: 820 / 814, centro: 618 / 820, copa: 351 / 820, corcovado: 820 / 816, eiffel: 820 / 546, irmaos: 448 / 820, lapa: 457 / 820, leblon: 613 / 820, 'ny-brown': 621 / 820, 'ny-sky': 820 / 550, pao: 550 / 820, 'paris-bloco': 604 / 820, 'roma-coliseu': 566 / 760, 'roma-trastevere': 589 / 760, santa: 624 / 820, veg: 814 / 820};
  const RIO = {
    id: 'rio', lon0: -43.29, lat0: -22.955, ext: [-43.52, -23.06, -43.06, -22.86], seed: 11, grid: .01,
    home: {lon: -43.199, lat: -22.958, w: 12200},
    land: [rioCoast, niteroi, [[-43.207, -23.022], [-43.2, -23.02], [-43.196, -23.026], [-43.205, -23.029]], [[-43.146, -22.956], [-43.141, -22.955], [-43.14, -22.959], [-43.145, -22.96]]],
    lagoaRing: true,
    water: [lagoa, [[-43.44, -23.015], [-43.4, -23.0075], [-43.36, -23.0035], [-43.33, -23.0015], [-43.33, -22.9985], [-43.36, -22.9995], [-43.4, -23.0035], [-43.44, -23.011]], [[-43.355, -22.992], [-43.33, -22.989], [-43.31, -22.994], [-43.302, -23.004], [-43.307, -23.006], [-43.316, -22.999], [-43.33, -22.995], [-43.355, -22.996]], [[-43.405, -22.985], [-43.372, -22.979], [-43.352, -22.986], [-43.372, -22.991], [-43.405, -22.99]]],
    parks: [[[-43.1742, -22.919], [-43.1728, -22.925], [-43.1732, -22.932], [-43.1755, -22.9365], [-43.1778, -22.9355], [-43.1762, -22.929], [-43.176, -22.921]], [[-43.229, -22.9645], [-43.222, -22.962], [-43.219, -22.968], [-43.226, -22.971]], [[-43.2345, -22.9075], [-43.226, -22.9075], [-43.226, -22.916], [-43.2345, -22.916]]],
    forests: [{pts: [[-43.33, -22.93], [-43.27, -22.922], [-43.245, -22.935], [-43.222, -22.942], [-43.205, -22.951], [-43.222, -22.958], [-43.242, -22.962], [-43.262, -22.975], [-43.282, -22.988], [-43.31, -22.978], [-43.34, -22.955]], n: 220, size: 120},
      {pts: [[-43.52, -22.93], [-43.45, -22.925], [-43.42, -22.95], [-43.44, -22.985], [-43.5, -22.995], [-43.52, -22.985]], n: 120, size: 160}],
    mountains: [
      [-43.48, -22.96, 9000, 1500, 'forest', [[.3, .16, .9], [.62, .18, 1]]], [-43.43, -22.965, 4000, 900, 'forest'],
      [-43.3, -22.945, 6000, 1300, 'forest', [[.35, .15, 1], [.7, .14, .8]]], [-43.268, -22.958, 4200, 1050, 'forest'], [-43.245, -22.952, 3000, 900, 'forest'],
      [-43.228, -22.948, 2200, 760, 'forest'], [-43.2105, -22.9519, 1500, 880, 'forest', [[.5, .14, 1]], 'corcovado'],
      [-43.284, -22.999, 2000, 980, 'granite', [[.45, .2, 1]]], [-43.274, -22.987, 1500, 820, 'hill'],
      [-43.243, -22.9895, 1300, 640, 'granite', [[.32, .12, 1], [.66, .1, .82]]],
      [-43.196, -22.978, 900, 280, 'hill'], [-43.185, -22.958, 1000, 330, 'hill'], [-43.193, -22.946, 900, 420, 'forest'], [-43.168, -22.9585, 800, 260, 'hill'],
      [-43.164, -22.951, 700, 300, 'forest', [[.5, .2, 1]], 'urca'], [-43.196, -22.922, 1800, 330, 'hill'],
      [-43.1, -22.932, 3000, 560, 'forest'], [-43.085, -22.905, 2600, 480, 'hill'], [-43.37, -22.93, 6000, 700, 'hill']],
    trees: [], rows: [
      {pts: [[-43.1865, -22.985], [-43.181, -22.979], [-43.177, -22.9735], [-43.172, -22.9675], [-43.167, -22.9635]], off: [-110, -120], step: 48, w: 34, h: 70, cols: ['#f3eadb', '#e9dcc6', '#f6efe1', '#e2d3bd', '#efe2cf']},
      {pts: [[-43.234, -22.9875], [-43.222, -22.9865], [-43.212, -22.9855], [-43.2, -22.9865], [-43.192, -22.9875]], off: [0, -150], step: 46, w: 34, h: 64, cols: ['#f3eadb', '#e9dcc6', '#f6efe1', '#e2d3bd']},
      {pts: [[-43.44, -23.019], [-43.4, -23.012], [-43.37, -23.0095], [-43.34, -23.0085], [-43.31, -23.0095]], off: [0, -170], step: 140, w: 60, h: 120, cols: ['#e9e4da', '#dcd6ca', '#f3eee4']},
      {pts: [[-43.176, -22.9505], [-43.182, -22.9485], [-43.1835, -22.9445]], off: [-90, 110], step: 50, w: 34, h: 60, cols: ['#efe2cf', '#e2d3bd', '#f3eadb']},
      {pts: [[-43.1752, -22.937], [-43.1752, -22.93], [-43.1752, -22.922]], off: [-120, 0], step: 52, w: 36, h: 62, cols: ['#efe2cf', '#e2d3bd', '#f3eadb']}],
    blocks: [[-43.18, -22.904, 70, 900, 160, 44, ['#d6d9d6', '#c3cbcc', '#e5e1d8', '#b9c6c4']], [-43.196, -22.921, 28, 450, 36, 30, ['#cc432d', '#f2c75c', '#5f9c9c', '#efe2cf', '#e6a9a0'], '#a8492f'], [-43.235, -22.928, 50, 1200, 60, 34, ['#efe2cf', '#e2d3bd', '#f3eadb']], [-43.112, -22.903, 40, 900, 70, 34, ['#efe2cf', '#e2d3bd', '#f3eadb']], [-43.22, -22.979, 34, 700, 50, 32, ['#f3eadb', '#e9dcc6']], [-43.19, -22.953, 46, 650, 60, 32, ['#efe2cf', '#e2d3bd', '#f3eadb']], [-43.181, -22.97, 40, 500, 70, 32, ['#f3eadb', '#e9dcc6', '#f6efe1']], [-43.2, -22.958, 26, 500, 50, 30, ['#efe2cf', '#e2d3bd']], [-43.233, -22.977, 24, 600, 40, 30, ['#efe2cf', '#e2d3bd']], [-43.178, -22.932, 30, 500, 60, 32, ['#efe2cf', '#e2d3bd', '#f3eadb']], [-43.35, -22.999, 30, 2200, 110, 50, ['#e9e4da', '#dcd6ca', '#f3eee4']]],
    avoid: [lagoa],
    sand: [{pts: [[-43.49, -23.034], [-43.47, -23.03], [-43.455, -23.0255], [-43.43, -23.0195], [-43.4, -23.0135], [-43.37, -23.0105], [-43.34, -23.0095], [-43.315, -23.0095], [-43.3, -23.0115]], surf: [0, 110], w: 130},
      {pts: [[-43.272, -23.0005], [-43.262, -22.9975], [-43.252, -22.9955]], surf: [0, 90]},
      {pts: [[-43.234, -22.9875], [-43.222, -22.9865], [-43.212, -22.9855], [-43.2, -22.9865], [-43.192, -22.9875]], surf: [0, 90], walk: [0, -70]},
      {pts: [[-43.1855, -22.9845], [-43.181, -22.9795], [-43.177, -22.9735], [-43.172, -22.9675], [-43.1665, -22.9635], [-43.1635, -22.9622]], surf: [70, 70], walk: [-60, -60], w: 120},
      {pts: [[-43.17, -22.9488], [-43.176, -22.9508], [-43.182, -22.9488], [-43.1835, -22.9445]], w: 80},
      {pts: [[-43.1725, -22.9205], [-43.1715, -22.926], [-43.172, -22.933]], w: 80}],
    roads: [[[-43.183, -22.948], [-43.19, -22.952], [-43.197, -22.9555]], [[-43.178, -22.902], [-43.195, -22.9045], [-43.212, -22.906]], [[-43.3, -23.0], [-43.36, -23.003], [-43.42, -23.008], [-43.48, -23.018]], [[-43.232, -22.984], [-43.25, -22.99], [-43.27, -22.995], [-43.3, -23.0]], [[-43.168, -22.9615], [-43.176, -22.9675], [-43.182, -22.974], [-43.1875, -22.981]], [[-43.205, -22.958], [-43.199, -22.9525], [-43.19, -22.947], [-43.181, -22.94], [-43.177, -22.93], [-43.176, -22.92]], [[-43.215, -22.885], [-43.225, -22.9], [-43.235, -22.915], [-43.24, -22.93]]],
    boats: [{id: 'b1', path: [[-43.19, -23.0], [-43.17, -22.99], [-43.15, -22.975], [-43.14, -22.965]], size: 150, dur: 70},
      {id: 'b2', path: [[-43.25, -23.006], [-43.22, -23.002], [-43.2, -23.006]], size: 130, dur: 60},
      {id: 'f1', sym: 'ferry', path: [[-43.169, -22.9025], [-43.15, -22.8985], [-43.128, -22.894]], size: 220, dur: 46},
      {id: 'b3', path: [[-43.4, -23.03], [-43.36, -23.025], [-43.33, -23.028]], size: 150, dur: 80}],
    anchored: [[-43.173, -22.9455, 0], [-43.1775, -22.9455, 1], [-43.174, -22.942, 2], [-43.169, -22.9425, 1.5]],
    art: [{n: 'corcovado', lon: -43.2105, lat: -22.9505, w: 1700, zb: 30}, {n: 'pao', lon: -43.159, lat: -22.9478, w: 2100, zb: 60}, {n: 'irmaos', lon: -43.244, lat: -22.9878, w: 2200, zb: 40},
      {n: 'copa', lon: -43.1795, lat: -22.9688, w: 2300, lod: 2}, {n: 'santa', lon: -43.1945, lat: -22.9195, w: 1050, lod: 2}, {n: 'lapa', lon: -43.1803, lat: -22.9122, w: 1150, lod: 2},
      {n: 'centro', lon: -43.1755, lat: -22.9018, w: 1250, lod: 2}, {n: 'leblon', lon: -43.2228, lat: -22.9832, w: 1050, lod: 2}, {n: 'veg', lon: -43.2245, lat: -22.9655, w: 820, lod: 2},
      {n: 'veg', lon: -43.2380, lat: -22.9295, w: 820, lod: 2}, {n: 'boats', lon: -43.1455, lat: -22.9135, w: 1250, lod: 2}, {n: 'boats', lon: -43.2105, lat: -23.0005, w: 1000, lod: 2}],
    landmarks: [
      {lon: -43.2105, lat: -22.9519, zb: 2, art: 1, draw: (x, y, c) => LM.cristo(x, y, c)},
      {lon: -43.1566, lat: -22.9488, art: 1, draw: (x, y) => LM.paoDeAcucar(x, y)},
      {lon: -43.16, lat: -22.95, zb: 400, art: 1, draw: (x, y, c) => LM.bondinho(x, y, c)},
      {lon: -43.1803, lat: -22.913, art: 1, draw: (x, y) => LM.arcos(x, y)},
      {lon: -43.2302, lat: -22.9122, draw: (x, y) => LM.maraca(x, y)},
      {lon: -43.1795, lat: -22.8948, draw: (x, y) => LM.amanha(x, y)},
      {lon: -43.17, lat: -22.875, zb: -1e5, draw: (x, y, c) => LM.ponte(x, y, c)}],
    /* panorama gerado no Higgsfield (Nano Banana 3) e retificado por pontos de controle ao nível do chão (praias, lagoa, aeroporto) */
    pano: {src: 'pano-rio', ext: [-43.264, -23.0, -43.121, -22.898], tiles: 2},
    labels: [['Cristo Redentor', -43.2105, -22.9519, 950], ['Pão de Açúcar', -43.1566, -22.9488, 520], ['Lagoa Rodrigo de Freitas', -43.2055, -22.9735, 0], ['Arcos da Lapa', -43.1803, -22.913, 190], ['Maracanã', -43.2302, -22.9122, 200], ['Pedra da Gávea', -43.284, -22.999, 1050], ['Dois Irmãos', -43.243, -22.9895, 520], ['Floresta da Tijuca', -43.28, -22.952, 1400], ['Baía de Guanabara', -43.155, -22.925, 0], ['Museu do Amanhã', -43.1795, -22.8948, 120]]
  };
  RIO._P = proj(RIO.lon0, RIO.lat0);
  /* palmeiras ao longo das praias */
  [[[-43.1855, -22.9838], [-43.1635, -22.9618], 22], [[-43.234, -22.9868], [-43.192, -22.9868], 22], [[-43.47, -23.0295], [-43.31, -23.0085], 26]].forEach(([a, b, n]) => { for (let i = 0; i <= n; i++) { const t = i / n; RIO.trees.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 'palm', 110]); } });

  /* ---------- Paris ---------- */
  const seine = [[2.245, 48.838], [2.262, 48.843], [2.274, 48.85], [2.283, 48.856], [2.292, 48.861], [2.3, 48.864], [2.31, 48.8645], [2.322, 48.8635], [2.332, 48.8605], [2.342, 48.857], [2.35, 48.8545], [2.357, 48.851], [2.366, 48.846], [2.375, 48.841], [2.385, 48.836], [2.4, 48.83], [2.42, 48.825]];
  const PARIS = {
    id: 'paris', lon0: 2.335, lat0: 48.86, ext: [2.25, 48.82, 2.42, 48.9], seed: 21, grid: .01, landBase: '#E8E0C6',
    home: {lon: 2.325, lat: 48.86, w: 7000},
    rivers: [{pts: seine, w: 150}],
    parks: [[[2.25, 48.845], [2.265, 48.85], [2.27, 48.865], [2.262, 48.88], [2.25, 48.88]], [[2.322, 48.8645], [2.334, 48.862], [2.335, 48.8635], [2.323, 48.866]], [[2.334, 48.8455], [2.341, 48.844], [2.342, 48.8485], [2.335, 48.8495]], [[2.293, 48.8575], [2.3, 48.852], [2.304, 48.854], [2.297, 48.8592]], [[2.336, 48.8855], [2.349, 48.8855], [2.349, 48.8895], [2.336, 48.8895]]],
    rows: [], lmScale: 1.7, blocks: [[2.34, 48.868, 300, 3400, 80, 110, ['#efe6d4', '#e8dcc5', '#f3ecdd', '#e4d6bd'], '#8e9ca2', 'mansard'], [2.31, 48.85, 170, 2400, 80, 110, ['#efe6d4', '#e8dcc5', '#f3ecdd'], '#8e9ca2', 'mansard'], [2.375, 48.85, 150, 2200, 80, 110, ['#efe6d4', '#e8dcc5'], '#8e9ca2', 'mansard'], [2.28, 48.87, 80, 1600, 80, 110, ['#efe6d4', '#e8dcc5'], '#8e9ca2', 'mansard']],
    avoid: [seine.map(p => [p[0], p[1] + .0012]).concat(seine.slice().reverse().map(p => [p[0], p[1] - .0012]))],
    trees: seine.filter((p, i) => i % 1 === 0).flatMap(p => [[p[0], p[1] + .0016, 'tree', 150], [p[0] + .003, p[1] - .0016, 'tree', 150]]),
    boats: [{id: 'pb1', path: seine.slice(3, 12), size: 120, dur: 50, sym: 'ferry'}],
    art: [{n: 'eiffel', lon: 2.2945, lat: 48.8578, w: 560, zb: 10}, {n: 'paris-bloco', lon: 2.3475, lat: 48.8592, w: 880, lod: 2}, {n: 'paris-bloco', lon: 2.3405, lat: 48.8835, w: 760, lod: 2, flip: 1}, {n: 'paris-bloco', lon: 2.333, lat: 48.8525, w: 820, lod: 2, flip: 1}, {n: 'paris-bloco', lon: 2.331, lat: 48.8712, w: 860, lod: 2}, {n: 'paris-bloco', lon: 2.307, lat: 48.8665, w: 700, lod: 2, flip: 1}], blockK: .3,
    landmarks: [{lon: 2.2945, lat: 48.8584, art: 1, draw: (x, y) => LM.eiffel(x, y)}, {lon: 2.295, lat: 48.8738, draw: (x, y) => LM.arc(x, y)}, {lon: 2.343, lat: 48.8867, draw: (x, y) => LM.sacre(x, y)}, {lon: 2.3499, lat: 48.853, draw: (x, y) => LM.notre(x, y)}, {lon: 2.3364, lat: 48.861, draw: (x, y) => LM.louvre(x, y)}],
    labels: [['Torre Eiffel', 2.2945, 48.8584, 560], ['Arco do Triunfo', 2.295, 48.8738, 220], ['Sacré-Cœur', 2.343, 48.8867, 240], ['Notre-Dame', 2.3499, 48.853, 200], ['Louvre', 2.3364, 48.861, 110], ['Rio Sena', 2.31, 48.8635, 0], ['Montmartre', 2.343, 48.8875, 0]]
  };

  /* ---------- Nova York ---------- */
  const manhattan = [[-74.017, 40.7], [-74.012, 40.705], [-74.009, 40.72], [-74.012, 40.735], [-74.01, 40.75], [-74.003, 40.762], [-73.993, 40.775], [-73.982, 40.79], [-73.97, 40.806], [-73.958, 40.82], [-73.94, 40.82], [-73.93, 40.8], [-73.938, 40.79], [-73.943, 40.778], [-73.958, 40.76], [-73.968, 40.745], [-73.972, 40.735], [-73.975, 40.712], [-73.995, 40.708], [-74.005, 40.702]];
  const NY = {
    id: 'nova-york', lon0: -73.98, lat0: 40.75, ext: [-74.06, 40.675, -73.9, 40.82], seed: 31, grid: .01,
    home: {lon: -73.985, lat: 40.745, w: 9000}, lmScale: 1.4,
    land: [manhattan, [[-73.99, 40.7], [-73.97, 40.71], [-73.96, 40.73], [-73.955, 40.745], [-73.94, 40.76], [-73.93, 40.775], [-73.92, 40.79], [-73.9, 40.8], [-73.9, 40.675], [-74.0, 40.675], [-74.012, 40.69]], [[-74.06, 40.675], [-74.035, 40.7], [-74.03, 40.72], [-74.025, 40.75], [-74.01, 40.77], [-73.99, 40.8], [-73.97, 40.82], [-74.06, 40.82]], [[-74.047, 40.6885], [-74.042, 40.6885], [-74.042, 40.6905], [-74.047, 40.6905]]],
    parks: [[[-73.9819, 40.7681], [-73.973, 40.7644], [-73.9493, 40.7968], [-73.958, 40.8006]]],
    blocks: [[-74.008, 40.709, 60, 900, 380, 56, ['#d6d9d6', '#c3cbcc', '#b9c6c4', '#e5e1d8']], [-73.99, 40.75, 120, 2200, 300, 56, ['#d6d9d6', '#c3cbcc', '#b9c6c4', '#e5e1d8', '#cdb9a0']], [-73.97, 40.785, 60, 1500, 160, 50, ['#e5e1d8', '#cdb9a0']], [-73.955, 40.69, 60, 2500, 60, 44, ['#b8694f', '#a65d47', '#c98466'], '#7d3f2f'], [-74.04, 40.735, 40, 2200, 90, 50, ['#d6d9d6', '#e5e1d8']]],
    avoid: [[[-73.9819, 40.7681], [-73.973, 40.7644], [-73.9493, 40.7968], [-73.958, 40.8006]]],
    trees: [], forests: [{pts: [[-73.9819, 40.7681], [-73.973, 40.7644], [-73.9493, 40.7968], [-73.958, 40.8006]], n: 60, size: 90}],
    boats: [{id: 'nb1', sym: 'ferry', path: [[-74.015, 40.697], [-74.03, 40.692], [-74.04, 40.685]], size: 200, dur: 40}, {id: 'nb2', path: [[-74.02, 40.73], [-74.018, 40.76], [-74.0, 40.79]], size: 130, dur: 60}],
    art: [{n: 'ny-sky', lon: -73.981, lat: 40.7478, w: 1150, zb: 10}, {n: 'ny-brown', lon: -74.0025, lat: 40.7322, w: 920, lod: 2}, {n: 'ny-brown', lon: -73.9905, lat: 40.6935, w: 820, lod: 2, flip: 1}, {n: 'ny-brown', lon: -73.977, lat: 40.784, w: 820, lod: 2, flip: 1}, {n: 'ny-sky', lon: -74.008, lat: 40.7095, w: 900, lod: 2, flip: 1}], blockK: .35,
    landmarks: [{lon: -73.9857, lat: 40.7484, art: 1, draw: (x, y) => LM.empire(x, y)}, {lon: -74.0134, lat: 40.7127, draw: (x, y) => LM.wtc(x, y)}, {lon: -73.9755, lat: 40.7516, art: 1, draw: (x, y) => LM.chrysler(x, y)}, {lon: -74.0445, lat: 40.6892, draw: (x, y) => LM.liberty(x, y)}, {lon: -73.995, lat: 40.705, zb: 300, draw: (x, y, c) => LM.bridgeBk(x, y, c)}],
    labels: [['Empire State', -73.9857, 40.7484, 600], ['One World Trade', -74.0134, 40.7127, 600], ['Central Park', -73.9654, 40.7826, 0], ['Estátua da Liberdade', -74.0445, 40.6892, 260], ['Ponte do Brooklyn', -73.995, 40.7055, 140], ['Brooklyn', -73.95, 40.69, 0]]
  };
  NY._P = proj(NY.lon0, NY.lat0);

  /* ---------- Buenos Aires ---------- */
  const BA = {
    id: 'buenos-aires', lon0: -58.405, lat0: -34.605, ext: [-58.48, -34.65, -58.33, -34.56], seed: 41, grid: .01,
    home: {lon: -58.395, lat: -34.6, w: 9000}, lmScale: 1.7,
    land: [[[-58.48, -34.56], [-58.42, -34.56], [-58.39, -34.575], [-58.375, -34.585], [-58.365, -34.595], [-58.362, -34.61], [-58.357, -34.625], [-58.352, -34.635], [-58.356, -34.65], [-58.48, -34.65]], [[-58.36, -34.6], [-58.345, -34.605], [-58.34, -34.625], [-58.352, -34.628], [-58.358, -34.61]]],
    water: [[[-58.3655, -34.602], [-58.364, -34.602], [-58.364, -34.622], [-58.3655, -34.622]]],
    parks: [[[-58.43, -34.565], [-58.405, -34.572], [-58.41, -34.582], [-58.425, -34.582], [-58.435, -34.575]], [[-58.392, -34.6085], [-58.388, -34.6085], [-58.388, -34.6105], [-58.392, -34.6105]]],
    blocks: [[-58.395, -34.6, 260, 3200, 130, 100, ['#efe6d4', '#e8dcc5', '#d6d9d6', '#e6d2b5']], [-58.43, -34.59, 160, 2600, 80, 95, ['#efe6d4', '#e8dcc5', '#e6d2b5']], [-58.37, -34.625, 80, 1500, 60, 90, ['#efe6d4', '#e6a9a0', '#f2c75c']]],
    forests: [{pts: [[-58.43, -34.565], [-58.405, -34.572], [-58.41, -34.582], [-58.425, -34.582], [-58.435, -34.575]], n: 50, size: 110}],
    boats: [{id: 'ab1', path: [[-58.34, -34.57], [-58.345, -34.59], [-58.335, -34.6]], size: 150, dur: 60}],
    art: [{n: 'ba-obelisco', lon: -58.3816, lat: -34.6042, w: 620, zb: 10}, {n: 'ba-caminito', lon: -58.3633, lat: -34.6398, w: 1050, lod: 2}, {n: 'ba-caminito', lon: -58.373, lat: -34.6215, w: 820, lod: 2, flip: 1}], blockK: .35,
    landmarks: [{lon: -58.3816, lat: -34.6037, art: 1, draw: (x, y) => LM.obelisco(x, y)}, {lon: -58.3703, lat: -34.6081, draw: (x, y) => LM.rosada(x, y)}, {lon: -58.3633, lat: -34.6394, art: 1, draw: (x, y) => LM.caminito(x, y)}, {lon: -58.3646, lat: -34.6081, draw: (x, y) => LM.mujer(x, y)}],
    labels: [['Obelisco', -58.3816, -34.6037, 360], ['Casa Rosada', -58.3703, -34.6081, 140], ['Caminito', -58.3633, -34.6394, 130], ['Puerto Madero', -58.3646, -34.612, 0], ['Palermo', -58.42, -34.577, 0], ['Río de la Plata', -58.345, -34.58, 0]]
  };

  /* ---------- Roma ---------- */
  const tevere = [[12.455, 41.925], [12.463, 41.915], [12.468, 41.908], [12.466, 41.903], [12.47, 41.898], [12.475, 41.893], [12.478, 41.889], [12.476, 41.884], [12.47, 41.879], [12.468, 41.872], [12.465, 41.865]];
  const ROMA = {
    id: 'roma', lon0: 12.48, lat0: 41.895, ext: [12.43, 41.865, 12.53, 41.925], seed: 51, grid: .01, landBase: '#EADFC6',
    home: {lon: 12.478, lat: 41.896, w: 6000}, lmScale: 1.6,
    rivers: [{pts: tevere, w: 110}],
    parks: [[[12.48, 41.911], [12.495, 41.9085], [12.5, 41.915], [12.485, 41.918]], [[12.455, 41.885], [12.465, 41.885], [12.465, 41.895], [12.458, 41.896]]],
    blocks: [[12.48, 41.9, 260, 2600, 60, 95, ['#e6b07a', '#d99a68', '#efcf9c', '#e8bf8d'], '#b4583c'], [12.465, 41.89, 90, 1300, 50, 90, ['#e6b07a', '#efcf9c'], '#b4583c'], [12.5, 41.89, 110, 1500, 60, 95, ['#e6b07a', '#efcf9c'], '#b4583c']],
    avoid: [tevere.map(p => [p[0] + .0012, p[1]]).concat(tevere.slice().reverse().map(p => [p[0] - .0012, p[1]]))],
    trees: [[12.488, 41.913, 'pine', 120], [12.492, 41.912, 'pine', 120], [12.485, 41.915, 'pine', 120], [12.46, 41.889, 'pine', 130], [12.462, 41.892, 'pine', 120], [12.495, 41.886, 'pine', 120], [12.5, 41.887, 'pine', 120]],
    forests: [{pts: [[12.48, 41.911], [12.495, 41.9085], [12.5, 41.915], [12.485, 41.918]], n: 40, size: 110, sym: 'pine'}],
    art: [{n: 'roma-coliseu', lon: 12.4922, lat: 41.8898, w: 680, zb: 10}, {n: 'roma-trastevere', lon: 12.469, lat: 41.8885, w: 720, lod: 2}, {n: 'roma-trastevere', lon: 12.4735, lat: 41.8985, w: 620, lod: 2, flip: 1}, {n: 'roma-trastevere', lon: 12.4855, lat: 41.9035, w: 600, lod: 2}], blockK: .35,
    landmarks: [{lon: 12.4922, lat: 41.8902, art: 1, draw: (x, y) => LM.colosseo(x, y)}, {lon: 12.4534, lat: 41.9022, draw: (x, y) => LM.pietro(x, y)}, {lon: 12.4769, lat: 41.8986, draw: (x, y) => LM.pantheon(x, y)}, {lon: 12.4663, lat: 41.9031, draw: (x, y) => LM.angelo(x, y)}],
    labels: [['Coliseu', 12.4922, 41.8902, 220], ['São Pedro', 12.4534, 41.9022, 320], ['Pantheon', 12.4769, 41.8986, 150], ["Castel Sant'Angelo", 12.4663, 41.9031, 200], ['Rio Tibre', 12.473, 41.9, 0], ['Trastevere', 12.468, 41.887, 0]]
  };

  const CFG = {rio: RIO, paris: PARIS, 'nova-york': NY, 'buenos-aires': BA, roma: ROMA};
  for (const k in CFG) CFG[k]._P = CFG[k]._P || proj(CFG[k].lon0, CFG[k].lat0);
  const cache = {};
  return {
    has: id => !!CFG[id],
    get(id) { if (!CFG[id]) return null; if (!cache[id]) { const c = CFG[id], r = make(c); cache[id] = Object.assign({cfg: c, labels: c.labels || []}, r); } return cache[id]; },
    proj
  };
})();
