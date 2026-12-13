/* =========================================================================
   Demos interactivas. Cada demo recibe (contenedor, idioma) y devuelve
   una función de limpieza que detiene sus animaciones.
   ========================================================================= */
(function () {
  'use strict';

  const C = {
    bg: '#F7F8F5', grid: '#E9ECE6', grid2: '#D5D9D1', ink: '#1C2024', ink2: '#4A535C', ink3: '#7D868F',
    amber: '#B4690E', teal: '#2440B8', blue: '#6B86E0', red: '#C53A2A', violet: '#7A57C2', green: '#1E7F57'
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
     PORTADA · registrador gráfico con un lazo PID en vivo
     ===================================================================== */
  function heroPID(panel) {
    const canvas = panel.querySelector('#loopCanvas');
    const kp = panel.querySelector('#kp'), ki = panel.querySelector('#ki'), kd = panel.querySelector('#kd');
    const ro = { sp: panel.querySelector('#roSP'), pv: panel.querySelector('#roPV'), cv: panel.querySelector('#roCV'), os: panel.querySelector('#roOS') };
    const bar = panel.querySelector('.recorder-bar');
    const H = () => Math.max(420, panel.clientHeight);
    let size = hidpi(canvas, H());
    const PX_PER_S = 46;               // velocidad del papel
    const DT = 0.01;
    let s, paper = 0;
    const reset = () => { s = { sp: 62, x1: 30, x2: 30, i: 30, prevPv: 30, d: 0, dist: 0, hist: [], acc: 0, stepFrom: 30, stepTo: 62, peak: 30, os: 0 }; };
    reset();
    const outs = [kp, ki, kd].map(r => r.parentElement.querySelector('output'));
    const syncOut = () => [kp, ki, kd].forEach((r, i) => outs[i].textContent = (+r.value).toFixed(2));
    [kp, ki, kd].forEach(r => r.addEventListener('input', syncOut)); syncOut();
    const setSP = (v) => {
      v = Math.max(8, Math.min(92, v));
      if (Math.abs(v - s.sp) > 0.5) { s.stepFrom = s.x2 + s.dist; s.stepTo = v; s.peak = s.stepFrom; }
      s.sp = v;
    };
    function step() {
      const pv = s.x2 + s.dist, e = s.sp - pv;
      const Kp = +kp.value, Ki = +ki.value, Kd = +kd.value;
      const dpv = (pv - s.prevPv) / DT; s.prevPv = pv; s.d += (dpv - s.d) * 0.15;
      const u = Kp * e + s.i - Kd * s.d, uSat = Math.max(0, Math.min(100, u));
      if (u === uSat) s.i += Ki * e * DT;
      s.i = Math.max(-50, Math.min(150, s.i));
      s.x1 += DT * (-s.x1 + uSat) / 1.4; s.x2 += DT * (-s.x2 + s.x1) / 0.6; s.dist *= 0.997;
      const now = s.x2 + s.dist, dir = Math.sign(s.stepTo - s.stepFrom);
      if (dir) { if ((now - s.peak) * dir > 0) s.peak = now; s.os = Math.max(0, ((s.peak - s.stepTo) * dir) / Math.abs(s.stepTo - s.stepFrom) * 100); }
      return { sp: s.sp, pv: now, cv: uSat };
    }
    const geom = () => { const { w, h } = size; const bh = bar ? bar.offsetHeight : 0; return { penX: Math.round(Math.min(w * 0.86, w - 96)), top: 84, bot: h - bh - 28, left: 52 }; };
    const Y = (v, g) => g.bot - (v / 100) * (g.bot - g.top);
    function draw() {
      const { ctx, w, h } = size, g = geom();
      ctx.clearRect(0, 0, w, h);
      // cuadrícula del papel que avanza hacia la izquierda
      const base = Math.floor(paper / 10);
      for (let k = -Math.ceil((w - g.penX) / 10) - 1; ; k++) {
        const x = g.penX + 10 - (paper % 10) - k * 10; if (x < g.left) break; if (x > w) continue;
        ctx.strokeStyle = (base + k) % 5 === 0 ? '#D3D8CF' : '#EAEDE7'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(Math.round(x) + .5, g.top); ctx.lineTo(Math.round(x) + .5, g.bot); ctx.stroke();
      }
      for (let v = 0; v <= 100; v += 5) {
        ctx.strokeStyle = v % 25 === 0 ? '#D3D8CF' : '#EAEDE7';
        const y = Math.round(Y(v, g)) + .5; ctx.beginPath(); ctx.moveTo(g.left, y); ctx.lineTo(w, y); ctx.stroke();
        if (v % 25 === 0) { ctx.fillStyle = '#7D868F'; ctx.font = '500 11px Archivo, system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(v + ' %', g.left - 8, y); }
      }
      // papel sin escribir a la derecha de las plumillas
      // trazos
      const n = s.hist.length, X = (i) => g.penX - (n - 1 - i) * (PX_PER_S / 60) * 1;
      const pen = (key, col, lw, dash) => {
        ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.lineJoin = 'round';
        ctx.beginPath(); let started = false;
        for (let i = 0; i < n; i++) { const x = X(i); if (x < g.left) continue; const y = Y(s.hist[i][key], g); if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]);
      };
      pen('cv', '#1E7F57', 1.2);
      pen('sp', '#C53A2A', 1.6, [7, 5]);
      pen('pv', '#2440B8', 3);
      // carro de plumillas
      ctx.strokeStyle = '#A3AAA1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(g.penX + .5, g.top - 10); ctx.lineTo(g.penX + .5, g.bot + 10); ctx.stroke();
      if (n) {
        const last = s.hist[n - 1];
        [['pv', '#2440B8'], ['sp', '#C53A2A'], ['cv', '#1E7F57']].forEach(([k, c]) => {
          const y = Y(last[k], g); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(g.penX, y); ctx.lineTo(g.penX + 12, y - 5); ctx.lineTo(g.penX + 12, y + 5); ctx.closePath(); ctx.fill();
        });
      }
      // asa de la consigna
      const ys = Y(s.sp, g);
      ctx.fillStyle = '#C53A2A'; ctx.font = '600 12px Archivo, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(LANG() === 'en' ? 'setpoint' : 'consigna', g.penX + 18, ys);
    }
    const LANG = () => document.documentElement.lang;
    // pre-llenado: el papel ya muestra unos segundos de historia al cargar
    (function preroll() {
      const seq = [[0, 62], [9, 34], [17, 78], [26, 55], [33, 55]];
      let tt = 0, acc = 0, si = 0;
      while (tt < 40) {
        if (si < seq.length && tt >= seq[si][0]) { setSP(seq[si][1]); si++; }
        const r = step(); tt += DT; acc += DT;
        if (acc >= 1 / 60) { acc = 0; s.hist.push(r); paper += PX_PER_S / 60; }
      }
    })();
    const stop = loop((dt) => {
      const steps = REDUCED ? 2 : Math.round(dt / DT);
      let last = null;
      for (let k = 0; k < steps; k++) {
        last = step(); s.acc += DT;
        if (s.acc >= 1 / 60) { s.acc = 0; s.hist.push(last); if (s.hist.length > 3200) s.hist.shift(); paper += PX_PER_S / 60; }
      }
      draw();
      if (last) { ro.sp.textContent = last.sp.toFixed(1); ro.pv.textContent = last.pv.toFixed(1); ro.cv.textContent = last.cv.toFixed(0); ro.os.textContent = s.os.toFixed(1); }
    });
    let dragging = false;
    const toSP = (ev) => { const r = canvas.getBoundingClientRect(), g = geom(); return 100 * (g.bot - (ev.clientY - r.top)) / (g.bot - g.top); };
    canvas.addEventListener('pointerdown', (e) => { dragging = true; canvas.setPointerCapture(e.pointerId); setSP(toSP(e)); });
    canvas.addEventListener('pointermove', (e) => { if (dragging) setSP(toSP(e)); });
    canvas.addEventListener('pointerup', () => dragging = false);
    canvas.tabIndex = 0;
    canvas.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp') { e.preventDefault(); setSP(s.sp + 5); } if (e.key === 'ArrowDown') { e.preventDefault(); setSP(s.sp - 5); } });
    panel.querySelector('#loopDist').addEventListener('click', () => { s.dist -= 18; });
    panel.querySelector('#loopReset').addEventListener('click', () => { reset(); kp.value = 2.4; ki.value = 0.9; kd.value = 0.35; syncOut(); });
    let idle = 0;
    const auto = setInterval(() => { if (dragging) { idle = 0; return; } idle++; if (idle > 0 && idle % 2 === 0) setSP(s.sp > 50 ? 26 + Math.random() * 12 : 60 + Math.random() * 20); }, 4200);
    panel.addEventListener('pointerdown', () => idle = -4);
    const onResize = () => { size = hidpi(canvas, H()); };
    window.addEventListener('resize', onResize);
    return () => { stop(); clearInterval(auto); window.removeEventListener('resize', onResize); };
  }

  /* =====================================================================
     YOLO + ByteTrack · seguimiento y conteo
     ===================================================================== */
  function tracking(root, lang) {
    const CLS = [
      { n: 'unripe', c: '#4f9d3a' }, { n: 'freshunripe', c: '#8cc63f' }, { n: 'freshripe', c: '#e3d23c' },
      { n: 'ripe', c: '#f5c22e' }, { n: 'overripe', c: '#c7862f' }, { n: 'rotten', c: '#6b4423' }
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
    let objs = [], tracks = [], nextId = 1, spawnT = 0, counts = [0, 0, 0, 0, 0, 0], real = 0;
    const kp = box.querySelector('[data-k=counts]');
    const renderCounts = () => {
      kp.innerHTML = CLS.map((c, i) => `<div class="kpi"><b style="color:${c.c}">${counts[i]}</b>${c.n}</div>`).join('') +
        `<div class="kpi amber"><b>${counts.reduce((a, b) => a + b, 0)} / ${real}</b>${L(lang, 'contados / reales', 'counted / actual')}</div>`;
    };
    renderCounts();
    const reset = () => { counts = [0, 0, 0, 0, 0, 0]; real = 0; tracks.forEach(t => t.counted = true); objs.forEach(o => o.passed = true); renderCounts(); };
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
      if (o.cls >= 4) { ctx.fillStyle = 'rgba(60,35,10,.7)'; o.spots.forEach(s => { ctx.beginPath(); ctx.arc(Math.cos(s) * 26, -16 + Math.sin(s) * 26, 2.2, 0, 7); ctx.fill(); }); }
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
        objs.push({ x: -40, y: 70 + Math.random() * (h - 130), vy: (Math.random() - .5) * 12, cls: Math.floor(Math.random() * 6),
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
      ctx.fillStyle = '#2E3338'; ctx.fillRect(0, 34, w, h - 52);
      ctx.strokeStyle = C.grid2; ctx.lineWidth = 1;
      const off = (performance.now() / 1000 * spd) % 40;
      for (let x = -40 + off; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 34); ctx.lineTo(x - 18, h - 18); ctx.stroke(); }
      objs.forEach(o => banana(ctx, o));
      if (occ) {
        const g = ctx.createLinearGradient(occX, 0, occX + occW, 0); g.addColorStop(0, '#C9CEC6'); g.addColorStop(.5, '#DDE0D9'); g.addColorStop(1, '#C9CEC6');
        ctx.fillStyle = g; ctx.fillRect(occX, 0, occW, h);
        ctx.fillStyle = C.ink3; ctx.font = '500 10px Archivo, system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(L(lang, 'oclusión', 'occlusion'), occX + occW / 2, 18);
      }
      if (trail) tracks.forEach(t => { if (t.trail.length < 2) return; ctx.strokeStyle = CLS[t.cls].c + '88'; ctx.lineWidth = 1.5; ctx.beginPath(); t.trail.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); });
      tracks.forEach(t => {
        const lost = t.lost > 0;
        ctx.strokeStyle = lost ? C.ink2 : CLS[t.cls].c; ctx.lineWidth = 2; ctx.setLineDash(lost ? [5, 4] : []);
        ctx.strokeRect(t.x - t.w / 2, t.y - t.h / 2, t.w, t.h); ctx.setLineDash([]);
        const lbl = `#${t.id} ${CLS[t.cls].n} ${lost ? '…' : t.conf.toFixed(2)}`;
        ctx.font = '600 10px Archivo, system-ui, sans-serif'; const tw = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = lost ? '#5D6670' : CLS[t.cls].c; ctx.fillRect(t.x - t.w / 2, t.y - t.h / 2 - 15, tw, 15);
        ctx.fillStyle = lost ? '#FFFFFF' : '#111'; ctx.textAlign = 'left'; ctx.fillText(lbl, t.x - t.w / 2 + 4, t.y - t.h / 2 - 4);
      });
      ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(lineX, 26); ctx.lineTo(lineX, h - 8); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.red; ctx.font = '600 10px Archivo, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(L(lang, 'línea de conteo', 'count line'), lineX, 18);
    });
    const onResize = () => { size = hidpi(canvas, 270); };
    window.addEventListener('resize', onResize);
    return () => { stop(); window.removeEventListener('resize', onResize); };
  }

  /* =====================================================================
     Plataforma de eventos · playground de la API REST
     ===================================================================== */
  function arch(root, lang) {
    const nodes = [
      { id: 'fe', t: 'React 19 + Tailwind v4', s: 'Vite, SPA' },
      { id: 'guard', t: 'JWT Guard', s: L(lang, 'auth + roles', 'auth + roles') },
      { id: 'api', t: 'NestJS', s: 'controllers, services' },
      { id: 'orm', t: 'TypeORM', s: 'entities, repos' },
      { id: 'db', t: 'PostgreSQL', s: 'eventos_db' }
    ];
    const box = el(`<div class="demo">
      <div class="flow">${nodes.map((n, i) => `${i ? '<span class="link"></span>' : ''}<div class="node" data-n="${n.id}"><b>${n.t}</b><small>${n.s}</small></div>`).join('')}</div>
      <div class="demo-ctrl">
        <span>${L(lang, 'Sesión', 'Session')}:</span>
        <span class="row"><button class="mini on" data-role="none">${L(lang, 'Anónimo', 'Anonymous')}</button><button class="mini" data-role="participant">participant</button><button class="mini" data-role="admin">admin</button></span>
      </div>
      <div class="demo-ctrl" data-o="eps"></div>
      <pre class="api-log" data-o="log"></pre>
    </div>`);
    root.appendChild(box);
    const eps = [
      { m: 'GET', p: '/events', auth: 0 },
      { m: 'POST', p: '/auth/login', auth: 0 },
      { m: 'POST', p: '/registrations', auth: 1 },
      { m: 'GET', p: '/registrations/me', auth: 1 },
      { m: 'POST', p: '/events', auth: 2 },
      { m: 'GET', p: '/registrations/stats', auth: 2 },
      { m: 'PATCH', p: '/registrations/:id/attendance', auth: 2 }
    ];
    let role = 'none', timers = [];
    const log = box.querySelector('[data-o=log]');
    box.querySelector('[data-o=eps]').innerHTML = eps.map((e, i) => `<button class="mini ep" data-i="${i}"><b class="m-${e.m}">${e.m}</b> ${e.p}</button>`).join('');
    box.querySelectorAll('[data-role]').forEach(b => b.addEventListener('click', () => {
      role = b.dataset.role; box.querySelectorAll('[data-role]').forEach(x => x.classList.toggle('on', x === b));
    }));
    const light = (ids) => box.querySelectorAll('.node').forEach(x => x.classList.toggle('on', ids.includes(x.dataset.n)));
    const bodies = {
      '/events': '[{ "id": 1, "title": "Seminario de IA", "date": "2026-08-15", "capacity": 50 }, …]',
      '/auth/login': '{ "access_token": "eyJhbGciOiJIUzI1NiIs…", "role": "' + 'ROLE' + '" }',
      '/registrations': '{ "id": 87, "eventId": 1, "status": "registered" }',
      '/registrations/me': '[{ "eventId": 1, "title": "Seminario de IA" }]',
      '/events#POST': '{ "id": 12, "title": "Taller de ROS 2", "capacity": 30 }',
      '/registrations/stats': '{ "totalRegistrations": 214, "attended": 168 }',
      '/registrations/:id/attendance': '{ "id": 87, "attended": true }'
    };
    box.querySelectorAll('.ep').forEach(b => b.addEventListener('click', () => {
      timers.forEach(clearTimeout); timers = [];
      const e = eps[+b.dataset.i];
      const need = e.auth, have = role === 'none' ? 0 : role === 'participant' ? 1 : 2;
      let status, body, path;
      if (e.p === '/auth/login') {
        if (role === 'none') { status = '401 Unauthorized'; body = L(lang, '{ "message": "Elige participant o admin para iniciar sesión" }', '{ "message": "Pick participant or admin to log in" }'); path = ['fe', 'api', 'orm', 'db']; }
        else { status = '201 Created'; body = bodies['/auth/login'].replace('ROLE', role); path = ['fe', 'api', 'orm', 'db']; }
      } else if (need === 1 && have === 0) { status = '401 Unauthorized'; body = '{ "message": "Unauthorized" }'; path = ['fe', 'guard']; }
      else if (need === 2 && have < 2) { status = have === 0 ? '401 Unauthorized' : '403 Forbidden'; body = have === 0 ? '{ "message": "Unauthorized" }' : '{ "message": "Forbidden resource" }'; path = ['fe', 'guard']; }
      else { status = e.m === 'POST' ? '201 Created' : '200 OK'; body = bodies[e.p === '/events' && e.m === 'POST' ? '/events#POST' : e.p]; path = need ? ['fe', 'guard', 'api', 'orm', 'db'] : ['fe', 'api', 'orm', 'db']; }
      const ok = status.startsWith('2');
      path.forEach((id, i) => timers.push(setTimeout(() => light([id]), i * 230)));
      timers.push(setTimeout(() => {
        light(path);
        log.innerHTML = `<span class="m-${e.m}">${e.m}</span> ${e.p}${need ? `  <span class="dim">Authorization: ${have ? 'Bearer eyJ…' : '—'}</span>` : ''}\n<span class="${ok ? 'ok' : 'err'}">${status}</span>\n${body.replace(/</g, '&lt;')}`;
      }, path.length * 230));
    }));
    log.innerHTML = `<span class="dim">${L(lang, '// Elige un rol y pulsa un endpoint. Los endpoints protegidos pasan por el guard JWT.', '// Pick a role and hit an endpoint. Protected endpoints go through the JWT guard.')}</span>`;
    return () => timers.forEach(clearTimeout);
  }

  /* =====================================================================
     Robot FR5 · puente de seguridad (brazo planar simplificado)
     ===================================================================== */
  function robot(root, lang) {
    const box = el(`<div class="demo">
      <canvas></canvas>
      <div class="demo-ctrl">
        <span class="row"><button class="mini on" data-t="circle">${L(lang, 'Círculo XZ', 'XZ circle')}</button><button class="mini" data-t="square">${L(lang, 'Cuadrado', 'Square')}</button><button class="mini" data-t="home">Home</button></span>
        <span class="row"><button class="mini" data-f="box">${L(lang, 'Falla: fuera de la caja', 'Fault: out of box')}</button><button class="mini" data-f="jump">${L(lang, 'Falla: salto articular', 'Fault: joint jump')}</button></span>
        <label><input type="checkbox" data-c="bridge" checked> ${L(lang, 'Puente de seguridad activo', 'Safety bridge on')}</label>
      </div>
      <pre class="api-log" data-o="log" style="height:96px"></pre>
    </div>`);
    root.appendChild(box);
    const canvas = box.querySelector('canvas');
    let size = hidpi(canvas, 300);
    const L1 = 1.0, L2 = 0.85;
    const BOX = { x0: 0.35, x1: 1.65, z0: -0.35, z1: 1.15 };
    const MAXJ = 0.18;                             // salto articular máximo por comando (rad)
    let q = [1.2, -1.6], mode = 'circle', t = 0, halted = false, fault = null, trail = [];
    const logEl = box.querySelector('[data-o=log]'), lines = [];
    const log = (s, cls = '') => { lines.push(`<span class="${cls}">${s}</span>`); if (lines.length > 5) lines.shift(); logEl.innerHTML = lines.join('\n'); };
    const fk = (a) => { const x1 = L1 * Math.cos(a[0]), z1 = L1 * Math.sin(a[0]); return [[0, 0], [x1, z1], [x1 + L2 * Math.cos(a[0] + a[1]), z1 + L2 * Math.sin(a[0] + a[1])]]; };
    const ik = (x, z) => {
      const c2 = (x * x + z * z - L1 * L1 - L2 * L2) / (2 * L1 * L2);
      if (Math.abs(c2) > 1) return null;
      const q2 = -Math.acos(c2);                   // rama "codo arriba"
      const q1 = Math.atan2(z, x) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
      return [q1, q2];
    };
    const target = (tt) => {
      if (mode === 'circle') return [1.0 + 0.32 * Math.cos(tt), 0.45 + 0.32 * Math.sin(tt)];
      if (mode === 'home') return [0.75, 0.95];
      const u = ((tt / (2 * Math.PI)) % 1) * 4, k = Math.floor(u), f = u - k, s = 0.3;
      const P = [[0.7, 0.15], [0.7 + 2 * s, 0.15], [0.7 + 2 * s, 0.15 + 2 * s], [0.7, 0.15 + 2 * s], [0.7, 0.15]];
      return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f];
    };
    const inBox = (p) => p[0] >= BOX.x0 && p[0] <= BOX.x1 && p[1] >= BOX.z0 && p[1] <= BOX.z1;

    box.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.t; halted = false; trail = []; box.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b));
      log(`ros2 run an5_paths ${mode === 'circle' ? 'circulo_articular' : mode === 'square' ? 'cuadrado_cartesiano' : 'ir_a_home'}`, 'cmd');
    }));
    box.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { fault = b.dataset.f; }));
    log(L(lang, '[an5_puente] listo · límites cargados · caja de seguridad publicada en /an5/caja_seguridad', '[an5_puente] ready · limits loaded · safety box published on /an5/caja_seguridad'), 'ok');

    const stop = loop((dt) => {
      const bridge = box.querySelector('[data-c=bridge]').checked;
      if (!halted) {
        t += dt * 1.3;
        let p = target(t), cmd = ik(p[0], p[1]);
        if (fault === 'box') { p = [1.75, 0.2]; cmd = ik(p[0], p[1]); }
        if (fault === 'jump') { cmd = [q[0] + 0.9, q[1] - 0.7]; }
        if (cmd) {
          const jump = Math.max(Math.abs(cmd[0] - q[0]), Math.abs(cmd[1] - q[1]));
          const tip = fk(cmd)[2];
          let reason = null;
          if (!inBox(tip)) reason = L(lang, 'TCP fuera de la caja de trabajo', 'TCP outside work box');
          else if (jump > MAXJ && mode !== 'home' && fault) reason = L(lang, `salto articular ${jump.toFixed(2)} rad > ${MAXJ}`, `joint jump ${jump.toFixed(2)} rad > ${MAXJ}`);
          if (reason && bridge) {
            halted = true;
            log(`[an5_puente] ✕ ${L(lang, 'RECHAZADO', 'REJECTED')}: ${reason}`, 'err');
            log('[an5_puente] → StopMotion()', 'err');
          } else {
            if (reason && !bridge) log(`⚠ ${L(lang, 'sin puente: comando enviado directo al robot', 'no bridge: command sent straight to the robot')} (${reason})`, 'err');
            const k = mode === 'home' ? Math.min(1, dt * 3) : 1;
            q = [q[0] + (cmd[0] - q[0]) * k, q[1] + (cmd[1] - q[1]) * k];
          }
        }
        fault = null;
      }
      const P = fk(q); trail.push(P[2]); if (trail.length > 160) trail.shift();
      // dibujo
      const { ctx, w, h } = size; ctx.clearRect(0, 0, w, h); gridLines(ctx, w, h, 30);
      const sc = Math.min(w / 2.6, h / 1.9), ox = w * 0.2, oz = h * 0.8;
      const X = (p) => ox + p[0] * sc, Z = (p) => oz - p[1] * sc;
      ctx.setLineDash([6, 5]); ctx.strokeStyle = halted ? C.red : 'rgba(180,105,14,.7)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(X([BOX.x0, 0]), Z([0, BOX.z1]), (BOX.x1 - BOX.x0) * sc, (BOX.z1 - BOX.z0) * sc); ctx.setLineDash([]);
      ctx.fillStyle = C.ink3; ctx.font = '500 10px Archivo, system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(L(lang, 'caja de seguridad', 'safety box'), X([BOX.x0, 0]) + 6, Z([0, BOX.z1]) + 14);
      ctx.fillText('X →', w - 40, oz + 16); ctx.fillText('Z ↑', 8, 16);
      ctx.strokeStyle = 'rgba(36,64,184,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); trail.forEach((p, i) => i ? ctx.lineTo(X(p), Z(p)) : ctx.moveTo(X(p), Z(p))); ctx.stroke();
      ctx.fillStyle = '#5D6670'; ctx.fillRect(ox - 34, oz, 68, 16);
      ctx.lineCap = 'round';
      [[0, 1, 16], [1, 2, 12]].forEach(([a, b, lw]) => { ctx.strokeStyle = '#5D6670'; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(X(P[a]), Z(P[a])); ctx.lineTo(X(P[b]), Z(P[b])); ctx.stroke(); ctx.strokeStyle = '#E9ECE6'; ctx.lineWidth = lw - 8; ctx.stroke(); });
      [P[0], P[1]].forEach(p => { ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(X(p), Z(p), 8, 0, 7); ctx.fill(); });
      ctx.fillStyle = halted ? C.red : C.green; ctx.beginPath(); ctx.arc(X(P[2]), Z(P[2]), 6, 0, 7); ctx.fill();
      ctx.fillStyle = C.ink2; ctx.textAlign = 'right';
      ctx.fillText(`q1 ${(q[0] * 180 / Math.PI).toFixed(1)}°  q2 ${(q[1] * 180 / Math.PI).toFixed(1)}°  ${halted ? 'STOP' : 'RUN'}`, w - 10, 16);
    });
    const onResize = () => { size = hidpi(canvas, 300); };
    window.addEventListener('resize', onResize);
    return () => { stop(); window.removeEventListener('resize', onResize); };
  }

  /* =====================================================================
     ICD Soil · anomalías y calidad del dato
     ===================================================================== */
  function icd(root, lang) {
    const REG = ['Cauca', 'Valle', 'Nariño', 'Huila', 'Antioquia', 'Meta'];
    const box = el(`<div class="demo">
      <canvas></canvas>
      <div class="demo-ctrl">
        <span class="row">${['pH', 'MO %', 'P ppm'].map((v, i) => `<button class="mini ${i ? '' : 'on'}" data-v="${i}">${v}</button>`).join('')}</span>
        <label>${L(lang, 'Umbral (k·MAD)', 'Threshold (k·MAD)')} <input type="range" min="2" max="6" step="0.1" value="3.5" data-r="k"><b data-o="k"></b></label>
        <button class="mini" data-a="new">${L(lang, 'Nuevos datos', 'New data')}</button>
      </div>
      <div class="kpis" data-o="kpis"></div>
    </div>`);
    root.appendChild(box);
    const canvas = box.querySelector('canvas');
    let size = hidpi(canvas, 300), v = 0, data;
    const VARS = [{ m: 5.6, s: 0.6, lo: 3, hi: 9 }, { m: 4.5, s: 1.6, lo: 0, hi: 15 }, { m: 22, s: 9, lo: 0, hi: 90 }];
    const rn = () => { let u = 0, w = 0; while (!u) u = Math.random(); while (!w) w = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); };
    function gen() {
      data = VARS.map((V) => REG.map((r, ri) => {
        const bad = 0.02 + Math.random() * 0.12, miss = Math.random() * 0.18;
        return Array.from({ length: 70 }, () => {
          if (Math.random() < miss) return null;
          let x = V.m + rn() * V.s * (0.8 + ri * 0.05);
          if (Math.random() < bad) x = V.m + (Math.random() < .5 ? -1 : 1) * V.s * (4 + Math.random() * 5);
          return Math.max(V.lo, Math.min(V.hi, x));
        });
      }));
    }
    const median = (a) => { const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
    function draw() {
      const k = +box.querySelector('[data-r=k]').value; box.querySelector('[data-o=k]').textContent = k.toFixed(1);
      const V = VARS[v], groups = data[v];
      const all = groups.flat().filter(x => x !== null), med = median(all), mad = median(all.map(x => Math.abs(x - med))) * 1.4826;
      const { ctx, w, h } = size; ctx.clearRect(0, 0, w, h); gridLines(ctx, w, h, 30);
      const l = 90, r = w - 70, top = 20, bot = h - 26;
      const X = (x) => l + ((x - V.lo) / (V.hi - V.lo)) * (r - l), rowH = (bot - top) / REG.length;
      ctx.fillStyle = 'rgba(36,64,184,.06)'; ctx.fillRect(X(med - k * mad), top, X(med + k * mad) - X(med - k * mad), bot - top);
      ctx.strokeStyle = 'rgba(36,64,184,.5)'; ctx.setLineDash([4, 4]); [med - k * mad, med + k * mad].forEach(x => { ctx.beginPath(); ctx.moveTo(X(x), top); ctx.lineTo(X(x), bot); ctx.stroke(); }); ctx.setLineDash([]);
      const scores = [];
      groups.forEach((g, ri) => {
        const y0 = top + ri * rowH + rowH / 2;
        ctx.fillStyle = C.ink2; ctx.font = '500 11px Archivo, system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(REG[ri], l - 10, y0);
        let n = 0, an = 0;
        g.forEach((x, i) => {
          if (x === null) return; n++;
          const out = Math.abs(x - med) > k * mad; if (out) an++;
          const jy = y0 + (((i * 37) % 17) - 8) * (rowH / 24);
          ctx.fillStyle = out ? C.red : 'rgba(93,102,112,.45)'; ctx.beginPath(); ctx.arc(X(x), jy, out ? 3.4 : 2.4, 0, 7); ctx.fill();
        });
        const comp = n / g.length, val = 1 - an / Math.max(1, n), score = 0.5 * comp + 0.5 * val;
        scores.push(score);
        const col = score > 0.9 ? C.green : score > 0.8 ? C.amber : C.red;
        ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.font = '600 12px Archivo, system-ui, sans-serif'; ctx.fillText(score.toFixed(2), r + 12, y0);
      });
      ctx.fillStyle = C.ink3; ctx.font = '500 10px Archivo, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(L(lang, 'ICD', 'ICD'), r + 30, 14);
      for (let i = 0; i <= 4; i++) { const x = V.lo + (V.hi - V.lo) * i / 4; ctx.fillText(x.toFixed(v === 2 ? 0 : 1), X(x), h - 8); }
      const best = scores.indexOf(Math.max(...scores)), worst = scores.indexOf(Math.min(...scores));
      box.querySelector('[data-o=kpis]').innerHTML =
        `<div class="kpi teal"><b>${REG[best]} · ${scores[best].toFixed(2)}</b>${L(lang, 'mejor ICD', 'best ICD')}</div>` +
        `<div class="kpi red"><b>${REG[worst]} · ${scores[worst].toFixed(2)}</b>${L(lang, 'peor ICD', 'worst ICD')}</div>` +
        `<div class="kpi"><b>ICD = ½·${L(lang, 'completitud', 'completeness')} + ½·${L(lang, 'validez', 'validity')}</b>${L(lang, 'fórmula simplificada de la demo', 'simplified demo formula')}</div>`;
    }
    box.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { v = +b.dataset.v; box.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b)); draw(); }));
    box.querySelector('[data-r=k]').addEventListener('input', draw);
    box.querySelector('[data-a=new]').addEventListener('click', () => { gen(); draw(); });
    const onResize = () => { size = hidpi(canvas, 300); draw(); };
    window.addEventListener('resize', onResize);
    gen(); draw();
    return () => window.removeEventListener('resize', onResize);
  }

  /* =====================================================================
     EduControl · condición de carrera vs SELECT … FOR UPDATE
     ===================================================================== */
  function race(root, lang) {
    const box = el(`<div class="demo">
      <div class="demo-ctrl">
        <label><input type="checkbox" data-c="lock" checked> <b>SELECT … FOR UPDATE</b></label>
        <button class="mini on" data-a="run">${L(lang, 'Cobrar al mismo tiempo', 'Charge simultaneously')}</button>
      </div>
      <div class="race">
        <div class="lane"><h5>${L(lang, 'Tesorero A · paga $300.000', 'Treasurer A · pays $300,000')}</h5><ol data-o="a"></ol></div>
        <div class="lane db"><h5>${L(lang, 'Obligación #42 · valor $400.000', 'Obligation #42 · total $400,000')}</h5><div class="saldo" data-o="saldo">$400.000</div><small data-o="lockst"></small></div>
        <div class="lane"><h5>${L(lang, 'Tesorero B · paga $250.000', 'Treasurer B · pays $250,000')}</h5><ol data-o="b"></ol></div>
      </div>
      <div class="arch-info" data-o="res">${L(lang, 'Pulsa el botón para lanzar dos transacciones concurrentes.', 'Press the button to launch two concurrent transactions.')}</div>
    </div>`);
    root.appendChild(box);
    let timers = [];
    const fmt = (n) => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('es-CO');
    function run() {
      timers.forEach(clearTimeout); timers = [];
      const lock = box.querySelector('[data-c=lock]').checked;
      const A = box.querySelector('[data-o=a]'), B = box.querySelector('[data-o=b]'), S = box.querySelector('[data-o=saldo]'), LS = box.querySelector('[data-o=lockst]'), R = box.querySelector('[data-o=res]');
      A.innerHTML = B.innerHTML = ''; S.textContent = fmt(400000); S.className = 'saldo'; LS.textContent = ''; R.textContent = '…';
      let saldo = 400000;
      const add = (ol, txt, cls = '') => { const li = document.createElement('li'); li.className = cls; li.innerHTML = txt; ol.appendChild(li); };
      const steps = lock ? [
        [A, 'BEGIN'], [B, 'BEGIN'],
        [A, 'SELECT … FOR UPDATE → <b>$400.000</b>', '', () => LS.textContent = L(lang, '🔒 fila bloqueada por A', '🔒 row locked by A')],
        [B, L(lang, 'SELECT … FOR UPDATE → <i>esperando el bloqueo…</i>', 'SELECT … FOR UPDATE → <i>waiting for lock…</i>'), 'wait'],
        [A, '300.000 ≤ 400.000 ✓ INSERT pago', 'ok', () => { saldo -= 300000; S.textContent = fmt(saldo); }],
        [A, 'COMMIT', 'ok', () => LS.textContent = L(lang, '🔓 bloqueo liberado', '🔓 lock released')],
        [B, L(lang, '… lee saldo → <b>$100.000</b>', '… reads balance → <b>$100,000</b>')],
        [B, L(lang, '250.000 > 100.000 ✕ pago rechazado', '250,000 > 100,000 ✕ payment rejected'), 'err'],
        [B, 'ROLLBACK', 'err']
      ] : [
        [A, 'BEGIN'], [B, 'BEGIN'],
        [A, 'SELECT saldo → <b>$400.000</b>'], [B, 'SELECT saldo → <b>$400.000</b>'],
        [A, '300.000 ≤ 400.000 ✓ INSERT pago', 'ok', () => { saldo -= 300000; S.textContent = fmt(saldo); }],
        [B, L(lang, '250.000 ≤ 400.000 ✓ INSERT pago (dato viejo)', '250,000 ≤ 400,000 ✓ INSERT payment (stale read)'), 'warn', () => { saldo -= 250000; S.textContent = fmt(saldo); S.className = 'saldo bad'; }],
        [A, 'COMMIT', 'ok'], [B, 'COMMIT', 'warn']
      ];
      steps.forEach(([ol, txt, cls, fx], i) => timers.push(setTimeout(() => { add(ol, txt, cls); fx && fx(); }, 450 * (i + 1))));
      timers.push(setTimeout(() => {
        R.innerHTML = lock
          ? `<span style="color:${C.teal}">✓ ${L(lang, 'Saldo final $100.000: nunca se cobra de más. Así lo implementa EduControl.', 'Final balance $100,000: never overcharged. This is how EduControl does it.')}</span>`
          : `<span style="color:${C.red}">✕ ${L(lang, 'Saldo final -$150.000: se cobraron $550.000 sobre una deuda de $400.000.', 'Final balance -$150,000: $550,000 charged on a $400,000 debt.')}</span>`;
      }, 450 * (steps.length + 1)));
    }
    box.querySelector('[data-a=run]').addEventListener('click', run);
    return () => timers.forEach(clearTimeout);
  }

  /* =====================================================================
     Kafka + Spark Structured Streaming · ventanas de 5 minutos
     ===================================================================== */
  function stream(root, lang) {
    const TOLLS = ['Pubenza', 'Tunía', 'Villa Rica', 'Cencar', 'Mediacanoa'];
    const COL = [C.amber, C.teal, C.green, C.violet, C.red];
    const box = el(`<div class="demo">
      <canvas></canvas>
      <div class="demo-ctrl">
        <label>${L(lang, 'Mensajes/s', 'Msgs/s')} <input type="range" min="2" max="30" value="12" data-r="rate"><b data-o="rate"></b></label>
        <button class="mini" data-a="pause">${L(lang, 'Pausar', 'Pause')}</button>
      </div>
      <div class="kpis" data-o="kpis"></div>
    </div>`);
    root.appendChild(box);
    const canvas = box.querySelector('canvas');
    let size = hidpi(canvas, 300), msgs = [], acc = 0, clock = 0, paused = false, sent = 0;
    const WIN = 5;                                    // 5 "minutos" = 5 s de simulación
    let cur = new Array(TOLLS.length).fill(0), closed = [];
    box.querySelector('[data-a=pause]').addEventListener('click', (e) => { paused = !paused; e.target.textContent = paused ? L(lang, 'Reanudar', 'Resume') : L(lang, 'Pausar', 'Pause'); });
    const stop = loop((dt) => {
      const rate = +box.querySelector('[data-r=rate]').value; box.querySelector('[data-o=rate]').textContent = rate;
      const { ctx, w, h } = size;
      const xP = 70, xK0 = w * 0.3, xK1 = w * 0.52, xS = w * 0.6;
      if (!paused) {
        clock += dt; acc += dt * rate;
        while (acc >= 1) { acc -= 1; const t = Math.floor(Math.random() * TOLLS.length); msgs.push({ t, n: 5 + Math.floor(Math.random() * 40), x: xP, y: 60 + Math.random() * 120, ph: 0 }); sent++; }
        msgs.forEach(m => { m.x += dt * (m.x < xK1 ? 260 : 340); });
        msgs = msgs.filter(m => { if (m.x >= xS) { cur[m.t] += m.n; return false; } return true; });
        if (clock >= WIN) { clock -= WIN; closed.unshift(cur); if (closed.length > 3) closed.pop(); cur = new Array(TOLLS.length).fill(0); }
      }
      ctx.clearRect(0, 0, w, h); gridLines(ctx, w, h, 30);
      ctx.font = '600 11px Archivo, system-ui, sans-serif'; ctx.textAlign = 'center';
      const boxN = (x, y, bw, bh, t1, t2, col) => { ctx.strokeStyle = col; ctx.fillStyle = '#FFFFFF'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, bw, bh, 8) : ctx.rect(x, y, bw, bh); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText(t1, x + bw / 2, y + 18); ctx.fillStyle = C.ink3; ctx.font = '500 10px Archivo, system-ui, sans-serif'; ctx.fillText(t2, x + bw / 2, y + 32); ctx.font = '600 11px Archivo, system-ui, sans-serif'; };
      boxN(10, 90, 110, 44, 'Producer', 'kafka-python', C.ink3);
      boxN(xK0, 60, xK1 - xK0, 110, 'Kafka', 'trafico_vehicular', C.amber);
      // particiones
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = C.grid2; ctx.strokeRect(xK0 + 10, 108 + i * 18, xK1 - xK0 - 20, 12); }
      msgs.forEach(m => { ctx.fillStyle = COL[m.t]; ctx.fillRect(m.x - 4, m.x < xK0 ? m.y : Math.min(160, Math.max(110, m.y)), 8, 8); });
      // Spark: ventana actual
      const bx = xS + 10, bw = w - bx - 12;
      ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText(L(lang, 'Spark · ventana actual', 'Spark · current window'), bx, 22);
      ctx.fillStyle = C.ink3; ctx.font = '500 10px Archivo, system-ui, sans-serif';
      ctx.fillText(`window(5 min) · ${Math.floor(clock)}:${String(Math.floor((clock % 1) * 60)).padStart(2, '0')}`, bx, 38);
      ctx.fillStyle = C.grid2; ctx.fillRect(bx, 44, bw, 4); ctx.fillStyle = C.amber; ctx.fillRect(bx, 44, bw * (clock / WIN), 4);
      const mx = Math.max(60, ...cur, ...closed.flat());
      TOLLS.forEach((name, i) => {
        const y = 62 + i * 28;
        ctx.fillStyle = C.ink2; ctx.fillText(name, bx, y + 10);
        const barX = bx + 86, barW = bw - 130;
        ctx.fillStyle = '#E9ECE6'; ctx.fillRect(barX, y, barW, 14);
        ctx.fillStyle = COL[i]; ctx.fillRect(barX, y, barW * (cur[i] / mx), 14);
        ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.fillText(cur[i], bx + bw, y + 11); ctx.textAlign = 'left';
      });
      // ventanas cerradas
      ctx.fillStyle = C.ink3; ctx.fillText(L(lang, 'ventanas cerradas (total vehículos)', 'closed windows (total vehicles)'), 10, h - 66);
      closed.forEach((c, j) => {
        const tot = c.reduce((a, b) => a + b, 0), x0 = 10 + j * 120;
        let xx = x0; c.forEach((n, i) => { const ww = (n / Math.max(1, tot)) * 100; ctx.fillStyle = COL[i]; ctx.fillRect(xx, h - 54, ww, 14); xx += ww; });
        ctx.fillStyle = C.ink2; ctx.fillText(`t-${j + 1} · ${tot}`, x0, h - 26);
      });
      box.querySelector('[data-o=kpis]').innerHTML = `<div class="kpi amber"><b>${sent}</b>${L(lang, 'mensajes publicados', 'messages published')}</div><div class="kpi teal"><b>${closed.length ? closed[0].reduce((a, b) => a + b, 0) : '—'}</b>${L(lang, 'vehículos, última ventana', 'vehicles, last window')}</div>`;
    });
    const onResize = () => { size = hidpi(canvas, 300); };
    window.addEventListener('resize', onResize);
    return () => { stop(); window.removeEventListener('resize', onResize); };
  }

  /* =====================================================================
     OdontoCitas · máquina de estados de la cita
     ===================================================================== */
  function fsm(root, lang) {
    const S = {
      Pendiente: { x: 70, y: 70, en: 'Pending' }, Confirmada: { x: 250, y: 70, en: 'Confirmed' }, EnAtencion: { x: 430, y: 70, en: 'In care' },
      Atendida: { x: 610, y: 70, en: 'Attended' }, Cancelada: { x: 160, y: 200, en: 'Cancelled' }, NoAsistio: { x: 430, y: 200, en: 'No-show' }
    };
    const T = { Pendiente: ['Confirmada', 'Cancelada'], Confirmada: ['EnAtencion', 'Cancelada', 'NoAsistio'], EnAtencion: ['Atendida'], Atendida: [], Cancelada: [], NoAsistio: [] };
    const lbl = (k) => lang === 'en' ? S[k].en : (k === 'EnAtencion' ? 'En atención' : k === 'NoAsistio' ? 'No asistió' : k);
    const box = el(`<div class="demo">
      <svg viewBox="0 0 690 250" class="ladder"></svg>
      <div class="demo-ctrl"><span><b>CIT-2026-0416</b> · Dra. Valeria Mosquera · 10:30</span><span class="row" data-o="btns"></span><button class="mini" data-a="reset">${L(lang, 'Nueva cita', 'New appointment')}</button></div>
      <div class="arch-info" data-o="hist"></div>
    </div>`);
    root.appendChild(box);
    const svg = box.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
    let cur = 'Pendiente', hist = [];
    function render() {
      let html = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#A3AAA1"/></marker><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2440B8"/></marker></defs>`;
      Object.entries(T).forEach(([a, bs]) => bs.forEach(b => {
        const A = S[a], B = S[b], active = a === cur;
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
        html += `<line x1="${A.x + ux * 62}" y1="${A.y + uy * 24}" x2="${B.x - ux * 62}" y2="${B.y - uy * 24}" stroke="${active ? '#2440B8' : '#C9CEC6'}" stroke-width="${active ? 2.5 : 1.5}" marker-end="url(#${active ? 'ar2' : 'ar'})"/>`;
      }));
      Object.keys(S).forEach(k => {
        const s = S[k], on = k === cur, done = hist.includes(k), term = !T[k].length;
        html += `<rect x="${s.x - 62}" y="${s.y - 22}" width="124" height="44" rx="${term ? 22 : 9}" fill="${on ? 'rgba(36,64,184,.08)' : '#FFFFFF'}" stroke="${on ? '#2440B8' : done ? '#1E7F57' : '#C9CEC6'}" stroke-width="2"/>`;
        html += `<text x="${s.x}" y="${s.y + 4}" text-anchor="middle" fill="${on ? '#2440B8' : '#1C2024'}" style="font:600 12px Archivo, system-ui, sans-serif">${lbl(k)}</text>`;
      });
      svg.innerHTML = html;
      box.querySelector('[data-o=btns]').innerHTML = T[cur].length
        ? T[cur].map(n => `<button class="mini" data-to="${n}">→ ${lbl(n)}</button>`).join('')
        : `<span style="color:${C.ink3}">${L(lang, 'Estado final', 'Final state')}</span>`;
      box.querySelectorAll('[data-to]').forEach(b => b.addEventListener('click', () => { hist.push(cur); cur = b.dataset.to; render(); }));
      box.querySelector('[data-o=hist]').innerHTML = [...hist, cur].map(lbl).join(' → ') +
        (cur === 'Cancelada' ? ` <span style="color:${C.teal}">· ${L(lang, 'la franja vuelve a quedar libre', 'the slot is freed again')}</span>` : '');
    }
    box.querySelector('[data-a=reset]').addEventListener('click', () => { cur = 'Pendiente'; hist = []; render(); });
    render();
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

  window.DEMOS = { tracking, arch, robot, icd, race, stream, fsm, pos };
  window.heroPID = heroPID;
})();
