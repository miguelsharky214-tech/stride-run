// Stride Run — body motion tracker (built into each page so a single file works anywhere)
// MediaPipe Pose Landmarker runs fully on-device; only tiny move messages ever leave it.
// Needs only HEAD + SHOULDERS in view. Knees (if visible) improve march-in-place detection.
// Events:  lane{lane:-1|0|1} · jump · duck{on} · hands · stride · pump · calibrated
//          (pump = one arm-swing half-cycle: left hand up → right hand up, used for sprinting)
// Pose flags (for stretches, sent on change): inView reachUp leanL leanR tpose crossL crossR
(function () {
  const MP_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
  const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

  const NOSE = 0, LSH = 11, RSH = 12, LEL = 13, REL = 14, LWR = 15, RWR = 16, LKN = 25, RKN = 26;
  const BONES = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];

  // Thresholds in SHOULDER WIDTHS (S = distance between the shoulder points)
  const BASE = { jump: 0.2, jumpFast: 0.1, jumpVel: 1.5, duckOn: 0.45, duckFast: 0.28, duckVel: 1.6, duckOff: 0.28, handsAbove: 0.15 };
  const LANE = { normal: { in: 0.65, out: 0.38 }, small: { in: 0.32, out: 0.18 }, seat: { in: 0.3, out: 0.17 } };
  const SENS = { low: 1.3, medium: 1.0, high: 0.7 };
  // Head duck: the nose drops this far (shoulder widths) below its standing height = duck (a dip of head & shoulders)
  const HEAD = { on: 0.38, off: 0.2 };

  class MotionTracker {
    constructor({ video, canvas, onEvent = () => {}, onStatus = () => {}, onPose = () => {} }) {
      Object.assign(this, { video, canvas, onEvent, onStatus, onPose });
      this.ctx = canvas.getContext('2d');
      this.sens = 'medium'; this.swap = false; this.small = false; this.duckMode = 'squat'; this.seated = false;
      this.guide = 'upper';   // body-fit outline: 'upper' (head to waist, laptop) or 'full' (head to feet, phone)
      this.running = false; this.facing = 'user';
      this.reset();
    }

    reset() {
      this.base = null; this.samples = []; this.smooth = null; this.prev = null;
      this.lane = 0; this.ducking = false; this.handsWereUp = false; this.noseY = null;
      this.lastJump = 0; this.lastHands = 0; this.lostSince = 0; this.px = null; this.vxS = null; this.seen = null; this.hint = ''; this.laneT = 0;
      this.osc = { knee: {}, arm: {}, tilt: {}, bob: {} }; this.lastStride = 0;
      this.flags = {}; this.flagKey = '';
      this.state = 'nobody';
    }
    recalibrate() { this.reset(); this.status('nobody'); this.setFlags({ inView: false }); }
    setSensitivity(s) { if (SENS[s]) this.sens = s; }
    // Body-tracking rate. Each check costs main-thread time, so on slow machines checking 15-20 times a second
    // (instead of every camera frame) frees time for drawing; moves stay well inside that rate.
    // maxHz: a cap the game sets when it is struggling (0 = no cap).
    setMaxHz(hz) { this.maxHz = hz > 0 ? hz : 0; }
    poseHz() {
      const ms = this.perf ? this.perf.ms : 0;
      let hz = ms > 30 ? 15 : ms > 14 ? 20 : 60;
      if (this.maxHz) hz = Math.min(hz, this.maxHz);
      return hz;
    }
    setSmallSpace(on) { this.small = !!on; }
    setDuckMode(m) { this.duckMode = m === 'head' ? 'head' : 'squat'; }
    // Seat mode: sitting down, camera sees head to chest/waist. Lanes = lean head & shoulders, duck = head dip,
    // no body jump (the game uses hands up to hop), and the fit check accepts sitting close to the camera.
    setSeated(on) { this.seated = !!on; }
    setGuide(g) { this.guide = g === 'full' ? 'full' : 'upper'; }
    status(state, extra = {}) { this.state = state; this.onStatus({ state, ...extra }); }
    setFlags(f) {
      const key = Object.keys(f).filter(k => f[k]).sort().join(',');
      if (key !== this.flagKey) { this.flagKey = key; this.flags = f; this.onPose(f); }
    }

    async start(facing = this.facing) {
      this.facing = facing;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser cannot use the camera here (it needs https:// or a local file).');
      this.status('loading', { text: 'Loading body tracker…' });
      if (!this.landmarker) this.landmarker = await MotionTracker.loadModel();
      await this.openCamera(facing);
      this.reset();
      this.status('nobody');
      if (!this.running) { this.running = true; this.loop(); }
    }

    async openCamera(facing) {
      this.status('loading', { text: 'Opening camera…' });
      if (this.stream) this.stream.getTracks().forEach(t => t.stop());
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        // 480x360 is plenty for pose tracking and keeps each frame fast (lower delay)
        video: { facingMode: { ideal: facing }, width: { ideal: 480 }, height: { ideal: 360 }, frameRate: { ideal: 30 } },
      });
      this.video.srcObject = this.stream;
      this.video.muted = true; this.video.playsInline = true;
      await this.video.play();
      if (!this.video.videoWidth) await new Promise(r => this.video.addEventListener('loadedmetadata', r, { once: true }));
    }

    async switchCamera() {
      this.facing = this.facing === 'user' ? 'environment' : 'user';
      await this.openCamera(this.facing);
      this.recalibrate();
    }

    stop() { this.running = false; if (this.stream) this.stream.getTracks().forEach(t => t.stop()); }

    loop() {
      if (!this.running) return;
      const v = this.video;
      const t0 = performance.now();
      if (v.readyState >= 2 && v.currentTime !== this.lastTime && t0 - (this.lastDetect || 0) >= 1000 / this.poseHz() - 4) {
        this.lastTime = v.currentTime; this.lastDetect = t0;
        try {
          const now = t0;
          const res = this.landmarker.detectForVideo(v, now);
          const took = performance.now() - now;
          // measurements for the performance readout (inference time and rate)
          const pf = this.perf || (this.perf = { ms: took, hz: 0, n: 0, t0: now });
          pf.ms += (took - pf.ms) * 0.1; pf.n++;
          if (now - pf.t0 > 1000) { pf.hz = pf.n * 1000 / (now - pf.t0); pf.n = 0; pf.t0 = now; }
          if (!this.lightT || now - this.lightT > 2000) { this.lightT = now; this.checkLight(); }
          this.process(res.landmarks && res.landmarks[0], now);
        } catch (e) { console.warn(e); }
      }
      requestAnimationFrame(() => this.loop());
    }

    process(lm, now) {
      const W = this.video.videoWidth, H = this.video.videoHeight;
      if (this.canvas.width !== W) { this.canvas.width = W; this.canvas.height = H; }
      this.ctx.clearRect(0, 0, W, H);

      const vis = (i, t = 0.5) => lm && (lm[i].visibility == null ? 1 : lm[i].visibility) > t;
      if (lm) this.drawSkeleton(lm, W, H);
      this.lastLm = lm || null; this.lastLmT = now;   // the game draws your live shadow from these (first-person view)
      if (!lm || !(vis(LSH) && vis(RSH) && vis(NOSE))) {
        this.samples = []; this.prev = null;
        this.setFlags({ inView: false });
        const extra = { text: lm ? 'I can see you, but not your head and both shoulders — face the camera.' : 'Nobody in view — stand in front of the camera.' };
        if (this.base && this.seen && now - this.seen.t < 3000) extra.text = this.wayBack(this.seen) || extra.text;   // you just left the picture: say which way to come back
        if (this.base) {
          if (!this.lostSince) this.lostSince = now;
          if (now - this.lostSince > 4000) { this.reset(); this.status('nobody', extra); }
          else if (this.state !== 'lost') this.status('lost', extra);
        } else this.status('nobody', extra);
        return;
      }
      this.lostSince = 0;

      const P = (i) => ({ x: lm[i].x * W, y: lm[i].y * H });
      const ls = P(LSH), rs = P(RSH), nose = P(NOSE), lw = P(LWR), rw = P(RWR);
      const raw = { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2, S: Math.max(12, Math.hypot(ls.x - rs.x, ls.y - rs.y)) };
      // Light smoothing only (0.85 = follows quickly) — heavier smoothing was adding delay
      const a = 0.85;
      this.smooth = this.smooth ? { x: this.smooth.x + (raw.x - this.smooth.x) * a, y: this.smooth.y + (raw.y - this.smooth.y) * a, S: this.smooth.S + (raw.S - this.smooth.S) * 0.3 } : raw;
      const s = this.smooth;
      const dt = this.prev ? Math.max(0.016, (now - this.prev.t) / 1000) : 0.033;
      const vy = this.prev ? (s.y - this.prev.y) / s.S / dt : 0;   // shoulder widths per second (+ = moving down)
      this.prev = { y: s.y, t: now };

      // ---- Calibration: hold still ~0.8 s ----
      if (!this.base) {
        this.setFlags({ inView: true });
        const fit = this.checkFit(raw, lm, vis, W, H);
        this.drawFitGuide(W, H, fit.ok ? 'ok' : 'wait');
        if (!fit.ok) { this.samples = []; this.status('fitting', { text: fit.hint + (this.lowLight ? ' (It looks dark: turn on a light.)' : '') }); return; }
        this.samples.push({ x: s.x, y: s.y, S: s.S, n: nose.y - s.y, nx: nose.x, t: now });
        while (this.samples.length && now - this.samples[0].t > 900) this.samples.shift();
        const span = (k) => Math.max(...this.samples.map(p => p[k])) - Math.min(...this.samples.map(p => p[k]));
        if (span('x') > 0.35 * s.S || span('y') > 0.3 * s.S) this.samples = this.samples.slice(-1);
        const progress = Math.min(1, (now - this.samples[0].t) / 800);
        this.status('calibrating', { progress, text: `Perfect — hold still… ${Math.round(progress * 100)}%` });
        if (progress >= 1 && this.samples.length >= 5) {
          const avg = (k) => this.samples.reduce((t, p) => t + p[k], 0) / this.samples.length;
          this.base = { x: avg('x'), y: avg('y'), S: avg('S'), n: avg('n'), nx: avg('nx') };   // n = nose height above the shoulders
          this.status('ready', { text: 'Tracking you ✓' });
          this.onEvent({ type: 'calibrated' });
        }
        return;
      }
      // where you are in the picture: used to say which way to move if you drift to an edge or out of view
      const tg = this.target(W, H), off = (raw.x - W / 2) / tg.S * (this.swap ? -1 : 1), size = raw.S / tg.S;
      this.seen = { t: now, off, size, edgeX: Math.min(raw.x, W - raw.x) / W, top: nose.y / H };
      const hint = this.edgeHint(this.seen);
      if (this.state !== 'ready' || hint !== this.hint) { this.hint = hint; this.status('ready', { text: 'Tracking you ✓', hint }); }

      const b = this.base, k = SENS[this.sens], L = this.seated ? LANE.seat : this.small ? LANE.small : LANE.normal;
      const dy = (s.y - b.y) / b.S;               // + = shoulders lower (squat), - = higher (jump)
      const dir = this.swap ? -1 : 1;
      // + = image right = player's LEFT (camera faces the player). Seated: the head moves more than the shoulders when you lean, so it counts too.
      const dx = this.seated ? ((s.x - b.x) + (nose.x - b.nx)) / 2 / b.S * dir : (s.x - b.x) / b.S * dir;
      const sizeShift = Math.abs(s.S / b.S - 1);  // big change = walking toward/away, not jumping

      // Jump: either far enough up, or moving up fast and already partly up (fires earlier)
      if (!this.seated && sizeShift < 0.2 && !this.ducking && now - this.lastJump > 550 &&
          (dy < -BASE.jump * k || (vy < -BASE.jumpVel && dy < -BASE.jumpFast * k))) {
        this.lastJump = now; this.onEvent({ type: 'jump' });
      }
      // Duck. Squat: shoulders far enough down, or dropping fast and partly down.
      // Head duck (option): also counts a quick dip of the head & shoulders: the nose drops below its standing height.
      this.noseY = this.noseY == null ? nose.y : this.noseY + (nose.y - this.noseY) * 0.7;
      const hd = (this.noseY - (b.y + b.n)) / b.S;             // + = head lower than when standing
      const squatDown = sizeShift < 0.2 && (dy > BASE.duckOn * k || (vy > BASE.duckVel && dy > BASE.duckFast * k));
      const headDown = (this.duckMode === 'head' || this.seated) && sizeShift < 0.35 && hd > HEAD.on * k;
      if (!this.ducking && now - this.lastJump > 350 && (squatDown || headDown)) {
        this.ducking = true; this.onEvent({ type: 'duck', on: true });
      } else if (this.ducking && dy < BASE.duckOff * k && (this.duckMode !== 'head' && !this.seated || hd < HEAD.off * k)) { this.ducking = false; this.onEvent({ type: 'duck', on: false }); }
      this.lastHd = hd;

      // Hands up
      const wristsSeen = vis(LWR) && vis(RWR);
      const handsUp = wristsSeen && lw.y < nose.y - BASE.handsAbove * b.S && rw.y < nose.y - BASE.handsAbove * b.S;
      if (handsUp && !this.handsWereUp && now - this.lastHands > 700) { this.lastHands = now; this.onEvent({ type: 'hands' }); }
      this.handsWereUp = handsUp;

      // Lane (step sideways, or lean in small-space mode)
      let lane = this.lane;
      if (dx > L.in * k) lane = -1; else if (dx < -L.in * k) lane = 1; else if (Math.abs(dx) < L.out * k) lane = 0;
      if (lane !== this.lane) { this.lane = lane; this.laneT = now; this.onEvent({ type: 'lane', lane }); }

      // March / jog in place → stride events
      this.detectStride(lm, vis, raw, now, ls, rs, lw, rw);
      this.detectPump(lm, vis, now, lw, rw, nose);

      // Stretch pose flags (person-relative: MediaPipe "left" = the person's own left)
      const shY = s.y, S = b.S;
      const wristsMidX = (lw.x + rw.x) / 2;
      const above = wristsSeen && lw.y < nose.y - 0.3 * S && rw.y < nose.y - 0.3 * S;
      const lean = ((wristsMidX - s.x) / S) * dir;    // + = hands over to the person's left
      this.setFlags({
        inView: true,
        knees: vis(LKN, 0.5) && vis(RKN, 0.5),          // full body (head to knees) in the picture: the marathon needs it to count steps well
        reachUp: above && Math.abs(lean) < 0.45,
        leanL: wristsSeen && lw.y < shY - 0.4 * S && rw.y < shY - 0.4 * S && lean > 0.55,
        leanR: wristsSeen && lw.y < shY - 0.4 * S && rw.y < shY - 0.4 * S && lean < -0.55,
        tpose: wristsSeen && Math.abs(lw.y - shY) < 0.6 * S && Math.abs(rw.y - shY) < 0.6 * S && Math.abs(lw.x - rw.x) > 2.4 * S,
        crossL: vis(LWR) && (rs.x - lw.x) * dir > 0.05 * S && lw.y > shY - 0.6 * S && lw.y < shY + 1.2 * S,
        crossR: vis(RWR) && (rw.x - ls.x) * dir > 0.05 * S && rw.y > shY - 0.6 * S && rw.y < shY + 1.2 * S,
      });

      // Follow slow drift (stepping closer/farther, leaning) so the baseline stays right
      const f = sizeShift > 0.2 ? 0.08 : 0.02;
      if (Math.abs(dy) < 0.15 || sizeShift > 0.2) { b.y += (s.y - b.y) * f; b.S += (s.S - b.S) * f; }
      // Auto-follow sideways: players drift to a more comfortable spot while they play. Whenever you stand still
      // (not mid-step), the baseline slides (over ~2.5 s) so where you stand now is your lane's home spot:
      // in the centre lane your spot becomes the new centre; in a side lane you stay in that lane. Steps keep
      // their size from wherever you are, so moves aren't missed after you shift.
      const vx = this.px != null ? Math.abs(s.x - this.px) / b.S / dt : 0; this.px = s.x;
      this.vxS = this.vxS == null ? vx : this.vxS + (vx - this.vxS) * 0.3;
      if (this.vxS < 0.5 && now - (this.laneT || 0) > 1200 && !this.ducking) {
        const home = -lane * L.in * k * 1.5, rate = 1 - Math.exp(-dt / 2.5);
        if (this.seated) { const e = (dx - home) * b.S * dir; b.x += e * rate; b.nx += e * rate; }
        else b.x += (s.x - home * b.S * dir - b.x) * rate;
      }
      if (!this.ducking && Math.abs(hd) < 0.12) b.n += ((nose.y - s.y) - b.n) * 0.01;

      this.drawFitGuide(W, H, 'faint');
      this.drawGuides(W, H, b, k, L);
    }

    // ---- Which way to move: near an edge while playing, or just after leaving the picture ----
    // off: + = the player's own left side of the picture; size: shoulder width vs the outline's
    wayBack(p) {
      if (p.size > (this.seated ? 2.1 : 1.6)) return 'Step back — you are too close to the camera.';
      if (p.top < 0.06) return 'Step back a little — your head is out of the picture.';
      if (p.edgeX < 0.16 || Math.abs(p.off) > 1.4) return p.off > 0 ? 'Move to your right ➜ back into the picture.' : 'Move to your left ⬅ back into the picture.';
      if (p.size < (this.seated ? 0.5 : 0.55)) return 'Come a bit closer to the camera.';
      return 'Step back into the middle of the picture.';
    }
    edgeHint(p) {
      if (p.size > (this.seated ? 2.0 : 1.55)) return 'Step back a little';
      if (p.top < 0.05) return 'Step back: head at the top edge';
      if (p.edgeX < 0.14) return p.off > 0 ? 'Move to your right ➜ (edge of camera)' : 'Move to your left ⬅ (edge of camera)';
      if (p.size < (this.seated ? 0.45 : 0.5)) return 'Come a bit closer';
      return '';
    }

    // ---- Body-fit outline: where the player should stand before tracking starts ----
    target(W, H) {
      if (this.guide === 'full') { const S = 0.165 * H; return { x: W / 2, y: 0.93 * H - 3.9 * S, S }; }
      const S = 0.2 * W; return { x: W / 2, y: 0.3 * H + 0.8 * S, S };
    }
    checkFit(raw, lm, vis, W, H) {
      const t = this.target(W, H), r = raw.S / t.S;
      const off = (raw.x - t.x) / t.S * (this.swap ? -1 : 1);   // + = image right = the player's own left
      const hint = (h) => ({ ok: false, hint: h });
      if (r > (this.seated ? 2.1 : 1.45)) return hint(this.seated ? 'Sit a little further back from the camera.' : 'Step back — you are too close. Fit your body in the outline.');
      if (r < (this.seated ? 0.55 : 0.65)) return hint('Come a bit closer — fit your body in the outline.');
      if (off > 0.6) return hint('Move a little to your right ➜ into the outline.');
      if (off < -0.6) return hint('Move a little to your left ⬅ into the outline.');
      if (raw.y < t.y - 0.9 * t.S) return hint('Tilt the camera up a little (you are too high in the picture).');
      if (raw.y > t.y + 0.9 * t.S) return hint('Tilt the camera down a little (you are too low in the picture).');
      if (this.guide === 'full' && !(vis(LKN, 0.5) && vis(RKN, 0.5))) return hint('Step back so your knees and feet are in the picture.');
      return { ok: true, hint: 'Perfect — hold still' };
    }
    drawFitGuide(W, H, mode) {
      const c = this.ctx, t = this.target(W, H), S = t.S, x = t.x, y = t.y;
      c.save();
      c.globalAlpha = mode === 'faint' ? 0.18 : 1;
      const col = mode === 'ok' ? '47,217,158' : '255,255,255';
      c.fillStyle = `rgba(${col},${mode === 'ok' ? 0.28 : 0.12})`; c.strokeStyle = `rgba(${col},.95)`;
      c.lineWidth = Math.max(3, W / 120); c.setLineDash(mode === 'ok' ? [] : [14, 10]); c.lineJoin = 'round';
      c.beginPath(); c.ellipse(x, y - 0.88 * S, 0.33 * S, 0.4 * S, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath();
      const bottom = this.guide === 'full' ? y + 1.55 * S : H + 10;
      c.moveTo(x - 0.2 * S, y - 0.5 * S); c.lineTo(x - 0.22 * S, y - 0.3 * S);
      c.quadraticCurveTo(x - 0.62 * S, y - 0.28 * S, x - 0.66 * S, y + 0.05 * S);
      c.lineTo(x - 0.62 * S, bottom); c.lineTo(x + 0.62 * S, bottom);
      c.lineTo(x + 0.66 * S, y + 0.05 * S);
      c.quadraticCurveTo(x + 0.62 * S, y - 0.28 * S, x + 0.22 * S, y - 0.3 * S);
      c.lineTo(x + 0.2 * S, y - 0.5 * S); c.closePath(); c.fill(); c.stroke();
      if (this.guide === 'full') for (const sg of [-1, 1]) {
        c.beginPath(); c.rect(x + sg * 0.32 * S - 0.22 * S, y + 1.55 * S, 0.44 * S, 2.35 * S); c.fill(); c.stroke();
      }
      c.restore();
    }

    // ---- March / jog in place → stride events ----
    // Several signals, because a laptop webcam often only sees head to waist:
    //   knees (alternating lifts) · arm swing (wrists alternate) · shoulder rock (tilt) · shoulder bob.
    // Only the strongest signal of the moment counts, so one step is never counted twice.
    detectStride(lm, vis, raw, now, ls, rs, lw, rw) {
      if (this.ducking || now - this.lastJump < 400) { this.lastStrideBlock = now; return; }
      const S = this.base.S, Hh = this.video.videoHeight, o = this.osc;
      const sig = [];
      if (vis(LKN, 0.6) && vis(RKN, 0.6)) sig.push(['knee', (lm[LKN].y - lm[RKN].y) * Hh / S, 0.18, true]);
      if (vis(LWR, 0.5) && vis(RWR, 0.5)) sig.push(['arm', (lw.y - rw.y) / S, 0.12, true]);
      sig.push(['tilt', (ls.y - rs.y) / S, 0.022, true]);
      sig.push(['bob', raw.y / S, 0.016, false]);
      let best = null, bestScore = 0;
      for (const [name, val, T, alt] of sig) {
        const st = o[name];
        st.mean = st.mean == null ? val : st.mean + (val - st.mean) * 0.04;
        const v = val - st.mean;
        st.amp = (st.amp || 0) * 0.97 + Math.abs(v) * 0.03;
        st.seen = now;
        let flipped = false;
        if (v > T && st.side !== 1) { flipped = st.side === -1; st.side = 1; }
        else if (v < -T && st.side !== -1) { flipped = alt && st.side === 1; st.side = -1; }
        st.flip = flipped;
        const score = st.amp / T * (name === 'knee' ? 2 : 1);
        if (score > bestScore) { bestScore = score; best = st; }
      }
      for (const k in o) if (o[k].seen !== now) o[k].mean = null;   // signal lost (e.g. wrists out of view)
      if (best && best.flip && bestScore > 0.6 && now - this.lastStride > 230) {
        this.lastStride = now; this.onEvent({ type: 'stride' });
      }
    }

    // ---- Sprint arm pumps ----
    // Pumping arms = the hands go up and down in turn. Each time the higher hand switches sides = one pump.
    // Wrists are used when visible, otherwise elbows (smaller movement, lower threshold).
    // Needs a real swing (about a third of a shoulder width either way), so small fidgets don't count.
    detectPump(lm, vis, now, lw, rw, nose) {
      // Hands and elbows are followed SEPARATELY and either one can count a pump: on a laptop webcam the hands
      // often swing out of the bottom of the picture, and switching between them used to lose pumps.
      // Two flips closer than 150 ms are the same swing seen by both, so they count once.
      const S = this.base.S, Hh = this.video.videoHeight;
      const osc = this.pumpOsc || (this.pumpOsc = { w: { mean: null, side: 0 }, e: { mean: null, side: 0 } });
      const feed = (o, val, T) => {
        if (val == null) { o.lost = (o.lost || 0) + 1; if (o.lost > 8) { o.mean = null; o.side = 0; } return false; }
        o.lost = 0;
        o.mean = o.mean == null ? val : o.mean + (val - o.mean) * 0.05;
        const v = val - o.mean; let flip = false;
        if (v > T && o.side !== 1) { flip = o.side === -1; o.side = 1; }
        else if (v < -T && o.side !== -1) { flip = o.side === 1; o.side = -1; }
        return flip;
      };
      const handsUp = lw.y < nose.y && rw.y < nose.y;
      const fw = feed(osc.w, vis(LWR, 0.5) && vis(RWR, 0.5) && !handsUp ? (lw.y - rw.y) / S : null, 0.3);
      const fe = feed(osc.e, vis(LEL, 0.5) && vis(REL, 0.5) && !handsUp ? (lm[LEL].y - lm[REL].y) * Hh / S : null, 0.15);
      if ((fw || fe) && now - (this.lastPump || 0) > 150) { this.lastPump = now; this.onEvent({ type: 'pump' }); }
    }

    // Average brightness of a tiny copy of the frame; dark rooms make tracking slow and jumpy.
    checkLight() {
      try {
        const c = this._lc || (this._lc = document.createElement('canvas')); c.width = 32; c.height = 24;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(this.video, 0, 0, 32, 24);
        const d = x.getImageData(0, 0, 32, 24).data; let sum = 0;
        for (let i = 0; i < d.length; i += 4) sum += d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        this.brightness = sum / (d.length / 4); this.lowLight = this.brightness < 55;
      } catch (e) { this.lowLight = false; }
    }

    drawSkeleton(lm, W, H) {
      const c = this.ctx;
      c.lineWidth = Math.max(3, W / 160); c.lineCap = 'round'; c.strokeStyle = 'rgba(80,255,190,.9)';
      for (const [i, j] of BONES) {
        if ((lm[i].visibility ?? 1) < 0.4 || (lm[j].visibility ?? 1) < 0.4) continue;
        c.beginPath(); c.moveTo(lm[i].x * W, lm[i].y * H); c.lineTo(lm[j].x * W, lm[j].y * H); c.stroke();
      }
      c.fillStyle = '#fff';
      for (const i of [0, 11, 12, 15, 16]) { if ((lm[i].visibility ?? 1) < 0.4) continue; c.beginPath(); c.arc(lm[i].x * W, lm[i].y * H, W / 110, 0, 7); c.fill(); }
    }

    drawGuides(W, H, b, k, L) {
      const c = this.ctx;
      const line = (y, col) => { c.strokeStyle = col; c.setLineDash([10, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); };
      line(b.y - BASE.jump * k * b.S, 'rgba(255,214,0,.9)');
      line(b.y + BASE.duckOn * k * b.S, 'rgba(0,200,255,.9)');
      c.strokeStyle = 'rgba(255,255,255,.7)';
      for (const sgn of [-1, 1]) { const x = b.x + sgn * L.in * k * b.S; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      c.setLineDash([]);
      c.fillStyle = '#ffd600'; c.beginPath(); c.arc(this.smooth.x, this.smooth.y, W / 60, 0, 7); c.fill();
    }
  }

  // Load the pose model once (shared by every tracker). onStage('download' | 'model' | 'ready') drives a loading screen.
  let modelPromise = null;
  MotionTracker.loadModel = (onStage = () => {}) => {
    if (!modelPromise) {
      modelPromise = (async () => {
        onStage('download');
        const { FilesetResolver, PoseLandmarker } = await import(MP_URL + '/vision_bundle.mjs');
        const files = await FilesetResolver.forVisionTasks(MP_URL + '/wasm');
        onStage('model');
        const opts = (delegate) => ({
          baseOptions: { modelAssetPath: MODEL_URL, delegate },
          runningMode: 'VIDEO', numPoses: 1,
          minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
        });
        let lmk;
        try { lmk = await PoseLandmarker.createFromOptions(files, opts('GPU')); MotionTracker.delegate = 'GPU'; }
        catch (e) { lmk = await PoseLandmarker.createFromOptions(files, opts('CPU')); MotionTracker.delegate = 'CPU'; }   // CPU is much slower
        onStage('ready');
        return lmk;
      })();
      modelPromise.catch(() => { modelPromise = null; });   // allow a retry after a failure
    } else modelPromise.then(() => onStage('ready'), () => {});
    return modelPromise;
  };

  window.MotionTracker = MotionTracker;
})();
