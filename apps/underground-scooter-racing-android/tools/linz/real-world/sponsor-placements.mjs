// Offline, fail-closed sponsor placement for the real Linz map. No network, ads SDK or tracking.
// This validates a trusted, operator-approved manifest; it cannot itself establish actual consent/payment.
export const LINZ_SPONSOR_FRAME = Object.freeze({ crs: 'EPSG:31255', originE: 76309.319, originN: 347127.651, axis: 'x-east,z-south' });
export const EMPTY_SPONSOR_MANIFEST = Object.freeze({ version: 1, frame: LINZ_SPONSOR_FRAME, placements: Object.freeze([]) });
const ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;
const kw = (value, max = 120) => typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= max && !/[\x00-\x1f\x7f]/.test(value);
const id = value => typeof value === 'string' && ID.test(value);
const within = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
const isoDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const SITE_METHODS = new Set(['owner-location-approved', 'surveyed', 'open-address-dataset']);
const MAX_LOGO_BYTES = 192 * 1024;
const MAX_EMBEDDED_CHARS = 12 * 1024 * 1024; // ≈9 MiB decoded, per offline campaign pack

// Embedded, reviewable raster only. No SVG, remote URL, blob URL, tracking pixel call, or script payload.
function validRaster(logo, maxBytes = MAX_LOGO_BYTES) {
  if (!logo || !id(logo.assetId) || !['image/png', 'image/jpeg', 'image/webp'].includes(logo.mime) || typeof logo.base64 !== 'string') return false;
  if (logo.base64.length > Math.ceil(maxBytes / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(logo.base64) || logo.base64.length % 4) return false;
  let bytes;
  try { bytes = atob(logo.base64); } catch { return false; }
  if (bytes.length > maxBytes) return false;
  if (logo.mime === 'image/png') return bytes.startsWith('\x89PNG\r\n\x1a\n');
  if (logo.mime === 'image/jpeg') return bytes.startsWith('\xff\xd8\xff');
  return bytes.startsWith('RIFF') && bytes.slice(8, 12) === 'WEBP';
}
function siteErrors(placement) {
  const reasons = [], s = placement.site, b = placement.board;
  if (!s || !kw(s.address, 180) || !SITE_METHODS.has(s.verificationMethod) || !id(s.verificationRef) || !isoDate(s.verifiedOn)) reasons.push('unverified storefront address');
  // Deliberately broad Linz-area sanity window; exact game map bounds supplied separately.
  if (!s || !within(s.easting, 65000, 90000) || !within(s.northing, 340000, 365000)) reasons.push('invalid projected storefront location');
  if (!b || !within(b.easting, 65000, 90000) || !within(b.northing, 340000, 365000) || !within(b.yaw, -Math.PI * 2, Math.PI * 2) || !within(b.heightAboveGround, 1.4, 8) || !within(b.width, 0.6, 6) || !within(b.height, 0.35, 2.5)) reasons.push('invalid board geometry');
  if (s && b && Math.hypot(s.easting - b.easting, s.northing - b.northing) > 30) reasons.push('board too far from verified storefront');
  return reasons;
}
// Only explicitly reviewed business-owned HTTPS pages. No credential syntax, non-default ports,
// query strings (including ad tracking), fragments, IP literals, localhost or non-HTTPS schemes.
export function approvedSponsorURL(link) {
  if (!link || link.approval !== 'confirmed' || !id(link.approvalRef) || typeof link.url !== 'string' || link.url.length > 512 || !link.url.startsWith('https://') || /[\\\x00-\x20\x7f]/.test(link.url)) return null;
  try {
    const u = new URL(link.url);
    if (u.protocol !== 'https:' || u.username || u.password || u.port || u.search || u.hash || !/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}$/i.test(u.hostname) || u.hostname.endsWith('.local') || u.hostname.endsWith('.localhost') || u.hostname.endsWith('.internal')) return null;
    return u.href;
  } catch { return null; }
}
function validTour(tour) {
  return tour && tour.approval === 'confirmed' && id(tour.approvalRef) && Array.isArray(tour.scenes) && tour.scenes.length >= 1 && tour.scenes.length <= 3 && new Set(tour.scenes.map(s => s?.id)).size === tour.scenes.length && tour.scenes.every(s => s && id(s.id) && kw(s.title,80) && s.type === 'equirectangular-360' && validRaster(s.image,512*1024));
}
function campaignErrors(placement) {
  if (placement.status !== 'booked') return placement.status === 'available' && !placement.campaign ? [] : ['unsupported status or campaign assigned to unbooked slot'];
  const c = placement.campaign;
  if (!c || !id(c.campaignId) || !kw(c.displayName) || c.paymentStatus !== 'confirmed' || c.logoApproval !== 'confirmed' || c.locationApproval !== 'confirmed' || !id(c.approvalRef) || !isoDate(c.startsOn) || !isoDate(c.endsBefore) || c.startsOn >= c.endsBefore || !validRaster(c.logo)) return ['missing approved, paid, dated campaign or valid embedded raster logo'];
  if (c.website && !approvedSponsorURL(c.website)) return ['unapproved or unsafe website link'];
  if (c.tour && !validTour(c.tour)) return ['unapproved or invalid offline tour'];
  return [];
}
export function inspectSponsorManifest(manifest) {
  const errors = [];
  if (!manifest || manifest.version !== 1 || !manifest.frame || Object.entries(LINZ_SPONSOR_FRAME).some(([key, value]) => manifest.frame[key] !== value) || !Array.isArray(manifest.placements) || manifest.placements.length > 500) return { valid: false, accepted: [], errors: ['invalid map coordinate frame, manifest version or placement count'] };
  let embeddedChars = 0;
  for (const p of manifest.placements) {
    const c=p?.campaign;
    if (typeof c?.logo?.base64 === 'string') embeddedChars += c.logo.base64.length;
    if (Array.isArray(c?.tour?.scenes) && c.tour.scenes.length <= 3) for (const s of c.tour.scenes) if (typeof s?.image?.base64 === 'string') embeddedChars += s.image.base64.length;
    if (embeddedChars > MAX_EMBEDDED_CHARS) return { valid:false,accepted:[],errors:['offline campaign asset budget exceeded'] };
  }
  const multiplicity = new Map();
  for (const p of manifest.placements) if (p && id(p.id)) multiplicity.set(p.id, (multiplicity.get(p.id) || 0) + 1);
  const accepted = [];
  for (const p of manifest.placements) {
    if (!p || !id(p.id)) { errors.push('invalid placement ID'); continue; }
    const issues = [...siteErrors(p), ...campaignErrors(p)];
    if (multiplicity.get(p.id) !== 1) issues.push('duplicate placement ID');
    if (issues.length) errors.push(...issues.map(issue => `${p.id}: ${issue}`));
    else accepted.push(p);
  }
  return { valid: errors.length === 0, accepted, errors };
}

