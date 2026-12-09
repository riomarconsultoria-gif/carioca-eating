/* Carioca Eating: dados da prévia.
   Cidades e categorias vêm dos destaques reais do Instagram @cariocaeating.
   Restaurantes são FICHAS MODELO (demo:true): nome real, comentário, o que pedir, preço e Reel
   entram quando a Vic enviar. Coordenadas das fichas modelo ficam no bairro, não num endereço. */
window.CE = (() => {
  const IMG = 'assets/img/';
  const REELS = [
    'https://www.instagram.com/reel/DgDw4hShhrF/',
    'https://www.instagram.com/reel/DgLkAGHBhep/',
    'https://www.instagram.com/reel/Df7RGIKhocU/',
    'https://www.instagram.com/reel/DfsgvoRh1eu/',
    'https://www.instagram.com/reel/DfSv91fhXh2/',
    'https://www.instagram.com/reel/DfalTUQhhNR/',
    'https://www.instagram.com/reel/Dfj_hEvhycK/'
  ];
  const IG = 'https://www.instagram.com/cariocaeating/';

  const cuisines = [
    ['italiano','Italianos','Massa fresca, trattoria e aquele tiramisù.'],
    ['japones','Japoneses','Do balcão de sushi ao izakaya.'],
    ['frances','Franceses','Bistrôs, steak frites e vinho na taça.'],
    ['frutos-do-mar','Frutos do mar','Moqueca, peixe do dia e vista para o mar.'],
    ['carnes','Carnes','Parrilla, churrasco e corte no ponto.'],
    ['pizzaria','Pizzarias','Napolitana, de fermentação longa.'],
    ['asiatico','Asiáticos','Tailandês, coreano, chinês e afins.'],
    ['doces','Doces','Cookie, gelato e sobremesa de dividir.'],
    ['brunch','Brunch e cafés','Café da manhã que vira almoço.'],
    ['brasileira','Brasileira','Boteco, petisco e comida de vó.']
  ];
  const occasions = [
    ['a-dois','A dois'],['amigos','Com amigos'],['familia','Em família'],
    ['almoco','Almoço'],['especial','Ocasião especial'],['rapidinho','Rapidinho']
  ];
  const prices = [[1,'$'],[2,'$$'],[3,'$$$'],[4,'$$$$']];

  /* destinos: os destaques reais do perfil. scene = tem mapa ilustrado nesta prévia */
  const destinations = [
    {id:'rio', kind:'cidade', status:'curadoria', code:'RIO', hl:'rio', city:'Rio de Janeiro', country:'Brasil', cc:'BR', lon:-43.1964, lat:-22.9519, scene:true, color:'#CC432D', photo:'vic-ipanema', blurb:'Onde tudo começa. Bairro por bairro, da Zona Sul ao Centro.'},
    {id:'niteroi', kind:'cidade', status:'curadoria', code:'NIT', hl:'niteroi', city:'Niterói', country:'Brasil', cc:'BR', lon:-43.1080, lat:-22.9030, scene:true, color:'#2F6B4F', blurb:'Do outro lado da baía, com a melhor vista do Rio.'},
    {id:'buenos-aires', kind:'cidade', status:'curadoria', code:'BUE', hl:'buenos-aires', city:'Buenos Aires', country:'Argentina', cc:'AR', lon:-58.3816, lat:-34.6037, scene:true, color:'#5F9C9C', blurb:'Parrilla, café e medialuna.'},
    {id:'nova-york', kind:'cidade', status:'curadoria', code:'NYC', hl:'nova-york', city:'Nova York', country:'Estados Unidos', cc:'US', lon:-73.9857, lat:40.7484, scene:true, color:'#214A39', blurb:'Pizza de esquina e reserva disputada.'},
    {id:'paris', kind:'cidade', status:'curadoria', code:'PAR', hl:'paris', city:'Paris', country:'França', cc:'FR', lon:2.3522, lat:48.8566, scene:true, color:'#214A39', blurb:'Bistrô, boulangerie e o Sena no fim da tarde.'},
    {id:'londres', kind:'cidade', status:'em-breve', code:'LON', hl:'londres', city:'Londres', country:'Reino Unido', cc:'GB', lon:-0.1276, lat:51.5072, scene:false, color:'#CC432D', blurb:'Mercados, pubs e cozinha do mundo.'},
    {id:'roma', kind:'cidade', status:'curadoria', code:'ROM', hl:'roma', city:'Roma', country:'Itália', cc:'IT', lon:12.4964, lat:41.9028, scene:true, color:'#CC432D', blurb:'Cacio e pepe e gelato na rua.'},
    {id:'firenze', kind:'cidade', status:'em-breve', code:'FLR', hl:'firenze', city:'Firenze', country:'Itália', cc:'IT', lon:11.2558, lat:43.7696, scene:false, color:'#CC432D', blurb:'Bistecca, vinho e o Duomo ao fundo.'}
  ];

  /* bairros do Rio: centróides reais (Limite de Bairros, simplificado) */
  const hoods = [
    {id:'centro',name:'Centro',lon:-43.1790,lat:-22.9050,z:3.2},
    {id:'santa-teresa',name:'Santa Teresa',lon:-43.1950,lat:-22.9230,z:3.6},
    {id:'flamengo',name:'Flamengo',lon:-43.1760,lat:-22.9330,z:3.6},
    {id:'botafogo',name:'Botafogo',lon:-43.1850,lat:-22.9505,z:3.8},
    {id:'urca',name:'Urca',lon:-43.1620,lat:-22.9480,z:4.2},
    {id:'copacabana',name:'Copacabana',lon:-43.1800,lat:-22.9700,z:3.4},
    {id:'ipanema',name:'Ipanema',lon:-43.2030,lat:-22.9840,z:3.8},
    {id:'leblon',name:'Leblon',lon:-43.2230,lat:-22.9840,z:4},
    {id:'jardim-botanico',name:'Jardim Botânico',lon:-43.2240,lat:-22.9650,z:3.8},
    {id:'tijuca',name:'Tijuca',lon:-43.2370,lat:-22.9310,z:3.2},
    {id:'niteroi',name:'Niterói',lon:-43.1100,lat:-22.9040,z:2.6}
  ];

  const R = (o) => Object.assign({demo:true, realName:false, coordsOk:false, hours:null, comment:null, order:null, reel:null, visit:null, address:null, reserve:null, seal:'editorial', partner:false, country:'Brasil', city:'rio'}, o);
  const restaurants = [
    R({id:'italiano-botafogo', name:'Italiano em Botafogo', hood:'botafogo', lon:-43.1862, lat:-22.9528, cuisine:'italiano', occ:['a-dois','amigos'], price:3, img:'prato-carne-massa'}),
    R({id:'japones-leblon', name:'Japonês no Leblon', hood:'leblon', lon:-43.2246, lat:-22.9846, cuisine:'japones', occ:['especial','a-dois'], price:4, img:'vic-sushi'}),
    R({id:'peixe-urca', name:'Frutos do mar na Urca', hood:'urca', lon:-43.1628, lat:-22.9468, cuisine:'frutos-do-mar', occ:['familia','almoco'], price:3, img:'vic-moqueca'}),
    R({id:'bistro-ipanema', name:'Bistrô em Ipanema', hood:'ipanema', lon:-43.2052, lat:-22.9838, cuisine:'frances', occ:['a-dois','especial'], price:3, img:'prato-bistro'}),
    R({id:'brunch-jardim-botanico', name:'Brunch no Jardim Botânico', hood:'jardim-botanico', lon:-43.2236, lat:-22.9662, cuisine:'brunch', occ:['almoco','amigos'], price:2, img:'prato-bowls'}),
    R({id:'doces-copacabana', name:'Doceria em Copacabana', hood:'copacabana', lon:-43.1858, lat:-22.9712, cuisine:'doces', occ:['rapidinho'], price:1, img:'prato-cookie'}),
    R({id:'boteco-tijuca', name:'Boteco na Tijuca', hood:'tijuca', lon:-43.2368, lat:-22.9318, cuisine:'brasileira', occ:['amigos','rapidinho'], price:1, img:'tile-brasileira'}),
    R({id:'cafe-santa-teresa', name:'Café em Santa Teresa', hood:'santa-teresa', lon:-43.1958, lat:-22.9212, cuisine:'brunch', occ:['almoco','a-dois'], price:2, img:'tile-brunch'}),
    R({id:'asiatico-centro', name:'Asiático no Centro', hood:'centro', lon:-43.1788, lat:-22.9048, cuisine:'asiatico', occ:['almoco','rapidinho'], price:2, img:'tile-asiatico', partner:true, seal:'partner'}),
    R({id:'carnes-copacabana', name:'Grelhados em Copacabana', hood:'copacabana', lon:-43.1772, lat:-22.9655, cuisine:'carnes', occ:['especial'], price:4, img:'tile-carnes'}),
    R({id:'japones-botafogo', name:'Izakaya em Botafogo', hood:'botafogo', lon:-43.1885, lat:-22.9498, cuisine:'japones', occ:['amigos'], price:3, img:'tile-japones'}),
    R({id:'italiano-leblon', name:'Trattoria no Leblon', hood:'leblon', lon:-43.2212, lat:-22.9828, cuisine:'italiano', occ:['familia','a-dois'], price:3, img:'tile-italiano'}),
    R({id:'peixe-niteroi', name:'Frutos do mar em Niterói', city:'niteroi', hood:'Icaraí', lon:-43.1095, lat:-22.9052, cuisine:'frutos-do-mar', occ:['familia'], price:2, img:'tile-frutos-do-mar'}),
    R({id:'bistro-paris', name:'Bistrô no Marais', city:'paris', country:'França', hood:'Le Marais', lon:2.3590, lat:48.8590, cuisine:'frances', occ:['a-dois'], price:3, img:'tile-frances'}),
    R({id:'doces-paris', name:'Boulangerie em Montmartre', city:'paris', country:'França', hood:'Montmartre', lon:2.3410, lat:48.8860, cuisine:'doces', occ:['rapidinho'], price:1, img:'tile-doces'}),
    R({id:'burger-ny', name:'Burger em Manhattan', city:'nova-york', country:'Estados Unidos', hood:'Flatiron', lon:-73.9880, lat:40.7410, cuisine:'carnes', occ:['rapidinho','amigos'], price:2, img:'prato-burger'}),
    R({id:'pizza-ny', name:'Pizza no Village', city:'nova-york', country:'Estados Unidos', hood:'Greenwich Village', lon:-74.0010, lat:40.7310, cuisine:'pizzaria', occ:['amigos'], price:1, img:'tile-pizzaria'}),
    R({id:'parrilla-ba', name:'Parrilla em Palermo', city:'buenos-aires', country:'Argentina', hood:'Palermo', lon:-58.4290, lat:-34.5880, cuisine:'carnes', occ:['amigos','especial'], price:3, img:'tile-carnes'}),
    R({id:'cafe-ba', name:'Café em San Telmo', city:'buenos-aires', country:'Argentina', hood:'San Telmo', lon:-58.3720, lat:-34.6200, cuisine:'brunch', occ:['almoco'], price:1, img:'tile-brunch'}),
    R({id:'trattoria-roma', name:'Trattoria no Trastevere', city:'roma', country:'Itália', hood:'Trastevere', lon:12.4690, lat:41.8890, cuisine:'italiano', occ:['a-dois','especial'], price:3, img:'tile-italiano'}),
    R({id:'gelato-roma', name:'Gelato perto do Pantheon', city:'roma', country:'Itália', hood:'Centro Storico', lon:12.4768, lat:41.8990, cuisine:'doces', occ:['rapidinho'], price:1, img:'tile-doces'})
  ];

  const byId = (arr, id) => arr.find(x => x.id === id);
  const label = (arr, id) => (arr.find(x => x[0] === id) || [id, id])[1];
  const cuisineName = id => label(cuisines, id);
  /* família única de pictogramas gastronômicos (grade 24, traço 1,6, pontas redondas): filtros, categorias, menu, marcadores */
  const ICO = {
    italiano: '<path d="M2.5 16.5h19"/><path d="M4.5 16.5a7.5 3.2 0 0 0 15 0"/><path d="M7 16.5c0-2.9 2.2-4.9 5-4.9s5 2 5 4.9"/><path d="M9.6 16.5c0-1.5 1.1-2.5 2.4-2.5s2.4 1 2.4 2.5"/><path d="M10.2 2.5v3M12 2.5v3M13.8 2.5v3M10.2 5.5a1.8 1.8 0 0 0 3.6 0M12 7.3v6.3"/>',
    japones: '<path d="M4 14.6h16v1.9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M3.4 14.6C4.8 9.6 19.2 9.6 20.6 14.6"/><path d="M8.6 11.4l1.4 3.2M12.4 10.7l1.4 3.9M16 11.5l.9 3.1"/><path d="M11 14.6v4.9h2v-4.9"/>',
    frances: '<path d="M2.8 15.8c1.3-6.4 17.1-6.4 18.4 0-2.2-1-3.6.4-5 .9-2.8 1-5.6 1-8.4 0-1.4-.5-2.8-1.9-5-.9z"/><path d="M8.8 10.4l1.1 6.6M15.2 10.4l-1.1 6.6M12 9.8v7.5"/>',
    'frutos-do-mar': '<path d="M19.8 13.4c.2-3.9-3-7.1-7-7.1s-7.2 3.1-7.2 7c0 2.2 1 4.1 2.8 5.4"/><path d="M16.6 13.4c0-2.1-1.7-3.8-3.8-3.8S9 11.3 9 13.4c0 1 .4 1.9 1 2.6"/><path d="M16.6 13.4h3.2M12.8 6.3v3.3M7.5 8.6l2.3 2.3M5.6 13.3H9"/><path d="M8.4 18.7 6 21.4h4.7l-.7-5.4"/><path d="M19.8 13.4c1.3 1.5 1.6 3.7.8 5.7M18.4 13.4c.4 2-.2 4-1.6 5.4"/>',
    carnes: '<path d="M4.8 8.6c2.4-4.4 11-4.9 13.5-.5 1.8 3.4-.4 8.5-6 9.2-4.6.6-9.3-1.6-8.6-5.2.2-1.3.5-2.4 1.1-3.5z"/><circle cx="14" cy="10.6" r="1.9"/><path d="M6.5 11.8c1.7 1.4 4.3 1.9 6.2 1.4"/>',
    pizzaria: '<path d="M3.6 6.2c5.4-2.2 11.4-2.2 16.8 0L12 21z"/><path d="M5.2 8.9c4.4-1.6 9.2-1.6 13.6 0"/><circle cx="10.2" cy="11.2" r="1" fill="currentColor" stroke="none"/><circle cx="14" cy="12.8" r="1" fill="currentColor" stroke="none"/><circle cx="11.7" cy="15.6" r="1" fill="currentColor" stroke="none"/>',
    asiatico: '<path d="M3.5 12h17a8.5 8.5 0 0 1-6.2 8.2h-4.6A8.5 8.5 0 0 1 3.5 12z"/><path d="M13.5 10 21 3.5M11 10l8.2-7.2"/><path d="M7 9.5c0-1.2.9-1.2.9-2.5M9.6 9.5c0-1.2.9-1.2.9-2.5"/>',
    doces: '<path d="M5 13.2h14l-1.6 7H6.6z"/><path d="M5 13.2c0-3.3 3.1-5.6 7-5.6s7 2.3 7 5.6"/><path d="M9 16v2.5M12 16v2.5M15 16v2.5"/><path d="M12 7.6V6.2"/><circle cx="12" cy="4.6" r="1.4"/>',
    brunch: '<path d="M3.5 9.5h11v4.2a5.5 5.5 0 0 1-11 0z"/><path d="M14.5 10.8h1.4a2.2 2.2 0 0 1 0 4.4h-1.4"/><path d="M2.5 20h14"/><path d="M7 6.8c0-1.4.9-1.4.9-2.8M10.4 6.8c0-1.4.9-1.4.9-2.8"/><circle cx="19.2" cy="18.4" r="2.3"/><circle cx="19.2" cy="18.4" r=".7" fill="currentColor" stroke="none"/>',
    brasileira: '<path d="M4 11.5h16v2.3a6.2 6.2 0 0 1-6.2 6.2h-3.6A6.2 6.2 0 0 1 4 13.8z"/><path d="M4 12.6H2.4M20 12.6h1.6"/><path d="M5.6 11.5c.4-3.3 12.4-3.3 12.8 0"/><path d="M12 7.2V6"/><path d="M8.5 4.5c0-1 .7-1 .7-2M14.8 4.5c0-1 .7-1 .7-2"/>'
  };
  const cuiIcon = (id, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(ICO[id] || '<circle cx="12" cy="12" r="3"/>').replace(/<path /g, '<path pathLength="1" ')}</svg>`;
  const occName = id => label(occasions, id);
  const priceTxt = p => '$'.repeat(p);
  const hoodName = r => { const h = byId(hoods, r.hood); return h ? h.name : r.hood; };
  const destOf = r => byId(destinations, r.city);
  const img = n => IMG + n + '.jpg';
  const hl = n => IMG + 'hl/' + n + '.jpg';
  /* capas reais dos destaques do Instagram por categoria */
  const cuisineHL = {italiano:'italianos', japones:'japoneses', frances:'franceses', 'frutos-do-mar':'frutos-do-mar', carnes:'carnes', pizzaria:'pizzarias', asiatico:'asiaticos', doces:'doces'};
  const cuisineImg = id => cuisineHL[id] ? hl(cuisineHL[id]) : img({brunch:'prato-bowls', brasileira:'vic-brinde'}[id] || 'prato-bistro');
  /* ilustrações em camadas geradas para o atlas */
  const ART = 'assets/art/';
  const countries = [...new Set(destinations.map(d => d.country))];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* rota só existe para endereço confirmado: coordenada de ficha modelo não vira rota */
  const route = r => r && r.coordsOk ? 'https://www.google.com/maps/dir/?api=1&destination=' + r.lat + ',' + r.lon : null;
  /* escala de orçamento por pessoa (convenção do guia; nas fichas modelo a faixa é demonstrativa) */
  const PP = {1: 'até R$ 60', 2: 'R$ 60 a 120', 3: 'R$ 120 a 200', 4: 'acima de R$ 200'};
  const pricePP = p => PP[p] || '';
  /* horário: só conta como aberto quando o horário foi verificado; sem dado, nunca afirma */
  const openNow = (r, d = new Date()) => { const h = r.hours; if (!h || !h.verified) return null; const day = h.week && h.week[d.getDay()]; if (!day) return false; const m = d.getHours() * 60 + d.getMinutes(); return day.some(([a, b]) => m >= a && m < b); };
  const haversine = (a, b) => { const R = 6371, t = Math.PI/180, dLa = (b.lat-a.lat)*t, dLo = (b.lon-a.lon)*t;
    const h = Math.sin(dLa/2)**2 + Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
  return {IMG, ART, hl, cuisineImg, ICO, cuiIcon, countries, REELS, IG, cuisines, occasions, prices, destinations, hoods, restaurants, byId, cuisineName, occName, priceTxt, hoodName, destOf, img, esc, route, haversine, pricePP, PP, openNow};
})();
