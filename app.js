{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const S = window.SITE, PARKS = window.PARKS, WARDS = window.WARDS, PLACES = window.PLACES, EM = window.EMERGENCY, VETS = window.VETS || [];
const TOWNS = /dundas|ancaster|stoney|waterdown|burlington|grimsby|beamsville|binbrook|oakville|copetown|st\. catharines/i;
const full = a => `${a}${TOWNS.test(a) ? "" : ", Hamilton"}, ON`;
const placeLabel = p => p.town || `Ward ${p.ward}`;
const wardPage = n => `https://www.hamilton.ca/city-council/council-committee/city-council-members/city-councillors/ward-${n}`;
const dirUrl = p => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(full(p.addr))}`;
const findUrl = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q + " Hamilton Ontario")}`;
const tel = p => "tel:" + p.replace(/[^\d+]/g, "");
const typeLabel = t => t === "fenced" ? "Fenced dog park" : "Unfenced running area";
const parksIn = n => PARKS.filter(p => p.ward === n && !p.closed);

/* Ward boundaries come live from the City of Hamilton's open-data service (no file to maintain).
   A wards.geojson file beside index.html is used as a backup if present. */
const WARD_FS = "https://services.arcgis.com/rYz782eMbySr2srL/arcgis/rest/services/Ward_Boundaries/FeatureServer/7";
let wardsPromise = null;
function loadWards() {
  if (!wardsPromise) wardsPromise =
    fetch(`${WARD_FS}/query?where=1%3D1&outFields=WARD&outSR=4326&maxAllowableOffset=0.0002&f=geojson`)
      .then(r => r.ok ? r.json() : null).then(g => g && g.features && g.features.length ? g : null).catch(() => null)
      .then(g => g || fetch(S.wardsFile || "wards.geojson").then(r => r.ok ? r.json() : null).catch(() => null));
  return wardsPromise;
}

/* ---------- header stats ---------- */
$("#statFenced").textContent = PARKS.filter(p => p.type === "fenced" && !p.closed).length;
$("#statOpen").textContent = PARKS.filter(p => p.type === "unfenced").length;
$("#lastChecked").textContent = S.lastChecked;

/* ---------- the map: parks, pet-friendly places, help ---------- */
const wardOpts = WARDS.map(w => `<option value="${w.n}">Ward ${w.n} · ${esc(w.area)}</option>`).join("");
$("#wardFilter").insertAdjacentHTML("beforeend", `<optgroup label="Hamilton wards">${wardOpts}</optgroup><optgroup label="Nearby towns">${[...new Set(PARKS.filter(p => p.town).map(p => p.town))].map(t => `<option value="t:${esc(t)}">${esc(t)}</option>`).join("")}</optgroup>`);
const parkMatch = p => fWard === "all" || (fWard.startsWith("t:") ? p.town === fWard.slice(2) : p.ward === +fWard);
let fWard = "all", fType = "all", map = null;

// Layer styles: colour + one-letter badge, so the legend reads at a glance without images.
const LAYERS = {
  fenced:   { label: "Fenced dog parks",      color: "#1f5a3d", ink: "#fff",    letter: "P" },
  unfenced: { label: "Unfenced running areas", color: "#f2c230", ink: "#14231b", letter: "P" },
  "Café":   { label: "Cafés",                 color: "#7a4a2a", ink: "#fff",    letter: "C" },
  "Restaurant & pub": { label: "Restaurants & pubs", color: "#2b5fa8", ink: "#fff", letter: "R" },
  "Brewery":{ label: "Breweries & cider",     color: "#d9651b", ink: "#fff",    letter: "B" },
  "Trail & park": { label: "Trails (on leash)", color: "#2f8f83", ink: "#fff",  letter: "T" },
  vet:      { label: "Vets",                  color: "#6b3fa0", ink: "#fff",    letter: "V" },
  help:     { label: "Emergency vets & shelter", color: "#b3261e", ink: "#fff",  letter: "+" }
};
const on = Object.fromEntries(Object.keys(LAYERS).map(k => [k, true]));
const vetAddrs = new Set(VETS.map(v => v.addr.split(",")[0]));
const HELP = EM.filter(x => x.lat && !vetAddrs.has(x.addr.split(",")[0]));
// One list of everything that can be pinned.
const SPOTS = [
  ...PARKS.map((p, i) => ({ kind: p.type, name: p.name, addr: p.addr, lat: p.lat, lng: p.lng, park: i, closed: p.closed,
    sub: `${p.fenceUnknown ? "Leash-free area" : typeLabel(p.type)} · ${placeLabel(p)}${p.closed ? " · CLOSED" : ""}`, note: p.note, web: p.web || window.PARKS_WEB, isPark: true })),
  ...PLACES.map(p => ({ kind: p.kind, name: p.name, addr: p.addr, lat: p.lat, lng: p.lng, sub: p.kind, note: p.note, web: p.web })),
  ...VETS.map(v => ({ kind: v.area === "Emergency" ? "help" : "vet", name: v.name, addr: v.addr, lat: v.lat, lng: v.lng, sub: v.area === "Emergency" ? "Emergency vet" : `Vet · ${v.area}`, note: [v.phone && "Call " + v.phone, v.note].filter(Boolean).join(". "), phone: v.phone, web: v.web, vet: true })),
  ...HELP.map(h => ({ kind: "help", name: h.short || h.who, addr: h.addr, lat: h.lat, lng: h.lng, sub: h.title, note: "Call " + h.phone, phone: h.phone, web: h.web }))
];
const gq = sp => `${sp.name}, ${full(sp.addr)}`;
const gEmbed = sp => `https://www.google.com/maps?q=${encodeURIComponent(gq(sp))}&z=16&output=embed`;
const gOpen = sp => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gq(sp))}`;
const gDir = sp => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(gq(sp))}`;

$("#legend").innerHTML = Object.entries(LAYERS).map(([k, v]) => `
  <label class="lg"><input type="checkbox" data-layer="${esc(k)}" checked>
  <span class="dot" style="background:${v.color};color:${v.ink}">${v.letter}</span>${esc(v.label)}</label>`).join("");

