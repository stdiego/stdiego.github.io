/* =========================================================================
   Demos interactivas. Cada demo recibe (contenedor, idioma) y devuelve
   una función de limpieza que detiene sus animaciones.
   ========================================================================= */
(function () {
  'use strict';

  const C = {
    bg: '#0a0d10', grid: '#17212a', grid2: '#1f2b33', ink: '#e8eef2', ink2: '#a9b6bf', ink3: '#6b7a85',
    amber: '#ffb547', teal: '#3ee6c1', blue: '#5aa9ff', red: '#ff5d5d', violet: '#b18cff'
  };
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const L = (lang, es, en) => (lang === 'en' ? en : es);

  /* Canvas nítido en pantallas HiDPI */
  function hidpi(canvas, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || canvas.parentElement.clientWidth;
    canvas.style.height = height + 'px';
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h: height };
  }

  function loop(fn) {
    let id = 0, alive = true, last = performance.now();
    const tick = (t) => {
      if (!alive) return;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      fn(dt, t / 1000);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(id); };
  }

  function gridLines(ctx, w, h, step) {
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0.5; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = 0.5; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
  }

  function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

  /* =====================================================================
     HERO · Lazo PID en vivo
     ===================================================================== */
  function heroPID(panel) {
    const canvas = panel.querySelector('#loopCanvas');
    const kp = panel.querySelector('#kp'), ki = panel.querySelector('#ki'), kd = panel.querySelector('#kd');
    const ro = { sp: panel.querySelector('#roSP'), pv: panel.querySelector('#roPV'), cv: panel.querySelector('#roCV'), os: panel.querySelector('#roOS') };
    let size = hidpi(canvas, 250);
    const WIN = 14;                    // segundos visibles
    const N = 600;                     // muestras en la ventana
    let s;
    const reset = () => {
      s = { sp: 62, x1: 30, x2: 30, i: 30, prevPv: 30, d: 0, dist: 0, t: 0, hist: [], acc: 0,
            stepFrom: 30, stepTo: 62, peak: 30, os: 0 };
    };
    reset();
    const outs = [kp, ki, kd].map(r => r.parentElement.querySelector('output'));
    const syncOut = () => [kp, ki, kd].forEach((r, i) => outs[i].textContent = (+r.value).toFixed(2));
    [kp, ki, kd].forEach(r => r.addEventListener('input', syncOut)); syncOut();

    const setSP = (v) => {
      v = Math.max(5, Math.min(95, v));
      if (Math.abs(v - s.sp) > 0.5) { s.stepFrom = s.x2 + s.dist; s.stepTo = v; s.peak = s.stepFrom; }
      s.sp = v;
    };

    // Simulación: planta de segundo orden 1/((1.4s+1)(0.6s+1)) + perturbación
    const DT = 0.01;
    function step() {
      const pv = s.x2 + s.dist;
      const e = s.sp - pv;
      const Kp = +kp.value, Ki = +ki.value, Kd = +kd.value;
      // derivada sobre la medición, filtrada
      const dpv = (pv - s.prevPv) / DT; s.prevPv = pv;
      s.d += (dpv - s.d) * 0.15;
      let u = Kp * e + s.i - Kd * s.d;
      const uSat = Math.max(0, Math.min(100, u));
      if (u === uSat) s.i += Ki * e * DT;          // anti-windup condicional
      s.i = Math.max(-50, Math.min(150, s.i));
      s.x1 += DT * (-s.x1 + uSat) / 1.4;
      s.x2 += DT * (-s.x2 + s.x1) / 0.6;
      s.dist *= 0.997;
      s.t += DT;
      const pvNow = s.x2 + s.dist;
      // sobrepico respecto al último escalón
      const dir = Math.sign(s.stepTo - s.stepFrom);
      if (dir !== 0) {
        if ((pvNow - s.peak) * dir > 0) s.peak = pvNow;
        s.os = Math.max(0, ((s.peak - s.stepTo) * dir) / Math.abs(s.stepTo - s.stepFrom) * 100);
      }
      return { sp: s.sp, pv: pvNow, cv: uSat };
    }

    let last = null;
    const draw = () => {
      const { ctx, w, h } = size;
      ctx.clearRect(0, 0, w, h);
      gridLines(ctx, w, h, 28);
      const pad = 10, y = v => h - pad - (v / 100) * (h - pad * 2);
      const H = s.hist, n = H.length;
      const x = i => w * (i / (N - 1)) - (N - n) * 0 ;
      const off = N - n;
      const X = i => (w * (i + off)) / (N - 1);
      // CV
      ctx.strokeStyle = 'rgba(90,169,255,.55)'; ctx.lineWidth = 1.3; ctx.beginPath();
      H.forEach((p, i) => i ? ctx.lineTo(X(i), y(p.cv)) : ctx.moveTo(X(i), y(p.cv))); ctx.stroke();
      // SP
      ctx.setLineDash([6, 5]); ctx.strokeStyle = C.amber; ctx.lineWidth = 1.6; ctx.beginPath();
      H.forEach((p, i) => i ? ctx.lineTo(X(i), y(p.sp)) : ctx.moveTo(X(i), y(p.sp))); ctx.stroke(); ctx.setLineDash([]);
      // PV con relleno
      const grd = ctx.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, 'rgba(62,230,193,.22)'); grd.addColorStop(1, 'rgba(62,230,193,0)');
      ctx.beginPath(); H.forEach((p, i) => i ? ctx.lineTo(X(i), y(p.pv)) : ctx.moveTo(X(i), y(p.pv)));
      ctx.lineTo(X(n - 1), h); ctx.lineTo(X(0), h); ctx.closePath(); ctx.fillStyle = grd; ctx.fill();
      ctx.strokeStyle = C.teal; ctx.lineWidth = 2.2; ctx.beginPath();
      H.forEach((p, i) => i ? ctx.lineTo(X(i), y(p.pv)) : ctx.moveTo(X(i), y(p.pv))); ctx.stroke();
      // Manija del setpoint
      const ys = y(s.sp);
      ctx.fillStyle = C.amber; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(w - 46, ys - 10, 40, 20, 5) : ctx.rect(w - 46, ys - 10, 40, 20); ctx.fill();
      ctx.fillStyle = '#121212'; ctx.font = '600 11px IBM Plex Mono, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('SP ↕', w - 26, ys + 1);
      // Punto PV
      if (n) { const p = H[n - 1]; ctx.fillStyle = C.teal; ctx.beginPath(); ctx.arc(X(n - 1), y(p.pv), 4, 0, 7); ctx.fill(); }
    };

    const stop = loop((dt) => {
      const steps = REDUCED ? 2 : Math.round(dt / DT * 1.4);
      for (let k = 0; k < steps; k++) {
        last = step();
        s.acc += DT;
        if (s.acc >= WIN / N) { s.acc = 0; s.hist.push(last); if (s.hist.length > N) s.hist.shift(); }
      }
      draw();
      if (last) {
        ro.sp.textContent = last.sp.toFixed(1) + '%'; ro.pv.textContent = last.pv.toFixed(1) + '%';
        ro.cv.textContent = last.cv.toFixed(1) + '%'; ro.os.textContent = s.os.toFixed(1) + '%';
      }
    });

    // Arrastrar setpoint
    let dragging = false;
    const toSP = (ev) => {
      const r = canvas.getBoundingClientRect();
      const yy = (ev.clientY - r.top);
      return 100 * (1 - (yy - 10) / (r.height - 20));
    };
    canvas.addEventListener('pointerdown', (e) => { dragging = true; canvas.setPointerCapture(e.pointerId); setSP(toSP(e)); });
    canvas.addEventListener('pointermove', (e) => { if (dragging) setSP(toSP(e)); });
    canvas.addEventListener('pointerup', () => dragging = false);
    canvas.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp') setSP(s.sp + 5); if (e.key === 'ArrowDown') setSP(s.sp - 5); });
    canvas.tabIndex = 0;
    panel.querySelector('#loopDist').addEventListener('click', () => { s.dist -= 18; });
    panel.querySelector('#loopReset').addEventListener('click', () => { reset(); kp.value = 2.4; ki.value = 0.9; kd.value = 0.35; syncOut(); });

    // Escalones automáticos mientras nadie interactúa
    let idle = 0;
    const auto = setInterval(() => {
      if (dragging) { idle = 0; return; }
      idle++;
      if (idle % 2 === 0) setSP(s.sp > 50 ? 28 + Math.random() * 10 : 62 + Math.random() * 18);
    }, 4200);
    panel.addEventListener('pointerdown', () => idle = -3);

    const onResize = () => { size = hidpi(canvas, 250); };
    window.addEventListener('resize', onResize);
    return () => { stop(); clearInterval(auto); window.removeEventListener('resize', onResize); };
  }

  /* =====================================================================
     MPC · Reproducibilidad de la acidificación
     ===================================================================== */
  function mpc(root, lang) {
    const box = el(`<div class="demo">
      <canvas></canvas>
      <div class="demo-ctrl">
        <button class="mini on" data-a="run">${L(lang, 'Simular 6 lotes', 'Simulate 6 batches')}</button>
        <label>${L(lang, 'Variabilidad climática', 'Weather variability')} <input type="range" min="0" max="1" step="0.05" value="0.6" data-r="var"></label>
        <label>λ ${L(lang, '(esfuerzo de control)', '(control effort)')} <input type="range" min="0" max="1" step="0.05" value="0.3" data-r="lam"></label>
      </div>
      <div class="kpis">
        <div class="kpi red"><b data-k="open">—</b>${L(lang, 'σ pH día 8 · sin control', 'pH σ day 8 · open loop')}</div>
        <div class="kpi teal"><b data-k="mpc">—</b>${L(lang, 'σ pH día 8 · con MPC', 'pH σ day 8 · with MPC')}</div>
        <div class="kpi amber"><b data-k="gain">—</b>${L(lang, 'reducción de dispersión', 'spread reduction')}</div>
      </div>
    </div>`);
    root.appendChild(box);
    const canvas = box.querySelector('canvas');
    let size = hidpi(canvas, 320);
    const DAYS = 14, DT = 0.05, PH0 = 6.4, PHMIN = 3.5, TREF = 28;
    const k = (T, f) => 0.19 * f * Math.exp(0.085 * (T - 25));
    const ref = (t) => PHMIN + (PH0 - PHMIN) * Math.exp(-k(TREF, 1) * t);
    let batches = [], t = 0, stop = () => {};

    function newBatch(variability, lam) {
      const f = 1 + (Math.random() * 2 - 1) * 0.22 * (0.4 + variability);   // variabilidad microbiana
      const Tamb0 = 24 + (Math.random() * 2 - 1) * 5 * variability;
      const ph = Math.random() * 6.28;
      return { f, Tamb0, ph, open: { pH: PH0, tr: [] }, ctl: { pH: PH0, T: Tamb0, tr: [], Ttr: [] }, lam };
    }
    const Tamb = (b, tt) => b.Tamb0 + 3 * Math.sin(2 * Math.PI * tt + b.ph);

    // MPC con horizonte de 2 días, bloqueo de movimientos (T constante en el horizonte)
    function mpcMove(b, tt) {
      const H = 2, dts = 0.1, cands = [];
      for (let T = 18; T <= 36; T += 0.5) cands.push(T);
      let best = b.ctl.T, bestJ = Infinity;
      for (const T of cands) {
        let p = b.ctl.pH, J = 0;
        for (let s = dts; s <= H + 1e-9; s += dts) {
          p += dts * (-k(T, 1) * (p - PHMIN));        // modelo nominal (no conoce f)
          const e = p - ref(tt + s); J += e * e;
        }
        J += b.lam * 0.002 * (T - b.ctl.T) ** 2;
        if (J < bestJ) { bestJ = J; best = T; }
      }
      // límite de rampa del calentador
      return b.ctl.T + Math.max(-1.5, Math.min(1.5, best - b.ctl.T));
    }

    function run() {
      stop();
      const v = +box.querySelector('[data-r=var]').value, lam = +box.querySelector('[data-r=lam]').value;
      batches = Array.from({ length: 6 }, () => newBatch(v, lam));
      t = 0; let acc = 0, ctlAcc = 0;
      const advance = (dt) => {
        for (const b of batches) {
          const Ta = Tamb(b, t);
          b.open.pH += dt * (-k(Ta, b.f) * (b.open.pH - PHMIN));
          b.ctl.pH += dt * (-k(b.ctl.T, b.f) * (b.ctl.pH - PHMIN));
        }
      };
      stop = loop((rdt) => {
        const speed = REDUCED ? 40 : 2.2;       // días por segundo
        let span = rdt * speed;
        while (span > 0 && t < DAYS) {
          const d = Math.min(DT, span); span -= d;
          if (ctlAcc <= 0) { batches.forEach(b => b.ctl.T = mpcMove(b, t)); ctlAcc = 0.25; }
          advance(d); t += d; ctlAcc -= d; acc += d;
          if (acc >= DT) { acc = 0; batches.forEach(b => { b.open.tr.push([t, b.open.pH]); b.ctl.tr.push([t, b.ctl.pH]); b.ctl.Ttr.push([t, b.ctl.T]); }); }
        }
        draw();
        if (t >= DAYS) { stop(); kpis(); }
      });
    }

    function sd(a) { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); }
    function kpis() {
      const at = (tr) => (tr.find(p => p[0] >= 8) || tr[tr.length - 1])[1];
      const so = sd(batches.map(b => at(b.open.tr))), sc = sd(batches.map(b => at(b.ctl.tr)));
      box.querySelector('[data-k=open]').textContent = so.toFixed(3);
      box.querySelector('[data-k=mpc]').textContent = sc.toFixed(3);
      box.querySelector('[data-k=gain]').textContent = so > 0 ? Math.round((1 - sc / so) * 100) + ' %' : '—';
    }

    function draw() {
      const { ctx, w, h } = size;
      ctx.clearRect(0, 0, w, h);
      const top = 14, plotH = h - 128, l = 40, r = w - 12;
      const X = d => l + (d / DAYS) * (r - l), Y = p => top + (1 - (p - 3.3) / (6.6 - 3.3)) * plotH;
      gridLines(ctx, w, h, 32);
      ctx.fillStyle = C.ink3; ctx.font = '500 10px IBM Plex Mono, monospace'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      [3.5, 4.5, 5.5, 6.5].forEach(p => ctx.fillText(p.toFixed(1), l - 6, Y(p)));
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      for (let d = 0; d <= DAYS; d += 2) ctx.fillText(L(lang, 'd', 'd') + d, X(d), top + plotH + 4);
      ctx.save(); ctx.translate(10, top + plotH / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('pH', 0, 0); ctx.restore();
      // referencia
      ctx.setLineDash([5, 5]); ctx.strokeStyle = C.amber; ctx.lineWidth = 1.6; ctx.beginPath();
      for (let d = 0; d <= DAYS; d += 0.1) { d ? ctx.lineTo(X(d), Y(ref(d))) : ctx.moveTo(X(d), Y(ref(d))); } ctx.stroke(); ctx.setLineDash([]);
      const path = (tr, col, lw) => { if (!tr.length) return; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(X(0), Y(PH0)); tr.forEach(p => ctx.lineTo(X(p[0]), Y(p[1]))); ctx.stroke(); };
      batches.forEach(b => path(b.open.tr, 'rgba(255,93,93,.55)', 1.4));
      batches.forEach(b => path(b.ctl.tr, 'rgba(62,230,193,.9)', 1.8));
      // franja de temperatura manipulada
      const tTop = top + plotH + 44, tH = 50;
      const TY = T => tTop + (1 - (T - 16) / 22) * tH;
      ctx.fillStyle = C.ink3; ctx.textAlign = 'left'; ctx.fillText(L(lang, 'T manipulada (MPC) · °C', 'Manipulated T (MPC) · °C'), l, tTop - 14);
      ctx.strokeStyle = C.grid2; ctx.strokeRect(l + .5, tTop + .5, r - l, tH);
      batches.forEach(b => { if (!b.ctl.Ttr.length) return; ctx.strokeStyle = 'rgba(90,169,255,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); b.ctl.Ttr.forEach((p, i) => i ? ctx.lineTo(X(p[0]), TY(p[1])) : ctx.moveTo(X(p[0]), TY(p[1]))); ctx.stroke(); });
      // leyenda
      const lg = [[C.amber, L(lang, 'referencia', 'reference')], [C.red, L(lang, 'sin control', 'open loop')], [C.teal, 'MPC']];
      let lx = r - 250; ctx.textBaseline = 'middle';
      lg.forEach(([c, s]) => { ctx.fillStyle = c; ctx.fillRect(lx, top + 6, 14, 3); ctx.fillStyle = C.ink2; ctx.fillText(s, lx + 20, top + 8); lx += ctx.measureText(s).width + 42; });
    }

    box.querySelector('[data-a=run]').addEventListener('click', run);
    const onResize = () => { size = hidpi(canvas, 320); draw(); };
    window.addEventListener('resize', onResize);
    run();
    return () => { stop(); window.removeEventListener('resize', onResize); };
  }

  /* =====================================================================
     SPWM · Modulación, filtro LC y THD calculado por DFT
     ===================================================================== */
  function spwm(root, lang) {
    const box = el(`<div class="demo">
      <canvas></canvas>
      <div class="demo-ctrl">
        <label>mₐ <input type="range" min="0.1" max="1.3" step="0.01" value="0.85" data-r="ma"><b data-o="ma"></b></label>
        <label>m_f <input type="range" min="3" max="41" step="2" value="25" data-r="mf"><b data-o="mf"></b></label>
        <label>f_c/f₁ (LC) <input type="range" min="3" max="40" step="0.5" value="5" data-r="fc"><b data-o="fc"></b></label>
        <span class="row"><button class="mini on" data-m="bi">${L(lang, 'Bipolar', 'Bipolar')}</button><button class="mini" data-m="uni">${L(lang, 'Unipolar', 'Unipolar')}</button></span>
      </div>
      <div class="kpis">
        <div class="kpi amber"><b data-k="v1">—</b>V₁ / (V_dc/2)</div>
        <div class="kpi red"><b data-k="thd">—</b>THD PWM</div>
        <div class="kpi teal"><b data-k="thdf">—</b>${L(lang, 'THD con filtro LC', 'THD with LC filter')}</div>
      </div>
    </div>`);
    root.appendChild(box);
    const canvas = box.querySelector('canvas');
    let size = hidpi(canvas, 330), mode = 'bi';
    const N = 2048, NH = 160;
    const r = (k) => box.querySelector(`[data-r=${k}]`);

    function compute() {
      const ma = +r('ma').value, mf = +r('mf').value, fc = +r('fc').value;
      box.querySelector('[data-o=ma]').textContent = ma.toFixed(2) + (ma > 1 ? L(lang, ' · sobremod.', ' · overmod.') : '');
      box.querySelector('[data-o=mf]').textContent = mf;
      box.querySelector('[data-o=fc]').textContent = fc.toFixed(1);
      const tri = (th) => { const x = ((th * mf) / (2 * Math.PI)) % 1; return x < 0.5 ? 4 * x - 1 : 3 - 4 * x; };
      const v = new Float32Array(N), ref = new Float32Array(N), car = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const th = (2 * Math.PI * i) / N, s = ma * Math.sin(th), c = tri(th);
        ref[i] = s; car[i] = c;
        v[i] = mode === 'bi' ? (s > c ? 1 : -1) : ((s > c ? 1 : 0) - (-s > c ? 1 : 0));
      }
      // DFT de armónicos 1..NH
      const a = new Float32Array(NH + 1), b = new Float32Array(NH + 1), mag = new Float32Array(NH + 1);
      for (let n = 1; n <= NH; n++) {
        let sa = 0, sb = 0;
        for (let i = 0; i < N; i++) { const th = (2 * Math.PI * n * i) / N; sa += v[i] * Math.cos(th); sb += v[i] * Math.sin(th); }
        a[n] = (2 * sa) / N; b[n] = (2 * sb) / N; mag[n] = Math.hypot(a[n], b[n]);
      }
      const H = (n) => 1 / Math.sqrt((1 - (n / fc) ** 2) ** 2 + (n / (0.7 * fc)) ** 2);
      let num = 0, numF = 0;
      for (let n = 2; n <= NH; n++) { num += mag[n] ** 2; numF += (mag[n] * H(n)) ** 2; }
      const thd = Math.sqrt(num) / mag[1], thdF = Math.sqrt(numF) / (mag[1] * H(1));
      // forma de onda filtrada reconstruida
      const vf = new Float32Array(N);
      for (let n = 1; n <= NH; n++) {
        const g = H(n) / H(1); if (mag[n] * g < 1e-3) continue;
        for (let i = 0; i < N; i++) { const th = (2 * Math.PI * n * i) / N; vf[i] += g * (a[n] * Math.cos(th) + b[n] * Math.sin(th)); }
      }
      box.querySelector('[data-k=v1]').textContent = mag[1].toFixed(3);
      box.querySelector('[data-k=thd]').textContent = (thd * 100).toFixed(1) + ' %';
      box.querySelector('[data-k=thdf]').textContent = (thdF * 100).toFixed(2) + ' %';
      box.querySelector('[data-k=thdf]').parentElement.className = 'kpi ' + (thdF < 0.05 ? 'teal' : 'amber');
      draw({ v, ref, car, vf, mag, mf, fc, H });
    }

    function draw(d) {
      const { ctx, w, h } = size;
      ctx.clearRect(0, 0, w, h); gridLines(ctx, w, h, 30);
      const l = 12, rr = w - 12, X = i => l + (i / (N - 1)) * (rr - l);
      const band = (y0, hh) => (val, lim = 1.35) => y0 + hh / 2 - (val / lim) * (hh / 2);
      // Panel 1: referencia y portadora
      const y1 = band(10, 90);
      ctx.strokeStyle = 'rgba(169,182,191,.45)'; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i < N; i += 2) i ? ctx.lineTo(X(i), y1(d.car[i])) : ctx.moveTo(X(i), y1(d.car[i])); ctx.stroke();
      ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < N; i += 4) i ? ctx.lineTo(X(i), y1(d.ref[i])) : ctx.moveTo(X(i), y1(d.ref[i])); ctx.stroke();
      if (mode === 'uni') { ctx.strokeStyle = 'rgba(255,181,71,.45)'; ctx.beginPath(); for (let i = 0; i < N; i += 4) i ? ctx.lineTo(X(i), y1(-d.ref[i])) : ctx.moveTo(X(i), y1(-d.ref[i])); ctx.stroke(); }
      // Panel 2: salida PWM y filtrada
      const y2 = band(112, 110);
      ctx.strokeStyle = 'rgba(90,169,255,.75)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let i = 0; i < N; i++) i ? ctx.lineTo(X(i), y2(d.v[i])) : ctx.moveTo(X(i), y2(d.v[i])); ctx.stroke();
      ctx.strokeStyle = C.teal; ctx.lineWidth = 2.4; ctx.beginPath();
      for (let i = 0; i < N; i += 2) i ? ctx.lineTo(X(i), y2(d.vf[i])) : ctx.moveTo(X(i), y2(d.vf[i])); ctx.stroke();
      // Panel 3: espectro
      const sTop = 236, sH = h - sTop - 18, maxN = Math.min(NH, d.mf * 3 + 12), bw = (rr - l) / maxN;
      ctx.fillStyle = C.ink3; ctx.font = '500 10px IBM Plex Mono, monospace'; ctx.textAlign = 'left';
      ctx.fillText(L(lang, 'Espectro armónico (barra clara = tras el filtro)', 'Harmonic spectrum (light bar = after filter)'), l, sTop - 4);
      for (let n = 1; n <= maxN; n++) {
        const m = Math.min(1, d.mag[n] / 1.3), mF = Math.min(1, (d.mag[n] * d.H(n)) / 1.3);
        const x = l + (n - 1) * bw;
        ctx.fillStyle = n === 1 ? C.amber : 'rgba(255,93,93,.55)'; ctx.fillRect(x, sTop + sH * (1 - m), Math.max(1, bw - 2), sH * m);
        ctx.fillStyle = 'rgba(62,230,193,.9)'; ctx.fillRect(x, sTop + sH * (1 - mF), Math.max(1, bw - 2), Math.max(1, sH * mF));
      }
      const xc = l + (d.fc - 1) * bw;
      ctx.setLineDash([3, 4]); ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.moveTo(xc, sTop); ctx.lineTo(xc, sTop + sH); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.ink3; ctx.fillText('f_c', xc + 4, sTop + 10);
    }

    box.querySelectorAll('input').forEach(i => i.addEventListener('input', compute));
    box.querySelectorAll('[data-m]').forEach(bn => bn.addEventListener('click', () => {
      mode = bn.dataset.m; box.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === bn)); compute();
    }));
    const onResize = () => { size = hidpi(canvas, 330); compute(); };
    window.addEventListener('resize', onResize);
    compute();
    return () => window.removeEventListener('resize', onResize);
  }

  /* =====================================================================
     YOLO + ByteTrack · seguimiento y conteo
     ===================================================================== */
  function tracking(root, lang) {
    const CLS = [
      { n: L(lang, 'verde', 'green'), c: '#7bc043' },
      { n: L(lang, 'pintón', 'turning'), c: '#d9cf3c' },
      { n: L(lang, 'maduro', 'ripe'), c: '#f5c22e' },
      { n: L(lang, 'sobremaduro', 'overripe'), c: '#a0682f' }
    ];
    const box = el(`<div class="demo">
      <canvas></canvas>
      <div class="demo-ctrl">
        <label><input type="checkbox" data-c="occ" checked> ${L(lang, 'Oclusión (columna)', 'Occlusion (pillar)')}</label>
        <label><input type="checkbox" data-c="trail" checked> ${L(lang, 'Trayectorias', 'Trails')}</label>
        <label>${L(lang, 'Velocidad banda', 'Belt speed')} <input type="range" min="40" max="180" value="95" data-r="spd"></label>
        <button class="mini" data-a="reset">${L(lang, 'Reiniciar conteo', 'Reset count')}</button>
      </div>
      <div class="kpis" data-k="counts"></div>
    </div>`);
    root.appendChild(box);
    const canvas = box.querySelector('canvas');
    let size = hidpi(canvas, 270);
    let objs = [], tracks = [], nextId = 1, spawnT = 0, counts = [0, 0, 0, 0], real = 0;
    const kp = box.querySelector('[data-k=counts]');
    const renderCounts = () => {
      kp.innerHTML = CLS.map((c, i) => `<div class="kpi"><b style="color:${c.c}">${counts[i]}</b>${c.n}</div>`).join('') +
        `<div class="kpi amber"><b>${counts.reduce((a, b) => a + b, 0)} / ${real}</b>${L(lang, 'contados / reales', 'counted / actual')}</div>`;
    };
    renderCounts();
    const reset = () => { counts = [0, 0, 0, 0]; real = 0; tracks.forEach(t => t.counted = true); objs.forEach(o => o.passed = true); renderCounts(); };
    box.querySelector('[data-a=reset]').addEventListener('click', reset);

    const iou = (a, b) => {
      const x1 = Math.max(a.x - a.w / 2, b.x - b.w / 2), x2 = Math.min(a.x + a.w / 2, b.x + b.w / 2);
      const y1 = Math.max(a.y - a.h / 2, b.y - b.h / 2), y2 = Math.min(a.y + a.h / 2, b.y + b.h / 2);
      const i = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
      return i / (a.w * a.h + b.w * b.h - i);
    };

    function banana(ctx, o) {
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot);
      ctx.lineCap = 'round'; ctx.strokeStyle = CLS[o.cls].c; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.arc(0, -16, 26, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -16, 30, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke();
      ctx.fillStyle = '#4a3a20'; [0.2, 0.8].forEach(a => { ctx.beginPath(); ctx.arc(Math.cos(Math.PI * a) * 26, -16 + Math.sin(Math.PI * a) * 26, 3, 0, 7); ctx.fill(); });
      if (o.cls === 3) { ctx.fillStyle = 'rgba(60,35,10,.7)'; o.spots.forEach(s => { ctx.beginPath(); ctx.arc(Math.cos(s) * 26, -16 + Math.sin(s) * 26, 2.2, 0, 7); ctx.fill(); }); }
      ctx.restore();
    }

    const stop = loop((dt) => {
      const { ctx, w, h } = size;
      const spd = +box.querySelector('[data-r=spd]').value;
      const occ = box.querySelector('[data-c=occ]').checked, trail = box.querySelector('[data-c=trail]').checked;
      const lineX = w * 0.72, occX = w * 0.42, occW = 70;
      // generar
      spawnT -= dt;
      if (spawnT <= 0) {
        spawnT = (0.55 + Math.random() * 0.8) * (95 / spd);
        objs.push({ x: -40, y: 70 + Math.random() * (h - 130), vy: (Math.random() - .5) * 12, cls: Math.floor(Math.random() * 4),
          rot: (Math.random() - .5) * 0.9, w: 64, h: 40, spots: Array.from({ length: 5 }, () => Math.PI * (0.25 + Math.random() * 0.5)), passed: false });
      }
      objs.forEach(o => { o.x += spd * dt; o.y += o.vy * dt; if (!o.passed && o.x > lineX) { o.passed = true; real++; } });
      objs = objs.filter(o => o.x < w + 60);
      // detector simulado
      const dets = [];
      objs.forEach(o => {
        const hidden = occ && o.x > occX - 10 && o.x < occX + occW + 10;
        if (hidden || Math.random() < 0.06) return;
        const conf = 0.55 + Math.random() * 0.43;
        dets.push({ x: o.x + (Math.random() - .5) * 4, y: o.y + 8 + (Math.random() - .5) * 4, w: o.w, h: o.h, cls: o.cls, conf });
      });
      // asociación tipo ByteTrack (predicción + IoU, primero alta confianza, luego baja)
      tracks.forEach(t => { t.x += t.vx * dt; t.y += t.vy * dt; t.matched = false; });
      const assoc = (list, thr) => {
        list.forEach(d => {
          if (d.used) return;
          let best = null, bv = thr;
          tracks.forEach(t => { if (t.matched) return; const v = iou(t, d); if (v > bv) { bv = v; best = t; } });
          if (best) {
            d.used = true; best.matched = true; best.lost = 0;
            best.vx = Math.max(10, Math.min(320, best.vx + (d.x - best.x) * 0.5));
            best.x += (d.x - best.x) * 0.6; best.y += (d.y - best.y) * 0.6; best.conf = d.conf; best.cls = d.cls;
          }
        });
      };
      assoc(dets.filter(d => d.conf >= 0.6), 0.15);
      assoc(dets.filter(d => d.conf < 0.6), 0.1);
      dets.forEach(d => { if (!d.used && d.conf >= 0.6) tracks.push({ id: nextId++, x: d.x, y: d.y, w: d.w, h: d.h, vx: spd, vy: 0, cls: d.cls, conf: d.conf, lost: 0, trail: [], counted: false, matched: true }); });
      tracks.forEach(t => {
        if (!t.matched) t.lost++;
        t.trail.push([t.x, t.y]); if (t.trail.length > 40) t.trail.shift();
        if (!t.counted && t.x > lineX) { t.counted = true; counts[t.cls]++; renderCounts(); }
      });
      tracks = tracks.filter(t => t.lost < 45 && t.x < w + 60);

      // dibujo
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0d1216'; ctx.fillRect(0, 34, w, h - 52);
      ctx.strokeStyle = C.grid2; ctx.lineWidth = 1;
      const off = (performance.now() / 1000 * spd) % 40;
      for (let x = -40 + off; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 34); ctx.lineTo(x - 18, h - 18); ctx.stroke(); }
      objs.forEach(o => banana(ctx, o));
      if (occ) {
        const g = ctx.createLinearGradient(occX, 0, occX + occW, 0); g.addColorStop(0, '#1b242b'); g.addColorStop(.5, '#26323b'); g.addColorStop(1, '#1b242b');
        ctx.fillStyle = g; ctx.fillRect(occX, 0, occW, h);
        ctx.fillStyle = C.ink3; ctx.font = '500 10px IBM Plex Mono, monospace'; ctx.textAlign = 'center';
        ctx.fillText(L(lang, 'oclusión', 'occlusion'), occX + occW / 2, 18);
      }
      if (trail) tracks.forEach(t => { if (t.trail.length < 2) return; ctx.strokeStyle = CLS[t.cls].c + '88'; ctx.lineWidth = 1.5; ctx.beginPath(); t.trail.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); });
      tracks.forEach(t => {
        const lost = t.lost > 0;
        ctx.strokeStyle = lost ? C.ink2 : CLS[t.cls].c; ctx.lineWidth = 2; ctx.setLineDash(lost ? [5, 4] : []);
        ctx.strokeRect(t.x - t.w / 2, t.y - t.h / 2, t.w, t.h); ctx.setLineDash([]);
        const lbl = `#${t.id} ${CLS[t.cls].n} ${lost ? '…' : t.conf.toFixed(2)}`;
        ctx.font = '600 10px IBM Plex Mono, monospace'; const tw = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = lost ? '#2b3a44' : CLS[t.cls].c; ctx.fillRect(t.x - t.w / 2, t.y - t.h / 2 - 15, tw, 15);
        ctx.fillStyle = lost ? C.ink : '#111'; ctx.textAlign = 'left'; ctx.fillText(lbl, t.x - t.w / 2 + 4, t.y - t.h / 2 - 4);
      });
      ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(lineX, 26); ctx.lineTo(lineX, h - 8); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.red; ctx.font = '600 10px IBM Plex Mono, monospace'; ctx.textAlign = 'center'; ctx.fillText(L(lang, 'línea de conteo', 'count line'), lineX, 18);
    });
    const onResize = () => { size = hidpi(canvas, 270); };
    window.addEventListener('resize', onResize);
    return () => { stop(); window.removeEventListener('resize', onResize); };
  }

  /* =====================================================================
     OSPF · Dijkstra y reconvergencia
     ===================================================================== */
  function ospf(root, lang) {
    const nodes = {
      R1: [70, 160], R2: [210, 60], R3: [210, 260], R4: [370, 160], R5: [520, 60], R6: [520, 260], R7: [650, 160]
    };
    const links = [
      ['R1', 'R2', 10], ['R1', 'R3', 10], ['R2', 'R4', 1], ['R3', 'R4', 10], ['R2', 'R3', 64],
      ['R4', 'R5', 10], ['R4', 'R6', 1], ['R5', 'R7', 1], ['R6', 'R7', 10], ['R5', 'R6', 64], ['R2', 'R5', 100]
    ].map(([a, b, c]) => ({ a, b, c, down: false }));
    let src = 'R1', dst = 'R7';
    const box = el(`<div class="demo">
      <svg viewBox="0 0 720 320" class="ladder" style="cursor:pointer"></svg>
      <div class="demo-ctrl"><span data-o="sel"></span><button class="mini" data-a="heal">${L(lang, 'Restaurar enlaces', 'Restore links')}</button></div>
      <div class="kpis" data-o="tbl"></div>
    </div>`);
    root.appendChild(box);
    const svg = box.querySelector('svg');
    const NS = 'http://www.w3.org/2000/svg';
    let anim = 0;

    function dijkstra(s) {
      const dist = {}, prev = {}, Q = new Set(Object.keys(nodes));
      Object.keys(nodes).forEach(n => dist[n] = Infinity); dist[s] = 0;
      while (Q.size) {
        let u = null; Q.forEach(n => { if (u === null || dist[n] < dist[u]) u = n; });
        Q.delete(u); if (dist[u] === Infinity) break;
        links.filter(l => !l.down && (l.a === u || l.b === u)).forEach(l => {
          const v = l.a === u ? l.b : l.a; if (dist[u] + l.c < dist[v]) { dist[v] = dist[u] + l.c; prev[v] = u; }
        });
      }
      return { dist, prev };
    }
    const pathTo = (prev, d) => { const p = [d]; while (prev[p[0]]) p.unshift(prev[p[0]]); return p; };

    function render() {
      cancelAnimationFrame(anim);
      const { dist, prev } = dijkstra(src);
      const path = dist[dst] < Infinity ? pathTo(prev, dst) : [];
      const onPath = (l) => path.some((n, i) => i && ((path[i - 1] === l.a && n === l.b) || (path[i - 1] === l.b && n === l.a)));
      svg.innerHTML = '';
      links.forEach(l => {
        const [x1, y1] = nodes[l.a], [x2, y2] = nodes[l.b];
        const g = document.createElementNS(NS, 'g'); g.style.cursor = 'pointer';
        const hit = document.createElementNS(NS, 'line'); Object.entries({ x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 18 }).forEach(([k, v]) => hit.setAttribute(k, v));
        const ln = document.createElementNS(NS, 'line');
        Object.entries({ x1, y1, x2, y2, stroke: l.down ? C.red : onPath(l) ? C.teal : '#2b3a44', 'stroke-width': onPath(l) ? 4 : 2.5, 'stroke-dasharray': l.down ? '6 6' : '' }).forEach(([k, v]) => ln.setAttribute(k, v));
        const t = document.createElementNS(NS, 'text'); t.setAttribute('x', (x1 + x2) / 2 + 6); t.setAttribute('y', (y1 + y2) / 2 - 6);
        t.textContent = l.down ? '✕' : l.c; t.setAttribute('fill', l.down ? C.red : C.ink3); t.style.font = '600 11px IBM Plex Mono, monospace';
        g.append(ln, hit, t); g.addEventListener('click', (e) => { e.stopPropagation(); l.down = !l.down; render(); });
        svg.appendChild(g);
      });
      Object.entries(nodes).forEach(([n, [x, y]]) => {
        const g = document.createElementNS(NS, 'g'); g.style.cursor = 'pointer';
        const r = document.createElementNS(NS, 'rect');
        const col = n === src ? C.amber : n === dst ? C.teal : '#2b3a44';
        Object.entries({ x: x - 26, y: y - 17, width: 52, height: 34, rx: 8, fill: '#11171c', stroke: col, 'stroke-width': 2 }).forEach(([k, v]) => r.setAttribute(k, v));
        const t = document.createElementNS(NS, 'text'); t.setAttribute('x', x); t.setAttribute('y', y + 4); t.setAttribute('text-anchor', 'middle'); t.setAttribute('fill', col === '#2b3a44' ? C.ink : col);
        t.textContent = n; t.style.font = '700 13px IBM Plex Mono, monospace';
        g.append(r, t);
        g.addEventListener('click', () => { if (n === src) return; if (n === dst) { [src, dst] = [dst, src]; } else dst = n; render(); });
        g.addEventListener('contextmenu', (e) => { e.preventDefault(); if (n !== dst) src = n; render(); });
        g.addEventListener('dblclick', () => { if (n !== dst) src = n; render(); });
        svg.appendChild(g);
      });
      // paquete animado
      if (path.length > 1) {
        const pkt = document.createElementNS(NS, 'circle'); pkt.setAttribute('r', 6); pkt.setAttribute('fill', C.amber); pkt.style.filter = 'drop-shadow(0 0 6px #ffb547)';
        svg.appendChild(pkt);
        const pts = path.map(n => nodes[n]); let seg = 0, tt = 0;
        const step = () => {
          tt += REDUCED ? 1 : 0.035; if (tt >= 1) { tt = 0; seg = (seg + 1) % (pts.length - 1); }
          const [x1, y1] = pts[seg], [x2, y2] = pts[seg + 1];
          pkt.setAttribute('cx', x1 + (x2 - x1) * tt); pkt.setAttribute('cy', y1 + (y2 - y1) * tt);
          anim = requestAnimationFrame(step);
        };
        step();
      }
      box.querySelector('[data-o=sel]').innerHTML = path.length > 1
        ? `${L(lang, 'Ruta', 'Path')} <b style="color:${C.amber}">${src}</b> → <b style="color:${C.teal}">${dst}</b>: ${path.join(' → ')} · ${L(lang, 'costo', 'cost')} <b>${dist[dst]}</b>`
        : `<b style="color:${C.red}">${L(lang, 'Destino inalcanzable', 'Destination unreachable')}</b>`;
      box.querySelector('[data-o=tbl]').innerHTML = Object.keys(nodes).filter(n => n !== src).map(n => {
        const p = dist[n] < Infinity ? pathTo(prev, n) : null;
        return `<div class="kpi"><b>${n}</b>${p ? `via ${p[1]} · ${dist[n]}` : '—'}</div>`;
      }).join('');
    }
    box.querySelector('[data-a=heal]').addEventListener('click', () => { links.forEach(l => l.down = false); render(); });
    render();
    return () => cancelAnimationFrame(anim);
  }

  /* =====================================================================
     PLC · Ladder + trama Modbus RTU hacia PowerFlex 4M
     ===================================================================== */
  function crc16(bytes) {
    let crc = 0xFFFF;
    for (const b of bytes) { crc ^= b; for (let i = 0; i < 8; i++) crc = (crc & 1) ? (crc >>> 1) ^ 0xA001 : crc >>> 1; }
    return [crc & 0xFF, crc >> 8];
  }
  function plc(root, lang) {
    const box = el(`<div class="demo">
      <svg class="ladder" viewBox="0 0 700 190">
        <line class="rail" x1="20" y1="10" x2="20" y2="180"/><line class="rail" x1="680" y1="10" x2="680" y2="180"/>
        <path class="wire" data-w="w1" d="M20 60 H120"/>
        <path class="wire" data-w="w2" d="M160 60 H300"/>
        <path class="wire" data-w="wp1" d="M80 60 V140 H120"/>
        <path class="wire" data-w="wp2" d="M160 140 H240 V60"/>
        <path class="wire" data-w="w3" d="M340 60 H560"/>
        <path class="wire" data-w="w4" d="M600 60 H680"/>
        <g data-e="start"><line class="el" x1="120" y1="44" x2="120" y2="76"/><line class="el" x1="160" y1="44" x2="160" y2="76"/></g>
        <text x="140" y="34" text-anchor="middle">I0.0 START</text>
        <g data-e="seal"><line class="el" x1="120" y1="124" x2="120" y2="156"/><line class="el" x1="160" y1="124" x2="160" y2="156"/></g>
        <text x="140" y="176" text-anchor="middle">Q0.0</text>
        <g data-e="stop"><line class="el" x1="300" y1="44" x2="300" y2="76"/><line class="el" x1="340" y1="44" x2="340" y2="76"/><line class="el" x1="296" y1="78" x2="344" y2="42"/></g>
        <text x="320" y="34" text-anchor="middle">I0.1 STOP</text>
        <circle class="coil-fill" data-e="coilf" cx="580" cy="60" r="18"/>
        <g data-e="coil"><path class="el" d="M570 42 A20 20 0 0 0 570 78"/><path class="el" d="M590 42 A20 20 0 0 1 590 78"/></g>
        <text x="580" y="34" text-anchor="middle">Q0.0 RUN</text>
        <text x="410" y="120" fill="#6b7a85">→ Modbus RTU · RS-485 → PowerFlex 4M</text>
      </svg>
      <div class="demo-ctrl">
        <div class="plc-btns"><button class="pb start" data-b="start">START</button><button class="pb stop" data-b="stop">STOP</button></div>
        <label>${L(lang, 'Referencia', 'Reference')} <input type="range" min="0" max="60" step="0.5" value="45" data-r="hz"><b data-o="hz"></b></label>
        <div class="motor">
          <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="#11171c" stroke="#2b3a44" stroke-width="2"/><g data-rot><path d="M30 8 L34 30 L30 52 L26 30Z" fill="#6b7a85"/><path d="M8 30 L30 26 L52 30 L30 34Z" fill="#a9b6bf"/></g><circle cx="30" cy="30" r="4" fill="#ffb547"/></svg>
          <div><b data-o="rpm">0 rpm</b><br><small style="color:#6b7a85">${L(lang, 'encoder · motor 4 polos', 'encoder · 4-pole motor')}</small></div>
        </div>
      </div>
      <div class="frame-lbl">${L(lang, 'Última trama enviada (esclavo 1, función 06: escribir registro)', 'Last frame sent (slave 1, function 06: write single register)')}</div>
      <div class="frame" data-o="frame"></div>
      <div class="frame-lbl" data-o="frdesc"></div>
    </div>`);
    root.appendChild(box);
    let startBtn = false, stopBtn = false, run = false, freq = 0, angle = 0;
    const hz = box.querySelector('[data-r=hz]');
    const live = (sel, on) => box.querySelectorAll(sel).forEach(e => e.classList.toggle('live', on));

    function sendFrame(reg, val, desc) {
      const pdu = [0x01, 0x06, reg >> 8, reg & 0xFF, val >> 8, val & 0xFF];
      const full = pdu.concat(crc16(pdu));
      const lbl = ['addr', 'fn', 'reg', 'reg', 'val', 'val', 'crc', 'crc'];
      const names = [L(lang, 'esclavo', 'slave'), L(lang, 'función', 'function'), 'reg hi', 'reg lo', L(lang, 'valor hi', 'value hi'), L(lang, 'valor lo', 'value lo'), 'crc lo', 'crc hi'];
      box.querySelector('[data-o=frame]').innerHTML = full.map((b, i) => `<span class="byte ${lbl[i]}"><small>${names[i]}</small>${b.toString(16).toUpperCase().padStart(2, '0')}</span>`).join('');
      box.querySelector('[data-o=frdesc]').textContent = desc;
    }

    function scan() {
      const prev = run;
      const branch = startBtn || run;
      run = branch && !stopBtn;
      live('[data-w=w1]', true); live('[data-e=start] .el', startBtn); live('[data-e=seal] .el', prev);
      live('[data-w=wp1]', true);
      live('[data-w=w2],[data-w=wp2]', branch);
      live('[data-e=stop] .el', !stopBtn); live('[data-w=w3]', branch && !stopBtn);
      live('[data-e=coil] .el,[data-e=coilf],[data-w=w4]', run);
      if (run !== prev) {
        sendFrame(0x2000, run ? 0x0012 : 0x0001, run
          ? L(lang, 'Palabra de comando 0x2000 ← 0x0012 (arranque + avance)', 'Command word 0x2000 ← 0x0012 (start + forward)')
          : L(lang, 'Palabra de comando 0x2000 ← 0x0001 (paro)', 'Command word 0x2000 ← 0x0001 (stop)'));
      }
    }
    const press = (b, v) => { if (b === 'start') startBtn = v; else stopBtn = v; box.querySelector(`[data-b=${b}]`).classList.toggle('down', v); scan(); };
    box.querySelectorAll('[data-b]').forEach(btn => {
      const b = btn.dataset.b;
      btn.addEventListener('pointerdown', (e) => { e.preventDefault(); press(b, true); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, () => { if ((b === 'start' && startBtn) || (b === 'stop' && stopBtn)) press(b, false); }));
      btn.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(b, true); setTimeout(() => press(b, false), 150); } });
    });
    const onHz = () => {
      const v = +hz.value; box.querySelector('[data-o=hz]').textContent = v.toFixed(1) + ' Hz';
      const val = Math.round(v * 10);
      sendFrame(0x2001, val, L(lang, `Referencia de frecuencia 0x2001 ← ${val} (${v.toFixed(1)} Hz × 10)`, `Frequency reference 0x2001 ← ${val} (${v.toFixed(1)} Hz × 10)`));
    };
    hz.addEventListener('input', onHz); onHz();
    scan();
    const rot = box.querySelector('[data-rot]'), rpmEl = box.querySelector('[data-o=rpm]');
    const stop = loop((dt) => {
      const target = run ? +hz.value : 0;
      const ramp = 20 * dt;                         // rampa de aceleración 20 Hz/s
      freq += Math.max(-ramp, Math.min(ramp, target - freq));
      const rpm = freq * 120 / 4 * (freq > 0.5 ? 0.967 : 1);
      angle += rpm / 60 * 360 * dt * 0.08;
      rot.setAttribute('transform', `rotate(${angle % 360} 30 30)`);
      rpmEl.textContent = Math.round(rpm) + ' rpm';
    });
    return stop;
  }

  /* =====================================================================
     Molécula quiral 3D (ácido láctico) · R/S por CIP
     ===================================================================== */
  function molecule(root, lang) {
    const box = el(`<div class="demo">
      <canvas style="cursor:grab;touch-action:none"></canvas>
      <div class="demo-ctrl">
        <button class="mini on" data-a="mirror">${L(lang, 'Reflejar (enantiómero)', 'Mirror (enantiomer)')}</button>
        <label><input type="checkbox" data-c="spin" checked> ${L(lang, 'Auto-rotación', 'Auto-rotate')}</label>
        <label><input type="checkbox" data-c="hview"> ${L(lang, 'Vista con H al fondo', 'View with H at the back')}</label>
      </div>
      <div class="kpis"><div class="kpi amber"><b data-o="cfg">—</b>${L(lang, 'configuración del C*', 'C* configuration')}</div>
      <div class="kpi"><b>OH › COOH › CH₃ › H</b>${L(lang, 'prioridades CIP', 'CIP priorities')}</div></div>
    </div>`);
    root.appendChild(box);
    const canvas = box.querySelector('canvas');
    let size = hidpi(canvas, 300);
    const t = 1 / Math.sqrt(3);
    const base = [
      { n: 'OH', p: 1, v: [t, t, t], c: '#ff5d5d', r: 22 },
      { n: 'COOH', p: 2, v: [t, -t, -t], c: '#5aa9ff', r: 27 },
      { n: 'CH₃', p: 3, v: [-t, t, -t], c: '#8c9aa5', r: 24 },
      { n: 'H', p: 4, v: [-t, -t, t], c: '#e8eef2', r: 14 }
    ];
    let mirror = 1, yaw = 0.6, pitch = 0.35, drag = null;
    const subs = () => base.map(s => ({ ...s, v: [s.v[0] * mirror, s.v[1], s.v[2]] }));
    const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    function config() {
      const s = subs(), [a, b, c, d] = [1, 2, 3, 4].map(p => s.find(x => x.p === p).v);
      const n = cross(sub3(b, a), sub3(c, a));
      return dot(n, d) > 0 ? 'R' : 'S';
    }
    const rotate = (v, yw, pt) => {
      let [x, y, z] = v;
      [x, z] = [x * Math.cos(yw) + z * Math.sin(yw), -x * Math.sin(yw) + z * Math.cos(yw)];
      [y, z] = [y * Math.cos(pt) - z * Math.sin(pt), y * Math.sin(pt) + z * Math.cos(pt)];
      return [x, y, z];
    };
    function hView() {
      // orientar H hacia atrás (z negativo = lejos del observador)
      const h = subs().find(s => s.p === 4).v;
      yaw = Math.atan2(-h[0], -h[2]);
      const r1 = rotate(h, yaw, 0);
      pitch = Math.atan2(r1[1], -r1[2]) * -1;
    }
    function draw() {
      const { ctx, w, h } = size; ctx.clearRect(0, 0, w, h); gridLines(ctx, w, h, 30);
      const cx = w / 2, cy = h / 2, sc = Math.min(w, h) * 0.4, persp = 3.2;
      const proj = (v) => { const r = rotate(v, yaw, pitch); const f = persp / (persp - r[2]); return { x: cx + r[0] * sc * f, y: cy - r[1] * sc * f, z: r[2], f }; };
      const C0 = proj([0, 0, 0]);
      const items = subs().map(s => ({ s, P: proj(s.v) }));
      items.sort((a, b) => a.P.z - b.P.z);
      const drawBond = (P) => { ctx.strokeStyle = '#6b7a85'; ctx.lineWidth = 6 * P.f; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(C0.x, C0.y); ctx.lineTo(P.x, P.y); ctx.stroke(); };
      const ball = (x, y, r, col, label) => {
        const g = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, '#0a0d10');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        if (label) { ctx.fillStyle = '#0a0d10'; ctx.font = `700 ${Math.max(10, r * .62)}px IBM Plex Mono, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y + 1); }
      };
      items.filter(i => i.P.z < 0).forEach(i => { drawBond(i.P); ball(i.P.x, i.P.y, i.s.r * i.P.f, i.s.c, i.s.n); });
      ball(C0.x, C0.y, 24, '#ffb547', 'C*');
      items.filter(i => i.P.z >= 0).forEach(i => { drawBond(i.P); ball(i.P.x, i.P.y, i.s.r * i.P.f, i.s.c, i.s.n); });
      // flecha de giro 1→2→3
      const pr = [1, 2, 3].map(p => items.find(i => i.s.p === p).P);
      ctx.strokeStyle = 'rgba(255,181,71,.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]);
      ctx.beginPath(); pr.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.ink3; ctx.font = '500 11px IBM Plex Mono, monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(L(lang, 'ácido láctico · CH₃–C*H(OH)–COOH', 'lactic acid · CH₃–C*H(OH)–COOH'), 12, 10);
    }
    const cfgEl = box.querySelector('[data-o=cfg]');
    const upd = () => { const c = config(); cfgEl.textContent = `(${c})-${L(lang, 'ácido láctico', 'lactic acid')}`; };
    box.querySelector('[data-a=mirror]').addEventListener('click', () => { mirror *= -1; upd(); if (box.querySelector('[data-c=hview]').checked) hView(); });
    box.querySelector('[data-c=hview]').addEventListener('change', (e) => { if (e.target.checked) { box.querySelector('[data-c=spin]').checked = false; hView(); } });
    canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, yaw, pitch]; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; box.querySelector('[data-c=spin]').checked = false; box.querySelector('[data-c=hview]').checked = false; });
    canvas.addEventListener('pointermove', (e) => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * 0.01; pitch = Math.max(-1.5, Math.min(1.5, drag[3] + (e.clientY - drag[1]) * 0.01)); });
    canvas.addEventListener('pointerup', () => { drag = null; canvas.style.cursor = 'grab'; });
    upd();
    const stop = loop((dt) => { if (box.querySelector('[data-c=spin]').checked && !REDUCED) yaw += dt * 0.6; draw(); });
    const onResize = () => { size = hidpi(canvas, 300); };
    window.addEventListener('resize', onResize);
    return () => { stop(); window.removeEventListener('resize', onResize); };
  }

  /* =====================================================================
     Arquitectura (EventUniCauca)
     ===================================================================== */
  function arch(root, lang) {
    const nodes = [
      { id: 'u', t: L(lang, 'Usuario', 'User'), s: L(lang, 'navegador', 'browser'), i: L(lang, 'Asistentes, organizadores y administradores acceden desde el navegador.', 'Attendees, organisers and admins access it from the browser.') },
      { id: 'fe', t: 'React + Tailwind v4', s: 'SPA', i: L(lang, 'Interfaz de componentes en React con estilos utilitarios de Tailwind CSS v4.', 'Component-based React UI styled with Tailwind CSS v4 utilities.') },
      { id: 'api', t: 'NestJS API', s: 'REST · TypeScript', i: L(lang, 'Backend modular: controladores, servicios y validación de datos de entrada; arquitectura por módulos de NestJS.', 'Modular backend: controllers, services and input validation; NestJS module architecture.') },
      { id: 'db', t: 'PostgreSQL', s: L(lang, 'relacional', 'relational'), i: L(lang, 'Modelo relacional para eventos, participantes y su gestión.', 'Relational model for events, participants and their management.') }
    ];
    const box = el(`<div class="demo">
      <div class="flow">${nodes.map((n, i) => `${i ? '<span class="link"></span>' : ''}<div class="node" data-n="${n.id}" tabindex="0"><b>${n.t}</b><small>${n.s}</small></div>`).join('')}</div>
      <div class="demo-ctrl"><button class="mini on" data-a="req">${L(lang, 'Simular petición', 'Simulate request')}</button></div>
      <div class="arch-info" data-o="info">${L(lang, 'Pasa el cursor por cada capa.', 'Hover over each layer.')}</div>
    </div>`);
    root.appendChild(box);
    const info = box.querySelector('[data-o=info]');
    box.querySelectorAll('.node').forEach(nd => {
      const n = nodes.find(x => x.id === nd.dataset.n);
      const show = () => { info.textContent = n.i; box.querySelectorAll('.node').forEach(x => x.classList.toggle('on', x === nd)); };
      nd.addEventListener('mouseenter', show); nd.addEventListener('focus', show);
    });
    let timers = [];
    box.querySelector('[data-a=req]').addEventListener('click', () => {
      timers.forEach(clearTimeout); timers = [];
      const seq = ['u', 'fe', 'api', 'db', 'api', 'fe', 'u'];
      const log = [
        'GET /eventos', L(lang, 'fetch → API', 'fetch → API'), L(lang, 'controlador → servicio → validación', 'controller → service → validation'),
        'SELECT … FROM eventos', '200 OK · JSON', L(lang, 'render de la lista', 'list render'), L(lang, '✓ listo', '✓ done')
      ];
      seq.forEach((id, i) => timers.push(setTimeout(() => {
        box.querySelectorAll('.node').forEach(x => x.classList.toggle('on', x.dataset.n === id));
        info.innerHTML = `<span class="mono" style="color:${C.teal}">${String(i + 1).padStart(2, '0')}</span> · ${log[i]}`;
      }, i * 520)));
    });
    return () => timers.forEach(clearTimeout);
  }

  /* =====================================================================
     Pipeline IoT + ML (erosión costera)
     ===================================================================== */
  function pipeline(root, lang) {
    const nodes = [
      { t: L(lang, 'Sensores costeros', 'Coastal sensors'), s: L(lang, 'nodos de bajo consumo', 'low-power nodes'), i: L(lang, 'Nodos en la línea de costa que miden variables relacionadas con oleaje y erosión.', 'Nodes along the shoreline measuring variables related to waves and erosion.') },
      { t: 'Gateway LoRaWAN', s: L(lang, 'largo alcance', 'long range'), i: L(lang, 'LoRaWAN cubre kilómetros con muy poca energía: ideal para zonas rurales sin cobertura móvil estable.', 'LoRaWAN covers kilometres with very little power: ideal for rural areas without stable mobile coverage.') },
      { t: L(lang, 'Servidor de red', 'Network server'), s: L(lang, 'ingesta de datos', 'data ingestion'), i: L(lang, 'Recibe, deduplica y almacena las series de tiempo.', 'Receives, deduplicates and stores the time series.') },
      { t: 'LSTM', s: L(lang, 'pronóstico', 'forecasting'), i: L(lang, 'Red neuronal recurrente que aprende patrones temporales para anticipar eventos críticos.', 'Recurrent neural network that learns temporal patterns to anticipate critical events.') },
      { t: L(lang, 'Alertas', 'Alerts'), s: L(lang, 'comunidad de Dibulla', 'Dibulla community'), i: L(lang, 'Canal de alerta temprana pensado junto con la comunidad.', 'Early-warning channel designed together with the community.') }
    ];
    const box = el(`<div class="demo">
      <div class="flow">${nodes.map((n, i) => `${i ? '<span class="link"></span>' : ''}<div class="node" tabindex="0" data-i="${i}"><b>${n.t}</b><small>${n.s}</small></div>`).join('')}</div>
      <div class="arch-info" data-o="info">${L(lang, 'Pasa el cursor por cada etapa.', 'Hover over each stage.')}</div>
    </div>`);
    root.appendChild(box);
    const info = box.querySelector('[data-o=info]');
    box.querySelectorAll('.node').forEach(nd => {
      const show = () => { info.textContent = nodes[+nd.dataset.i].i; box.querySelectorAll('.node').forEach(x => x.classList.toggle('on', x === nd)); };
      nd.addEventListener('mouseenter', show); nd.addEventListener('focus', show);
    });
    return () => {};
  }

  /* =====================================================================
     POS (Nexora)
     ===================================================================== */
  function pos(root, lang) {
    const plats = {
      kmp: { name: 'Compose MP', color: '#6d4aff', info: L(lang, '<code>commonMain</code> comparte UI y lógica de negocio entre plataformas con Compose Multiplatform.', '<code>commonMain</code> shares UI and business logic across platforms with Compose Multiplatform.') },
      android: { name: 'Android · Room', color: '#19a974', info: L(lang, 'Versión nativa con <code>Room</code> (SQLite) para que las ventas persistan sin conexión.', 'Native version with <code>Room</code> (SQLite) so sales persist offline.') },
      ios: { name: 'SwiftUI', color: '#0a84ff', info: L(lang, 'Contraparte iOS con vistas declarativas en <code>SwiftUI</code>.', 'iOS counterpart with declarative <code>SwiftUI</code> views.') }
    };
    const prods = [
      { e: '☕', n: L(lang, 'Café', 'Coffee'), p: 2500, bg: '#fde7c7' }, { e: '🥖', n: L(lang, 'Pan', 'Bread'), p: 1200, bg: '#f9e3d0' },
      { e: '🥛', n: L(lang, 'Leche', 'Milk'), p: 4300, bg: '#e3eefc' }, { e: '🍚', n: L(lang, 'Arroz', 'Rice'), p: 3800, bg: '#eef0f3' },
      { e: '🥚', n: L(lang, 'Huevos', 'Eggs'), p: 9500, bg: '#fff3cf' }, { e: '🥤', n: L(lang, 'Gaseosa', 'Soda'), p: 3000, bg: '#fde0e3' }
    ];
    const box = el(`<div class="demo"><div class="pos-wrap">
      <div class="phone"><div class="screen">
        <div class="screen-top"><b>Nexora</b><span data-o="badge"></span></div>
        <div class="prods">${prods.map((p, i) => `<button class="prod" data-p="${i}" style="background:${p.bg}"><i>${p.e}</i><b>${p.n}</b><small>$${p.p.toLocaleString('es-CO')}</small></button>`).join('')}</div>
        <div class="cart" data-o="cart"></div>
        <button class="pay" data-a="pay"><span>${L(lang, 'Cobrar', 'Charge')}</span><span data-o="tot">$0</span></button>
      </div></div>
      <div>
        <div class="plat-tabs">${Object.entries(plats).map(([k, v], i) => `<button class="mini ${i ? '' : 'on'}" data-pl="${k}">${v.name}</button>`).join('')}</div>
        <p class="plat-info" data-o="pinfo"></p>
        <div class="kpis"><div class="kpi teal"><b data-o="n">0</b>${L(lang, 'ventas registradas', 'sales recorded')}</div></div>
      </div>
    </div></div>`);
    root.appendChild(box);
    let cart = {}, sales = 0;
    const fmt = (n) => '$' + n.toLocaleString('es-CO');
    const render = () => {
      const items = Object.entries(cart);
      box.querySelector('[data-o=cart]').innerHTML = items.length
        ? items.map(([i, q]) => `<div><span>${q} × ${prods[i].n}</span><span>${fmt(q * prods[i].p)}</span></div>`).join('')
        : `<div class="empty-c">${L(lang, 'Toca un producto…', 'Tap a product…')}</div>`;
      box.querySelector('[data-o=tot]').textContent = fmt(items.reduce((s, [i, q]) => s + q * prods[i].p, 0));
    };
    const setPlat = (k) => {
      box.querySelectorAll('[data-pl]').forEach(b => b.classList.toggle('on', b.dataset.pl === k));
      const p = plats[k]; const badge = box.querySelector('[data-o=badge]'); badge.textContent = p.name; badge.style.background = p.color;
      box.querySelector('[data-o=pinfo]').innerHTML = p.info;
    };
    box.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { cart[b.dataset.p] = (cart[b.dataset.p] || 0) + 1; render(); }));
    box.querySelectorAll('[data-pl]').forEach(b => b.addEventListener('click', () => setPlat(b.dataset.pl)));
    let tm;
    box.querySelector('[data-a=pay]').addEventListener('click', (e) => {
      if (!Object.keys(cart).length) return;
      const btn = e.currentTarget; btn.classList.add('done'); btn.firstElementChild.textContent = L(lang, 'Venta registrada ✓', 'Sale recorded ✓');
      sales++; box.querySelector('[data-o=n]').textContent = sales;
      clearTimeout(tm); tm = setTimeout(() => { cart = {}; render(); btn.classList.remove('done'); btn.firstElementChild.textContent = L(lang, 'Cobrar', 'Charge'); }, 1200);
    });
    setPlat('kmp'); render();
    return () => clearTimeout(tm);
  }

  window.DEMOS = { mpc, spwm, tracking, ospf, plc, molecule, arch, pipeline, pos };
  window.heroPID = heroPID;
})();
