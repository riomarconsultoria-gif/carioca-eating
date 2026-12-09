/* FlatMap: modo do atlas sem WebGL. Implementa o pedaço da API do MapLibre que o atlas usa (câmera, fontes GeoJSON,
   imagem georreferenciada, marcadores HTML, eventos), desenhando em Canvas 2D na mesma projeção Web Mercator.
   Assim os dois modos compartilham os mesmos dados, marcadores, filtros e estado de seleção. */
window.FlatMap = (() => {
  const TS = 512, R = Math.PI / 180, Z0 = 12;
  /* lon/lat -> pixels do mundo no zoom 12 (mesma conta do MapLibre) */
  const mx = lon => (lon + 180) / 360 * TS * 2 ** Z0;
  const my = lat => { const s = Math.sin(clampLat(lat) * R); return (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * TS * 2 ** Z0; };
  const ilon = x => x / (TS * 2 ** Z0) * 360 - 180;
  const ilat = y => { const n = Math.PI - 2 * Math.PI * y / (TS * 2 ** Z0); return Math.atan(Math.sinh(n)) / R; };
  function clampLat(l) { return Math.max(-85.05, Math.min(85.05, l)); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  /* interpolação exponencial igual à do estilo do MapLibre */
  const ex = (z, stops, b = 1.6) => { if (z <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) { const [z0, v0] = stops[i - 1], [z1, v1] = stops[i]; if (z <= z1) { const t = b === 1 ? (z - z0) / (z1 - z0) : (b ** (z - z0) - 1) / (b ** (z1 - z0) - 1); return v0 + (v1 - v0) * t; } } return stops.at(-1)[1]; };
  const evalExpr = (e, z) => Array.isArray(e) && e[0] === 'interpolate' ? ex(z, e.slice(3).reduce((a, v, i, arr) => (i % 2 ? a : a.concat([[v, arr[i + 1]]])), []), 1) : (typeof e === 'number' ? e : 1);

  class Marker {
    constructor(o = {}) { this._el = o.element || document.createElement('div'); this._anchor = o.anchor || 'center'; this._off = o.offset || [0, 0]; this._ll = [0, 0]; this._el.classList.add('maplibregl-marker', 'fm-marker'); }
    setLngLat(ll) { this._ll = Array.isArray(ll) ? ll : [ll.lng, ll.lat]; if (this._map) this._map._place(this); return this; }
    setOffset(o) { this._off = o; if (this._map) this._map._place(this); return this; }
    addTo(m) { this._map = m; m._mks.add(this); m._mk.appendChild(this._el); m._place(this); return this; }
    remove() { if (this._map) this._map._mks.delete(this); this._el.remove(); this._map = null; return this; }
    getElement() { return this._el; }
  }

  class FlatMap {
    constructor(o) {
      this._c = o.container; this._z = o.zoom || 12; this._minZ = o.minZoom ?? 0; this._maxZ = o.maxZoom ?? 20; this._mb = null;
      this._cx = mx(o.center[0]); this._cy = my(o.center[1]);
      this._ev = {}; this._src = {}; this._pano = null; this._mks = new Set(); this._anim = 0; this._raf = 0; this._wheel = false;
      const cv = this._cv = document.createElement('canvas'); cv.className = 'fm-canvas'; cv.setAttribute('aria-hidden', 'true');
      const mk = this._mk = document.createElement('div'); mk.className = 'fm-markers';
      this._c.classList.add('fm'); this._c.append(cv, mk);
      this._ctx = cv.getContext('2d');
      const self = this;
      this.scrollZoom = {enable() { self._wheel = true; }, disable() { self._wheel = false; }, isEnabled() { return self._wheel; }};
      this.touchZoomRotate = {disableRotation() {}};
      this._bind(); this.resize();
      setTimeout(() => this._fire('load'), 0);
    }
    /* ---------- eventos ---------- */
    on(t, f) { (this._ev[t] = this._ev[t] || []).push(f); return this; }
    once(t, f) { const g = (...a) => { this.off(t, g); f(...a); }; return this.on(t, g); }
    off(t, f) { this._ev[t] = (this._ev[t] || []).filter(x => x !== f); return this; }
    _fire(t, e) { (this._ev[t] || []).slice().forEach(f => { try { f(e || {type: t}); } catch (err) { console.warn('[flatmap]', err); } }); }
    /* ---------- câmera ---------- */
    getZoom() { return this._z; }
    getCenter() { return {lng: ilon(this._cx), lat: ilat(this._cy)}; }
    _k() { return 2 ** (this._z - Z0); }
    project(ll) { const k = this._k(); return {x: (mx(ll[0]) - this._cx) * k + this._w / 2, y: (my(ll[1]) - this._cy) * k + this._h / 2}; }
    unproject(p) { const k = this._k(); return {lng: ilon(this._cx + (p[0] - this._w / 2) / k), lat: ilat(this._cy + (p[1] - this._h / 2) / k)}; }
    getBounds() { const a = this.unproject([0, 0]), b = this.unproject([this._w, this._h]), w = a.lng, n = a.lat, e = b.lng, s = b.lat;
      return {getWest: () => w, getEast: () => e, getNorth: () => n, getSouth: () => s, contains: ll => ll[0] >= w && ll[0] <= e && ll[1] >= s && ll[1] <= n}; }
    getMaxZoom() { return this._maxZ; }
    getMinZoom() { let m = this._minZ; if (this._mb && this._w) m = Math.max(m, Z0 + Math.log2(Math.max(this._w / (this._mb[2] - this._mb[0]), this._h / (this._mb[3] - this._mb[1])))); return Math.min(m, this._maxZ); } /* limite efetivo, com a arte cobrindo a tela */
    cameraForBounds(b, o = {}) { const p = Object.assign({top: 0, bottom: 0, left: 0, right: 0}, typeof o.padding === 'number' ? {top: o.padding, bottom: o.padding, left: o.padding, right: o.padding} : o.padding || {});
      const x0 = mx(b[0][0]), x1 = mx(b[1][0]), y0 = my(b[1][1]), y1 = my(b[0][1]), aw = this._w - p.left - p.right, ah = this._h - p.top - p.bottom;
      if (aw <= 0 || ah <= 0) return null; const z = clamp(Z0 + Math.log2(Math.min(aw / Math.max(x1 - x0, 1e-9), ah / Math.max(y1 - y0, 1e-9))), this._minZ, this._maxZ), k = 2 ** (z - Z0);
      return {center: [ilon((x0 + x1) / 2 - (p.left - p.right) / 2 / k), ilat((y0 + y1) / 2 - (p.top - p.bottom) / 2 / k)], zoom: z}; } /* como no MapLibre: o centro já desconta o padding */
    setMaxZoom(z) { this._maxZ = z; this._set(this._cx, this._cy, this._z); return this; }
    setMinZoom(z) { this._minZ = z; this._set(this._cx, this._cy, this._z); return this; }
    setMaxBounds(b) { this._mb = b ? [mx(b[0][0]), my(b[1][1]), mx(b[1][0]), my(b[0][1])] : null; this._set(this._cx, this._cy, this._z); return this; }
    _set(cx, cy, z) {
      z = clamp(z, this._minZ, this._maxZ);
      if (this._mb && this._w) z = Math.min(this._maxZ, Math.max(z, Z0 + Math.log2(Math.max(this._w / (this._mb[2] - this._mb[0]), this._h / (this._mb[3] - this._mb[1])))));
      if (this._mb) { const [x0, y0, x1, y1] = this._mb, k = 2 ** (z - Z0), hw = this._w / 2 / k, hh = this._h / 2 / k;
        cx = x1 - x0 > hw * 2 ? clamp(cx, x0 + hw, x1 - hw) : (x0 + x1) / 2; cy = y1 - y0 > hh * 2 ? clamp(cy, y0 + hh, y1 - hh) : (y0 + y1) / 2; }
      const zc = z !== this._z; this._cx = cx; this._cy = cy; this._z = z; this._draw(); this._fire('move'); return zc;
    }
    jumpTo(o) { this._stop(); const c = o.center ? [mx(o.center[0] ?? o.center.lng), my(o.center[1] ?? o.center.lat)] : [this._cx, this._cy]; const zc = this._set(c[0], c[1], o.zoom ?? this._z); this._fire('moveend'); if (zc) this._fire('zoomend'); return this; }
    easeTo(o) {
      this._stop(); const d = o.duration ?? 500, e = o.easing || ease, x0 = this._cx, y0 = this._cy, z0 = this._z;
      const x1 = o.center ? mx(o.center[0] ?? o.center.lng) : x0, y1 = o.center ? my(o.center[1] ?? o.center.lat) : y0, z1 = clamp(o.zoom ?? z0, this._minZ, this._maxZ);
      if (d <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return this.jumpTo({center: [ilon(x1), ilat(y1)], zoom: z1});
      const t0 = performance.now(), tick = now => { const t = Math.min(1, (now - t0) / d), k = e(t); this._set(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, z0 + (z1 - z0) * k); if (t < 1) this._anim = requestAnimationFrame(tick); else { this._anim = 0; this._fire('moveend'); if (z1 !== z0) this._fire('zoomend'); this._idle(); } };
      this._anim = requestAnimationFrame(tick); return this;
    }
    flyTo(o) { return this.easeTo(Object.assign({duration: 900}, o)); }
    panBy(p, o = {}) { const k = this._k(); return this.easeTo({center: [ilon(this._cx + p[0] / k), ilat(this._cy + p[1] / k)], duration: o.duration ?? 300}); }
    zoomIn(o = {}) { return this.easeTo({zoom: this._z + 1, duration: o.duration ?? 300}); }
    zoomOut(o = {}) { return this.easeTo({zoom: this._z - 1, duration: o.duration ?? 300}); }
    _stop() { if (this._anim) { cancelAnimationFrame(this._anim); this._anim = 0; } }
    _zoomAt(z, px, py) { const k0 = this._k(), wx = this._cx + (px - this._w / 2) / k0, wy = this._cy + (py - this._h / 2) / k0; z = clamp(z, this._minZ, this._maxZ); const k = 2 ** (z - Z0); return this._set(wx - (px - this._w / 2) / k, wy - (py - this._h / 2) / k, z); }
    resize() { const r = this._c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); this._w = r.width || 1; this._h = r.height || 1; this._dpr = d; this._cv.width = Math.round(this._w * d); this._cv.height = Math.round(this._h * d); this._cv.style.width = this._w + 'px'; this._cv.style.height = this._h + 'px'; this._set(this._cx, this._cy, this._z); return this; }
    getCanvas() { return this._cv; }
    getCanvasContainer() { return this._c; }
    triggerRepaint() { this._draw(); }
    addControl() { return this; }
    remove() { this._stop(); this._cv.remove(); this._mk.remove(); }
    /* ---------- fontes e camadas ---------- */
    addSource(id, s) {
      if (s.type === 'image') { const im = new Image(); im.decoding = 'async'; const c = s.coordinates; this._pano = {id, im, x0: mx(c[0][0]), y0: my(c[0][1]), x1: mx(c[2][0]), y1: my(c[2][1]), op: 1, ok: false}; im.onload = () => { if (this._pano && this._pano.im === im) { this._pano.ok = true; this._draw(); } }; im.src = s.url; return this; }
      this._src[id] = this._mkSrc(s.data); return this;
    }
    getSource(id) { if (this._pano && this._pano.id === id) return this._pano; const self = this; if (!this._src[id]) this._src[id] = this._mkSrc(null); return {setData(fc) { self._src[id] = self._mkSrc(fc); self._draw(); }}; }
    removeSource(id) { if (this._pano && this._pano.id === id) this._pano = null; else delete this._src[id]; this._draw(); }
    addLayer(l) { if (this._pano && l.source === this._pano.id) { this._pano.layer = l.id; this._pano.opE = l.paint && l.paint['raster-opacity']; } this._draw(); }
    getLayer(id) { return this._pano && this._pano.layer === id ? {id} : (['sea', 'land', 'rd', 'st'].includes(id) ? {id} : undefined); }
    removeLayer(id) { if (this._pano && this._pano.layer === id) this._pano.layer = null; this._draw(); }
    setPaintProperty(id, p, v) { if (this._pano && this._pano.layer === id && p === 'raster-opacity') { this._pano.opE = v; this._draw(); } }
    /* GeoJSON -> Path2D por classe, em coordenadas locais (origem na câmera atual) para precisão de ponto flutuante */
    _mkSrc(fc) {
      const ox = this._cx, oy = this._cy, P = {}, get = k => P[k] || (P[k] = new Path2D());
      const ring = (p, r) => { r.forEach((c, i) => { const x = mx(c[0]) - ox, y = my(c[1]) - oy; i ? p.lineTo(x, y) : p.moveTo(x, y); }); };
      for (const f of (fc && fc.features) || []) {
        const g = f.geometry; if (!g) continue; const pr = f.properties || {}, l = pr.l || 'x';
        const key = g.type.includes('Polygon') ? l + '|f' : l + '|l|' + (pr.c ?? '') + '|' + (pr.p ?? '');
        /* polígonos: um Path2D por feição (evenodd só dentro da própria feição, para sobreposições não virarem buracos) */
        if (g.type === 'Polygon' || g.type === 'MultiPolygon') { const q = new Path2D(); (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).forEach(pl => pl.forEach(r => { ring(q, r); q.closePath(); })); (P[key] = P[key] || []).push(q); continue; }
        const p = get(key);
        if (g.type === 'LineString') ring(p, g.coordinates);
        else if (g.type === 'MultiLineString') g.coordinates.forEach(r => ring(p, r));
      }
      return {ox, oy, P};
    }
    /* ---------- desenho: as mesmas cores e larguras do estilo do MapLibre ---------- */
    _draw() { if (!this._raf) this._raf = requestAnimationFrame(() => { this._raf = 0; this._render(); }); }
    _render() {
      const c = this._ctx, d = this._dpr, k = this._k(), z = this._z, W = this._w, H = this._h;
      c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#9BC8C2'; c.fillRect(0, 0, W, H);
      const at = s => c.setTransform(d * k, 0, 0, d * k, d * (W / 2 + (s.ox - this._cx) * k), d * (H / 2 + (s.oy - this._cy) * k));
      const fill = (s, l, col, a = 1) => { const ps = s.P[l + '|f']; if (!ps) return; at(s); c.globalAlpha = a; c.fillStyle = col; ps.forEach(p => c.fill(p, 'evenodd')); c.globalAlpha = 1; };
      const lines = (s, test, col, w, dash) => { at(s); c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(dash ? dash.map(v => v * w / k) : []); for (const key in s.P) { const [l, t, cc, pp] = key.split('|'); if (t !== 'l') continue; const ww = test(l, cc === '' ? null : +cc, pp); if (ww == null) continue; c.lineWidth = (typeof ww === 'number' ? ww : w) / k; if (typeof col === 'function') c.strokeStyle = col(+cc, pp); c.stroke(s.P[key]); } c.setLineDash([]); };
      const b = this._src.base, mi = this._src.minor, bl = this._src.bld, hl = this._src.hl;
      if (b) {
        fill(b, 'land', '#F3ECDC'); fill(b, 'rock', '#D9CFB8'); fill(b, 'shrub', '#C3D3A4', .7); fill(b, 'forest', '#86AE85'); fill(b, 'park', '#B7D19E'); fill(b, 'sand', '#EDD49B');
        if (z >= 13) fill(b, 'plaza', '#E8DDC4');
        fill(b, 'water', '#9BC8C2');
        at(b); c.strokeStyle = '#78AFA8'; c.lineWidth = ex(z, [[11, .6], [16, 1.6]], 1) / k; ['water', 'land'].forEach(l => (b.P[l + '|f'] || []).forEach(p => c.stroke(p)));
        lines(b, l => l === 'river' ? ex(z, [[11, 1], [16, 5]], 1) : null, '#9BC8C2', 1);
      }
      if (bl && z >= 14) { const a = clamp((z - 14) / .6, 0, 1); const ps = bl.P['x|f']; if (ps) { at(bl); c.save(); c.translate(1.8 / k, 2.6 / k); c.globalAlpha = .3 * a; c.fillStyle = '#9B8A66'; ps.forEach(p => c.fill(p)); c.restore(); at(bl); c.globalAlpha = a; c.fillStyle = '#E2D0AC'; c.strokeStyle = '#BFA77A'; c.lineWidth = 1 / k; ps.forEach(p => { c.fill(p); c.stroke(p); }); c.globalAlpha = 1; } }
      if (b && z >= 12) { lines(b, l => l === 'tunnel' ? ex(z, [[12, .8], [17, 3]], 1) : null, '#B9A882', 1, [2, 2]); lines(b, l => l === 'rail' ? ex(z, [[12, .7], [17, 2]], 1) : null, '#A99D86', 1, [3, 2]); }
      if (mi && z >= 13.4) { const a = clamp((z - 13.4) / .6, 0, 1); c.globalAlpha = a; lines(mi, () => ex(z, [[13.4, 1.4], [18, 14]]), '#D8CAAA', 1); lines(mi, () => ex(z, [[13.4, .6], [18, 11]]), (cc, pp) => pp === '1' ? '#F4EEDF' : '#FFFDF8', 1); c.globalAlpha = 1; }
      if (b) { const maxc = z < 12 ? 1 : z < 13 ? 2 : 3, cw = (v, cc) => v * (cc === 0 ? 1.5 : cc === 1 ? 1.25 : cc === 2 ? 1 : .8), Wd = (a1, a2, a3, cc) => ex(z, [[10, cw(a1, cc)], [14, cw(a2, cc)], [18, cw(a3, cc)]]);
        lines(b, (l, cc) => l === 'road' && cc <= maxc ? Wd(1.6, 5, 26, cc) : null, cc => cc === 0 ? '#C99A3E' : '#CDBD98', 1);
        lines(b, (l, cc) => l === 'road' && cc <= maxc ? Wd(.8, 3.4, 21, cc) : null, cc => cc === 0 ? '#F4CC6A' : cc === 1 ? '#FFFBF1' : '#FFFDF8', 1); }
      const pn = this._pano;
      if (pn && pn.ok && pn.layer) { const a = evalExpr(pn.opE, z); if (a > .01) { c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = a; const p0 = [(pn.x0 - this._cx) * k + W / 2, (pn.y0 - this._cy) * k + H / 2], p1 = [(pn.x1 - this._cx) * k + W / 2, (pn.y1 - this._cy) * k + H / 2]; c.imageSmoothingQuality = 'high'; c.drawImage(pn.im, p0[0], p0[1], p1[0] - p0[0], p1[1] - p0[1]); c.globalAlpha = 1; } }
      if (hl) { fill(hl, 'x', '#F2C75C', .16); at(hl); const ps = hl.P['x|f']; if (ps) { c.strokeStyle = '#CC432D'; c.lineWidth = 2.4 / k; c.setLineDash([3 * 2.4 / k, 2.4 * 2.4 / k]); ps.forEach(p => c.stroke(p)); c.setLineDash([]); } }
      this._mks.forEach(m => this._place(m));
      this._fire('render'); this._idle();
    }
    _idle() { clearTimeout(this._it); this._it = setTimeout(() => { if (!this._anim && !this._drag) this._fire('idle'); }, 60); }
    _place(m) { const p = this.project(m._ll), a = m._anchor, tx = a === 'bottom' ? '-50%,-100%' : a === 'left' ? '0,-50%' : a === 'top' ? '-50%,0' : '-50%,-50%'; m._el.style.transform = `translate(${(p.x + m._off[0]).toFixed(1)}px,${(p.y + m._off[1]).toFixed(1)}px) translate(${tx})`; }
    /* ---------- gestos: arrastar, pinça, roda (quando habilitada), duplo clique ---------- */
    _bind() {
      const el = this._c, pts = new Map(); let last = null, moved = false, pinch = null;
      const mid = () => { const v = [...pts.values()], r = el.getBoundingClientRect(); return [(v[0].x + v[1].x) / 2 - r.left, (v[0].y + v[1].y) / 2 - r.top, Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y)]; };
      const end = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { if (moved) { this._drag = false; this._fire('dragend'); this._fire('moveend'); this._idle(); } else this._drag = false; moved = false; last = null; } else { const v = [...pts.values()][0]; last = [v.x, v.y]; } };
      el.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest('button,a,select,.panel,.map-filters,.map-ctl,.globe')) return; this._stop(); pts.set(e.pointerId, {x: e.clientX, y: e.clientY}); try { el.setPointerCapture(e.pointerId); } catch (er) {} if (pts.size === 2) { const m = mid(); pinch = {d: m[2], z: this._z}; } last = [e.clientX, e.clientY]; });
      el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
        if (pinch && pts.size === 2) { const m = mid(); if (!moved) { moved = true; this._drag = true; this._fire('dragstart'); } this._zoomAt(pinch.z + Math.log2(m[2] / pinch.d), m[0], m[1]); return; }
        const dx = e.clientX - last[0], dy = e.clientY - last[1]; if (!moved && Math.hypot(dx, dy) < 4) return; if (!moved) { moved = true; this._drag = true; this._fire('dragstart'); }
        last = [e.clientX, e.clientY]; const k = this._k(); this._set(this._cx - dx / k, this._cy - dy / k, this._z); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => el.addEventListener(t, end));
      addEventListener('blur', () => [...pts.keys()].forEach(id => end({pointerId: id})));
      el.addEventListener('wheel', e => { if (!this._wheel || e.target.closest('.side,.globe')) return; e.preventDefault(); const r = el.getBoundingClientRect(); const dz = -e.deltaY * (e.deltaMode === 1 ? .05 : .0022); this._stop(); const zc = this._zoomAt(this._z + clamp(dz, -1, 1), e.clientX - r.left, e.clientY - r.top); clearTimeout(this._wt); this._wt = setTimeout(() => { this._fire('moveend'); this._fire('zoomend'); this._idle(); }, 140); }, {passive: false});
      el.addEventListener('dblclick', e => { if (e.target.closest('button,a,select,.panel')) return; const r = el.getBoundingClientRect(); const k0 = this._k(), wx = this._cx + (e.clientX - r.left - this._w / 2) / k0, wy = this._cy + (e.clientY - r.top - this._h / 2) / k0; this.easeTo({center: [ilon(wx), ilat(wy)], zoom: this._z + 1, duration: 300}); });
    }
  }
  FlatMap.Marker = Marker;
  FlatMap.supported = () => { try { const c = document.createElement('canvas'); return !!(window.maplibregl && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } };
  return FlatMap;
})();
