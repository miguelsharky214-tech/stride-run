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
  const ED4 = typeof V4 !== 'undefined' && V4;           // Stride Run V4: the expanded route, a speed build-up, challenge rows
  const vref = () => (ED4 ? { easy: 8.0, normal: 8.8, hard: 9.6 } : { calm: 8.5, easy: 8.5, normal: 9.5, hard: 10.8 })[intensity()] || 8.5;
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  let STAGES = [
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
  let STOPS = STAGES.filter(s => !s.notStop).map(s => s.name);
  let ASSETS = {
    silay: ['silay_house', 'banderitas', 'cathedral_silay', 'pothole'], talisay: ['talisay_ruins', 'cut_cane'],
    bacolod: ['bacolod_bandstand', 'church_bacolod', 'inasal_stall', 'masskara_dancer', 'capitol_lagoon', 'banderitas'],
    bago: ['maao_rice_paddy', 'bridge_intact', 'bridge_gap'], lacarlota: ['locomotive', 'la_carlota_plaza', 'pothole', 'banderitas', 'maao_rice_paddy'],
    lacastellana: [], foothills: ['firefly', 'bridge_intact', 'bridge_gap'], canlaon: ['produce_stall', 'banderitas'],
  };
  // stretches with nothing to dodge (recovery, views, the finish)
  let CLEAR = [[0, 9], [30, 41], [108, 156], [242, 256], [280, 305], [344, 360]];
  // obstacles (route second at which it reaches you · lane): all single-lane, so sidestepping always works
  let OBST = [
    { t: 20, ob: 'pothole', lane: 1 }, { t: 58, ob: 'cutcane', lane: 0 },
    { t: 92, ob: 'barricade', lane: -1 }, { t: 100, ob: 'barricade', lane: 1 },
    { t: 238, ob: 'pothole', lane: -1 }, { t: 262, ob: 'branch', lane: 1 },
  ];
  // fictional crossings: centre (route s), length (units), the damaged lane (art, warning cue and collision all use it)
  let BRIDGES = [{ c: 185, len: 9, gap: 0, kind: 'farm' }, { c: 324, len: 11, gap: -1, kind: 'timber' }];
  // landmarks (route second they reach you, side offset x in lanes, width in lanes)
  let LANDS = [
    { t: 36, key: 'cathedral_silay', x: 6.6, w: 6.4 }, { t: 65, key: 'talisay_ruins', x: -7.4, w: 7.2 },
    { t: 106, key: 'bacolod_bandstand', x: 3.9, w: 3.5 }, { t: 111, key: 'church_bacolod', x: 8.4, w: 5.8 },
    { t: 119, key: 'inasal_stall', x: -3.1, w: 2.7 }, { t: 126, key: 'masskara_dancer', x: 2.55, w: 1.2 },
    { t: 148, key: 'capitol_lagoon', x: -9.2, w: 9.5 }, { t: 228, key: 'locomotive', x: -3.9, w: 4.4 },
    { t: 250, key: 'la_carlota_plaza', x: 4.5, w: 4.6 },
    { t: 348, key: 'produce_stall', x: 3.05, w: 2.5 }, { t: 351, key: 'produce_stall', x: -3.05, w: 2.5 },
    { t: 354, key: 'produce_stall', x: 3.05, w: 2.5 }, { t: 357, key: 'produce_stall', x: -3.05, w: 2.5 },
  ];
  let FLAGS = [14, 116, 124, 132, 247, 358];            // banderitas strands across the road
  // /v4/ challenge layer: a mission at every stop (stars), carabao chases, the five hidden iWarehouse gems
  let MISSIONS = {
    silay: { text: 'Collect 20 coins', stat: 'coins', n: 20 }, talisay: { text: 'Make 4 clean moves', stat: 'clears', n: 4 },
    bacolod: { text: 'Collect 8 golden mangoes', stat: 'mangoes', n: 8 }, bago: { text: 'Cross Ma-ao with no hits', stat: 'nohit' },
    lacarlota: { text: 'Outrun the runaway carabao', stat: 'escapes', n: 1 }, lacastellana: { text: 'Smash 3 cane crates', stat: 'smashed', n: 3 },
    foothills: { text: 'Cross the night bridge with no hits', stat: 'nohit', starTo: 'Canlaon City' },
  };
  let CHASE_T = { easy: [214], normal: [214, 66], hard: [214, 66, 168] };   // runaway carabaos (arm pumps), route seconds
  let GEM_T = [26, 71, 197, 236, 333];
  // light: multiply colours for the sky (top / horizon) and the world, a warm glow at the horizon,
  // stars, fireflies and the predawn gold strip — interpolated smoothly on route time
  let LIGHT = [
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

  /* ---------------- Stride Run V4: the expanded six-minute route (Update_Stride_Run_V4.md) ---------------- */
  // virtual km: a compressed virtual route, shown on the road signs (workout distance comes from the game)
  const STAGES4 = [
    { key: 'silay', name: 'Silay', light: 'Sunrise', sub: 'The plaza and San Diego Pro-Cathedral', t0: 0, km: 0 },
    { key: 'talisay', name: 'Talisay', light: 'Morning', sub: 'Talisay City, then The Ruins across the tubo', t0: 24, km: 6 },
    { key: 'bacolod', name: 'Bacolod', light: 'Midday', sub: 'Capitol Lagoon, the plaza, San Sebastian and MassKara', t0: 46, km: 14 },
    { key: 'murcia', name: 'Murcia', light: 'Midday', sub: 'Market street and green foothills', t0: 91, km: 29 },
    { key: 'maao', name: 'Ma-ao', light: 'Afternoon', sub: 'Rice paddies of Bago City', t0: 115, km: 41 },
    { key: 'bago', name: 'Bago City', light: 'Afternoon', sub: 'The town, then the long Bago bridge', t0: 141, km: 49 },
    { key: 'valladolid', name: 'Valladolid', light: 'Afternoon', sub: 'The boulevard by the sea · Guimaras on the right', t0: 166, km: 57 },
    { key: 'lacarlota', name: 'La Carlota', light: 'Late afternoon', sub: 'Cane country and the plaza', t0: 214, km: 70 },
    { key: 'lacastellana', name: 'La Castellana', light: 'Sunset', sub: 'Market, Mandayao Falls, the giant cross, Mt. Kanlaon', t0: 244, km: 92 },
    { key: 'foothills', name: 'Kanlaon foothills', light: 'Starlit night', sub: 'Fireflies and a timber crossing', t0: 305, km: 104, notStop: true },
    { key: 'canlaon', name: 'Canlaon City', light: 'Dawn', sub: 'Produce stalls and the finish', t0: 345, km: 118 },
  ];
  const ASSETS4 = {
    silay: ['silay_house', 'banderitas', 'cathedral_silay', 'pothole', 'cut_cane', 'carabao_chase'], talisay: ['talisay_ruins', 'cut_cane'],
    bacolod: ['capitol_lagoon', 'bacolod_bandstand', 'church_bacolod', 'inasal_stall', 'masskara_dancer', 'banderitas'], murcia: ['produce_stall'],
    maao: ['bridge_intact', 'bridge_gap', 'carabao_roadside', 'carabao_calf'], bago: ['coastal_house'], valladolid: ['coastal_house', 'seawall_post'],
    lacarlota: ['locomotive', 'la_carlota_plaza', 'pothole', 'banderitas'], lacastellana: ['produce_stall'], foothills: ['firefly', 'bridge_intact', 'bridge_gap'],
    canlaon: ['produce_stall', 'banderitas'],
  };
  // stretches kept clear of obstacles: the start, the cathedral view, the parade and lagoon, Bago town + the long bridge
  // + the coast (24 s+), the La Carlota square, Mandayao Falls + the cross + the Kanlaon reveal, the last 15 s
  const CLEAR4 = [[0, 6], [352, 360]];                                                    // only the start and the finish line are clear
  const SCENIC4 = [[145, 200], [236, 244], [258, 305], [344, 352]];
  const FEST4 = [64, 80];                                                                // the MassKara blocks: running lanes kept clear (coins and mangoes only)  // views: lighter rows (single obstacles, wider gaps), still a challenge
  const OBST4 = [{ t: 17, ob: 'pothole', lane: 1 }, { t: 33, ob: 'cutcane', lane: 0 }, { t: 54, ob: 'barricade', lane: -1 }, { t: 59, ob: 'barricade', lane: 1 }, { t: 231, ob: 'pothole', lane: -1 }];
  const BRIDGES4 = [{ c: 133, len: 9, gap: 0, kind: 'farm' }, { c: 325, len: 11, gap: -1, kind: 'timber' }];
  // opening landmarks (left/right as the runner looks forward: x < 0 is left)
  const LANDS4 = [
    { t: 4.2, key: 'cathedral_silay', x: 4.9, w: 5.4 },                                       // San Diego Pro-Cathedral, right, behind Silay plaza
    { t: 41.2, key: 'talisay_ruins', x: -5.6, w: 6.4, pl: true },                                       // The Ruins, left, across its lawn
    { t: 59.2, key: 'bacolod_bandstand', x: 4.3, w: 3.4 },                                    // Bacolod Public Plaza bandstand, right
    { t: 62.6, key: 'church_bacolod', x: -5.0, w: 5.2 },                                      // San Sebastian Cathedral, left
    { t: 98, key: 'produce_stall', x: 3.0, w: 2.4 }, { t: 106, key: 'produce_stall', x: 3.0, w: 2.4 },
    { t: 221, key: 'locomotive', x: -3.9, w: 4.4 }, { t: 240, key: 'la_carlota_plaza', x: 4.5, w: 4.6 }, { t: 252, key: 'produce_stall', x: 3.0, w: 2.4 },
    { t: 348, key: 'produce_stall', x: 3.05, w: 2.5 }, { t: 351, key: 'produce_stall', x: -3.05, w: 2.5 }, { t: 354, key: 'produce_stall', x: 3.05, w: 2.5 },
  ];
  const FLAGS4 = [2.5, 65, 68, 71, 74, 77, 239, 358];
  const MISSIONS4 = {
    silay: { text: 'Collect 6 coins', stat: 'coins', n: 6 }, talisay: { text: 'Make 2 clean moves', stat: 'clears', n: 2 },
    bacolod: { text: 'Collect 5 golden mangoes', stat: 'mangoes', n: 5 }, murcia: { text: 'Collect 7 coins at the market', stat: 'coins', n: 7 },
    maao: { text: 'Cross the farm bridge with no hits', stat: 'nohit' }, bago: { text: 'Collect 9 coins on the long bridge', stat: 'coins', n: 9 },
    valladolid: { text: 'Pump your arms 30 times by the sea', stat: 'pumps', n: 30 }, lacarlota: { text: 'Outrun the runaway carabao', stat: 'escapes', n: 1 },
    lacastellana: { text: 'Smash 3 crates at the market', stat: 'smashed', n: 3 }, foothills: { text: 'Cross the night bridge with no hits', stat: 'nohit', starTo: 'Canlaon City' },
  };
  const CHASE_T4 = { easy: [216], normal: [216, 94], hard: [216, 94, 186] };
  const GEM_T4 = [15, 40, 108, 202, 315];
  const LIGHT4 = [
    { t: 0, top: [0.86, 0.78, 0.9], hz: [1, 0.78, 0.62], world: [1, 0.85, 0.74], glow: [255, 168, 112, 0.5], stars: 0, fire: 0, gold: 0 },
    { t: 16, top: [0.95, 0.92, 0.97], hz: [1, 0.9, 0.8], world: [1, 0.93, 0.86], glow: [255, 190, 140, 0.25], stars: 0, fire: 0, gold: 0 },
    { t: 34, top: [1, 1, 1], hz: [1, 0.98, 0.95], world: [1, 0.99, 0.96], glow: [255, 230, 190, 0.06], stars: 0, fire: 0, gold: 0 },
    { t: 110, top: [1, 1, 1], hz: [1, 1, 1], world: [1, 1, 1], glow: [255, 240, 200, 0], stars: 0, fire: 0, gold: 0 },
    { t: 170, top: [1, 0.98, 0.96], hz: [1, 0.95, 0.88], world: [1, 0.97, 0.9], glow: [255, 215, 160, 0.1], stars: 0, fire: 0, gold: 0 },
    { t: 225, top: [0.98, 0.9, 0.86], hz: [1, 0.82, 0.62], world: [1, 0.87, 0.7], glow: [255, 178, 108, 0.26], stars: 0, fire: 0, gold: 0 },
    { t: 262, top: [0.92, 0.8, 0.82], hz: [1, 0.72, 0.55], world: [1, 0.8, 0.62], glow: [255, 150, 95, 0.36], stars: 0, fire: 0, gold: 0 },
    { t: 288, top: [0.78, 0.6, 0.74], hz: [1, 0.58, 0.44], world: [1, 0.72, 0.54], glow: [255, 120, 80, 0.5], stars: 0, fire: 0, gold: 0 },
    { t: 300, top: [0.42, 0.34, 0.62], hz: [0.88, 0.48, 0.46], world: [0.66, 0.54, 0.66], glow: [255, 110, 90, 0.24], stars: 0.35, fire: 0, gold: 0 },
    { t: 307, top: [0.1, 0.12, 0.3], hz: [0.2, 0.22, 0.42], world: [0.4, 0.46, 0.74], glow: [120, 140, 255, 0], stars: 1, fire: 1, gold: 0 },
    { t: 335, top: [0.1, 0.12, 0.3], hz: [0.22, 0.24, 0.44], world: [0.4, 0.46, 0.74], glow: [120, 140, 255, 0], stars: 1, fire: 1, gold: 0 },
    { t: 341, top: [0.3, 0.3, 0.5], hz: [0.8, 0.64, 0.5], world: [0.56, 0.55, 0.7], glow: [255, 200, 120, 0.15], stars: 0.35, fire: 0.3, gold: 0.7 },
    { t: 346, top: [0.9, 0.88, 0.95], hz: [1, 0.86, 0.68], world: [1, 0.92, 0.8], glow: [255, 200, 140, 0.32], stars: 0, fire: 0, gold: 0.25 },
    { t: 360, top: [0.97, 0.96, 0.99], hz: [1, 0.94, 0.85], world: [1, 0.97, 0.92], glow: [255, 220, 170, 0.12], stars: 0, fire: 0, gold: 0 },
  ];
  // the build-up: pace multiplier over the route (gentle start, brisk by La Carlota, fastest in the foothills,
  // easing for the long bridge, the coast and the finish) — about +45 % at its peak
  const MULT4 = [[0, 1], [24, 1.05], [46, 1.1], [91, 1.2], [115, 1.25], [141, 1.3], [148, 1.14], [166, 1.14], [200, 1.18], [214, 1.32], [244, 1.36], [260, 1.25], [305, 1.38], [335, 1.45], [345, 1.2], [360, 1.0]];
  if (ED4) { STAGES = STAGES4; ASSETS = ASSETS4; CLEAR = CLEAR4; OBST = OBST4; BRIDGES = BRIDGES4; LANDS = LANDS4; FLAGS = FLAGS4; MISSIONS = MISSIONS4; CHASE_T = CHASE_T4; GEM_T = GEM_T4; LIGHT = LIGHT4; }
  STAGES.forEach((s, i) => { s.t1 = i + 1 < STAGES.length ? STAGES[i + 1].t0 : LEN; });
  STOPS = STAGES.filter(s => !s.notStop).map(s => s.name);
  const RIVER = ED4 ? [148, 166] : null;                  // the long, intact Bago bridge (route seconds)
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
  // Virtual Marathon: the route clock follows your distance, not the time (Silay = 0 km, Canlaon City = your goal)
  const mara = () => !!(MODES[mode] && MODES[mode].marathon);
  const quests = () => intensity() !== 'calm' && !mara();      // missions and stars (off in the marathon: it is about the running)
  // Challenge (the V4 default): 3 lives, the route on a loop; every lap starts back at Silay, faster
  const laps = () => !!(MODES[mode] && MODES[mode].challenge);
  const lapF = () => (laps() && g ? 1 + 0.12 * (g.lap || 0) : 1);
  const rt = () => (live() ? (mara() ? (g.mara ? Math.min(LEN, LEN * g.mara.dist / g.mara.goal) : 0) : Math.min(LEN, (g.t - (g.lapT || 0)) * k())) : 0);
  // the plan: world position of every route moment, integrating the pace (constant on v2, building up on V4)
  const mult = (t) => { if (!ED4) return 1; let i = 0; while (i < MULT4.length - 2 && MULT4[i + 1][0] <= t) i++; const [a, x] = MULT4[i], [b, y] = MULT4[i + 1]; return x + (y - x) * Math.max(0, Math.min(1, (t - a) / (b - a))); };
  const DT = 0.25; let CUM = null, CUMKEY = '';
  function plan() {
    const key = k() + ':' + VREF; if (CUM && CUMKEY === key) return CUM;
    CUMKEY = key; CUM = new Float64Array(LEN / DT + 2); const K = k();
    for (let i = 1; i < CUM.length; i++) CUM[i] = CUM[i - 1] + VREF * mult((i - 0.5) * DT) * DT / K;
    return CUM;
  }
  function wzOf(t) { const C = plan(), f = Math.max(0, Math.min(LEN + DT, t)) / DT, i = Math.floor(f); return i + 1 < C.length ? C[i] + (C[i + 1] - C[i]) * (f - i) : C[C.length - 1] + (t - LEN) * VREF / k(); }
  function rtOf(wz) {
    if (state === 'lobby') return 0;
    const C = plan(); if (wz <= 0) return 0; if (wz >= C[C.length - 1]) return LEN + (wz - C[C.length - 1]) * k() / VREF;
    let lo = 0, hi = C.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m] <= wz) lo = m; else hi = m; }
    return (lo + (wz - C[lo]) / Math.max(1e-6, C[hi] - C[lo])) * DT;
  }
  const paceAt = (t) => VREF * mult(t);
  const stageIndex = (t) => { let i = 0; while (i + 1 < STAGES.length && STAGES[i + 1].t0 <= t) i++; return i; };
  let S = null;                                                               // per-run state
  const snap = () => ({ coins: g.coins, mangoes: g.mangoes, clears: g.clears, smashed: g.smashed, escapes: g.escapes, pumps: g.pumps, hits: g.hitN || 0 });
  function reset() {
    VREF = vref() * lapF(); CUM = null; plan();
    S = { spawned: new Set(), stage: -1, finishToast: false, stops: [], flies: [], gen: 3 * VREF, powerT: 18, snap: null, mission: null, done: {}, stars: {}, results: [] };
    if (intensity() !== 'calm') g.rowN = TUTORIAL.length;    // the route has its own warm start; skip the tutorial rows
    // collectible trails every ~4 real seconds, away from obstacles, bridges and the clear stretches
    const K = k(), busy = (t) => CLEAR.some(([a, b]) => t > a - 1 && t < b) || BRIDGES.some(B => Math.abs(t - B.c) < 4 * K) || OBST.some(o => Math.abs(t - o.t) < 2.4 * K);
    S.coins = [];
    for (let t = 11, n = 0; t < LEN - 16; t += (ED4 ? 9 : 4) * K) {   // (V4: a short trail every ~9 s, not every 4)
      if (busy(t)) continue;
      const near = OBST.filter(o => Math.abs(o.t - t) < 5 * K).map(o => o.lane), lanes = [-1, 0, 1].filter(l => !near.includes(l));
      S.coins.push({ t, lane: lanes[Math.floor(hash(t * 3.1) * lanes.length)], mango: ++n % (ED4 ? 5 : 4) === 0 });
    }
    preload(0); preload(1);
  }
  function preload(i) { const st = STAGES[i]; if (st && typeof NEGROS !== 'undefined') NEGROS.load(NEGROS.BASE.concat(ASSETS[st.key])); }

  // what grows beside the road at a world position
  function zoneAt(wz) {
    const t = rtOf(wz);
    if (ED4) return zone4(t);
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

  function zone4(t) {
    // Silay: the plaza (right) with the cathedral, heritage houses left; a tree-lined road; then cane both sides
    if (t < 6) return { veg: 'town', walk: true, lamps: true, houses: true, houseSide: -1, silayPlaza: true };
    if (t < 13) return { veg: 'forest', dense: true, mature: true };
    if (t < 24) return { veg: 'cane', cane: 1.2, fence: true };
    // Talisay: cane gives way to Talisay City proper, cane again, then a gap on the left shows The Ruins across its lawn
    if (t < 31) return { veg: 'town', walk: true, lamps: true, shops: 1, shopSign: 'TALISAY CITY' };
    if (t < 35) return { veg: 'cane', cane: 1.2, fence: true };
    if (t < 46) return { veg: 'cane', cane: 1.2, gap: t > 36.5 && t < 45 ? -1 : 0, ruinsLawn: t > 36.5 && t < 45, fence: t < 36.5 || t > 45 };
    // Bacolod: Capitol Park and Lagoon (right), the plaza and bandstand, San Sebastian, then the MassKara blocks
    if (t < 57) return { veg: 'city', walkL: true, park: true, shopsL: 0.7 };
    if (t < 64) return { veg: 'city', walk: true, lamps: true, plazaR: t < 61.5, shopsL: 0.5 };
    if (t < 80) return { veg: 'city', walk: true, lamps: true, crowd: true, fest: true };
    // leaving Bacolod: buildings fall away, a distinct stretch of cane, then roadside shops build into the Murcia market
    if (t < 82.5) return { veg: 'town', walk: true, lamps: true, shops: 0.35 };
    if (t < 88) return { veg: 'cane', cane: 1.2, fence: true };
    if (t < 91) return { veg: 'cane', cane: 1.1, caneShift: 2.8, walk: true, shops: (t - 88) / 3 * 0.8 + 0.15 };
    if (t < 115) return { veg: 'market', walk: true, lamps: true, cane: 1.1, caneShift: 2.8, market: true };
    if (t < 141) return { veg: 'paddy', canal: true, fence: true, tufts: true };
    if (t < RIVER[0]) return { veg: 'town', walk: true, lamps: true, coastal: true };
    if (t < RIVER[1]) return { veg: 'river', river: true };
    if (t < 172) return { veg: 'forest', dense: true, avenue: true };
    if (t < 214) return { veg: 'coast', sea: true, walkL: true, coastal: true };
    if (t < 244) return { veg: 'cane', cane: 1.2, gap: t > 235 ? 1 : 0, fence: true };
    if (t < 260) return { veg: 'market', walk: true, lamps: true, cane: 1.0, caneShift: 2.8, market: true, castellana: true };
    if (t < 280) return { veg: 'forest', dense: true, falls: true, gapR: t > 265 && t < 278 };
    if (t < 305) { const f = Math.max(0, Math.min(1, (t - 286) / 12)); return { veg: 'cane', cane: 1.1 - 0.82 * f, fence: true, tufts: true }; }
    if (t < 345) return { veg: 'forest', dense: t < 335 };
    return { veg: 'town', walk: true, lamps: true };
  }

  /* ---------------- missions and stars (/v4/) ---------------- */
  // Easy asks for about 70% of a counting mission (fewer rows reach you on Easy), rounding the number in its text too
  function scaleMission(M) {
    if (!M || !M.n || M.stat === 'nohit' || intensity() !== 'easy' || M.n < 2) return M;
    const n = Math.max(1, Math.round(M.n * 0.7));
    return Object.assign({}, M, { n, text: M.text.replace(String(M.n), String(n)).replace(/\b1 (clean move|crate|time)s\b/, '1 $1') });
  }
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
    if (!S || !quests()) return null;
    if (S.stage >= 0) { closeStage(S.stage); S.stage = -2; }
    const out = {};
    for (const n of STOPS) { const r = S.stars[n]; out[n] = r ? r.reached + r.mission + r.clean : (S.stops.includes(n) ? 1 : 0); }
    return out;
  }
  const missionsDone = () => (S ? Object.values(S.done).filter(Boolean).length : 0);

  /* ---------------- per frame (game loop): stages, obstacles, collectibles ---------------- */
  function update(dt, v) {
    for (const o of objs) if (o.crit) critMove(o);
    if (laps() && g.t - (g.lapT || 0) >= LEN) {            // lap done: back to Silay at sunrise, a bit faster (objects ahead keep their places)
      g.lap = (g.lap || 0) + 1; g.lapT = g.t; g.travel = 0; reset();
      g.points += 500; flash(`LAP ${g.lap + 1} · FASTER!`, '#ffd23f'); sfx.cheer();
    }
    const t = rt(), K = k(), travel = g.travel;
    const si = stageIndex(t);
    if (si !== S.stage) {
      if (S.stage >= 0 && quests()) closeStage(S.stage);
      S.stage = si; const st = STAGES[si];
      if (quests()) { S.mission = scaleMission(MISSIONS[st.key] || null); S.snap = snap(); S.missionFlash = false; if (!st.notStop && !S.stars[st.name]) S.stars[st.name] = { reached: 1, mission: 0, clean: 1 }; }
      preload(si + 1); preload(si + 2);
      if (!st.notStop) { S.stops.push(st.name); if (si > 0) { g.points += 100; sfx.discover(); } }
      const ms = quests() && MISSIONS[st.key];
      toast(si === 0 ? (mara() ? `Virtual Marathon · ${+(g.mara.goal / 1000).toFixed(1)} km` : laps() ? `Challenge · lap ${(g.lap || 0) + 1} · 3 lives` : 'Negros Heritage Run · virtual route') : st.light + (st.notStop ? '' : ' · stop ' + S.stops.length + ' of ' + STOPS.length), st.name, ms ? '🎯 ' + ms.text : st.sub);
    }
    if (!S.finishToast && t >= 350 && !mara()) { S.finishToast = true; if (laps()) toast('Lap ' + ((g.lap || 0) + 1) + ' done ahead', 'Canlaon City', 'Next lap: back to Silay, faster'); else toast('Finish ahead · all ' + STOPS.length + ' stops', 'Canlaon City', STOPS.join(' · ')); }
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
      for (let i = 0; i < 3; i++) objs.push({ z: wz - travel + i * 1.6, lane: c.lane, kind: 'coin', done: false, mango: c.mango && i === 2 ? true : undefined });
    }
    updateFlies(dt, t);
    if (intensity() !== 'calm') challenges(dt, v, t);
  }
  // inside a window where nothing should be thrown at you?
  // ---- Crossing animals and rolling watermelons, by area (route seconds). Small ones you jump; big ones you dodge
  // by changing lane. They are never smashed: a touch costs a life (or points on the timed routes).
  const CRIT_AREAS = [
    [30, 46, 'chicken'], [91, 115, 'melon'], [115, 141, 'chicken'], [141, 147, 'melon'], [214, 244, 'chicken'],
    [262, 300, 'monkey'], [306, 344, 'deer'], [345, 351, 'melon'],
  ];
  const CRIT = {   // dodge, when it starts moving (z), and the row label
    chicken: { kind: 'hurdle', z0: 17, label: ['CHICKEN! JUMP', '#ff9a1f'] },
    melon: { kind: 'hurdle', z0: 30, label: ['WATERMELON! JUMP', '#ff4f73'] },
    monkey: { kind: 'block', z0: 30, settle: 10, label: ['MONKEY! MOVE ← →', '#2fd99e'] },
    deer: { kind: 'block', z0: 36, settle: 11, label: ['DEER! MOVE ← →', '#2fd99e'] },
  };
  const critAt = (t) => { const a = CRIT_AREAS.find(([x, y]) => t >= x && t < y); return a ? a[2] : null; };
  function spawnCritter(z, type, tArr) {
    const C = CRIT[type], R = (n) => hash(g.rowN * 3.7 + n + tArr);
    const me = Math.round(player.target), side = R(1) < 0.5 ? -1 : 1;
    const target = R(2) < 0.6 ? me : [-1, 0, 1][Math.floor(R(3) * 3)];     // most often heads for your lane
    const from = side * 2.7, to = -side * 2.7;
    const o = { z, lane: from, kind: C.kind, done: false, art: 'critter', crit: type, from, to, target, z0: C.z0, settle: C.settle, dir: -side, seed: R(4) };
    if (!C.settle) { const f0 = (target - from) / (to - from); o.zEnd = C.z0 - C.z0 / f0; }   // crossing: in your lane right as it reaches you
    objs.push(o); rows.push({ z, text: C.label[0], color: C.label[1] });
    g.rowN++; S.lastObsT = tArr;
  }
  function critMove(o) {
    const cl = (x) => Math.max(0, Math.min(1, x));
    if (o.settle) o.lane = o.from + (o.target - o.from) * cl((o.z0 - o.z) / (o.z0 - o.settle));
    else o.lane = o.from + (o.to - o.from) * cl((o.z0 - o.z) / (o.z0 - o.zEnd));
    o.moving = o.settle ? o.z > o.settle && o.z < o.z0 : o.z < o.z0;
  }
  function quiet(tArr) {
    const K = k();
    if (CLEAR.some(([a, b]) => tArr > a - 0.6 * K && tArr < b + 0.3 * K)) return true;
    if (OBST.some(o => Math.abs(tArr - o.t) < 1.7 * K)) return true;
    if (GEM_T.some(x => Math.abs(tArr - x) < 1.7 * K)) return true;
    if (BRIDGES.some(B => Math.abs(tArr - B.c) < ((B.len / 2 + (ED4 ? 12 : 24)) / paceAt(B.c)) * K)) return true;   // the bridge (and its gap) is the challenge
    return tArr > LEN - (ED4 ? 8 : 16);
  }
  // V4 challenge rows. Every row keeps at least one open lane (a sidestep always works); jumping, ducking or
  // smashing through the blocked lanes is the bonus route: coins and golden mangoes sit behind those obstacles.
  function quietRow(tArr) {
    const K = k();
    if (GEM_T.some(t => Math.abs(tArr - t) < 2.5 * K)) return;                                       // the gem row has its own hurdle
    const avoid = new Set(OBST.filter(o => Math.abs(tArr - o.t) < 3 * K).map(o => o.lane));
    for (const B of BRIDGES) if (B.gap !== null && B.gap !== undefined && Math.abs(tArr - B.c) < ((B.len / 2 + 14) / paceAt(B.c)) * K) avoid.add(B.gap);
    const order = [0, 1, 0, -1], n = (S.qn = (S.qn || 0) + 1);
    let lane = order[n % 4]; for (let i = 1; avoid.has(lane) && i < 4; i++) lane = order[(n + i) % 4];
    if (avoid.has(lane)) return;
    spawnRow4(ZS, n % 4 === 3 ? 'mangoTrail' : 'paceLine', lane);
  }
  // stage-themed looks for the same obstacles (same moves): coconuts and fishing nets by the sea, logs, rocks and branches in the forest
  function themeArt(kind, wz) {
    const Z = zoneAt(wz), h = hash(wz * 0.37);
    if (Z.sea) return kind === 'hurdle' ? 'coconuts' : kind === 'bar' ? 'net' : undefined;
    if (Z.veg === 'forest') return kind === 'hurdle' ? (h < 0.5 ? 'log' : 'rocks') : kind === 'bar' ? 'branch' : undefined;
    return undefined;
  }
  function spawnRow4(z, pat, lane0) {
    g.rowN++; g.last.push(pat); if (g.last.length > 10) g.last.shift();
    const at = g.travel + z, vs = g.rowN, R = () => hash(g.rowN * 7.31 + (spawnRow4.n = (spawnRow4.n || 0) + 1) * 1.7);
    const add = (lane, kind, dz = 0, extra) => objs.push(Object.assign({ z: z + dz, lane, kind, done: false, v: kind in { hurdle: 1, bar: 1, crate: 1, block: 1 } ? KANLAON.variantFor(kind, at, vs) : undefined, art: kind === 'block' ? 'canecart' : themeArt(kind, at + dz) }, extra));
    // Pickups (V4): about 40% of the old amount, golden mangoes only now and then, and most of them where you have to
    // commit: arcing over a hurdle, just behind a bar or a crate. Dodging into the free lane is safe but pays little.
    const mangoOK = () => (S.mg = (S.mg || 0) + 1) % 3 === 0;
    const coins = (lane, n = 4, dz = -3, mango = false) => { n = Math.max(1, Math.round(n * 0.4)); const mg = mango && mangoOK(); for (let i = 0; i < n; i++) add(lane, 'coin', dz - i * 1.6, mg && i === n - 1 ? { mango: true } : undefined); };
    const risky = (lane, kd) => { const mg = mangoOK();
      if (kd === 'hurdle') for (let i = 0; i < 2; i++) add(lane, 'coin', 0.9 + i * 1.3, { h: 0.6, mango: mg && i === 1 || undefined });   // over the hurdle: only a jump gets them
      else if (kd === 'bar' || kd === 'crate') for (let i = 0; i < 2; i++) add(lane, 'coin', 1.6 + i * 1.5, mg && i === 1 ? { mango: true } : undefined); };   // right behind it
    const lanes = [-1, 0, 1].sort(() => R() - 0.5); let [a, b, c] = lanes;
    if (R() < 0.6 && c === 0) [a, c] = [c, a];          // the centre lane is blocked more often, so staying in the middle isn't a free pass
    // Challenge after the opening: keep everyone moving. Each row blocks the lane the last row left open (where you
    // most likely are), so you step, jump, squat or smash about every 2.5 s, and the open lane moves every row.
    const weave = laps() && rtOf(at) > 30 && !['wallJump', 'wallDuck', 'paceLine', 'mangoTrail', 'zigzag'].includes(pat);
    const prevFree = S.free;
    if (weave && prevFree != null) { a = prevFree; [b, c] = [-1, 0, 1].filter(l => l !== a).sort(() => R() - 0.5); }
    const kindOf = { hurdle2: 'hurdle', bar2: 'bar', crate2: 'crate' };
    const gap2 = Math.max(10, g.speed * 2.2);            // a combo's second row comes 2.2 s after the first
    let label = null;
    switch (pat) {
      case 'hurdle1': case 'bar1': case 'crate1': { const kd = { hurdle1: 'hurdle', bar1: 'bar', crate1: 'crate' }[pat]; add(a, kd); risky(a, kd); label = { hurdle: ['JUMP OR MOVE', '#ff9a1f'], bar: ['DUCK OR MOVE', '#18a9e0'], crate: ['SMASH OR MOVE', '#ff4f73'] }[kd]; break; }
      case 'hurdle2': case 'bar2': case 'crate2': { const kd = kindOf[pat]; add(a, kd); add(b, kd); risky(a, kd); coins(c, 2); label = { hurdle: ['JUMP OR MOVE', '#ff9a1f'], bar: ['DUCK OR MOVE', '#18a9e0'], crate: ['SMASH OR MOVE', '#ff4f73'] }[kd]; break; }
      case 'mixed': add(a, 'hurdle'); add(b, 'bar'); risky(a, 'hurdle'); risky(b, 'bar'); label = ['PICK A LANE', '#2fd99e']; break;
      case 'cart1': add(a, 'block'); coins(b, 4); label = ['MOVE ← →', '#2fd99e']; break;
      case 'cart2': add(a, 'block'); add(b, 'block'); coins(c, 5, -3, true); label = ['MOVE ← →', '#2fd99e']; break;
      case 'slalom': { const seq = [a, b, a]; for (let i = 0; i < 3; i++) { add(seq[i], i % 2 ? 'crate' : 'hurdle', i * 8); coins(seq[(i + 1) % 3] === seq[i] ? c : seq[(i + 1) % 3], 2, i * 8 + 2); } label = ['WEAVE ← →', '#2fd99e']; break; }
      case 'paceLine': coins(lane0 ?? 0, 6, -2); break;
      // full-width rows (Normal/Hard): no lane is free, so everyone jumps or ducks; announced from far away
      case 'wallJump': add(-1, 'hurdle'); add(0, 'hurdle'); add(1, 'hurdle'); for (let i = 0; i < 3; i++) add(0, 'coin', 1.2 + i * 1.2, { mango: i === 1, h: 0.55 + (i === 1 ? 0.12 : 0) }); label = ['JUMP', '#ff9a1f']; break;
      case 'wallDuck': add(-1, 'bar'); add(0, 'bar'); add(1, 'bar'); coins(0, 3, 1.5); label = [duckLabel(), '#18a9e0']; break;
      // combos (second half, Normal/Hard): two rows 2.2 s apart whose free lanes differ, so you jump then duck, or move twice
      case 'comboJD': add(a, 'hurdle'); add(b, 'hurdle'); add(c, 'bar', gap2); add(a, 'bar', gap2); coins(c, 3, -2); coins(b, 3, gap2 - 2); label = ['JUMP, THEN DUCK', '#ffb020']; break;
      case 'comboMS': add(a, 'block'); add(b, 'crate'); add(c, 'crate', gap2); add(b, 'block', gap2); coins(c, 3, -2); coins(a, 3, gap2 - 2, true); label = ['MOVE, THEN SMASH', '#ff4f73']; break;
      case 'bonusLane': add(a, 'hurdle'); add(a, 'bar', 6); add(a, 'crate', 12); for (let i = 0; i < 3; i++) add(a, 'coin', 3 + i * 6, { mango: true }); coins(b, 3, 2); label = ['★ BONUS LANE', '#ffb020']; break;
      case 'mangoArc': add(a, 'hurdle'); for (let i = 0; i < 3; i++) add(a, 'coin', 1.2 + i * 1.2, { mango: true, h: 0.55 + (i === 1 ? 0.12 : 0) }); coins(b, 3); label = ['JUMP FOR MANGOES', '#ffb020']; break;
      case 'mangoTrail': for (let i = 0; i < 2; i++) add(lane0 ?? a, 'coin', -2 - i * 1.6, { mango: true }); break;
      case 'zigzag': { let l = a; const mg = mangoOK(); for (let i = 0; i < 4; i++) { add(l, 'coin', -2 - i * 2.2, mg && i === 3 ? { mango: true } : undefined); l = Math.max(-1, Math.min(1, l + (R() < 0.5 ? -1 : 1))); } break; }
      default: coins(a, 6, -3, true);
    }
    if (label) rows.push({ z, text: label[0], color: label[1] });
    if (weave) {
      // a zigzag coin trail between the rows, from where the last row left you to this row's open lane
      if (prevFree != null && prevFree !== c && R() < 0.35) for (let i = 0; i < 3; i++) { const f = i / 2; add(c + (prevFree - c) * f, 'coin', -8 - i * 2.2); }
      S.free = c;
    } else if (['wallJump', 'wallDuck'].includes(pat)) S.free = 0;
    if (objs.some(o => o.z >= z - 0.5 && ['hurdle', 'bar', 'crate', 'block'].includes(o.kind) && !o.done && o.z <= z + gap2 + 1)) S.lastObsT = rtOf(g.travel + z + (pat.startsWith('combo') ? gap2 : 0));
  }
  const duckLabel = () => (typeof opts !== 'undefined' && opts.fullSquat && !opts.seated ? 'SQUAT' : 'DUCK');
  // a light row for the scenic stretches: one obstacle, always two open lanes, coins behind
  function pickLight(tArr) {
    const I = intensity(), r = hash(g.rowN * 2.17 + tArr * 0.31), pool = I === 'easy' ? ['hurdle1', 'bar1', 'cart1', 'crate1', 'zigzag'] : I === 'hard' ? ['hurdle1', 'bar1', 'crate1', 'cart1', 'mangoArc', 'mixed', 'cart2'] : ['hurdle1', 'bar1', 'crate1', 'cart1', 'mangoArc', 'cart1'];
    return pool[Math.floor(r * pool.length)];
  }
  // pick the next row by where we are, how far into the route, the intensity, and a strain/recovery rhythm
  function pickRow4(tArr) {
    const st = STAGES[stageIndex(tArr)].key, I = intensity(), d = tArr / LEN, r = hash(g.rowN * 1.37 + tArr * 0.11);
    if (st === 'lacastellana' && r < 0.7) return I === 'easy' ? 'crate1' : 'crate2';                 // the market crates (mission)
    const keepMoving = laps() && tArr > 30;                                                          // Challenge: every row makes you move
    if (st === 'murcia' && r < (keepMoving ? 0.12 : 0.35)) return 'zigzag';                            // market coins (mission)
    const strain = g.last.slice(-2).filter(p => !['zigzag', 'coinTrail', 'mangoTrail', 'cart1', 'hurdle1', 'bar1', 'crate1'].includes(p)).length;
    if (strain >= 2) return keepMoving ? ['hurdle1', 'bar1', 'cart1', 'crate1'][Math.floor(r * 4)] : r < 0.5 ? 'zigzag' : 'cart1';   // breathe after two hard rows (Challenge: a single obstacle, still a move)
    if (ED4 && I !== 'easy' && tArr > 30 && tArr - (S.lastWall ?? -99) > (I === 'hard' ? 26 : 40) && r > 0.45) { S.lastWall = tArr; return r > 0.78 ? 'wallDuck' : 'wallJump'; }   // full-width row
    const pools = {
      easy: [['hurdle1', 3], ['bar1', 3], ['crate1', 2], ['cart1', 3], ['zigzag', 2], ['slalom', d > 0.4 ? 1 : 0]],
      normal: [['hurdle1', d < 0.3 ? 3 : 1], ['bar1', d < 0.3 ? 3 : 1], ['crate1', 2], ['cart1', 2], ['hurdle2', 2 + 2 * d], ['bar2', 2 + 2 * d], ['crate2', 1 + 2 * d], ['mixed', 2 + 2 * d], ['cart2', 1 + d], ['slalom', 3 * d], ['mangoArc', 1.5], ['bonusLane', d > 0.35 ? 2 * d : 0], ['zigzag', 1.5], ['comboJD', ED4 && d > 0.5 ? 1.5 : 0], ['comboMS', ED4 && d > 0.5 ? 1 : 0]],
      hard: [['hurdle2', 3], ['bar2', 3], ['crate2', 2], ['mixed', 3], ['cart2', 2], ['slalom', 2 + 3 * d], ['bonusLane', 1 + 2 * d], ['mangoArc', 1.5], ['zigzag', 1], ['comboJD', d > 0.4 ? 2.5 : 0], ['comboMS', d > 0.4 ? 1.5 : 0]],
    }[I] || [['zigzag', 1]];
    let tot = pools.reduce((s, [, w]) => s + w, 0), x = r * tot;
    for (const [n, w] of pools) { if ((x -= w) <= 0) return n; }
    return 'zigzag';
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
      if (S.spawned.has('ch' + ct) || t < ct || g.chase || mara()) continue;
      S.spawned.add('ch' + ct); startChase();
    }
    // the five hidden iWarehouse gems, one row each (jump or hands-up to collect)
    GEM_T.forEach((gt, kk) => {
      if (g.gems[kk] || S.spawned.has('g' + kk)) return;
      const wz = wzOf(gt); if (wz - travel > ZS) return;
      S.spawned.add('g' + kk);
      if (ED4 || intensity() === 'easy') {                 // one low hurdle with the gem above it; the other lanes stay open
        const lane = Math.floor(hash(kk * 9.1 + 3) * 3) - 1, z = wz - travel;
        objs.push({ z, lane, kind: 'hurdle', done: false, v: 0 }, { z: z + 1.4, lane, kind: 'gem', gemK: kk, h: 0.62, done: false }); S.lastObsT = rtOf(travel + z);
        rows.push({ z, text: 'JUMP OR MOVE', color: '#ff9a1f' });
      } else spawnGemRow(wz - travel, kk);
    });
    // the row generator: denser through the route, quiet in the recovery stretches
    S.gen -= v * dt;
    if (S.gen <= 0) {
      const base = (ED4 ? { easy: 3.0, normal: 2.3, hard: 1.85 } : { easy: 3.3, normal: 2.35, hard: 1.8 })[I] || 2.6;
      S.gen = base * (ED4 ? 1 : 1 - 0.2 * t / LEN) * (K > 1 ? 1.7 : 1) * (ED4 ? paceAt(t) : VREF);   // seconds between rows at the current pace (preview: fewer)
      const tArr = rtOf(travel + ZS);
      const busy = laps() && tArr > 30 ? 1.15 * (1 + 0.1 * (g.lap || 0)) : 1;   // Challenge: a row about every 2 s after the opening (each one makes you move), sooner each lap
      S.gen /= busy;
      const ct = !mara() && !g.chase && critAt(tArr);
      if (S.nextCrit == null) S.nextCrit = 28 * K;
      if (ct && t >= S.nextCrit && !quiet(tArr) && !(tArr > FEST4[0] && tArr < FEST4[1]) && tArr - (S.lastObsT ?? -99) >= 1.2 * K) {
        spawnCritter(ZS, ct, tArr); S.nextCrit = t + (15 + 5 * hash(t * 1.3)) * K / Math.sqrt(busy);
      }
      else if (g.chase && g.chase.ph !== 'end') spawnChaseRow(ZS);
      else if (ED4) {
        const scenic = SCENIC4.some(([a, b]) => tArr > a && tArr < b);
        if (tArr > FEST4[0] && tArr < FEST4[1]) { const n = (S.fn = (S.fn || 0) + 1); spawnRow4(ZS, n % 2 ? 'mangoTrail' : 'paceLine', [0, -1, 0, 1][n % 4]); }   // MassKara: lanes clear, mangoes for the mission
        else if (quiet(tArr)) { if (tArr > 1.5) quietRow(tArr); }                 // start, finish, gem rows, bridge gaps: coins and mangoes only
        else if (tArr - (S.lastObsT ?? -99) < 2.0 * K / Math.sqrt(busy)) S.gen = 0.4 * paceAt(t);   // keep 2 s (Challenge: ~1.7 s) between obstacle rows: try again a moment later
        else if (mara()) { S.gen *= 1.6; spawnRow4(ZS, (S.mn = (S.mn || 0) + 1) % 3 ? pickLight(tArr) : 'mangoTrail'); }   // marathon: light rows, far apart (keep jogging)
        else if (scenic && !(laps() && tArr > 30)) {                          // the views still have obstacles, just lighter and further apart (not in the Challenge)
          S.gen *= 1.35;
          if (tArr > 64 && tArr < 86) spawnRow4(ZS, ['mangoTrail', 'mangoArc', pickLight(tArr)][(S.ln = (S.ln || 0) + 1) % 3]);   // Bacolod parade (mango mission)
          else spawnRow4(ZS, pickLight(tArr));
        }
        else spawnRow4(ZS, pickRow4(tArr));
      }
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
      if (za < ZN) continue;
      const a = project(za, lane - 0.5), a2 = project(za, lane + 0.5), b = project(zb, lane - 0.5);
      const sy = tex.naturalHeight * (1 - (j + 1) / m), sh = tex.naturalHeight / m;
      ctx.drawImage(tex, 0, sy, tex.naturalWidth, sh, a.x, b.y, a2.x - a.x, a.y - b.y + 1);
    }
  }
  function bridgeSpan(B, travel) {
    const wc = wzOf(B.c), z0 = wc - B.len / 2 - travel, z1 = wc + B.len / 2 - travel, n = Math.max(3, Math.round(B.len / 2.2)), TL = B.len / n;
    return { z0, z1, n, TL };
  }

  /* ---------------- V4 scene pieces: original, lightweight canvas drawings ---------------- */
  // near clip: nothing is drawn behind the camera (a strip ending behind it would flip over the whole screen)
  let ZN = -1.6;
  function nearClip() { let z = -1.6; for (; z < 2; z += 0.1) { const s = project(z, 0).s; if (s > 0 && s < 3) break; } ZN = z; }
  const qd = (x0, x1, za, zb, col, h0 = 0, h1 = 0) => { za = Math.max(za, ZN); if (!(zb > za)) return; const a = project(za, x0, h0), b = project(za, x1, h1), c = project(zb, x1, h1), d = project(zb, x0, h0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.fill(); };
  const wall = (x, za, zb, h0, h1, col) => { za = Math.max(za, ZN); if (!(zb > za)) return; const a = project(za, x, h0), b = project(za, x, h1), c = project(zb, x, h1), d = project(zb, x, h0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.fill(); };
  // continuous world ranges of a zone flag, as near/far z pairs (for rails, the seawall, water)
  function ranges(travel, test, far = 130) {
    const out = []; let cur = null;
    for (let wz = Math.floor((travel - 2) / 1.5) * 1.5; wz < travel + far; wz += 1.5) {
      const on = test(zoneAt(wz + 0.75));
      if (on && !cur) cur = [wz - travel, wz + 1.5 - travel]; else if (on) cur[1] = wz + 1.5 - travel; else if (cur) { out.push(cur); cur = null; }
    }
    if (cur) out.push(cur);
    return out.map(([a, b]) => [Math.max(-1.6, a), b]).filter(([a, b]) => b > a);
  }
  // a sugarcane cart: wooden bed on two big wheels, loaded with cut cane bundles (a lane block: move around it)
  function cart(o) {
    const p = project(o.z, o.lane), u = p.u, im = img('cut_cane');
    ctx.fillStyle = 'rgba(20,15,10,.28)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, u * 0.55, u * 0.08, 0, 0, 7); ctx.fill();
    const bw = u * 0.95, by = p.y - u * 0.42;
    ctx.fillStyle = '#8a5a2e'; ctx.fillRect(p.x - bw / 2, by - u * 0.22, bw, u * 0.22);
    ctx.fillStyle = '#a8743d'; for (let i = 0; i < 4; i++) ctx.fillRect(p.x - bw / 2, by - u * 0.22 + i * u * 0.055, bw, u * 0.03);
    ctx.fillStyle = '#6b4423'; ctx.fillRect(p.x - bw / 2 - u * 0.03, by - u * 0.5, u * 0.06, u * 0.5); ctx.fillRect(p.x + bw / 2 - u * 0.03, by - u * 0.5, u * 0.06, u * 0.5);
    if (im) { const w = bw * 1.08, h = w * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, p.x - w / 2, by - u * 0.2 - h * 0.92, w, h); ctx.drawImage(im, p.x - w * 0.44, by - u * 0.2 - h * 1.62, w * 0.88, h * 0.88); }
    for (const sx of [-1, 1]) {
      const cx = p.x + sx * bw * 0.46, cy = p.y - u * 0.26, r = u * 0.26;
      ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#c9965a'; ctx.lineWidth = u * 0.025; ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, 0, 7); ctx.stroke();
      for (let k2 = 0; k2 < 6; k2++) { const an = k2 * Math.PI / 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * r * 0.8, cy + Math.sin(an) * r * 0.8); ctx.stroke(); }
    }
  }
  // a market frontage: a two-storey shop with an awning and fruit on the counter
  // a market shop: a facade alongside the road (seen in perspective, like the houses), awning, goods counter and sign
  function shopfront(z, x, seed, sign) {
    const z0 = z, z1 = z + 4.1, s = x < 0 ? 1 : -1, cols = ['#f3d9a4', '#bfe0d4', '#f2c1b0', '#e7d6f2', '#d8e8b0'], c = cols[Math.floor(hash(seed) * cols.length)];
    if (z1 < 0.5) return;
    const near = Math.max(z0, 0.5);
    wall(x, near, z1, 0, 2.2, c); wall(x, near, z1, 2.05, 2.3, '#7b4a2a');                    // wall + roof edge
    if (z0 > 0.5) { const a = project(z0, x, 0), b = project(z0, x, 2.3), d = project(z0, x - s * 1.6, 0), e = project(z0, x - s * 1.6, 2.3); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(e.x, e.y); ctx.lineTo(d.x, d.y); ctx.fill(); }
    for (let k = 0; k < 2; k++) { const za = z0 + 0.5 + k * 1.8, zb = za + 1.1; if (zb > near) wall(x, Math.max(za, near), zb, 1.55, 1.95, '#5b6f86'); }
    const aw = ['#e8473f', '#2f9e44', '#f2a900', '#3b82f6'][Math.floor(hash(seed * 3) * 4)];
    for (let k = 0; k < 8; k++) { const za = z0 + k * z1 / 8 - z0 * k / 8, zb = za + (z1 - z0) / 8; if (zb < near) continue; qd(x, x + s * 0.7, Math.max(za, near), zb, k % 2 ? '#ffffff' : aw, 1.4, 1.15); }
    qd(x, x + s * 0.55, near, z1, '#6b4423', 0.62, 0.62); wall(x + s * 0.55, near, z1, 0, 0.62, '#8a5a32');   // counter
    const fruit = ['#ffcf3a', '#f39c12', '#7cc63c', '#e74c3c', '#ffe066'];
    for (let k = 0; k < 10; k++) { const zz = z0 + 0.2 + k * 0.38; if (zz < 1) continue; const q = project(zz, x + s * (0.15 + (k % 2) * 0.2), 0.7); ctx.fillStyle = fruit[Math.floor(hash(seed + k) * fruit.length)]; ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(1, q.u * 0.09), 0, 7); ctx.fill(); }
    if (sign && z0 > 1) {                                  // a green sign board painted along the facade
      const A = project(z0 + 0.2, x, 2.0), B = project(z1 - 0.2, x, 2.0), C = project(z0 + 0.2, x, 1.62), D = project(z1 - 0.2, x, 1.62);
      ctx.fillStyle = '#1f7a3f'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(D.x, D.y); ctx.lineTo(C.x, C.y); ctx.fill();
      const tw = 400, th = 40; ctx.save(); ctx.transform((B.x - A.x) / tw, (B.y - A.y) / tw, (C.x - A.x) / th, (C.y - A.y) / th, A.x, A.y);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = "26px 'Lilita One', sans-serif"; ctx.fillText(sign, tw / 2, th / 2 + 1, tw * 0.94); ctx.restore();
    }
  }

  // a fruit stand on the sidewalk: table, umbrella, piles of mangoes, bananas and pineapples
  function fruitStand(z, x, seed) {
    const p = project(z, x), u = p.u; if (p.x + u * 2 < 0 || p.x - u * 2 > W) return;
    const top = p.y - u * 1.35, um = ['#e8473f', '#f2a900', '#2f9e44'][Math.floor(hash(seed) * 3)];
    ctx.strokeStyle = '#555'; ctx.lineWidth = u * 0.03; ctx.beginPath(); ctx.moveTo(p.x, p.y - u * 0.5); ctx.lineTo(p.x, top); ctx.stroke();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#fff' : um; ctx.beginPath(); ctx.moveTo(p.x, top - u * 0.18); ctx.lineTo(p.x - u * 0.7 + i * u * 0.233, top + u * 0.1); ctx.lineTo(p.x - u * 0.7 + (i + 1) * u * 0.233, top + u * 0.1); ctx.fill(); }
    ctx.fillStyle = '#8a5a2e'; ctx.fillRect(p.x - u * 0.55, p.y - u * 0.5, u * 1.1, u * 0.08); ctx.fillRect(p.x - u * 0.5, p.y - u * 0.45, u * 0.06, u * 0.45); ctx.fillRect(p.x + u * 0.44, p.y - u * 0.45, u * 0.06, u * 0.45);
    const fr = ['#ffcf3a', '#f5d547', '#f39c12', '#7cc63c', '#c0392b'];
    for (let i = 0; i < 12; i++) { ctx.fillStyle = fr[Math.floor(hash(seed * 7 + i) * fr.length)]; ctx.beginPath(); ctx.ellipse(p.x - u * 0.45 + (i % 6) * u * 0.18, p.y - u * 0.56 - Math.floor(i / 6) * u * 0.08, u * 0.08, u * 0.06, 0, 0, 7); ctx.fill(); }
  }
  // a coconut palm (left side of the boulevard)
  function palm(z, x, seed) {
    const p = project(z, x), u = p.u, h = u * (2.6 + hash(seed) * 0.8), lean = (hash(seed * 3) - 0.3) * u * 0.6, tx = p.x + lean, ty = p.y - h;
    ctx.strokeStyle = '#8b6b44'; ctx.lineWidth = u * 0.09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(p.x + lean * 0.2, p.y - h * 0.5, tx, ty); ctx.stroke();
    for (let i = 0; i < 8; i++) { const an = -Math.PI / 2 + (i - 3.5) * 0.42; ctx.strokeStyle = i % 2 ? '#3f9a3c' : '#5cb64a'; ctx.lineWidth = u * 0.07; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(an) * u * 0.7, ty + Math.sin(an) * u * 0.5, tx + Math.cos(an) * u * 1.1, ty + Math.sin(an) * u * 0.2 + u * 0.35); ctx.stroke(); }
    ctx.fillStyle = '#6b4a2a'; ctx.beginPath(); ctx.arc(tx, ty + u * 0.08, u * 0.08, 0, 7); ctx.fill();
  }
  // Mandayao Falls: dark cliff, a bright white fall that loops, a pool and spray, framed by dark foliage
  function falls(z, x) {
    const p = project(z, x), u = p.u, w = u * 5.2, h = u * 4.6; if (p.x + w < 0 || p.x - w > W) return;
    ctx.fillStyle = '#1d3a24'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(p.x + (hash(i) - 0.5) * w * 1.25, p.y - h * (0.55 + hash(i + 3) * 0.55), w * 0.24, h * 0.22, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#34413a'; ctx.beginPath(); ctx.moveTo(p.x - w * 0.5, p.y); ctx.lineTo(p.x - w * 0.42, p.y - h * 0.8); ctx.lineTo(p.x - w * 0.12, p.y - h * 0.98); ctx.lineTo(p.x + w * 0.18, p.y - h); ctx.lineTo(p.x + w * 0.46, p.y - h * 0.76); ctx.lineTo(p.x + w * 0.5, p.y); ctx.fill();
    ctx.fillStyle = '#4a5a50'; ctx.beginPath(); ctx.moveTo(p.x - w * 0.36, p.y); ctx.lineTo(p.x - w * 0.3, p.y - h * 0.7); ctx.lineTo(p.x - w * 0.12, p.y - h * 0.86); ctx.lineTo(p.x - w * 0.12, p.y); ctx.fill();
    const fw = w * 0.2, fx = p.x - fw / 2 + w * 0.03, ft = p.y - h * 0.95;
    const gr = ctx.createLinearGradient(0, ft, 0, p.y); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(1, '#ffffff'); ctx.fillStyle = gr; ctx.fillRect(fx, ft, fw, p.y - ft - u * 0.2);
    const off = QUALITY.reduced ? 0 : (clock * 1.6) % 1;
    ctx.fillStyle = 'rgba(150,200,230,.55)'; for (let i = 0; i < 6; i++) { const yy = ft + ((i / 6 + off) % 1) * (p.y - ft); ctx.fillRect(fx + fw * 0.15 * (i % 3), yy, fw * 0.12, (p.y - ft) * 0.08); }
    ctx.fillStyle = '#7cc0e0'; ctx.beginPath(); ctx.ellipse(p.x + w * 0.03, p.y - u * 0.1, w * 0.34, u * 0.32, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(p.x + w * 0.03, p.y - u * 0.25, w * 0.2, u * 0.25, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#244a2c'; for (let i = 0; i < 6; i++) { const sx = i < 3 ? -1 : 1; ctx.beginPath(); ctx.ellipse(p.x + sx * w * (0.48 + hash(i * 5) * 0.1), p.y - h * (0.2 + (i % 3) * 0.28), w * 0.16, h * 0.16, 0, 0, 7); ctx.fill(); }
    if (u > 6) { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${Math.max(8, u * 0.24)}px 'Lilita One', sans-serif`;
      ctx.lineWidth = Math.max(2, u * 0.05); ctx.strokeStyle = 'rgba(20,40,25,.85)'; ctx.strokeText('MANDAYAO FALLS', p.x, p.y + u * 0.3); ctx.fillText('MANDAYAO FALLS', p.x, p.y + u * 0.3); }
  }

  // Mandayao Panorama Park: a green hilltop with the giant white cross
  function cross(z, x) {
    const p = project(z, x), u = p.u, w = u * 9, h = u * 2.4; if (p.x + w < 0 || p.x - w > W) return;
    ctx.fillStyle = '#4f8a3c'; ctx.beginPath(); ctx.moveTo(p.x - w / 2, p.y); ctx.quadraticCurveTo(p.x - w * 0.2, p.y - h * 1.2, p.x, p.y - h); ctx.quadraticCurveTo(p.x + w * 0.25, p.y - h * 0.9, p.x + w / 2, p.y); ctx.fill();
    ctx.fillStyle = 'rgba(30,60,25,.25)'; ctx.beginPath(); ctx.moveTo(p.x, p.y - h); ctx.quadraticCurveTo(p.x + w * 0.25, p.y - h * 0.9, p.x + w / 2, p.y); ctx.lineTo(p.x, p.y); ctx.fill();
    const cy = p.y - h * 0.98, ch = u * 5.6, cw = u * 0.5;
    ctx.fillStyle = 'rgba(255,240,220,.18)'; ctx.beginPath(); ctx.ellipse(p.x, cy - ch * 0.6, u * 2.2, ch * 0.62, 0, 0, 7); ctx.fill();   // a soft glow in the sunset
    ctx.fillStyle = '#d9d9d2'; ctx.fillRect(p.x - cw / 2 + u * 0.08, cy - ch, cw, ch); ctx.fillRect(p.x - u * 1.55 + u * 0.08, cy - ch * 0.76, u * 3.1, cw);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x - cw / 2, cy - ch, cw, ch); ctx.fillRect(p.x - u * 1.55, cy - ch * 0.78, u * 3.1, cw);
    ctx.fillStyle = '#c9c9c2'; ctx.fillRect(p.x - u * 0.8, cy - u * 0.3, u * 1.6, u * 0.3);
    if (u > 3) { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${Math.max(8, u * 0.3)}px 'Lilita One', sans-serif`; ctx.lineWidth = Math.max(2, u * 0.06); ctx.strokeStyle = 'rgba(30,50,25,.85)';
      ctx.strokeText('MANDAYAO PANORAMA PARK', p.x, p.y - h * 0.35); ctx.fillText('MANDAYAO PANORAMA PARK', p.x, p.y - h * 0.35); }
  }
  // a plaza gate / welcome arch: two pillars and a lettered board (place names lettered by the game)
  function arch(z, x, title, sub, col = '#1f6f8b') {
    const p = project(z, x), u = p.u, w = u * 2.6, h = u * 2.2; if (p.x + w < 0 || p.x - w > W) return;
    ctx.fillStyle = '#e9e2d0'; ctx.fillRect(p.x - w / 2, p.y - h, u * 0.22, h); ctx.fillRect(p.x + w / 2 - u * 0.22, p.y - h, u * 0.22, h);
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(p.x - w / 2 - u * 0.1, p.y - h - u * 0.15, w + u * 0.2, u * 0.62, u * 0.08); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `${Math.max(6, u * 0.13)}px 'Lilita One', sans-serif`; if (sub) ctx.fillText(sub, p.x, p.y - h - u * 0.02);
    ctx.font = `${Math.max(7, u * 0.24)}px 'Lilita One', sans-serif`; ctx.fillText(title, p.x, p.y - h + u * (sub ? 0.25 : 0.16));
  }
  // bridge lamp on the median: pole and an arm reaching over the carriageway
  let capImg = null;
  function capitol(z, x) {
    const im = img('capitol_lagoon'); if (!im) return;
    if (!capImg || capImg.src0 !== im) {                // crop: building, steps and garden, without the painted pond
      const c = document.createElement('canvas'), hh = Math.round(im.naturalHeight * 0.6); c.width = im.naturalWidth; c.height = hh;
      c.getContext('2d').drawImage(im, 0, 0, im.naturalWidth, hh, 0, 0, im.naturalWidth, hh); c.naturalWidth = c.width; c.naturalHeight = c.height; c.src0 = im; capImg = c;
    }
    blitImg(capImg, project(z, x), 7.6, false);
  }
  function bridgeLamp(z) {
    const p = project(z, -1.86), top = project(z, -1.86, 2.4), arm = project(z, -1.2, 2.35), u = p.u;
    ctx.strokeStyle = '#9aa3a8'; ctx.lineWidth = Math.max(1, u * 0.05); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(top.x, top.y); ctx.quadraticCurveTo(top.x + (arm.x - top.x) * 0.2, top.y - u * 0.12, arm.x, arm.y); ctx.stroke();
    ctx.fillStyle = '#e8eef0'; ctx.beginPath(); ctx.ellipse(arm.x, arm.y + u * 0.03, u * 0.12, u * 0.04, 0, 0, 7); ctx.fill();
  }
  // the carabao and her calf at the paddy edge, hooves on the same ground line (decoration, not obstacles)
  function carabaoPair(z, x) {
    const a = img('carabao_roadside'), c = img('carabao_calf'); if (!a) return;
    blitImg(a, project(z, x), 1.05 * a.naturalWidth / a.naturalHeight * 1.0, x > 0);
    if (c) blitImg(c, project(z - 0.9, x + (x > 0 ? -0.95 : 0.95)), 0.63 * c.naturalWidth / c.naturalHeight, x > 0);
  }
  let coastVis = 0, haze = null, hazeKey = '';
  function guimaras(alpha) {                              // a low, hazy island ridge on the far-right horizon: fixed in the distance
    if (alpha < 0.01) return;
    const x0 = W * 0.54, x1 = W * 1.02, hh = H * 0.045;
    ctx.save(); ctx.globalAlpha = alpha;
    // open the far-right horizon: the backdrop's far shore gives way to haze over the sea (feathered on the left and top)
    const bh = Math.ceil(H * 0.085), key = W + 'x' + bh;
    if (hazeKey !== key) {                                // cached: vertical haze, feathered on the left
      hazeKey = key; if (haze) haze.width = haze.height = 0; haze = document.createElement('canvas'); haze.width = Math.ceil(W * 0.52); haze.height = bh + 2; const c = haze.getContext('2d');
      const hg = c.createLinearGradient(0, 0, 0, bh + 2); hg.addColorStop(0, 'rgba(198,222,236,0)'); hg.addColorStop(0.45, 'rgba(198,222,236,.92)'); hg.addColorStop(1, '#c6dcea'); c.fillStyle = hg; c.fillRect(0, 0, haze.width, haze.height);
      const xg = c.createLinearGradient(0, 0, W * 0.1, 0); xg.addColorStop(0, 'rgba(0,0,0,0)'); xg.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = xg; c.fillRect(0, 0, haze.width, haze.height);
    }
    ctx.drawImage(haze, W * 0.49, HZ - bh);
    const gr = ctx.createLinearGradient(0, HZ - hh, 0, HZ + 2); gr.addColorStop(0, '#8ea6b8'); gr.addColorStop(1, '#a9bccb'); ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(x0, HZ + 2);
    for (let i = 0; i <= 40; i++) { const f = i / 40, x = x0 + (x1 - x0) * f, y = HZ - hh * (0.35 + 0.45 * Math.sin(f * 3.1) + 0.2 * Math.sin(f * 11 + 1) * Math.sin(f * 3.1)); ctx.lineTo(x, y); }
    ctx.lineTo(x1, HZ + 2); ctx.fill(); ctx.restore();
  }
  // the long Bago bridge (deck, median, parapets, brown river) and the Valladolid sea + seawall, all ground-level strips
  // Capitol Park and Lagoon: one rectangular pond on the right, its near edge, far bank and corners laid on the ground
  const POND = { t: 48.6, len: 17, x0: 3.45, x1: 9.2 };
  // phone camera: the park, the pond and The Ruins are pulled in much closer to the road so they fit the narrow view
  const PL = (x) => (narrow() && Math.abs(x) > 2 ? Math.sign(x) * (2 + (Math.abs(x) - 2) * 0.5) : x);
  function opening4(travel) {
    const L = (x) => lat(x);
    // Silay Public Plaza (right): paving with lawn beds, a low white kerb along the sidewalk
    for (const [a, b] of ranges(travel, Z => Z.silayPlaza)) {
      qd(L(3.4), L(16), a, b + 0.05, '#dccfb4');
      for (let wz = Math.ceil((travel + a) / 7) * 7; wz < travel + b; wz += 7) { const z = wz - travel; qd(L(4.2), L(6.6), z, Math.min(z + 4.6, b), '#7fbf55'); qd(L(8.0), L(11.0), z + 1, Math.min(z + 5.2, b), '#7fbf55'); }
      wall(3.42, a, b, 0, 0.12, '#f4f1ea');
    }
    // Bacolod Public Plaza (right)
    for (const [a, b] of ranges(travel, Z => Z.plazaR)) {
      qd(L(3.4), L(16), a, b + 0.05, '#d8ccb0');
      for (let wz = Math.ceil((travel + a) / 6) * 6; wz < travel + b; wz += 6) { const z = wz - travel; qd(L(6.2), L(9.5), z, Math.min(z + 4, b), '#80c259'); }
    }
    // The Ruins' lawn (left), mown in stripes, where the cane opens
    for (const [a, b] of ranges(travel, Z => Z.ruinsLawn)) {
      qd(-L(40), -2.2, a, b + 0.05, '#8ccd62');
      for (let wz = Math.ceil((travel + a) / 3) * 3; wz < travel + b; wz += 3) { const z = wz - travel; qd(-L(40), -2.3, z, Math.min(z + 1.5, b), '#97d46c'); }
      qd(-PL(4.6), -PL(3.9), a, b, '#d9c9a3');                                // a gravel path toward the mansion
    }
    // Capitol Park: verge, lawn, a walking path, lawn, then the lagoon with a stone kerb, lawn all round, the Capitol beyond
    for (const [a, b] of ranges(travel, Z => Z.park)) {
      qd(1.86, 60, a, b + 0.05, '#86c75c');
      const p0 = narrow() ? 2.0 : 2.45, p1 = narrow() ? 2.3 : 3.0;
      qd(p0, p1, a, b, '#c9a27a'); qd(p0, p0 + 0.04, a, b, '#b48a62'); qd(p1 - 0.04, p1, a, b, '#b48a62');   // brick path, edged
    }
    const zn = wzOf(POND.t) - travel, zf = zn + POND.len;
    if (zf > ZN && zn < 160) {
      const x0 = PL(POND.x0), x1 = PL(POND.x1), k = 0.16;
      qd(x0 - k, x1 + k, zn - k * 2, zf + k * 2, '#e9e3d4');                 // kerb (all four sides)
      qd(x0, x1, zn, zf, '#2f8fae');                                         // water, deeper near the middle
      qd(x0, x1, zn + POND.len * 0.55, zf, '#47a6c2'); qd(x0, x1, zf - 3, zf, '#6dbfd4');   // sky reflected toward the far bank
      for (let i = 1; i < 6; i++) { const zz = zn + i * POND.len / 6; qd(x0 + 0.3, x0 + 0.3 + (x1 - x0) * (0.25 + hash(i) * 0.4), zz, zz + 0.18, 'rgba(255,255,255,.28)'); }
      wall(x0 - k, zn - k * 2, zf + k * 2, 0, 0.1, '#d9d2c2'); wall(x1 + k, zn - k * 2, zf + k * 2, 0, 0.1, '#d9d2c2');
      // the far bank's kerb face, toward the runner
      { const A = project(zf + k * 2, x0 - k), B = project(zf + k * 2, x1 + k), C = project(zf + k * 2, x1 + k, 0.1), D = project(zf + k * 2, x0 - k, 0.1); ctx.fillStyle = '#d2cbbb'; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.lineTo(C.x, C.y); ctx.lineTo(D.x, D.y); ctx.fill(); }
    }
  }
  function fields4(travel) {
    opening4(travel);
    for (const [a, b] of ranges(travel, Z => Z.river)) {
      qd(-60, -1.75, a, b + 0.05, '#2c8c96'); qd(1.75, 60, a, b + 0.05, '#2c8c96');                       // the Bago river: clear blue-green, paler with distance
      qd(-60, -1.75, Math.max(a, 30), b + 0.05, '#4aa7ad'); qd(1.75, 60, Math.max(a, 30), b + 0.05, '#4aa7ad');
      qd(-60, -1.75, Math.max(a, 70), b + 0.05, '#7cc2c4'); qd(1.75, 60, Math.max(a, 70), b + 0.05, '#7cc2c4');
      qd(-5.3, -2.05, a, b, '#55504c');                                   // the other carriageway, beyond the median
      qd(-2.05, -1.62, a, b, '#d8d2c4', 0, 0); qd(-1.7, -1.62, a, b, '#f2c230');   // raised median + yellow edge
      wall(-1.62, a, b, 0, 0.16, '#c9c2b2'); qd(-2.05, -1.62, a, b, '#e4ddcf', 0.16, 0.16);
      for (const [x, s] of [[1.72, 1], [-5.35, -1]]) { wall(x, a, b, 0, 0.4, '#cfcabe'); wall(x, a, b, 0.3, 0.4, '#e8e3d6'); qd(x, x + s * 0.16, a, b, '#efe9dc', 0.4, 0.4); qd(x - s * 0.1, x, a, b, '#f2c230'); }
      for (let wz = Math.ceil((travel + a) / 3.5) * 3.5; wz < travel + b; wz += 3.5) { const z = wz - travel; if (z < 1 || z > 70) continue; const h = hash(wz); for (const s of [-1, 1]) { const x0 = s > 0 ? 2.6 + h * 6 : -7 - h * 6; qd(x0, x0 + 1.6 + h * 2, z, z + 0.22, 'rgba(225,250,248,.45)'); } }   // current lines
    }
    for (const [a, b0] of ranges(travel, Z => Z.sea)) {
      const b = b0 > 125 ? 3000 : b0;                     // open sea runs on to the horizon
      qd(2.25, 900, a, b + 0.05, '#3f8fc8'); qd(2.25, 900, Math.max(a, 45), b + 0.05, '#79b6dc'); qd(2.25, 900, Math.max(a, 160), b + 0.05, '#a9cfe4');
      for (let wz = Math.ceil((travel + a) / 4) * 4; wz < travel + b; wz += 4) { const z = wz - travel; if (z < 1 || z > 50) continue; const h = hash(wz); qd(3 + h * 8, 4 + h * 8, z, z + 0.18, 'rgba(255,255,255,.5)'); }
      wall(2.05, a, b, 0, 0.42, '#5fb3b0'); wall(2.05, a, b, 0.32, 0.42, '#f4efe2'); qd(2.05, 2.25, a, b, '#e6e0cf', 0.42, 0.42);
    }
  }

  /* ---------------- world layers (called by the renderer) ---------------- */
  // flat rice paddies: flooded fields with rows of rice and low dikes, laid on the ground in perspective
  function drawFields(travel) {
    nearClip();
    if (ED4) fields4(travel);
    const quad = (x0, x1, za, zb, col) => { za = Math.max(za, ZN); if (!(zb > za)) return; const a = project(za, x0), b = project(za, x1), c = project(zb, x1), d = project(zb, x0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.fill(); };
    const step = 2;
    for (let wz = Math.floor((travel - 2) / step) * step; wz < travel + FAR(120); wz += step) {
      const z0 = Math.max(-1.6, wz - travel), z1 = wz + step - travel; if (z1 < -1.6) continue;
      if (zoneAt(wz + step / 2).veg !== 'paddy') continue;
      const far = z0 > 45;
      for (const s of [-1, 1]) quad(s * 2.52, s * 30, z0, z1 + 0.05, far ? '#9fcf86' : '#8fc7a8');      // shallow water with sky in it
    }
    // dikes, then rows of young rice standing in the water, far to near, world-anchored so they glide with the road
    for (let wz = Math.ceil((travel - 2) / 7.5) * 7.5; wz < travel + FAR(110); wz += 7.5) {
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
      const q = (x0, x1, za, zb, col) => { za = Math.max(za, ZN); if (!(zb > za)) return; const a = project(za, x0), b = project(za, x1), c = project(zb, x1), d = project(zb, x0); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.fill(); };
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
    for (let wz = Math.ceil((travel - 3) / 8.5) * 8.5; wz < travel + FAR(90); wz += 8.5) {
      const Z = zoneAt(wz), z = wz - travel, i = Math.round(wz / 8.5);
      if (Z.houses && img('silay_house')) for (const s of [-1, 1]) { if (Z.houseSide && s !== Z.houseSide) continue; if (ED4 && hash(i * 3.7 + s) < 0.22) continue; const zz = z + (s > 0 ? 4.2 : 0) + (ED4 ? (hash(i * 5.1 + s) - 0.5) * 3 : 0); push(zz, () => blitImg(img('silay_house'), project(zz, s * lat(3.15 + (ED4 ? hash(i + s) * 0.5 : 0))), narrow() ? 2.6 : 3.2, s < 0)); }
      if (Z.lamps && !(Z.silayPlaza)) for (const s of [-1, 1]) { const zz = z + (s > 0 ? 2 : 6); if (!Z.houses || true) push(zz, () => lamp(zz, s * 2.3)); }
      if (Z.veg === 'paddy' && hash(i * 1.7) > 0.45) { const s = hash(i * 2.3) > 0.5 ? 1 : -1, zz = z + 5; push(zz, () => NEGROS.tree(project(zz, s * 3.2), 1.15, s > 0)); }
      if (Z.veg === 'city' && !Z.park && !Z.fest && !Z.plazaR && hash(i * 4.1) > 0.4) { const s = hash(i * 1.1) > 0.5 ? 1 : -1, zz = z + 3; push(zz, () => NEGROS.tree(project(zz, s * lat(3.6)), 0.9, s > 0)); }
    }
    for (let wz = Math.ceil((travel - 3) / 2.4) * 2.4; wz < travel + FAR(80); wz += 2.4) {   // foothill forest: tall trees close on both verges
      const Z = zoneAt(wz); if (Z.veg !== 'forest') continue;
      const i = Math.round(wz / 2.4), z = wz - travel;
      for (const s of [-1, 1]) { const h = hash(i * 3.3 + s); if (!Z.dense && h < 0.55) continue; if (Z.gapR && s > 0) continue; const zz = z + h * 1.2; push(zz, () => NEGROS.tree(project(zz, s * (2.55 + h * 1.4)), (Z.mature ? 1.35 : 1.05) + h * 0.5, s > 0)); }
    }
    for (let wz = Math.ceil((travel - 2) / 1.9) * 1.9; wz < travel + 50; wz += 1.9) {   // festival spectators on the sidewalks
      const Z = zoneAt(wz); if (!Z.crowd) continue;
      const i = Math.round(wz / 1.9), z = wz - travel;
      for (const s of [-1, 1]) for (let kk = 0; kk < 2; kk++) { const zz = z + kk * 0.9, x = s * (2.5 + hash(i * 5 + kk + s) * 0.6); push(zz, () => person(zz, x, i * 7 + kk * 3 + s)); }
    }
    for (const L of LANDS) {
      const z = wzOf(L.t) - travel, im = img(L.key); if (!im) continue;
      push(z, () => blitImg(im, project(z, L.pl ? PL(L.x) : lat(L.x)), L.w * (narrow() && Math.abs(L.x) > 5 ? 0.8 : 1), L.flip));
    }
    for (const f of FLAGS) { const z = wzOf(f) - travel; push(z, () => flags(z)); }
    if (!ED4) {
      // signs: Ma-ao, and an advance warning before each damaged bridge lane
      { const z = wzOf(160) - travel; push(z, () => roadSign(z, 2.5, [['MA-AO', 0.27], ['Bago City ▸', 0.15]], '#1f7a3f', '#ffffff', 1.4)); }
      // the Ma-ao paddies as two distant vistas (the fields beside the road are drawn flat, on the ground)
      for (const [tt, x] of [[166, -10.5], [188, 10.5], [209, -10.5]]) { const z = wzOf(tt) - travel, im = img('maao_rice_paddy'); if (im) push(z + 20, () => blitImg(im, project(z + 20, lat(x)), 11, x > 0)); }
    } else items4(travel, push);
    for (const B of BRIDGES) {
      const z = wzOf(B.c) - B.len / 2 - 24 - travel, txt = B.gap === 0 ? 'MIDDLE LANE OUT' : B.gap < 0 ? 'LEFT LANE OUT' : 'RIGHT LANE OUT';
      push(z, () => roadSign(z, B.gap > 0 ? -2.5 : 2.5, [['⚠ BRIDGE', 0.22], [txt, 0.13]], '#ffcc1f', '#2a2100', 1.45));
    }
    { const z = wzOf(LEN) - travel; push(z, () => drawFinish(z)); }
    return out;
  }
  // how far ahead roadside things are drawn: full on High, shorter on Medium and Low (fewer sprites a frame on slow phones)
  const FAR = (d) => QUALITY.level === 'high' ? d : Math.round(d * (QUALITY.level === 'medium' ? 0.78 : 0.6));
  function items4(travel, push) {
    // roadside decor by zone
    for (let wz = Math.ceil((travel - 3) / 4.6) * 4.6; wz < travel + FAR(90); wz += 4.6) {
      const Z = zoneAt(wz), z = wz - travel, i = Math.round(wz / 4.6);
      if (Z.market) {
        push(z, () => shopfront(z, lat(-3.7), i, Z.castellana && i % 4 === 0 ? 'LA CASTELLANA PUBLIC MARKET' : i % 5 === 0 ? 'MURCIA PUBLIC MARKET' : ''));
        if (hash(i * 2.3) > 0.35) push(z + 2.3, () => fruitStand(z + 2.3, 2.75, i));
      }
      if (Z.coastal && hash(i * 4.4) > (Z.sea ? 0.3 : 0.45) && img('coastal_house')) { const zz = z + hash(i) * 2.5; push(zz, () => blitImg(img('coastal_house'), project(zz, lat(-3.5 - hash(i * 7) * 0.8)), 3.0, hash(i * 9) > 0.5)); }
      if (Z.coastal && !Z.sea && hash(i * 6.6) > 0.5 && img('coastal_house')) { const zz = z + 1.5; push(zz, () => blitImg(img('coastal_house'), project(zz, lat(3.6)), 3.0, true)); }
      if (Z.sea && hash(i * 8.1) > 0.35) { const zz = z + 1.2 + hash(i) * 2; push(zz, () => palm(zz, lat(-2.55 - hash(i * 3) * 0.5), i)); }
      if (Z.sea && i % 4 === 0 && img('seawall_post')) push(z, () => blitImg(img('seawall_post'), project(z, 2.2), 0.62));
    }
    for (let wz = Math.ceil((travel - 3) / 12) * 12; wz < travel + FAR(90); wz += 12) { const Z = zoneAt(wz); if (Z.river) { const z = wz - travel; push(z, () => bridgeLamp(z)); } }
    // the bridge ends: abutment blocks where the parapets stop
    if (RIVER) for (const tt of RIVER) { const z = wzOf(tt) - travel; push(z, () => { for (const x of [1.72, -5.35]) { const p = project(z, x), q = project(z, x, 0.7), u = p.u; ctx.fillStyle = '#cfc8b8'; ctx.fillRect(p.x - u * 0.16, q.y, u * 0.32, p.y - q.y); } }); }
    // the opening: plaza trees, the shop rows of Talisay and the Murcia approach, the park's trees and the Capitol, the MassKara blocks
    for (let wz = Math.ceil((travel - 3) / 5) * 5; wz < travel + FAR(90); wz += 5) {
      const Z = zoneAt(wz), z = wz - travel, i = Math.round(wz / 5);
      if (Z.silayPlaza && i % 2 === 0) { const zz = z + 2; push(zz, () => NEGROS.tree(project(zz, lat(12.5)), 1.2, true)); }
      if (Z.plazaR && i % 2) { const zz = z + 1; push(zz, () => NEGROS.tree(project(zz, lat(10.5)), 1.1, true)); }
      if (Z.shops || Z.shopsL) for (const sd of [-1, 1]) {
        const pr = sd < 0 ? (Z.shops || Z.shopsL) : (Z.shops || 0); if (hash(i * 3.9 + sd * 7) > pr) continue;
        push(z, () => shopfront(z, lat(sd * 3.7), i + (sd > 0 ? 50 : 0), Z.shopSign && i % 3 === (sd > 0 ? 1 : 0) ? Z.shopSign : ''));
      }
      if (Z.fest) for (const sd of [-1, 1]) {
        const alt = (i + (sd > 0 ? 1 : 0)) % 2, zz = z + (sd > 0 ? 2.5 : 0);
        if (alt && img('inasal_stall')) push(zz, () => blitImg(img('inasal_stall'), project(zz, lat(sd * 3.25)), 2.5, sd > 0));
        else if (img('masskara_dancer')) push(zz, () => blitImg(img('masskara_dancer'), project(zz, lat(sd * 2.55)), 1.15, (sd > 0) !== (hash(i) > 0.5)));
      }
    }
    // Capitol Park: trees around the park (clear of the view across the water), the Provincial Capitol beyond the far bank
    { const zn = wzOf(POND.t) - travel, zf = zn + POND.len;
      for (const [dz, x] of [[-22, 3.6], [-16, 6.0], [4, 11.2], [12, 11.4], [POND.len + 3, 3.6], [POND.len + 4.5, 11.0], [POND.len + 9, 3.4], [POND.len + 13, 11.6], [POND.len + 16, 4.2]]) {
        const zz = zn + dz; push(zz, () => NEGROS.tree(project(zz, PL(x)), narrow() ? 0.8 : 1.05, x > 6));
      }
      const zc = zf + 7; push(zc, () => capitol(zc, PL(6.4))); }
    // landmarks drawn by the game
    { const z = wzOf(124) - travel; push(z, () => carabaoPair(z, lat(-3.3))); }
    { const z = wzOf(271) - travel; push(z, () => falls(z, lat(6.2))); }
    { const z = wzOf(292) - travel; push(z, () => cross(z, lat(-7.5))); }
    { const z = wzOf(143) - travel; push(z, () => arch(z, lat(3.8), 'BAGO CITY', 'PLAZA', '#2f6db0')); }
    { const z = wzOf(349) - travel; push(z, () => arch(z, lat(-3.6), 'CANLAON CITY', 'WELCOME TO', '#1f7a3f')); }
    // place-name signs and green distance signs (virtual km to the next stop and to Canlaon City)
    STAGES.forEach((st, i) => {
      if (i === 0) return;
      const z0 = wzOf(st.t0 + 1) - travel;
      if (!st.notStop && st.key !== 'canlaon') push(z0, () => roadSign(z0, st.key === 'bacolod' ? -2.5 : 2.5, [[st.name.toUpperCase(), 0.22], [st.key === 'maao' ? 'Bago City' : 'Negros Occidental', 0.12]], '#ffffff', '#1d3557', 1.55));
      const prev = STAGES[i - 1], zd = wzOf(prev.t0 + (st.t0 - prev.t0) * 0.45) - travel, fin = STAGES[STAGES.length - 1];
      push(zd, () => roadSign(zd, -2.5, [[`${st.name}  ${Math.max(1, st.km - prev.km)} km`, 0.15], [`Canlaon City  ${fin.km - prev.km} km`, 0.13]], '#1f7a3f', '#ffffff', 1.9));
    });
  }
  // flat route obstacles (potholes) and props drawn from the object list
  // ---- the crossing animals, drawn in the painted style (soft shading, dark outline), side-on, facing the way they move
  function drawCritter(o, p, u) {
    if (o.z > 60) return;
    const c = ctx, now = performance.now() / 1000, d = o.dir, run = o.moving ? 1 : 0, ph = now * (o.crit === 'chicken' ? 18 : 9) + o.seed * 6;
    const sh = (rx, a = 0.28) => { c.fillStyle = `rgba(20,15,10,${a})`; c.beginPath(); c.ellipse(p.x, p.y, rx, u * 0.06, 0, 0, 7); c.fill(); };
    const ol = '#2a1a10', lw = Math.max(1, u * 0.018);
    const blob = (x, y, rx, ry, c1, c2, rot = 0) => { const gr = c.createRadialGradient(x - rx * 0.3, y - ry * 0.4, rx * 0.1, x, y, Math.max(rx, ry)); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
      c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); c.fill(); c.strokeStyle = ol; c.lineWidth = lw; c.stroke(); };
    const leg = (x0, y0, x1, y1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    c.save();
    if (o.crit === 'chicken') {                         // a native red-brown rooster, darting across
      const s = u * 0.82, bob = run * Math.abs(Math.sin(ph)) * s * 0.06, x = p.x, y = p.y - bob;
      sh(s * 0.4);
      for (const k of [0, 1]) { const sw = Math.sin(ph + k * Math.PI) * s * 0.12 * run; leg(x + d * s * 0.02 + (k ? -1 : 1) * s * 0.04, y - s * 0.28, x + sw + (k ? -1 : 1) * s * 0.05, y, '#e0a321', s * 0.045); }
      c.fillStyle = '#1f3d2b'; c.beginPath(); c.moveTo(x - d * s * 0.18, y - s * 0.45); c.quadraticCurveTo(x - d * s * 0.5, y - s * 0.95, x - d * s * 0.42, y - s * 0.4); c.quadraticCurveTo(x - d * s * 0.34, y - s * 0.62, x - d * s * 0.16, y - s * 0.36); c.fill();   // tail
      blob(x, y - s * 0.42, s * 0.27, s * 0.18, '#d0743a', '#8a3a17');
      c.fillStyle = '#e9b04a'; c.beginPath(); c.ellipse(x - d * s * 0.02, y - s * 0.42, s * 0.14, s * 0.08, 0, 0, 7); c.fill();       // wing
      blob(x + d * s * 0.22, y - s * 0.66, s * 0.11, s * 0.11, '#e08a3c', '#a5481c');
      c.fillStyle = '#e0302a'; c.beginPath(); c.ellipse(x + d * s * 0.22, y - s * 0.79, s * 0.08, s * 0.05, 0, 0, 7); c.fill();       // comb
      c.beginPath(); c.ellipse(x + d * s * 0.3, y - s * 0.58, s * 0.03, s * 0.05, 0, 0, 7); c.fill();                                 // wattle
      c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(x + d * s * 0.31, y - s * 0.69); c.lineTo(x + d * s * 0.43, y - s * 0.65); c.lineTo(x + d * s * 0.31, y - s * 0.62); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.arc(x + d * s * 0.25, y - s * 0.68, s * 0.018, 0, 7); c.fill();
    } else if (o.crit === 'melon') {                    // a big watermelon rolling off a market stall
      const r = u * 0.28, x = p.x, y = p.y - r, rot = -d * (o.lane * 2.2);
      sh(r * 1.05);
      c.translate(x, y); c.rotate(rot);
      blob(0, 0, r * 1.12, r, '#59a845', '#1f5a22');
      c.strokeStyle = '#173f1a'; c.lineWidth = r * 0.12;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(0, 0, Math.abs(i) * r * 0.27 + r * 0.05, r * 0.97, 0, -Math.PI / 2, Math.PI / 2, i < 0); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.45, r * 0.3, r * 0.14, -0.5, 0, 7); c.fill();
    } else if (o.crit === 'monkey') {                   // a long-tailed macaque that scampers out and sits in a lane with a banana
      const s = u * 0.95, x = p.x, y = p.y, sit = !o.moving && o.z <= (o.settle || 0) + 0.5 ? 1 : o.moving ? 0 : 1, hop = run * Math.abs(Math.sin(ph)) * s * 0.1;
      sh(s * 0.36);
      c.strokeStyle = '#6b5440'; c.lineWidth = s * 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - d * s * 0.2, y - s * 0.18); c.bezierCurveTo(x - d * s * 0.6, y - s * 0.1, x - d * s * 0.55, y - s * 0.75, x - d * s * 0.32, y - s * 0.62); c.stroke();   // tail
      if (sit) {
        blob(x, y - s * 0.3, s * 0.24, s * 0.3, '#9a8066', '#5e4834');
        blob(x - s * 0.1, y - s * 0.06, s * 0.12, s * 0.07, '#8a7058', '#5e4834'); blob(x + s * 0.12, y - s * 0.06, s * 0.12, s * 0.07, '#8a7058', '#5e4834');
        blob(x, y - s * 0.7, s * 0.17, s * 0.16, '#9a8066', '#5e4834');
        blob(x + d * s * 0.03, y - s * 0.66, s * 0.11, s * 0.09, '#e4c2a2', '#b98f6c');
        c.fillStyle = '#ffd23f'; c.strokeStyle = ol; c.lineWidth = lw; c.beginPath(); c.ellipse(x + d * s * 0.16, y - s * 0.4, s * 0.05, s * 0.14, d * 0.5, 0, 7); c.fill(); c.stroke();   // banana
      } else {
        const legs = [0, 1, 2, 3].map(k => Math.sin(ph + k * 1.6) * s * 0.08);
        for (let k = 0; k < 4; k++) leg(x + (k < 2 ? 1 : -1) * d * s * 0.16 + (k % 2) * s * 0.03, y - s * 0.28 - hop, x + (k < 2 ? 1 : -1) * d * s * 0.18 + legs[k], y, '#5e4834', s * 0.06);
        blob(x, y - s * 0.34 - hop, s * 0.27, s * 0.14, '#9a8066', '#5e4834');
        blob(x + d * s * 0.3, y - s * 0.48 - hop, s * 0.13, s * 0.12, '#9a8066', '#5e4834');
        blob(x + d * s * 0.36, y - s * 0.46 - hop, s * 0.07, s * 0.06, '#e4c2a2', '#b98f6c');
      }
      c.fillStyle = '#111'; const ex = sit ? x + d * s * 0.05 : x + d * s * 0.36, ey = sit ? y - s * 0.7 : y - s * 0.5 - hop; c.beginPath(); c.arc(ex - s * 0.03, ey, s * 0.015, 0, 7); c.arc(ex + s * 0.03, ey, s * 0.015, 0, 7); c.fill();
    } else if (o.crit === 'deer') {                     // a Visayan spotted deer (found only on Negros and Panay)
      const s = u * 1.05, x = p.x, y = p.y, step = run, ph2 = ph * 0.8;
      sh(s * 0.42);
      for (let k = 0; k < 4; k++) { const front = k < 2, sw = Math.sin(ph2 + k * 1.7) * s * 0.07 * step, hx = x + (front ? d * s * 0.24 : -d * s * 0.24) + (k % 2) * s * 0.04;
        leg(hx, y - s * 0.5, hx + sw, y - s * 0.22, '#5a3a22', s * 0.045); leg(hx + sw, y - s * 0.22, hx + sw * 0.6, y, '#3d2614', s * 0.035); }
      blob(x, y - s * 0.58, s * 0.34, s * 0.15, '#7a4b2b', '#3f2412');
      c.fillStyle = 'rgba(255,240,215,.85)'; for (let i = 0; i < 9; i++) { const a = hash(i * 3.1 + 1), b = hash(i * 5.7 + 2); c.beginPath(); c.arc(x + (a - 0.5) * s * 0.5, y - s * (0.6 + (b - 0.4) * 0.14), s * 0.02, 0, 7); c.fill(); }
      c.fillStyle = '#e9dccb'; c.beginPath(); c.ellipse(x, y - s * 0.49, s * 0.24, s * 0.04, 0, 0, 7); c.fill();                       // pale belly
      c.fillStyle = '#6a4024'; c.strokeStyle = ol; c.lineWidth = lw; c.beginPath(); c.moveTo(x + d * s * 0.24, y - s * 0.66); c.lineTo(x + d * s * 0.36, y - s * 0.95); c.lineTo(x + d * s * 0.44, y - s * 0.9); c.lineTo(x + d * s * 0.34, y - s * 0.6); c.closePath(); c.fill(); c.stroke();   // neck
      blob(x + d * s * 0.44, y - s * 0.97, s * 0.11, s * 0.07, '#7a4b2b', '#3f2412', d * 0.3);
      c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(x + d * s * 0.53, y - s * 0.95, s * 0.02, 0, 7); c.fill();                        // nose
      c.fillStyle = '#7a4b2b'; c.beginPath(); c.ellipse(x + d * s * 0.37, y - s * 1.05, s * 0.06, s * 0.025, -d * 0.6, 0, 7); c.fill(); c.stroke();   // ear
      c.strokeStyle = '#d8c3a0'; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(x + d * s * 0.42, y - s * 1.03); c.lineTo(x + d * s * 0.4, y - s * 1.18); c.lineTo(x + d * s * 0.46, y - s * 1.24); c.moveTo(x + d * s * 0.4, y - s * 1.12); c.lineTo(x + d * s * 0.35, y - s * 1.17); c.stroke();   // small antlers
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x - d * s * 0.33, y - s * 0.64, s * 0.04, s * 0.03, 0, 0, 7); c.fill();          // tail flash
      c.fillStyle = '#111'; c.beginPath(); c.arc(x + d * s * 0.45, y - s * 0.99, s * 0.014, 0, 7); c.fill();
    }
    c.restore();
  }
  function drawObstacle(o) {
    const p = project(o.z, o.lane), u = p.u;
    if (o.z < -2.5) return true;
    if (o.art === 'gap') return true;                    // drawn as part of the bridge deck
    if (o.art === 'canecart') { cart(o); return true; }
    if (o.art === 'critter') { drawCritter(o, p, u); return true; }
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
    const L = project(o.z, o.lane - 0.42), R = project(o.z, o.lane + 0.42), yAt = (h) => project(o.z, o.lane, h).y;
    const shadow = (rx) => { ctx.fillStyle = 'rgba(20,15,10,.28)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, u * 0.07, 0, 0, 7); ctx.fill(); };
    const ball = (x, y, r, c1, c2) => { const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, c1); gr.addColorStop(1, c2); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
    if (o.art === 'coconuts') {                         // a heap of coconuts across the lane: jump
      shadow(u * 0.46); const r = u * 0.12;
      const pile = [[-0.3, 0], [-0.1, 0], [0.1, 0], [0.3, 0], [-0.2, 1], [0, 1], [0.2, 1], [-0.1, 2], [0.1, 2]];
      for (const [fx, row] of pile) { const x = p.x + fx * (R.x - L.x) / 0.84, y = p.y - r - row * r * 1.55; const green = hash(fx * 7 + row) < 0.4; ball(x, y, r, green ? '#9bc45a' : '#a7773f', green ? '#4f7a2a' : '#5b3a1e'); }
      return true;
    }
    if (o.art === 'rocks') {                            // boulders: jump
      shadow(u * 0.48);
      for (const [fx, fr] of [[-0.24, 0.17], [0.02, 0.22], [0.26, 0.16]]) {
        const x = p.x + fx * (R.x - L.x) / 0.84, r = u * fr; ctx.fillStyle = '#6e7068';
        ctx.beginPath(); ctx.moveTo(x - r, p.y); ctx.lineTo(x - r * 0.85, p.y - r * 1.1); ctx.lineTo(x - r * 0.1, p.y - r * 1.6); ctx.lineTo(x + r * 0.75, p.y - r * 1.25); ctx.lineTo(x + r, p.y); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(x - r * 0.85, p.y - r * 1.1); ctx.lineTo(x - r * 0.1, p.y - r * 1.6); ctx.lineTo(x, p.y - r * 1.0); ctx.fill();
      }
      return true;
    }
    if (o.art === 'log') {                              // a fallen log across the lane: jump
      shadow(u * 0.5); const r = u * 0.14, y = p.y - r;
      ctx.fillStyle = '#6b4526'; ctx.beginPath(); ctx.roundRect(L.x - u * 0.06, y - r, R.x - L.x + u * 0.12, r * 2, r); ctx.fill();
      ctx.strokeStyle = 'rgba(40,24,10,.5)'; ctx.lineWidth = Math.max(1, u * 0.015); for (let i = 1; i < 5; i++) { const x = L.x + (R.x - L.x) * i / 5; ctx.beginPath(); ctx.moveTo(x - u * 0.05, y - r * 0.6); ctx.lineTo(x + u * 0.04, y + r * 0.5); ctx.stroke(); }
      ctx.fillStyle = '#c9a274'; ctx.beginPath(); ctx.ellipse(R.x + u * 0.05, y, r * 0.35, r * 0.95, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a6440'; ctx.beginPath(); ctx.ellipse(R.x + u * 0.05, y, r * 0.18, r * 0.5, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#4f8a3a'; ctx.beginPath(); ctx.arc(L.x + u * 0.1, y - r * 0.9, r * 0.35, 0, 7); ctx.fill();
      return true;
    }
    if (o.art === 'net') {                              // a fishing net hung between two bamboo poles: duck under it
      const top = yAt(1.22), nt = yAt(1.12), nb = yAt(0.78);
      ctx.strokeStyle = '#c9b27a'; ctx.lineWidth = Math.max(2, u * 0.05); ctx.lineCap = 'round';
      for (const X of [L.x, R.x]) { ctx.beginPath(); ctx.moveTo(X, p.y); ctx.lineTo(X, top); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(60,70,70,.75)'; ctx.lineWidth = Math.max(1, u * 0.012);
      const n = 9; for (let i = 0; i <= n; i++) { const x = L.x + (R.x - L.x) * i / n; ctx.beginPath(); ctx.moveTo(x, nt + (i % 2) * 2); ctx.lineTo(x + (R.x - L.x) / n * 0.5, nb + Math.sin(i) * u * 0.03); ctx.stroke(); }
      for (let j = 0; j <= 4; j++) { const y = nt + (nb - nt) * j / 4; ctx.beginPath(); ctx.moveTo(L.x, y); ctx.quadraticCurveTo(p.x, y + u * 0.06, R.x, y); ctx.stroke(); }
      ctx.strokeStyle = '#3b3020'; ctx.lineWidth = Math.max(1.5, u * 0.02); ctx.beginPath(); ctx.moveTo(L.x, nt); ctx.quadraticCurveTo(p.x, nt + u * 0.05, R.x, nt); ctx.stroke();
      for (let i = 0; i < 4; i++) { const x = L.x + (R.x - L.x) * (i + 0.5) / 4; ctx.fillStyle = i % 2 ? '#f08a2a' : '#f4f1e8'; ctx.beginPath(); ctx.arc(x, nt + u * 0.04, Math.max(1.5, u * 0.035), 0, 7); ctx.fill(); }
      return true;
    }
    return false;
    return false;
  }

  /* ---------------- light: sky, stars, world tint, glow, fireflies, a lit layer for lane edges ---------------- */
  let starCv = null, starKey = '';
  function stars(bgInfo) {
    const key = bgInfo ? bgInfo.key : W + 'x' + H;
    if (starCv && key === starKey) return starCv;
    starKey = key; if (starCv) starCv.width = starCv.height = 0; starCv = document.createElement('canvas');
    const w = bgInfo ? bgInfo.bg.width : W, h = bgInfo ? bgInfo.bg.height : HZ; starCv.width = w; starCv.height = h;
    const c = starCv.getContext('2d');
    for (let i = 0; i < 260; i++) {                      // a fixed star field, drawn once
      const x = hash(i * 1.3) * w, y = Math.pow(hash(i * 2.7), 1.4) * h * 0.95, r = (0.8 + hash(i * 5.1) * 1.6) * Math.max(1, h / 420);
      c.globalAlpha = 0.45 + hash(i * 9.7) * 0.55; c.fillStyle = hash(i) > 0.85 ? '#ffe9b8' : '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    if (bgInfo && bgInfo.mask) { c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.drawImage(bgInfo.mask, 0, 0, w, h); }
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
    if (ED4) {                                            // Guimaras: fades in while the sea is in view ahead
      // how much open sea lies ahead (from the route position, so it is the same every frame rate)
      let n = 0; if (live()) for (let d = 10; d <= 120; d += 10) if (zoneAt(g.travel + d).sea) n++;
      coastVis = Math.min(1, n / 6);
      guimaras(coastVis);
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
    const t = rt(), si = stageIndex(t), st = STAGES[si], ms = live() && quests() ? missionState() : null;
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
    const v = paceAt(live() ? rt() : 0);
    if (!live() || g.chase) return v;
    const err = wzOf(rt()) - g.travel;
    if (mara()) {                                         // the world moves at your jogging speed (stop jogging: you stop)
      const r = g.mara ? g.mara.v / g.mara.nominal : 0;
      return r < 0.05 ? 0 : v * r * Math.max(0.6, Math.min(1.5, 1 + err / (v * r * 2 + 0.5)));
    }
    return v * Math.max(0.8, Math.min(1.25, 1 + err / (v * 3)));
  }
  function flush() { starCv = haze = null; starKey = hazeKey = ''; }
  return { testCritter: (type, z) => spawnCritter(z, type, rt()), mara, laps, flush, drawCart: cart, missionCount: () => Object.keys(MISSIONS).length, drawFields, on, rt, reset, update, vref: () => VREF, paceTarget, finish, missionsDone, intensity, MISSIONS, get stars() { return S ? S.stars : {}; }, get results() { return S ? S.results : []; }, zoneAt, items, drawBridges, drawObstacle, skyPass, lightPass, hud, preload, lightAt, stageIndex,
    STAGES, STOPS, OBST, BRIDGES, LANDS, CLEAR, wzOf, get stops() { return S ? S.stops : []; }, get flies() { return S ? S.flies : []; } };
})();