// Device UTC date: start inclusive, end exclusive. Invalid/expired/unpaid placements never show a partner logo.
export function activeSponsorPlacements(manifest = EMPTY_SPONSOR_MANIFEST, now = new Date(), options = {}) {
  const date = now instanceof Date && Number.isFinite(now.getTime()) ? now.toISOString().slice(0, 10) : now;
  if (!isoDate(date)) return [];
  const { accepted } = inspectSponsorManifest(manifest);
  const bounds = options.bounds;
  return accepted.filter(p => p.site.verifiedOn <= date).flatMap(p => {
    const x = p.board.easting - LINZ_SPONSOR_FRAME.originE, z = LINZ_SPONSOR_FRAME.originN - p.board.northing;
    if (bounds && !(within(x, bounds.minX, bounds.maxX) && within(z, bounds.minZ, bounds.maxZ))) return [];
    if (options.include && !options.include(p.id, x, z)) return [];
    const c = p.campaign;
    const booked = p.status === 'booked' && c.startsOn <= date && date < c.endsBefore;
    // Neutral inventory does not publish merchant names, logos, approval/payment references or addresses.
    return [{ id: p.id, x, z, yaw: p.board.yaw, heightAboveGround: p.board.heightAboveGround,
      width: p.board.width, height: p.board.height, kind: booked ? 'sponsor' : 'available',
      label: booked ? 'ANZEIGE' : 'WERBEFLÄCHE FREI',
      ...(booked ? { displayName: c.displayName, logoDataUri: `data:${c.logo.mime};base64,${c.logo.base64}`, ...(c.website ? { externalWebsite: approvedSponsorURL(c.website) } : {}), ...(c.tour ? { tour: c.tour.scenes.map(s => ({ id:s.id,title:s.title,type:s.type,imageDataUri:`data:${s.image.mime};base64,${s.image.base64}` })) } : {}) } : {}) }];
  });
}

