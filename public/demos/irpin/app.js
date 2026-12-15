import * as ML from './vendor/maplibre-gl.mjs';
const $ = s => document.querySelector(s), css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
ML.setWorkerUrl?.(new URL('./vendor/maplibre-gl-worker.mjs', import.meta.url).href);
const names = ['land', 'roads', 'context', 'buildings', 'cells', 'areas', 'places', 'roadjobs', 'sites', 'outline', 'routes', 'dots', 'weather', 'stats'];
const D = Object.fromEntries(await Promise.all(names.map(async n => [n, await (await fetch(`data/${n}.json`)).json()])));
const WAIT = document.querySelector('#load');
const S = D.stats, W = D.weather, still = matchMedia('(prefers-reduced-motion: reduce)').matches, small = () => innerWidth <= 860;
const pct = x => `${Math.round(x * 100)} %`, kt = t => t >= 10000 ? Math.round(t / 1000).toLocaleString('en') + ',000' : t >= 1000 ? (Math.round(t / 100) * 100).toLocaleString('en') : t >= 100 ? String(Math.round(t / 10) * 10) : String(Math.round(t));
const rng = (a, b, u = 't') => `${kt(a)}–${kt(b)} ${u}`;
const C = { asb: ['', css('--asb1'), css('--asb2'), css('--asb3')], asbT: ['', 'less likely', 'possible', 'likely'], rate: { good: css('--good'), care: css('--care'), stop: css('--stop'), wait: css('--wait') } };
const RT = {
  good: ['✓', 'Low-dust day', 'The rubble is damp and the wind is not strong. Removing asbestos is still only for trained crews, and still with extra wetting.'],
  care: ['!', 'Some dust', 'Keep the rubble wet the whole time and keep people away on the downwind side.'],
  stop: ['✕', 'High-dust day', 'Dry rubble, strong wind or both. Moving broken roof sheets today would spread the most dust, so better leave them alone.'],
  wait: ['☂', 'Heavy rain', 'Too wet to work. The next calm day is often a good one.'] };
const PK = { hospital: ['H', 'Hospital'], clinic: ['C', 'Clinic'], school: ['S', 'School'], kindergarten: ['K', 'Kindergarten'], fire: ['F', 'Fire station'], care: ['A', 'Care home'] };
const st = { step: 0, radar: 'areas', day: W.findIndex(d => d.d === '2022-04-18'), sort: 'rk_a', area: null, flat: innerWidth <= 860 };
const dstr = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const dir = a => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(a / 45) % 8];