let pins = [];
if (window.L) {
  map = L.map("map", { scrollWheelZoom: false }).setView([43.25, -79.80], 10);
  // Light backdrop drawn first, so the map is never blank, even where street tiles can't load.
  L.geoJSON(window.CITY_OUTLINE, { style: { color: "#1f5a3d", weight: 2, fillColor: "#e4efe3", fillOpacity: 1 }, interactive: false }).addTo(map);
  [["Lake Ontario", 43.300, -79.700], ["Hamilton Harbour", 43.292, -79.842], ["Downtown", 43.2557, -79.8711], ["Dundas", 43.270, -79.960],
   ["Ancaster", 43.212, -79.985], ["Stoney Creek", 43.212, -79.745], ["Waterdown", 43.335, -79.893], ["The Mountain", 43.215, -79.865],
   ["Binbrook", 43.123, -79.808], ["Mount Hope", 43.155, -79.910], ["Burlington", 43.360, -79.810], ["Grimsby", 43.180, -79.560], ["Beamsville", 43.165, -79.480]].forEach(([t, la, lo]) =>
    L.marker([la, lo], { interactive: false, keyboard: false, icon: L.divIcon({ className: "place-label", html: esc(t), iconSize: null }) }).addTo(map));
  const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" });
  let loaded = 0, failed = 0;
  tiles.on("tileload", () => { loaded++; $("#map").classList.add("has-tiles"); });
  tiles.on("tileerror", () => { if (++failed === 4 && !loaded) $("#mapNote").hidden = false; });
  tiles.addTo(map);
  loadWards().then(g => {
    if (!g) return;
    L.geoJSON(g, { style: { color: "#1f5a3d", weight: 1.5, dashArray: "4 4", fillOpacity: 0 }, interactive: false,
      onEachFeature: (f, layer) => { const n = wardNumber(f.properties); if (n) layer.bindTooltip("Ward " + n, { permanent: false, sticky: true }); } }).addTo(map);
  });
  pins = SPOTS.map((sp, i) => {
    const st = LAYERS[sp.kind];
    const icon = L.divIcon({ className: "pinwrap", iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -12],
      html: `<span class="pin${sp.closed ? " x" : ""}" style="background:${sp.closed ? "#9aa59f" : st.color};color:${st.ink}">${st.letter}</span>` });
    const m = L.marker([sp.lat, sp.lng], { icon, title: sp.name, riseOnHover: true }).bindPopup(`
      <b>${esc(sp.name)}</b><br><span class="pp-sub">${esc(sp.sub)}</span><br>${esc(sp.addr)}
      ${sp.note ? `<br><span class="pp-sub">${esc(sp.note)}</span>` : ""}
      <div class="pp-acts">${sp.web ? `<a href="${esc(sp.web)}" target="_blank" rel="noopener">Website</a> · ` : ""}${sp.isPark ? "" : `<a href="${gOpen(sp)}" target="_blank" rel="noopener">Google reviews</a> · `}<a href="${gDir(sp)}" target="_blank" rel="noopener">Directions</a> · <a href="#gpanel" data-g="${i}">Google map</a></div>`);
    m.on("click", () => { highlight(i, false); showGoogle(i, false); });
    return m;
  });
} else {
  $("#map").innerHTML = '<p class="empty">The map could not load. The lists below show every spot.</p>';
}
// Is spot i switched on by the legend and the ward/town filter?
function isOn(i) {
  const sp = SPOTS[i];
  if (!on[sp.kind]) return false;
  if (sp.park != null) return parkMatch(PARKS[sp.park]);
  return fWard === "all"; // picking a ward or town narrows the map to its parks
}
function syncPins(fit) {
  if (!map) { renderSide(); return; }
  const shown = [];
  pins.forEach((m, i) => { isOn(i) ? (m.addTo(map), shown.push([SPOTS[i].lat, SPOTS[i].lng])) : m.remove(); });
  if (fit && shown.length) shown.length === 1 ? map.setView(shown[0], 14) : map.fitBounds(shown, { padding: [30, 30], maxZoom: 14 });
  renderSide();
}
$("#legend").addEventListener("change", e => { const k = e.target.dataset.layer; if (k) { on[k] = e.target.checked; syncTypeChips(); syncPins(true); } });
function setLayer(k, v) { on[k] = v; const cb = document.querySelector(`#legend [data-layer="${k}"]`); if (cb) cb.checked = v; }
const AREAS = [["All", 43.25, -79.80, 10], ["Downtown", 43.256, -79.869, 13], ["Mountain", 43.215, -79.860, 12], ["Stoney Creek", 43.205, -79.760, 12],
  ["Ancaster", 43.220, -79.970, 13], ["Dundas", 43.268, -79.955, 13], ["Waterdown", 43.335, -79.900, 13], ["Binbrook", 43.122, -79.805, 13],
  ["Burlington", 43.355, -79.815, 12], ["Grimsby", 43.185, -79.565, 12], ["Beamsville", 43.160, -79.475, 13]];
$("#areaJump").innerHTML = AREAS.map(([t], i) => `<button type="button" data-a="${i}">${esc(t)}</button>`).join("");
$("#areaJump").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || !map) return; const [, la, lo, z] = AREAS[+b.dataset.a]; map.setView([la, lo], z); $("#map").scrollIntoView({ behavior: "smooth", block: "nearest" }); });

/* Google Maps panel: one spot at a time, with directions. Free, no API key. */
function showGoogle(i, scroll) {
  const sp = SPOTS[i]; if (!sp) return;
  $("#gpanel").hidden = false;
  $("#gTitle").textContent = sp.name;
  $("#gSub").textContent = `${sp.sub} · ${sp.addr}`;
  $("#gDir").href = gDir(sp); $("#gOpen").href = gOpen(sp);
  const f = $("#gFrame"); if (f.dataset.i !== String(i)) { f.src = gEmbed(sp); f.dataset.i = i; }
  if (scroll) $("#gpanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
}
document.addEventListener("click", e => {
  const a = e.target.closest("[data-g]"); if (!a) return;
  e.preventDefault(); showGoogle(+a.dataset.g, true);
});
function focusSpot(i) {
  const sp = SPOTS[i]; if (!sp) return;
  if (!on[sp.kind]) { setLayer(sp.kind, true); syncTypeChips(); }
  if (sp.park == null && fWard !== "all") { fWard = "all"; $("#wardFilter").value = "all"; }
  syncPins(false);
  $("#parks").scrollIntoView({ behavior: "smooth" });
  if (map) { map.setView([sp.lat, sp.lng], 15); pins[i].openPopup(); }
  highlight(i, false); showGoogle(i, false);
}
const spotIndex = (pred) => SPOTS.findIndex(pred);

/* The list beside the map shows exactly what the map shows: switched-on layers, inside the current view. */
let activeSpot = -1;
function spotCard(sp, i) {
  const st = LAYERS[sp.kind];
  if (sp.park != null) {
    const p = PARKS[sp.park];
    return `<li class="park${p.closed ? " is-closed" : ""}${i === activeSpot ? " active" : ""}" data-s="${i}" tabindex="0">
      ${p.closed ? `<span class="tag closed">Closed</span>` : ""}<span class="tag ${p.type}">${p.fenceUnknown ? "Leash-free" : p.type === "fenced" ? "Fenced" : "Unfenced"}</span><span class="meta">${esc(placeLabel(p))}</span>
      <b>${esc(p.name)}</b><span class="meta">${esc(p.addr)}</span>
      ${p.note ? `<div class="meta">${esc(p.note)}</div>` : ""}
      <span class="acts"><a href="${esc(p.web || window.PARKS_WEB)}" target="_blank" rel="noopener">${p.town ? esc(p.town) : "City"} page</a> · <a href="${dirUrl(p)}" target="_blank" rel="noopener">Directions</a> · <a href="#gpanel" data-g="${i}">Google map</a></span></li>`;
  }
  return `<li class="park${i === activeSpot ? " active" : ""}" data-s="${i}" tabindex="0">
    <span class="tag" style="background:${st.color};color:${st.ink}">${esc(st.label.replace(/s( &| \(|$).*/, ""))}</span>
    <b>${esc(sp.name)}</b><span class="meta">${esc(sp.addr)}</span>
    ${sp.note ? `<div class="meta">${esc(sp.note)}</div>` : ""}
    <span class="acts">${sp.web ? `<a href="${esc(sp.web)}" target="_blank" rel="noopener">Website</a> · ` : ""}<a href="${gOpen(sp)}" target="_blank" rel="noopener">${sp.web ? "Reviews" : "Google listing & reviews"}</a> · <a href="${gDir(sp)}" target="_blank" rel="noopener">Directions</a> · <a href="#gpanel" data-g="${i}">Google map</a></span></li>`;
}
function renderSide() {
  const all = SPOTS.map((sp, i) => i).filter(isOn);
  const bounds = map ? map.getBounds().pad(0.02) : null;
  const inView = bounds ? all.filter(i => bounds.contains([SPOTS[i].lat, SPOTS[i].lng])) : all;
  const order = k => ({ fenced: 0, unfenced: 0, help: 1 }[k] ?? 2);
  inView.sort((x, y) => order(SPOTS[x].kind) - order(SPOTS[y].kind) || SPOTS[x].name.localeCompare(SPOTS[y].name));
  $("#listHead").textContent = !all.length ? "Nothing selected. Tick a box above to show places."
    : inView.length === all.length ? `Showing ${all.length} place${all.length > 1 ? "s" : ""}`
    : `${inView.length} of ${all.length} in this map view. Zoom out or pick an area to see more.`;
  const wardParks = fWard !== "all" && !SPOTS.some((sp, i) => sp.park != null && isOn(i));
  $("#parkList").innerHTML = inView.map(i => spotCard(SPOTS[i], i)).join("")
    || (wardParks ? `<li class="empty">No leash-free park here yet. <a href="#suggest">Suggest one</a>, or choose "All wards" to see the nearest.</li>` : "");
}
function highlight(i, pan) {
  activeSpot = i;
  document.querySelectorAll("#parkList [data-s]").forEach(el => el.classList.toggle("active", +el.dataset.s === i));
  const el = document.querySelector(`#parkList [data-s="${i}"]`);
  if (el && !pan) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  if (map && pan) { map.setView([SPOTS[i].lat, SPOTS[i].lng], 15); pins[i].openPopup(); showGoogle(i, false); }
}
const renderParks = () => syncPins(true);
if (map) map.on("moveend", renderSide);
$("#parkList").addEventListener("click", e => {
  if (e.target.closest("a")) return;
  const li = e.target.closest("[data-s]"); if (li) highlight(+li.dataset.s, true);
});
$("#parkList").addEventListener("keydown", e => {
  const li = e.target.closest("[data-s]"); if (li && e.key === "Enter") highlight(+li.dataset.s, true);
});
$("#wardFilter").addEventListener("change", e => { fWard = e.target.value; syncPins(true); });
// Park-type chips are shortcuts for the two park checkboxes.
function syncTypeChips() {
  const t = on.fenced && on.unfenced ? "all" : on.fenced ? "fenced" : on.unfenced ? "unfenced" : "";
  document.querySelectorAll("#typeChips .chip").forEach(c => c.classList.toggle("on", c.dataset.type === t));
}
$("#typeChips").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  const t = b.dataset.type;
  setLayer("fenced", t !== "unfenced"); setLayer("unfenced", t !== "fenced");
  syncTypeChips(); syncPins(true);
});
syncPins(true);