// Consumer may create a non-tracking disclosure/CTA panel only while near an active paid sponsor.
// A validated user click invokes the supplied handoff; this module never opens an external URL itself.
export function createSponsorInfoPanel(manifest, placementId, { openExternal, showTour, now = new Date(), bounds } = {}) {
  const placement = activeSponsorPlacements(manifest, now, {bounds}).find(p => p.id === placementId && p.kind === 'sponsor');
  if (!placement) return null;
  const panel = document.createElement('section'); panel.setAttribute('aria-label','Anzeige');
  const title = document.createElement('strong'); title.textContent = placement.displayName + ' · Anzeige'; panel.append(title);
  if (placement.externalWebsite && typeof openExternal === 'function') {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = 'Website öffnen (extern)';
    button.addEventListener('click', event => { if (!event.isTrusted) return; openExternal(placement.externalWebsite,placement.id); }); panel.append(button);
  }
  if (placement.tour?.length && typeof showTour === 'function') {
    const button = document.createElement('button'); button.type = 'button'; button.textContent = 'Virtuelle Ladentour (offline)';
    button.addEventListener('click', event => { if (!event.isTrusted) return; showTour(placement.tour,placement.id); }); panel.append(button);
  }
  return panel;
}

function labelTexture(THREE, text) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#12222b'; ctx.fillRect(0,0,512,96);
  ctx.strokeStyle = '#63c4c6'; ctx.lineWidth = 5; ctx.strokeRect(4,4,504,88);
  ctx.fillStyle = '#effafa'; ctx.font = 'bold 34px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text,256,48,480);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace ?? texture.colorSpace;
  return texture;
}

// Board is placed at the actual front-of-store coordinate. Call with chunk filter for streaming.
// Incomplete logo loads stay blank except the neutral ad disclosure, never invent a merchant image.
export function createSponsorBillboards(THREE, scene, manifest = EMPTY_SPONSOR_MANIFEST, options = {}) {
  const placements = activeSponsorPlacements(manifest, options.now ?? new Date(), options);
  const group = new THREE.Group(); group.name = 'linz-sponsor-boards'; scene.add(group);
  const resources = new Set(), released = new WeakSet(); let disposed = false;
  const remember = r => (resources.add(r), r);
  const release = r => { if (r && typeof r.dispose === 'function' && !released.has(r)) { released.add(r); r.dispose(); } };
  const textureForLabel = options.createLabelTexture ?? (text => labelTexture(THREE, text));
  const plane = (w,h,material,y,z) => {
    const geometry = remember(new THREE.PlaneGeometry(w,h));
    const mesh = new THREE.Mesh(geometry,material); mesh.position.set(0,y,z); return mesh;
  };
  // A persistent disclosure panel and a separate raster logo panel. No remote links, click listeners or tracking.
  for (const p of placements) {
    const ground = options.elevationAt ? options.elevationAt(p.x,p.z) : 0;
    if (!Number.isFinite(ground)) continue;
    const board = new THREE.Group(); board.name = `sponsor-placement-${p.id}`;
    board.position.set(p.x, ground + p.heightAboveGround, p.z); board.rotation.y = p.yaw;
    const panelGeo = remember(new THREE.BoxGeometry(p.width,p.height,0.07));
    const panelMat = remember(new THREE.MeshBasicMaterial({color:0x12222b}));
    board.add(new THREE.Mesh(panelGeo,panelMat));
    const disclosureHeight = p.kind === 'sponsor' ? p.height * 0.18 : p.height * 0.45;
    const labelMat = remember(new THREE.MeshBasicMaterial({map:remember(textureForLabel(p.label)),side:THREE.FrontSide}));
    board.add(plane(p.width * 0.94, disclosureHeight, labelMat, p.kind === 'sponsor' ? -p.height*0.4 : 0, 0.045));
    if (p.kind === 'sponsor') {
      const imageMat = remember(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.FrontSide,opacity:0}));
      const logoPlane = plane(p.width*0.92,p.height*0.72,imageMat,p.height*0.1,0.047); board.add(logoPlane);
      const loadLogo = options.loadLogo ?? ((uri, onLoad) => new THREE.TextureLoader().load(uri,onLoad,undefined,()=>{}));
      const tex = remember(loadLogo(p.logoDataUri, loaded => {
        if (disposed) { release(loaded); return; }
        if (!loaded || !loaded.image) return;
        remember(loaded);
        const w = loaded.image.naturalWidth || loaded.image.width, h = loaded.image.naturalHeight || loaded.image.height;
        if (!within(w,1,2048) || !within(h,1,2048)) return;
        if (w*h > 1024*1024) return;
        const native = w/h, area = (p.width*0.92)/(p.height*0.72);
        if (native > area) logoPlane.scale.y = area/native; else logoPlane.scale.x = native/area;
        loaded.colorSpace = THREE.SRGBColorSpace ?? loaded.colorSpace;
        imageMat.map = loaded; imageMat.opacity = 1; imageMat.needsUpdate = true;
      }));
      if (tex) tex.colorSpace = THREE.SRGBColorSpace ?? tex.colorSpace;
    }
    group.add(board);
  }
  return { group, count:group.children.length, dispose() {
    if (disposed) return; disposed = true; scene.remove(group);
    for (const r of resources) release(r);
    resources.clear(); group.clear();
  } };
}
