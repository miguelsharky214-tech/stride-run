/* ================================================================
   STRIDE RUN — 3D renderer (prototype, 3d.html)
   Draws the SAME game state as the 2D renderer — lanes, objects, the player — in real 3D with Three.js:
   bright cartoon (toon) shading, a road that bends away over the horizon, chunky props.
   Gameplay never reads anything from here: collisions, scoring and timing stay in the game loop.
   Everything is a placeholder built from simple shapes; real models (Meshy GLB) can replace them later.
   Three.js is loaded only on the 3D page, from ./three-lite.mjs (a trimmed Three.js r187 bundle, MIT).
   World units: 1 = one lane width (same as the 2D game). +x = right, +y = up, the runner faces -z.
   ================================================================ */
const W3D = (() => {
  let T = null, renderer = null, scene, camera, canvas = null, ready = false, failed = false, loading = null, on = true;
  const BEND = { value: 0.0009 };                 // how strongly the world curves down with distance
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const SKY_TOP = 0x2b9cf2, SKY_HZ = 0xc8eeff;

  function init() {
    if (loading) return loading;
    loading = (async () => {
      try {
        T = await import('./three-lite.mjs');
        canvas = document.createElement('canvas'); canvas.id = 'game3d';
        canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block';
        const g2 = document.getElementById('game'); g2.parentNode.insertBefore(canvas, g2);
        renderer = new T.WebGLRenderer({ canvas, antialias: QUALITY.level !== 'low', powerPreference: 'high-performance', alpha: false });
        renderer.setPixelRatio(1);
        renderer.outputColorSpace = T.SRGBColorSpace;
        build();
        ready = true;
      } catch (e) {
        console.warn('3D unavailable', e); failed = true;
        if (canvas) canvas.remove();
      }
    })();
    return loading;
  }

  /* ---------------- materials ---------------- */
  let grad = null; const MATS = {};
  // the curve: in camera space, drop every vertex by BEND * distance²
  const bent = (m) => {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uBend = BEND;
      sh.vertexShader = 'uniform float uBend;\n' + sh.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\n  mvPosition.y -= uBend * mvPosition.z * mvPosition.z;\n  gl_Position = projectionMatrix * mvPosition;');
    };
    m.customProgramCacheKey = () => 'bent';
    return m;
  };
  function toon(color, extra = {}, key = '') {
    const k = color + '|' + key;
    if (MATS[k]) return MATS[k];
    return (MATS[k] = bent(new T.MeshToonMaterial(Object.assign({ color, gradientMap: grad }, extra))));
  }
  let VC = null;   // one toon material for every vertex-coloured prop (one draw call per prop)

  /* ---------------- geometry helpers ---------------- */
  const _m = () => new T.Matrix4(), _c = () => new T.Color();
  // a piece of a prop: geometry + colour + placement; merge() bakes many pieces into one geometry with vertex colours
  function piece(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const m = _m().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
    g.applyMatrix4(m);
    const c = new T.Color(color);   // sRGB in, linear out (what vertex colours expect)
    const n = g.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.Float32BufferAttribute(arr, 3));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    return g;
  }
  const merge = (parts) => T.mergeGeometries(parts, false);
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, s = 8, open = false) => new T.CylinderGeometry(rt, rb, h, s, 1, open);
  const blade = (r, len) => new T.ConeGeometry(r, len, 3, 1, true);   // open cone = 3 triangles

  /* ---------------- props (placeholders) ---------------- */
  const P = {};
  function buildProps() {
    const BAMBOO = '#f0c060', BAMBOO_D = '#c98f2e', ORANGE = '#ff7a1a', WHITE = '#ffffff';
    // fence post
    P.post = merge([piece(cyl(0.045, 0.05, 0.62, 6), BAMBOO, 0, 0.31, 0), piece(cyl(0.052, 0.052, 0.03, 6), BAMBOO_D, 0, 0.2, 0), piece(cyl(0.052, 0.052, 0.03, 6), BAMBOO_D, 0, 0.42, 0)]);
    // sugarcane clump: purple jointed stalks + long bright blades
    // sugarcane clump: a lush leafy crown on thin stalks (purple low down, green higher up)
    const cane = [];
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1, r = 0.1, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 1.15 + (i % 2) * 0.2;
      cane.push(piece(cyl(0.024, 0.03, h * 0.55, 4, true), '#8e4f86', x, h * 0.275, z));
      cane.push(piece(cyl(0.02, 0.024, h * 0.5, 4, true), '#6fae36', x, h * 0.75, z));
      for (let j = 0; j < 5; j++) {   // blades: long, wide, flattened cones arching out and down
        const ang = a + j * 1.26 + i, len = 0.66 + 0.18 * ((i + j) % 3), tilt = 1.05 + 0.25 * (j % 2);
        cane.push(piece(blade(0.1, len), ['#7fd12b', '#a6e33c', '#5fbf2a', '#c4ec52', '#8fdb34'][j], x + Math.cos(ang) * len * 0.42, h - 0.12 - (j % 3) * 0.12, z + Math.sin(ang) * len * 0.42,
          Math.sin(ang) * tilt, 0, -Math.cos(ang) * tilt, 1, 1, 0.22));
      }
      cane.push(piece(blade(0.07, 0.45), '#b8e84a', x, h + 0.12, z, 0, 0, 0, 1, 1, 0.3));
    }
    P.cane = merge(cane);
    // shade tree: trunk + round canopy blobs
    P.tree = merge([piece(cyl(0.12, 0.18, 1.6, 7), '#8b5a2b', 0, 0.8, 0),
      piece(new T.IcosahedronGeometry(0.85, 0), '#38b94a', 0, 2.0, 0), piece(new T.IcosahedronGeometry(0.65, 0), '#5fd35a', 0.55, 1.75, 0.2),
      piece(new T.IcosahedronGeometry(0.6, 0), '#2fa043', -0.55, 1.8, -0.1), piece(new T.IcosahedronGeometry(0.5, 0), '#7be06a', 0.1, 2.55, 0.1)]);
    // coconut palm
    const palm = [piece(cyl(0.06, 0.1, 3.2, 6), '#a0784a', 0, 1.6, 0, 0, 0, 0.08)];
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; palm.push(piece(new T.ConeGeometry(0.16, 1.4, 3), i % 2 ? '#3fb44a' : '#58c94f', 0.13 + Math.cos(a) * 0.55, 3.05, Math.sin(a) * 0.55, Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9, 1, 1, 0.3)); }
    P.palm = merge(palm);
    // kubo (bahay kubo): stilts, woven walls, thatch roof
    const kubo = [piece(box(1.8, 1.0, 1.4), '#e7c37b', 0, 1.0, 0), piece(new T.ConeGeometry(1.55, 1.0, 4), '#b8863b', 0, 2.0, 0, 0, Math.PI / 4), piece(box(0.4, 0.55, 0.05), '#6b4423', 0.3, 0.85, 0.71)];
    for (const [x, z] of [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.6], [0.8, 0.6]]) kubo.push(piece(cyl(0.06, 0.06, 0.5, 5), '#8b5a2b', x, 0.25, z));
    P.kubo = merge(kubo);
    // carabao (placeholder): grey-purple body, head down grazing, curved horns
    P.carabao = merge([piece(box(1.3, 0.6, 0.6), '#6f6478', 0, 0.75, 0), piece(box(0.45, 0.35, 0.35), '#635869', -0.8, 0.5, 0, 0, 0, 0.5),
      ...[[-0.45, -0.2], [-0.45, 0.2], [0.45, -0.2], [0.45, 0.2]].map(([x, z]) => piece(cyl(0.07, 0.06, 0.5, 5), '#5a5060', x, 0.25, z)),
      piece(new T.TorusGeometry(0.2, 0.035, 4, 8, Math.PI), '#e8e0d0', -0.85, 0.72, 0, Math.PI / 2, 0, 0)]);
    // flowers / grass tuft
    P.tuft = merge([0, 1, 2, 3, 4].map(i => piece(new T.ConeGeometry(0.05, 0.3 + (i % 3) * 0.08, 3), i % 2 ? '#5fd03c' : '#8ae04a', (i - 2) * 0.05, 0.15, (i % 2) * 0.05, 0, 0, (i - 2) * 0.25)));
    // ---- obstacles ----
    const bar = [];
    for (let i = 0; i < 6; i++) bar.push(piece(box(0.18, 0.2, 0.06), i % 2 ? WHITE : ORANGE, -0.45 + i * 0.18, 0.42, 0));
    for (const s of [-1, 1]) { bar.push(piece(box(0.08, 0.42, 0.08), ORANGE, s * 0.42, 0.2, 0.08, -0.25), piece(box(0.08, 0.42, 0.08), ORANGE, s * 0.42, 0.2, -0.08, 0.25), piece(box(0.18, 0.04, 0.3), '#d85f0a', s * 0.42, 0.02, 0)); }
    P.hurdle = merge(bar);
    const flags = ['#ff4f73', '#ffd23f', '#3b82f6', '#22c55e', '#a855f7', '#ff7a1a'];
    const duck = [piece(cyl(0.05, 0.06, 1.35, 6), BAMBOO, -0.62, 0.67, 0), piece(cyl(0.05, 0.06, 1.35, 6), BAMBOO, 0.62, 0.67, 0), piece(cyl(0.045, 0.045, 1.3, 6), BAMBOO_D, 0, 1.08, 0, 0, 0, Math.PI / 2)];
    for (let i = 0; i < 8; i++) duck.push(piece(new T.ConeGeometry(0.07, 0.16, 3), flags[i % flags.length], -0.53 + i * 0.152, 0.97, 0, Math.PI, 0, 0, 1, 1, 0.3));
    P.bar = merge(duck);
    const cart = [piece(box(1.0, 0.45, 0.9), '#b5763a', 0, 0.5, 0), piece(box(1.04, 0.06, 0.94), '#8a5527', 0, 0.74, 0)];
    for (const s of [-1, 1]) cart.push(piece(cyl(0.26, 0.26, 0.08, 10), '#5b3a1e', s * 0.55, 0.26, 0.1, 0, 0, Math.PI / 2), piece(cyl(0.08, 0.08, 0.1, 6), '#d9a35b', s * 0.6, 0.26, 0.1, 0, 0, Math.PI / 2));
    for (const [x, z] of [[-0.25, -0.2], [0.25, -0.2], [0, 0.2], [-0.28, 0.22], [0.28, 0.2]]) cart.push(piece(new T.SphereGeometry(0.2, 8, 6), '#2f9e44', x, 0.92, z, 0, 0, 0, 1, 0.85, 1));
    P.block = merge(cart);
    const crate = [piece(box(0.68, 0.68, 0.68), '#d9a05b', 0, 0.36, 0)];
    for (const [x, y] of [[-0.32, 0], [0.32, 0]]) crate.push(piece(box(0.07, 0.72, 0.72), '#9c6630', x, 0.36, y));
    crate.push(piece(box(0.72, 0.07, 0.72), '#9c6630', 0, 0.7, 0), piece(box(0.72, 0.07, 0.72), '#9c6630', 0, 0.03, 0), piece(box(0.7, 0.07, 0.04), '#9c6630', 0, 0.36, 0.35, 0, 0, 0.78));
    P.crate = merge(crate);
    P.mango = merge([piece(new T.SphereGeometry(0.14, 10, 8), '#ffb21f', 0, 0, 0, 0, 0, 0.4, 1.2, 0.85, 0.85), piece(new T.ConeGeometry(0.04, 0.12, 3), '#3fb44a', 0.08, 0.12, 0, 0, 0, -0.9, 1, 1, 0.3)]);
  }

  /* ---------------- the kid (placeholder, jointed so it can run, jump, duck) ---------------- */
  const KID = {};
  function buildKid() {
    const SKIN = 0xe2a273, SHIRT = 0xff5a36, SHORTS = 0x23345a, PACK = 0xffc21f, HAIR = 0x1b1716, SHOE = 0x1f2740;
    const root = new T.Group(), body = new T.Group(); root.add(body);
    const add = (parent, geo, color, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, toon(color)); m.position.set(x, y, z); parent.add(m); return m; };
    // legs: hip pivot -> thigh -> knee pivot -> shin + shoe
    KID.legs = [-1, 1].map((s) => {
      const hip = new T.Group(); hip.position.set(s * 0.08, 0.45, 0); body.add(hip);
      add(hip, cyl(0.058, 0.05, 0.22, 7), SKIN, 0, -0.11, 0);
      add(hip, cyl(0.072, 0.07, 0.12, 7), SHORTS, 0, -0.04, 0);
      const knee = new T.Group(); knee.position.set(0, -0.22, 0); hip.add(knee);
      add(knee, cyl(0.048, 0.04, 0.2, 7), SKIN, 0, -0.1, 0);
      add(knee, cyl(0.045, 0.045, 0.05, 7), 0xf6f6f2, 0, -0.19, 0);
      add(knee, box(0.1, 0.07, 0.17), SHOE, 0, -0.23, -0.03);
      add(knee, box(0.105, 0.025, 0.175), 0xf2f2ee, 0, -0.265, -0.03);
      return { hip, knee };
    });
    add(body, box(0.3, 0.13, 0.19), SHORTS, 0, 0.44, 0);
    const torso = new T.Group(); torso.position.set(0, 0.47, 0); body.add(torso);
    add(torso, new T.CapsuleGeometry(0.135, 0.12, 4, 10), SHIRT, 0, 0.17, 0).scale.set(1.05, 1, 0.72);
    // backpack on the back (+z faces the camera)
    add(torso, box(0.25, 0.27, 0.12), PACK, 0, 0.18, 0.12);
    add(torso, box(0.22, 0.1, 0.03), 0xe0a10c, 0, 0.27, 0.185);
    add(torso, box(0.15, 0.09, 0.03), 0xffd65c, 0, 0.12, 0.185);
    // arms: shoulder pivot -> upper arm -> elbow pivot -> forearm + fist
    KID.arms = [-1, 1].map((s) => {
      const sh = new T.Group(); sh.position.set(s * 0.17, 0.27, 0); torso.add(sh);
      add(sh, new T.SphereGeometry(0.06, 8, 6), SHIRT, 0, 0, 0);
      add(sh, cyl(0.04, 0.037, 0.16, 6), SKIN, 0, -0.09, 0);
      const el = new T.Group(); el.position.set(0, -0.17, 0); sh.add(el);
      add(el, cyl(0.036, 0.032, 0.14, 6), SKIN, 0, -0.07, 0);
      add(el, new T.SphereGeometry(0.045, 8, 6), 0xd08a5c, 0, -0.15, 0);
      return { sh, el, s };
    });
    // head: round, black spiky hair (seen mostly from behind), ears
    const head = new T.Group(); head.position.set(0, 0.45, 0); torso.add(head); KID.head = head;
    add(head, new T.SphereGeometry(0.14, 14, 10), SKIN, 0, 0, 0);
    const hair = add(head, new T.SphereGeometry(0.148, 14, 10), HAIR, 0, 0.02, 0.012); hair.scale.set(1, 1, 1);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const sp = add(head, new T.ConeGeometry(0.045, 0.12, 4), HAIR, Math.cos(a) * 0.09, 0.12 + (i % 2) * 0.01, 0.03 + Math.sin(a) * 0.09); sp.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9); }
    for (const s of [-1, 1]) add(head, new T.SphereGeometry(0.035, 6, 5), SKIN, s * 0.145, -0.01, 0);
    KID.root = root; KID.body = body; KID.torso = torso;
    KID.P = { run: 0, tuck: 0, duck: 0, up: 0 };
    scene.add(root);
    KID.shadow = blob(0.32); scene.add(KID.shadow);
  }
  function animateKid(S) {
    const P = KID.P, dt = Math.min(0.05, S.dt || 0.016), e = (k, t, r) => { P[k] += (t - P[k]) * Math.min(1, dt * r); };
    e('run', S.mode === 'run' ? Math.min(1.25, 0.35 + S.run) : 0, 6);
    e('tuck', S.air ? 1 : 0, 18); e('duck', S.duck && !S.air ? 1 : 0, 20); e('up', S.smash ? 1 : 0, 20);
    const φ = S.phase * 1.15, run = P.run * (1 - P.duck * 0.7), bob = (1 - Math.abs(Math.cos(φ))) * 0.05 * run;
    KID.root.position.set(S.x, S.jy, 0);
    KID.root.visible = !S.blink;
    KID.body.position.y = bob - 0.2 * P.duck;
    const wob = S.hitT > 0 && !S.reduced ? Math.sin(S.hitT * 40) * 0.2 * S.hitT : 0;
    KID.root.rotation.set(0, 0, Math.max(-0.3, Math.min(0.3, -S.lean * 0.25)) + wob);
    KID.torso.rotation.x = -0.12 * run - 0.55 * P.duck;
    for (const [i, L] of KID.legs.entries()) {
      const ph = φ + (i ? Math.PI : 0), thigh = Math.sin(ph) * 0.85 * run, knee = (0.2 + 1.3 * Math.max(0, -Math.cos(ph - 0.35)) ** 1.6) * run;
      L.hip.rotation.x = thigh * (1 - P.tuck) * (1 - P.duck) + 1.1 * P.tuck + 1.25 * P.duck;
      L.knee.rotation.x = -(knee * (1 - P.tuck) * (1 - P.duck) + 1.7 * P.tuck + 2.0 * P.duck);
    }
    for (const A of KID.arms) {
      const ph = φ + (A.s < 0 ? 0 : Math.PI), swing = Math.sin(ph) * run;   // each arm swings opposite its leg
      const runX = -swing * 0.9, upX = 2.9;
      A.sh.rotation.x = runX * (1 - P.up) * (1 - P.tuck * 0.5) + upX * P.up + 2.2 * P.tuck * (1 - P.up);
      A.sh.rotation.z = A.s * (0.12 + 0.25 * P.up + 0.2 * P.tuck);
      A.el.rotation.x = 1.3 * (1 - P.up) * (1 - P.tuck) + 0.3 * P.tuck;
    }
    KID.head.rotation.x = -0.2 * P.duck;
    KID.shadow.position.set(S.x, 0.01, 0); const k = 1 - Math.min(0.5, S.jy * 0.4); KID.shadow.scale.set(k, k, k);
  }

  /* ---------------- blob shadows, sky, ground ---------------- */
  let BLOB = null; const BLOBGEO = {};
  function blob(r) {
    if (!BLOB) {
      const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
      const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      BLOB = bent(new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
    }
    const geo = BLOBGEO[r] || (BLOBGEO[r] = new T.PlaneGeometry(r * 2, r * 1.3));   // shared: objects come and go all run long
    const m = new T.Mesh(geo, BLOB); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m;
  }
  function canvasTex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    if (rep) t.repeat.set(rep[0], rep[1]);
    return t;
  }
  const LEN = 150, NEAR = 8;     // ground runs from NEAR behind the runner to LEN ahead
  let roadTex, grassTex, dirtTex;
  function buildGround() {
    // road: blue-grey asphalt, white edge lines, dashed lane lines (one texture tile = 10 units = 2 dashes)
    roadTex = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#56607a'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.fillStyle = '#ffffff'; for (const u of [0.035, 0.965]) x.fillRect(u * w - 3, 0, 6, h);
      for (const u of [1 / 3.4 * 1.2, 1 - 1 / 3.4 * 1.2]) for (const v0 of [0, 0.5]) x.fillRect(u * w - 3, v0 * h, 6, h * 0.22);
    }, [1, (LEN + NEAR) / 10]);
    const road = new T.Mesh(new T.PlaneGeometry(3.4, LEN + NEAR, 1, 80), toon(0xffffff, { map: roadTex }, 'road'));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -(LEN - NEAR) / 2); scene.add(road);
    // dirt shoulders
    dirtTex = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#e2b26a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { x.fillStyle = 'rgba(150,95,40,.18)'; x.fillRect(Math.random() * w, Math.random() * h, 3, 2); } }, [1, (LEN + NEAR) / 3]);
    for (const s of [-1, 1]) { const d = new T.Mesh(new T.PlaneGeometry(0.55, LEN + NEAR, 1, 80), toon(0xffffff, { map: dirtTex }, 'dirt')); d.rotation.x = -Math.PI / 2; d.position.set(s * 1.97, 0.002, -(LEN - NEAR) / 2); scene.add(d); }
    // grass: wide, with mowing stripes every 3 units (tile = 6 units)
    grassTex = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#74d44a'; x.fillRect(0, 0, w, h); x.fillStyle = '#62c43c'; x.fillRect(0, 0, w, h / 2); }, [1, (LEN + NEAR) / 6]);
    const grass = new T.Mesh(new T.PlaneGeometry(200, LEN + NEAR, 1, 80), toon(0xffffff, { map: grassTex }, 'grass'));
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.01, -(LEN - NEAR) / 2); scene.add(grass);
    // the cane field floor: deep green under the clumps, so the rows read as one lush mass
    for (const s of [-1, 1]) { const f = new T.Mesh(new T.PlaneGeometry(6, LEN + NEAR, 1, 80), toon(0x3f9a2e)); f.rotation.x = -Math.PI / 2; f.position.set(s * 5.3, 0.004, -(LEN - NEAR) / 2); scene.add(f); }
    // bamboo fence rails: long poles, both sides, two heights
    for (const s of [-1, 1]) for (const y of [0.24, 0.46]) {
      const r = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, LEN + NEAR, 5, 80), toon(0xe9b553)); r.rotation.x = Math.PI / 2; r.position.set(s * 1.98, y, -(LEN - NEAR) / 2); scene.add(r);
    }
  }
  function buildSky() {
    const sky = new T.Mesh(new T.SphereGeometry(900, 24, 12), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new T.Color(SKY_TOP) }, hz: { value: new T.Color(SKY_HZ) } },
      vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 hz; varying vec3 vp; void main(){ float t = clamp(vp.y * 2.2, 0.0, 1.0); gl_FragColor = vec4(mix(hz, top, pow(t, 0.7)), 1.0); }',
    }));
    sky.renderOrder = -10; scene.add(sky); P.sky = sky;
    // backdrop (not bent, not fogged): far fields, the volcano, side hills, clouds
    const far = new T.Mesh(new T.CircleGeometry(700, 40), new T.MeshLambertMaterial({ color: 0x7fcf55, fog: false }));
    far.rotation.x = -Math.PI / 2; far.position.set(0, -36, -200); scene.add(far);
    const vol = new T.Group(); vol.position.set(25, -36, -460); vol.scale.setScalar(0.78); scene.add(vol); P.vol = vol;
    const vm = (geo, color, x, y, z, sy = 1) => { const m = new T.Mesh(geo, new T.MeshToonMaterial({ color, gradientMap: grad, fog: false })); m.position.set(x, y, z); m.scale.y = sy; vol.add(m); return m; };
    // the volcano: broad green base, steeper grey-green top with a flat crater rim, a cloud ring
    vm(new T.CylinderGeometry(52, 210, 120, 10, 1, true), 0x3f9f62, 0, 60, 0);
    vm(new T.CylinderGeometry(16, 54, 42, 10, 1, true), 0x6f9a8c, 0, 141, 0);
    vm(new T.CylinderGeometry(16, 16, 1, 10), 0x55796f, 0, 162, 0);
    vm(new T.ConeGeometry(150, 70, 7, 1, true), 0x4cb06a, -230, 35, 60);
    vm(new T.ConeGeometry(170, 60, 7, 1, true), 0x56b874, 260, 30, 40);
    const cloud = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9aa8b8, fog: false });
    P.clouds = new T.Group(); scene.add(P.clouds);
    for (let i = 0; i < 9; i++) {
      const g = new T.Group(), n = 4 + (i % 3);
      for (let k = 0; k < n; k++) { const m = new T.Mesh(new T.IcosahedronGeometry(14 + hash(i * 9 + k) * 12, 1), cloud); m.position.set(k * 16 - n * 8, hash(i * 5 + k) * 8, hash(i + k * 3) * 10); g.add(m); }
      g.position.set(-420 + i * 105 + hash(i) * 40, 40 + hash(i * 3) * 70, -620 - hash(i * 7) * 120); g.scale.setScalar(0.7); P.clouds.add(g);
    }
  }

  /* ---------------- world-anchored rows of scenery (instanced) ----------------
     A strip holds rows `period` apart. Instances are re-laid only when the row under the camera changes;
     between those moments the whole strip just slides toward the camera. */
  const strips = [];
  function strip(geo, period, rows, perRow, maxPer = 1) {
    const mesh = new T.InstancedMesh(geo, VC, rows * maxPer); mesh.frustumCulled = false; scene.add(mesh);
    const S = { mesh, period, rows, perRow, base: null }; strips.push(S); return S;
  }
  let _o = null;
  function updateStrips(travel) {
    _o = _o || new T.Object3D();
    const dens = QUALITY.level === 'low' ? 0.6 : QUALITY.level === 'medium' ? 0.8 : 1;
    for (const S of strips) {
      const base = Math.floor(travel / S.period) - 3, rows = Math.ceil(S.rows * (S.scaleRows ? dens : 1));
      S.mesh.position.z = travel - base * S.period;
      if (base === S.base && rows === S.lastRows) continue;
      S.base = base; S.lastRows = rows; let n = 0;
      for (let r = 0; r < rows; r++) {
        const items = S.perRow(base + r, dens);
        for (const it of items) {
          if (n >= S.mesh.instanceMatrix.count) break;
          _o.position.set(it.x, it.y || 0, -r * S.period - (it.dz || 0));
          _o.rotation.set(0, it.ry || 0, 0); const s = it.s || 1; _o.scale.set(s, s * (it.sy || 1), s);
          _o.updateMatrix(); S.mesh.setMatrixAt(n++, _o.matrix);
        }
      }
      S.mesh.count = n; S.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  function buildScenery() {
    strip(P.post, 1.25, 100, (row) => [{ x: -1.98 }, { x: 1.98 }], 2);
    const caneCols = [2.6, 3.35, 4.15, 5.0, 5.9, 6.9];
    const cs = strip(P.cane, 1.6, 62, (row, dens) => {
      const out = [], cols = dens < 0.7 ? 3 : dens < 0.9 ? 4 : caneCols.length;
      for (const side of [-1, 1]) for (let c = 0; c < cols; c++) {
        const h = hash(row * 13.1 + c * 7.7 + side * 3.3);
        out.push({ x: side * (caneCols[c] + (h - 0.5) * 0.3), dz: h * 0.5, ry: h * 6.28, s: 0.85 + h * 0.35 });
      }
      return out;
    }, 14);
    cs.scaleRows = true;
    strip(P.tuft, 0.9, 40, (row) => { const out = []; for (const side of [-1, 1]) { const h = hash(row * 3.7 + side); if (h > 0.45) out.push({ x: side * (1.72 + h * 0.16), dz: h * 0.4, ry: h * 9, s: 0.8 + h * 0.6 }); } return out; }, 2);
    strip(P.tree, 13, 11, (row) => { const h = hash(row * 1.37); if (h < 0.5) return []; const side = h > 0.75 ? 1 : -1; return [{ x: side * (5 + h * 2.5), ry: h * 7, s: 1.1 + h * 0.5 }]; });
    strip(P.palm, 6, 24, (row) => { const out = []; for (const side of [-1, 1]) { const h = hash(row * 2.9 + side * 5); if (h > 0.35) out.push({ x: side * (9 + h * 12), dz: h * 3, ry: h * 6, s: 1 + h * 0.5 }); } return out; }, 2);
    strip(P.kubo, 23, 7, (row) => { const h = hash(row * 4.1); if (h < 0.45) return []; const side = h > 0.72 ? 1 : -1; return [{ x: side * (9.5 + h * 4), ry: side > 0 ? -0.5 : 0.5 }]; });
    strip(P.carabao, 29, 6, (row) => { const h = hash(row * 6.3); if (h < 0.5) return []; const side = h > 0.75 ? 1 : -1; return [{ x: side * (8.5 + h * 5), ry: side * (0.6 + h), s: 1.05 }]; });
  }

  /* ---------------- objects (obstacles, pickups) from the game's objs ---------------- */
  const live = new Map(), debris = [];
  let coinMat, gemMat, powerMats = {}, ringMat;
  function makeObj(o) {
    const g = new T.Group();
    let mesh;
    if (o.kind === 'coin' && o.mango) mesh = new T.Mesh(P.mango, VC);
    else if (o.kind === 'coin') { mesh = new T.Mesh(P.coinGeo, coinMat); }
    else if (o.kind === 'gem') mesh = new T.Mesh(P.gemGeo, gemMat);
    else if (o.kind === 'power') {
      const col = (POWERS[o.ptype] && POWERS[o.ptype].color) || '#ffd23f';
      mesh = new T.Group();
      mesh.add(new T.Mesh(P.orbGeo, powerMats[col] || (powerMats[col] = bent(new T.MeshToonMaterial({ color: col, emissive: new T.Color(col).multiplyScalar(0.35), gradientMap: grad })))));
      const ring = new T.Mesh(P.ringGeo, ringMat); mesh.add(ring); mesh.userData.ring = ring;
    }
    else if (P[o.kind]) mesh = new T.Mesh(P[o.kind], VC);
    else mesh = new T.Mesh(P.crate, VC);
    g.add(mesh); g.userData.mesh = mesh;
    if (o.gemK != null && o.kind !== 'gem') { const gm = new T.Mesh(P.gemGeo, gemMat); gm.position.y = (o.kind === 'block' ? 1.45 : o.kind === 'bar' ? 1.4 : 1.05); g.add(gm); g.userData.gem = gm; }
    const pickup = o.kind === 'coin' || o.kind === 'gem' || o.kind === 'power';
    const sh = blob(o.kind === 'block' ? 0.75 : pickup ? 0.16 : 0.5); g.add(sh); sh.position.y = 0.012; g.userData.sh = sh;
    scene.add(g); return g;
  }
  function burst(at, color) {
    for (let i = 0; i < 7; i++) {
      const m = new T.Mesh(P.chip, toon(color)); m.position.copy(at); m.position.y += 0.35;
      debris.push({ m, v: new T.Vector3((Math.random() - 0.5) * 3, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 2 + 1), r: new T.Vector3(Math.random() * 9, Math.random() * 9, 0), life: 0.7 });
      scene.add(m);
    }
  }
  function updateObjs(S) {
    const seen = new Set();
    for (const o of S.objs) {
      if (o.taken) continue;
      seen.add(o);
      let g = live.get(o); if (!g) { g = makeObj(o); live.set(o, g); g.userData.o = o; }
      const vis = o.z > -3.5 && o.z < LEN - 5 && !o.broken;
      g.visible = vis; if (!vis) continue;
      g.position.set(o.lane, 0, -o.z);
      const m = g.userData.mesh;
      if (o.kind === 'coin' || o.kind === 'gem' || o.kind === 'power') {
        const h = o.kind === 'power' ? 0.55 : (o.h || 0.35);
        m.position.y = h + Math.sin(S.clock * 4 + o.z) * 0.04; m.rotation.y = S.clock * 3 + o.z * 0.7;
        if (m.userData.ring) m.userData.ring.rotation.x = S.clock * 2;
        g.userData.sh.visible = h < 1.2;
      }
      if (g.userData.gem) g.userData.gem.rotation.y = S.clock * 3;
    }
    for (const [o, g] of live) if (!seen.has(o)) {
      if (o.broken) burst(g.position, o.kind === 'crate' ? '#d9a05b' : '#ff7a1a');
      scene.remove(g); live.delete(o);
    }
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i]; d.life -= S.dt; d.v.y -= 9 * S.dt; d.m.position.addScaledVector(d.v, S.dt); d.m.rotation.x += d.r.x * S.dt; d.m.rotation.y += d.r.y * S.dt;
      d.m.position.z += S.dv * S.dt;            // debris stays with the road
      if (d.life <= 0) { scene.remove(d.m); debris.splice(i, 1); }
    }
  }

  /* ---------------- scene ---------------- */
  function build() {
    grad = new T.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, T.RedFormat); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
    VC = bent(new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad }));
    scene = new T.Scene(); scene.fog = new T.Fog(SKY_HZ, 45, LEN - 10);
    camera = new T.PerspectiveCamera(60, 16 / 9, 0.1, 2000);
    scene.add(new T.HemisphereLight(0xe8f6ff, 0x6a8f4a, 1.6));
    const sun = new T.DirectionalLight(0xfff2d8, 2.2); sun.position.set(-4, 9, 6); scene.add(sun);
    buildProps();
    P.coinGeo = new T.CylinderGeometry(0.15, 0.15, 0.04, 16); P.coinGeo.rotateX(Math.PI / 2);
    P.gemGeo = new T.OctahedronGeometry(0.15, 0); P.gemGeo.scale(1, 1.3, 1);
    P.orbGeo = new T.SphereGeometry(0.19, 14, 10); P.ringGeo = new T.TorusGeometry(0.27, 0.025, 6, 20);
    P.chip = new T.BoxGeometry(0.12, 0.12, 0.12);
    coinMat = bent(new T.MeshToonMaterial({ color: 0xffd23f, emissive: 0x7a5200, gradientMap: grad }));
    gemMat = bent(new T.MeshToonMaterial({ color: 0xf57e24, emissive: 0x6a2a00, gradientMap: grad }));
    ringMat = bent(new T.MeshBasicMaterial({ color: 0xffffff }));
    buildSky(); buildGround(); buildScenery(); buildKid();
  }

  /* ---------------- per frame ---------------- */
  let lastTravel = 0, camXs = 0;
  function frame(S) {
    if (!ready || !on) return;
    if (canvas.width !== W || canvas.height !== H) { renderer.setSize(W, H, false); }
    const portrait = H > W;
    camera.aspect = W / H;
    camera.fov = (portrait ? 70 : 52) + (S.reduced ? 0 : 7 * S.boost);
    camera.updateProjectionMatrix();
    const dv = S.dt > 0 ? (S.travel - lastTravel) / S.dt : 0; lastTravel = S.travel;
    // textures scroll with the distance travelled (world-anchored)
    roadTex.offset.y = S.travel / 10; dirtTex.offset.y = S.travel / 3; grassTex.offset.y = S.travel / 6;
    updateStrips(S.travel);
    updateObjs(Object.assign({ dv: Math.max(0, Math.min(40, dv)) }, S));
    animateKid(S);
    // camera: behind and above, follows lanes partway (like the 2D camX), lifts a little on jumps
    camXs += (S.camX - camXs) * Math.min(1, S.dt * 10);
    const shake = S.reduced ? 0 : S.shake;
    camera.position.set(camXs * 0.8 + (Math.random() - 0.5) * shake * 0.3, (portrait ? 2.55 : 2.6) + S.jy * 0.25 + (Math.random() - 0.5) * shake * 0.3, portrait ? 3.9 : 4.4);
    camera.lookAt(camXs * 0.6, portrait ? 1.25 : 0.65 + S.jy * 0.15, -8);
    camera.updateMatrixWorld();
    P.sky.position.copy(camera.position);
    renderer.render(scene, camera);
  }

  // screen position of a world point, curve included — used for labels, particles and other 2D overlays
  const _v = { x: 0, y: 0, z: 0 };
  function project(z, lane, h = 0) {
    if (!ready) return { x: -9999, y: -9999, s: 0.001, u: 0.001 };
    const e = camera.matrixWorldInverse.elements, x = lane, y = h, wz = -z;
    let vx = e[0] * x + e[4] * y + e[8] * wz + e[12], vy = e[1] * x + e[5] * y + e[9] * wz + e[13], vz = e[2] * x + e[6] * y + e[10] * wz + e[14];
    vy -= BEND.value * vz * vz;
    if (vz > -0.05) vz = -0.05;
    const p = camera.projectionMatrix.elements, f = p[5], a = p[0];
    const sx = (vx * a) / -vz, sy = (vy * f) / -vz;
    const u = (H / 2) * f / -vz, u0 = (H / 2) * f / Math.max(0.5, camera.position.z);
    return { x: (sx + 1) / 2 * W, y: (1 - sy) / 2 * H, s: u / u0, u };
  }
  function show(v) { on = v; if (canvas) canvas.style.display = v ? 'block' : 'none'; }
  return { init, frame, project, show, _info: () => renderer ? renderer.info.render : {}, get ready() { return ready; }, get failed() { return failed; }, get on() { return on; }, _kid: KID, _P: P };
})();
