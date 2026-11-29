/* ================================================================
   STRIDE RUN — Negros Heritage Run: a six-minute virtual route (and its 90-second preview)
   Silay sunrise → Talisay → Bacolod → Bago via Ma-ao → La Carlota → La Castellana sunset
   → starlit Kanlaon foothills → Canlaon City the next morning.

   Everything is staged on the ACTIVE workout clock (g.t, which stops while paused or while the camera
   can't see you). Route time rt runs 0..360 s; the preview runs the same route 4x faster.
   Places sit at a planned world position wz = rt / k * VREF, so they arrive on time at the route's
   steady pace, and the scenery band, landmarks, obstacles and bridges always agree with each other.
   Obstacles are ordinary game objects (the game loop does lanes, hits and scoring); every one fills a
   single lane, so a sidestep always gets past it. Pasted into the game by build.py (after NEGROS).
   ================================================================ */
const ROUTE = (() => {
  const LEN = 360, ZS = 64;                              // route seconds · spawn distance
  let VREF = 8.5;                                         // route pace (units/s): 8.5, or by intensity on /v4/
  const intensity = () => (typeof V4 !== 'undefined' && V4 ? (opts.intensity || 'normal') : 'calm');
  const vref = () => ({ calm: 8.5, easy: 8.5, normal: 9.5, hard: 10.8 })[intensity()];
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const STAGES = [
    { key: 'silay', name: 'Silay', light: 'Sunrise', sub: 'Heritage houses and San Diego Pro-Cathedral', t0: 0 },
    { key: 'talisay', name: 'Talisay', light: 'Morning', sub: 'The Ruins across the cane', t0: 40 },
    { key: 'bacolod', name: 'Bacolod', light: 'Midday', sub: 'Plaza, inasal and the MassKara block', t0: 80 },
    { key: 'bago', name: 'Bago via Ma-ao', light: 'Afternoon', sub: 'Ma-ao rice paddies', t0: 155 },
    { key: 'lacarlota', name: 'La Carlota', light: 'Late afternoon', sub: 'Cane country and the plaza', t0: 205 },
    { key: 'lacastellana', name: 'La Castellana', light: 'Sunset', sub: 'Mt. Kanlaon on the horizon', t0: 255 },
    { key: 'foothills', name: 'Kanlaon foothills', light: 'Starlit night', sub: 'Fireflies and a timber bridge', t0: 305, notStop: true },
    { key: 'canlaon', name: 'Canlaon City', light: 'Next morning', sub: 'Produce stands and the finish', t0: 345 },
  ];
  STAGES.forEach((s, i) => { s.t1 = i + 1 < STAGES.length ? STAGES[i + 1].t0 : LEN; });
  const STOPS = STAGES.filter(s => !s.notStop).map(s => s.name);
  const ASSETS = {
    silay: ['silay_house', 'banderitas', 'cathedral_silay', 'pothole'], talisay: ['talisay_ruins', 'cut_cane'],
    bacolod: ['bacolod_bandstand', 'church_bacolod', 'inasal_stall', 'masskara_dancer', 'capitol_lagoon', 'banderitas'],
    bago: ['maao_rice_paddy', 'bridge_intact', 'bridge_gap'], lacarlota: ['locomotive', 'la_carlota_plaza', 'pothole', 'banderitas', 'maao_rice_paddy'],
    lacastellana: [], foothills: ['firefly', 'bridge_intact', 'bridge_gap'], canlaon: ['produce_stall', 'banderitas'],
  };
  // stretches with nothing to dodge (recovery, views, the finish)
  const CLEAR = [[0, 9], [30, 41], [108, 156], [242, 256], [280, 305], [344, 360]];
  // obstacles (route second at which it reaches you · lane): all single-lane, so sidestepping always works
  const OBST = [
    { t: 20, ob: 'pothole', lane: 1 }, { t: 58, ob: 'cutcane', lane: 0 },
    { t: 92, ob: 'barricade', lane: -1 }, { t: 100, ob: 'barricade', lane: 1 },
    { t: 238, ob: 'pothole', lane: -1 }, { t: 262, ob: 'branch', lane: 1 },
  ];
  // fictional crossings: centre (route s), length (units), the damaged lane (art, warning cue and collision all use it)
  const BRIDGES = [{ c: 185, len: 9, gap: 0, kind: 'farm' }, { c: 324, len: 11, gap: -1, kind: 'timber' }];
  // landmarks (route second they reach you, side offset x in lanes, width in lanes)
  const LANDS = [
    { t: 36, key: 'cathedral_silay', x: 6.6, w: 6.4 }, { t: 65, key: 'talisay_ruins', x: -7.4, w: 7.2 },
    { t: 106, key: 'bacolod_bandstand', x: 3.9, w: 3.5 }, { t: 111, key: 'church_bacolod', x: 8.4, w: 5.8 },
    { t: 119, key: 'inasal_stall', x: -3.1, w: 2.7 }, { t: 126, key: 'masskara_dancer', x: 2.55, w: 1.2 },
    { t: 148, key: 'capitol_lagoon', x: -9.2, w: 9.5 }, { t: 228, key: 'locomotive', x: -3.9, w: 4.4 },
    { t: 250, key: 'la_carlota_plaza', x: 4.5, w: 4.6 },
    { t: 348, key: 'produce_stall', x: 3.05, w: 2.5 }, { t: 351, key: 'produce_stall', x: -3.05, w: 2.5 },
    { t: 354, key: 'produce_stall', x: 3.05, w: 2.5 }, { t: 357, key: 'produce_stall', x: -3.05, w: 2.5 },
  ];
  const FLAGS = [14, 116, 124, 132, 247, 358];            // banderitas strands across the road
  // /v4/ challenge layer: a mission at every stop (stars), carabao chases, the five hidden iWarehouse gems
  const MISSIONS = {
    silay: { text: 'Collect 20 coins', stat: 'coins', n: 20 }, talisay: { text: 'Make 4 clean moves', stat: 'clears', n: 4 },
    bacolod: { text: 'Collect 8 golden mangoes', stat: 'mangoes', n: 8 }, bago: { text: 'Cross Ma-ao with no hits', stat: 'nohit' },
    lacarlota: { text: 'Outrun the runaway carabao', stat: 'escapes', n: 1 }, lacastellana: { text: 'Smash 3 cane crates', stat: 'smashed', n: 3 },
    foothills: { text: 'Cross the night bridge with no hits', stat: 'nohit', starTo: 'Canlaon City' },
  };
  const CHASE_T = { easy: [214], normal: [214, 66], hard: [214, 66, 168] };   // runaway carabaos (arm pumps), route seconds
  const GEM_T = [26, 71, 197, 236, 333];
  // light: multiply colours for the sky (top / horizon) and the world, a warm glow at the horizon,
  // stars, fireflies and the predawn gold strip — interpolated smoothly on route time
  const LIGHT = [
    { t: 0, top: [0.86, 0.78, 0.9], hz: [1, 0.78, 0.62], world: [1, 0.85, 0.74], glow: [255, 168, 112, 0.5], stars: 0, fire: 0, gold: 0 },
    { t: 22, top: [0.96, 0.93, 0.97], hz: [1, 0.9, 0.8], world: [1, 0.94, 0.87], glow: [255, 190, 140, 0.25], stars: 0, fire: 0, gold: 0 },
    { t: 45, top: [1, 1, 1], hz: [1, 0.98, 0.95], world: [1, 0.99, 0.96], glow: [255, 230, 190, 0.06], stars: 0, fire: 0, gold: 0 },
    { t: 155, top: [1, 1, 1], hz: [1, 1, 1], world: [1, 1, 1], glow: [255, 240, 200, 0], stars: 0, fire: 0, gold: 0 },
    { t: 180, top: [1, 0.98, 0.95], hz: [1, 0.93, 0.84], world: [1, 0.95, 0.85], glow: [255, 210, 150, 0.12], stars: 0, fire: 0, gold: 0 },
    { t: 240, top: [0.98, 0.9, 0.86], hz: [1, 0.8, 0.6], world: [1, 0.86, 0.68], glow: [255, 175, 105, 0.28], stars: 0, fire: 0, gold: 0 },
    { t: 272, top: [0.78, 0.6, 0.74], hz: [1, 0.58, 0.44], world: [1, 0.72, 0.54], glow: [255, 120, 80, 0.5], stars: 0, fire: 0, gold: 0 },
    { t: 292, top: [0.36, 0.3, 0.6], hz: [0.86, 0.46, 0.46], world: [0.64, 0.52, 0.66], glow: [255, 110, 90, 0.22], stars: 0.35, fire: 0, gold: 0 },
    { t: 306, top: [0.1, 0.12, 0.3], hz: [0.2, 0.22, 0.42], world: [0.4, 0.46, 0.74], glow: [120, 140, 255, 0], stars: 1, fire: 1, gold: 0 },
    { t: 335, top: [0.1, 0.12, 0.3], hz: [0.22, 0.24, 0.44], world: [0.4, 0.46, 0.74], glow: [120, 140, 255, 0], stars: 1, fire: 1, gold: 0 },
    { t: 341, top: [0.3, 0.3, 0.5], hz: [0.8, 0.64, 0.5], world: [0.56, 0.55, 0.7], glow: [255, 200, 120, 0.15], stars: 0.35, fire: 0.3, gold: 0.7 },
    { t: 346, top: [0.9, 0.88, 0.95], hz: [1, 0.86, 0.68], world: [1, 0.92, 0.8], glow: [255, 200, 140, 0.32], stars: 0, fire: 0, gold: 0.25 },
    { t: 360, top: [0.97, 0.96, 0.99], hz: [1, 0.94, 0.85], world: [1, 0.97, 0.92], glow: [255, 220, 170, 0.12], stars: 0, fire: 0, gold: 0 },
  ];
  const mix = (a, b, f) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * f) : a + (b - a) * f;
  function lightAt(t) {
    let i = 0; while (i < LIGHT.length - 2 && LIGHT[i + 1].t <= t) i++;
    const A = LIGHT[i], B = LIGHT[i + 1], f = Math.max(0, Math.min(1, (t - A.t) / (B.t - A.t))), s = f * f * (3 - 2 * f);
    const out = {}; for (const k in A) if (k !== 't') out[k] = mix(A[k], B[k], s);
    return out;
  }

  /* ---------------- state ---------------- */
  const on = () => !!(MODES[mode] && MODES[mode].route);
  const k = () => LEN / ((MODES[mode] && MODES[mode].secs) || LEN);          // 1 for the full route, 4 for the preview
  const live = () => g && state !== 'lobby';
  const rt = () => (live() ? Math.min(LEN, g.t * k()) : 0);
  const wzOf = (t) => t / k() * VREF;                                         // planned world position of a route time
  const rtOf = (wz) => (state === 'lobby' ? 0 : wz * k() / VREF);
  const stageIndex = (t) => { let i = 0; while (i + 1 < STAGES.length && STAGES[i + 1].t0 <= t) i++; return i; };
  let S = null;                                                               // per-run state
  const snap = () => ({ coins: g.coins, mangoes: g.mangoes, clears: g.clears, smashed: g.smashed, escapes: g.escapes, hits: g.hitN || 0 });
  function reset() {
    VREF = vref();
    S = { spawned: new Set(), stage: -1, finishToast: false, stops: [], flies: [], gen: 3 * VREF, powerT: 18, snap: null, mission: null, done: {}, stars: {}, results: [] };
    if (intensity() !== 'calm') g.rowN = TUTORIAL.length;    // the route has its own warm start; skip the tutorial rows
    // collectible trails every ~4 real seconds, away from obstacles, bridges and the clear stretches
    const K = k(), busy = (t) => CLEAR.some(([a, b]) => t > a - 1 && t < b) || BRIDGES.some(B => Math.abs(t - B.c) < 4 * K) || OBST.some(o => Math.abs(t - o.t) < 2.4 * K);
    S.coins = [];
    for (let t = 11, n = 0; t < LEN - 16; t += 4 * K) {
      if (busy(t)) continue;
      const near = OBST.filter(o => Math.abs(o.t - t) < 5 * K).map(o => o.lane), lanes = [-1, 0, 1].filter(l => !near.includes(l));
      S.coins.push({ t, lane: lanes[Math.floor(hash(t * 3.1) * lanes.length)], mango: ++n % 4 === 0 });
    }
    preload(0); preload(1);
  }
  function preload(i) { const st = STAGES[i]; if (st && typeof NEGROS !== 'undefined') NEGROS.load(NEGROS.BASE.concat(ASSETS[st.key])); }

  // what grows beside the road at a world position
  function zoneAt(wz) {
    const t = rtOf(wz);
    if (t < 26) return { veg: 'town', walk: true, houses: true, lamps: true };
    if (t < 40) return { veg: 'plaza', walk: true, lamps: true };
    if (t < 80) return { veg: 'cane', cane: 1.25, gap: t > 57 && t < 72 ? -1 : 0, fence: true };
    if (t < 155) return { veg: 'city', walk: true, lamps: true, waterL: t > 137, crowd: t > 119 && t < 134 };
    if (t < 217) return { veg: 'paddy', canal: true, fence: true, carabao: true, tufts: true };
    if (t < 255) return { veg: 'cane', cane: 1.2, gap: t > 241 ? 1 : 0, fence: true };
    if (t < 305) { const f = Math.max(0, Math.min(1, (t - 258) / 24)); return { veg: 'cane', cane: 1.1 - 0.82 * f, fence: true, tufts: true }; }
    if (t < 345) return { veg: 'forest', dense: t < 335 };
    return { veg: 'town', walk: true, lamps: true };
  }

  /* ---------------- missions and stars (/v4/) ---------------- */
  function missionState() {
    const M = S && S.mission; if (!M || !S.snap) return null;
    const now = snap(), hits = now.hits - S.snap.hits;
    if (M.stat === 'nohit') return { M, have: hits === 0 ? 1 : 0, need: 1, done: false, failed: hits > 0, hits };
    const have = now[M.stat] - S.snap[M.stat];
    return { M, have, need: M.n, done: have >= M.n, hits };
  }
  // close the stage that just ended: 1 star for getting there, 1 for the mission, 1 for no hits
  function closeStage(i) {
    const st = STAGES[i]; if (!st || !S.snap) return;
    const ms = missionState(), hits = (snap().hits - S.snap.hits);
    const missionOk = !!ms && (ms.M.stat === 'nohit' ? hits === 0 : ms.done);
    if (ms) { S.done[st.key] = missionOk; S.results.push({ stage: st.name, text: ms.M.text, ok: missionOk }); }
    const name = st.notStop ? (MISSIONS[st.key] && MISSIONS[st.key].starTo) : st.name;
    if (!name) return;
    const prev = S.stars[name] || { reached: 1, mission: 0, clean: 1 };
    if (ms) prev.mission = missionOk ? 1 : 0;
    if (hits > 0) prev.clean = 0;
    S.stars[name] = prev;
  }
  function finish() {
    if (!S || intensity() === 'calm') return null;
    if (S.stage >= 0) { closeStage(S.stage); S.stage = -2; }
    const out = {};
    for (const n of STOPS) { const r = S.stars[n]; out[n] = r ? r.reached + r.mission + r.clean : (S.stops.includes(n) ? 1 : 0); }
    return out;
  }
  const missionsDone = () => (S ? Object.values(S.done).filter(Boolean).length : 0);

  /* ---------------- per frame (game loop): stages, obstacles, collectibles ---------------- */
  function update(dt, v) {
    const t = rt(), K = k(), travel = g.travel;
    const si = stageIndex(t);
    if (si !== S.stage) {
      if (S.stage >= 0 && intensity() !== 'calm') closeStage(S.stage);
      S.stage = si; const st = STAGES[si];
      if (intensity() !== 'calm') { S.mission = MISSIONS[st.key] || null; S.snap = snap(); S.missionFlash = false; if (!st.notStop && !S.stars[st.name]) S.stars[st.name] = { reached: 1, mission: 0, clean: 1 }; }
      preload(si + 1); preload(si + 2);
      if (!st.notStop) { S.stops.push(st.name); if (si > 0) { g.points += 100; sfx.discover(); } }
      const ms = intensity() !== 'calm' && MISSIONS[st.key];
      toast(si === 0 ? 'Negros Heritage Run · virtual route' : st.light + (st.notStop ? '' : ' · stop ' + S.stops.length + ' of 7'), st.name, ms ? '🎯 ' + ms.text : st.sub);
    }
    if (!S.finishToast && t >= 350) { S.finishToast = true; toast('Finish ahead · all seven stops', 'Canlaon City', STOPS.join(' · ')); }
    const due = (key, wz) => wz - travel <= ZS && !S.spawned.has(key) && (S.spawned.add(key), true);
    for (const o of OBST) {
      const wz = wzOf(o.t);
      if (!due('o' + o.t, wz)) continue;
      const kind = o.ob === 'branch' ? 'bar' : 'hurdle';
      objs.push({ z: wz - travel, lane: o.lane, kind, art: o.ob, done: false, v: 0 });
      const L = o.ob === 'branch' ? ['DUCK OR MOVE', '#18a9e0'] : o.ob === 'barricade' ? ['JUMP OR MOVE', '#ff9a1f'] : ['HOP OR MOVE', '#ff9a1f'];
      rows.push({ z: wz - travel, text: L[0], color: L[1] });
    }
    for (const B of BRIDGES) {
      const wc = wzOf(B.c), w0 = wc - B.len / 2, n = Math.max(3, Math.round(B.len / 2.2)), TL = B.len / n;
      if (!due('b' + B.c, w0 - 2)) continue;
      for (let i = 1; i < n - 1; i++) objs.push({ z: w0 + (i + 0.5) * TL - travel, lane: B.gap, kind: 'block', art: 'gap', done: false, v: 0 });
      rows.push({ z: w0 + TL - travel, text: B.gap === 0 ? 'MOVE ← →' : B.gap < 0 ? 'MOVE →' : 'MOVE ←', color: '#2fd99e' });
    }
    for (const c of S.coins) {
      const wz = wzOf(c.t);
      if (!due('c' + c.t, wz)) continue;
      for (let i = 0; i < 5; i++) objs.push({ z: wz - travel + i * 1.6, lane: c.lane, kind: 'coin', done: false, mango: c.mango && i === 4 ? true : undefined });
    }
    updateFlies(dt, t);
    if (intensity() !== 'calm') challenges(dt, v, t);
  }
  // inside a window where nothing should be thrown at you?
  function quiet(tArr) {
    const K = k();
    if (CLEAR.some(([a, b]) => tArr > a - 0.6 * K && tArr < b + 0.3 * K)) return true;
    if (OBST.some(o => Math.abs(tArr - o.t) < 1.7 * K)) return true;
    if (GEM_T.some(x => Math.abs(tArr - x) < 1.7 * K)) return true;
    if (BRIDGES.some(B => Math.abs(tArr - B.c) < ((B.len / 2 + 24) / VREF) * K)) return true;   // the bridge approach is the challenge
    return tArr > LEN - 16;
  }
  function pickRow(tArr) {
    const st = STAGES[stageIndex(tArr)].key, I = intensity(), r = hash(g.rowN * 1.37 + tArr);
    if (st === 'lacastellana' && tArr < 280 && r < 0.6) return I === 'easy' ? 'crateSingle' : 'crateAll';   // the cane-crate mission
    if (I === 'easy') return ['blockLanes', 'mixed', 'hurdleSingle', 'barSingle', 'crateSingle', 'coinTrail', 'zigzag'][Math.floor(r * 7)];
    if (st === 'silay' || st === 'canlaon') return r < 0.5 ? 'coinTrail' : r < 0.8 ? 'zigzag' : 'blockLanes';
    return pickPattern();                                   // the full v1/v2 mix: jumps, ducks, crate smashes, lane blocks, mango arcs
  }
  function challenges(dt, v, t) {
    const K = k(), I = intensity(), travel = g.travel;
    // runaway carabao chases: pump your arms to escape (the La Carlota mission)
    for (const ct of CHASE_T[I] || []) {
      if (S.spawned.has('ch' + ct) || t < ct || g.chase) continue;
      S.spawned.add('ch' + ct); startChase();
    }
    // the five hidden iWarehouse gems, one row each (jump or hands-up to collect)
    GEM_T.forEach((gt, kk) => {
      if (g.gems[kk] || S.spawned.has('g' + kk)) return;
      const wz = wzOf(gt); if (wz - travel > ZS) return;
      S.spawned.add('g' + kk);
      if (intensity() === 'easy') {                        // Easy: one low hurdle with the gem above it; the other lanes stay open
        const lane = Math.floor(hash(kk * 9.1 + 3) * 3) - 1, z = wz - travel;
        objs.push({ z, lane, kind: 'hurdle', done: false, v: 0 }, { z: z + 1.4, lane, kind: 'gem', gemK: kk, h: 0.62, done: false });
        rows.push({ z, text: 'JUMP OR MOVE', color: '#ff9a1f' });
      } else spawnGemRow(wz - travel, kk);
    });
    // the row generator: denser through the route, quiet in the recovery stretches
    S.gen -= v * dt;
    if (S.gen <= 0) {
      const base = { easy: 3.3, normal: 2.35, hard: 1.8 }[I] || 2.6;
      S.gen = base * (1 - 0.2 * t / LEN) * VREF;
      const tArr = rtOf(travel + ZS);
      if (g.chase && g.chase.ph !== 'end') spawnChaseRow(ZS);
      else if (tArr > 108 && tArr < 152) spawnRow(ZS, 'mangoTrail');          // Bacolod festival: golden mangoes (the Bacolod mission)
      else if (!quiet(tArr) && tArr > 8) spawnRow(ZS, pickRow(tArr));
    }
    // power-ups now and then (Normal and Hard)
    if (I !== 'easy' && g.t >= S.powerT) {
      S.powerT = g.t + 22 + hash(g.t) * 10;
      const tArr = rtOf(travel + ZS + 6);
      if (!quiet(tArr)) objs.push({ z: ZS + 6, lane: Math.floor(hash(g.t * 3) * 3) - 1, kind: 'power', ptype: ['magnet', 'shield', 'double'][Math.floor(hash(g.t * 7) * 3)], done: false });
    }
    // mission complete?
    const ms = missionState();
    if (ms && ms.done && !S.missionFlash) { S.missionFlash = true; g.points += 150; flash('MISSION COMPLETE!', '#2fd99e'); sfx.cheer(); }
  }

  /* ---------------- drawing helpers ---------------- */
  const narrow = () => W < H * 0.9;
  const lat = (x) => (narrow() && Math.abs(x) > 2.3 ? Math.sign(x) * (2.3 + (Math.abs(x) - 2.3) * 0.62) : x);   // pull far-off landmarks in on phones
  const img = (key) => NEGROS.img(key);
  function blitImg(im, p, wU, flip) {
    const w = wU * p.u, h = w * im.naturalHeight / im.naturalWidth;
    if (w < 1 || p.x + w / 2 < 0 || p.x - w / 2 > W) return;
    if (!flip) ctx.drawImage(im, p.x - w / 2, p.y - h, w, h);
    else { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); }
  }
  const visible = (z) => z > -3 && z < 92;
  function lamp(z, x) {
    const p = project(z, x), top = project(z, x, 1.9), u = p.u;
    ctx.fillStyle = '#2f3a3a'; ctx.fillRect(p.x - u * 0.025, top.y, u * 0.05, p.y - top.y);
    ctx.fillRect(p.x - u * 0.06, top.y - u * 0.02, u * 0.12, u * 0.04);
    ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.roundRect(p.x - u * 0.06, top.y - u * 0.18, u * 0.12, u * 0.16, u * 0.03); ctx.fill();
    ctx.fillStyle = '#2f3a3a'; ctx.beginPath(); ctx.moveTo(p.x - u * 0.09, top.y - u * 0.18); ctx.lineTo(p.x, top.y - u * 0.27); ctx.lineTo(p.x + u * 0.09, top.y - u * 0.18); ctx.fill();
  }
  const SHIRTS = ['#ff4f73', '#ffd23f', '#3b82f6', '#22c55e', '#a855f7', '#ff7a1a', '#f472b6', '#14b8a6'], SKINS = ['#c98b5e', '#b97a4e', '#d9a173', '#a8693f'], PANTS = ['#2b3550', '#3a3a46', '#5b4636', '#1f4f6e'];
  // a festival spectator (simple original figure): rounded body, arms (some waving a little flag), head with hair
  function person(z, x, seed) {
    const p = project(z, x), u = p.u * 0.9, h = (0.9 + hash(seed) * 0.28) * u, c = SHIRTS[Math.floor(hash(seed * 3) * SHIRTS.length)];
    const skin = SKINS[Math.floor(hash(seed * 5) * SKINS.length)], pants = PANTS[Math.floor(hash(seed * 11) * PANTS.length)], wave = hash(seed * 7) > 0.5;
    const bob = QUALITY.reduced ? 0 : Math.max(0, Math.sin(clock * 5 + seed)) * h * 0.03, y0 = p.y - bob;
    ctx.fillStyle = 'rgba(20,15,10,.18)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, u * 0.16, u * 0.035, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = pants; ctx.lineCap = 'round'; ctx.lineWidth = u * 0.065;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(p.x + s * u * 0.045, y0 - h * 0.44); ctx.lineTo(p.x + s * u * 0.055, y0 - h * 0.02); ctx.stroke(); }
    ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(p.x, y0 - h * 0.6, u * 0.11, h * 0.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = skin; ctx.lineWidth = u * 0.045;
    ctx.beginPath(); ctx.moveTo(p.x - u * 0.1, y0 - h * 0.72); ctx.lineTo(p.x - u * 0.15, y0 - h * 0.48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x + u * 0.1, y0 - h * 0.72); if (wave) ctx.lineTo(p.x + u * 0.19, y0 - h * 0.98); else ctx.lineTo(p.x + u * 0.15, y0 - h * 0.48); ctx.stroke();
    if (wave) { const fx = p.x + u * 0.19, fy = y0 - h * 0.98; ctx.strokeStyle = '#6b5a40'; ctx.lineWidth = u * 0.015; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - u * 0.2); ctx.stroke();
      ctx.fillStyle = SHIRTS[Math.floor(hash(seed * 13) * SHIRTS.length)]; ctx.beginPath(); ctx.moveTo(fx, fy - u * 0.2); ctx.lineTo(fx + u * 0.14, fy - u * 0.15); ctx.lineTo(fx, fy - u * 0.1); ctx.fill(); }
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(p.x, y0 - h * 0.86, u * 0.075, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d1a18'; ctx.beginPath(); ctx.arc(p.x, y0 - h * 0.88, u * 0.077, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  }
  function roadSign(z, x, lines, bg, fg, w = 1.3) {
    const p = project(z, x), top = project(z, x, 1.55), u = p.u, bw = w * u, bh = 0.62 * u;
    ctx.fillStyle = '#8c8c8c'; for (const s of [-0.35, 0.35]) ctx.fillRect(p.x + s * bw - u * 0.025, top.y, u * 0.05, p.y - top.y);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(p.x - bw / 2, top.y - bh, bw, bh, u * 0.06); ctx.fill();
    ctx.strokeStyle = fg; ctx.lineWidth = Math.max(1, u * 0.025); ctx.beginPath(); ctx.roundRect(p.x - bw / 2 + u * 0.04, top.y - bh + u * 0.04, bw - u * 0.08, bh - u * 0.08, u * 0.04); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach(([txt, s], i) => { ctx.font = `${Math.max(6, s * u)}px 'Lilita One', sans-serif`; ctx.fillText(txt, p.x, top.y - bh + bh * (lines.length === 1 ? 0.5 : 0.36 + i * 0.36)); });
  }
  function flags(z) {
    const im = img('banderitas'), H2 = 2.55, X = 2.25;
    const L = project(z, -X, H2), R = project(z, X, H2), g0L = project(z, -X), g0R = project(z, X), u = L.u;
    ctx.fillStyle = '#b8863b'; for (const [a, b] of [[L, g0L], [R, g0R]]) ctx.fillRect(a.x - u * 0.035, a.y - u * 0.05, u * 0.07, b.y - a.y + u * 0.05);
    if (!im) return;
    const w = R.x - L.x, h = w * im.naturalHeight / im.naturalWidth, sway = QUALITY.reduced ? 0 : Math.sin(clock * 1.4 + z * 0.3) * 0.018;
    ctx.save(); ctx.translate((L.x + R.x) / 2, L.y); ctx.rotate(sway); ctx.drawImage(im, -w / 2, -h * 0.2, w, h); ctx.restore();
  }
  // un-warp a perspective deck tile to a flat texture once (near edge = bottom), so it can be laid on any lane strip
  const FLAT = {};
  function flatTile(key) {
    if (FLAT[key]) return FLAT[key];
    const im = img(key); if (!im) return null;
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    let d; try { d = x.getImageData(0, 0, c.width, c.height).data; } catch (e) { return (FLAT[key] = im); }
    const rows = [];
    for (let y = 0; y < c.height; y++) {
      let l = -1, r = -1, n = 0;
      for (let xx = 0; xx < c.width; xx++) if (d[(y * c.width + xx) * 4 + 3] > 140) { if (l < 0) l = xx; r = xx; n++; }
      if (l >= 0 && n > (r - l) * 0.9 && r - l > 40) rows.push([y, l, r]);     // a solid deck row (skips the legs below)
    }
    if (rows.length < 20) return (FLAT[key] = im);
    const out = document.createElement('canvas'); out.width = 160; out.height = 160; const o = out.getContext('2d');
    for (let j = 0; j < 160; j++) { const [y, l, r] = rows[Math.floor(j / 160 * rows.length)]; o.drawImage(c, l, y, r - l + 1, 1, 0, j, 160, 1); }
    out.naturalWidth = 160; out.naturalHeight = 160;
    return (FLAT[key] = out);
  }
  function deck(tex, lane, z0, z1) {                     // texture laid on one lane from z0 (near) to z1 (far), in slices
    const m = 8;
    for (let j = 0; j < m; j++) {
      const za = z0 + (z1 - z0) * j / m, zb = z0 + (z1 - z0) * (j + 1) / m;
      if (za < -1.6) continue;
      const a = project(za, lane - 0.5), a2 = project(za, lane + 0.5), b = project(zb, lane - 0.5);
      const sy = tex.naturalHeight * (1 - (j + 1) / m), sh = tex.naturalHeight / m;
      ctx.drawImage(tex, 0, sy, tex.naturalWidth, sh, a.x, b.y, a2.x - a.x, a.y - b.y + 1);
    }
  }
  function bridgeSpan(B, travel) {
    const wc = wzOf(B.c), z0 = wc - B.len / 2 - travel, z1 = wc + B.len / 2 - travel, n = Math.max(3, Math.round(B.len / 2.2)), TL = B.len / n;
    return { z0, z1, n, TL };
  }

  /* ---------------- world layers (called by the renderer) ---------------- */
  // flat rice paddies: flooded fields with rows of rice and low dikes, laid on the ground in perspective
  function drawFields(travel) {
    const quad = (x0, x1, za, zb, col) => { const a = project(za, x0), b = project(za, x1), c = project(zb, x1), d = project(zb, x0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.fill(); };
    const step = 2;
    for (let wz = Math.floor((travel - 2) / step) * step; wz < travel + 120; wz += step) {
      const z0 = Math.max(-1.6, wz - travel), z1 = wz + step - travel; if (z1 < -1.6) continue;
      if (zoneAt(wz + step / 2).veg !== 'paddy') continue;
      const far = z0 > 45;
      for (const s of [-1, 1]) quad(s * 2.52, s * 30, z0, z1 + 0.05, far ? '#9fcf86' : '#8fc7a8');      // shallow water with sky in it
    }
    // dikes, then rows of young rice standing in the water, far to near, world-anchored so they glide with the road
    for (let wz = Math.ceil((travel - 2) / 7.5) * 7.5; wz < travel + 110; wz += 7.5) {
      const z = wz - travel; if (z < -1.5 || zoneAt(wz).veg !== 'paddy') continue;
      for (const s of [-1, 1]) { quad(s * 2.52, s * 30, z, z + 0.32, '#9a8550'); quad(s * 2.52, s * 30, z + 0.32, z + 0.5, '#5f9a35'); }
    }
    const top = Math.floor((travel + 46) / 0.85) * 0.85;
    for (let wz = top; wz > travel - 2; wz -= 0.85) {
      const z = wz - travel; if (zoneAt(wz).veg !== 'paddy') continue;
      const a = Math.max(0, Math.min(1, (46 - z) / 16)); if (a <= 0) continue;
      const i = Math.round(wz / 0.85); ctx.globalAlpha = a;
      for (const s of [-1, 1]) NEGROS.blit(NEGROS.paddyRow(Math.floor(hash(i * 3.1 + s) * 4)), project(z, s * 8.9), 1, s < 0);
      ctx.globalAlpha = 1;
    }
  }
  function drawBridges(travel) {
    for (const B of BRIDGES) {
      const { z0, z1, n, TL } = bridgeSpan(B, travel);
      if (z1 < -2 || z0 > 95) continue;
      // water under the deck, then the deck: intact tiles, and gap tiles only in the damaged lane
      const q = (x0, x1, za, zb, col) => { const a = project(za, x0), b = project(za, x1), c = project(zb, x1), d = project(zb, x0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.fill(); };
      q(-3.2, 3.2, Math.max(-1.6, z0 - 0.6), z1 + 0.6, '#2f7fa8'); q(-3.2, 3.2, Math.max(-1.6, z0 - 0.6), z0 + 0.3, '#5aa6c8');
      const ok = flatTile('bridge_intact'), bad = flatTile('bridge_gap');
      for (let i = 0; i < n; i++) {
        const a = z0 + i * TL, b = a + TL; if (b < -1.6) continue;
        for (const lane of [-1, 0, 1]) {
          const damaged = lane === B.gap && i > 0 && i < n - 1, tex = damaged ? bad : ok;
          if (tex) deck(tex, lane, a, b); else q(lane - 0.5, lane + 0.5, a, b, damaged ? '#1d4f6a' : '#8a5a2e');
        }
      }
      // side beams + posts
      for (const s of [-1, 1]) {
        q(s * 1.5, s * 1.62, Math.max(-1.6, z0), z1, '#6b4423');
        for (let i = 0; i <= n; i++) { const zz = z0 + i * TL; if (zz < -1.5) continue; const p = project(zz, s * 1.58), t2 = project(zz, s * 1.58, 0.55); ctx.fillStyle = '#5a3a1e'; ctx.fillRect(p.x - p.u * 0.04, t2.y, p.u * 0.08, p.y - t2.y); }
        const a = project(Math.max(-1.6, z0), s * 1.58, 0.5), b = project(z1, s * 1.58, 0.5); ctx.strokeStyle = '#7a5230'; ctx.lineWidth = Math.max(1, a.u * 0.05); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  }
  function items(travel) {
    const out = [], t = rt();
    const push = (z, draw) => { if (visible(z)) out.push({ z, draw }); };
    // grid-based decor from the zone at each world position
    for (let wz = Math.ceil((travel - 3) / 8.5) * 8.5; wz < travel + 90; wz += 8.5) {
      const Z = zoneAt(wz), z = wz - travel, i = Math.round(wz / 8.5);
      if (Z.houses && img('silay_house')) for (const s of [-1, 1]) { const zz = z + (s > 0 ? 4.2 : 0); push(zz, () => blitImg(img('silay_house'), project(zz, s * lat(3.15)), narrow() ? 2.6 : 3.2, s < 0)); }
      if (Z.lamps) for (const s of [-1, 1]) { const zz = z + (s > 0 ? 2 : 6); if (!Z.houses || true) push(zz, () => lamp(zz, s * 2.3)); }
      if (Z.veg === 'paddy' && hash(i * 1.7) > 0.45) { const s = hash(i * 2.3) > 0.5 ? 1 : -1, zz = z + 5; push(zz, () => NEGROS.tree(project(zz, s * 3.2), 1.15, s > 0)); }
      if (Z.veg === 'city' && hash(i * 4.1) > 0.4) { const s = hash(i * 1.1) > 0.5 ? 1 : -1, zz = z + 3; push(zz, () => NEGROS.tree(project(zz, s * lat(3.6)), 0.9, s > 0)); }
    }
    for (let wz = Math.ceil((travel - 3) / 2.4) * 2.4; wz < travel + 80; wz += 2.4) {   // foothill forest: tall trees close on both verges
      const Z = zoneAt(wz); if (Z.veg !== 'forest') continue;
      const i = Math.round(wz / 2.4), z = wz - travel;
      for (const s of [-1, 1]) { const h = hash(i * 3.3 + s); if (!Z.dense && h < 0.55) continue; const zz = z + h * 1.2; push(zz, () => NEGROS.tree(project(zz, s * (2.55 + h * 1.4)), 1.05 + h * 0.5, s > 0)); }
    }
    for (let wz = Math.ceil((travel - 2) / 1.9) * 1.9; wz < travel + 50; wz += 1.9) {   // festival spectators on the sidewalks
      const Z = zoneAt(wz); if (!Z.crowd) continue;
      const i = Math.round(wz / 1.9), z = wz - travel;
      for (const s of [-1, 1]) for (let kk = 0; kk < 2; kk++) { const zz = z + kk * 0.9, x = s * (2.5 + hash(i * 5 + kk + s) * 0.6); push(zz, () => person(zz, x, i * 7 + kk * 3 + s)); }
    }
    for (const L of LANDS) {
      const z = wzOf(L.t) - travel, im = img(L.key); if (!im) continue;
      push(z, () => blitImg(im, project(z, lat(L.x)), L.w * (narrow() && Math.abs(L.x) > 5 ? 0.8 : 1)));
    }
    for (const f of FLAGS) { const z = wzOf(f) - travel; push(z, () => flags(z)); }
    // signs: Ma-ao, and an advance warning before each damaged bridge lane
    { const z = wzOf(160) - travel; push(z, () => roadSign(z, 2.5, [['MA-AO', 0.27], ['Bago City ▸', 0.15]], '#1f7a3f', '#ffffff', 1.4)); }
    // the Ma-ao paddies as two distant vistas (the fields beside the road are drawn flat, on the ground)
    for (const [tt, x] of [[166, -10.5], [188, 10.5], [209, -10.5]]) { const z = wzOf(tt) - travel, im = img('maao_rice_paddy'); if (im) push(z + 20, () => blitImg(im, project(z + 20, lat(x)), 11, x > 0)); }
    for (const B of BRIDGES) {
      const z = wzOf(B.c) - B.len / 2 - 24 - travel, txt = B.gap === 0 ? 'MIDDLE LANE OUT' : B.gap < 0 ? 'LEFT LANE OUT' : 'RIGHT LANE OUT';
      push(z, () => roadSign(z, B.gap > 0 ? -2.5 : 2.5, [['⚠ BRIDGE', 0.22], [txt, 0.13]], '#ffcc1f', '#2a2100', 1.45));
    }
    { const z = wzOf(LEN) - travel; push(z, () => drawFinish(z)); }
    return out;
  }
  // flat route obstacles (potholes) and props drawn from the object list
  function drawObstacle(o) {
    const p = project(o.z, o.lane), u = p.u;
    if (o.z < -2.5) return true;
    if (o.art === 'gap') return true;                    // drawn as part of the bridge deck
    if (o.art === 'pothole') {
      const im = img('pothole'); if (!im) return false;
      const a = project(o.z + 0.55, o.lane), b = project(o.z - 0.55, o.lane), w = u * 0.95;
      ctx.drawImage(im, p.x - w / 2, a.y, w, Math.max(2, b.y - a.y)); return true;
    }
    if (o.art === 'cutcane') { const im = img('cut_cane'); if (!im) return false; ctx.fillStyle = 'rgba(20,15,10,.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, u * 0.48, u * 0.07, 0, 0, 7); ctx.fill(); blitImg(im, p, 1.0); return true; }
    if (o.art === 'branch') {
      // a low limb from the nearest verge over one lane, leaves from the existing tree art
      const s = o.lane >= 0 ? 1 : -1, base = project(o.z, s * 2.35), top = project(o.z, s * 2.35, 1.6), tip = project(o.z, o.lane - s * 0.55, 1.02), mid = project(o.z, o.lane + s * 0.4, 1.12);
      ctx.strokeStyle = '#5b3a1e'; ctx.lineCap = 'round'; ctx.lineWidth = u * 0.12; ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
      ctx.lineWidth = u * 0.07; ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.quadraticCurveTo(mid.x, mid.y - u * 0.1, tip.x, tip.y); ctx.stroke();
      NEGROS.leaves(project(o.z, o.lane, 0.92), 1.25); NEGROS.leaves(project(o.z, s * 2.1, 1.35), 1.4);
      return true;
    }
    if (o.art === 'barricade') return false;             // the existing barricade art
    return false;
  }

  /* ---------------- light: sky, stars, world tint, glow, fireflies, a lit layer for lane edges ---------------- */
  let starCv = null, starKey = '';
  function stars(bgInfo) {
    const key = bgInfo ? bgInfo.key : W + 'x' + H;
    if (starCv && key === starKey) return starCv;
    starKey = key; starCv = document.createElement('canvas');
    const w = bgInfo ? bgInfo.bg.width : W, h = bgInfo ? bgInfo.bg.height : HZ; starCv.width = w; starCv.height = h;
    const c = starCv.getContext('2d');
    for (let i = 0; i < 260; i++) {                      // a fixed star field, drawn once
      const x = hash(i * 1.3) * w, y = Math.pow(hash(i * 2.7), 1.4) * h * 0.95, r = (0.8 + hash(i * 5.1) * 1.6) * Math.max(1, h / 420);
      c.globalAlpha = 0.45 + hash(i * 9.7) * 0.55; c.fillStyle = hash(i) > 0.85 ? '#ffe9b8' : '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    if (bgInfo && bgInfo.mask) { c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(bgInfo.mask, 0, 0); }
    return starCv;
  }
  const rgb = (a, s = 255) => `rgb(${Math.round(Math.min(1, a[0]) * s)},${Math.round(Math.min(1, a[1]) * s)},${Math.round(Math.min(1, a[2]) * s)})`;
  const div = (a, b) => a.map((v, i) => Math.min(1, v / Math.max(0.05, b[i])));
  let L = lightAt(0);
  function skyPass() {
    L = lightAt(rt());
    // the world tint is applied to everything later; the sky gets the rest of its colour now
    const top = div(L.top, L.world), hz = div(L.hz, L.world);
    if (top.some(v => v < 0.995) || hz.some(v => v < 0.995)) {
      ctx.save(); ctx.globalCompositeOperation = 'multiply';
      const gr = ctx.createLinearGradient(0, 0, 0, HZ + 2); gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(hz));
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, HZ + 2); ctx.restore();
    }
    if (L.stars > 0.01) {
      const info = NEGROS.skyInfo(), sc = stars(info);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, L.stars);
      ctx.drawImage(sc, info ? info.x : 0, 0); ctx.drawImage(sc, info ? info.x : 0, 0);   // twice: they stay bright under the night tint
      ctx.restore();
    }
  }
  function updateFlies(dt, t) {
    const want = lightAt(t).fire > 0.01 ? 12 : 0, fl = S.flies, travel = g.travel;
    while (fl.length < want) fl.push({ wz: travel + 4 + hash(fl.length * 3.7 + travel) * 22, s: fl.length % 2 ? 1 : -1, x: 2.05 + hash(fl.length * 1.9 + travel) * 1.6, y: 0.35 + hash(fl.length * 7.1) * 1.3, ph: hash(fl.length * 4.4) * 6.3, sp: 0.6 + hash(fl.length * 8.8) * 1.1 });
    if (!want) fl.length = 0;
    for (const f of fl) if (f.wz - travel < 1) { f.wz = travel + 16 + hash(f.ph * 13 + travel) * 10; f.x = 2.05 + hash(f.ph + travel) * 1.6; }
  }
  function lightPass(travel) {
    const w = L.world;
    if (w.some(v => v < 0.995)) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgb(w); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (L.glow[3] > 0.01) {                              // warm (or cool) light pooled at the horizon
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      const gr = ctx.createLinearGradient(0, HZ - H * 0.3, 0, HZ + H * 0.12), c = L.glow;
      gr.addColorStop(0, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0)`); gr.addColorStop(0.72, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3]})`); gr.addColorStop(1, `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0)`);
      ctx.fillStyle = gr; ctx.fillRect(0, HZ - H * 0.3, W, H * 0.42); ctx.restore();
    }
    if (L.gold > 0.01) {                                  // predawn: a pale gold strip widening at the horizon
      ctx.save(); ctx.globalCompositeOperation = 'screen'; const hh = H * 0.05 * (0.6 + L.gold);
      const gr = ctx.createLinearGradient(0, HZ - hh, 0, HZ + hh * 0.3); gr.addColorStop(0, 'rgba(255,214,140,0)'); gr.addColorStop(0.8, `rgba(255,214,140,${0.7 * L.gold})`); gr.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, HZ - hh, W, hh * 1.3); ctx.restore();
    }
    // separately lit layer: lane edges, moonlit bridge edges and the damaged-lane warning stay readable after dark.
    // It never paints over the runner (clipped around them).
    const dark = 1 - (w[0] + w[1] + w[2]) / 3;
    { const rp = project(0, player.x), u = rp.u; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(rp.x - u * 0.42, rp.y - u * (1.22 + player.jy), u * 0.84, u * (1.32 + player.jy)); ctx.clip('evenodd'); }
    if (dark > 0.12) {
      const a = Math.min(0.85, dark * 1.4);
      ctx.fillStyle = `rgba(235,240,255,${a * 0.75})`;
      for (const lx of [-1.55, 1.55]) { const p0 = project(60, lx), p1 = project(-1.6, lx); ctx.beginPath(); ctx.moveTo(p0.x - 0.02 * p0.u, p0.y); ctx.lineTo(p0.x + 0.02 * p0.u, p0.y); ctx.lineTo(p1.x + 0.02 * p1.u, p1.y); ctx.lineTo(p1.x - 0.02 * p1.u, p1.y); ctx.fill(); }
      const off = travel % 4.5;
      for (let z2 = 50 - off; z2 > -2; z2 -= 4.5) for (const lx of [-0.5, 0.5]) { const p0 = project(z2, lx), p1 = project(z2 - 2, lx); ctx.beginPath(); ctx.moveTo(p0.x - 0.025 * p0.u, p0.y); ctx.lineTo(p0.x + 0.025 * p0.u, p0.y); ctx.lineTo(p1.x + 0.025 * p1.u, p1.y); ctx.lineTo(p1.x - 0.025 * p1.u, p1.y); ctx.fill(); }
    }
    for (const B of BRIDGES) {
      const { z0, z1 } = bridgeSpan(B, travel); if (z1 < -2 || z0 > 70) continue;
      if (dark > 0.12) {                                  // moonlit deck edges
        ctx.strokeStyle = `rgba(210,225,255,${Math.min(0.9, dark * 1.3)})`;
        for (const s of [-1, 1]) { const a = project(Math.max(-1.6, z0), s * 1.52), b = project(z1, s * 1.52); ctx.lineWidth = Math.max(1, a.u * 0.03); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      // warning chevrons painted in the damaged lane all along the approach (same lane value as the art and the hits)
      for (let zz = z0 - 14; zz < z0 - 0.5; zz += 2.2) {
        if (zz < 3 || zz > 60) continue;                  // never painted over the runner
        const p = project(zz, B.gap), q = project(zz + 0.9, B.gap), u = p.u;
        ctx.fillStyle = `rgba(255,204,31,${0.85})`; ctx.beginPath(); ctx.moveTo(p.x - u * 0.3, p.y); ctx.lineTo(p.x, q.y); ctx.lineTo(p.x + u * 0.3, p.y); ctx.lineTo(p.x + u * 0.18, p.y); ctx.lineTo(p.x, q.y + (p.y - q.y) * 0.45); ctx.lineTo(p.x - u * 0.18, p.y); ctx.fill();
      }
    }
    ctx.restore();
    // fireflies: tiny yellow-green lights drifting between the trunks on both verges (never in the lanes)
    const fire = L.fire;
    if (fire > 0.01 && S && S.flies.length) {
      const im = img('firefly');
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const f of S.flies) {
        const z = f.wz - travel, still = QUALITY.reduced;
        const dx = still ? 0 : Math.sin(clock * 0.5 * f.sp + f.ph) * 0.25, dy = still ? 0 : Math.sin(clock * 0.8 * f.sp + f.ph * 2) * 0.12;
        const p = project(z, f.s * (f.x + dx), f.y + dy); if (p.u < 2) continue;
        const glow = fire * (still ? 0.85 : 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(clock * f.sp * 1.7 + f.ph), 2)), r = Math.max(2, Math.min(9, p.u * 0.035));
        const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 2.4); gr.addColorStop(0, `rgba(226,255,120,${glow})`); gr.addColorStop(1, 'rgba(226,255,120,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.4, 0, 7); ctx.fill();
        if (im) { ctx.globalAlpha = glow; const w = r * 2.2; ctx.drawImage(im, p.x - w / 2, p.y - w * 0.33, w, w * 0.66); ctx.globalAlpha = 1; }
      }
      ctx.restore();
    }
  }

  function hud() {
    const t = rt(), si = stageIndex(t), st = STAGES[si], ms = live() && intensity() !== 'calm' ? missionState() : null;
    let mission = null, missionDone = false;
    if (ms) {
      if (ms.M.stat === 'nohit') { mission = (ms.failed ? '✗ ' : '🎯 ') + ms.M.text; }
      else { missionDone = ms.done; mission = (ms.done ? '✓ ' : '🎯 ') + ms.M.text + (ms.done ? '' : ` · ${Math.min(ms.have, ms.need)}/${ms.need}`); }
    }
    return { dest: `${st.name} · ${st.light}`, dots: STAGES.map((x, i) => `<i class="${i < si ? 'done' : i === si ? 'now' : ''}"></i>`).join(''), mission, missionDone };
  }
  // keep the runner on the planned route: after a chase (or slow-mo) the pace eases back until places
  // arrive on time again, so the light, the missions and the landmarks stay in step
  function paceTarget() {
    if (!live() || g.chase) return VREF;
    const err = wzOf(rt()) - g.travel;
    return VREF * Math.max(0.8, Math.min(1.25, 1 + err / (VREF * 3)));
  }
  return { drawFields, on, rt, reset, update, vref: () => VREF, paceTarget, finish, missionsDone, intensity, MISSIONS, get stars() { return S ? S.stars : {}; }, get results() { return S ? S.results : []; }, zoneAt, items, drawBridges, drawObstacle, skyPass, lightPass, hud, preload, lightAt, stageIndex,
    STAGES, STOPS, OBST, BRIDGES, LANDS, CLEAR, wzOf, get stops() { return S ? S.stops : []; }, get flies() { return S ? S.flies : []; } };
})();