/* ---------- pet-friendly places ---------- */
const kinds = ["All", ...new Set(PLACES.map(p => p.kind))];
let fKind = "All";
$("#placeChips").innerHTML = kinds.map(k => `<button type="button" class="chip${k === "All" ? " on" : ""}" data-k="${esc(k)}">${esc(k)}</button>`).join("");
function renderPlaces() {
  $("#placeList").innerHTML = PLACES.filter(p => fKind === "All" || p.kind === fKind).map(p => {
    const si = spotIndex(sp => sp.name === p.name && sp.park == null), st = LAYERS[p.kind];
    return `<li class="card"><span class="kind"><span class="dot sm" style="background:${st.color};color:${st.ink}">${st.letter}</span>${esc(p.kind)}</span>
    <b>${esc(p.name)}</b><span class="addr">${esc(p.addr)}</span><p>${esc(p.note)}</p>
    <span class="acts">${p.web ? `<a href="${esc(p.web)}" target="_blank" rel="noopener">Website</a> · ` : ""}<a href="${gOpen(SPOTS[si])}" target="_blank" rel="noopener">${p.web ? "Google reviews" : "Google listing & reviews"}</a> · <a href="${gDir(SPOTS[si])}" target="_blank" rel="noopener">Directions</a> · <a href="#parks" data-focus="${si}">Show on map</a></span></li>`;
  }).join("");
}
$("#placeList").addEventListener("click", e => { const a = e.target.closest("[data-focus]"); if (a) { e.preventDefault(); focusSpot(+a.dataset.focus); } });
$("#placeChips").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  fKind = b.dataset.k;
  document.querySelectorAll("#placeChips .chip").forEach(c => c.classList.toggle("on", c === b));
  renderPlaces();
});
renderPlaces();

/* ---------- find my ward (address, postal code or location) ---------- */
const POSTAL = /^\s*([a-z]\d[a-z])\s*(\d[a-z]\d)?\s*$/i;
// Area around Hamilton, used to keep address search results local.
const BOX = { w: -80.25, n: 43.47, e: -79.62, s: 43.05 };
const inBox = (lat, lng) => lat <= BOX.n && lat >= BOX.s && lng >= BOX.w && lng <= BOX.e;

// Turn what the visitor typed into one or more map points.
// A full postal code or a street with a house number gives one point; a street name alone gives every stretch of that street.
async function geocode(q) {
  const base = "https://nominatim.openstreetmap.org/search?format=json&countrycodes=ca";
  const box = `&viewbox=${BOX.w},${BOX.n},${BOX.e},${BOX.s}&bounded=1`;
  const get = async url => { const r = await fetch(url, { headers: { "Accept-Language": "en" } }); if (!r.ok) throw new Error("http"); return r.json(); };
  const clean = q.trim().replace(/\s+/g, " ");
  const pc = clean.match(POSTAL);
  const pts = arr => arr.map(h => ({ lat: +h.lat, lng: +h.lon })).filter(p => inBox(p.lat, p.lng));
  try {
    if (pc) {
      const code = (pc[1] + " " + (pc[2] || "")).trim().toUpperCase();
      let hits = pc[2] ? await get(`${base}&limit=1&postalcode=${encodeURIComponent(code)}`) : [];
      if (!pts(hits).length) hits = await get(`${base}${box}&limit=1&q=${encodeURIComponent(pc[1].toUpperCase() + ", Ontario")}`);
      return { points: pts(hits).slice(0, 1), kind: pc[2] ? "postal" : "area", label: code };
    }
    const hasNumber = /^\d+[a-z]?\s/i.test(clean);
    const town = /hamilton|dundas|ancaster|stoney creek|waterdown|binbrook|flamborough|glanbrook|mount hope|burlington|grimsby|beamsville|lincoln/i.test(clean);
    if (hasNumber) {
      const hits = await get(`${base}${box}&limit=1&q=${encodeURIComponent(town ? clean : clean + ", Hamilton, Ontario")}`);
      return { points: pts(hits), kind: "exact", label: clean };
    }
    // Street name only: collect every stretch of the street so we can list each ward it passes through.
    const street = clean.replace(/,.*$/, "");
    let hits = await get(`${base}&limit=40&street=${encodeURIComponent(street)}&city=Hamilton&state=Ontario`);
    if (!pts(hits).length) hits = await get(`${base}${box}&limit=40&dedupe=0&q=${encodeURIComponent(town ? clean : clean + ", Hamilton, Ontario")}`);
    return { points: pts(hits), kind: "street", label: street };
  } catch (e) {
    return { error: "network" };
  }
}

