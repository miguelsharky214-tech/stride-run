/* ================================================================
   STRIDE RUN — PHILIPPINE ADVENTURES · Mount Kanlaon world
   Pasted into the game script by build.py (shares its scope:
   ctx, W, H, HZ, PY, LU, CX, camX, project(), g, state, player, me…)
   Everything here is drawing only: no gameplay rules live in this file.
   ================================================================ */
const KANLAON = (() => {
  /* ---------- helpers ---------- */
  const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const shade = (h, t) => (t < 0 ? mix(h, '#000000', -t) : mix(h, '#ffffff', t));
  const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
  const rrect = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
  const FONT = "'Nunito', 'Segoe UI', sans-serif", DISPLAY = "'Lilita One', 'Arial Black', sans-serif";
  let MIR = false;
  const T = (c, str, x, y) => { if (!MIR) return c.fillText(str, x, y); c.save(); c.translate(x, y); c.scale(-1, 1); c.fillText(str, 0, 0); c.restore(); };
  const LOGO = (c, x, y, w, h) => { if (!MIR) return c.drawImage(logo, x, y, w, h); c.save(); c.translate(x + w / 2, 0); c.scale(-1, 1); c.drawImage(logo, -w / 2, y, w, h); c.restore(); };

  /* ---------- iWarehouse logo (official asset, used unmodified on white) ---------- */
  const logo = new Image(); let logoReady = false;
  logo.onload = () => { logoReady = true; for (const k in SPR) if (k.startsWith('iw')) delete SPR[k]; };
  logo.src = '@@ASSET:iwarehouse-logo.png@@';
  const LOGO_AR = 640 / 114;

  /* ---------- sprite cache: art is drawn once in "lane units", then blitted ---------- */
  const SPR = {};
  let RES = 200;                          // pixels per unit in the cache (set by quality)
  function setRes(r) { if (r !== RES) { RES = r; for (const k in SPR) delete SPR[k]; } }
  function sprite(key, wU, hU, draw) {
    let s = SPR[key];
    if (s) return s;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(wU * RES); cv.height = Math.ceil(hU * RES);
    const c = cv.getContext('2d');
    c.translate(cv.width / 2, cv.height - 1); c.scale(RES, RES);
    c.lineJoin = 'round'; c.lineCap = 'round';
    draw(c);
    return (SPR[key] = { cv, wU, hU });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const k in SPR) delete SPR[k]; bgKey = ''; });
  function blit(sp, p, scale = 1, flip = false, rot = 0, alpha = 1) {
    const w = sp.wU * p.u * scale, h = sp.hU * p.u * scale;
    if (w < 1 || h < 1) return;
    if (alpha < 1) ctx.globalAlpha = alpha;
    if (!flip && !rot) ctx.drawImage(sp.cv, p.x - w / 2, p.y - h, w, h);
    else { ctx.save(); ctx.translate(p.x, p.y); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1); ctx.drawImage(sp.cv, -w / 2, -h, w, h); ctx.restore(); }
    if (alpha < 1) ctx.globalAlpha = 1;
  }

  /* ================================================================
     ART — every function draws with origin at the bottom-centre,
     x to the right, y negative upward, 1 unit = 1 lane width.
     ================================================================ */
  function artCoconut(c, v) {
    const r = rng(101 + v * 17), Ht = 2.15 + r() * 0.55, lean = (v % 2 ? -1 : 1) * (0.12 + r() * 0.16);
    const B = (t) => { const p1x = lean * Ht * 0.08, p1y = -Ht * 0.5, p2x = lean * Ht, p2y = -Ht; return [2 * (1 - t) * t * p1x + t * t * p2x, 2 * (1 - t) * t * p1y + t * t * p2y]; };
    const N = 28, L = [], R = [];
    for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = B(t), w = 0.07 * (1 - t * 0.42) + (t < 0.08 ? (0.08 - t) * 0.9 : 0); L.push([x - w, y]); R.unshift([x + w, y]); }
    const gr = c.createLinearGradient(-0.12, 0, 0.12, 0); gr.addColorStop(0, '#c4a173'); gr.addColorStop(0.45, '#9a7a52'); gr.addColorStop(1, '#5c4530');
    c.fillStyle = gr; poly(c, L.concat(R)); c.fill();
    c.strokeStyle = 'rgba(62,42,26,.38)'; c.lineWidth = 0.009;
    for (let i = 2; i < N; i += 1.4) { const t = i / N, [x, y] = B(t), w = 0.07 * (1 - t * 0.42); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 0.018, x + w, y - 0.004); c.stroke(); }
    const [tx, ty] = B(1);
    const frond = (a, len, col, light) => {
      const dx = Math.cos(a), dy = Math.sin(a);
      const ex = tx + dx * len, ey = ty + dy * len * 0.55 + len * (0.32 + 0.22 * Math.abs(dx));
      const mx = tx + dx * len * 0.55, my = ty + dy * len * 0.45 - 0.12;
      const Q = (t) => [(1 - t) * (1 - t) * tx + 2 * (1 - t) * t * mx + t * t * ex, (1 - t) * (1 - t) * ty + 2 * (1 - t) * t * my + t * t * ey];
      c.lineWidth = 0.022; c.strokeStyle = shade(col, -0.25); c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      for (let j = 1; j <= 18; j++) {
        const t = j / 19, [x, y] = Q(t), [x2, y2] = Q(Math.min(1, t + 0.02));
        const ang = Math.atan2(y2 - y, x2 - x), ll = 0.05 + 0.3 * Math.sin(Math.PI * t) * (0.85 + r() * 0.3);
        for (const sgn of [-1, 1]) {
          const la = ang + sgn * 1.15 + 0.35;
          c.strokeStyle = r() < 0.25 ? light : col; c.lineWidth = 0.028 * (1 - t * 0.5);
          c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(la) * ll * 0.6, y + Math.sin(la) * ll * 0.6 - 0.01, x + Math.cos(la) * ll, y + Math.sin(la) * ll + ll * 0.35); c.stroke();
        }
      }
    };
    const n = 9;
    for (let k = 0; k < n; k++) { const a = Math.PI + (k / (n - 1)) * Math.PI + (r() - 0.5) * 0.25; if (k % 2) frond(a, 0.75 + r() * 0.3, '#2f6d30', '#4c8f3c'); }
    c.fillStyle = '#6c8a2c'; for (let i = 0; i < 5; i++) { ell(c, tx + (r() - 0.5) * 0.16, ty + 0.05 + r() * 0.06, 0.055, 0.06); c.fill(); }
    c.fillStyle = '#8a6a33'; ell(c, tx + 0.04, ty + 0.08, 0.05, 0.055); c.fill();
    for (let k = 0; k < n; k++) { const a = Math.PI + (k / (n - 1)) * Math.PI + (r() - 0.5) * 0.25; if (!(k % 2)) frond(a, 0.85 + r() * 0.3, '#3f8a37', '#7cbf4e'); }
    frond(Math.PI * 1.5 + 0.2, 0.5, '#4a9640', '#86c957');
  }

  function artBanana(c, v) {
    const r = rng(211 + v * 13), stems = 2 + (v % 2);
    for (let s = 0; s < stems; s++) {
      const x = (s - (stems - 1) / 2) * 0.12, h = 0.85 + r() * 0.3;
      const gr = c.createLinearGradient(x - 0.05, 0, x + 0.05, 0); gr.addColorStop(0, '#8fae4a'); gr.addColorStop(1, '#5d7a32');
      c.fillStyle = gr; poly(c, [[x - 0.055, 0], [x - 0.035, -h], [x + 0.035, -h], [x + 0.055, 0]]); c.fill();
      c.strokeStyle = 'rgba(70,60,30,.35)'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(x - 0.02, -0.05); c.lineTo(x - 0.015, -h + 0.05); c.stroke();
    }
    const top = -1.05;
    const leaf = (a, len, wid, col, dry) => {
      const dx = Math.cos(a), dy = Math.sin(a), bx = 0, by = top;
      const ex = bx + dx * len, ey = by + dy * len * 0.7 + len * 0.45 * Math.abs(dx);
      const mx = bx + dx * len * 0.5, my = by + dy * len * 0.55 - 0.18;
      const nx = -dy, ny = dx;
      c.fillStyle = col; c.beginPath(); c.moveTo(bx, by);
      c.quadraticCurveTo(mx + nx * wid, my + ny * wid, ex, ey); c.quadraticCurveTo(mx - nx * wid, my - ny * wid, bx, by); c.fill();
      c.strokeStyle = dry ? '#c9a45a' : '#b9df7a'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.save(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 0.012;
      for (let i = 0; i < 4; i++) { const t = 0.35 + r() * 0.55, px = (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * mx + t * t * ex, py = (1 - t) * (1 - t) * by + 2 * (1 - t) * t * my + t * t * ey, sg = r() < 0.5 ? 1 : -1; c.beginPath(); c.moveTo(px + nx * 0.01 * sg, py + ny * 0.01 * sg); c.lineTo(px + nx * wid * 0.9 * sg, py + ny * wid * 0.9 * sg + 0.02); c.stroke(); }
      c.restore();
    };
    leaf(Math.PI * 0.62, 0.55, 0.1, '#a8894a', true);
    const cols = ['#3f8a2f', '#4f9d38', '#5fae3f', '#47942f'];
    for (let i = 0; i < 7; i++) { const a = Math.PI + 0.15 + (i / 6) * (Math.PI - 0.3) + (r() - 0.5) * 0.2; leaf(a, 0.7 + r() * 0.35, 0.13 + r() * 0.04, cols[i % 4], false); }
    if (v !== 2) {
      c.strokeStyle = '#6b7a35'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(0.02, top + 0.05); c.quadraticCurveTo(0.16, top + 0.12, 0.17, top + 0.38); c.stroke();
      for (let row = 0; row < 4; row++) for (let f = 0; f < 4; f++) {
        c.fillStyle = row < 2 ? '#a9bd3e' : '#d6c64a'; ell(c, 0.1 + f * 0.035, top + 0.16 + row * 0.055, 0.016, 0.034, 0.5); c.fill();
      }
      c.fillStyle = '#7a2f4f'; ell(c, 0.17, top + 0.43, 0.035, 0.055); c.fill();
    }
  }

  function artMango(c, v) {
    const r = rng(307 + v * 29);
    c.strokeStyle = '#5e4130'; c.lineCap = 'round';
    c.lineWidth = 0.12; c.beginPath(); c.moveTo(0, 0); c.lineTo(0.02, -0.75); c.stroke();
    c.lineWidth = 0.06; c.beginPath(); c.moveTo(0.02, -0.6); c.lineTo(-0.3, -1.0); c.moveTo(0.02, -0.65); c.lineTo(0.32, -1.05); c.moveTo(0.02, -0.75); c.lineTo(0.05, -1.2); c.stroke();
    const blobs = [];
    for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.55; blobs.push([Math.cos(a) * d * 1.15, -1.35 + Math.sin(a) * d * 0.62, 0.22 + r() * 0.18]); }
    blobs.sort((a, b) => a[1] - b[1]);
    for (const [x, y, rr] of blobs) { c.fillStyle = '#2b5f2c'; ell(c, x, y + 0.03, rr, rr * 0.88); c.fill(); }
    for (const [x, y, rr] of blobs) { c.fillStyle = '#3c7d35'; ell(c, x - 0.02, y, rr * 0.86, rr * 0.76); c.fill(); }
    for (const [x, y, rr] of blobs) if (y < -1.25) { c.fillStyle = '#58a044'; ell(c, x - 0.06, y - 0.05, rr * 0.5, rr * 0.4); c.fill(); }
    c.fillStyle = 'rgba(140,200,90,.5)'; for (let i = 0; i < 60; i++) { ell(c, (r() - 0.5) * 1.3, -1.35 + (r() - 0.6) * 0.75, 0.03, 0.012, r() * 3); c.fill(); }
    if (v !== 1) for (let i = 0; i < 6; i++) { const x = (r() - 0.5) * 0.9, y = -1.05 + r() * 0.18; c.fillStyle = '#f2b134'; ell(c, x, y, 0.045, 0.06, 0.3); c.fill(); c.fillStyle = 'rgba(255,240,180,.7)'; ell(c, x - 0.012, y - 0.02, 0.012, 0.018); c.fill(); }
  }

  function artCane(c, v) {
    const r = rng(401 + v * 31), n = 9 + v;
    for (let i = 0; i < n; i++) {
      const bx = (r() - 0.5) * 0.4, h = 1.15 + r() * 0.5, tip = bx + (r() - 0.5) * 0.25;
      const stalk = r() < 0.25 ? '#9a6a52' : r() < 0.5 ? '#a8a24a' : '#93b247';
      c.strokeStyle = stalk; c.lineWidth = 0.026; c.beginPath(); c.moveTo(bx, 0); c.quadraticCurveTo(bx, -h * 0.5, tip, -h * 0.72); c.stroke();
      c.strokeStyle = 'rgba(60,70,25,.25)'; c.lineWidth = 0.028; for (let k = 0.14; k < h * 0.65; k += 0.15) { const t = k / h, x = bx + (tip - bx) * t * t; c.beginPath(); c.moveTo(x - 0.014, -k); c.lineTo(x + 0.014, -k); c.stroke(); }
      for (let l = 0; l < 6; l++) {
        const t = 0.45 + l * 0.08, x = bx + (tip - bx) * t * t, y = -h * t, side = r() < 0.5 ? -1 : 1, len = 0.4 + r() * 0.35;
        c.strokeStyle = r() < 0.5 ? '#6ea43b' : r() < 0.5 ? '#8ec153' : '#a9cc5e'; c.lineWidth = 0.018;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + side * len * 0.6, y - len * 0.45, x + side * len, y + len * 0.15); c.stroke();
      }
      if (v === 2 && i % 3 === 0) { c.strokeStyle = 'rgba(245,238,225,.9)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(tip, -h); c.quadraticCurveTo(tip + 0.05, -h - 0.15, tip + 0.02, -h - 0.28); c.stroke(); }
    }
  }

  function artKubo(c, v) {
    const r = rng(503 + v * 7), wall = ['#dcbb7c', '#d3ad6c', '#e2c48a'][v % 3];
    c.fillStyle = '#9c7a48'; for (const x of [-0.5, -0.17, 0.17, 0.5]) { c.fillRect(x - 0.03, -0.36, 0.06, 0.36); }
    c.fillStyle = '#7d5d34'; c.fillRect(-0.6, -0.4, 1.2, 0.06);
    c.fillStyle = wall; c.fillRect(-0.56, -0.98, 1.12, 0.58);
    c.save(); c.beginPath(); c.rect(-0.56, -0.98, 1.12, 0.58); c.clip(); c.strokeStyle = 'rgba(150,110,60,.45)'; c.lineWidth = 0.012;
    for (let x = -1.2; x < 1.2; x += 0.06) { c.beginPath(); c.moveTo(x, -0.4); c.lineTo(x + 0.6, -1.0); c.stroke(); c.beginPath(); c.moveTo(x, -1.0); c.lineTo(x + 0.6, -0.4); c.stroke(); }
    c.restore();
    c.fillStyle = '#8a6a3c'; for (const x of [-0.56, 0.53]) c.fillRect(x, -0.98, 0.03, 0.58);
    const wx = v === 1 ? -0.3 : 0.12;
    c.fillStyle = '#4a321e'; c.fillRect(wx - 0.18, -0.86, 0.36, 0.26);
    c.fillStyle = '#c99d55'; poly(c, [[wx - 0.2, -0.86], [wx + 0.2, -0.86], [wx + 0.26, -1.0], [wx - 0.14, -1.0]]); c.fill();
    c.strokeStyle = '#7d5d34'; c.lineWidth = 0.015; c.beginPath(); c.moveTo(wx + 0.16, -0.62); c.lineTo(wx + 0.24, -0.98); c.stroke();
    const dx = v === 1 ? 0.25 : -0.32;
    c.fillStyle = '#5b3d22'; c.fillRect(dx - 0.11, -0.86, 0.22, 0.45);
    c.strokeStyle = '#8a6a3c'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(dx - 0.09, -0.4); c.lineTo(dx - 0.13, 0); c.moveTo(dx + 0.09, -0.4); c.lineTo(dx + 0.13, 0); c.stroke();
    c.lineWidth = 0.015; for (let k = 0.08; k < 0.4; k += 0.1) { c.beginPath(); c.moveTo(dx - 0.1 - k * 0.08, -k); c.lineTo(dx + 0.1 + k * 0.08, -k); c.stroke(); }
    const roof = [[-0.86, -0.9], [0, -1.62], [0.86, -0.9]];
    const gr = c.createLinearGradient(0, -1.62, 0, -0.9); gr.addColorStop(0, '#b38a47'); gr.addColorStop(1, '#d4ab62');
    c.fillStyle = gr; poly(c, roof); c.fill();
    c.strokeStyle = 'rgba(120,85,40,.55)'; c.lineWidth = 0.014;
    for (let k = 0; k < 7; k++) { const t = 0.15 + k * 0.12, y = -1.62 + t * 0.72, hw = t * 0.86; c.beginPath(); for (let x = -hw; x <= hw; x += 0.05) c.lineTo(x, y + Math.sin(x * 40 + k) * 0.008); c.stroke(); }
    c.fillStyle = '#c69d58'; c.beginPath(); c.moveTo(-0.86, -0.9); for (let x = -0.86; x <= 0.86; x += 0.04) c.lineTo(x, -0.86 + (r() * 0.03)); c.lineTo(0.86, -0.9); c.fill();
    c.fillStyle = '#8d6634'; poly(c, [[-0.06, -1.6], [0, -1.68], [0.06, -1.6], [0.02, -1.52], [-0.02, -1.52]]); c.fill();
    c.fillStyle = '#c0502e'; ell(c, 0.62, -0.06, 0.06, 0.06); c.fill(); c.fillStyle = '#3f8a37'; ell(c, 0.62, -0.17, 0.09, 0.08); c.fill();
  }

  function artSari(c, v) {
    const r = rng(601 + v * 11), wall = ['#f2c14e', '#7cc4c8', '#f29a8c'][v % 3];
    c.fillStyle = shade(wall, -0.2); c.fillRect(-0.78, -0.3, 1.56, 0.3);
    c.fillStyle = wall; c.fillRect(-0.78, -1.05, 1.56, 0.76);
    c.fillStyle = '#2f2219'; rrect(c, -0.6, -0.9, 1.2, 0.52, 0.02); c.fill();
    const goods = ['#e8473f', '#f2b134', '#3fa9f5', '#7ac943', '#ffffff', '#ff7fb0', '#8e5bd0'];
    for (let s = 0; s < 3; s++) { c.fillStyle = '#6b4a31'; c.fillRect(-0.58, -0.46 - s * 0.15, 1.16, 0.012); for (let x = -0.56; x < 0.55; x += 0.035 + r() * 0.03) { c.fillStyle = goods[Math.floor(r() * goods.length)]; c.fillRect(x, -0.46 - s * 0.15 - 0.07 - r() * 0.03, 0.025, 0.07 + r() * 0.03); } }
    for (let x = -0.55; x < 0.56; x += 0.05) { c.fillStyle = goods[Math.floor(r() * goods.length)]; c.fillRect(x, -0.9, 0.03, 0.06 + r() * 0.05); }
    c.strokeStyle = 'rgba(40,40,40,.85)'; c.lineWidth = 0.012; for (let x = -0.6; x <= 0.6; x += 0.08) { c.beginPath(); c.moveTo(x, -0.9); c.lineTo(x, -0.38); c.stroke(); }
    c.beginPath(); c.moveTo(-0.6, -0.64); c.lineTo(0.6, -0.64); c.stroke();
    c.fillStyle = '#8a5a2b'; c.fillRect(-0.66, -0.4, 1.32, 0.05);
    c.fillStyle = '#9aa4ad'; poly(c, [[-0.92, -1.0], [0.92, -1.0], [0.84, -1.18], [-0.84, -1.18]]); c.fill();
    c.strokeStyle = 'rgba(80,90,100,.6)'; c.lineWidth = 0.01; for (let x = -0.9; x < 0.92; x += 0.06) { c.beginPath(); c.moveTo(x, -1.0); c.lineTo(x * 0.92, -1.18); c.stroke(); }
    c.fillStyle = '#ffffff'; rrect(c, -0.62, -1.42, 1.24, 0.24, 0.03); c.fill(); c.strokeStyle = '#d23c2f'; c.lineWidth = 0.02; c.stroke();
    c.fillStyle = '#d23c2f'; c.font = `900 0.13px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; T(c, 'SARI-SARI STORE', 0, -1.3);
    c.fillStyle = '#7a5232'; c.fillRect(-0.5, -0.16, 0.5, 0.04); c.fillRect(-0.46, -0.16, 0.03, 0.16); c.fillRect(-0.07, -0.16, 0.03, 0.16);
    c.fillStyle = '#e8473f'; ell(c, 0.5, -0.12, 0.08, 0.1); c.fill(); c.fillStyle = '#b02f2a'; c.fillRect(0.44, -0.04, 0.12, 0.04);
  }

  function artHouse(c, v) {
    const lower = ['#efe3c8', '#dcebe2', '#f3d9c4'][v % 3], roof = ['#b8432f', '#3f7f5a', '#3b5f9a'][v % 3];
    c.fillStyle = lower; c.fillRect(-0.86, -0.76, 1.72, 0.76);
    c.fillStyle = shade(lower, -0.15); c.fillRect(-0.86, -0.08, 1.72, 0.08);
    c.fillStyle = '#7a4b2a'; c.fillRect(-0.62, -0.6, 0.28, 0.6);
    c.fillStyle = '#2f3b44'; c.fillRect(0.06, -0.58, 0.5, 0.3); c.strokeStyle = '#e9e4d8'; c.lineWidth = 0.018; for (let x = 0.1; x < 0.56; x += 0.07) { c.beginPath(); c.moveTo(x, -0.58); c.lineTo(x, -0.28); c.stroke(); }
    c.fillStyle = '#a8743f'; c.fillRect(-0.92, -1.46, 1.84, 0.7);
    c.strokeStyle = 'rgba(90,55,25,.45)'; c.lineWidth = 0.01; for (let y = -1.42; y < -0.78; y += 0.06) { c.beginPath(); c.moveTo(-0.92, y); c.lineTo(0.92, y); c.stroke(); }
    for (const wx of [-0.62, 0, 0.62]) {
      c.fillStyle = '#6a4424'; c.fillRect(wx - 0.24, -1.36, 0.48, 0.44);
      c.fillStyle = '#f4ecd6'; c.fillRect(wx - 0.21, -1.33, 0.42, 0.38);
      c.strokeStyle = '#7a5434'; c.lineWidth = 0.012;
      for (let x = wx - 0.21; x <= wx + 0.21; x += 0.07) { c.beginPath(); c.moveTo(x, -1.33); c.lineTo(x, -0.95); c.stroke(); }
      for (let y = -1.33; y <= -0.95; y += 0.063) { c.beginPath(); c.moveTo(wx - 0.21, y); c.lineTo(wx + 0.21, y); c.stroke(); }
    }
    c.fillStyle = shade(roof, -0.12); poly(c, [[-1.05, -1.44], [1.05, -1.44], [0.7, -1.82], [-0.7, -1.82]]); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 0.012; for (let x = -1.0; x < 1.05; x += 0.07) { c.beginPath(); c.moveTo(x, -1.44); c.lineTo(x * 0.67, -1.82); c.stroke(); }
    c.fillStyle = shade(roof, 0.15); c.fillRect(-0.7, -1.84, 1.4, 0.03);
    c.fillStyle = '#d13f8a'; for (let i = 0; i < 14; i++) { ell(c, 0.8 + Math.sin(i) * 0.08, -0.15 - i * 0.04, 0.05, 0.04); c.fill(); }
    c.fillStyle = '#3f8a37'; ell(c, 0.82, -0.08, 0.1, 0.08); c.fill();
  }

  function artJeep(c, v) {
    const body = ['#d9362b', '#1f6fd1', '#f2b51d', '#2a9d6a'][v % 4], trim = v % 4 === 2 ? '#1f6fd1' : '#f2b51d';
    const wheel = (x) => { c.fillStyle = '#1c1c22'; ell(c, x, -0.16, 0.16, 0.16); c.fill(); c.fillStyle = '#c9d1d8'; ell(c, x, -0.16, 0.08, 0.08); c.fill(); c.fillStyle = '#7b848c'; ell(c, x, -0.16, 0.03, 0.03); c.fill(); };
    c.fillStyle = '#c8d0d6'; rrect(c, -1.3, -0.42, 2.62, 0.16, 0.04); c.fill();
    c.fillStyle = body; poly(c, [[-1.3, -0.42], [0.62, -0.42], [0.62, -1.0], [-1.3, -1.0]]); c.fill();
    c.fillStyle = shade(body, -0.12); poly(c, [[0.62, -0.42], [1.32, -0.42], [1.3, -0.62], [0.66, -0.7]]); c.fill();
    c.fillStyle = '#c8d0d6'; c.fillRect(1.26, -0.62, 0.07, 0.22); c.strokeStyle = '#8f99a1'; c.lineWidth = 0.012; for (let y = -0.6; y < -0.42; y += 0.035) { c.beginPath(); c.moveTo(1.26, y); c.lineTo(1.33, y); c.stroke(); }
    c.fillStyle = '#fff6c8'; ell(c, 1.3, -0.66, 0.035, 0.035); c.fill();
    c.fillStyle = '#2a2f3a'; for (let x = -1.18; x < 0.5; x += 0.34) { rrect(c, x, -0.92, 0.28, 0.26, 0.04); c.fill(); }
    c.fillStyle = '#2a2f3a'; poly(c, [[0.66, -0.72], [0.94, -0.72], [0.82, -0.98], [0.66, -0.98]]); c.fill();
    c.fillStyle = trim; c.fillRect(-1.3, -0.62, 1.92, 0.05);
    c.strokeStyle = '#ffffff'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(-1.25, -0.5); c.bezierCurveTo(-0.6, -0.6, -0.2, -0.44, 0.58, -0.54); c.stroke();
    c.strokeStyle = trim; c.lineWidth = 0.018; c.beginPath(); c.moveTo(-1.25, -0.46); c.bezierCurveTo(-0.5, -0.56, -0.1, -0.42, 0.58, -0.48); c.stroke();
    c.fillStyle = '#e6e9ec'; rrect(c, -1.38, -1.1, 2.28, 0.1, 0.03); c.fill();
    c.fillStyle = '#ffffff'; rrect(c, 0.1, -1.24, 0.78, 0.13, 0.02); c.fill();
    c.fillStyle = '#1c1c22'; c.font = `900 0.085px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; T(c, 'BACOLOD · SILAY', 0.49, -1.175);
    c.fillStyle = '#d9dde1'; for (const x of [0.86, 1.06]) { poly(c, [[x - 0.05, -0.7], [x + 0.06, -0.7], [x + 0.08, -0.8], [x + 0.03, -0.86], [x - 0.02, -0.78]]); c.fill(); }
    c.fillStyle = '#7b5a3a'; rrect(c, -1.1, -1.32, 0.7, 0.2, 0.03); c.fill();
    if (v === 9 && logoReady) { c.fillStyle = '#fff'; rrect(c, -1.22, -0.76, 0.42, 0.1, 0.01); c.fill(); LOGO(c, -1.2, -0.75, 0.38, 0.38 / LOGO_AR); }
    wheel(-0.85); wheel(0.95);
  }

  function artTrike(c, v) {
    const col = ['#e8473f', '#1f8fd1', '#2fa86a', '#f29a1f'][v % 4];
    const wheel = (x, rr) => { c.fillStyle = '#1c1c22'; ell(c, x, -rr, rr, rr); c.fill(); c.fillStyle = '#b8c0c7'; ell(c, x, -rr, rr * 0.45, rr * 0.45); c.fill(); };
    wheel(-0.42, 0.13); wheel(0.42, 0.13);
    c.fillStyle = col; rrect(c, -0.6, -0.72, 0.95, 0.48, 0.08); c.fill();
    c.fillStyle = '#2a2f3a'; rrect(c, -0.5, -0.66, 0.4, 0.22, 0.05); c.fill(); rrect(c, -0.05, -0.66, 0.3, 0.22, 0.05); c.fill();
    c.fillStyle = shade(col, -0.2); c.fillRect(-0.6, -0.36, 0.95, 0.06);
    c.fillStyle = '#2d2d33'; rrect(c, 0.3, -0.5, 0.32, 0.12, 0.04); c.fill();
    c.strokeStyle = '#9aa3ab'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(0.55, -0.5); c.lineTo(0.62, -0.72); c.stroke();
    c.fillStyle = '#f4f1e6'; rrect(c, -0.68, -0.92, 1.36, 0.08, 0.03); c.fill();
    c.fillStyle = shade(col, 0.2); c.fillRect(-0.64, -0.84, 1.28, 0.04);
  }

  function artCarabao(c, frame) {
    const body = '#4a4c55', dark = '#3a3c44';
    for (const [x, ph] of [[-0.42, 0], [-0.28, 1], [0.3, 1], [0.44, 0]]) { c.fillStyle = dark; rrect(c, x - 0.05, -0.42, 0.1, 0.42, 0.03); c.fill(); c.fillStyle = '#2a2a2e'; c.fillRect(x - 0.05, -0.04, 0.1, 0.04); }
    c.fillStyle = body; ell(c, 0, -0.55, 0.6, 0.27); c.fill();
    c.fillStyle = '#5a5c66'; ell(c, -0.05, -0.66, 0.45, 0.12); c.fill();
    c.fillStyle = '#6b6d77'; ell(c, 0.1, -0.4, 0.38, 0.08); c.fill();
    c.strokeStyle = dark; c.lineWidth = 0.025; c.beginPath(); c.moveTo(-0.58, -0.6); c.quadraticCurveTo(-0.7, -0.45, -0.66, -0.25); c.stroke();
    const hx = frame ? 0.68 : 0.72, hy = frame ? -0.62 : -0.16;
    c.fillStyle = body; poly(c, [[0.4, -0.72], [0.55, -0.7], [hx + 0.06, hy - 0.06], [hx + 0.1, hy + 0.08], [hx - 0.06, hy + 0.08], [0.42, -0.42]]); c.fill();
    c.fillStyle = '#3d3f47'; ell(c, hx + 0.02, hy, 0.12, 0.09, frame ? 0.2 : 1.1); c.fill();
    c.fillStyle = '#25262b'; ell(c, hx + 0.1, hy + (frame ? 0.04 : 0.07), 0.04, 0.03); c.fill();
    c.strokeStyle = '#a3977f'; c.lineWidth = 0.04;
    c.beginPath(); c.moveTo(hx - 0.04, hy - 0.06); c.bezierCurveTo(hx - 0.25, hy - 0.2, hx - 0.38, hy - 0.05, hx - 0.3, hy + 0.08); c.stroke();
    c.beginPath(); c.moveTo(hx + 0.02, hy - 0.08); c.bezierCurveTo(hx + 0.1, hy - 0.3, hx - 0.15, hy - 0.36, hx - 0.22, hy - 0.22); c.stroke();
    c.fillStyle = 'rgba(120,95,60,.35)'; ell(c, -0.2, -0.36, 0.25, 0.06); c.fill();
  }

  function artEgret(c) {
    c.fillStyle = '#ffffff'; ell(c, 0, -0.08, 0.08, 0.05, -0.2); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(0.06, -0.1); c.quadraticCurveTo(0.1, -0.2, 0.08, -0.24); c.stroke();
    c.strokeStyle = '#f2b134'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(0.08, -0.24); c.lineTo(0.15, -0.23); c.stroke();
    c.strokeStyle = '#333'; c.lineWidth = 0.008; c.beginPath(); c.moveTo(0, -0.04); c.lineTo(-0.01, 0); c.stroke();
  }

  function artVillager(c, frame, v) {
    const shirt = ['#3fa9f5', '#ff7f50', '#ffd23f', '#7ac943'][v % 4], skin = '#b97a56';
    c.fillStyle = '#2c3a5a'; c.fillRect(-0.08, -0.3, 0.07, 0.3); c.fillRect(0.01, -0.3, 0.07, 0.3);
    c.fillStyle = '#e8473f'; c.fillRect(-0.1, -0.02, 0.09, 0.02); c.fillRect(0.01, -0.02, 0.09, 0.02);
    c.fillStyle = shirt; rrect(c, -0.13, -0.56, 0.26, 0.3, 0.06); c.fill();
    c.strokeStyle = skin; c.lineWidth = 0.05;
    c.beginPath(); c.moveTo(-0.12, -0.5); c.lineTo(-0.17, -0.3); c.stroke();
    c.beginPath(); c.moveTo(0.12, -0.5); if (frame) c.lineTo(0.24, -0.72); else c.lineTo(0.27, -0.6); c.stroke();
    c.fillStyle = skin; ell(c, frame ? 0.25 : 0.28, frame ? -0.75 : -0.63, 0.035, 0.035); c.fill();
    c.fillStyle = skin; ell(c, 0, -0.66, 0.095, 0.1); c.fill();
    c.fillStyle = '#1f1410'; c.beginPath(); c.ellipse(0, -0.7, 0.1, 0.075, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#1f1410'; ell(c, -0.035, -0.66, 0.01, 0.014); c.fill(); ell(c, 0.035, -0.66, 0.01, 0.014); c.fill();
    c.strokeStyle = '#7a2f2f'; c.lineWidth = 0.012; c.beginPath(); c.arc(0, -0.63, 0.035, 0.2, Math.PI - 0.2); c.stroke();
  }

  function artSign(c, v) {
    const lines = [['BRGY. SAN ISIDRO', 'Kanlaon 18 km'], ['MAAYONG PAG-ABOT!', 'Welcome'], ['KANLAON', '6 km  →'], ['MT. KANLAON', 'VIEWPOINT']][v % 4];
    c.fillStyle = '#8a929a'; c.fillRect(-0.36, -0.75, 0.04, 0.75); c.fillRect(0.32, -0.75, 0.04, 0.75);
    c.fillStyle = '#1f7a4a'; rrect(c, -0.5, -1.05, 1.0, 0.38, 0.04); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 0.018; rrect(c, -0.47, -1.02, 0.94, 0.32, 0.03); c.stroke();
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `900 0.1px ${FONT}`; T(c, lines[0], 0, -0.92);
    c.font = `700 0.075px ${FONT}`; T(c, lines[1], 0, -0.8);
  }

  function artFlowers(c, v) {
    const r = rng(701 + v * 5), petal = ['#e8283f', '#d13f8a', '#f26b2e'][v % 3];
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#2f7a35' : '#3f9140'; ell(c, (r() - 0.5) * 0.7, -0.16 - r() * 0.22, 0.14 + r() * 0.06, 0.1 + r() * 0.05); c.fill(); }
    for (let i = 0; i < (v === 1 ? 26 : 9); i++) {
      const x = (r() - 0.5) * 0.7, y = -0.15 - r() * 0.3;
      if (v === 1) { c.fillStyle = petal; ell(c, x, y, 0.035, 0.03); c.fill(); }
      else { c.fillStyle = petal; for (let k = 0; k < 5; k++) { const a = k * 1.256; ell(c, x + Math.cos(a) * 0.03, y + Math.sin(a) * 0.03, 0.03, 0.022, a); c.fill(); } c.fillStyle = '#ffd23f'; ell(c, x, y, 0.012, 0.012); c.fill(); }
    }
  }

  function artFruitStand(c, v) {
    c.fillStyle = '#7a5232'; c.fillRect(-0.62, -0.9, 0.04, 0.9); c.fillRect(0.58, -0.9, 0.04, 0.9);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : (v % 2 ? '#1f6fd1' : '#2fa86a'); poly(c, [[-0.72 + i * 0.18, -0.9], [-0.54 + i * 0.18, -0.9], [-0.56 + i * 0.18, -1.05], [-0.7 + i * 0.18, -1.05]]); c.fill(); }
    c.fillStyle = '#9c6b3e'; c.fillRect(-0.66, -0.42, 1.32, 0.06); c.fillRect(-0.6, -0.36, 0.05, 0.36); c.fillRect(0.55, -0.36, 0.05, 0.36);
    const r = rng(801 + v);
    for (let i = 0; i < 14; i++) { c.fillStyle = '#f2b134'; ell(c, -0.5 + (i % 7) * 0.07, -0.47 - Math.floor(i / 7) * 0.06, 0.035, 0.045, 0.4); c.fill(); }
    for (let i = 0; i < 3; i++) { c.strokeStyle = '#e0c23a'; c.lineWidth = 0.04; c.beginPath(); c.arc(0.08 + i * 0.07, -0.5, 0.06, Math.PI * 0.9, Math.PI * 1.9); c.stroke(); }
    for (let i = 0; i < 2; i++) { c.fillStyle = '#c98a2b'; ell(c, 0.36 + i * 0.12, -0.52, 0.045, 0.065); c.fill(); c.fillStyle = '#3f8a37'; poly(c, [[0.36 + i * 0.12, -0.58], [0.33 + i * 0.12, -0.68], [0.36 + i * 0.12, -0.62], [0.39 + i * 0.12, -0.68]]); c.fill(); }
    c.fillStyle = '#ffffff'; rrect(c, -0.2, -0.8, 0.4, 0.13, 0.02); c.fill();
    c.fillStyle = '#d23c2f'; c.font = `900 0.07px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; T(c, 'MANGGA ₱80', 0, -0.735);
    void r;
  }

  function artIWStore(c) {
    c.fillStyle = '#f7f7f5'; c.fillRect(-0.85, -1.2, 1.7, 1.2);
    c.fillStyle = '#F7862A'; c.fillRect(-0.85, -0.98, 1.7, 0.04);
    c.fillStyle = '#ffffff'; rrect(c, -0.7, -1.42, 1.4, 0.3, 0.03); c.fill(); c.strokeStyle = '#d9d9d6'; c.lineWidth = 0.012; c.stroke();
    if (logoReady) { const lw = 1.2, lh = lw / LOGO_AR; LOGO(c, -lw / 2, -1.27 - lh / 2, lw, lh); }
    c.fillStyle = '#26323d'; c.fillRect(-0.75, -0.86, 1.0, 0.7);
    c.fillStyle = '#3a4a58'; c.fillRect(0.35, -0.86, 0.4, 0.86);
    c.fillStyle = 'rgba(255,255,255,.14)'; poly(c, [[-0.75, -0.86], [-0.45, -0.86], [-0.75, -0.4]]); c.fill();
    for (let i = 0; i < 4; i++) { c.fillStyle = '#111820'; rrect(c, -0.66 + i * 0.12, -0.5, 0.07, 0.14, 0.012); c.fill(); c.fillStyle = ['#3fa9f5', '#ff7fb0', '#7ac943', '#ffd23f'][i]; c.fillRect(-0.65 + i * 0.12, -0.49, 0.05, 0.11); }
    c.fillStyle = '#111820'; c.fillRect(-0.2, -0.62, 0.36, 0.22); c.fillStyle = '#5fb8ff'; c.fillRect(-0.18, -0.6, 0.32, 0.18); c.fillStyle = '#c9d1d8'; poly(c, [[-0.24, -0.4], [0.2, -0.4], [0.24, -0.36], [-0.28, -0.36]]); c.fill();
    c.fillStyle = '#e9e9e6'; c.fillRect(-0.85, -0.16, 1.7, 0.16);
  }
  function artIWSign(c) {
    c.fillStyle = '#8a929a'; c.fillRect(-0.03, -0.75, 0.06, 0.75);
    c.fillStyle = '#ffffff'; rrect(c, -0.45, -1.02, 0.9, 0.3, 0.03); c.fill(); c.strokeStyle = '#F7862A'; c.lineWidth = 0.02; c.stroke();
    if (logoReady) { const lw = 0.78, lh = lw / LOGO_AR; LOGO(c, -lw / 2, -0.87 - lh / 2, lw, lh); }
  }
  function artIWVan(c) {
    c.fillStyle = '#1c1c22'; for (const x of [-0.62, 0.66]) { ell(c, x, -0.15, 0.15, 0.15); c.fill(); }
    c.fillStyle = '#f7f7f5'; poly(c, [[-1.0, -0.22], [1.02, -0.22], [1.02, -0.6], [0.78, -0.95], [-1.0, -0.95]]); c.fill();
    c.fillStyle = '#2a3440'; poly(c, [[0.62, -0.62], [0.98, -0.62], [0.78, -0.9], [0.62, -0.9]]); c.fill();
    c.fillStyle = '#F7862A'; c.fillRect(-1.0, -0.36, 2.02, 0.05);
    if (logoReady) { const lw = 1.25, lh = lw / LOGO_AR; LOGO(c, -0.92, -0.66 - lh / 2, lw, lh); }
    c.fillStyle = '#c9d1d8'; for (const x of [-0.62, 0.66]) { ell(c, x, -0.15, 0.07, 0.07); c.fill(); }
  }

  /* ---------- obstacle art (seen from behind, facing the runner) ---------- */
  function artHurdle(c, v) {
    if (v === 'sacks') {
      for (const [x, y, rot] of [[-0.25, -0.11, 0.05], [0.18, -0.11, -0.04], [-0.03, -0.29, 0.02]]) {
        c.save(); c.translate(x, y); c.rotate(rot);
        c.fillStyle = '#eee7d6'; rrect(c, -0.2, -0.11, 0.4, 0.22, 0.08); c.fill();
        c.strokeStyle = 'rgba(150,130,100,.6)'; c.lineWidth = 0.01; c.beginPath(); c.moveTo(-0.17, -0.06); c.lineTo(0.17, -0.06); c.moveTo(-0.17, 0.05); c.lineTo(0.17, 0.05); c.stroke();
        c.fillStyle = '#1f6fd1'; c.fillRect(-0.1, -0.04, 0.2, 0.025); c.fillStyle = '#e8473f'; c.fillRect(-0.1, 0.0, 0.2, 0.025);
        c.restore();
      }
    } else if (v === 'cane') {
      for (let i = 0; i < 7; i++) { c.strokeStyle = i % 2 ? '#a3a447' : '#8fb24a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.46, -0.08 - i * 0.03); c.lineTo(0.46, -0.06 - i * 0.032); c.stroke(); }
      c.strokeStyle = '#8a6a3a'; c.lineWidth = 0.03; for (const x of [-0.25, 0.25]) { c.beginPath(); c.moveTo(x, -0.02); c.lineTo(x + 0.02, -0.3); c.stroke(); }
      c.strokeStyle = '#7fae45'; c.lineWidth = 0.02; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0.44, -0.18); c.quadraticCurveTo(0.6, -0.3 + i * 0.05, 0.66, -0.1 + i * 0.03); c.stroke(); }
    } else if (v === 'log') {
      c.fillStyle = '#7a5434'; rrect(c, -0.47, -0.3, 0.94, 0.26, 0.12); c.fill();
      c.fillStyle = '#a3774c'; ell(c, -0.42, -0.17, 0.07, 0.12); c.fill(); c.strokeStyle = '#7a5434'; c.lineWidth = 0.01; ell(c, -0.42, -0.17, 0.04, 0.07); c.stroke();
      c.fillStyle = '#5c8a3a'; for (let i = 0; i < 8; i++) { ell(c, -0.3 + i * 0.09, -0.3, 0.05, 0.025); c.fill(); }
      c.fillStyle = '#8b8b84'; ell(c, 0.32, -0.05, 0.12, 0.06); c.fill();
    } else {
      c.strokeStyle = '#a8894f'; c.lineWidth = 0.035;
      for (const x of [-0.4, 0.4]) { c.beginPath(); c.moveTo(x - 0.08, 0); c.lineTo(x + 0.06, -0.36); c.moveTo(x + 0.08, 0); c.lineTo(x - 0.06, -0.36); c.stroke(); }
      for (const [y, col] of [[-0.3, '#c9a55e'], [-0.18, '#bf9a52']]) {
        c.strokeStyle = col; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.5, y); c.lineTo(0.5, y + 0.01); c.stroke();
        c.strokeStyle = 'rgba(110,80,35,.6)'; c.lineWidth = 0.012; for (let x = -0.42; x < 0.5; x += 0.24) { c.beginPath(); c.moveTo(x, y - 0.024); c.lineTo(x, y + 0.024); c.stroke(); }
      }
      c.strokeStyle = '#6b4a2a'; c.lineWidth = 0.012; for (const x of [-0.4, 0.4]) { c.beginPath(); c.moveTo(x - 0.03, -0.32); c.lineTo(x + 0.03, -0.28); c.moveTo(x + 0.03, -0.32); c.lineTo(x - 0.03, -0.28); c.stroke(); }
    }
  }
  function artBar(c, v) {
    const poleH = 1.08;
    c.strokeStyle = '#b89356'; c.lineWidth = 0.05;
    for (const x of [-0.47, 0.47]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -poleH); c.stroke(); c.strokeStyle = 'rgba(110,80,35,.6)'; c.lineWidth = 0.012; for (let y = -0.2; y > -poleH; y -= 0.24) { c.beginPath(); c.moveTo(x - 0.025, y); c.lineTo(x + 0.025, y); c.stroke(); } c.strokeStyle = '#b89356'; c.lineWidth = 0.05; }
    if (v === 'branch') {
      c.strokeStyle = '#6a4a32'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.55, -0.9); c.quadraticCurveTo(0, -0.84, 0.55, -0.9); c.stroke();
      c.fillStyle = '#3f8a37'; for (let i = 0; i < 18; i++) { ell(c, -0.5 + i * 0.06, -0.8 + Math.sin(i * 1.7) * 0.02, 0.06, 0.035, i); c.fill(); }
      c.fillStyle = '#5fa847'; for (let i = 0; i < 10; i++) { ell(c, -0.45 + i * 0.1, -0.84, 0.04, 0.02, i * 2); c.fill(); }
      return;
    }
    c.strokeStyle = '#c9a55e'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.52, -0.88); c.lineTo(0.52, -0.88); c.stroke();
    if (v === 'arch') {
      c.fillStyle = '#ffffff'; rrect(c, -0.46, -1.02, 0.92, 0.15, 0.02); c.fill();
      c.fillStyle = '#d23c2f'; c.font = `900 0.085px ${DISPLAY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; T(c, 'FIESTA!', 0, -0.945);
    }
    const cols = ['#e8473f', '#ffd23f', '#3fa9f5', '#7ac943', '#ff7fb0', '#ffffff', '#f29a1f'];
    const y0 = -0.86;   // lowest flag tip at 0.73: a squatting runner (0.63 tall) passes under, a standing one (1.0) doesn't
    for (let i = 0; i < 9; i++) { const x = -0.46 + i * 0.115; c.fillStyle = cols[i % cols.length]; poly(c, [[x, y0], [x + 0.1, y0 + 0.01], [x + 0.05, y0 + 0.13]]); c.fill(); }
    c.strokeStyle = 'rgba(60,40,20,.6)'; c.lineWidth = 0.008; c.beginPath(); c.moveTo(-0.47, y0); c.quadraticCurveTo(0, y0 + 0.02, 0.47, y0); c.stroke();
  }
  function artCrate(c, v) {
    if (v === 'bamboo') {
      c.fillStyle = '#d4b06a'; rrect(c, -0.32, -0.6, 0.64, 0.6, 0.05); c.fill();
      c.save(); c.beginPath(); c.rect(-0.32, -0.6, 0.64, 0.6); c.clip(); c.strokeStyle = 'rgba(140,100,45,.6)'; c.lineWidth = 0.02; for (let x = -0.8; x < 0.8; x += 0.08) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 0.6, -0.6); c.stroke(); c.beginPath(); c.moveTo(x, -0.6); c.lineTo(x + 0.6, 0); c.stroke(); } c.restore();
      c.strokeStyle = '#9c7438'; c.lineWidth = 0.035; rrect(c, -0.32, -0.6, 0.64, 0.6, 0.05); c.stroke();
    } else {
      c.fillStyle = '#e0a868'; poly(c, [[-0.32, -0.62], [-0.27, -0.7], [0.27, -0.7], [0.32, -0.62]]); c.fill();
      c.fillStyle = '#c98a46'; c.fillRect(-0.32, -0.62, 0.64, 0.62);
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 0.04; c.strokeRect(-0.3, -0.6, 0.6, 0.58);
      c.beginPath(); c.moveTo(-0.28, -0.58); c.lineTo(0.28, -0.04); c.moveTo(0.28, -0.58); c.lineTo(-0.28, -0.04); c.stroke();
    }
    c.fillStyle = '#ffd23f'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.06 : 0.13; c.lineTo(Math.cos(a) * rr, -0.31 + Math.sin(a) * rr); } c.closePath(); c.fill();
    c.strokeStyle = '#b77d00'; c.lineWidth = 0.012; c.stroke();
  }
  function artBlock(c, v) {
    if (v === 'trike') {
      c.fillStyle = '#1c1c22'; ell(c, -0.36, -0.12, 0.07, 0.12); c.fill(); ell(c, 0.34, -0.12, 0.07, 0.12); c.fill();
      c.fillStyle = '#e8473f'; rrect(c, -0.44, -0.78, 0.88, 0.62, 0.08); c.fill();
      c.fillStyle = '#2a2f3a'; rrect(c, -0.34, -0.7, 0.68, 0.26, 0.05); c.fill();
      c.fillStyle = '#ffffff'; c.font = `900 0.06px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; T(c, 'GOD BLESS OUR TRIP', 0, -0.36);
      c.fillStyle = '#ffd23f'; c.fillRect(-0.14, -0.27, 0.28, 0.08); c.fillStyle = '#1c1c22'; c.font = `900 0.05px ${FONT}`; T(c, 'ABC 123', 0, -0.23);
      c.fillStyle = '#ff3b30'; ell(c, -0.36, -0.3, 0.035, 0.03); c.fill(); ell(c, 0.36, -0.3, 0.035, 0.03); c.fill();
      c.fillStyle = '#f4f1e6'; rrect(c, -0.5, -0.92, 1.0, 0.16, 0.04); c.fill();
    } else if (v === 'barrier') {
      c.strokeStyle = '#6a6f75'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(-0.38, 0); c.lineTo(-0.32, -0.52); c.moveTo(0.38, 0); c.lineTo(0.32, -0.52); c.stroke();
      for (const y of [-0.52, -0.3]) { c.save(); c.beginPath(); c.rect(-0.46, y - 0.08, 0.92, 0.14); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(-0.46, y - 0.08, 0.92, 0.14); c.fillStyle = '#f26b1d'; for (let x = -0.6; x < 0.6; x += 0.16) { poly(c, [[x, y + 0.06], [x + 0.08, y + 0.06], [x + 0.16, y - 0.08], [x + 0.08, y - 0.08]]); c.fill(); } c.restore(); }
      c.fillStyle = '#ffd23f'; rrect(c, -0.2, -0.82, 0.4, 0.24, 0.03); c.fill(); c.fillStyle = '#1c1c22'; c.font = `900 0.06px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; T(c, 'MEN', 0, -0.74); T(c, 'WORKING', 0, -0.66);
    } else {
      c.fillStyle = '#5c4027'; ell(c, -0.42, -0.24, 0.05, 0.24); c.fill(); ell(c, 0.42, -0.24, 0.05, 0.24); c.fill();
      c.fillStyle = '#a5743f'; c.fillRect(-0.38, -0.66, 0.76, 0.42);
      c.strokeStyle = 'rgba(80,50,20,.55)'; c.lineWidth = 0.012; for (let y = -0.62; y < -0.24; y += 0.08) { c.beginPath(); c.moveTo(-0.38, y); c.lineTo(0.38, y); c.stroke(); }
      if (v === 'stand') {
        for (let i = 0; i < 12; i++) { c.fillStyle = '#f2b134'; ell(c, -0.3 + (i % 6) * 0.12, -0.72 - Math.floor(i / 6) * 0.07, 0.05, 0.05); c.fill(); }
        c.fillStyle = '#1f6fd1'; poly(c, [[-0.5, -1.0], [0.5, -1.0], [0.4, -1.1], [-0.4, -1.1]]); c.fill(); c.strokeStyle = '#7a5232'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(0, -0.66); c.lineTo(0, -1.0); c.stroke();
      } else {
        c.fillStyle = '#6c8a2c'; for (let i = 0; i < 7; i++) { ell(c, -0.26 + (i % 4) * 0.17, -0.74 - Math.floor(i / 4) * 0.1, 0.08, 0.08); c.fill(); }
        c.fillStyle = '#d6c64a'; for (let i = 0; i < 5; i++) { ell(c, 0.15 + i * 0.03, -0.86, 0.02, 0.06, 0.4); c.fill(); }
      }
      c.strokeStyle = '#7a5232'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.3, -0.3); c.lineTo(-0.42, -0.05); c.moveTo(0.3, -0.3); c.lineTo(0.42, -0.05); c.stroke();
    }
  }

  /* ---------- scenery catalogue (size in units, per art) ---------- */
  const ART = {
    coconut: { w: 2.2, h: 3.2, n: 4, f: artCoconut, sway: 0.035 },
    banana: { w: 1.9, h: 1.7, n: 3, f: artBanana, sway: 0.02 },
    mango: { w: 1.8, h: 2.1, n: 2, f: artMango, sway: 0.01 },
    cane: { w: 1.4, h: 2.0, n: 3, f: artCane, sway: 0.04 },
    kubo: { w: 1.9, h: 1.75, n: 3, f: artKubo },
    sari: { w: 1.95, h: 1.5, n: 3, f: artSari },
    house: { w: 2.2, h: 1.9, n: 3, f: artHouse },
    jeep: { w: 2.9, h: 1.4, n: 4, f: artJeep },
    trike: { w: 1.45, h: 1.0, n: 4, f: artTrike },
    carabao: { w: 1.9, h: 1.1, n: 2, f: artCarabao, anim: 2 },
    villager: { w: 0.7, h: 0.85, n: 4, f: artVillager, anim: 2 },
    sign: { w: 1.1, h: 1.1, n: 4, f: artSign },
    flowers: { w: 0.9, h: 0.55, n: 3, f: artFlowers },
    stand: { w: 1.6, h: 1.1, n: 2, f: artFruitStand },
    iwstore: { w: 1.95, h: 1.5, n: 1, f: artIWStore, iw: true },
    iwsign: { w: 1.0, h: 1.05, n: 1, f: artIWSign, iw: true },
    iwvan: { w: 2.2, h: 1.0, n: 1, f: artIWVan, iw: true },
  };
  function art(type, v, frame = 0, flip = false) {
    const A = ART[type];
    return sprite(`${type}-${v}-${frame}-${flip ? 1 : 0}`, A.w, A.h, (c) => { if (flip) { c.scale(-1, 1); MIR = true; } try { A.anim ? A.f(c, frame, v) : A.f(c, v); } finally { MIR = false; } });
  }
  const OBST = {
    hurdle: { w: 1.4, h: 0.5, f: artHurdle }, bar: { w: 1.25, h: 1.15, f: artBar },
    crate: { w: 0.75, h: 0.78, f: artCrate }, block: { w: 1.15, h: 1.15, f: artBlock },
  };
  function obstArt(kind, v) { const O = OBST[kind]; return sprite(`o-${kind}-${v}`, O.w, O.h, (c) => O.f(c, v)); }

  /* ================================================================
     JOURNEY — six sections along g.travel; palettes and what grows where
     ================================================================ */
  const SECTION_LEN = 400;
  const SECTIONS = [
    { key: 'cane', name: 'Sugarcane countryside', sky: ['#5aa6e8', '#a9d8f2', '#ffe4b5'], sun: '#fff1c2', haze: '#cfe6ee', ground: 'cane', mtn: 0.82, tint: null,
      spawn: [['cane', 9, 2.4, 6], ['coconut', 5, 2.6, 7], ['kubo', 1.2, 3.2, 6], ['carabao', 1, 3, 6], ['flowers', 1.5, 2.2, 3], ['sign', 0.4, 2.3, 2.5], ['mango', 1, 3, 7]], fences: 0.35 },
    { key: 'brgy', name: 'Barangay San Isidro', sky: ['#4f9fe6', '#a6d6f3', '#ffe9c4'], sun: '#fff6d8', haze: '#d6eaf0', ground: 'yard', mtn: 0.9, tint: null,
      spawn: [['house', 3, 3.2, 5], ['sari', 2.4, 3.1, 4.5], ['coconut', 3, 2.6, 7], ['trike', 1.2, 2.75, 3.2], ['jeep', 0.8, 3.5, 4.2], ['villager', 1.6, 2.35, 2.7], ['flowers', 2, 2.2, 3], ['stand', 1, 2.5, 3], ['mango', 1, 3.5, 7], ['sign', 0.6, 2.3, 2.5]], fences: 0.15, iw: 0.08 },
    { key: 'grove', name: 'Tropical grove', sky: ['#4f9ad8', '#9fd0e8', '#f3e8c4'], sun: '#fff1c2', haze: '#c4e2d6', ground: 'forest', mtn: 0.95, tint: 'rgba(20,70,40,.10)',
      spawn: [['banana', 7, 2.3, 6], ['coconut', 4, 2.6, 7], ['mango', 3, 2.8, 7], ['flowers', 2, 2.2, 3], ['kubo', 0.6, 3.4, 6]], fences: 0.5 },
    { key: 'river', name: 'Riverside crossing', sky: ['#4ea3ea', '#a9dcf5', '#fff0cc'], sun: '#fffbe0', haze: '#d2ecf4', ground: 'river', mtn: 1.0, tint: null,
      spawn: [['coconut', 6, 3.0, 7], ['banana', 3, 3.0, 6], ['carabao', 1.4, 3.2, 6], ['kubo', 0.8, 3.6, 6], ['flowers', 1, 2.4, 3]], fences: 0.0 },
    { key: 'hills', name: 'Kanlaon foothills', sky: ['#5b8fd0', '#a5c8e6', '#e6e9df'], sun: '#f4f6ee', haze: '#c3d4e2', ground: 'hill', mtn: 1.18, tint: 'rgba(60,90,140,.08)',
      spawn: [['mango', 4, 2.6, 7], ['banana', 3, 2.4, 6], ['coconut', 2, 3, 7], ['flowers', 2, 2.2, 3], ['sign', 0.5, 2.3, 2.5], ['carabao', 0.6, 3.2, 6]], fences: 0.4 },
    { key: 'view', name: 'Mount Kanlaon viewpoint', sky: ['#4f7fd0', '#f2b88a', '#ffd59a'], sun: '#ffe0a0', haze: '#f3d6b8', ground: 'view', mtn: 1.42, tint: 'rgba(255,150,60,.08)',
      spawn: [['flowers', 5, 2.2, 3.5], ['coconut', 2, 3.2, 7], ['sign', 1.2, 2.3, 2.6], ['villager', 1, 2.4, 2.8], ['mango', 1, 3.4, 7]], fences: 0.8 },
  ];
  let LOCK = -1;                          // preview pages pin the route to one section
  const secIndex = (wz) => LOCK >= 0 ? LOCK : Math.floor(Math.max(0, wz) / SECTION_LEN) % SECTIONS.length;
  const secOf = (wz) => SECTIONS[secIndex(wz)];

  /* ---------- background (sky, Kanlaon, ridges, foothills) cached per section ---------- */
  let bgKey = '', bgCanvases = {};
  // Mount Kanlaon as seen from the Negros lowlands: a broad, asymmetric massif with a long
  // gentle western slope, a shoulder below the summit and a shallow crater notch at the top.
  const KANLAON_PROFILE = [[0, 0.03], [0.06, 0.08], [0.12, 0.15], [0.18, 0.24], [0.24, 0.33], [0.29, 0.42], [0.33, 0.5], [0.37, 0.56], [0.4, 0.585], [0.43, 0.6], [0.46, 0.64], [0.49, 0.72], [0.52, 0.82], [0.545, 0.9], [0.565, 0.96], [0.58, 0.985], [0.595, 0.995], [0.61, 0.978], [0.62, 0.984], [0.635, 0.966], [0.66, 0.9], [0.69, 0.8], [0.72, 0.71], [0.76, 0.63], [0.79, 0.585], [0.82, 0.55], [0.86, 0.47], [0.9, 0.37], [0.94, 0.26], [0.97, 0.17], [1, 0.1]];
  function drawBackgroundCanvas(sec, w, h, hz) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.ceil(hz + h * 0.04);
    const sk = document.createElement('canvas'); sk.width = w; sk.height = cv.height;
    let c = sk.getContext('2d');
    const sky = c.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, sec.sky[0]); sky.addColorStop(0.6, sec.sky[1]); sky.addColorStop(1, sec.sky[2]);
    c.fillStyle = sky; c.fillRect(0, 0, w, cv.height);
    const sx = w * 0.27, sy = hz * 0.33, sr = h * 0.05;
    const glow = c.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 7); glow.addColorStop(0, 'rgba(255,244,210,.85)'); glow.addColorStop(0.25, 'rgba(255,230,170,.35)'); glow.addColorStop(1, 'rgba(255,230,170,0)');
    c.fillStyle = glow; c.fillRect(0, 0, w, cv.height);
    c.fillStyle = sec.sun; c.beginPath(); c.arc(sx, sy, sr, 0, 7); c.fill();
    c.save(); c.globalAlpha = 0.12; c.strokeStyle = '#fff8e0'; c.lineWidth = h * 0.012;
    for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.32; c.beginPath(); c.moveTo(sx + Math.cos(a) * sr * 1.6, sy + Math.sin(a) * sr * 1.6); c.lineTo(sx + Math.cos(a) * sr * 6, sy + Math.sin(a) * sr * 6); c.stroke(); }
    c.restore();
    const ridge = (col, base, amp, seed, freq) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, cv.height);
      for (let x = 0; x <= w; x += w / 90) { const t = x / w; c.lineTo(x, hz - base - amp * (0.55 + 0.25 * Math.sin(t * freq + seed) + 0.2 * Math.sin(t * freq * 2.3 + seed * 1.7))); }
      c.lineTo(w, cv.height); c.fill();
    };
    ridge(mix(sec.haze, '#7d9fb8', 0.35), h * 0.07, h * 0.06, 1.3, 7);
    c = cv.getContext('2d');
    // Kanlaon: a broad massif (summit right of the HUD's centre panel so it stays in view)
    const mw = w * 0.95 * sec.mtn, mh = h * 0.2 * sec.mtn, mx = w * 0.68 - mw * 0.595, my = hz - h * 0.015;
    const rr = rng(77);
    const pts = KANLAON_PROFILE.map(([px, py]) => [mx + px * mw, my - py * mh + (rr() - 0.5) * mh * 0.012]);
    const outline = () => { c.beginPath(); c.moveTo(mx, my); for (const p of pts) c.lineTo(p[0], p[1]); c.lineTo(mx + mw, my); c.closePath(); };
    const mg = c.createLinearGradient(0, my - mh, 0, my); mg.addColorStop(0, mix('#6a7896', sec.haze, 0.22)); mg.addColorStop(0.45, mix('#5a7d78', sec.haze, 0.28)); mg.addColorStop(1, mix('#3f7a52', sec.haze, 0.42));
    c.fillStyle = mg; outline(); c.fill();
    c.save(); outline(); c.clip();
    const summit = pts[16];
    // sun-lit western faces and shaded eastern faces
    const lit = c.createLinearGradient(mx, 0, mx + mw, 0); lit.addColorStop(0, 'rgba(255,226,175,.28)'); lit.addColorStop(0.5, 'rgba(255,226,175,.06)'); lit.addColorStop(0.62, 'rgba(25,40,70,.06)'); lit.addColorStop(1, 'rgba(25,40,70,.22)');
    c.fillStyle = lit; c.fillRect(mx, my - mh * 1.05, mw, mh * 1.1);
    // eroded gullies: soft, curved and uneven (not straight rays)
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1, spread = 0.04 + rr() * 0.3, x0 = summit[0] + side * mw * (0.01 + rr() * 0.05), y0 = summit[1] + mh * (0.06 + rr() * 0.2);
      const x1 = summit[0] + side * mw * spread, y1 = my - mh * (0.15 + rr() * 0.3), wv = mw * (0.004 + rr() * 0.006);
      c.fillStyle = side < 0 ? 'rgba(40,55,70,.10)' : 'rgba(25,35,55,.16)';
      c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + side * mw * 0.02, (y0 + y1) / 2, x1 - wv, y1); c.lineTo(x1 + wv, y1); c.quadraticCurveTo((x0 + x1) / 2 + side * mw * 0.02 + wv, (y0 + y1) / 2, x0 + wv * 0.3, y0); c.fill();
    }
    // shoulder plateau (older summit) catches the light
    c.fillStyle = 'rgba(255,235,195,.12)'; c.beginPath(); c.ellipse(mx + mw * 0.41, my - mh * 0.58, mw * 0.06, mh * 0.04, -0.1, 0, 7); c.fill();
    // forest belt on the lower slopes: dense canopy bumps
    const belt = my - mh * 0.42;
    const fg = c.createLinearGradient(0, belt - mh * 0.08, 0, my); fg.addColorStop(0, 'rgba(46,105,58,0)'); fg.addColorStop(0.25, 'rgba(46,105,58,.55)'); fg.addColorStop(1, 'rgba(40,95,52,.75)');
    c.fillStyle = fg; c.fillRect(mx, belt - mh * 0.08, mw, my - belt + mh * 0.1);
    c.fillStyle = mix('#3c7a48', sec.haze, 0.3);
    for (let x = mx; x < mx + mw; x += mw * 0.008) { const t = (x - mx) / mw, top = belt + mh * 0.06 * Math.sin(t * 23) + mh * 0.25 * Math.abs(t - 0.6); c.beginPath(); c.arc(x, top, mw * 0.007, 0, 7); c.fill(); }
    c.restore();
    // a light wisp of steam drifting off the crater rim (scenic, not an eruption)
    c.fillStyle = 'rgba(245,245,240,.55)';
    for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(pts[18][0] + i * mw * 0.016, pts[18][1] - mh * 0.03 - i * mh * 0.012, mw * (0.012 + i * 0.004), mh * (0.02 + i * 0.004), 0, 0, 7); c.fill(); }
    const hz2 = c.createLinearGradient(0, my - mh * 0.7, 0, my); hz2.addColorStop(0, 'rgba(255,255,255,0)'); hz2.addColorStop(1, sec.haze + 'b0');
    c.fillStyle = hz2; c.fillRect(0, my - mh * 0.7, w, mh * 0.7 + 2);
    // forested foothills with canopy bumps
    const hills = (col, base, amp, seed, bump) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, cv.height);
      for (let x = 0; x <= w; x += w / 160) { const t = x / w; let y = hz - base - amp * (0.5 + 0.3 * Math.sin(t * 6 + seed) + 0.2 * Math.sin(t * 15 + seed * 3)); y -= Math.abs(Math.sin(x * bump)) * h * 0.006; c.lineTo(x, y); }
      c.lineTo(w, cv.height); c.fill();
    };
    hills(mix('#4f8f5a', sec.haze, 0.35), h * 0.01, h * 0.045, 2.1, 0.09);
    hills(mix('#3f8a48', sec.haze, 0.15), -h * 0.005, h * 0.03, 4.4, 0.13);
    // distant palms, farmhouses and field patchwork on the horizon
    const rp = rng(sec.key.length * 97 + 5);
    for (let i = 0; i < 26; i++) {
      const x = rp() * w, base = hz + h * 0.002, s = h * (0.012 + rp() * 0.01);
      c.strokeStyle = '#2f5a3a'; c.lineWidth = Math.max(1, s * 0.12); c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + s * 0.2, base - s * 1.2, x + s * 0.3, base - s * 2); c.stroke();
      c.fillStyle = '#2f6a3a'; for (let k = 0; k < 6; k++) { const a = Math.PI + k * 0.6; c.beginPath(); c.ellipse(x + s * 0.3 + Math.cos(a) * s * 0.5, base - s * 2 + Math.sin(a) * s * 0.2 + s * 0.15, s * 0.5, s * 0.12, a, 0, 7); c.fill(); }
    }
    for (let i = 0; i < 9; i++) { const x = rp() * w, y = hz - h * 0.004, s = h * 0.01; c.fillStyle = '#f2ead8'; c.fillRect(x, y - s, s * 1.6, s); c.fillStyle = ['#b8432f', '#3b5f9a', '#7a5232'][i % 3]; c.beginPath(); c.moveTo(x - s * 0.2, y - s); c.lineTo(x + s * 0.8, y - s * 1.7); c.lineTo(x + s * 1.8, y - s); c.fill(); }
    const fieldTop = hz - 1;
    // far fields: one soft gradient into the ground colour (hard-edged patchwork blocks read as a glitch)
    const gcol = (GROUND[sec.ground] || GROUND.yard)[0], fg2 = c.createLinearGradient(0, fieldTop, 0, cv.height);
    fg2.addColorStop(0, mix(gcol, sec.haze || '#ffffff', 0.35)); fg2.addColorStop(0.5, gcol); fg2.addColorStop(1, gcol);
    c.fillStyle = fg2; c.fillRect(0, fieldTop, w, cv.height - fieldTop);
    return { sky: sk, land: cv };
  }
  function bgFor(i, w, h, hz) {
    const key = `${w}x${h}x${Math.round(hz)}`;
    if (key !== bgKey) { bgKey = key; bgCanvases = {}; }
    return bgCanvases[i] || (bgCanvases[i] = drawBackgroundCanvas(SECTIONS[i], w + Math.ceil(w * 0.06), h, hz));
  }

  /* ---------- clouds: cached puffs that drift with real time ---------- */
  let cloudSprites = null;
  function makeClouds() {
    cloudSprites = [];
    for (let v = 0; v < 4; v++) {
      const cw = 420, ch = 170, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const c = cv.getContext('2d'); const r = rng(900 + v * 13);
      const puffs = []; for (let i = 0; i < 11; i++) puffs.push([60 + r() * 300, 90 + (r() - 0.5) * 50, 28 + r() * 42]);
      for (const [x, y, rr] of puffs) { c.fillStyle = 'rgba(205,190,200,.55)'; c.beginPath(); c.arc(x + 6, y + 10, rr, 0, 7); c.fill(); }
      for (const [x, y, rr] of puffs) { const gr = c.createRadialGradient(x - rr * 0.3, y - rr * 0.4, rr * 0.2, x, y, rr); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#fbe9df'); c.fillStyle = gr; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); }
      c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(255,214,170,.22)'; c.fillRect(0, 0, cw, 80); c.globalCompositeOperation = 'source-over';
      cloudSprites.push(cv);
    }
  }

  /* ---------- live scenery ---------- */
  let scen = [], nextScen = 0, fences = [], birds = [], nextBirds = 6, leaves = [], bgJeep = null, nextJeep = 4;
  let lastSec = -1, iwShown = 0, density = 1;
  const r0 = rng(4242);
  function reset(travel = 0) { scen = []; fences = []; nextScen = 0; lastSec = -1; iwShown = 0; prefill(travel); }
  function prefill(travel = 0) { for (let z = 2; z < 70; z += 0.8) spawnAt(z, travel, true); }
  function pickType(sec) {
    let tot = 0; for (const s of sec.spawn) tot += s[1];
    let x = r0() * tot; for (const s of sec.spawn) { if ((x -= s[1]) <= 0) return s; }
    return sec.spawn[0];
  }
  function spawnAt(z, wz, quiet) {
    nextScen -= 0.8;
    if (nextScen > 0) return;
    const sec = secOf(wz + z);
    nextScen = (1.3 + r0() * 2.2) / density;
    for (const side of [-1, 1]) {
      if (r0() < 0.18) continue;
      let entry = pickType(sec), type = entry[0];
      if (sec.ground === 'river') {   // the river runs on the left; on a bridge both sides are water
        const m = (((wz + z) % 150) + 150) % 150, onBridge = m > 45 && m < 105;
        if (side < 0 || onBridge) { if (r0() < 0.85) continue; type = 'kubo'; entry = ['kubo', 0, 4.2, 6]; }
      }
      if (sec.iw && !quiet && iwShown < 2 && logoReady && r0() < sec.iw) { type = ['iwstore', 'iwsign', 'iwvan'][Math.floor(r0() * 3)]; entry = [type, 0, type === 'iwsign' ? 2.4 : 3.3, type === 'iwsign' ? 2.6 : 3.8]; iwShown++; }
      const x = side * (entry[2] + r0() * (entry[3] - entry[2]));
      const A = ART[type];
      scen.push({ z: z + r0() * 0.8, x, type, v: type === 'jeep' && r0() < 0.04 && logoReady ? 9 : Math.floor(r0() * A.n), s: 0.85 + r0() * 0.3, flip: type === 'jeep' || type === 'trike' || type === 'carabao' || type === 'iwvan' ? side > 0 : r0() < 0.5, ph: r0() * 6.28, egret: type === 'carabao' && r0() < 0.45 });
    }
    if (sec.fences && r0() < sec.fences * 0.3) { const side = r0() < 0.5 ? -1 : 1; fences.push({ z0: z, z1: z + 6 + r0() * 10, side }); }
  }
  function update(dt, v, travel, time) {
    density = QUALITY.density;
    const dz = v * dt;
    if (dz) {
      for (const s of scen) s.z -= dz;
      for (const f of fences) { f.z0 -= dz; f.z1 -= dz; }
      scen = scen.filter(s => s.z > -3);
      fences = fences.filter(f => f.z1 > -3);
      for (let moved = dz; moved > 0; moved -= 0.8) spawnAt(70, travel, false);
    }
    nextBirds -= dt;
    if (nextBirds <= 0 && QUALITY.life) { nextBirds = 14 + r0() * 16; const dir = r0() < 0.5 ? 1 : -1, n = 4 + Math.floor(r0() * 4), y = 0.12 + r0() * 0.15; birds.push({ x: dir > 0 ? -0.1 : 1.1, y, dir, n, t: 0 }); }
    for (const b of birds) { b.x += b.dir * dt * 0.035; b.t += dt; }
    birds = birds.filter(b => b.x > -0.2 && b.x < 1.2);
    nextJeep -= dt;
    if (!bgJeep && nextJeep <= 0) { const sk = secOf(travel).key; if (sk === 'cane' || sk === 'brgy' || sk === 'river') { bgJeep = { x: -0.1, v: r0() < 0.06 && logoReady ? 'iwvan' : 'jeep', vv: Math.floor(r0() * 4) }; } nextJeep = 10 + r0() * 15; }
    if (bgJeep) { bgJeep.x += dt * 0.025; if (bgJeep.x > 1.15) bgJeep = null; }
    const sk = secOf(travel).key;
    if (QUALITY.life && sk === 'grove' && r0() < dt * 1.2 && leaves.length < 12) leaves.push({ x: r0(), y: -0.02, vx: (r0() - 0.5) * 0.02, vy: 0.04 + r0() * 0.03, rot: r0() * 6, c: r0() < 0.5 ? '#c9a24a' : '#7fae45' });
    for (const l of leaves) { l.x += (l.vx + Math.sin(time * 2 + l.rot) * 0.01) * dt; l.y += l.vy * dt; l.rot += dt * 2; }
    leaves = leaves.filter(l => l.y < 1.05);
    void time;
  }

  /* ---------- per-frame drawing ---------- */
  function drawSky(travel, time) {
    const i = secIndex(travel), into = (Math.max(0, travel) % SECTION_LEN) / 70;
    const shift = -camX * W * 0.012;
    const cur = bgFor(i, W, H, HZ), fading = into < 1 && travel > SECTION_LEN * 0.5, prev = fading ? bgFor((i + SECTIONS.length - 1) % SECTIONS.length, W, H, HZ) : null;
    const bx = shift - W * 0.03;
    ctx.drawImage(cur.sky, bx, 0);
    if (prev) { ctx.globalAlpha = 1 - into; ctx.drawImage(prev.sky, bx, 0); ctx.globalAlpha = 1; }
    if (!cloudSprites) makeClouds();
    for (let k = 0; k < 6; k++) {   // clouds drift with real time, behind the mountain
      const cs = cloudSprites[k % 4], sc = H * (0.1 + (k % 3) * 0.035) / cs.height;
      const span = W * 1.5, x = ((k * 0.23 * span + time * W * (0.003 + k * 0.0012)) % span) - W * 0.25 + shift * (0.5 + k * 0.1);
      const y = HZ * (0.04 + (k % 3) * 0.1 + (k > 2 ? 0.08 : 0));
      ctx.globalAlpha = 0.95; ctx.drawImage(cs, x, y, cs.width * sc, cs.height * sc); ctx.globalAlpha = 1;
    }
    ctx.drawImage(cur.land, bx, 0);
    if (prev) { ctx.globalAlpha = 1 - into; ctx.drawImage(prev.land, bx, 0); ctx.globalAlpha = 1; }
    ctx.strokeStyle = 'rgba(40,40,55,.75)'; ctx.lineWidth = Math.max(1.5, H * 0.0025); ctx.lineCap = 'round';
    for (const b of birds) for (let j = 0; j < b.n; j++) {
      const bx = (b.x - b.dir * Math.abs(j - b.n / 2) * 0.012) * W, by = (b.y + Math.abs(j - b.n / 2) * 0.012) * H + (j % 2) * H * 0.006, s = H * 0.008, f = Math.sin(b.t * 9 + j) * s * 0.7;
      ctx.beginPath(); ctx.moveTo(bx - s, by - f); ctx.quadraticCurveTo(bx - s * 0.4, by - s * 0.2, bx, by); ctx.quadraticCurveTo(bx + s * 0.4, by - s * 0.2, bx + s, by - f); ctx.stroke();
    }
    if (bgJeep) { const sp = art(bgJeep.v === 'iwvan' ? 'iwvan' : 'jeep', bgJeep.v === 'iwvan' ? 0 : bgJeep.vv); const hgt = H * 0.018, wdt = hgt * sp.wU / sp.hU; ctx.drawImage(sp.cv, bgJeep.x * W - wdt / 2 + shift, HZ - hgt + H * 0.004, wdt, hgt); }
  }

  const GROUND = {
    cane: ['#9cbf4c', '#8bb243'], yard: ['#78bb52', '#6eb14a'], forest: ['#4b9a42', '#43903b'],
    river: ['#74b95a', '#69ae51'], hill: ['#62a865', '#599f5c'], view: ['#7fc25a', '#74b851'], water: ['#3f9ed8', '#3895cf'],
  };
  function drawGround(travel, time) {
    let z = 170;
    const strips = [];
    while (z > -1.6) { const step = 0.45 + z * 0.08; strips.push([z, Math.max(-1.6, z - step)]); z -= step; }
    // two passes: all grass/water first, then the road on top. (Interleaving them let each strip's grass
    // paint over the 1-px road overlap of the strip behind it, leaving thin green lines across the road.)
    const info = strips.map(([zf, zn]) => {
      const a = project(zf, 0), b = project(zn, 0), wz = travel + zn, sec = secOf(wz);
      const inRiver = sec.ground === 'river', m = ((wz % 150) + 150) % 150, bridge = inRiver && m > 55 && m < 95;
      return { a, b, sec, bridge, lg: inRiver ? 'water' : sec.ground, rg: bridge ? 'water' : sec.ground, yTop: a.y, yBot: b.y + 1 };
    });
    const xl = (s, p) => CX + (s - camX) * LU * p.s;
    for (const S of info) {
      ctx.fillStyle = GROUND[S.lg][0]; ctx.fillRect(0, S.yTop, CX + 1, S.yBot - S.yTop);
      ctx.fillStyle = GROUND[S.rg][0]; ctx.fillRect(CX, S.yTop, W - CX, S.yBot - S.yTop);
    }
    for (const { a, b, sec, bridge, yTop, yBot } of info) {
      ctx.fillStyle = bridge ? '#7a5434' : sec.ground === 'yard' ? '#b9b2a3' : '#c7a46d';
      ctx.beginPath(); ctx.moveTo(xl(-1.9, a), yTop); ctx.lineTo(xl(-1.6, a), yTop); ctx.lineTo(xl(-1.6, b), yBot); ctx.lineTo(xl(-1.9, b), yBot); ctx.fill();
      ctx.beginPath(); ctx.moveTo(xl(1.6, a), yTop); ctx.lineTo(xl(1.9, a), yTop); ctx.lineTo(xl(1.9, b), yBot); ctx.lineTo(xl(1.6, b), yBot); ctx.fill();
      ctx.fillStyle = bridge ? '#9a6b3c' : '#c9c2b6';
      ctx.beginPath(); ctx.moveTo(xl(-1.6, a), yTop); ctx.lineTo(xl(1.6, a), yTop); ctx.lineTo(xl(1.6, b), yBot); ctx.lineTo(xl(-1.6, b), yBot); ctx.fill();
      if (bridge) {
        ctx.fillStyle = '#8d6136';
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(xl(s * 1.72, a), yTop - a.u * 0.26); ctx.lineTo(xl(s * 1.72, b), yBot - b.u * 0.26); ctx.lineTo(xl(s * 1.72, b), yBot - b.u * 0.21); ctx.lineTo(xl(s * 1.72, a), yTop - a.u * 0.21); ctx.fill(); }
      }
    }
    // bridge planks and water ripples at fixed world positions, so they glide smoothly instead of flickering
    const isBridge = (wz) => secOf(wz).ground === 'river' && (((wz % 150) + 150) % 150) > 55 && (((wz % 150) + 150) % 150) < 95;
    const across = (z, x0, x1, th, col) => { const p = project(z, 0); const xa = CX + (x0 - camX) * LU * p.s, xb = CX + (x1 - camX) * LU * p.s; ctx.fillStyle = col; ctx.fillRect(xa, p.y - th / 2, xb - xa, th); };
    for (let wz = Math.ceil((travel - 1.5) / 0.6) * 0.6; wz < travel + 32; wz += 0.6) {
      if (!isBridge(wz)) continue;
      const z = wz - travel, p = project(z, 0);
      across(z, -1.6, 1.6, Math.max(1, p.u * 0.012), `rgba(70,45,25,${0.45 * Math.min(1, (32 - z) / 8)})`);
    }
    ctx.fillStyle = '#6b4a2a';
    for (let wz = Math.ceil((travel - 1.5) / 1.5) * 1.5; wz < travel + 40; wz += 1.5) {
      if (!isBridge(wz)) continue;
      for (const sd of [-1, 1]) { const p = project(wz - travel, sd * 1.72); ctx.fillRect(p.x - p.u * 0.03, p.y - p.u * 0.28, p.u * 0.06, p.u * 0.28); }
    }
    for (let wz = Math.ceil((travel - 1.5) / 2.2) * 2.2; wz < travel + 45; wz += 2.2) {
      if (secOf(wz).ground !== 'river') continue;
      const z = wz - travel, p = project(z, 0), k = Math.round(wz / 2.2), sh = Math.sin(time * 1.3 + k) * 0.4;
      const al = 0.28 * Math.min(1, (45 - z) / 10), th = Math.max(1, p.u * 0.012);
      across(z, -5.5 + sh + (k % 3) * 0.6, -3.2 + sh + (k % 3) * 0.6, th, `rgba(255,255,255,${al})`);
      if (isBridge(wz)) across(z, 2.6 - sh + (k % 2) * 0.8, 4.8 - sh + (k % 2) * 0.8, th, `rgba(255,255,255,${al})`);
    }
    // lane dashes
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    const off = travel % 5;
    for (let z = 66 - off; z > -2; z -= 5) {
      for (const lx of [-0.5, 0.5]) {
        const a = project(z, lx), b = project(z - 2.2, lx);
        ctx.beginPath(); ctx.moveTo(a.x - 0.025 * a.u, a.y); ctx.lineTo(a.x + 0.025 * a.u, a.y); ctx.lineTo(b.x + 0.025 * b.u, b.y); ctx.lineTo(b.x - 0.025 * b.u, b.y); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (const lx of [-1.5, 1.5]) { const a = project(70, lx), b = project(-1.6, lx); ctx.beginPath(); ctx.moveTo(a.x - 0.015 * a.u, a.y); ctx.lineTo(a.x + 0.015 * a.u, a.y); ctx.lineTo(b.x + 0.015 * b.u, b.y); ctx.lineTo(b.x - 0.015 * b.u, b.y); ctx.fill(); }
    // bamboo fences along the shoulders
    for (const f of fences) {
      const z0 = Math.max(-1.5, f.z0), z1 = Math.min(70, f.z1); if (z1 <= z0) continue;
      const x = f.side * 2.05;
      ctx.strokeStyle = '#b89356';
      for (const hgt of [0.3, 0.17]) {
        const a = project(z1, x, hgt), b = project(z0, x, hgt);
        ctx.lineWidth = Math.max(1, b.u * 0.035); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.strokeStyle = '#9c7a48';
      for (let z = Math.ceil(z0 / 1.4) * 1.4; z < z1; z += 1.4) { const p0 = project(z, x), p1 = project(z, x, 0.38); ctx.lineWidth = Math.max(1, p0.u * 0.04); ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke(); }
    }
  }

  function sceneryItems(time) {
    const items = [];
    for (const s of scen) {
      if (s.z > 70 || s.z < -2.5) continue;
      items.push({ z: s.z, draw: () => drawScen(s, time) });
    }
    return items;
  }
  function drawScen(s, time) {
    const A = ART[s.type]; if (!A) return;
    const p = project(s.z, s.x);
    if (p.x < -p.u * 3 || p.x > W + p.u * 3) return;
    const frame = A.anim ? (s.type === 'carabao' ? (Math.sin(time * 0.5 + s.ph) > 0.2 ? 1 : 0) : (Math.sin(time * 6 + s.ph) > 0 ? 1 : 0)) : 0;
    const rot = A.sway && !QUALITY.reduced ? Math.sin(time * (1.1 + s.ph * 0.1) + s.ph) * A.sway : 0;
    ctx.fillStyle = 'rgba(30,50,20,.18)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.u * A.w * 0.32 * s.s, p.u * 0.07, 0, 0, 7); ctx.fill();
    blit(art(s.type, s.v, frame, s.flip), p, s.s, false, rot);
    if (s.egret) { const e = sprite('egret', 0.3, 0.3, artEgret); const ep = { x: p.x + (s.flip ? 1 : -1) * p.u * 0.15 * s.s, y: p.y - p.u * 0.8 * s.s, u: p.u }; blit(e, ep, s.s, s.flip); }
    if (s.type === 'sign' && s.v === 3 && QUALITY.life) drawFlag(project(s.z, s.x + 0.6), time);
  }
  function drawFlag(p, time) {
    const u = p.u, px = p.x, py = p.y;
    ctx.strokeStyle = '#b89356'; ctx.lineWidth = Math.max(1, u * 0.025); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - u * 1.5); ctx.stroke();
    const fw = u * 0.55, fh = u * 0.28, x0 = px, y0 = py - u * 1.48, N = 10;
    const wave = (t) => (QUALITY.reduced ? 0 : Math.sin(time * 6 - t * 5) * fh * 0.08 * t);
    const edge = (yf) => { const pts = []; for (let i = 0; i <= N; i++) { const t = i / N; pts.push([x0 + t * fw, y0 + yf * fh + wave(t)]); } return pts; };
    const top = edge(0), mid = edge(0.5), bot = edge(1);
    ctx.fillStyle = '#0038a8'; ctx.beginPath(); top.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); for (let i = N; i >= 0; i--) ctx.lineTo(mid[i][0], mid[i][1]); ctx.fill();
    ctx.fillStyle = '#ce1126'; ctx.beginPath(); mid.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.fill();
    const tri = 0.43;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + fw * tri, y0 + fh * 0.5 + wave(tri)); ctx.lineTo(x0, y0 + fh); ctx.fill();
    ctx.fillStyle = '#fcd116'; ctx.beginPath(); ctx.arc(x0 + fw * 0.14, y0 + fh * 0.5 + wave(0.14), fh * 0.09, 0, 7); ctx.fill();
  }

  function drawOverlay(travel, time) {
    const sec = secOf(travel);
    if (sec.tint) { ctx.fillStyle = sec.tint; ctx.fillRect(0, 0, W, H); }
    if (leaves.length) for (const l of leaves) { ctx.save(); ctx.translate(l.x * W, l.y * H); ctx.rotate(l.rot); ctx.fillStyle = l.c; ctx.beginPath(); ctx.ellipse(0, 0, H * 0.008, H * 0.004, 0, 0, 7); ctx.fill(); ctx.restore(); }
    void time;
  }
  function drawHaze() {
    const a = project(36, 0).y, b = HZ;
    const g2 = ctx.createLinearGradient(0, b, 0, a);
    const sec = secOf(typeof g !== 'undefined' && g ? g.travel : 0);
    g2.addColorStop(0, sec.haze + '88'); g2.addColorStop(0.6, sec.haze + '22'); g2.addColorStop(1, sec.haze + '00');
    ctx.fillStyle = g2; ctx.fillRect(0, b, W, a - b);
  }

  /* ---------- obstacles & collectibles ---------- */
  const VARIANTS = {
    hurdle: { cane: ['cane', 'fence'], brgy: ['sacks', 'fence'], grove: ['fence', 'log'], river: ['sacks', 'fence'], hills: ['log', 'fence'], view: ['fence', 'cane'] },
    bar: { cane: ['banderitas'], brgy: ['arch', 'banderitas'], grove: ['branch', 'banderitas'], river: ['banderitas'], hills: ['branch'], view: ['banderitas', 'arch'] },
    crate: { cane: ['box'], brgy: ['box', 'bamboo'], grove: ['bamboo'], river: ['box'], hills: ['bamboo'], view: ['box'] },
    block: { cane: ['cart'], brgy: ['trike', 'stand', 'barrier'], grove: ['cart'], river: ['cart', 'barrier'], hills: ['barrier', 'cart'], view: ['stand'] },
  };
  function variantFor(kind, travelAtSpawn, seed) {
    const list = VARIANTS[kind] && VARIANTS[kind][secOf(travelAtSpawn).key];
    return list ? list[seed % list.length] : 'fence';
  }
  function drawObstacle(o, time) {
    const p = project(o.z, o.lane), u = p.u;
    if (o.z < -2.5) return;
    ctx.fillStyle = 'rgba(30,30,20,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, u * 0.45, u * 0.08, 0, 0, 7); ctx.fill();
    if (o.kind in OBST) { blit(obstArt(o.kind, o.v || variantFor(o.kind, 0, 0)), p); return; }
    if (o.kind === 'coin') {
      const h = o.h || 0.35, bob = Math.sin(time * 4 + o.z) * 0.03, cy = p.y - u * (h + bob), spin = Math.cos(time * 5 + o.z * 0.7);
      if (o.mango) {
        ctx.save(); ctx.translate(p.x, cy); ctx.rotate(Math.sin(time * 3 + o.z) * 0.3);
        const r = u * 0.12;
        const gr = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.2); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(0.5, '#ffc928'); gr.addColorStop(1, '#e08a00');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r * 1.05, 0.5, 0, 7); ctx.fill();
        ctx.fillStyle = '#3f8a37'; ctx.beginPath(); ctx.ellipse(r * 0.35, -r * 1.0, r * 0.35, r * 0.14, -0.6, 0, 7); ctx.fill();
        ctx.restore();
      } else {
        const r = u * 0.13, sx = Math.max(0.12, Math.abs(spin));
        ctx.fillStyle = '#c98200'; ctx.beginPath(); ctx.ellipse(p.x, cy, r * sx, r, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(p.x, cy, r * 0.8 * sx, r * 0.8, 0, 0, 7); ctx.fill();
        if (sx > 0.5) { ctx.fillStyle = '#e8a500'; ctx.beginPath(); ctx.arc(p.x, cy, r * 0.32 * sx, 0, 7); ctx.fill(); ctx.strokeStyle = '#e8a500'; ctx.lineWidth = Math.max(1, r * 0.08); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r * 0.42 * sx, cy + Math.sin(a) * r * 0.42); ctx.lineTo(p.x + Math.cos(a) * r * 0.62 * sx, cy + Math.sin(a) * r * 0.62); ctx.stroke(); } }
      }
      if (((time * 3 + o.z) % 1) < 0.12) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x + u * 0.06, cy - u * 0.08, u * 0.02, 0, 7); ctx.fill(); }
    }
  }
  // Filipino power-up identities (same four systems as before)
  const POWER_LOOK = {
    magnet: { name: 'Mango Magnet', color: '#ffb020' }, shield: { name: 'Agimat Shield', color: '#36b37e' },
    double: { name: 'Golden Piaya', color: '#e8a500' }, slow: { name: 'Amihan Slow-mo', color: '#5bc0eb' },
  };
  function drawPowerIcon(t, x, y, r) {
    ctx.save(); ctx.translate(x, y);
    if (t === 'magnet') {
      ctx.fillStyle = '#ffc928'; ctx.beginPath(); ctx.ellipse(0, r * 0.1, r * 0.55, r * 0.72, 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#3f8a37'; ctx.beginPath(); ctx.ellipse(r * 0.25, -r * 0.62, r * 0.28, r * 0.11, -0.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e8473f'; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.arc(0, r * 0.15, r * 0.95, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (t === 'shield') {
      ctx.fillStyle = '#e8b100'; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.lineTo(r * 0.45, r * 0.35); ctx.lineTo(-r * 0.45, r * 0.35); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7a4a00'; ctx.beginPath(); ctx.ellipse(0, r * 0.05, r * 0.16, r * 0.09, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.stroke();
    } else if (t === 'double') {
      ctx.fillStyle = '#d99a3a'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.85, r * 0.62, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f5c871'; ctx.beginPath(); ctx.ellipse(0, -r * 0.06, r * 0.72, r * 0.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a4b10'; ctx.font = `${r * 0.75}px ${DISPLAY}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('x2', 0, 0);
    } else if (t === 'slow') {
      ctx.strokeStyle = '#2a8fb8'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 0.45 + k * r * 0.42); ctx.quadraticCurveTo(r * 0.2, -r * 0.75 + k * r * 0.42, r * 0.55, -r * 0.4 + k * r * 0.42); ctx.arc(r * 0.45, -r * 0.25 + k * r * 0.42, r * 0.16, -1.2, 2.2); ctx.stroke(); }
    }
    ctx.restore();
  }

  return {
    SECTIONS, SECTION_LEN, secIndex, secOf, POWER_LOOK, VARIANTS,
    lock: (i) => { LOCK = i; bgKey = ''; }, reset, update, drawSky, drawGround, drawHaze, sceneryItems, drawOverlay, drawObstacle, drawPowerIcon, variantFor, setRes, prefill,
    get logoReady() { return logoReady; }, logo, scenCount: () => scen.length, _spr: SPR,
    _place(type, z, x, v = 0) { scen.push({ z, x, type, v, s: 1, flip: x > 0 && (type === 'iwvan' || type === 'jeep'), ph: 0 }); },   // test hook
  };
})();
