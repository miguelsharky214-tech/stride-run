/* ================================================================
   STRIDE RUN — the runner (drawn from behind, third person)
   Pasted into the game script by build.py. Drawing only: the
   hitbox and all gameplay use player.x / player.jy / player.duck.
   Animation states blend: each pose value eases toward its target.
   ================================================================ */
const makeRunner = () => {   // a factory, so the race ghost gets its own pose/ponytail state
  const SKIN = '#b97a56', SKIN_D = '#9a6143', HAIR = '#22150e', HAIR_L = '#4a3020';
  const SHORTS = '#24324f', SOCK = '#f4f4f0', PACK = '#d9822b', PACK_D = '#b0631c', MAT = '#2f6fa8';
  const hx = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mixc = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const tone = (h, t) => (t < 0 ? mixc(h, '#000000', -t) : mixc(h, '#ffffff', t));
  const pose = { stride: 0, ready: 0, tuck: 0, slide: 0, smash: 0, cheer: 0, slump: 0, idle: 1 };
  let tail = 0, tailV = 0, band = 0;

  // which state(s) the runner is in right now → pose targets
  function targets(ctxState) {
    const T = { stride: 0, ready: 0, tuck: 0, slide: 0, smash: 0, cheer: 0, slump: 0, idle: 0 };
    const { mode, run, air, duck, smash, win, lose } = ctxState;
    if (lose) T.slump = 1;
    else if (win) T.cheer = 1;
    else if (mode === 'count') T.ready = 1;
    else if (mode === 'run') T.stride = run;
    else T.idle = 1;
    if (air) T.tuck = 1;
    if (duck && !air) T.slide = 1;
    if (smash) T.smash = 1;
    return T;
  }
  function ease(T, dt) {
    for (const k in pose) {
      const rate = k === 'tuck' || k === 'slide' || k === 'smash' ? 22 : 9;   // body moves snap fast so input feels instant
      pose[k] += (T[k] - pose[k]) * Math.min(1, dt * rate);
    }
  }

  // a tapered capsule: quad + round ends (filled separately so joints never show holes)
  function limb(c, x0, y0, x1, y1, w0, w1, col) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x0 + nx * w0, y0 + ny * w0); c.lineTo(x1 + nx * w1, y1 + ny * w1); c.lineTo(x1 - nx * w1, y1 - ny * w1); c.lineTo(x0 - nx * w0, y0 - ny * w0); c.closePath(); c.fill();
    c.beginPath(); c.arc(x0, y0, w0, 0, 7); c.fill();
    c.beginPath(); c.arc(x1, y1, w1, 0, 7); c.fill();
  }

  /** draw at screen point (px, groundY); u = pixels per lane unit at the runner */
  function draw(c, px, groundY, u, S) {
    const dt = S.dt, t = S.time;
    ease(targets(S), dt);
    const P = pose;
    const runAmt = Math.min(1.3, P.stride), sprint = Math.max(0, Math.min(1, (S.speed - 13) / 7)) * runAmt;
    const amp = (0.55 + 0.25 * sprint) * Math.min(1, runAmt);
    const ph = S.phase;
    const breathe = Math.sin(t * 2.2) * 0.008 * (P.idle + P.ready);

    // ---------- legs (sagittal angles projected onto the screen) ----------
    const Lt = 0.215, Ls = 0.215, legs = [];
    for (const s of [-1, 1]) {
      const lp = ph + (s < 0 ? 0 : Math.PI);
      const sw = Math.sin(lp) * amp;
      const kneeRun = (0.25 + 0.95 * Math.max(0, Math.cos(lp))) * amp * 1.25;
      const free = (1 - P.tuck) * (1 - P.slide) * (1 - P.ready * 0.8);
      const tp = sw * free + 0.95 * P.tuck + 1.5 * P.slide + 0.45 * P.ready + 0.15 * P.slump + (P.cheer ? Math.max(0, Math.sin(t * 9 + (s < 0 ? 0 : 1.2))) * 0.3 * P.cheer : 0);
      const kb = kneeRun * free + 1.7 * P.tuck + 1.45 * P.slide + 0.9 * P.ready + 0.2 * P.slump;
      const sp = tp - kb;
      const splay = 0.17 * P.slide + 0.025 * P.tuck + 0.045 * Math.min(1, Math.abs(S.lean) * 2);
      legs.push({ s, tp, sp, kneeDy: Lt * Math.cos(tp), footDy: Lt * Math.cos(tp) + Ls * Math.cos(sp), splay, sole: Math.max(0, Math.min(1, -Math.sin(sp) * 1.3)) });
    }
    const reach = Math.max(legs[0].footDy, legs[1].footDy);
    const hipY = -(0.035 + reach) * u;                        // the lowest foot always touches the ground
    const lift = S.jy * u;
    const sqY = (1 - 0.2 * S.land) * (1 - 0.14 * S.take) * (S.air ? 1 + 0.08 * Math.max(-1, Math.min(1, S.jv / 3.7)) : 1);
    const sqX = (1 + 0.15 * S.land) * (1 + 0.09 * S.take);
    const cheerHop = P.cheer * Math.abs(Math.sin(t * 6)) * 0.07 * u;

    // shadow on the ground
    c.fillStyle = `rgba(20,25,15,${0.28 * (1 - Math.min(0.6, S.jy * 0.6))})`;
    c.beginPath(); c.ellipse(px, groundY, u * 0.26 * (1 - Math.min(0.5, S.jy * 0.45)), u * 0.065, 0, 0, 7); c.fill();

    c.save();
    c.translate(px, groundY - lift - cheerHop);
    const wobble = S.hitT > 0 && !S.reduced ? Math.sin(S.hitT * 40) * 0.16 * S.hitT : 0;
    c.rotate(Math.max(-0.32, Math.min(0.32, S.lean * 0.28)) + wobble + (S.live && S.live.tilt || 0));   // live: your shoulder tilt
    c.scale(sqX, sqY);
    if (S.blink) c.globalAlpha = 0.4;
    const col = S.colour, colL = tone(col, 0.18), colD = tone(col, -0.22);

    // legs + shoes
    for (const L of legs) {
      const hipX = L.s * 0.085 * u, kx = hipX + L.s * (0.012 + L.splay * 0.6) * u, fx = hipX + L.s * (0.01 + L.splay) * u;
      const ky = hipY + L.kneeDy * u, fy = hipY + L.footDy * u;
      limb(c, hipX, hipY, kx, ky, u * 0.052, u * 0.042, SKIN_D);
      limb(c, kx, ky, fx, fy - u * 0.02, u * 0.042, u * 0.032, SKIN);
      c.fillStyle = SOCK; c.beginPath(); c.roundRect(fx - u * 0.04, fy - u * 0.055, u * 0.08, u * 0.035, u * 0.01); c.fill();
      const soleH = u * (0.03 + 0.05 * L.sole);
      c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(fx - u * 0.058, fy - u * 0.04, u * 0.116, u * 0.06, u * 0.025); c.fill();
      c.fillStyle = col; c.beginPath(); c.roundRect(fx - u * 0.058, fy - u * 0.04, u * 0.116, u * 0.022, u * 0.012); c.fill();
      c.fillStyle = '#3a3a42'; c.beginPath(); c.roundRect(fx - u * 0.06, fy + u * 0.012 - soleH * 0.5, u * 0.12, soleH, u * 0.02); c.fill();
      if (L.sole > 0.35) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1, u * 0.006); for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(fx - u * 0.045, fy + u * 0.012 + k * soleH * 0.25); c.lineTo(fx + u * 0.045, fy + u * 0.012 + k * soleH * 0.25); c.stroke(); } }
    }
    // shorts: a waistband plus a short sleeve over each thigh that follows the leg
    for (const L of legs) {
      const hipX = L.s * 0.085 * u, kx = hipX + L.s * (0.012 + L.splay * 0.6) * u, ky = hipY + L.kneeDy * u;
      const len = Math.hypot(kx - hipX, ky - hipY) || 1, t = Math.min(1, (u * 0.11) / len);
      limb(c, hipX, hipY - u * 0.01, hipX + (kx - hipX) * t, hipY + (ky - hipY) * t, u * 0.066, u * 0.062, SHORTS);
    }
    c.fillStyle = SHORTS; c.beginPath(); c.roundRect(-u * 0.15, hipY - u * 0.075, u * 0.3, u * 0.09, u * 0.03); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-u * 0.15, hipY - u * 0.075, u * 0.3, u * 0.014);
    c.fillStyle = 'rgba(255,255,255,.7)'; for (const s of [-1, 1]) c.fillRect(s * u * 0.14 - (s > 0 ? u * 0.012 : 0), hipY - u * 0.06, u * 0.012, u * 0.08);

    // ---------- arms ----------
    const torsoLen = (0.31 - 0.04 * sprint - 0.13 * P.slide) * u * (1 + breathe);
    const shY = hipY - torsoLen - u * 0.02 * P.slump;
    const arms = [];
    for (const s of [-1, 1]) {
      const legSame = Math.sin(ph + (s < 0 ? 0 : Math.PI));
      const runPitch = -legSame * amp * 0.85;
      let th = 0.16 * P.stride + 0.12 * P.idle + 0.3 * P.ready + 1.15 * P.tuck + 0.95 * P.slide + 0.05 * P.slump;
      let pit = runPitch * Math.min(1, P.stride) + 0.5 * P.ready - 0.1 * P.slump;
      let bend = 1.35 * Math.min(1, P.stride) + 0.2 * P.idle + 1.4 * P.ready + 0.45 * P.tuck + 0.5 * P.slide;
      const up = Math.max(P.smash, P.cheer);
      th = th * (1 - up) + (2.75 + (P.cheer ? Math.sin(t * 10 + s) * 0.22 : 0)) * up;
      bend = bend * (1 - up) + 0.15 * up; pit *= (1 - up);
      if (S.hitT > 0 && !S.reduced) th += Math.sin(S.hitT * 30 + s) * 0.7 * S.hitT;
      arms.push({ s, th, pit, bend, live: S.live && S.live.arms ? S.live.arms[s < 0 ? 0 : 1] : null });   // live = elbow/hand from your camera
    }
    const drawArm = (A) => {
      const sx = A.s * 0.155 * u, sy = shY + u * 0.03;
      const La = 0.15 * u * Math.max(0.35, Math.cos(A.pit)), Lf = 0.14 * u * Math.max(0.2, Math.abs(Math.cos(A.pit - A.bend)));
      const a1 = A.th * A.s; let ex = sx + Math.sin(a1) * La, ey = sy + Math.cos(a1) * La;
      const a2 = a1 + A.s * 0.25 * (1 - Math.min(1, A.th / 2.5)); let hxp = ex + Math.sin(a2) * Lf, hyp = ey + Math.cos(a2) * Lf;
      if (A.live) { ex = sx + A.live.ex * u; ey = sy + A.live.ey * u; hxp = sx + A.live.hx * u; hyp = sy + A.live.hy * u; }
      limb(c, sx, sy, ex, ey, u * 0.042, u * 0.034, colD);
      limb(c, ex, ey, hxp, hyp, u * 0.032, u * 0.028, SKIN);
      c.fillStyle = SKIN; c.beginPath(); c.arc(hxp, hyp, u * 0.036, 0, 7); c.fill();
    };
    const behind = (A) => A.live ? (A.live.hy > 0.05 && Math.abs(A.s * 0.155 + A.live.hx) < 0.13) : (A.pit > 0.25 && A.th < 1);
    for (const A of arms) if (behind(A)) drawArm(A);   // arms swung forward sit behind the torso

    // ---------- torso: shaded shirt with jersey stripes ----------
    const hem = Math.sin(t * 9 + ph) * u * 0.006 * (P.stride + 0.3);
    const tg = c.createLinearGradient(-u * 0.17, 0, u * 0.17, 0); tg.addColorStop(0, colL); tg.addColorStop(0.55, col); tg.addColorStop(1, colD);
    c.fillStyle = tg;
    c.beginPath();
    c.moveTo(-u * 0.125, hipY - u * 0.03 + hem);
    c.quadraticCurveTo(-u * 0.15, shY + torsoLen * 0.45, -u * 0.17, shY + u * 0.04);
    c.quadraticCurveTo(-u * 0.16, shY - u * 0.015, -u * 0.07, shY - u * 0.02);
    c.lineTo(u * 0.07, shY - u * 0.02);
    c.quadraticCurveTo(u * 0.16, shY - u * 0.015, u * 0.17, shY + u * 0.04);
    c.quadraticCurveTo(u * 0.15, shY + torsoLen * 0.45, u * 0.125, hipY - u * 0.03 - hem);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(1, u * 0.012);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * u * 0.155, shY + u * 0.06); c.quadraticCurveTo(s * u * 0.14, shY + torsoLen * 0.5, s * u * 0.118, hipY - u * 0.04); c.stroke(); }

    // ---------- adventure backpack (bounces a little behind the body) ----------
    const bpLag = Math.sin(ph * 2 - 0.7) * u * 0.012 * Math.min(1, P.stride) + (S.air ? -Math.max(-1, Math.min(1, S.jv / 3.7)) * u * 0.02 : 0);
    const bx = -u * 0.09, by = shY + u * 0.035 + bpLag, bw = u * 0.18, bh = torsoLen * 0.66;
    c.fillStyle = '#3a2a1c'; for (const s of [-1, 1]) c.fillRect(s * u * 0.085 - u * 0.015, shY - u * 0.01, u * 0.03, u * 0.07);
    c.fillStyle = PACK_D; c.beginPath(); c.roundRect(bx - u * 0.005, by + u * 0.005, bw + u * 0.01, bh, u * 0.045); c.fill();
    c.fillStyle = PACK; c.beginPath(); c.roundRect(bx, by, bw, bh, u * 0.045); c.fill();
    c.fillStyle = tone(PACK, -0.1); c.beginPath(); c.roundRect(bx + u * 0.02, by + bh * 0.52, bw - u * 0.04, bh * 0.38, u * 0.025); c.fill();
    c.fillStyle = tone(PACK, 0.12); c.beginPath(); c.roundRect(bx - u * 0.003, by - u * 0.005, bw + u * 0.006, bh * 0.3, [u * 0.045, u * 0.045, u * 0.02, u * 0.02]); c.fill();
    c.fillStyle = '#c9ced4'; for (const s of [-1, 1]) c.fillRect(s * u * 0.05 - u * 0.012, by + bh * 0.26, u * 0.024, u * 0.03);
    c.fillStyle = MAT; c.beginPath(); c.roundRect(bx - u * 0.025, by - u * 0.06, bw + u * 0.05, u * 0.06, u * 0.03); c.fill();
    c.fillStyle = tone(MAT, -0.25); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * (bw / 2 + u * 0.025), by - u * 0.03, u * 0.012, u * 0.03, 0, 0, 7); c.fill(); }
    c.fillStyle = col; c.beginPath(); c.arc(bx + bw - u * 0.03, by + bh * 0.7, u * 0.016, 0, 7); c.fill();

    for (const A of arms) if (!behind(A)) drawArm(A);

    // ---------- neck, head, hair, headband ----------
    c.save(); if (S.live && S.live.head) c.translate(S.live.head.x * u, S.live.head.y * u);   // live: your head moves
    const headY = shY - u * 0.115 + u * 0.035 * P.slump + u * 0.05 * P.slide + u * 0.02 * sprint, hr = u * 0.112;
    c.fillStyle = SKIN_D; c.fillRect(-u * 0.035, shY - u * 0.05, u * 0.07, u * 0.06);
    c.fillStyle = SKIN; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * hr * 0.98, headY + hr * 0.05, hr * 0.18, hr * 0.26, 0, 0, 7); c.fill(); }
    const hg = c.createRadialGradient(-hr * 0.35, headY - hr * 0.45, hr * 0.1, 0, headY, hr * 1.15); hg.addColorStop(0, HAIR_L); hg.addColorStop(1, HAIR);
    c.fillStyle = hg; c.beginPath(); c.ellipse(0, headY, hr, hr * 1.06, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(120,85,55,.55)'; c.lineWidth = Math.max(1, u * 0.006);
    for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * hr * 0.22, headY - hr * 0.95); c.quadraticCurveTo(k * hr * 0.3, headY - hr * 0.2, k * hr * 0.26 + hr * 0.05, headY + hr * 0.6); c.stroke(); }
    // ponytail on a spring: it trails the runner's bounce, jumps and lane changes
    const target = (S.air ? -Math.max(-1, Math.min(1, S.jv / 3.7)) * 0.6 : Math.sin(ph * 2) * 0.25 * Math.min(1, P.stride)) - S.lean * 0.5;
    tailV += ((target - tail) * 60 - tailV * 9) * Math.min(dt, 0.05); tail += tailV * Math.min(dt, 0.05);
    c.save(); c.translate(0, headY + hr * 0.55); c.rotate(tail * 0.7);
    c.fillStyle = HAIR; c.beginPath(); c.ellipse(0, hr * 0.55, hr * 0.32, hr * 0.62, 0, 0, 7); c.fill();
    c.fillStyle = HAIR_L; c.beginPath(); c.ellipse(-hr * 0.08, hr * 0.4, hr * 0.1, hr * 0.35, 0.1, 0, 7); c.fill();
    c.restore();
    c.fillStyle = col; c.beginPath(); c.ellipse(0, headY + hr * 0.52, hr * 0.2, hr * 0.12, 0, 0, 7); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(-hr * 1.0, headY - hr * 0.32, hr * 2.0, hr * 0.26);
    c.fillStyle = col; c.fillRect(-hr * 1.0, headY - hr * 0.22, hr * 2.0, hr * 0.07);
    band += dt * (6 + 10 * runAmt);
    for (const k of [0, 1]) { const w = Math.sin(band + k * 1.3) * hr * 0.25; c.fillStyle = k ? '#ffffff' : '#f0f0ec'; c.beginPath(); c.moveTo(hr * 0.15, headY - hr * 0.2); c.quadraticCurveTo(hr * (0.5 + k * 0.1), headY - hr * 0.1 + w, hr * (0.75 + k * 0.15), headY + hr * (0.05 + k * 0.12) + w); c.lineTo(hr * (0.68 + k * 0.15), headY + hr * (0.14 + k * 0.12) + w); c.quadraticCurveTo(hr * 0.42, headY + w * 0.5, hr * 0.12, headY - hr * 0.08); c.fill(); }

    c.restore();
    // smash burst
    if (P.smash > 0.05) { c.strokeStyle = `rgba(255,210,63,${P.smash})`; c.lineWidth = u * 0.025; c.beginPath(); c.arc(0, shY - u * 0.25, u * (0.3 + 0.25 * (1 - P.smash)), 0, 7); c.stroke(); }
    c.restore();
  }
  return { draw, pose };
};
const RUNNER = makeRunner();
const GHOST = makeRunner();
