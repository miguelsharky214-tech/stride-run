/* ================================================================
   STRIDE RUN — "Negros route" upgraded graphics (sugarcane countryside)
   A second, independent drawing path for the same world. Everything is
   placed with the game's own project(z, lane, h), so lanes, obstacles,
   pickups and the runner line up exactly with the collision logic,
   which never looks at pixels. Pasted into the game by build.py.
   Visual target: painted mountain-and-sky backdrop, warm asphalt road,
   bamboo fences, dense sugarcane, a kid runner with a yellow backpack.
   ================================================================ */
const NEGROS = (() => {
  const rng = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const SPR = {};
  let RES = 180, sprR = 0;
  function sprite(key, wU, hU, draw) {
    const r = Math.round(QUALITY.res * 0.9), k = key + '@' + r;
    if (SPR[k]) return SPR[k];
    if (r !== sprR) { for (const q in SPR) delete SPR[q]; sprR = r; }   // quality changed: let the old set go instead of keeping every size
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(wU * r); cv.height = Math.ceil(hU * r);
    const c = cv.getContext('2d'); c.translate(cv.width / 2, cv.height - 1); c.scale(r, r); c.lineCap = 'round'; c.lineJoin = 'round';
    draw(c);
    return (SPR[k] = { cv, wU, hU });
  }
  function blit(sp, p, scale = 1, flip = false) {
    const w = sp.wU * p.u * scale, h = sp.hU * p.u * scale;
    if (w < 1 || h < 1 || p.x + w / 2 < 0 || p.x - w / 2 > W) return;
    if (!flip) ctx.drawImage(sp.cv, p.x - w / 2, p.y - h, w, h);
    else { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(-1, 1); ctx.drawImage(sp.cv, -w / 2, -h, w, h); ctx.restore(); }
  }

  /* ---------------- painted art files ----------------
     negros.html lists the files in negros-assets/ (window.SR_NEGROS_ART, written by build.py).
     Each one replaces its code-drawn piece as soon as it loads; anything missing keeps the code art.
     Sizes are in world units, so art never changes lanes, hit boxes or timing. */
  const ART = {}, LOADING = {};
  let artGen = 0;
  // art.json (from tools/prep_negros_art.py): backdrop horizon + summit position, runner cell size in world units
  const META = (typeof window !== 'undefined' && window.SR_NEGROS_META) || {};
  // files load on demand (cached and decoded once, reused every frame): the preview asks for the base set at
  // start, the Negros Heritage Run asks for the base set plus the current and next stage's landmarks
  const MANIFEST = (typeof window !== 'undefined' && window.SR_NEGROS_ART) || [];
  const BASE = ['backdrop', 'barricade', 'broadleaf', 'cane_a', 'cane_b', 'carabao', 'fence_post', 'fence_rail', 'gem', 'grass_tuft', 'runner_sheet', 'shade_tree'];
  function load(keys) {
    for (const key of keys) {
      if (ART[key] || LOADING[key]) continue;
      const f = MANIFEST.find((x) => x.replace(/\.\w+$/, '') === key); if (!f) continue;
      LOADING[key] = true; const img = new Image();
      // decode() unpacks the picture off the main thread before the game first draws it; without it the
      // first frame that shows a new picture stalls while the phone decodes it (felt as a stutter on the way in)
      const ready = () => { img.file = f; ART[key] = img; artGen++; if (key === 'backdrop') bgKey = ''; };
      img.onerror = () => { LOADING[key] = false; };
      img.src = 'negros-assets/' + f;
      if (img.decode) img.decode().then(ready, () => { if (img.complete && img.naturalWidth) ready(); });
      else img.onload = ready;
    }
  }
  if (typeof window !== 'undefined' && window.SR_PREVIEW === 'negros') load(BASE);
  // an art image as a cached sprite: hU world units tall (width from the image's own shape), bottom-centre anchored
  function artSprite(key, hU) {
    const img = ART[key]; if (!img) return null;
    const wU = hU * img.naturalWidth / img.naturalHeight;
    return sprite('art:' + key + ':' + hU, wU, hU, (c) => { c.imageSmoothingQuality = 'high'; c.drawImage(img, -wU / 2, -hU, wU, hU); });
  }

  /* ---------------- painted backdrop: sky, clouds, volcano, tree line ---------------- */
  let bg = null, bgKey = '';
  function paintBackdrop(w, h, hz) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.ceil(hz + h * 0.02);
    const c = cv.getContext('2d'), R = rng(7);
    // sky: deep blue overhead, pale at the horizon, warm late-afternoon glow on the left
    const sky = c.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#2f86de'); sky.addColorStop(0.55, '#6fb3ec'); sky.addColorStop(1, '#cfe8f6');
    c.fillStyle = sky; c.fillRect(0, 0, w, cv.height);
    const glow = c.createRadialGradient(-w * 0.05, hz * 0.55, 0, -w * 0.05, hz * 0.55, w * 0.55);
    glow.addColorStop(0, 'rgba(255,226,160,.85)'); glow.addColorStop(0.4, 'rgba(255,214,150,.35)'); glow.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = glow; c.fillRect(0, 0, w, cv.height);
    // painterly cumulus: overlapping puffs with a cool shadow side and a warm rim
    const cloud = (cx, cy, s, n) => {
      c.save(); c.filter = `blur(${Math.max(1, s * 0.035)}px)`;
      n = n * 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI, x = cx + Math.cos(a) * s * (1.7 + R() * 0.5) * (i % 2 ? 1 : 0.65), y = cy - Math.sin(a) * s * (0.5 + R() * 0.6), r = s * (0.38 + R() * 0.42);
        const gr = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#f4f6fb'); gr.addColorStop(1, 'rgba(196,212,232,0.9)');
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
      }
      c.fillStyle = 'rgba(190,206,228,.7)'; c.beginPath(); c.ellipse(cx, cy + s * 0.18, s * 2.2, s * 0.26, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,236,200,.35)'; c.beginPath(); c.ellipse(cx - s * 0.6, cy - s * 0.55, s * 0.9, s * 0.3, -0.2, 0, 7); c.fill();
      c.restore();
    };
    cloud(w * 0.86, hz * 0.32, hz * 0.13, 11); cloud(w * 0.7, hz * 0.4, hz * 0.07, 7); cloud(w * 0.14, hz * 0.5, hz * 0.06, 7);
    // far blue ridges
    const ridge = (y0, amp, col, seed) => { const r2 = rng(seed); c.fillStyle = col; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= w; x += w / 24) c.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x / w * 7 + seed) * r2())); c.lineTo(w, hz); c.fill(); };
    ridge(hz * 0.9, hz * 0.12, '#8fb2d0', 3); ridge(hz * 0.94, hz * 0.08, '#7fa6c4', 9);
    // the volcano: broad, gentle shoulders, steep middle, lit from the left
    const mx = w * 0.55, top = hz * 0.28, base = hz * 0.98, half = Math.max(w * 0.62, hz * 1.35);
    const prof = (t) => { const a = Math.abs(t); return Math.pow(1 - Math.min(1, a), 1.9) * 0.82 + Math.pow(1 - Math.min(1, a), 6) * 0.18; };
    const yAt = (x) => { const t = (x - mx) / half; return base - (base - top) * prof(t) - Math.sin(t * 9) * hz * 0.006; };
    const body = c.createLinearGradient(0, top, 0, base);
    body.addColorStop(0, '#5e7f99'); body.addColorStop(0.25, '#4f8a78'); body.addColorStop(0.6, '#3f8752'); body.addColorStop(1, '#4c9a4f');
    c.fillStyle = body; c.beginPath(); c.moveTo(mx - half * 1.05, base); for (let x = mx - half; x <= mx + half; x += w / 200) c.lineTo(x, yAt(x)); c.lineTo(mx + half * 1.05, base); c.fill();
    c.save(); c.beginPath(); c.moveTo(mx - half, base); for (let x = mx - half; x <= mx + half; x += w / 200) c.lineTo(x, yAt(x)); c.lineTo(mx + half, base); c.clip();
    // shadowed right flank, sunlit left flank
    const sh = c.createLinearGradient(mx - half * 0.3, 0, mx + half, 0); sh.addColorStop(0, 'rgba(20,50,60,0)'); sh.addColorStop(0.45, 'rgba(20,50,60,.18)'); sh.addColorStop(1, 'rgba(20,50,60,.35)');
    c.fillStyle = sh; c.fillRect(0, 0, w, hz);
    const lit = c.createLinearGradient(mx - half, 0, mx, 0); lit.addColorStop(0, 'rgba(255,240,180,.0)'); lit.addColorStop(0.7, 'rgba(255,240,180,.18)'); lit.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = lit; c.fillRect(0, 0, w, hz);
    // gullies and ridges radiating from the summit
    for (let i = 0; i < 15; i++) {             // soft, irregular gullies (not a sunburst)
      const t = (R() * 2 - 1) * 0.9, sy = top + (base - top) * (0.04 + R() * 0.25), x0 = mx + t * half * 0.08, x1 = mx + t * half * (0.4 + R() * 0.35), y1 = sy + (base - top) * (0.35 + R() * 0.3);
      const dark = R() < 0.6;
      c.strokeStyle = dark ? 'rgba(25,70,55,.2)' : 'rgba(190,230,180,.16)'; c.lineWidth = half * (0.006 + R() * 0.006);
      c.beginPath(); c.moveTo(x0, sy); c.quadraticCurveTo(mx + t * half * 0.22 + (R() - 0.5) * half * 0.05, (sy + y1) / 2, x1, y1); c.stroke();
    }
    // forest texture on the lower slopes
    for (let i = 0; i < 520; i++) {
      const x = mx + (R() * 2 - 1) * half * 0.95, ytop = yAt(x), y = ytop + (base - ytop) * (0.35 + R() * 0.65);
      if (y > base) continue;
      c.fillStyle = R() < 0.5 ? 'rgba(38,98,52,.55)' : 'rgba(92,150,80,.45)'; c.beginPath(); c.arc(x, y, w * (0.003 + R() * 0.004), 0, 7); c.fill();
    }
    // haze at the foot
    const hzg = c.createLinearGradient(0, base - hz * 0.25, 0, base); hzg.addColorStop(0, 'rgba(210,232,244,0)'); hzg.addColorStop(1, 'rgba(210,232,244,.55)');
    c.fillStyle = hzg; c.fillRect(0, base - hz * 0.25, w, hz * 0.25);
    c.restore();
    // cloud cap and a wisp across the mountain
    c.globalAlpha = 0.85; cloud(mx - w * 0.02, top + hz * 0.03, hz * 0.045, 7); c.globalAlpha = 0.55;
    c.save(); c.filter = `blur(${Math.max(2, hz * 0.012)}px)`; c.fillStyle = 'rgba(255,255,255,.8)';
    for (const [x, y, rx, ry] of [[mx - half * 0.22, top + (base - top) * 0.42, half * 0.16, hz * 0.016], [mx + half * 0.2, top + (base - top) * 0.55, half * 0.2, hz * 0.02]]) { c.beginPath(); c.ellipse(x, y, rx, ry, -0.05, 0, 7); c.fill(); }
    c.restore(); c.globalAlpha = 1;
    // tree line: rounded canopies, palms, a farmhouse
    const ty = hz;
    for (let x = -w * 0.02; x < w * 1.02;) {
      const r = hz * (0.035 + R() * 0.045); c.fillStyle = R() < 0.5 ? '#2f6e3a' : '#3d7d40';
      c.beginPath(); c.arc(x, ty - r * 0.6, r, 0, 7); c.arc(x + r * 0.7, ty - r * 0.9, r * 0.8, 0, 7); c.fill();
      c.fillStyle = 'rgba(120,180,90,.35)'; c.beginPath(); c.arc(x - r * 0.3, ty - r * 1.0, r * 0.45, 0, 7); c.fill();
      x += r * 1.3;
    }
    for (let i = 0; i < 9; i++) {
      const x = w * (0.05 + R() * 0.9), hgt = hz * (0.18 + R() * 0.1), lean = (R() - 0.5) * hgt * 0.15;
      c.strokeStyle = '#4b4a3a'; c.lineWidth = Math.max(1.5, w * 0.0025); c.beginPath(); c.moveTo(x, ty); c.quadraticCurveTo(x + lean, ty - hgt * 0.6, x + lean * 1.4, ty - hgt); c.stroke();
      c.strokeStyle = '#2f6e3a'; c.lineWidth = Math.max(2, w * 0.004);
      for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5; c.beginPath(); c.moveTo(x + lean * 1.4, ty - hgt); c.quadraticCurveTo(x + lean * 1.4 + Math.cos(a) * hgt * 0.18, ty - hgt + Math.sin(a) * hgt * 0.12, x + lean * 1.4 + Math.cos(a) * hgt * 0.3, ty - hgt + hgt * 0.08); c.stroke(); }
    }
    const hx = w * 0.68, hw = hz * 0.12, hh = hz * 0.05;
    c.fillStyle = '#d9d2c4'; c.fillRect(hx - hw / 2, ty - hh, hw, hh);
    c.fillStyle = '#8a8f97'; c.beginPath(); c.moveTo(hx - hw * 0.62, ty - hh); c.lineTo(hx - hw * 0.1, ty - hh * 1.8); c.lineTo(hx + hw * 0.62, ty - hh * 1.6); c.lineTo(hx + hw * 0.6, ty - hh); c.fill();
    c.fillStyle = '#a0522d'; c.fillRect(hx - hw * 0.05, ty - hh * 1.55, hw * 0.4, hh * 0.25);
    c.fillStyle = '#5a4a3a'; c.fillRect(hx - hw * 0.3, ty - hh * 0.75, hw * 0.12, hh * 0.75); c.fillRect(hx + hw * 0.1, ty - hh * 0.7, hw * 0.16, hh * 0.35);
    // bright far fields up to the horizon
    const fg = c.createLinearGradient(0, ty - h * 0.004, 0, cv.height); fg.addColorStop(0, '#9cc95a'); fg.addColorStop(1, '#86bd4a');
    c.fillStyle = fg; c.fillRect(0, ty - h * 0.002, w, cv.height - ty);
    return cv;
  }
  // the painted image, scaled to cover the screen with its horizon exactly on the game's horizon
  function artBackdrop(w, h, hz) {
    const img = ART.backdrop, bm = META.backdrop || {}, iw = img.naturalWidth, ih = img.naturalHeight, ihz = ih * (bm.hz || 2 / 3);
    // cover the width, unless that would push the volcano's summit off the top: then keep the summit in view
    // (15% below the top) and continue the picture sideways with mirrored copies
    const fit = bm.peak != null ? hz * 0.85 / (ihz - ih * bm.peak) : Infinity;
    const s = Math.max(hz / ihz, Math.min(w / iw, fit)), cv = document.createElement('canvas'); cv.width = w; cv.height = Math.ceil(hz + h * 0.02);
    const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
    const cx = bm.cx || 0.5, sw = iw * s, y0 = hz - ihz * s;
    const x0 = sw >= w ? Math.min(0, Math.max(w - sw, w / 2 - sw * cx)) : w / 2 - sw * cx;
    c.drawImage(img, x0, y0, sw, ih * s);
    for (let x = x0; x > 0; x -= 2 * sw) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(img, 0, y0, sw, ih * s); c.restore(); if (x - sw > 0) c.drawImage(img, x - 2 * sw, y0, sw, ih * s); }
    for (let x = x0 + sw; x < w; x += 2 * sw) { c.save(); c.translate(x + sw, 0); c.scale(-1, 1); c.drawImage(img, 0, y0, sw, ih * s); c.restore(); if (x + sw < w) c.drawImage(img, x + sw, y0, sw, ih * s); }
    return cv;
  }
  let bgX = 0, mask = null, maskKey = '';
  // iPhones keep a dropped canvas's memory until it is shrunk; there is a hard cap on canvas memory per page
  const free = (cv) => { if (cv) { cv.width = 0; cv.height = 0; } };
  function flush() { free(bg); free(mask); bg = mask = null; bgKey = maskKey = ''; for (const q in SPR) delete SPR[q]; }
  function drawSky() {
    const key = `${W}x${H}x${Math.round(HZ)}`;
    if (key !== bgKey) { bgKey = key; free(bg); bg = ART.backdrop ? artBackdrop(Math.ceil(W * 1.06), H, HZ) : paintBackdrop(Math.ceil(W * 1.06), H, HZ); }
    bgX = -W * 0.03 - camX * W * 0.01;
    ctx.drawImage(bg, bgX, 0);
  }
  // which backdrop pixels are sky (blue or cloud-white): stars only show there, never over the mountain
  function skyInfo() {
    if (!bg) return null;
    const key = bgKey + (ART.backdrop ? 'a' : 'p');
    if (maskKey !== key) {
      maskKey = key; free(mask); mask = null;
      try {
        // a quarter-size mask is plenty for a soft star cut-out, and reading it back is 16x cheaper
        const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bg.width / 4)); c.height = Math.max(1, Math.round(bg.height / 4)); const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(bg, 0, 0, c.width, c.height); const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
        for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2], skyish = (b > r + 18 && b > gg - 6 && b > 120) || (r > 215 && gg > 215 && b > 215); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = skyish ? 255 : 0; }
        x.putImageData(im, 0, 0); mask = c;
      } catch (e) { mask = null; }
    }
    return { bg, x: bgX, key: maskKey, mask };
  }

  /* ---------------- road and verges ---------------- */
  const GRASS = '#7cb342', GRASS_FAR = '#8fc154', VERGE = '#6aa338', DIRT = '#a9845a', ASPHALT = '#57504b', ASPHALT_FAR = '#7a7370';
  function drawGround(travel) {
    let z = 170; const strips = [];
    while (z > -1.6) { const step = 0.45 + z * 0.08; strips.push([z, Math.max(-1.6, z - step)]); z -= step; }
    const xl = (s, p) => CX + (s - camX) * LU * p.s;
    // pass 1: fields (flat colours fade toward the horizon)
    for (const [zf, zn] of strips) {
      const a = project(zf, 0), b = project(zn, 0), f = Math.min(1, zn / 120);
      ctx.fillStyle = f > 0.5 ? GRASS_FAR : GRASS; ctx.fillRect(0, a.y, W, b.y + 1 - a.y);
    }
    // pass 2: verge, dirt shoulder, asphalt (one quad per strip; same colour per pass so no seams)
    const quad = (x0, x1, a, b, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(xl(x0, a), a.y); ctx.lineTo(xl(x1, a), a.y); ctx.lineTo(xl(x1, b), b.y + 1); ctx.lineTo(xl(x0, b), b.y + 1); ctx.fill(); };
    const R = typeof ROUTE !== 'undefined' && ROUTE.on() ? ROUTE : null;
    for (const [zf, zn] of strips) {
      const a = project(zf, 0), b = project(zn, 0), far = zn > 60, Z = R ? R.zoneAt(travel + (zf + zn) / 2) : null;
      if (Z && Z.walk) { quad(-3.4, -1.75, a, b, far ? '#d9d2c2' : '#d2cab8'); quad(1.75, 3.4, a, b, far ? '#d9d2c2' : '#d2cab8'); quad(-1.86, -1.75, a, b, '#b8b0a0'); quad(1.75, 1.86, a, b, '#b8b0a0'); }
      else if (Z && Z.walkL) { quad(-3.4, -1.75, a, b, far ? '#d9d2c2' : '#d2cab8'); quad(-1.86, -1.75, a, b, '#b8b0a0'); quad(1.75, 2.2, a, b, VERGE); }
      else { quad(-2.2, -1.75, a, b, VERGE); quad(1.75, 2.2, a, b, VERGE); }
      if (Z && Z.canal) { quad(-2.5, -2.22, a, b, '#4f9fc4'); quad(2.22, 2.5, a, b, '#4f9fc4'); }
      if (Z && Z.waterL) quad(-12, -3.5, a, b, far ? '#6fb2d2' : '#4b98c2');
      quad(-1.75, -1.6, a, b, DIRT); quad(1.6, 1.75, a, b, DIRT);
      quad(-1.6, 1.6, a, b, far ? ASPHALT_FAR : ASPHALT);
    }
    // world-anchored details glide with the road: tar patches, dappled tree shadows
    for (let wz = Math.ceil((travel - 2) / 3.1) * 3.1; wz < travel + 40; wz += 3.1) {
      const z = wz - travel, h = hash(Math.round(wz / 3.1)), p = project(z, 0), x = -1.2 + h * 2.4, w2 = 0.3 + hash(wz + 1) * 0.5;
      const a = project(z, x - w2), b = project(z, x + w2);
      ctx.fillStyle = h > 0.5 ? 'rgba(40,35,32,.18)' : 'rgba(120,112,105,.14)';
      ctx.beginPath(); ctx.ellipse((a.x + b.x) / 2, p.y, Math.max(1, (b.x - a.x) / 2), Math.max(1, p.u * 0.05), 0, 0, 7); ctx.fill();
    }
    for (let wz = Math.ceil((travel - 2) / 23) * 23; wz < travel + 60; wz += 23) {
      if (hash(wz * 0.13) < 0.45) continue;
      const z = wz - travel;
      for (let k = 0; k < 7; k++) {
        const zz = z + (hash(wz + k) - 0.5) * 3, xx = -1.65 + hash(wz * 3 + k) * 1.3, p = project(zz, xx);
        ctx.fillStyle = 'rgba(30,25,15,.22)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.u * (0.25 + hash(k + wz) * 0.3), p.u * 0.06, 0, 0, 7); ctx.fill();
      }
    }
    // white edge lines and dashed lane lines
    ctx.fillStyle = 'rgba(245,242,232,.92)';
    for (const lx of [-1.55, 1.55]) { const a = project(90, lx), b = project(-1.6, lx); ctx.beginPath(); ctx.moveTo(a.x - 0.02 * a.u, a.y); ctx.lineTo(a.x + 0.02 * a.u, a.y); ctx.lineTo(b.x + 0.02 * b.u, b.y); ctx.lineTo(b.x - 0.02 * b.u, b.y); ctx.fill(); }
    const off = travel % 4.5;
    for (let z2 = 70 - off; z2 > -2; z2 -= 4.5) for (const lx of [-0.5, 0.5]) {
      const a = project(z2, lx), b = project(z2 - 2, lx);
      ctx.beginPath(); ctx.moveTo(a.x - 0.03 * a.u, a.y); ctx.lineTo(a.x + 0.03 * a.u, a.y); ctx.lineTo(b.x + 0.03 * b.u, b.y); ctx.lineTo(b.x - 0.03 * b.u, b.y); ctx.fill();
    }
  }

  /* ---------------- reusable sprites: sugarcane clumps, bamboo fence, shade tree ---------------- */
  function caneClump(v) {
    return sprite('cane' + v, 1.5, 1.95, (c) => {
      const R = rng(31 + v * 13), n = 6 + (v % 3);
      // stalks: green-gold canes with faint pale nodes
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1) - 0.5) * 0.7 + (R() - 0.5) * 0.08, hgt = 1.0 + R() * 0.35, lean = (R() - 0.5) * 0.16;
        c.strokeStyle = i % 2 ? '#8ea53c' : '#a9b94d'; c.lineWidth = 0.04;
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x + lean, -hgt); c.stroke();
        c.strokeStyle = 'rgba(225,220,160,.45)'; c.lineWidth = 0.042;
        for (let y = 0.18; y < hgt - 0.15; y += 0.17 + R() * 0.06) { const t = y / hgt; c.beginPath(); c.moveTo(x + lean * t - 0.02, -y); c.lineTo(x + lean * t + 0.02, -y); c.stroke(); }
      }
      // blades: long tapered leaves arching up then out, back ones darker
      const blade = (x0, y0, dir, len, rise, droop, w, col) => {
        const mx = x0 + dir * len * 0.45, my = y0 - rise, ex = x0 + dir * len, ey = y0 - rise * 0.35 + droop;
        const nx = -(my - y0), ny = (mx - x0), nl = Math.hypot(nx, ny) || 1, ox = nx / nl * w, oy = ny / nl * w;
        c.fillStyle = col; c.beginPath(); c.moveTo(x0 - ox * 0.4, y0 - oy * 0.4);
        c.quadraticCurveTo(mx + ox, my + oy, ex, ey); c.quadraticCurveTo(mx - ox, my - oy, x0 + ox * 0.4, y0 + oy * 0.4); c.fill();
      };
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 16; i++) {
        const x0 = (R() - 0.5) * 0.7, y0 = -(0.85 + R() * 0.55), dir = R() < 0.5 ? -1 : 1, len = 0.42 + R() * 0.42;
        const col = pass === 0 ? (R() < 0.5 ? '#4e8a2e' : '#5f9a32') : (R() < 0.45 ? '#8cbf3c' : R() < 0.75 ? '#a9cf45' : '#c8dd5e');
        blade(x0, y0, dir, len, 0.22 + R() * 0.28, 0.12 + R() * 0.25, 0.045 + R() * 0.02, col);
      }
      for (let i = 0; i < 5; i++) { const x0 = (R() - 0.5) * 0.3; blade(x0, -1.25 - R() * 0.2, R() < 0.5 ? -1 : 1, 0.25 + R() * 0.2, 0.35, -0.05, 0.035, '#b5d64e'); }
      c.fillStyle = 'rgba(50,70,25,.3)'; c.beginPath(); c.ellipse(0, -0.02, 0.45, 0.05, 0, 0, 7); c.fill();
    });
  }
  const ROW_COLS = [2.6, 3.3, 4.05, 4.85, 5.75, 6.75], ROW_X = (2.6 + 6.75) / 2, ROW_W = 6.75 - 2.6 + 1.6;
  function caneRow(v) {
    const art = ART.cane_a || ART.cane_b ? 'art' + (ART.cane_a ? 'a' : '') + (ART.cane_b ? 'b' : '') : '';
    return sprite('row' + v + art, ROW_W, 1.75, (c) => {
      const R = rng(500 + v * 31);
      // draw back-to-front inside the row isn't needed (same depth); outer clumps first so inner ones overlap them
      for (let ci = ROW_COLS.length - 1; ci >= 0; ci--) {
        const x = ROW_COLS[ci] - ROW_X + (R() - 0.5) * 0.25, sc = (0.62 + R() * 0.14) * (ci === 0 ? 0.9 : 1), k = Math.floor(R() * 4);
        const ck = k % 2 && ART.cane_b || !ART.cane_a ? 'cane_b' : 'cane_a';
        const clump = (art && artSprite(ck, ck === 'cane_a' ? 1.85 : 1.45)) || caneClump(k);
        c.drawImage(clump.cv, x - clump.wU * sc / 2, -clump.hU * sc, clump.wU * sc, clump.hU * sc);
      }
    });
  }
  function fencePost() {
    return sprite('fpost', 0.16, 0.62, (c) => {
      const g = c.createLinearGradient(-0.05, 0, 0.05, 0); g.addColorStop(0, '#e0be78'); g.addColorStop(1, '#a9813f');
      c.fillStyle = g; c.fillRect(-0.045, -0.6, 0.09, 0.6);
      c.fillStyle = '#8d6a32'; for (const y of [-0.2, -0.42]) c.fillRect(-0.05, y - 0.012, 0.1, 0.024);
      c.fillStyle = '#c9a25e'; c.beginPath(); c.ellipse(0, -0.6, 0.045, 0.015, 0, 0, 7); c.fill();
    });
  }
  function shadeTree() {
    return sprite('tree', 3.4, 3.6, (c) => {
      c.fillStyle = '#6b4a2a'; c.beginPath(); c.moveTo(-0.12, 0); c.quadraticCurveTo(-0.05, -1.2, 0.4, -2.3); c.lineTo(0.55, -2.2); c.quadraticCurveTo(0.15, -1.2, 0.14, 0); c.fill();
      const R = rng(77);
      for (let i = 0; i < 70; i++) {
        const x = 0.4 + (R() - 0.4) * 2.6, y = -2.3 - (R() - 0.3) * 1.1, r = 0.12 + R() * 0.22;
        c.fillStyle = R() < 0.35 ? '#2f6b2a' : R() < 0.7 ? '#4f8f34' : '#86b94a'; c.beginPath(); c.ellipse(x, y, r * 1.3, r * 0.8, R() * 3, 0, 7); c.fill();
      }
    });
  }
  // the rail image shrunk once to a small strip: it's drawn ~180 times a frame, so a small source keeps that cheap
  let railCv = null;
  function railImage() {
    const img = ART.fence_rail; if (!img) return null;
    if (!railCv) { railCv = document.createElement('canvas'); railCv.width = 256; railCv.height = Math.max(4, Math.round(256 * img.naturalHeight / img.naturalWidth)); const c = railCv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, railCv.width, railCv.height); railCv.naturalWidth = railCv.width; railCv.naturalHeight = railCv.height; }
    return railCv;
  }
  // scenery as world-anchored instances: fences hug the road, cane rows fill the fields, an occasional shade tree
  function sceneryItems(travel) {
    const items = [], post = artSprite('fence_post', 0.62) || fencePost(), rail = railImage(), STEP = 1.25;
    for (let wz = Math.ceil((travel - 2) / STEP) * STEP; wz < travel + 58; wz += STEP) {
      const z = wz - travel;
      const R = typeof ROUTE !== 'undefined' && ROUTE.on() ? ROUTE : null;
      if (R && !R.zoneAt(wz).fence) continue;
      for (const side of [-1, 1]) {
        const x = side * 1.98;
        items.push({ z, draw: () => {
          const a = project(z, x), b = project(z + STEP, x);
          if (a.x < -a.u || a.x > W + a.u) return;
          ctx.strokeStyle = '#c9a25e'; ctx.lineCap = 'round';
          for (const hgt of [0.46, 0.24]) {
            const pa = project(z, x, hgt), pb = project(z + STEP, x, hgt);
            if (rail) {          // the bamboo pole image, stretched along the rail (a short span, so an affine fit is exact enough)
              const iw = rail.naturalWidth, ih = rail.naturalHeight, t = Math.max(1.5, a.u * 0.05);
              ctx.save(); ctx.translate(pa.x, pa.y); ctx.transform((pb.x - pa.x) / iw, (pb.y - pa.y) / iw, 0, t / ih, 0, 0); ctx.drawImage(rail, 0, -ih / 2); ctx.restore();
            } else { ctx.lineWidth = Math.max(1, a.u * 0.035); ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke(); }
          }
          blit(post, a);
          void b;
        } });
      }
    }
    // cane rows: every clump of a row sits at the same distance, so a whole row is ONE pre-drawn image
    // (lateral offsets scale exactly like sizes at a fixed depth) -> ~50 draws a frame instead of ~300
    const DZ = QUALITY.level === 'low' ? 1.9 : 1.55, far = QUALITY.level === 'high' ? 62 : 48;
    for (let wz = Math.ceil((travel - 2) / DZ) * DZ; wz < travel + far; wz += DZ) {
      const z = wz - travel, row = Math.round(wz / DZ);
      const Z = typeof ROUTE !== 'undefined' && ROUTE.on() ? ROUTE.zoneAt(wz) : null;
      if (Z && !Z.cane) continue;
      const sc = Z ? Z.cane : 1;
      for (const side of [-1, 1]) {
        if (Z && Z.gap === side) continue;                   // a break in the cane: the lawn in front of a landmark
        const v = Math.floor(hash(row * 7 + (side > 0 ? 101 : 0)) * 6), dz = hash(row * 3 + side) * 0.3;
        const rx = ROW_X + (Z && Z.caneShift || 0);           // e.g. cane behind the market stalls
        items.push({ z: z + dz, draw: () => { const p = project(z + dz, side * rx), sp = caneRow(v); if (p.y < HZ - 2) return; blit(sp, p, sc, side > 0); } });
      }
    }
    const RZ = typeof ROUTE !== 'undefined' && ROUTE.on() ? ROUTE : null;
    for (let wz = Math.ceil((travel - 3) / 25) * 25; wz < travel + 62; wz += 25) {   // a shade tree about every 35 m
      if (hash(wz * 0.31) < 0.3) continue;
      if (RZ && (RZ.zoneAt(wz).veg !== 'cane' || RZ.zoneAt(wz).gap)) continue;   // keep the lawn in front of a landmark open
      const z = wz - travel, side = hash(wz) < 0.6 ? -1 : 1, x = side * 3.0;
      items.push({ z, draw: () => blit(artSprite('shade_tree', 3.6) || shadeTree(), project(z, x), 1, side > 0) });
    }
    // only with painted art: roadside grass and broad-leaf plants on the verges, carabao grazing beyond the cane
    const tufts = ['grass_tuft', 'broadleaf'].filter((k) => ART[k]);
    const TS = QUALITY.level === 'low' ? 1.5 : 0.9, TR = QUALITY.level === 'low' ? 18 : 30;   // fewer roadside plants on Low
    if (tufts.length) for (let wz = Math.ceil((travel - 2) / TS) * TS; wz < travel + TR; wz += TS) {
      const i = Math.round(wz / TS);
      if (RZ && !RZ.zoneAt(wz).tufts) continue;
      for (const side of [-1, 1]) {
        const hh = hash(i * 5.3 + side * 17); if (hh < 0.35) continue;
        const k = tufts[Math.floor(hh * 97) % tufts.length], z = wz - travel + hh * 0.4, x = side * (1.72 + hash(i + side) * 0.18);
        items.push({ z, draw: () => blit(artSprite(k, k === 'broadleaf' ? 0.34 : 0.24), project(z, x), 0.8 + hh * 0.4, hh > 0.7) });
      }
    }
    if (ART.carabao) for (let wz = Math.ceil((travel - 3) / 29) * 29; wz < travel + 62; wz += 29) {   // a carabao about every 40 m
      if (hash(wz * 0.77) < 0.3) continue;
      if (RZ && !RZ.zoneAt(wz).carabao) continue;
      const z = wz - travel + 0.6, side = hash(wz * 1.9) < 0.5 ? -1 : 1, x = side * (7.8 + hash(wz) * 1.5);
      items.push({ z, draw: () => blit(artSprite('carabao', 1.2), project(z, x), 1, side < 0) });
    }
    return items;
  }

  /* ---------------- obstacles and pickups (same z/lane as the game) ---------------- */
  function barricade() {
    return sprite('barricade', 1.1, 0.7, (c) => {
      c.fillStyle = '#e1661f';
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.36, -0.48); c.lineTo(s * 0.44, 0); c.lineTo(s * 0.36, 0); c.lineTo(s * 0.3, -0.48); c.fill(); c.fillRect(s * 0.42 - 0.08, -0.04, 0.16, 0.04); }
      c.save(); c.beginPath(); c.rect(-0.48, -0.62, 0.96, 0.2); c.clip();
      c.fillStyle = '#ffffff'; c.fillRect(-0.48, -0.62, 0.96, 0.2);
      c.fillStyle = '#ef6c22'; for (let x = -0.7; x < 0.6; x += 0.18) { c.beginPath(); c.moveTo(x, -0.42); c.lineTo(x + 0.09, -0.42); c.lineTo(x + 0.21, -0.62); c.lineTo(x + 0.12, -0.62); c.fill(); }
      c.restore();
      c.strokeStyle = '#b84d12'; c.lineWidth = 0.02; c.strokeRect(-0.48, -0.62, 0.96, 0.2);
    });
  }
  function drawObstacle(o, time) {
    const p = project(o.z, o.lane), u = p.u;
    if (o.z < -2.5) return false;
    if (o.kind === 'hurdle') {
      ctx.fillStyle = 'rgba(20,15,10,.3)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, u * 0.45, u * 0.06, 0, 0, 7); ctx.fill();
      blit(artSprite('barricade', 0.7) || barricade(), p); return true;
    }
    if (o.kind === 'coin' && !o.mango) {   // amber gem pickups
      const h = o.h || 0.35, cy = p.y - u * (h + Math.sin(time * 4 + o.z) * 0.03), r = u * 0.1, spin = Math.cos(time * 4 + o.z);
      ctx.fillStyle = 'rgba(20,15,10,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, u * 0.12, u * 0.03, 0, 0, 7); ctx.fill();
      const gem = artSprite('gem', 0.22);
      if (gem) { ctx.save(); ctx.translate(p.x, cy + u * 0.11); ctx.scale(0.45 + 0.55 * Math.abs(spin), 1); blit(gem, { x: 0, y: 0, u }); ctx.restore(); return true; }
      ctx.save(); ctx.translate(p.x, cy); ctx.scale(0.45 + 0.55 * Math.abs(spin), 1);
      const g2 = ctx.createLinearGradient(0, -r, 0, r); g2.addColorStop(0, '#ffe08a'); g2.addColorStop(0.45, '#ffb300'); g2.addColorStop(1, '#e07000');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(-r, -r * 0.25); ctx.lineTo(-r * 0.55, -r * 0.75); ctx.lineTo(r * 0.55, -r * 0.75); ctx.lineTo(r, -r * 0.25); ctx.lineTo(0, r); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,250,220,.75)'; ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.75); ctx.lineTo(r * 0.1, -r * 0.75); ctx.lineTo(-r * 0.2, -r * 0.25); ctx.lineTo(-r, -r * 0.25); ctx.fill();
      ctx.strokeStyle = 'rgba(160,70,0,.6)'; ctx.lineWidth = Math.max(1, r * 0.08); ctx.beginPath(); ctx.moveTo(-r, -r * 0.25); ctx.lineTo(r, -r * 0.25); ctx.stroke();
      ctx.restore(); return true;
    }
    return false;   // everything else uses the standard art
  }

  /* ---------------- the kid runner: smooth run cycle ----------------
     One continuous phase drives everything with smooth curves (no snapping):
     thigh swing sin(φ), knee fold peaks on the back-kick, opposite arm swing with a 90° elbow,
     a double-frequency body bob, a little side sway and shoulder counter-rotation. */
  const KID = (() => {
    const SKIN = '#d9a06f', SKIN_D = '#b97e52', HAIR = '#1b1716', SHIRT = '#e4553d', SHIRT_D = '#b83b28', SHORTS = '#26344f', PACK = '#f2b52b', PACK_D = '#c98d12', SOCK = '#f5f5f2', SHOE = '#20263a';
    const P = { run: 0, tuck: 0, duck: 0, up: 0 };
    function limb(c, x0, y0, x1, y1, w0, w1, col) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      c.fillStyle = col; c.beginPath(); c.moveTo(x0 + nx * w0, y0 + ny * w0); c.lineTo(x1 + nx * w1, y1 + ny * w1); c.lineTo(x1 - nx * w1, y1 - ny * w1); c.lineTo(x0 - nx * w0, y0 - ny * w0); c.fill();
      c.beginPath(); c.arc(x0, y0, w0, 0, 7); c.fill(); c.beginPath(); c.arc(x1, y1, w1, 0, 7); c.fill();
    }
    // painted sprite sheet: 4×2 cells — run 1-4 (mirrored for the other leg), jump, duck, slide/fall, idle.
    // tools/prep_negros_art.py puts every frame on one ground line; art.json gives a cell's height in world units.
    function drawSheet(c, px, gy, u, S, img) {
      const R = META.runner || { cols: 4, rows: 2, h: 1.05, foot: 0 }, cw = img.naturalWidth / R.cols, ch = img.naturalHeight / R.rows;
      let f, flip = false;
      if (S.lose || S.hitT > 0.25) f = 6;                 // stumble on a hit / game over
      else if (S.air || S.smash) f = 4;
      else if (S.duck) f = 5;
      else if (S.mode !== 'run' || S.run < 0.05) f = 7;
      else { const t = ((S.phase * 1.15) / (Math.PI * 2)) % 1, k = Math.floor(((t + 1) % 1) * 8); f = k % 4; flip = k >= 4; }
      // camera play: the same painted kid copies your pose. Both hands up = arms-up frame; one hand higher (arm pumps) = the
      // running frame whose arm swing matches; leaning tilts him. (arms[0] is your left arm, which is on his left from behind.)
      const L = S.live;
      if (L && L.arms && !(S.lose || S.hitT > 0.25) && !S.air && !S.duck) {
        const a0 = L.arms[0], a1 = L.arms[1], up = (a) => a && a.hy < -0.1;
        if (up(a0) && up(a1)) { f = 4; flip = false; }
        else if (a0 && a1 && Math.abs(a0.hy - a1.hy) > 0.1) { f = a0.hy < a1.hy ? 2 : 0; flip = false; }
      }
      const hU = R.h * u, wU = hU * cw / ch, lift = S.jy * u;
      c.fillStyle = `rgba(20,15,10,${0.3 * (1 - Math.min(0.6, S.jy * 0.6))})`; c.beginPath(); c.ellipse(px, gy, u * 0.24 * (1 - Math.min(0.5, S.jy * 0.4)), u * 0.06, 0, 0, 7); c.fill();
      c.save(); c.translate(px, gy - lift); if (S.blink) c.globalAlpha = 0.45;
      c.rotate(Math.max(-0.3, Math.min(0.3, S.lean * 0.25)) + (S.live && S.live.tilt ? S.live.tilt * 0.8 : 0)); if (flip) c.scale(-1, 1);
      c.drawImage(img, (f % R.cols) * cw, Math.floor(f / R.cols) * ch, cw, ch, -wU / 2, -hU * (1 - (R.foot || 0)), wU, hU);
      if (S.outfit && S.outfit !== 'none') { const hd = headOf(img, f, R, cw, ch); if (hd) outfit(c, S.outfit, -wU / 2 + hd.x * wU, -hU * (1 - (R.foot || 0)) + hd.top * hU, hd.w * wU, S); }
      c.restore();
    }
    // where the head is in each sprite cell (top of the hair, centre, width), measured once from the picture itself
    const HEADS = {};
    function headOf(img, f, R, cw, ch) {
      if (HEADS[f] !== undefined) return HEADS[f];
      try {
        const W = 64, H = Math.round(64 * ch / cw), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const x = cv.getContext('2d'); x.drawImage(img, (f % R.cols) * cw, Math.floor(f / R.cols) * ch, cw, ch, 0, 0, W, H);
        const d = x.getImageData(0, 0, W, H).data, a = (i, j) => d[(j * W + i) * 4 + 3];
        // the head is the topmost thing in the middle of the body (raised hands are off to the sides)
        let sx = 0, n = 0; for (let j = Math.round(H * 0.3); j < H; j++) for (let i = 0; i < W; i++) if (a(i, j) > 140) { sx += i; n++; }
        const mid = n ? Math.round(sx / n) : W >> 1, band = Math.round(W * 0.13);
        let top = -1; for (let j = 0; j < H && top < 0; j++) for (let i = mid - band; i <= mid + band; i++) if (i >= 0 && i < W && a(i, j) > 140) { top = j; break; }
        if (top < 0) return (HEADS[f] = null);
        const row = Math.min(H - 1, top + Math.round(H * 0.07)); let c0 = mid; for (let i = mid - band; i <= mid + band; i++) if (a(i, row) > 140) { c0 = i; break; }
        let L = c0, Rr = c0; while (L > 0 && a(L - 1, row) > 140) L--; while (Rr < W - 1 && a(Rr + 1, row) > 140) Rr++;
        return (HEADS[f] = Rr > L ? { top: top / H, x: (L + Rr + 1) / 2 / W, w: (Rr - L + 1) / W } : null);
      } catch (e) { return (HEADS[f] = null); }
    }
    // the outfits (seen from behind): salakot, MassKara feather crown, carabao horns, golden crown
    function outfit(c, id, hx, hy, hw, S) {
      if (id === 'salakot') {
        const by = hy + hw * 0.38, ay = hy - hw * 0.42, bw = hw * 1.15;
        c.fillStyle = '#c9a265'; c.beginPath(); c.moveTo(hx - bw, by); c.lineTo(hx, ay); c.lineTo(hx + bw, by); c.quadraticCurveTo(hx, by + hw * 0.22, hx - bw, by); c.fill();
        c.strokeStyle = 'rgba(110,72,30,.55)'; c.lineWidth = Math.max(1, hw * 0.04);
        for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(hx, ay); c.lineTo(hx + bw * i / 3.3, by + hw * 0.08 * (1 - Math.abs(i) / 3)); c.stroke(); }
        c.fillStyle = '#8a5a2b'; c.beginPath(); c.arc(hx, ay + hw * 0.04, hw * 0.08, 0, 7); c.fill();
      } else if (id === 'masskara') {
        const cx = hx, cy = hy + hw * 0.32, cols = ['#e8473f', '#ff9a1f', '#ffd23f', '#2fd99e', '#18a9e0', '#8a5cf6', '#ff5fa2'];
        for (let i = 0; i < 9; i++) { const ang = -Math.PI / 2 + (i - 4) * 0.27, L = hw * (0.75 + (i % 2) * 0.15);
          c.save(); c.translate(cx, cy); c.rotate(ang + Math.PI / 2); c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(0, -L * 0.55, hw * 0.1, L * 0.55, 0, 0, 7); c.fill();
          c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(0, -L * 0.6, hw * 0.025, L * 0.4, 0, 0, 7); c.fill(); c.restore(); }
        c.strokeStyle = '#f2c230'; c.lineWidth = hw * 0.12; c.beginPath(); c.arc(cx, cy + hw * 0.05, hw * 0.47, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
        c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const ang = Math.PI * (1.15 + i * 0.17); c.beginPath(); c.arc(cx + Math.cos(ang) * hw * 0.47, cy + hw * 0.05 + Math.sin(ang) * hw * 0.47, hw * 0.035, 0, 7); c.fill(); }
      } else if (id === 'horns') {
        for (const sd of [-1, 1]) {
          const x0 = hx + sd * hw * 0.38, y0 = hy + hw * 0.28;
          const horn = (w, col) => { c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + sd * hw * 0.32, y0 - hw * 0.02, x0 + sd * hw * 0.3, y0 - hw * 0.34); c.stroke(); };
          horn(hw * 0.17, '#f4efe2'); horn(hw * 0.12, '#8b8f98');                       // light outline so they read against the road
          c.fillStyle = '#efe8d6'; c.beginPath(); c.arc(x0 + sd * hw * 0.3, y0 - hw * 0.34, hw * 0.05, 0, 7); c.fill();
        }
        c.strokeStyle = '#8a5a2b'; c.lineWidth = hw * 0.09; c.beginPath(); c.arc(hx, hy + hw * 0.42, hw * 0.44, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      } else if (id === 'crown') {
        const w = hw * 0.85, by = hy + hw * 0.3, ty = by - hw * 0.4;
        c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(hx - w / 2, by);
        for (let i = 0; i <= 4; i++) { const x = hx - w / 2 + w * i / 4; c.lineTo(x, i % 2 ? ty + hw * 0.12 : ty); if (i < 4) c.lineTo(x + w / 8, ty + hw * 0.22); }
        c.lineTo(hx + w / 2, by); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(hx - w / 2, by - hw * 0.1, w, hw * 0.04);
        for (const [fx, col] of [[-0.3, '#e8473f'], [0, '#18a9e0'], [0.3, '#2fd99e']]) { c.fillStyle = col; c.beginPath(); c.arc(hx + fx * w, by - hw * 0.06, hw * 0.05, 0, 7); c.fill(); }
        if (!S.reduced) { c.fillStyle = 'rgba(255,240,170,.8)'; const tw = (S.time * 3) % 1; c.beginPath(); c.arc(hx + w * (tw - 0.5), ty + hw * 0.05, hw * 0.03 * (1 - tw), 0, 7); c.fill(); }
      }
    }
    function draw(c, px, gy, u, S) {
      if (ART.runner_sheet) return drawSheet(c, px, gy, u, S, ART.runner_sheet);   // the painted kid always (camera play too); the drawn one is only a fallback while the art loads
      const dt = Math.min(0.05, S.dt || 0.016), e = (k, t, r) => { P[k] += (t - P[k]) * Math.min(1, dt * r); };
      e('run', S.mode === 'run' ? Math.min(1.25, 0.35 + S.run) : 0, 6);
      e('tuck', S.air ? 1 : 0, 18); e('duck', S.duck && !S.air ? 1 : 0, 20); e('up', S.smash ? 1 : 0, 20);
      const φ = S.phase * 1.15, run = P.run * (1 - P.duck * 0.7), sw = Math.sin(φ), cw = Math.cos(φ);
      const bob = (1 - Math.abs(Math.cos(φ))) * 0.045 * run, sway = sw * 0.02 * run;
      const lift = S.jy * u;
      c.fillStyle = `rgba(20,15,10,${0.3 * (1 - Math.min(0.6, S.jy * 0.6))})`; c.beginPath(); c.ellipse(px, gy, u * 0.24 * (1 - Math.min(0.5, S.jy * 0.4)), u * 0.06, 0, 0, 7); c.fill();
      c.save(); c.translate(px + sway * u, gy - lift - bob * u); if (S.blink) c.globalAlpha = 0.45;
      c.rotate(Math.max(-0.3, Math.min(0.3, S.lean * 0.25)) + (S.live && S.live.tilt || 0));
      // legs: sagittal angles projected (seen from behind, a forward thigh rises, a back-kick shows the sole)
      const Lt = 0.2, Ls = 0.2, legs = [];
      for (const s of [-1, 1]) {
        const ph = φ + (s < 0 ? 0 : Math.PI), thigh = Math.sin(ph) * 0.62 * run, kneeFold = (0.15 + 1.15 * Math.max(0, -Math.cos(ph - 0.35)) ** 1.6) * run;
        const tp = thigh * (1 - P.tuck) + 1.25 * P.tuck + 1.45 * P.duck, kb = kneeFold * (1 - P.tuck) + 1.9 * P.tuck + 1.45 * P.duck;
        const kneeDy = Lt * Math.cos(tp), footDy = kneeDy + Ls * Math.cos(tp - kb), sole = Math.max(0, Math.min(1, -Math.sin(tp - kb) * 1.4));
        legs.push({ s, kneeDy, footDy, sole, splay: 0.03 + 0.12 * P.duck });
      }
      const hipY = -(0.05 + Math.max(legs[0].footDy, legs[1].footDy)) * u;
      for (const L of legs) {
        const hx = L.s * 0.075 * u, kx = hx + L.s * L.splay * 0.6 * u, fx = hx + L.s * L.splay * u, ky = hipY + L.kneeDy * u, fy = hipY + L.footDy * u;
        limb(c, hx, hipY, kx, ky, u * 0.05, u * 0.042, SKIN_D); limb(c, kx, ky, fx, fy - u * 0.03, u * 0.042, u * 0.034, SKIN);
        c.fillStyle = SOCK; c.beginPath(); c.roundRect(fx - u * 0.038, fy - u * 0.07, u * 0.076, u * 0.05, u * 0.015); c.fill();
        const sh = u * (0.06 + 0.04 * L.sole);
        c.fillStyle = SHOE; c.beginPath(); c.roundRect(fx - u * 0.06, fy - u * 0.035, u * 0.12, u * 0.07, u * 0.03); c.fill();
        c.fillStyle = '#f2f2ee'; c.beginPath(); c.roundRect(fx - u * 0.062, fy + u * 0.02 - sh * 0.35, u * 0.124, sh * 0.6, u * 0.02); c.fill();
      }
      // shorts
      c.fillStyle = SHORTS;
      for (const L of legs) { const hx = L.s * 0.075 * u; limb(c, hx, hipY - u * 0.02, hx + L.s * 0.02 * u, hipY + u * 0.09 * (1 - P.duck * 0.4), u * 0.07, u * 0.068, SHORTS); }
      c.beginPath(); c.roundRect(-u * 0.14, hipY - u * 0.08, u * 0.28, u * 0.1, u * 0.03); c.fill();
      // torso (short sleeves), with shoulder counter-rotation
      const torso = (0.27 - 0.1 * P.duck) * u, shY = hipY - torso, twist = sw * 0.012 * run * u;
      // arms: opposite to legs, elbows ~90°, hands in loose fists
      const arms = [];
      for (const s of [-1, 1]) {
        const ph = φ + (s < 0 ? Math.PI : 0), swing = Math.sin(ph) * run;   // left arm with right leg
        const live = S.live && S.live.arms ? S.live.arms[s < 0 ? 0 : 1] : null;
        const sx = s * 0.15 * u + twist * s, sy = shY + u * 0.035;
        let ex, ey, hx, hy;
        if (live) { ex = sx + live.ex * u; ey = sy + live.ey * u; hx = sx + live.hx * u; hy = sy + live.hy * u; }
        else if (P.up > 0.05) { const k = P.up; ex = sx + s * 0.06 * u; ey = sy - 0.13 * u * k + 0.12 * u * (1 - k); hx = sx + s * 0.04 * u; hy = sy - 0.28 * u * k + 0.24 * u * (1 - k); }
        else {
          const outw = s * (0.035 + 0.06 * P.duck + 0.05 * P.tuck);
          ex = sx + outw * u; ey = sy + (0.13 - 0.04 * swing) * u;                    // elbow swings back/up as the hand comes forward
          hx = ex - s * 0.02 * u; hy = ey + (0.02 + 0.1 * (1 - Math.abs(swing)) * 0.6 - 0.07 * swing) * u;
        }
        arms.push({ s, sx, sy, ex, ey, hx, hy, front: swing > 0.15 && !live && P.up < 0.5 });
      }
      const drawArm = (A) => { limb(c, A.sx, A.sy, A.ex, A.ey, u * 0.045, u * 0.036, SKIN); limb(c, A.ex, A.ey, A.hx, A.hy, u * 0.036, u * 0.032, SKIN); c.fillStyle = SKIN_D; c.beginPath(); c.arc(A.hx, A.hy, u * 0.038, 0, 7); c.fill(); c.fillStyle = SHIRT; c.beginPath(); c.arc(A.sx, A.sy, u * 0.055, 0, 7); c.fill(); };
      for (const A of arms) if (A.front) drawArm(A);    // a forward-swung arm is beyond the body: drawn first, the torso covers it
      const tg = c.createLinearGradient(-u * 0.16, 0, u * 0.16, 0); tg.addColorStop(0, SHIRT); tg.addColorStop(1, SHIRT_D);
      c.fillStyle = tg; c.beginPath(); c.moveTo(-u * 0.13, hipY - u * 0.03); c.quadraticCurveTo(-u * 0.17, shY + torso * 0.4, -u * 0.165 + twist, shY + u * 0.03); c.quadraticCurveTo(-u * 0.12, shY - u * 0.025, 0, shY - u * 0.03); c.quadraticCurveTo(u * 0.12, shY - u * 0.025, u * 0.165 + twist, shY + u * 0.03); c.quadraticCurveTo(u * 0.17, shY + torso * 0.4, u * 0.13, hipY - u * 0.03); c.fill();
      // yellow backpack with straps, flap, pocket and handle
      const bw = u * 0.24, bh = torso * 0.82, bx = -bw / 2, by = shY + u * 0.02 + Math.cos(φ * 2) * u * 0.006 * run;
      c.fillStyle = '#3a2f22'; for (const s of [-1, 1]) c.fillRect(s * u * 0.09 - u * 0.016, shY - u * 0.01, u * 0.032, u * 0.07);
      c.fillStyle = PACK_D; c.beginPath(); c.roundRect(bx - u * 0.006, by + u * 0.008, bw + u * 0.012, bh, u * 0.05); c.fill();
      const pg = c.createLinearGradient(bx, 0, bx + bw, 0); pg.addColorStop(0, '#ffd257'); pg.addColorStop(1, PACK);
      c.fillStyle = pg; c.beginPath(); c.roundRect(bx, by, bw, bh, u * 0.05); c.fill();
      c.fillStyle = PACK_D; c.beginPath(); c.roundRect(bx + u * 0.01, by + u * 0.005, bw - u * 0.02, bh * 0.36, [u * 0.045, u * 0.045, u * 0.02, u * 0.02]); c.fill();
      c.fillStyle = '#ffd96e'; c.beginPath(); c.roundRect(bx + bw * 0.22, by + bh * 0.52, bw * 0.56, bh * 0.34, u * 0.02); c.fill();
      c.strokeStyle = PACK_D; c.lineWidth = Math.max(1, u * 0.006); c.stroke();
      c.fillStyle = '#8a6a2a'; for (const s of [-1, 1]) c.fillRect(s * bw * 0.22 - u * 0.008, by + bh * 0.3, u * 0.016, bh * 0.14);
      c.strokeStyle = '#7a5a20'; c.lineWidth = u * 0.012; c.beginPath(); c.arc(0, by, u * 0.03, Math.PI, 0); c.stroke();
      for (const A of arms) if (!A.front) drawArm(A);
      // head from behind: big round head, short spiky black hair, ears
      const headY = shY - u * 0.13 + u * 0.06 * P.duck, hr = u * 0.135, hdx = S.live && S.live.head ? S.live.head.x * u : 0, hdy = S.live && S.live.head ? S.live.head.y * u : 0;
      c.save(); c.translate(hdx, hdy);
      c.fillStyle = SKIN_D; c.fillRect(-u * 0.035, shY - u * 0.05, u * 0.07, u * 0.06);
      c.fillStyle = SKIN; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * hr * 0.97, headY + hr * 0.1, hr * 0.17, hr * 0.24, 0, 0, 7); c.fill(); }
      c.fillStyle = HAIR; c.beginPath(); c.ellipse(0, headY, hr, hr * 1.02, 0, 0, 7); c.fill();
      c.beginPath(); for (let k = -4; k <= 4; k++) { const a = -Math.PI / 2 + k * 0.32, r1 = hr * 0.98, r2 = hr * (1.12 + (k % 2 ? 0.08 : 0)); c.moveTo(Math.cos(a - 0.12) * r1, headY + Math.sin(a - 0.12) * r1); c.lineTo(Math.cos(a) * r2, headY + Math.sin(a) * r2); c.lineTo(Math.cos(a + 0.12) * r1, headY + Math.sin(a + 0.12) * r1); } c.fill();
      c.fillStyle = 'rgba(120,110,120,.35)'; c.beginPath(); c.ellipse(-hr * 0.3, headY - hr * 0.45, hr * 0.35, hr * 0.15, -0.4, 0, 7); c.fill();
      c.fillStyle = SKIN; c.beginPath(); c.ellipse(0, headY + hr * 0.92, hr * 0.42, hr * 0.12, 0, 0, Math.PI); c.fill();
      c.restore();
      c.restore();
    }
    return { draw, pose: P };
  })();

  // a row of young rice across a flooded paddy (one image per row: every seedling of a row is at the same depth)
  function paddyRow(v) {
    return sprite('paddy' + v, 12.6, 0.42, (c) => {
      const R = rng(900 + v * 17);
      for (let x = -6.2; x < 6.2; x += 0.24 + R() * 0.08) {
        const h = 0.22 + R() * 0.14, xx = x + (R() - 0.5) * 0.06;
        c.strokeStyle = 'rgba(40,90,60,.25)'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx, h * 0.35); c.stroke();   // reflection
        for (let k = -2; k <= 2; k++) { c.strokeStyle = k % 2 ? '#5aa62c' : '#7cc63c'; c.lineWidth = 0.022; c.beginPath(); c.moveTo(xx, 0); c.quadraticCurveTo(xx + k * 0.02, -h * 0.6, xx + k * 0.055, -h * (0.85 + R() * 0.15)); c.stroke(); }
      }
    });
  }
  // helpers for the Negros Heritage Run: a shade tree anywhere, a leafy cluster (low branch), image lookup
  const tree = (p, scale = 1, flip = false) => blit(artSprite('shade_tree', 3.6) || shadeTree(), p, scale, flip);
  function leaves(p, wU) {
    const im = ART.shade_tree, w = wU * p.u;
    if (im) { const sh = im.naturalHeight * 0.5; ctx.drawImage(im, 0, 0, im.naturalWidth, sh, p.x - w / 2, p.y - w * sh / im.naturalWidth * 0.55, w, w * sh / im.naturalWidth); return; }
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#3f8a34' : '#5aa63f'; ctx.beginPath(); ctx.ellipse(p.x + (hash(i) - 0.5) * w * 0.8, p.y + (hash(i + 9) - 0.5) * w * 0.25, w * 0.22, w * 0.13, 0, 0, 7); ctx.fill(); }
  }
  return { drawSky, drawGround, sceneryItems, drawObstacle, KID, ART, _spr: SPR, load, BASE, img: (k) => ART[k] || null, tree, leaves, skyInfo, paddyRow, blit, flush };
})();
