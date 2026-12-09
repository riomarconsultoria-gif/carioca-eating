(() => {
  const {destinations, restaurants, hoods, cuisines, occasions, prices, REELS, esc, img, cuisineName} = window.CE;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], RM = matchMedia('(prefers-reduced-motion: reduce)');

  const G = window.gsap && !RM.matches ? gsap : null;
  $('#hero-seal').innerHTML = window.SEAL.editorial({bg: '#F7F3EA'});
  $('#hero-stamp-a').innerHTML = window.SEAL.city(destinations[0]);
  $('#seal-ed').innerHTML = window.SEAL.editorial();
  $('#seal-co').innerHTML = window.SEAL.partner();

  /* 08 selo: uma única cena que muda de suporte conforme a rolagem (selo, papel, adesivo/placa, porta, plataforma) */
  (() => {
    const sec = $('#selo'); if (!sec) return;
    const face = sec.querySelector('.tr-seal__face');
    sec.querySelector('.tr-card__seal').innerHTML = window.SEAL.editorial({bg: '#F7F3EA'});
    const steps = [...sec.querySelectorAll('.trust__steps li')];
    const dots = [...sec.querySelectorAll('.trust__dots button')];
    const on = i => { steps.forEach((li, k) => li.classList.toggle('is-on', k === i)); dots.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
    if (!G || !window.ScrollTrigger) { on(0); steps.forEach(li => li.classList.add('is-on')); return; }
    const q = s => sec.querySelector(s), seal = q('.tr-seal');
    const mm = gsap.matchMedia();
    mm.add({mob: '(max-width: 900px)', desk: '(min-width: 901px)'}, ctx => {
      if (ctx.conditions.mob) sec.classList.add('is-pinned');
      const tl = gsap.timeline({defaults: {ease: 'power2.inOut', duration: 1}, scrollTrigger: {
        trigger: q('.trust__pin'), start: ctx.conditions.mob ? 'top top' : 'center center', end: '+=320%', pin: true, scrub: .6
      }, onUpdate: () => on(['paper', 'plate', 'door', 'web'].filter(l => tl.time() >= tl.labels[l] - .1).length)});
      // 1 revelação
      /* o selo já está visível no HTML; aqui só respira, para nunca haver painel vazio */
      tl.addLabel('seal').fromTo(seal, {rotate: -4, scale: .94}, {rotate: 0, scale: 1, duration: .8, ease: 'power3.out'})
        .to({}, {duration: .3})
      // 2 papel: impresso a uma cor no cardápio
        .to(q('.tr-paper'), {opacity: 1, y: 0, duration: .7}, 'paper')
        .fromTo(q('.tr-paper'), {y: '30%'}, {y: '0%', duration: .7}, 'paper')
        .to(seal, {scale: .56, top: '64%', rotate: -6, duration: .7}, 'paper')
        .to(q('.f-sticker'), {opacity: 0, duration: .4}, 'paper+=.2')
        .to(q('.f-ink'), {opacity: 1, duration: .4}, 'paper+=.2')
        .to({}, {duration: .3})
      // 3 adesivo e placa: sai do papel e ganha volume
        .to(q('.tr-paper'), {opacity: 0, y: '-12%', duration: .6}, 'plate')
        .to(seal, {scale: .9, top: '50%', rotate: 0, rotationX: 14, rotationY: -16, duration: .7}, 'plate')
        .to(q('.f-ink'), {opacity: 0, duration: .35}, 'plate+=.2')
        .to(q('.f-plaque'), {opacity: 1, duration: .35}, 'plate+=.2')
        .to(seal, {rotationX: 0, rotationY: 0, duration: .5})
        .to({}, {duration: .2})
      // 4 na porta: a placa vai para a tabuleta do boteco
        .to(q('.tr-shop'), {opacity: 1, duration: .6}, 'door')
        .fromTo(q('.tr-shop img'), {scale: 1.5, transformOrigin: '72% 49%'}, {scale: 1, duration: .9}, 'door')
        .to(seal, {scale: .17, left: '70.6%', top: '49.4%', duration: .9}, 'door')
        .to({}, {duration: .3})
      // 5 plataforma: ficha, pino no atlas e selo compacto
        .to(seal, {opacity: 0, duration: .3}, 'web')
        .to(q('.tr-shop'), {opacity: .25, filter: 'blur(6px)', duration: .6}, 'web')
        .fromTo(q('.tr-card'), {opacity: 0, y: 40}, {opacity: 1, y: 0, duration: .6}, 'web')
        .fromTo(q('.tr-card__seal'), {scale: 1.8, rotate: -20, opacity: 0}, {scale: 1, rotate: -8, opacity: 1, duration: .5, ease: 'back.out(2)'}, 'web+=.35')
        .to({}, {duration: .4});
      /* seleção direta: cada número leva a cena até a aplicação dele */
      const go = e => { const d = e.target.closest('[data-i]'), li = e.target.closest('.trust__steps li'); if (!d && !li) return; const i = d ? +d.dataset.i : steps.indexOf(li), st = tl.scrollTrigger; scrollTo({top: st.labelToScroll(['seal', 'paper', 'plate', 'door', 'web'][i]) + 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); };
      sec.addEventListener('click', go);
      return () => { sec.classList.remove('is-pinned'); sec.removeEventListener('click', go); };
    });
  })();

  /* 01 hero: tipografia cinética, a foto da Vic no arco, pratos em formas orgânicas, rota que se desenha e carimbos.
     Nada fica escondido antes do script: a animação parte do estado visível. */
  const stage = $('#hero-stage'), route = $('#hero-route');
  if (G) {
    const h1 = $('#hero-h'), sp = window.SplitText ? new SplitText(h1, {type: 'lines,words,chars', mask: 'lines'}) : null;
    const accent = sp ? sp.chars.filter(c => c.closest('.h2l--accent')) : [];
    const len = route.getTotalLength();
    const tl = gsap.timeline({defaults: {ease: 'ce'}});
    if (sp) tl.from(sp.lines, {yPercent: 110, duration: .9, stagger: .09}, 0).from(accent, {yPercent: 120, rotate: 8, duration: .7, stagger: .022, ease: 'back.out(1.6)'}, .32);
    tl.from('.hero2__kicker,.hero2__lead,.hero2__actions,.hero2__sign,.hero2__coord', {y: 16, opacity: 0, duration: .7, stagger: .07}, .35)
      .from('.hero2__archin', {clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut'}, .05)
      .from('.hero2__archin img', {scale: 1.25, duration: 1.6, ease: 'power3.out'}, .05)
      .from('.hero2__topo path', {strokeDasharray: 900, strokeDashoffset: 900, duration: 1.8, stagger: .06, ease: 'power2.out'}, .2)
      .from('.hero2__blob', {scale: 0, rotate: -25, duration: .9, stagger: .1, ease: 'back.out(1.5)', transformOrigin: '50% 60%'}, .55)
      .fromTo(route, {strokeDasharray: `${len} ${len}`, strokeDashoffset: len}, {strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut', onComplete: () => route.removeAttribute('style')}, .6)
      .from('.hero2__pin', {scale: 0, transformOrigin: '50% 50%', duration: .4, stagger: .2, ease: 'back.out(3)'}, 1.7)
      .from('.hero2__stamp', {scale: 1.7, opacity: 0, rotate: '+=18', duration: .55, stagger: .22, ease: 'stamp'}, 1.15)
      .to(stage, {x: 3, duration: .05, yoyo: true, repeat: 3, ease: 'none'}, 1.5);
    if (sp) tl.add(() => sp.revert());
    /* câmera simulada: planos andam em velocidades diferentes ao rolar, sem prender o scroll */
    if (window.ScrollTrigger) {
      $$('#hero-stage [data-depth]').forEach(el => gsap.to(el, {yPercent: -9 * +el.dataset.depth, ease: 'none', scrollTrigger: {trigger: '.hero2', start: 'top top', end: 'bottom top', scrub: .6}}));
      gsap.to('.hero2__archin img', {scale: 1.08, ease: 'none', scrollTrigger: {trigger: '.hero2', start: 'top top', end: 'bottom top', scrub: .6}});
    }
    /* paralaxe pelo ponteiro, só em telas com mouse */
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      const layers = $$('#hero-stage [data-depth]').map(el => ({x: gsap.quickTo(el, 'x', {duration: .9, ease: 'power3'}), y: gsap.quickTo(el, 'y', {duration: .9, ease: 'power3'}), d: +el.dataset.depth}));
      $('.hero2').addEventListener('pointermove', e => { const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; layers.forEach(l => { l.x(nx * 22 * l.d); l.y(ny * 14 * l.d); }); });
    }
  }

  /* vídeos do hero: sem som, só tocam com o hero na tela e sem "reduzir movimento" */
  const vids = $$('.hero-vid');
  if (!RM.matches && 'IntersectionObserver' in window) {
    const vio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), {threshold: .15});
    vids.forEach(v => vio.observe(v));
    document.addEventListener('visibilitychange', () => { if (document.hidden) vids.forEach(v => v.pause()); });
  }

  /* 02 descoberta */
  const disc = window.DISCOVER($('#disc-home'), {limit: 6});
  if (G && window.ScrollTrigger) gsap.from('.search2__edge path', {attr: {d: 'M0 60V60q30 0 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0 60 0V60z'}, ease: 'none', scrollTrigger: {trigger: '#busca', start: 'top bottom', end: 'top 60%', scrub: true}});

  /* 03 favoritos: composição editorial assimétrica */
  const R = id => restaurants.find(r => r.id === id);
  const fav = (r, cls, seal) => `<a class="fav ${cls}" href="ficha.html#${r.id}"><div class="fav__img"><img src="${img(r.img)}" alt="" loading="lazy"></div>${seal ? `<div class="fav__seal" aria-hidden="true">${window.SEAL.editorial()}</div>` : ''}<div class="fav__meta"><span class="demo-tag">Ficha modelo</span><span>${esc(window.CE.hoodName(r))} · ${esc(cuisineName(r.cuisine))}</span></div><h3>${esc(r.name)}</h3><blockquote>O comentário da Vic sobre este lugar entra aqui, com as palavras dela.</blockquote></a>`;
  $('#favs').innerHTML = fav(R('peixe-urca'), 'fav--a', true) + fav(R('italiano-botafogo'), 'fav--b') + fav(R('doces-copacabana'), 'fav--c') +
    `<div class="fav fav--d"><div class="quote-card"><p>“Favorito é o que eu repetiria amanhã.”</p><span class="small" style="color:#3d3a33">Proposta de frase para a Vic aprovar</span></div></div>`;

  /* 04 atlas */
  /* o atlas lembra o destino escolhido ao voltar para a home; #atlas-paris abre direto em Paris */
  const hashDest = (location.hash.match(/^#atlas-([a-z-]+)/) || [])[1];
  let startDest = 'rio'; try { startDest = sessionStorage.getItem('ce-atlas-dest') || 'rio'; } catch (e) {}
  if (hashDest && destinations.some(d => d.id === hashDest)) startDest = hashDest;
  if (!destinations.some(d => d.id === startDest)) startDest = 'rio';
  window.atlas = window.ATLAS.mount($('#atlas-root'), {start: startDest});
  if (hashDest) requestAnimationFrame(() => $('#atlas').scrollIntoView());

  /* 05 descobertas em formato de Reel (vídeo só abre sob demanda, no Instagram) */
  const covers = ['vic-sushi', 'prato-burger', 'vic-jantar', 'prato-bistro', 'prato-bowls', 'vic-drink', 'prato-cookie'];
  $('#reels').innerHTML = REELS.map((u, i) => `<a class="reel" href="${u}" target="_blank" rel="noopener"><img src="${img(covers[i])}" alt="" loading="lazy"><span class="reel__play" aria-hidden="true"><svg viewBox="0 0 14 14"><path d="M2 1l11 6-11 6z"/></svg></span><span class="reel__shade"></span><span class="reel__body"><b>Descoberta ${String(i + 1).padStart(2, '0')}</b><span>Lugar e ficha a vincular · abrir Reel</span></span></a>`).join('');

  /* 06 vontade: galeria horizontal ligada ao scroll no desktop, arraste no celular */
  const craveImg = {italiano: 'prato-carne-massa', japones: 'vic-sushi', frances: 'prato-bistro', 'frutos-do-mar': 'vic-moqueca', doces: 'prato-cookie', brunch: 'prato-bowls'}; // só fotos em que o prato aparece
  $('#crave-track').innerHTML = cuisines.map(([id, name, line]) => { const n = restaurants.filter(r => r.cuisine === id).length, ph = craveImg[id];
    return `<a class="crave ${ph ? '' : 'crave--type'}" href="explorar.html#cozinha-${id}"><div class="crave__img">${ph ? `<img src="${img(ph)}" alt="" loading="lazy">` : `${window.CE.cuiIcon(id, 'crave__ico')}<small>Foto da Vic em breve</small>`}<i class="crave__badge">${window.CE.cuiIcon(id)}</i></div><h3>${esc(name)}</h3><p>${esc(line)} ${n} ${n === 1 ? 'ficha' : 'fichas'}.</p></a>`; }).join('');
  const pin = $('#crave-pin'), track = $('#crave-track'), mqD = matchMedia('(min-width: 821px)');
  let travel = 0;
  const measure = () => { if (!mqD.matches || RM.matches) { pin.style.removeProperty('--travel'); track.style.transform = ''; travel = 0; return; } travel = Math.max(0, track.scrollWidth - innerWidth); pin.style.setProperty('--travel', travel + 'px'); onS(); };
  const onS = () => { if (!travel) return; const r = pin.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); track.style.transform = `translate3d(${-p * travel}px,0,0)`; };
  addEventListener('scroll', onS, {passive: true}); addEventListener('resize', measure); measure();
  track.addEventListener('focusin', e => { if (!travel) return; const a = e.target.closest('.crave'); if (!a || !a.matches(':focus-visible')) return; /* só foco por teclado: o clique do mouse não pode pular a página */ const i = [...track.children].indexOf(a), p = i / (track.children.length - 1); scrollTo({top: pin.getBoundingClientRect().top + scrollY + p * (pin.offsetHeight - innerHeight), behavior: 'auto'}); });

  /* arraste com o mouse: no desktop a faixa anda com a rolagem da página, então o arraste rola a página; no celular, rola a própria faixa. Sem pontos de encaixe, com inércia. */
  {
    const room = () => pin.offsetHeight - innerHeight, top0 = () => pin.getBoundingClientRect().top + scrollY;
    const get = () => travel ? Math.min(1, Math.max(0, (scrollY - top0()) / room())) * travel : track.scrollLeft;
    const set = x => { if (travel) { x = Math.min(travel, Math.max(0, x)); scrollTo({top: top0() + x / travel * room(), behavior: 'instant'}); } else track.scrollLeft = x; };
    const D = {id: null, x0: 0, s0: 0, moved: false, v: 0, t: 0, lx: 0, raf: 0, block: false};
    const end = () => { if (D.id === null) return; try { track.releasePointerCapture(D.id); } catch (e) {} D.id = null; track.classList.remove('is-grab');
      if (!D.moved) return; D.block = true; setTimeout(() => { D.block = false; }, 60); if (performance.now() - D.t > 90 || RM.matches) D.v = 0;
      let v = D.v * 16; const f = () => { v *= .95; if (Math.abs(v) < .15) return; set(get() - v); D.raf = requestAnimationFrame(f); }; D.raf = requestAnimationFrame(f); };
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; cancelAnimationFrame(D.raf); Object.assign(D, {id: e.pointerId, x0: e.clientX, s0: get(), moved: false, v: 0, t: performance.now(), lx: e.clientX}); track.classList.add('is-grab'); });
    track.addEventListener('pointermove', e => { if (D.id !== e.pointerId) return; if (!(e.buttons & 1)) return end(); const dx = e.clientX - D.x0;
      if (!D.moved && Math.abs(dx) > 6) { D.moved = true; try { track.setPointerCapture(e.pointerId); } catch (er) {} }
      if (D.moved) { const now = performance.now(), dt = Math.max(1, now - D.t); D.v = .8 * ((e.clientX - D.lx) / dt) + .2 * D.v; D.t = now; D.lx = e.clientX; set(D.s0 - dx); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => track.addEventListener(k, end)); addEventListener('blur', end);
    track.addEventListener('click', e => { if (D.block) { e.preventDefault(); e.stopPropagation(); } }, true);
    track.addEventListener('dragstart', e => e.preventDefault());
    addEventListener('wheel', () => cancelAnimationFrame(D.raf), {passive: true});
  }

  /* 07 postais: foto real quando existe, mapa ilustrado quando não */
  const scenePic = id => { const s = window.SCENES.get(id); if (!s) return ''; const h = s.cfg.home, [x, y] = s.P([h.lon, h.lat]), w = h.w * .9, hh = w * .75; return `<svg class="scene" data-l="2" viewBox="${x - w / 2} ${y - hh / 2} ${w} ${hh}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s.svg}</svg>`; };
  const pc = (d, wide, photo) => `<a class="postcard ${wide ? 'postcard--wide' : ''}" href="destino.html#${d.id}"><div class="postcard__img">${photo ? `<img src="${img(photo)}" alt="" loading="lazy">` : scenePic(d.id)}</div><div class="postcard__row"><div><h3>${esc(d.city)}</h3><p class="small">${esc(d.blurb)}</p></div><div class="postcard__stamp" aria-hidden="true">${window.SEAL.city(d)}</div></div></a>`;
  const D = id => destinations.find(d => d.id === id);
  $('#postcards').innerHTML = pc(D('rio'), true, 'vic-ipanema') + pc(D('paris')) + pc(D('nova-york')) + pc(D('buenos-aires')) + pc(D('roma'));
  const pcLoad = s => s.querySelectorAll('image[data-src]:not(.d3)').forEach(im => { im.classList.add('is-ld'); im.setAttribute('href', im.dataset.src); });
  document.querySelectorAll('#postcards svg.scene').forEach(s => { try { s.pauseAnimations(); } catch (e) {} if (!('IntersectionObserver' in window)) return pcLoad(s); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { pcLoad(s); o.disconnect(); } }, {rootMargin: '600px'}).observe(s); });
  $('#dest-strip').innerHTML = destinations.map(d => `<a class="dest-pill" href="destino.html#${d.id}">${esc(d.city)} <small>${d.cc}</small></a>`).join('');

  /* 07b diário de bordo: foto → mapa. A foto voa até o atlas e a cidade pousa por baixo dela */
  const DIARY = [['rio', 'vic-ipanema', 'Ipanema, Rio de Janeiro', 'A Vic num terraço sobre a praia de Ipanema, com o Dois Irmãos ao fundo', 'big'], ['rio', 'vic-brinde', 'Rio de Janeiro', 'A Vic brindando com uma taça de vinho branco num restaurante do Rio', 'tall']];
  const stampsD = destinations.filter(d => d.hl && !DIARY.some(x => x[0] === d.id));
  $('#diary').innerHTML = DIARY.map(([id, ph, cap, alt, k]) => `<button type="button" class="dpage dpage--${k}" data-go="${id}" aria-label="${esc(cap)}: abrir no atlas"><img src="${img(ph)}" alt="${esc(alt)}" loading="lazy"><span class="dpage__cap"><b>${esc(cap)}</b><span>Abrir no atlas</span></span></button>`).join('') +
    `<div class="dstamps" role="list">${stampsD.map(d => `<button type="button" role="listitem" class="dstamp" data-go="${d.id}" style="--dc:${d.color}" aria-label="${esc(d.city)}: abrir no atlas"><img src="assets/img/hl/${d.hl}.jpg" alt="" loading="lazy" width="72" height="72"><b>${d.code}</b><span>${esc(d.city)}</span></button>`).join('')}</div>`;
  $('#diary').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; const id = b.dataset.go, im = b.querySelector('img'), mapEl = $('#atlas-root .map');
    if (RM.matches || !window.gsap || !im) { $('#atlas').scrollIntoView(); return window.atlas.go(id); }
    const r0 = im.getBoundingClientRect(), fly = im.cloneNode(); fly.className = 'dfly'; fly.removeAttribute('loading'); Object.assign(fly.style, {left: r0.left + 'px', top: r0.top + 'px', width: r0.width + 'px', height: r0.height + 'px'}); document.body.appendChild(fly);
    mapEl.scrollIntoView({block: 'center'}); const r1 = mapEl.getBoundingClientRect(); window.atlas.go(id);
    gsap.to(fly, {left: r1.left, top: r1.top, width: r1.width, height: r1.height, borderRadius: 0, duration: .8, ease: 'power3.inOut'}); gsap.to(fly, {opacity: 0, filter: 'blur(6px)', duration: .45, delay: .5, onComplete: () => fly.remove()}); });
  if (window.gsap && !RM.matches) gsap.from('#diary > *', {y: 40, opacity: 0, rotate: (i) => [-2, 2, -1, 0][i] || 0, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: window.ScrollTrigger ? {trigger: '#diary', start: 'top 80%'} : undefined});

  /* 10 newsletter: na prévia nada é enviado */
  $('#nf').addEventListener('submit', e => { e.preventDefault(); const em = $('#ne'), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim()), c = $('#nc').checked, err = $('#ne-err');
    err.textContent = !ok ? 'Confira o e-mail: falta algo no endereço.' : !c ? 'Marque o consentimento para continuar.' : '';
    if (!ok) { em.focus(); return; } if (!c) { $('#nc').focus(); return; }
    e.target.innerHTML = `<p class="ok" role="status">Prévia: a inscrição de ${esc(em.value.trim())} não foi enviada. O envio real liga a um serviço de newsletter com confirmação por e-mail.</p>`; });
})();
