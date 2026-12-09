(() => {
  const S = window.SEAL, $ = id => document.getElementById(id);
  $('cmp-ed').innerHTML = S.editorial();
  $('cmp-co').innerHTML = S.partner();
  $('pp-seal').innerHTML = S.partner();
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || RM) return;
  gsap.from('.b2b-hero__fig img', {y: 40, opacity: 0, duration: 1, stagger: .15, ease: 'power3.out'});
  if (!window.ScrollTrigger) return;
  gsap.to('.b2b-hero__phone', {yPercent: -12, ease: 'none', scrollTrigger: {trigger: '.b2b-hero', start: 'top top', end: 'bottom top', scrub: true}});
  gsap.utils.toArray('.b2b-mocks figure, .b2b-cards article, .b2b-steps li').forEach((el, i) => gsap.from(el, {y: 30, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: {trigger: el, start: 'top 88%'}}));
  gsap.utils.toArray('.b2b-mocks img').forEach(img => gsap.fromTo(img, {scale: 1.12}, {scale: 1, ease: 'none', scrollTrigger: {trigger: img, start: 'top bottom', end: 'bottom top', scrub: true}}));
})();
/* V4 · selo inteligente: passos clicáveis + avanço automático só enquanto a seção está na tela e o usuário não interagiu */
(() => {
  const st = document.querySelector('.ss__stage'); if (!st) return;
  const bs = [...document.querySelectorAll('.ss__steps button')]; let i = 0, auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, t, vis = false;
  const set = k => { i = k; st.dataset.s = k; bs.forEach((b, j) => b.setAttribute('aria-pressed', j === k)); };
  bs.forEach((b, k) => b.addEventListener('click', () => { auto = false; clearInterval(t); set(k); }));
  const run = () => { clearInterval(t); if (auto && vis) t = setInterval(() => set((i + 1) % bs.length), 2600); };
  new IntersectionObserver(e => { vis = e[0].isIntersecting; run(); }, {threshold: .4}).observe(st);
})();