// Point-in-polygon (ray casting) for GeoJSON Polygon and MultiPolygon, coordinates are [lng, lat].
function inRing(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inGeom(x, y, g) {
  const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  return polys.some(rings => inRing(x, y, rings[0]) && !rings.slice(1).some(h => inRing(x, y, h)));
}
// Works whatever the City names its ward field (WARD, WARD_NUM, Ward_Number, "Ward 7"…).
function wardNumber(props) {
  const keys = Object.keys(props || {});
  const k = keys.find(k => /^ward(_?(num(ber)?|no|id))?$/i.test(k)) || keys.find(k => /ward/i.test(k));
  const vals = k ? [props[k]] : Object.values(props || {});
  for (const v of vals) { const m = String(v).match(/\b(1[0-5]|[1-9])\b/); if (m) return +m[1]; }
  return null;
}
// Ward numbers for a list of points: asks the City's ward service, falls back to the local boundaries file.
async function wardsAt(points) {
  if (!points.length) return [];
  try {
    const geom = JSON.stringify({ points: points.slice(0, 60).map(p => [+p.lng.toFixed(6), +p.lat.toFixed(6)]), spatialReference: { wkid: 4326 } });
    const qs = new URLSearchParams({ geometry: geom, geometryType: "esriGeometryMultipoint", inSR: "4326", spatialRel: "esriSpatialRelIntersects", outFields: "WARD", returnGeometry: "false", f: "json" });
    const r = await fetch(`${WARD_FS}/query?${qs}`);
    const j = await r.json();
    if (j && j.features) return [...new Set(j.features.map(f => wardNumber(f.attributes)).filter(Boolean))].sort((a, b) => a - b);
  } catch (e) { /* try the local file */ }
  const g = await loadWards();
  if (!g) return null;
  const set = new Set();
  points.forEach(p => (g.features || []).forEach(f => { if (f.geometry && inGeom(p.lng, p.lat, f.geometry)) { const n = wardNumber(f.properties); if (n) set.add(n); } }));
  return [...set].sort((a, b) => a - b);
}
function km(a, b) {
  const R = 6371, d = x => x * Math.PI / 180;
  const h = Math.sin(d(b.lat - a.lat) / 2) ** 2 + Math.cos(d(a.lat)) * Math.cos(d(b.lat)) * Math.sin(d(b.lng - a.lng) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const nearest = (pt, n = 3) => PARKS.filter(p => !p.closed).map(p => ({ p, d: km(pt, p) })).sort((a, b) => a.d - b.d)
  .filter((x, i, arr) => arr.findIndex(y => y.p.addr === x.p.addr) === i).slice(0, n);

let youMarker = null;
const CITY_FIND = `<a href="https://hamilton.ca/city-council/municipal-election/find-my-ward" target="_blank" rel="noopener">City's Find my Ward map</a>`;
async function lookup(q, coords) {
  const g = coords ? { points: [coords], kind: "exact", label: "your location" } : await geocode(q);
  if (g.error) return { msg: `Address search couldn't connect from here. It works on the live website. For now, pick your ward from the list below or use the ${CITY_FIND}.` };
  if (!g.points.length) return { msg: `We couldn't find "${esc(q)}". Check the spelling, or try a postal code (like L8P 4Y5) or a street name (like Upper James St).` };
  const wards = await wardsAt(g.points);
  const pt = g.points[Math.floor(g.points.length / 2)];
  const near = nearest(pt);
  if (map) {
    if (youMarker) youMarker.remove();
    youMarker = g.points.length > 1
      ? L.layerGroup(g.points.map(p => L.circleMarker([p.lat, p.lng], { radius: 5, weight: 2, color: "#b3261e", fillColor: "#fff", fillOpacity: 1 }))).addTo(map)
      : L.circleMarker([pt.lat, pt.lng], { radius: 8, weight: 3, color: "#b3261e", fillColor: "#fff", fillOpacity: 1 }).bindPopup("Your search").addTo(map);
  }
  if (wards === null) return { msg: `Ward lookup couldn't connect from here. Pick your ward from the list below, or use the ${CITY_FIND}.`, near };
  if (!wards.length) return { msg: `That looks like it's outside the City of Hamilton. Closest leash-free parks: ${near.map(x => `<b>${esc(x.p.name)}</b> (${x.d.toFixed(1)} km)`).join(", ")}.`, near };
  return { wards, kind: g.kind, label: g.label, near, pts: g.points };
}
function showLookup(r) {
  const out = $("#wfOut");
  if (!r.wards) { out.innerHTML = r.msg; return; }
  const nearHtml = `<br>Closest leash-free parks: ${r.near.map(x => `<b>${esc(x.p.name)}</b> (${x.d.toFixed(1)} km)`).join(", ")}.`;
  if (r.wards.length > 1) {
    out.innerHTML = `<b>${esc(r.label)}</b> runs through Wards ${r.wards.join(", ").replace(/, (\d+)$/, " and $1")}. Which part are you on? Add a house number or postal code, or pick your ward:
      <span class="ward-pick">${r.wards.map(n => { const w = WARDS.find(x => x.n === n); return `<button type="button" class="btn" data-pickward="${n}">Ward ${n}${w ? " · " + esc(w.area) : ""}</button>`; }).join("")}</span>`;
    if (map && r.pts) map.fitBounds(r.pts.map(p => [p.lat, p.lng]), { padding: [30, 30], maxZoom: 14 });
    return;
  }
  const n = r.wards[0], w = WARDS.find(x => x.n === n);
  $("#wardPick").value = n; renderWard(n);
  fWard = String(n); $("#wardFilter").value = fWard; syncPins(true);
  out.innerHTML = `You're in <b>Ward ${n} (${esc(w.area)})</b>. Your councillor is ${esc(w.name)}. Their contact details are below.` +
    (r.kind === "postal" || r.kind === "area" ? ` <span class="fine">Postal codes cover an area, and a few cross ward lines. Add your street to double-check.</span>` : "") + nearHtml;
}
$("#wfOut").addEventListener("click", e => {
  const b = e.target.closest("[data-pickward]"); if (!b) return;
  const n = +b.dataset.pickward, w = WARDS.find(x => x.n === n);
  $("#wardPick").value = n; renderWard(n);
  fWard = String(n); $("#wardFilter").value = fWard; syncPins(true);
  $("#wfOut").innerHTML = `Showing <b>Ward ${n} (${esc(w.area)})</b>, Councillor ${esc(w.name)}. Contact details are below.`;
  $("#wardCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
});
$("#wardFind").addEventListener("submit", async e => {
  e.preventDefault();
  const q = $("#wfIn").value.trim();
  if (q.length < 3) { $("#wfOut").textContent = "Type a street name or postal code, like Upper James St or L8P 4Y5."; return; }
  $("#wfOut").textContent = "Looking that up…";
  showLookup(await lookup(q));
});
$("#wfGeo").addEventListener("click", () => {
  if (!navigator.geolocation) { $("#wfOut").textContent = "Your browser can't share its location. Type a street or postal code instead."; return; }
  $("#wfOut").textContent = "Finding your location…";
  navigator.geolocation.getCurrentPosition(
    async p => showLookup(await lookup("", { lat: p.coords.latitude, lng: p.coords.longitude })),
    () => { $("#wfOut").textContent = "Location wasn't shared. Type a street or postal code instead."; },
    { timeout: 10000 });
});

/* ---------- councillors ---------- */
$("#wardPick").innerHTML = wardOpts;
$("#sWard").innerHTML = `<option value="">Choose…</option>` + wardOpts;
function renderWard(n) {
  const w = WARDS.find(x => x.n === +n); if (!w) return;
  const ps = parksIn(w.n);
  $("#wardCard").innerHTML = `
    <div><div class="area">Ward ${w.n} · ${esc(w.area)}</div><div class="nm">Councillor ${esc(w.name)}</div></div>
    <div class="acts">
      ${w.phone ? `<a class="btn primary" href="${tel(w.phone)}">Call ${esc(w.phone)}</a>` : ""}
      ${w.email ? `<a class="btn" href="mailto:${esc(w.email)}">Email ${esc(w.email)}</a>` : ""}
      <a class="btn" href="${wardPage(w.n)}" target="_blank" rel="noopener">${w.email && w.phone ? "City page" : "Contact via City page"}</a>
    </div>
    <div class="parks">${ps.length ? `Leash-free parks in this ward: ${ps.map(p => esc(p.name)).join(", ")}.` : `<b>No City leash-free park in this ward yet.</b> <a href="#suggest">Suggest a spot</a>.`}</div>`;
  try { localStorage.setItem("hdp-ward", w.n); } catch (e) {}
}
$("#wardPick").addEventListener("change", e => renderWard(e.target.value));
let savedWard = 1; try { savedWard = +localStorage.getItem("hdp-ward") || 1; } catch (e) {}
$("#wardPick").value = savedWard; renderWard(savedWard);
$("#mayorName").textContent = window.MAYOR.name;
$("#mayorTel").textContent = window.MAYOR.phone; $("#mayorTel").href = tel(window.MAYOR.phone);

/* ---------- suggest a park ---------- */
const gaps = WARDS.filter(w => !parksIn(w.n).length);
$("#gapWards").textContent = gaps.length ? gaps.map(w => `Ward ${w.n} (${w.area})`).join(", ") : "Every ward has at least one.";
$("#suggestForm").addEventListener("submit", async e => {
  e.preventDefault();
  const ward = $("#sWard").value, place = $("#sPlace").value.trim();
  if (!ward || !place) { $("#sOut").textContent = "Please choose your ward and name a place."; return; }
  const msg = `Ward: ${ward}\nSuggested spot: ${place}\nWhy: ${$("#sWhy").value.trim()}`;
  const ok = await sendContact("Suggest a dog park", "", $("#sEmail").value.trim(), msg);
  $("#sOut").textContent = ok ? "Thanks! Your suggestion has been sent to our volunteers." : "Sorry, suggestions can't be sent just yet. Please try again soon.";
  if (ok) e.target.reset();
});

/* ---------- emergency ---------- */
$("#emList").innerHTML = EM.map(x => {
  const sp = x.addr ? { name: x.who, addr: x.addr } : null;
  const links = [x.web && `<a href="${esc(x.web)}" target="_blank" rel="noopener">Website</a>`,
    sp && `<a href="${gOpen(sp)}" target="_blank" rel="noopener">Google reviews</a>`,
    sp && `<a href="${gDir(sp)}" target="_blank" rel="noopener">Directions</a>`].filter(Boolean).join(" · ");
  return `<li class="em-item${x.urgent ? " hot" : ""}"><h3>${esc(x.title)}</h3><div class="who">${esc(x.who)}</div><p>${esc(x.detail)}</p>
  ${links ? `<p class="em-links">${links}</p>` : ""}<a class="call" href="${tel(x.phone)}">${esc(x.phone)}</a></li>`;
}).join("");

/* ---------- vets ---------- */
const vetAreas = ["All", ...new Set(VETS.map(v => v.area))];
let fVet = "All";
$("#vetChips").innerHTML = vetAreas.map(a => `<button type="button" class="chip${a === "All" ? " on" : ""}" data-v="${esc(a)}">${esc(a)}</button>`).join("");
function renderVets() {
  $("#vetList").innerHTML = VETS.filter(v => fVet === "All" || v.area === fVet).map(v => {
    const si = spotIndex(sp => sp.vet && sp.name === v.name), sp = SPOTS[si];
    return `<li class="card${v.area === "Emergency" ? " em" : ""}"><span class="kind">${esc(v.area === "Emergency" ? "Emergency / after hours" : v.area)}</span>
    <b>${esc(v.name)}</b><span class="addr">${esc(v.addr)}</span>${v.phone ? `<a class="phone" href="${tel(v.phone)}">${esc(v.phone)}</a>` : ""}
    ${v.note ? `<p>${esc(v.note)}</p>` : ""}
    <span class="acts">${v.web ? `<a href="${esc(v.web)}" target="_blank" rel="noopener">Website</a> · ` : ""}<a href="${gOpen(sp)}" target="_blank" rel="noopener">${v.web ? "Google reviews" : "Google listing & reviews"}</a> · <a href="${gDir(sp)}" target="_blank" rel="noopener">Directions</a> · <a href="#parks" data-focus="${si}">Show on map</a></span></li>`;
  }).join("");
}
$("#vetChips").addEventListener("click", e => {
  const b = e.target.closest(".chip"); if (!b) return;
  fVet = b.dataset.v; document.querySelectorAll("#vetChips .chip").forEach(c => c.classList.toggle("on", c === b)); renderVets();
});
$("#vetList").addEventListener("click", e => { const a = e.target.closest("[data-focus]"); if (a) { e.preventDefault(); focusSpot(+a.dataset.focus); } });
renderVets();

/* ---------- send to a Google Form you own (free; set IDs in data.js) ---------- */
function sendToForm(cfg, fields) {
  if (!cfg || !cfg.formId) return Promise.resolve(false);
  const body = new URLSearchParams();
  Object.entries(fields).forEach(([k, v]) => { if (k && v != null) body.append("entry." + String(k).replace(/^entry\./, ""), v); });
  return fetch(`https://docs.google.com/forms/d/e/${cfg.formId}/formResponse`, { method: "POST", mode: "no-cors", body })
    .then(() => true).catch(() => false);
}
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

/* "Is this helpful?" tally on the vets list */
const FB = window.FEEDBACK || {};
let myVote = store.get("hdp-vet-vote");
if (myVote) $("#tallyOut").textContent = "Thanks, you've already voted.";
$("#vetTally").addEventListener("click", async e => {
  const b = e.target.closest("[data-vote]");
  if (b) {
    if (myVote) { $("#tallyOut").textContent = "Thanks, you've already voted."; return; }
    myVote = b.dataset.vote; store.set("hdp-vet-vote", myVote);
    document.querySelectorAll("#vetTally [data-vote]").forEach(x => x.classList.toggle("primary", x === b));
    await sendToForm(FB, { [FB.voteEntry]: myVote });
    $("#tallyOut").textContent = "Thanks for letting us know!";
    $(".tally-more").hidden = false;
  }
  if (e.target.id === "tallySend") {
    const t = $("#tallyText").value.trim(); if (!t) return;
    await sendToForm(FB, { [FB.voteEntry]: myVote || "", [FB.commentEntry]: t });
    $("#tallyText").value = ""; $("#tallyOut").textContent = "Got it, thank you. We'll look into it.";
  }
});

/* ---------- newsletter, Facebook, community photos ---------- */
const NL = window.NEWSLETTER || {};
$("#newsForm").addEventListener("submit", async e => {
  e.preventDefault();
  const email = $("#nEmail").value.trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $("#nOut").textContent = "Please enter a valid email address."; return; }
  if (!$("#nConsent").checked) { $("#nOut").textContent = "Please tick the box so we have your OK to email you."; return; }
  if (!NL.formId) {
    // Not set up yet: pass the sign-up through the contact form instead, so nothing is lost.
    const ok = await sendContact("Newsletter sign-up", "", email, "Please add me to the newsletter." + ($("#nArea").value ? " Area: " + $("#nArea").value : ""));
    $("#nOut").textContent = ok ? "You're on the list. Watch for the next monthly update!" : "Sign-ups open soon. Please check back.";
    if (ok) e.target.reset();
    return;
  }
  await sendToForm(NL, { [NL.emailEntry]: email, [NL.areaEntry]: $("#nArea").value });
  $("#nOut").textContent = "You're on the list. Watch for the next monthly update!";
  e.target.reset();
});
if (S.facebookUrl) { $("#fbWrap").hidden = false; $("#fbLink").href = S.facebookUrl; }

/* ---------- about, contact form, sharing ---------- */
const CT = window.CONTACT || {}, FD = window.FOUNDER || {};
async function sendContact(topic, name, email, message) {
  if (!CT.formId) return false;
  return sendToForm(CT, { [CT.topicEntry]: topic, [CT.nameEntry]: name, [CT.emailEntry]: email, [CT.messageEntry]: message });
}
$("#fName").textContent = FD.name || "";
if (FD.linkedin) { $("#fLinked").href = FD.linkedin; $("#fLinked").hidden = false; }
// Pets appear one by one as their photos load; missing photos are simply skipped.
(FD.pets || []).forEach(pet => {
  const im = new Image();
  im.onload = () => {
    const f = document.createElement("figure");
    f.className = "pet"; im.alt = pet.name; f.appendChild(im);
    const c = document.createElement("figcaption"); c.innerHTML = `<b>${esc(pet.name)}</b>${pet.note ? `<span>${esc(pet.note)}</span>` : ""}`;
    f.appendChild(c); $("#pets").appendChild(f); $("#petsWrap").hidden = false;
  };
  im.src = pet.photo;
}); $("#fRole").textContent = FD.role || ""; $("#fBio").textContent = FD.bio || "";
const initials = (FD.name || "HDP").split(/\s+/).map(x => x[0]).join("").slice(0, 2);
$("#fPhoto").textContent = initials;
if (FD.photo) { const im = new Image(); im.alt = FD.name || ""; im.onload = () => { $("#fPhoto").textContent = ""; $("#fPhoto").appendChild(im); }; im.src = FD.photo; }
$("#contactForm").addEventListener("submit", async e => {
  e.preventDefault();
  if ($("#cHp").value) return; // spam bot
  const topic = $("#cTopic").value, msg = $("#cMsg").value.trim(), em = $("#cEmail").value.trim();
  if (!topic || !msg) { $("#cOut").textContent = "Please choose a topic and write a message."; return; }
  if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { $("#cOut").textContent = "That email address doesn't look right."; return; }
  const ok = await sendContact(topic, $("#cName").value.trim(), em, msg);
  $("#cOut").textContent = ok ? "Thanks! Your message is on its way to our volunteers." + (em ? " We'll reply by email." : "") : "Sorry, the contact form isn't switched on yet. Please try again soon.";
  if (ok) e.target.reset();
});
document.addEventListener("click", e => {
  const a = e.target.closest("[data-topic]"); if (!a) return;
  $("#cTopic").value = a.dataset.topic;
});
const pageUrl = S.siteUrl || location.href.split("#")[0];
const shareText = "Hamilton Dog Parks: leash-free parks, pet-friendly patios, vets and City Hall news for Hamilton & area";
$("#shareFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(pageUrl);
$("#shareMail").href = "mailto:?subject=" + encodeURIComponent("Thought you'd like this: Hamilton Dog Parks") + "&body=" + encodeURIComponent(shareText + "\n" + pageUrl);
if (navigator.share) { $("#shareNative").hidden = false; $("#shareNative").addEventListener("click", () => navigator.share({ title: "Hamilton Dog Parks", text: shareText, url: pageUrl }).catch(() => {})); }
$("#shareCopy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(pageUrl); $("#shareOut").textContent = "Link copied!"; }
  catch (err) { $("#shareOut").textContent = pageUrl; }
});
/* ---------- community gallery ---------- */
const PH = window.PHOTOS || [];
const GCATS = ["All", "Dogs", "Cat colonies", "Parks & places", "Events"];
let gCat = "All";
$("#galChips").innerHTML = GCATS.map(c => `<button type="button" class="chip${c === "All" ? " on" : ""}" data-gc="${esc(c)}">${esc(c)}</button>`).join("");
function renderGallery() {
  const list = PH.map((ph, i) => ({ ph, i })).filter(({ ph }) => gCat === "All" || (ph.category || "Dogs") === gCat);
  $("#galGrid").innerHTML = list.length ? list.map(({ ph, i }) => `<figure data-ph="${i}" tabindex="0"><img src="${esc(ph.src)}" alt="${esc(ph.caption || "Community photo")}" loading="lazy"><figcaption>${esc(ph.caption || "")}${ph.credit ? ` · ${esc(ph.credit)}` : ""}</figcaption></figure>`).join("")
    : `<div class="gal-empty"><b>${gCat === "All" ? "Be the first to share a photo!" : "No " + esc(gCat.toLowerCase()) + " photos yet."}</b><span>Your dog at the park, a happy adoption, or a colony cat after its TNVR visit.</span></div>`;
}
$("#galChips").addEventListener("click", e => { const b = e.target.closest("[data-gc]"); if (!b) return; gCat = b.dataset.gc; document.querySelectorAll("#galChips .chip").forEach(c => c.classList.toggle("on", c === b)); renderGallery(); });
function openPhoto(i) { const ph = PH[i]; if (!ph) return; $("#galImg").src = ph.src; $("#galImg").alt = ph.caption || ""; $("#galCap").textContent = [ph.caption, ph.credit].filter(Boolean).join(" · "); const d = $("#galView"); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
$("#galGrid").addEventListener("click", e => { const f = e.target.closest("[data-ph]"); if (f) openPhoto(+f.dataset.ph); });
$("#galGrid").addEventListener("keydown", e => { const f = e.target.closest("[data-ph]"); if (f && e.key === "Enter") openPhoto(+f.dataset.ph); });
$("#galClose").addEventListener("click", () => { const d = $("#galView"); d.close ? d.close() : d.removeAttribute("open"); });
renderGallery();
if (S.photoFormUrl) { const g = $("#galSubmit"); g.href = S.photoFormUrl; g.target = "_blank"; g.rel = "noopener"; g.removeAttribute("data-topic"); }
if (S.facebookUrl) {
  $("#galFb").href = S.facebookUrl; $("#galFb").hidden = false;
  $("#fbFollow").href = S.facebookUrl; $("#fbFollow").hidden = false; $("#fbSoon").hidden = true;
  $("#fbEmbed").innerHTML = `<iframe title="Hamilton Dog Parks on Facebook" loading="lazy" src="https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(S.facebookUrl)}&tabs=timeline&width=500&height=520&small_header=true&hide_cover=false"></iframe>`;
}

/* ---------- social buttons (header, about, follow, footer) ---------- */
{
  const SOC = { facebook: S.facebookUrl, linkedin: FD.linkedin, instagram: S.instagramUrl };
  document.querySelectorAll("[data-social]").forEach(el => { const u = SOC[el.dataset.social]; if (u) { el.href = u; el.hidden = false; } });
  document.querySelectorAll("[data-social-soon]").forEach(el => { el.hidden = !!SOC[el.dataset.socialSoon]; });
}

/* ---------- give ---------- */
$("#giveGoal").textContent = S.fundraiserGoal + ".";
if (S.fundraiserUrl) {
  $("#giveBtn").href = S.fundraiserUrl; $("#giveBtn").target = "_blank"; $("#giveBtn").rel = "noopener";
  $("#giveNote").textContent = "You'll go to our fundraiser page to donate securely.";
} else {
  $("#giveBtn").textContent = "Fundraiser coming soon";
  $("#giveBtn").removeAttribute("href");
  $("#giveNote").textContent = "Our fundraiser page is being set up. Check back soon.";
}

/* ---------- news flash: hand-written items (data.js) + daily automatic check (news.json) ---------- */
const fmtDate = d => { if (!d) return ""; const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd).toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" }); };
let NEWS = (window.NEWS || []).slice();
const tick = $("#tickText"); let ti = 0, heads = [], tickTimer = null;
function renderNews() {
  const seen = new Set();
  NEWS = NEWS.filter(n => { const k = (n.url || "") + "|" + n.title; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (b.date || "0").localeCompare(a.date || "0"));
  $("#newsList").innerHTML = NEWS.slice(0, 12).map(n => `
  <li><span class="ntag">${esc(n.tag)}${n.date ? ` · <span class="when">${esc(fmtDate(n.date))}</span>` : ""}</span>
  <b>${esc(n.title)}</b><p>${esc(n.text)}</p>
  ${n.source ? `<span class="when">Source: ${esc(n.source)}</span>` : ""}
  ${n.url ? `<a href="${esc(n.url)}" target="_blank" rel="noopener">Read more</a>` : ""}</li>`).join("");
  heads = NEWS.filter(n => n.date).slice(0, 5);
  ti = 0; showTick();
  if (!tickTimer && heads.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    tickTimer = setInterval(() => { tick.classList.add("fade"); setTimeout(() => { ti++; showTick(); tick.classList.remove("fade"); }, 400); }, 6000);
}
function showTick() { if (heads.length) { const h = heads[ti % heads.length]; tick.textContent = h.title + (h.date ? " · " + fmtDate(h.date) : ""); } }
renderNews();
fetch("news.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null).then(j => {
  if (!j || !Array.isArray(j.items)) return;
  NEWS = NEWS.concat(j.items); renderNews();
  if (j.updated) { const d = new Date(j.updated); if (!isNaN(d)) $("#newsAuto").textContent = `Checked automatically every morning. Last check: ${d.toLocaleDateString("en-CA", { month: "long", day: "numeric" })}.`; }
}).catch(() => {});

/* ---------- City initiatives ---------- */
$("#initList").innerHTML = (window.INITIATIVES || []).map(x => `
  <article class="init"><div class="st"><span class="st-badge ${esc(x.status.split(" ")[0])}">${esc(x.status)}</span>${x.when ? `<span>${esc(x.when)}</span>` : ""}</div>
  <h3>${esc(x.title)}</h3><p>${esc(x.summary)}</p>
  ${x.points && x.points.length ? `<ul>${x.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
  ${x.next ? `<p class="next"><b>Next:</b> ${esc(x.next)}</p>` : ""}
  ${x.links && x.links.length ? `<div class="links">${x.links.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</div>` : ""}
  </article>`).join("");

/* ---------- step-by-step guide ---------- */
const GOALS = [
  { label: "A leash-free dog park", layers: ["fenced", "unfenced"] },
  { label: "A café, patio or brewery", layers: ["Café", "Restaurant & pub", "Brewery"] },
  { label: "A walking trail", layers: ["Trail & park"] },
  { label: "A vet", layers: ["vet", "help"] },
  { label: "Help in an emergency", emergency: true },
  { label: "Show me everything", layers: Object.keys(LAYERS) }
];
let gStep = 0, gGoal = null;
const coach = sel => { document.querySelectorAll(".coach").forEach(x => x.classList.remove("coach")); if (sel) document.querySelectorAll(sel).forEach(x => x.classList.add("coach")); };
function guideStep(n) {
  gStep = n;
  const G = $("#guide"); G.hidden = false; $("#guideOpen").hidden = true;
  const dots = `<div class="steps" aria-hidden="true">${[1, 2, 3].map(k => `<span class="${k <= n ? "on" : ""}"></span>`).join("")}</div>`;
  const close = `<button type="button" class="x" data-gx aria-label="Close guide">×</button>`;
  if (n === 1) {
    coach(null);
    G.innerHTML = `${close}${dots}<h3>Step 1: What are you trying to find?</h3><p>Pick one. We'll set up the map for you.</p>
      <div class="opts">${GOALS.map((g, i) => `<button type="button" data-goal="${i}">${esc(g.label)}</button>`).join("")}</div>
      <div class="gfoot"><span>You can change this any time with the tick boxes below.</span><button type="button" data-gx>No thanks, I'll explore</button></div>`;
  } else if (n === 2) {
    coach("#areaJump");
    G.innerHTML = `${close}${dots}<h3>Step 2: Where?</h3><p>Pick an area, or use your location. You can also tap the area buttons below the bubble.</p>
      <div class="opts"><button type="button" class="main" data-near>Near me</button>${AREAS.slice(1).map(([t], i) => `<button type="button" data-area="${i + 1}">${esc(t)}</button>`).join("")}<button type="button" data-area="0">Whole area</button></div>
      <p class="out" id="gOut"></p>
      <div class="gfoot"><button type="button" data-gback>‹ Back</button><button type="button" data-gx>Close</button></div>`;
  } else {
    coach("#legend, .side");
    const n2 = SPOTS.filter((sp, i) => isOn(i)).length;
    G.innerHTML = `${close}${dots}<h3>Step 3: Pick a place</h3>
      <p>Tap a pin on the map, or a place in the list beside it, to get <b>directions</b>, the <b>website</b> and <b>Google reviews</b>. Want to see more kinds of places? <b>Tick the boxes</b> (highlighted) to add them.</p>
      <div class="opts"><button type="button" class="main" data-gx>Got it</button><button type="button" data-grestart>Start over</button></div>
      <div class="gfoot"><span>${n2} matching place${n2 === 1 ? "" : "s"} on the map.</span><button type="button" data-gback>‹ Back</button></div>`;
  }
}
function guideClose() {
  $("#guide").hidden = true; $("#guideOpen").hidden = false; coach(null);
  store.set("hdp-guide-seen", "1");
}
$("#guide").addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.hasAttribute("data-gx")) return guideClose();
  if (t.hasAttribute("data-gback")) return guideStep(Math.max(1, gStep - 1));
  if (t.hasAttribute("data-grestart")) return guideStep(1);
  if (t.dataset.goal) {
    gGoal = GOALS[+t.dataset.goal];
    if (gGoal.emergency) { guideClose(); $("#emergency").scrollIntoView({ behavior: "smooth" }); return; }
    Object.keys(LAYERS).forEach(k => setLayer(k, gGoal.layers.includes(k)));
    if (fWard !== "all") { fWard = "all"; $("#wardFilter").value = "all"; }
    syncTypeChips(); syncPins(true);
    return guideStep(2);
  }
  if (t.dataset.area) {
    const [, la, lo, z] = AREAS[+t.dataset.area];
    if (map) map.setView([la, lo], z);
    return guideStep(3);
  }
  if (t.hasAttribute("data-near")) {
    if (!navigator.geolocation) { $("#gOut").textContent = "Your browser can't share its location. Pick an area instead."; return; }
    $("#gOut").textContent = "Finding you…";
    navigator.geolocation.getCurrentPosition(pos => {
      const ll = [pos.coords.latitude, pos.coords.longitude];
      if (map) {
        map.setView(ll, 13);
        if (youMarker) youMarker.remove();
        youMarker = L.circleMarker(ll, { radius: 8, weight: 3, color: "#b3261e", fillColor: "#fff", fillOpacity: 1 }).bindPopup("You are here").addTo(map);
      }
      guideStep(3);
    }, () => { $("#gOut").textContent = "Location wasn't shared. Pick an area instead."; }, { timeout: 10000 });
  }
});
$("#guideOpen").addEventListener("click", () => guideStep(1));
document.addEventListener("click", e => { if (e.target.closest("[data-guide]")) setTimeout(() => guideStep(1), 300); });
// Open it once, the first time someone reaches the map.
if (!store.get("hdp-guide-seen") && "IntersectionObserver" in window) {
  const gio = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { gio.disconnect(); if ($("#guide").hidden) guideStep(1); } }, { threshold: 0.25 });
  gio.observe($("#parks"));
}