const bb = S.bbox, home = () => ({ bounds: st.step === 3 ? [[30.198, 50.503], [30.2795, 50.5445]] : [[30.2085, 50.5035], [30.2795, 50.5425]], opts: { padding: small() ? 4 : 8, pitch: st.flat ? 0 : 42, bearing: st.flat ? 0 : -14, duration: still ? 0 : 900 } });
const map = new ML.Map({ container: 'map', attributionControl: false, maxPitch: 65, minZoom: 11, maxZoom: 18, cooperativeGestures: new URLSearchParams(location.search).has('embed'),
  bounds: home().bounds, fitBoundsOptions: home().opts, maxBounds: [[30.175, 50.474], [30.318, 50.568]],
  style: { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#efeadf' } }] } });
map.addControl(new ML.AttributionControl({ compact: true, customAttribution: '© OpenStreetMap contributors, Overture Maps · contains modified Copernicus Sentinel data 2021–2022 and Copernicus DEM · GHSL (JRC) · UNOSAT via ETH Zurich · ESA WorldCover · Open-Meteo' }), 'bottom-right');
document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
map.addControl(new ML.NavigationControl({ visualizePitch: true }), 'top-left'); if (small()) document.querySelector('.maplibregl-ctrl-top-left').style.display = 'none';
const hidden = { visibility: 'none' }, add = (l, before) => map.addLayer(l, before), dmg = ['in', ['get', 'un'], ['literal', [1, 2]]];
const ht = ['max', 3, ['get', 'ht']];
await new Promise(r => map.loaded() ? r() : map.on('load', r));
map.setLight({ anchor: 'map', color: '#ffffff', intensity: .18, position: [1.2, 200, 30] });
for (const n of ['land', 'roads', 'context', 'buildings', 'cells', 'areas', 'roadjobs', 'sites', 'outline', 'routes', 'dots']) map.addSource(n, { type: 'geojson', data: D[n], generateId: true });
map.addSource('radar', { type: 'image', url: 'data/radar.png', coordinates: S.radar_corners });
map.addSource('sector', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
add({ id: 'land', type: 'fill', source: 'land', filter: ['!=', ['get', 'k'], 'rail'], paint: { 'fill-color': ['match', ['get', 'k'], 'wood', '#d7dcc0', 'green', '#e0e3cb', 'water', '#bfd2d9', '#eee'] } });
add({ id: 'rail', type: 'line', source: 'land', filter: ['==', ['get', 'k'], 'rail'], paint: { 'line-color': '#a89f8a', 'line-width': 1.2, 'line-dasharray': [4, 2] } });
const rw = k => ['interpolate', ['exponential', 1.6], ['zoom'], 12, ['match', ['get', 'c'], 1, 2.2, 2, 1.4, 3, .5, .2], 17, ['match', ['get', 'c'], 1, 20, 2, 14, 3, 9, 5]].map((x, i) => k && i > 2 && i % 2 === 0 ? ['+', x, k] : x);
add({ id: 'roads0', type: 'line', source: 'roads', filter: ['<', ['get', 'c'], 3], paint: { 'line-color': '#cbbfa6', 'line-width': rw(1.4) }, layout: { 'line-cap': 'round' } });
add({ id: 'roads', type: 'line', source: 'roads', paint: { 'line-color': '#fffdf8', 'line-width': rw() }, layout: { 'line-cap': 'round' } });
add({ id: 'radar', type: 'raster', source: 'radar', layout: hidden, paint: { 'raster-opacity': .85, 'raster-resampling': 'nearest' } });
add({ id: 'cells', type: 'fill', source: 'cells', layout: hidden, filter: ['<', ['get', 'tier'], 4], paint: { 'fill-color': ['match', ['get', 'tier'], 1, css('--radar1'), 2, css('--radar2'), css('--radar3')], 'fill-opacity': ['match', ['get', 'tier'], 1, .62, 2, .5, .4] } });
add({ id: 'cellsl', type: 'line', source: 'cells', layout: hidden, filter: ['<', ['get', 'tier'], 4], paint: { 'line-color': '#f4f1ea', 'line-width': 1 } });
add({ id: 'sites', type: 'fill', source: 'sites', layout: hidden, paint: { 'fill-color': css('--site'), 'fill-opacity': .55 } });
add({ id: 'sitesl', type: 'line', source: 'sites', layout: hidden, paint: { 'line-color': css('--site'), 'line-width': 2 } });
add({ id: 'sector', type: 'fill', source: 'sector', paint: { 'fill-color': ['get', 'c'], 'fill-opacity': .26 } });
add({ id: 'sectorl', type: 'line', source: 'sector', filter: ['!=', ['get', 'r'], 'stop'], paint: { 'line-color': ['get', 'c'], 'line-width': 1.5 } });
add({ id: 'sectors', type: 'line', source: 'sector', filter: ['==', ['get', 'r'], 'stop'], paint: { 'line-color': ['get', 'c'], 'line-width': 4, 'line-dasharray': [1.2, .8] } });
add({ id: 'areasl', type: 'line', source: 'areas', layout: hidden, paint: { 'line-color': '#1f1b14', 'line-width': ['case', ['boolean', ['feature-state', 'sel'], false], 3.5, .6], 'line-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], 1, .35] } });
add({ id: 'areas', type: 'fill', source: 'areas', layout: hidden, paint: { 'fill-color': '#1f1b14', 'fill-opacity': ['case', ['boolean', ['feature-state', 'sel'], false], .08, .02] } });
add({ id: 'outline', type: 'line', source: 'outline', paint: { 'line-color': '#7d7157', 'line-width': 1.2, 'line-dasharray': [3, 3] } });
add({ id: 'jobs0', type: 'line', source: 'roadjobs', layout: { ...hidden, 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 6, 17, 19] } });
add({ id: 'jobs', type: 'line', source: 'roadjobs', layout: { ...hidden, 'line-cap': 'round' }, paint: { 'line-color': css('--road'), 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 3.5, 17, 13] } });
add({ id: 'route', type: 'line', source: 'routes', filter: ['==', ['get', 'a'], -1], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': css('--site'), 'line-width': 4, 'line-dasharray': [.2, 1.8] } });
add({ id: 'ctx', type: 'fill-extrusion', source: 'context', minzoom: 12.5, paint: { 'fill-extrusion-color': '#e6dfcf', 'fill-extrusion-height': ['get', 'ht'], 'fill-extrusion-opacity': .7 } });
add({ id: 'bld', type: 'fill-extrusion', source: 'buildings', paint: { 'fill-extrusion-color': '#cfc5b0', 'fill-extrusion-height': ht, 'fill-extrusion-opacity': .92 } });

add({ id: 'dots', type: 'circle', source: 'dots', layout: hidden, paint: { 'circle-color': ['match', ['get', 'asb'], 3, C.asb[3], 2, C.asb[2], C.asb[1]], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, ['max', 1.6, ['*', .085, ['sqrt', ['get', 't']]]], 15, ['max', 4, ['*', .3, ['sqrt', ['get', 't']]]]], 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 14.6, .78, 15.4, 0], 'circle-stroke-color': '#f4f1ea', 'circle-stroke-width': 1, 'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 14.6, 1, 15.4, 0] } });

const markers = [];
const pin = (lnglat, txt, cls, color, title, on) => { const e = document.createElement('button'); e.className = 'mk ' + cls; e.style.setProperty('--c', color); e.textContent = txt; e.title = title; e.setAttribute('aria-label', title); if (!on) e.tabIndex = -1; if (on) e.onclick = v => { v.stopPropagation(); on(); }; const m = new ML.Marker({ element: e }).setLngLat(lnglat).addTo(map); markers.push(m); return e; };
const clear = () => { map.setFilter('route', ['==', ['get', 'a'], -1]); markers.splice(0).forEach(m => m.remove()); document.querySelector('.wind')?.remove(); $('#card').hidden = true; map.getSource('sector').setData({ type: 'FeatureCollection', features: [] }); };
const show = (...ids) => ['radar', 'cells', 'cellsl', 'sites', 'sitesl', 'areas', 'areasl', 'jobs0', 'jobs', 'dots'].forEach(l => map.setLayoutProperty(l, 'visibility', ids.includes(l) ? 'visible' : 'none'));
const color = e => map.setPaintProperty('bld', 'fill-extrusion-color', e), PLAIN = '#cfc5b0';
const legend = (t, rows) => $('#legend').innerHTML = t ? `<button class="t" title="Show or hide">${t}</button>` + rows.map(([c, l, k = '']) => `<div><i class="${k}" style="--c:${c}"></i>${l}</div>`).join('') : '';
const center = g => { const p = g.type === 'Polygon' ? g.coordinates[0] : g.type === 'MultiPolygon' ? g.coordinates[0][0] : g.type === 'MultiLineString' ? g.coordinates.flat() : g.type === 'LineString' ? g.coordinates : [g.coordinates]; const b = p.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [99, 99, -99, -99]); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };
const mid = g => { const L = g.type === 'MultiLineString' ? g.coordinates.reduce((a, b) => b.length > a.length ? b : a) : g.coordinates, k = (L.length - 1) / 2, i = Math.floor(k), j = Math.ceil(k); return [(L[i][0] + L[j][0]) / 2, (L[i][1] + L[j][1]) / 2]; };
const fly = (c, z = 15.6) => map.flyTo({ center: c, zoom: z, duration: still ? 0 : 900, offset: [0, 0] });
const asbColor = ['case', dmg, ['match', ['get', 'asb'], 3, C.asb[3], 2, C.asb[2], C.asb[1]], '#d9d1bf'];
const places = (kinds, hot = new Set()) => D.places.features.forEach((f, i) => { const [a, n] = PK[f.properties.kind]; if (kinds.includes(f.properties.kind)) pin(f.geometry.coordinates, a, 'sm' + (hot.has(i) ? ' hot' : ''), css('--place'), n); });
const M = [111320 * Math.cos(50.52 * Math.PI / 180), 111320];
const inSector = (o, p, to, r) => { const dx = (p[0] - o[0]) * M[0], dy = (p[1] - o[1]) * M[1], d = Math.hypot(dx, dy), a = Math.atan2(dx, dy) * 180 / Math.PI, q = Math.abs(((a - to + 540) % 360) - 180); return d < 60 || (d < r && q < 30); };
const sector = (o, to, r, c, k) => { const p = [o]; for (let a = -30; a <= 30; a += 5) { const t = (to + a) * Math.PI / 180; p.push([o[0] + Math.sin(t) * r / M[0], o[1] + Math.cos(t) * r / M[1]]); } p.push(o); return { type: 'Feature', properties: { c, r: k }, geometry: { type: 'Polygon', coordinates: [p] } }; };
const turn = () => { const a = document.querySelector('.wind svg'); if (a) a.style.transform = `rotate(${W[st.day].to - map.getBearing()}deg)`; }; map.on('rotate', turn);
const windbox = d => { const e = document.createElement('div'); e.className = 'wind'; e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l6 9h-4v11h-4V11H6z" fill="#1f1b14"/></svg><span>Wind blows<br>to the <b>${dir(d.to)}</b></span>`; $('#app').append(e); turn(); };
const zoomArea = () => { const i = D.areas.features.indexOf(st.area), b = new ML.LngLatBounds(); D.routes.features.find(f => f.properties.a === i && st.area.properties.drive < 4)?.geometry.coordinates.forEach(c => b.extend(c)); st.area.geometry.coordinates[0].forEach(c => b.extend(c)); map.fitBounds(b, { padding: small() ? { top: 50, bottom: 60, left: 30, right: 30 } : 110, maxZoom: 15.6, pitch: st.flat ? 0 : 42, bearing: st.flat ? 0 : -14, duration: still ? 0 : 900 }); };
const item = (n, c, h, s, cls = '') => `<li><button data-i="${n}"><span class="num ${cls}" style="--c:${c}">${n}</span><span><em>${h}</em><small>${s}</small></span></button></li>`;
const wire = (sel, fn) => $('#body').querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));

const steps = [
  ['Find', () => {
    const a = st.radar;
    color(a === 'un' ? ['match', ['get', 'un'], 1, '#5c1406', 2, css('--radar1'), 3, css('--radar3'), PLAIN] : PLAIN);
    show(...(a === 'areas' ? ['cells', 'cellsl'] : a === 'radar' ? ['radar'] : []));
    map.setPaintProperty('bld', 'fill-extrusion-opacity', a === 'radar' ? .35 : .92);
    if (a === 'areas') legend('Look here first (radar)', [[css('--radar1'), 'top 10 % of the town'], [css('--radar2'), 'next 10 %'], [css('--radar3'), 'next 20 %']]);
    if (a === 'radar') legend('How unusual is the radar echo?', [[css('--radar3'), 'somewhat'], [css('--radar1'), 'very, compared with the year before']]);
    if (a === 'un') legend('UN assessment, 31 March 2022', [['#5c1406', 'destroyed'], [css('--radar1'), 'severe damage'], [css('--radar3'), 'moderate damage']]);
    const b = (l, v, c) => `<div>${l}<i style="--w:${v * 100}%${c ? `;--c:${c}` : ''}">${pct(v)}</i></div>`, [gr, gd, gb] = S.grid_mean;
    return `<h2>1. Where is the damage?</h2>
    <p>After heavy strikes nobody has an overview, and walking every street is too dangerous. Radar satellites see through clouds and at night. Here we compare their passes from 1 to 8 April 2022 with the year before.</p>
    <div class="seg" role="group" aria-label="Map view"><button data-v="radar">Radar change</button><button data-v="areas">Where to look first</button><button data-v="un">Check: UN map</button></div>
    <h3>If crews can check only a tenth of the town first, how much of the heavy damage do they find?</h3>
    <div class="bars">${b('picked at random', .1)}${b('most built-up areas', gd)}${b('picked by radar', gr, css('--radar1'))}${b('best possible', gb)}</div>
    <p class="small">Share of the ground area of all destroyed or severely damaged buildings. Average over 25 positions of the 250 m grid.</p>
    <p>So radar shows quite well which neighbourhoods were hit. It is not reliable for a <em>single</em> house. The next steps therefore use a damage map that UN experts drew from sharper optical images. For Irpin it exists, so we can use it to check the radar. Elsewhere such a map may come later, or not at all.</p>
    <details><summary>How this works</summary><p>For each 10 m pixel: how far is the echo after the fighting from the average of the year before, measured in units of its usual scatter? This is averaged over three orbits and two polarisations, following the <a href="https://arxiv.org/abs/2405.06323">pixel-wise t-test</a>. For single buildings this score reaches an AUC of 0.81 with one pass per orbit and 0.86 with two months of passes (0.5 is guessing, 1 is perfect).</p><p>To rank the squares, the score was turned into a probability with data from the neighbouring towns Hostomel and Bucha. Irpin was only used for testing. Depending on how the grid is laid, the radar result is between ${pct(S.grid_min[0])} and ${pct(S.grid_max[0])}. "The town" means the ${S.cells} squares with at least three buildings inside the dashed outline.</p></details>`;
  }, () => { $('#body').querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === st.radar)); wire('[data-v]', b => { st.radar = b.dataset.v; go(0, true); }); }],
  ['Estimate', () => {
    color(asbColor); show('dots'); legend('Asbestos in the rubble?', [...[3, 2, 1].map(i => [C.asb[i], C.asbT[i], 'ro']), ['none', '<span>larger circle = more rubble</span>', 'no']]);
    return `<h2>2. What is in the rubble, and how much?</h2>
    <p>The size of a building tells us roughly how much rubble to expect. Its age tells us whether to expect asbestos: for decades, corrugated asbestos-cement sheets were a very common roof in Ukraine.</p>
    <div class="big"><div><b>${S.n_bad}</b><span>destroyed or severely damaged buildings</span></div><div><b>${rng(S.t_lo, S.t_hi)}</b><span>rubble</span></div><div><b style="color:${C.asb[3]}">${S.n_sus}</b><span>of them with likely asbestos, going by age and type</span></div><div><b>${rng(S.ac_lo, S.ac_hi)}</b><span>broken roof sheets with asbestos</span></div></div>
    <p>The sheets are less than one per cent of the weight. But once they are mixed in, the whole pile has to be treated as suspect. That is why these buildings need a check <em>before</em> an excavator comes.</p>
    <p class="small">Zoom in and click a damaged building for its details.</p>
    <details><summary>Rules and uncertainty</summary><p>Rubble = ground area × floors × 1.0 to 1.2 t/m² (<a href="https://documents1.worldbank.org/curated/en/099053025113533353/pdf/P180174-29bcff8a-ddba-4d1c-9692-ae99e929a796.pdf">World Bank</a>) × damaged share (destroyed 80 to 100 %, severe 30 to 60 %, our assumption).</p><p>The wide range has a reason: ${pct(S.t_est)} of the rubble comes from buildings whose number of floors had to be estimated. Satellite height data could hardly tell 2 floors from 10 here, so we did not use it.</p><p>Asbestos likely: houses and small buildings from before 2010. Possible: larger buildings and apartment blocks from before 2010. Less likely: later ones, but they need a check too. The age itself is an estimate from satellite images. Pipes, boards and insulation are not counted.</p><p>The UN map has ${S.un_bad_points} points with this degree of damage; ${S.n_bad} buildings could be matched to them.</p></details>`;
  }],
  ['Reach', () => {
    color(['case', dmg, '#9c8f76', '#d9d1bf']); show('jobs0', 'jobs'); places(Object.keys(PK));
    D.roadjobs.features.slice(0, 6).forEach(f => pin(mid(f.geometry), f.properties.rank, '', css('--road'), `Road ${f.properties.rank}`, () => fly(mid(f.geometry))));
    legend('Roads and important places', [[css('--road'), 'rubble may reach the road', 'ln'], [css('--place'), 'H hospital · C clinic · F fire station', 'ro'], [css('--place'), 'S school · K kindergarten', 'ro']]);
    return `<h2>3. Which roads have to be open first?</h2>
    <p>Where a damaged building stands close to a road, its rubble may block the way. For each such place we count who depends on it: homes on their way to the nearest hospital, and important places on their way to the main road.</p>
    <div class="big"><div><b>${Math.round(S.km_lo)}–${Math.round(S.km_hi)} km</b><span>of ${S.km_all} km of road need a look</span></div><div><b>${Math.round(S.cut_lo * 100)}–${Math.round(S.cut_hi * 100)} %</b><span>of homes could not reach a hospital by car if all of these were blocked</span></div></div>
    <ol class="list">${D.roadjobs.features.slice(0, 6).map(({ properties: p }) => item(p.rank, css('--road'), p.name || 'Unnamed side road', [p.fac && `access to ${p.fac.split(', ').map(x => PK[x][1].toLowerCase()).join(' and ')}`, `on the way for ${(p.homes * 100).toFixed(1)} % of homes`, p.asb === 3 && 'asbestos likely'].filter(Boolean).join(' · '))).join('')}</ol>
    <details><summary>What we assume</summary><p>The map shows the lower case: rubble reaches as far as half the building height. In the upper case it reaches as far as the full height. Homes are counted by floor area, without those that are badly damaged themselves. Roads are from OpenStreetMap, as of just before the invasion.</p><p>Destroyed bridges, craters, wrecks and mines are not included. They have to be reported from the ground.</p></details>`;
  }, () => wire('.list button', b => fly(mid(D.roadjobs.features[b.dataset.i - 1].geometry)))],
  ['Store', () => {
    color(['case', dmg, '#9c8f76', '#d9d1bf']); show('sites', 'sitesl'); places(['school', 'kindergarten', 'hospital']);
    const s = D.sites.features; s.forEach(f => pin(center(f.geometry), f.properties.rank, 'sq', css('--site'), `Site ${f.properties.rank}`, () => fly(center(f.geometry), 15)));
    legend('Storage for ordinary rubble', [[css('--site'), 'possible site'], [css('--place'), 'school, kindergarten, hospital', 'ro']]);
    return `<h2>4. Where can it all go?</h2>
    <p>Trucks need a flat, open and dry place close by that is not next to homes, schools or water. We searched land cover, terrain and the street map for one. This turned out to be the hardest question.</p>
    <div class="big"><div><b>${Math.round(S.t_lo / 19500)}–${Math.round(S.t_hi / 19500)} ha</b><span>needed if rubble is piled 2.5 m high</span></div><div><b>${S.sites_ha} ha</b><span>found, in ${S.sites} places</span></div></div>
    <ol class="list">${s.map(({ properties: p }) => item(p.rank, css('--site'), `${p.ha} ha, room for about ${kt(p.cap)} t`, `about ${Math.round(p.drive)} min by truck · homes ${p.dh} m · water ${p.dw} m · school or hospital ${kt(p.ds)} m`, 'sq')).join('')}</ol>
    <p>Most of the open land around Irpin is low river meadow, which can flood. And our rules are already looser than the official ones: Ukraine asks for 500 m to homes and 2 km to water since September 2022. Nothing on this map meets that. So a place outside the town has to be found early, not when the trucks are already full.</p>
    <details><summary>Rules, and what the map cannot know</summary><p>Our own rules for sorting rubble for a short time: at least 100 m from homes and water, 200 m from schools and hospitals, 3 m above the nearest river or lake, slope under 6 %, at most 150 m from a road, at least half a hectare.</p><p>The official distances are quoted in the <a href="https://www.undp.org/sites/g/files/zskgke326/files/2024-08/UNDP-AsbestosWasteManagementProtocol-v5NovemberEN_v01.pdf">UNDP protocol</a> (section 5.9).</p><p>The map does not know who owns the land, whether the ground is firm, or whether there are <strong>mines</strong>. Every place needs a visit by specialists first. Truck times assume open roads.</p><p>Step 6 fills these places using the middle of each rubble estimate. They hold about ${pct(S.t_placed)} of it. At the lowest estimate nearly everything would fit, at the highest only a quarter.</p></details>`;
  }, () => wire('.list button', b => fly(center(D.sites.features[b.dataset.i - 1].geometry), 15))],
  ['Time', () => {
    color(asbColor); show('dots'); const d = W[st.day], R = RT[d.rate], c = C.rate[d.rate], top = [...D.areas.features].filter(f => f.properties.sus && f.properties.sens).sort((a, b) => a.properties.rk_a - b.properties.rk_a).slice(0, 12);
    const hot = new Set(), P = D.places.features; top.forEach(f => P.forEach((p, i) => ['school', 'kindergarten', 'hospital', 'clinic'].includes(p.properties.kind) && inSector([f.properties.lon, f.properties.lat], p.geometry.coordinates, d.to, 500) && hot.add(i)));
    map.getSource('sector').setData({ type: 'FeatureCollection', features: top.map(f => sector([f.properties.lon, f.properties.lat], d.to, 500, c, d.rate)) }); places(['school', 'kindergarten', 'hospital', 'clinic'], hot); windbox(d);
    legend('12 areas with asbestos near schools or clinics', [[c, `${RT[d.rate][0]} ${RT[d.rate][1]}: downwind zones`, d.rate === 'stop' ? 'ol' : ''], [css('--place'), 'school, clinic, hospital', 'ro'], [css('--road'), 'lies downwind', 'ol ro']]);
    const first = (new Date(W[0].d + 'T12:00').getDay() + 6) % 7;
    return `<h2>5. When is a good day to work?</h2>
    <p>Asbestos is dangerous when its dust gets into the air. Damp rubble on a calm day releases far less than dry rubble in the wind. So a calm day after rain is often the best one.</p>
    <div class="day" style="--c:${c}"><b>${dstr(d.d)}: ${R[1]}</b><p>${R[2]}</p><p>Wind ${d.wind} m/s, gusts ${d.gust} m/s · rain ${d.rain} mm · rubble ${d.wet > .7 ? 'wet' : d.wet >= .19 ? 'damp' : 'dry'} · dust ${d.rel < 1 ? (d.rel < .15 ? 'far below' : 'below') : d.rel > 1.5 ? 'far above' : 'close to'} a typical day</p>${hot.size ? `<p class="warn"><strong>${hot.size} school${hot.size > 1 ? 's or clinics lie' : ' or clinic lies'} downwind</strong> of the 12 areas on the map. Work there needs another day, or the buildings have to be empty.</p>` : ''}</div>
    <div class="cal">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<span>${x}</span>`).join('')}${'<span></span>'.repeat(first)}${W.map((x, i) => `<button data-d="${i}" style="--c:${C.rate[x.rate]}" aria-pressed="${i === st.day}" aria-label="${dstr(x.d)}: ${RT[x.rate][1]}" title="${dstr(x.d)}: ${RT[x.rate][1]}">${+x.d.slice(8)}${x.d.slice(8) === '01' ? (x.d[6] === '4' ? ' Apr' : ' May') : ''}<i>${RT[x.rate][0]}</i></button>`).join('')}</div>
    <details><summary>Rule and check</summary><p>The dust value follows a US EPA formula for dropping loose material: it rises with wind and falls with moisture. It was not made for asbestos fibres, so we only use it to compare days. How fast rubble dries, and the limits between the four classes, are our own choice and not an official rule.</p><p>The days use archived weather <em>forecasts</em> with a short lead time. A plan for a whole week ahead would be less certain. Compared with the weather as reconstructed afterwards (ERA5), the class was the same on ${pct(S.rate_agree)} of the days, and ${S.good_confirmed[0]} of ${S.good_confirmed[1]} low-dust days were confirmed.</p><p>The zones are a simple 500 m cone in the mean wind direction, not a dispersion model.</p></details>`;
  }, () => wire('[data-d]', b => { st.day = +b.dataset.d; go(4, true); })],
  ['Plan', () => {
    color(asbColor); show('areas', 'areasl', 'jobs0', 'jobs', 'sites', 'sitesl');
    const L = [...D.areas.features].sort((a, b) => a.properties[st.sort] - b.properties[st.sort]).slice(0, 8); if (!st.area) st.area = L[0]; D.places.features.forEach(f => { const q = f.geometry.coordinates, o = st.area.properties; if (PK[f.properties.kind] && Math.hypot((q[0] - o.lon) * M[0], (q[1] - o.lat) * M[1]) < 450) pin(q, PK[f.properties.kind][0], 'sm', css('--place'), PK[f.properties.kind][1]); }); map.setFilter('route', ['==', ['get', 'a'], D.areas.features.indexOf(st.area)]); L.forEach((f, i) => pin([f.properties.lon, f.properties.lat], i + 1, f === st.area ? 'sel' : '', '#1f1b14', `Area ${i + 1}`, () => { st.area = f; go(5, true); zoomArea(); }));
    D.sites.features.filter(f => true).forEach(f => pin(center(f.geometry), f.properties.rank, 'sq', css('--site'), `Site ${f.properties.rank}`));
    D.areas.features.forEach((f, i) => map.setFeatureState({ source: 'areas', id: i }, { sel: f === st.area }));
    legend('Work areas (250 × 250 m)', [['#1f1b14', 'first eight areas', 'ro'], [css('--road'), 'road to check', 'ln'], [css('--site'), 'way to the storage site', 'ln'], [C.asb[3], 'asbestos likely'], [C.asb[2], 'asbestos possible']]);
    const p = st.area.properties, o = [p.lon, p.lat], d = W[st.day], n = W.findIndex((x, i) => i >= st.day && x.rate === 'good'), js = p.roads ? p.roads.split(',').map(r => D.roadjobs.features.find(f => f.properties.rank === +r).properties) : [], s = D.sites.features.find(f => f.properties.rank === p.site)?.properties, k = L.indexOf(st.area) + 1;
    const down = n < 0 ? 0 : D.places.features.filter(f => ['school', 'kindergarten', 'hospital', 'clinic', 'care'].includes(f.properties.kind) && inSector(o, f.geometry.coordinates, W[n].to, 500)).length;
    const sum = f => L.reduce((a, x) => a + f(x.properties), 0), tl = sum(q => q.t_lo), th = sum(q => q.t_hi), rd = new Set(L.flatMap(x => x.properties.roads ? x.properties.roads.split(',') : [])).size, one = p.n === 1;
    const sheets = p.ac_hi < 1 ? 'less than 1 t' : Math.round(Math.max(1, p.ac_lo)) === Math.round(p.ac_hi) ? `about ${Math.round(p.ac_hi)} t` : `${Math.round(Math.max(1, p.ac_lo))}–${Math.round(p.ac_hi)} t`;
    const day = n < 0 ? 'no low-dust day left in this calendar (until 25 May)' : `${n === st.day ? 'this day fits' : `next low-dust day: ${dstr(W[n].d)}`}${down ? `, but <b>${down} school${down > 1 ? 's or clinics lie' : ' or clinic lies'} downwind then</b>` : ', no mapped school or clinic in the 500 m downwind zone then'}`;
    return `<h2>6. Put together: a plan per area</h2>
    <p>What comes first is a decision for people, not for a model. The map only shows what follows from it.</p>
    <div class="seg" role="group" aria-label="Priority"><button data-s="rk_a">Asbestos near schools or clinics</button><button data-s="rk_p">Most homes nearby</button><button data-s="rk_t">Most rubble</button></div>
    <p class="sum">First eight areas: <b>${sum(q => q.n)}</b> damaged buildings (<b>${sum(q => q.sus)}</b> with likely asbestos), <b>${rng(tl, th)}</b> of rubble, <b>${rd}</b> road${rd === 1 ? '' : 's'} to check.</p>
    <div class="plan"><b>${k ? `Area ${k}` : 'Selected area'}</b>, planned on ${dstr(d.d)}<ol>
      <li><b>Search for explosives.</b> Nobody works here before that.</li>
      <li><b>Talk to owners and residents.</b> They know the buildings, and their belongings may still be inside.</li>
      <li><b>Survey ${one ? 'the damaged building' : `all ${p.n} damaged buildings`} for asbestos.</b> ${p.sus ? `${one ? 'Likely by age' : `Likely in ${p.sus}${p.pos ? `, possible in ${p.pos}` : ''}`}: ${sheets} of broken roof sheets.` : p.pos ? 'Possible by age.' : 'Less likely by age, check anyway.'}${p.sens ? ` ${p.sens} school${p.sens > 1 ? 's, clinics or hospitals' : ', clinic or hospital'} close by.` : ''}</li>
      ${js.length ? `<li><b>Open the road${js.length > 1 ? 's' : ''}:</b> ${js.slice(0, 3).map(q => `${q.name || 'side road'} (${q.rank})`).join(', ')}${js.length > 3 ? ` and ${js.length - 3} more` : ''}. Look for roof sheets before pushing rubble aside, and keep it wet.</li>` : ''}
      ${p.sus || p.pos ? `<li><b>${p.sus ? 'Remove asbestos' : 'If asbestos is found, remove it'}</b> with a trained crew: ${day}.</li>` : ''}
      <li><b>Move the rubble that the survey has cleared.</b> All rubble here: ${rng(p.t_lo, p.t_hi)} or ${Math.round(p.t_hi / 20) <= 1 ? 'about one truckload' : `${kt(Math.max(1, p.t_lo / 20))}–${kt(p.t_hi / 20)} truckloads`}. ${s ? `It goes to site ${s.rank}, about ${Math.round(p.drive)} min away` : '<b>It needs a place outside this map,</b> because the sites from step 4 are full'}. Suspect rubble stays covered and wet until it can go to a licensed site.</li></ol></div>
    <ol class="list">${L.map((f, i) => { const q = f.properties; return item(i + 1, '#1f1b14', `${q.n} damaged building${q.n > 1 ? 's' : ''}, ${rng(q.t_lo, q.t_hi)}`, [q.sus && `${q.sus} with likely asbestos`, q.pos && `${q.pos} with possible asbestos`, q.sens && `${q.sens} school${q.sens > 1 ? 's or clinics' : ' or clinic'} nearby`, `${(q.homes * 100).toFixed(1)} % of the town's homes nearby`].filter(Boolean).join(' · ')); }).join('')}</ol>
    <p class="small">You can also click any square on the map. The day comes from step 5. One truck carries 20 t.</p>
    <p class="small"><b>This is a historical demo, not a tool for real operations.</b> The values for rubble, asbestos, roads and storage are estimates from open data and were not checked on the ground. The real clean-up of Irpin is long under way.</p>`;
  }, () => { $('#body').querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === st.sort)); wire('[data-s]', b => { st.sort = b.dataset.s; st.area = null; go(5, true); zoomArea(); }); wire('.list button', b => { const L = [...D.areas.features].sort((a, c) => a.properties[st.sort] - c.properties[st.sort]); st.area = L[b.dataset.i - 1]; go(5, true); zoomArea(); $('.plan').scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); }); }],
];
$('#steps').innerHTML = steps.map(([n], i) => `<button role="tab" data-n="${i}"><b>${i + 1}</b>${n}</button>`).join('');
function go(i, keep) {
  st.step = i; clear(); map.setPaintProperty('bld', 'fill-extrusion-opacity', .92);
  const [, draw, after] = steps[i], y = $('#body').scrollTop, fo = document.activeElement, key = fo?.closest?.('#body') && [...fo.attributes].find(a => /^data-/.test(a.name)); $('#legend').classList.toggle('min', small() && i === 5); $('#body').innerHTML = draw(); after?.(); $('#body').scrollTop = keep ? y : 0; if (key) $('#body').querySelector(`[${key.name}="${key.value}"]`)?.focus({ preventScroll: true });
  $('#steps').querySelectorAll('button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); $('#prev').disabled = !i; $('#next').textContent = i < steps.length - 1 ? `Next: ${steps[i + 1][0]}` : 'Start again';
  history.replaceState(null, '', `#${i + 1}`); $('#full').href = `index.html#${i + 1}`; if (!keep) i === 5 ? zoomArea() : map.fitBounds(home().bounds, home().opts);
}
$('#steps').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.n); };
if (new URLSearchParams(location.search).has('embed')) { $('#full').hidden = false; $('#back').hidden = true; $('#app').classList.add('embed'); }
$('#prev').onclick = () => go(st.step - 1); $('#next').onclick = () => go((st.step + 1) % steps.length);
$('#steps').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const i = (st.step + d + steps.length) % steps.length; go(i); $(`#steps [data-n="${i}"]`).focus(); } };
$('#legend').onclick = e => e.target.closest('.t') && $('#legend').classList.toggle('min');
$('#bhome').onclick = () => map.fitBounds(home().bounds, home().opts);
$('#b3d').setAttribute('aria-pressed', !st.flat);
$('#b3d').onclick = e => { st.flat = !st.flat; e.target.setAttribute('aria-pressed', !st.flat); map.easeTo({ pitch: st.flat ? 0 : 45, bearing: st.flat ? 0 : -14, duration: still ? 0 : 600 }); };
map.on('click', e => {
  const f = map.queryRenderedFeatures(e.point, { layers: ['bld'] }).find(x => x.properties.un > 0), a = st.step === 5 && map.queryRenderedFeatures(e.point, { layers: ['areas'] })[0];
  if (a) { st.area = D.areas.features[a.id]; go(5, true); return zoomArea(); }
  const c = $('#card'); if (!f) { c.hidden = true; return; } const p = f.properties;
  const T = { house: 'House', outbuilding: 'Outbuilding or small building', large: 'Larger building', block: 'Apartment block' };
  c.innerHTML = `<button class="x" aria-label="Close">×</button><h3>${T[p.tp]}</h3><dl><dt>UN map</dt><dd>${['', 'destroyed', 'severe damage', 'moderate damage', 'possible damage'][p.un] || 'damaged'}</dd><dt>Built</dt><dd>${p.ep ? p.ep.replace('-', '–') : 'unknown'} (estimate)</dd><dt>Floors</dt><dd>${p.fl_src ? p.floors : `about ${Math.round(p.floors)} (estimate)`}</dd><dt>Asbestos</dt><dd>${C.asbT[p.asb]} by age, not checked</dd><dt>Rubble</dt><dd>${rng(p.t_lo, p.t_hi)}${p.un > 2 ? '<br>(not in the total)' : ''}</dd>${p.ac_hi > 0 ? `<dt>Roof sheets</dt><dd>up to ${p.ac_hi} t</dd>` : ''}</dl>`;
  c.hidden = false; c.querySelector('.x').onclick = () => c.hidden = true;
});
map.on('mousemove', e => map.getCanvas().style.cursor = map.queryRenderedFeatures(e.point, { layers: ['bld', 'areas'] }).some(f => f.layer.id === 'areas' || f.properties.un > 0) ? 'pointer' : '');
addEventListener('hashchange', () => { const i = +location.hash.slice(1) - 1; if (i !== st.step && steps[i]) go(i); });
go(Math.min(5, Math.max(0, (+location.hash.slice(1) || 2) - 1)));
WAIT?.remove(); window.__ready = true;