/* ---------- chat helper (keyword matching, free) ---------- */
const log = $("#chatLog"), chat = $("#chat"), fab = $("#chatOpen");
function say(html, who = "bot") { const d = document.createElement("div"); d.className = "msg " + who; if (who === "me") d.textContent = html; else d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; }
const link = (href, t) => `<a href="${href}">${t}</a>`;
function goWard(n, type) {
  fWard = String(n); $("#wardFilter").value = fWard;
  if (type) { setLayer("fenced", type === "fenced"); setLayer("unfenced", type === "unfenced"); syncTypeChips(); }
  syncPins(true);
}
const ALIAS = { westdale: 1, kirkendall: 1, strathcona: 1, "ainslie wood": 1, corktown: 2, durand: 2, "north end": 2, "beasley": 2,
  "stoney creek mountain": 9, binbrook: 11, "mount hope": 11, glanbrook: 11, ancaster: 12, meadowlands: 12, dundas: 13, greensville: 13,
  "west mountain": 14, waterdown: 15, carlisle: 15, flamborough: 15, "east mountain": 6, "central mountain": 7, "lower stoney creek": 10, "upper stoney creek": 9 };
const PARK_KEYS = [["spca", "Hamilton SPCA Dog Park (upper)"], ["dartnall", "Hamilton SPCA Dog Park (upper)"], ["heritage", "Heritage Green"],
  ["hill st", "Hill Street"], ["borer", "Borer's Falls"], ["cathedral", "Cathedral Park"], ["globe", "Globe Park"],
  ["rail trail", "Rail Trail Dog Park"], ["corktown", "Rail Trail Dog Park"], ["ferguson", "Rail Trail Dog Park"],
  ["central dog", "Central Dog Park"], ["central park", "Central Dog Park"], ["bay st", "Central Dog Park"],
  ["joe sams", "Joe Sams Leisure Park"], ["chegwin", "Chegwin Park"], ["cirillo", "Corporal Nathan Cirillo Park"],
  ["cinema", "Corporal Nathan Cirillo Park"], ["wellington", "Ward 2 Temporary Area"]];
function answer(q) {
  const t = " " + q.toLowerCase().replace(/[’']/g, "") + " ";
  const has = (...k) => k.some(x => new RegExp("(^|[^a-z])" + x).test(t));
  const wm = t.match(/ward\s*#?\s*(\d{1,2})/); let wn = wm ? +wm[1] : null;
  if (!wn) { for (const [k, n] of Object.entries(ALIAS)) if (t.includes(k)) { wn = n; break; } }
  if (!wn) { const hit = WARDS.find(x => t.includes(x.area.toLowerCase()) || t.includes(x.name.toLowerCase()) || has(x.name.toLowerCase().split(" ").pop() + "\\b")); if (hit) wn = hit.n; }
  const w = wn ? WARDS.find(x => x.n === wn) : null;
  const pk = PARK_KEYS.find(([k]) => t.includes(k)); const named = pk ? PARKS.find(p => p.name === pk[1]) : null;
  if (has("spay", "neuter", "fix(ed)? my", "tnr", "tnvr", "feral", "colony"))
    return `Low-cost spay/neuter: the Hamilton/Burlington SPCA (${link("tel:9055747722", "905-574-7722")}) and East Village Animal Hospital for low-income families. Community cats can be fixed free through the SPCA's caregiver program. ${link("#spay", "All spay & neuter options")}`;
  if (has("contact us", "contact you", "concern", "complain", "support", "talk to", "volunteer", "who runs", "who made", "send a message"))
    return `This is a volunteer-run community site. ${link("#about", "Send us a message")} and a volunteer will get back to you. For emergencies, see ${link("#emergency", "emergency numbers")}.`;
  if (has("newsletter", "subscribe", "sign up", "facebook", "follow"))
    return `Sign up for the monthly dog news${S.facebookUrl ? " or follow us on Facebook" : ""}: ${link("#community", "Stay in the loop")}.`;
  if (has("bite", "bit\\b", "attack", "bleed", "poison", "hit by", "injur", "hurt", "emergenc", "sick", "chok", "seizure", "ate "))
    return `For a pet emergency, call the 24/7 Hamilton Region Emergency Veterinary Clinic: ${link("tel:9055291004", "905-529-1004")}. If a person is hurt, call 911. ${link("#emergency", "All emergency numbers")}`;
  if (has("news", "latest", "update", "whats new", "city hall") || (has("council") && !w && has("decid", "vote", "doing", "plan")))
    return `Latest: <b>${esc(NEWS[0].title)}</b>. ${link("#news", "See all City Hall news")}`;
  if (has("birch"))
    return `Birch Avenue Dog Park has been closed since June 2025 after soil testing and isn't reopening yet. Nearby: Central Dog Park (168 Bay St N), Ward 2 Dog Park (371 Wellington St N) and Rail Trail Dog Park (175 Ferguson Ave S). ${link("#news", "Details")}`;
  if (has("vets?\\b", "veterin", "animal hospital", "clinic"))
    return `See ${link("#vets", "vets by area")}, with websites and Google reviews. For a 24/7 emergency, call the Hamilton Region Emergency Veterinary Clinic at ${link("tel:9055291004", "905-529-1004")}.`;
  if (has("pilot", "policy", "initiative", "unfenced", "bylaw", "by-law", "rule change", "changing"))
    return `The City is updating its Leash Free Parks Policy, and unfenced off-leash pilots are proposed to start in 2027. Council takes it up on December 9. ${link("#initiatives", "See City initiatives")}`;
  if (has("gallery", "photos?\\b", "pictures?", "pics?\\b"))
    return `See and share photos of local dogs and community cats in the ${link("#gallery", "community gallery")}.`;
  if (has("cruel", "abuse", "neglect", "hot car", "distress"))
    return `Report an animal in distress to Ontario Animal Protection: ${link("tel:18339264625", "1-833-9-ANIMAL (1-833-926-4625)")}.`;
  if (has("lost", "missing", "found", "stray", "ran away"))
    return `Call Hamilton Animal Services right away: ${link("tel:9055743433", "905-574-3433")}. The shelter is at 247 Dartnall Road. ${link("#emergency", "Hours and details")}`;
  if (has("surrender", "rehome", "give up", "drop off", "cant keep", "cannot keep", "rehoming"))
    return `The Hamilton/Burlington SPCA (245 Dartnall Rd) helps with surrender and rehoming: ${link("tel:9055747722", "905-574-7722")}. For an urgent surrender, call Hamilton Animal Services at ${link("tel:9055743433", "905-574-3433")}.`;
  if (has("licen", "tags?\\b", "rabies"))
    return `Every Hamilton dog needs a licence by 3 months old, renewed yearly. 2026 fees: $29 for a spayed/neutered dog or puppy under 6 months, $65 for one that isn't. Buy at Hamilton Animal Services (247 Dartnall Rd), any Municipal Service Centre, or by phone at ${link("tel:9055743433", "905-574-3433")}. ${link("#licence", "All the details")}`;
  if (has("donat", "fund", "gofundme", "cats?\\b", "give\\b"))
    return `We're raising money for spay and neuter for local cat colonies. ${link("#give", "See how to give")}. The SPCA also offers subsidized spay/neuter for people who qualify: ${link("tel:9055747722", "905-574-7722")}.`;
  if (has("suggest", "new park", "propose", "should be a park", "want a park", "no park"))
    return `${link("#suggest", "Suggest a dog park here")}. Wards with no City leash-free park yet: ${gaps.map(g => g.n).join(", ")}.`;
  if (has("patio", "caf", "coffee", "restaurant", "eat\\b", "lunch", "dinner", "brunch", "brewer", "beer", "bars?\\b", "pub\\b", "ice cream", "pet.friendly", "dog.friendly", "hike", "hiking", "walk"))
    return `Here are ${link("#places", "pet-friendly patios, cafés and trails")}. Call ahead, since each place sets its own rules.`;
  if (has("rule", "allowed", "toys?\\b", "how many dogs", "prong"))
    return `Key rules: rabies and licence tags on, pick up after your dog, max two dogs per person, no toys, food, rawhide or prong collars. ${link("#parks", "Full list")}`;
  if (has("closed", "closure", "hours", "open\\b"))
    return `Check ${link("https://www.hamilton.ca/alert/dog-park-and-free-running-area-closures", "the City's current dog park closures")} before you go.`;
  if (has("small dog", "little dog", "puppy"))
    return `Borer's Falls Dog Park in Dundas (491 York Road) has a separate small dog area. ${link("#parks", "See it on the map")}`;
  if (!w && has("which ward", "what ward", "my ward", "find.*ward"))
    return `Type your street or postal code here, like "what ward is Upper James St" or "L8P 4Y5", or use the ${link("#wards", "Find my ward box")}.`;
  if (has("councillor", "council", "mayor", "contact", "email", "phone") || (w && !has("park", "fenced", "leash", "run", "dog")))
    return w ? `Ward ${w.n} (${esc(w.area)}): Councillor ${esc(w.name)}${w.phone ? ", " + link(tel(w.phone), esc(w.phone)) : ""}${w.email ? ", " + link("mailto:" + w.email, esc(w.email)) : ""}. ${link("#wards", "Open contact card")}`
             : `Pick your ward to see your councillor's phone and email: ${link("#wards", "Your councillor")}.`;
  if (has("park", "fenced", "leash", "off.leash", "run", "where can", "free run")) {
    const type = has("fenced") ? "fenced" : has("unfenced", "free run", "running area") ? "unfenced" : null;
    const town = ["burlington", "grimsby", "lincoln", "beamsville"].find(x => t.includes(x));
    if (town) {
      const tn = town === "beamsville" ? "Lincoln" : town[0].toUpperCase() + town.slice(1);
      const ps = PARKS.filter(p => p.town === tn);
      fWard = "t:" + tn; $("#wardFilter").value = fWard; renderParks();
      return `${tn}: ${ps.map(p => `<b>${esc(p.name)}</b>, ${esc(p.addr)}`).join("; ")}. ${link("#parks", "Show on map")}`;
    }
    if (w) {
      const ps = parksIn(w.n).filter(p => !type || p.type === type);
      goWard(w.n, type);
      return ps.length ? `In Ward ${w.n} (${esc(w.area)}): ${ps.map(p => `<b>${esc(p.name)}</b>, ${esc(p.addr)}`).join("; ")}. ${link("#parks", "Show on map")}`
                       : `There's no ${type ? type + " " : ""}City leash-free park in Ward ${w.n} yet. ${link("#parks", "See the nearest on the map")} or ${link("#suggest", "suggest one")}.`;
    }
    if (named) return `<b>${esc(named.name)}</b>: ${esc(typeLabel(named.type))}, Ward ${named.ward}, ${esc(named.addr)}. ${link(dirUrl(named), "Directions")}`;
    return `There are ${PARKS.length} City leash-free spots. Tell me your ward (like "ward 7") or ${link("#parks", "browse the map")}.`;
  }
  if (named) return `<b>${esc(named.name)}</b>: ${esc(typeLabel(named.type))}, Ward ${named.ward}, ${esc(named.addr)}. ${link(dirUrl(named), "Directions")}`;
  return `Sorry, I didn't catch that. Try: "fenced park in ward 13", "lost dog", "councillor ward 7", "dog-friendly patio" or "emergency vet".`;
}
const PC_ANY = /\b[a-z]\d[a-z]\s?\d[a-z]\d\b/i;
async function ask(q) {
  if (!q.trim()) return;
  say(q, "me");
  // "What ward is Upper James St", a postal code, or a house-number address → find the ward.
  const pc = q.match(PC_ANY);
  const wardQ = q.match(/(?:what|which)\s+ward\s+(?:is|am i in|for|has)?\s*(?:on|at|in|for)?\s*(.{3,})$/i) || q.match(/^ward\s+(?:for|of)\s+(.{3,})$/i);
  const addr = wardQ ? wardQ[1].replace(/[?.!]+$/, "").trim() : q.trim();
  if (pc || wardQ || /^\d+[a-z]?\s+\S+/i.test(addr)) {
    say("Looking that up…");
    const r = await lookup(pc ? pc[0] : addr);
    log.lastChild.remove();
    showLookup(r);
    if (!r.wards) { say(r.msg); return; }
    if (r.wards.length > 1) {
      say(`<b>${esc(r.label)}</b> runs through Wards ${r.wards.join(", ")}. Add a house number or postal code, or ${link("#wards", "pick your ward")}.`);
      return;
    }
    const w = WARDS.find(x => x.n === r.wards[0]);
    say(`That's <b>Ward ${w.n} (${esc(w.area)})</b>. Councillor ${esc(w.name)}${w.phone ? ", " + link(tel(w.phone), esc(w.phone)) : ""}. ` +
        `Closest park: <b>${esc(r.near[0].p.name)}</b> (${r.near[0].d.toFixed(1)} km). ${link("#wards", "See details")}`);
    return;
  }
  say(answer(q));
}
const sugg = ["Emergency vet", "Lost my dog", "Fenced park near me", "Dog-friendly patios", "My councillor", "Donate"];
$("#chatSugg").innerHTML = sugg.map(s => `<button type="button">${s}</button>`).join("");
$("#chatSugg").addEventListener("click", e => { const b = e.target.closest("button"); if (b) ask(b.textContent === "Fenced park near me" ? "fenced dog park" : b.textContent); });
function openChat(open) {
  chat.hidden = !open; fab.setAttribute("aria-expanded", open);
  if (open) { if (!log.children.length) say("Hi! Ask me where to take your dog, who your councillor is, or what to do in an emergency."); $("#chatIn").focus(); }
}
fab.addEventListener("click", () => openChat(chat.hidden));
$("#chatClose").addEventListener("click", () => openChat(false));
$("#chatForm").addEventListener("submit", e => { e.preventDefault(); const i = $("#chatIn"); ask(i.value); i.value = ""; });
log.addEventListener("click", e => { if (e.target.closest('a[href^="#"]') && window.innerWidth < 600) openChat(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !chat.hidden) openChat(false); });
}

/* ---------- top menu drop-downs ---------- */
{
  const dds = [...document.querySelectorAll(".dd")];
  const closeAll = except => dds.forEach(d => { if (d !== except) { d.classList.remove("open"); d.querySelector(".dd-btn").setAttribute("aria-expanded", "false"); } });
  dds.forEach(d => {
    const b = d.querySelector(".dd-btn");
    b.addEventListener("click", e => { e.stopPropagation(); const open = !d.classList.contains("open"); closeAll(d); d.classList.toggle("open", open); b.setAttribute("aria-expanded", String(open)); });
    d.querySelectorAll(".dd-menu a").forEach(l => l.addEventListener("click", () => closeAll()));
  });
  document.addEventListener("click", e => { if (!e.target.closest(".dd")) closeAll(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
}
