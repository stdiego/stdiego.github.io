/* =========================================================================
   Lógica principal del portafolio
   ========================================================================= */
(function () {
  'use strict';
  const S = window.SITE, I = window.I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(pointer: fine)').matches;

  let lang = (() => { try { return localStorage.getItem('lang') || (navigator.language || 'es').slice(0, 2); } catch { return 'es'; } })();
  if (!I[lang]) lang = 'es';
  const t = (k) => I[lang][k] ?? I.es[k] ?? k;
  const tx = (o) => (o && typeof o === 'object' && !Array.isArray(o)) ? (o[lang] ?? o.es) : o;
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  /* ---------------- Toast ---------------- */
  let toastT;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2000);
  }

  /* ---------------- i18n ---------------- */
  function applyI18n() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.innerHTML = v; });
    $('#paletteInput').placeholder = t('palette.ph');
  }

  /* ---------------- Rotator ---------------- */
  let rotT;
  function rotator() {
    clearTimeout(rotT);
    const el = $('#rotator'); let wi = 0, ci = 0, del = false;
    const tick = () => {
      const words = t('hero.rotate'), w = words[wi % words.length];
      if (REDUCED) { el.textContent = w; wi++; rotT = setTimeout(tick, 2600); return; }
      ci += del ? -1 : 1; el.textContent = w.slice(0, ci);
      let d = del ? 28 : 55;
      if (!del && ci === w.length) { del = true; d = 1700; }
      else if (del && ci === 0) { del = false; wi++; d = 300; }
      rotT = setTimeout(tick, d);
    };
    tick();
  }

  /* ---------------- Card mini-visual ---------------- */
  function cardViz(id) {
    const W = 400, H = 84; let p = '';
    const pts = (f, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const x = (i / n) * W; return `${x.toFixed(1)},${f(i / n).toFixed(1)}`; }).join(' ');
    switch (id) {
      case 'mpc':
        for (let k = 0; k < 5; k++) p += `<polyline fill="none" stroke="rgba(255,93,93,.4)" stroke-width="1.2" points="${pts(x => 14 + 60 * (1 - Math.exp(-x * (2 + k * .9))))}"/>`;
        p += `<polyline fill="none" stroke="#3ee6c1" stroke-width="2" points="${pts(x => 14 + 60 * (1 - Math.exp(-x * 3.6)))}"/>`;
        break;
      case 'inverter': {
        let d = 'M0 42'; const N = 60;
        for (let i = 0; i < N; i++) { const x0 = (i / N) * W, duty = .5 + .45 * Math.sin((i / N) * Math.PI * 2), x1 = x0 + duty * (W / N); d += ` L${x0} 20 L${x1} 20 L${x1} 64 L${x0 + W / N} 64`; }
        p = `<path d="${d}" fill="none" stroke="rgba(90,169,255,.5)" stroke-width="1"/><polyline fill="none" stroke="#3ee6c1" stroke-width="2.2" points="${pts(x => 42 - 22 * Math.sin(x * Math.PI * 2))}"/>`;
        break; }
      case 'vision':
        p = [[40, 'f5c22e'], [150, '7bc043'], [270, 'd9cf3c']].map(([x, c], i) => `<rect x="${x}" y="${18 + i * 6}" width="64" height="40" rx="3" fill="none" stroke="#${c}" stroke-width="2"/><rect x="${x}" y="${6 + i * 6}" width="40" height="12" fill="#${c}"/><text x="${x + 3}" y="${15 + i * 6}" font-size="9" font-family="IBM Plex Mono" fill="#111">#${12 + i}</text>`).join('') +
          `<line x1="340" y1="4" x2="340" y2="80" stroke="#ff5d5d" stroke-dasharray="5 4" stroke-width="2"/>`;
        break;
      case 'network': {
        const n = [[30, 42], [120, 16], [120, 68], [210, 42], [300, 16], [300, 68], [380, 42]];
        const e = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];
        const path = [[0, 1], [1, 3], [3, 5], [5, 6]];
        p = e.map(([a, b]) => { const on = path.some(([x, y]) => x === a && y === b); return `<line x1="${n[a][0]}" y1="${n[a][1]}" x2="${n[b][0]}" y2="${n[b][1]}" stroke="${on ? '#3ee6c1' : '#2b3a44'}" stroke-width="${on ? 2.5 : 1.5}"/>`; }).join('') +
          n.map(([x, y]) => `<rect x="${x - 9}" y="${y - 7}" width="18" height="14" rx="3" fill="#11171c" stroke="#6b7a85"/>`).join('');
        break; }
      case 'plc':
        p = `<line x1="8" y1="8" x2="8" y2="76" stroke="#6b7a85" stroke-width="3"/><line x1="392" y1="8" x2="392" y2="76" stroke="#6b7a85" stroke-width="3"/>
          <path d="M8 34 H90 M110 34 H200 M220 34 H300 M330 34 H392" stroke="#3ee6c1" stroke-width="2.5" fill="none"/>
          <path d="M90 20 V48 M110 20 V48 M200 20 V48 M220 20 V48 M196 50 L224 18" stroke="#e8eef2" stroke-width="2.5" fill="none"/>
          <path d="M308 20 A16 16 0 0 0 308 48 M322 20 A16 16 0 0 1 322 48" stroke="#3ee6c1" stroke-width="2.5" fill="none"/>
          <text x="40" y="70" font-size="10" font-family="IBM Plex Mono" fill="#6b7a85">01 06 20 01 01 C2 ·· CRC</text>`;
        break;
      case 'ar-game':
        p = `<line x1="200" y1="42" x2="140" y2="18" stroke="#6b7a85" stroke-width="4"/><line x1="200" y1="42" x2="262" y2="20" stroke="#6b7a85" stroke-width="4"/><line x1="200" y1="42" x2="160" y2="72" stroke="#6b7a85" stroke-width="4"/><line x1="200" y1="42" x2="248" y2="70" stroke="#6b7a85" stroke-width="3"/>
          <circle cx="140" cy="18" r="11" fill="#ff5d5d"/><circle cx="262" cy="20" r="12" fill="#5aa9ff"/><circle cx="160" cy="72" r="11" fill="#8c9aa5"/><circle cx="248" cy="70" r="7" fill="#e8eef2"/><circle cx="200" cy="42" r="13" fill="#ffb547"/>
          <line x1="320" y1="6" x2="320" y2="78" stroke="#2b3a44" stroke-dasharray="3 4"/>`;
        break;
      default: {
        const items = id === 'event' ? ['React', 'NestJS', 'PostgreSQL'] : id === 'nexora' ? ['KMP', 'Android', 'SwiftUI'] : ['LoRaWAN', 'Server', 'LSTM'];
        p = items.map((s, i) => `<rect x="${12 + i * 132}" y="24" width="112" height="36" rx="7" fill="#0a0d10" stroke="${i === 1 ? '#ffb547' : '#2b3a44'}"/><text x="${68 + i * 132}" y="46" text-anchor="middle" font-size="12" font-family="IBM Plex Mono" fill="#a9b6bf">${s}</text>`).join('') +
          `<path d="M124 42 H144 M256 42 H276" stroke="#3ee6c1" stroke-width="2"/>`;
      }
    }
    return `<svg class="viz" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${p}</svg>`;
  }

  /* ---------------- Projects ---------------- */
  let domainFilter = 'all', skillFilter = null;
  const projectSkillMatch = (p, skill) => {
    const parts = norm(skill).split(/\s*\/\s*/);
    return p.stack.some(s => { const ns = norm(s); return parts.some(x => ns === x || ns.includes(x) || x.includes(ns)); });
  };

  function renderFilters() {
    $('#filters').innerHTML = S.domains.map(d => {
      const n = d.id === 'all' ? S.projects.length : S.projects.filter(p => p.domains.includes(d.id)).length;
      return `<button type="button" role="tab" class="chip ${d.id === domainFilter ? 'on' : ''}" data-d="${d.id}" aria-selected="${d.id === domainFilter}">${d[lang]}<span class="n">${n}</span></button>`;
    }).join('');
    $$('#filters .chip').forEach(b => b.addEventListener('click', () => { domainFilter = b.dataset.d; skillFilter = null; renderFilters(); applyProjectFilter(); }));
  }

  function renderProjects() {
    $('#projectGrid').innerHTML = S.projects.map((p, i) => `
      <button type="button" class="card ${p.featured ? 'big' : ''} reveal" data-id="${p.id}" style="transition-delay:${(i % 3) * 60}ms">
        <div class="card-top"><span class="code">${p.code}</span><span class="kind">${tx(p.kind)}</span></div>
        <h3>${tx(p.title)}</h3>
        <p>${tx(p.summary)}</p>
        ${cardViz(p.id)}
        <div class="chips">${p.stack.slice(0, 5).map(s => `<span class="pill">${s}</span>`).join('')}</div>
        <div class="open"><span>${t('work.open')}</span><span class="arr">→</span></div>
      </button>`).join('');
    $$('#projectGrid .card').forEach(c => {
      c.addEventListener('click', () => openCase(c.dataset.id));
      c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); });
    });
    observeReveal();
    applyProjectFilter();
  }

  function applyProjectFilter() {
    let shown = 0;
    $$('#projectGrid .card').forEach(c => {
      const p = S.projects.find(x => x.id === c.dataset.id);
      const ok = skillFilter ? projectSkillMatch(p, skillFilter) : (domainFilter === 'all' || p.domains.includes(domainFilter));
      c.classList.toggle('hide', !ok); if (ok) shown++;
      $$('.pill', c).forEach(pl => pl.classList.toggle('hit', !!skillFilter && projectSkillMatch({ stack: [pl.textContent] }, skillFilter)));
    });
    $('#projectGrid').classList.toggle('filtered', !!skillFilter || domainFilter !== 'all');
    $('#projectsEmpty').hidden = shown > 0;
    const sf = $('#skillFilter');
    sf.hidden = !skillFilter;
    if (skillFilter) {
      sf.innerHTML = `<span>${t('work.filtered')} <b>${skillFilter}</b> · ${shown}</span><button type="button" class="mini">${t('work.clear')} ✕</button>`;
      $('button', sf).addEventListener('click', () => { skillFilter = null; domainFilter = 'all'; renderFilters(); applyProjectFilter(); });
    }
  }

  /* ---------------- Skills ---------------- */
  function renderSkills() {
    $('#skillsGrid').innerHTML = S.skills.map((g, i) => `
      <div class="skill reveal" style="transition-delay:${(i % 3) * 70}ms">
        <div class="skill-h"><span class="skill-ico">${g.icon}</span><h3>${g[lang]}</h3></div>
        <div class="skill-items">${g.items.map(s => {
          const n = S.projects.filter(p => projectSkillMatch(p, s)).length;
          return n ? `<button type="button" data-skill="${s}">${s}<sup>${n}</sup></button>` : `<span>${s}</span>`;
        }).join('')}</div>
      </div>`).join('');
    $$('[data-skill]').forEach(b => b.addEventListener('click', () => {
      skillFilter = b.dataset.skill; domainFilter = 'all';
      renderFilters(); $$('#filters .chip').forEach(c => c.classList.remove('on'));
      applyProjectFilter();
      $('#work').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    }));
    observeReveal();
  }

  /* ---------------- Timeline + certs ---------------- */
  let pathFilter = 'all';
  function renderPath() {
    $('#timeline').innerHTML = S.timeline.map(e => `
      <li class="tl ${e.type} reveal ${pathFilter !== 'all' && pathFilter !== e.type ? 'hide' : ''}">
        <span class="when">${tx(e.when)}</span>
        <div><h3>${tx(e.title)}</h3><div class="org">${e.org}</div><p>${tx(e.text)}</p></div>
      </li>`).join('');
    $('#certs').innerHTML = S.certs.map(c => `<div class="cert reveal"><span class="ct">${c.tag}</span><div><b>${c[lang]}</b><small>${c.sub}</small></div></div>`).join('');
    observeReveal();
  }
  $$('#pathTabs button').forEach(b => b.addEventListener('click', () => {
    pathFilter = b.dataset.path; $$('#pathTabs button').forEach(x => x.classList.toggle('on', x === b));
    $$('#timeline .tl').forEach((li, i) => li.classList.toggle('hide', pathFilter !== 'all' && S.timeline[i].type !== pathFilter));
  }));

  /* ---------------- Case drawer ---------------- */
  let currentCase = null, cleanupDemo = null, lastFocus = null;
  function openCase(id) {
    const idx = S.projects.findIndex(p => p.id === id); if (idx < 0) return;
    const p = S.projects[idx]; currentCase = id;
    if (cleanupDemo) { cleanupDemo(); cleanupDemo = null; }
    if (!$('#drawer').classList.contains('open')) lastFocus = document.activeElement;
    $('#caseCode').textContent = `${p.code} · ${String(idx + 1).padStart(2, '0')}/${String(S.projects.length).padStart(2, '0')}`;
    $('#caseBody').innerHTML = `
      <p class="case-kind">${tx(p.kind)}</p>
      <h2 class="case-title" id="caseTitle">${tx(p.title)}</h2>
      <p class="case-summary">${tx(p.summary)}</p>
      ${p.demo ? `<div class="demo-box"><div class="panel-head"><span class="tag">▶ ${t('case.demo')}</span><span class="panel-leds"><i></i><i></i><i class="on"></i></span></div><div id="demoMount"></div>${p.demoNote ? `<p class="demo-note">${tx(p.demoNote)}</p>` : ''}</div>` : ''}
      <div class="case-grid">
        <section><h4>${t('case.problem')}</h4><p>${tx(p.problem)}</p></section>
        <section><h4>${t('case.outcome')}</h4><p>${tx(p.outcome)}</p></section>
        <section class="case-approach"><h4>${t('case.approach')}</h4><ul>${tx(p.approach).map(a => `<li>${a}</li>`).join('')}</ul></section>
      </div>
      <div class="case-stack"><h4>${t('case.stack')}</h4><div class="chips">${p.stack.map(s => `<span class="pill">${s}</span>`).join('')}</div></div>`;
    const d = $('#drawer'); d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
    $('.drawer-body').scrollTop = 0;
    // montar la demo cuando el panel ya tiene ancho
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const m = $('#demoMount'); if (m && window.DEMOS[p.demo]) cleanupDemo = window.DEMOS[p.demo](m, lang);
    }));
    try { history.replaceState(null, '', '#p/' + id); } catch {}
    setTimeout(() => $('#caseNext').focus({ preventScroll: true }), 60);
  }
  function closeCase() {
    if (cleanupDemo) { cleanupDemo(); cleanupDemo = null; }
    const d = $('#drawer'); d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock');
    currentCase = null;
    try { history.replaceState(null, '', location.pathname); } catch {}
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  const stepCase = (dir) => {
    const i = S.projects.findIndex(p => p.id === currentCase);
    openCase(S.projects[(i + dir + S.projects.length) % S.projects.length].id);
  };
  $$('#drawer [data-close]').forEach(b => b.addEventListener('click', closeCase));
  $('#casePrev').addEventListener('click', () => stepCase(-1));
  $('#caseNext').addEventListener('click', () => stepCase(1));

  /* ---------------- Command palette ---------------- */
  let palItems = [], palSel = 0;
  function commands() {
    const sec = [['work', 'nav.work'], ['skills', 'nav.skills'], ['path', 'nav.path'], ['contact', 'nav.contact']];
    return [
      ...S.projects.map(p => ({ label: tx(p.title), hint: t('palette.open') + ' · ' + p.code, run: () => openCase(p.id) })),
      ...sec.map(([id, k]) => ({ label: t(k), hint: t('palette.go'), run: () => $('#' + id).scrollIntoView({ behavior: 'smooth' }) })),
      { label: t('hero.cta2'), hint: t('palette.act'), run: () => window.open(S.contact.cv, '_blank') },
      { label: t('contact.copy'), hint: t('palette.act'), run: copyMail },
      { label: lang === 'es' ? 'Switch to English' : 'Cambiar a español', hint: t('palette.act'), run: toggleLang },
      { label: 'LinkedIn', hint: '↗', run: () => window.open(S.contact.linkedin, '_blank') },
      { label: 'GitHub', hint: '↗', run: () => window.open(S.contact.github, '_blank') },
      { label: lang === 'es' ? 'Abrir terminal' : 'Open terminal', hint: t('palette.act'), run: () => { $('#contact').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#termInput').focus({ preventScroll: true }), 600); } }
    ];
  }
  function renderPalette() {
    const q = norm($('#paletteInput').value.trim());
    palItems = commands().filter(c => !q || norm(c.label + ' ' + c.hint).includes(q) || q.split(' ').every(w => norm(c.label + ' ' + c.hint).includes(w)));
    palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    $('#paletteList').innerHTML = palItems.map((c, i) => `<li role="option" class="${i === palSel ? 'sel' : ''}" data-i="${i}" aria-selected="${i === palSel}"><span>${c.label}</span><small>${c.hint}</small></li>`).join('')
      || `<li><small>—</small></li>`;
    $$('#paletteList li[data-i]').forEach(li => {
      li.addEventListener('click', () => runPal(+li.dataset.i));
      li.addEventListener('mousemove', () => { if (palSel !== +li.dataset.i) { palSel = +li.dataset.i; $$('#paletteList li').forEach((x, j) => x.classList.toggle('sel', j === palSel)); } });
    });
  }
  function openPalette() {
    const p = $('#palette'); p.classList.add('open'); p.setAttribute('aria-hidden', 'false');
    $('#paletteInput').value = ''; palSel = 0; renderPalette(); setTimeout(() => $('#paletteInput').focus(), 30);
  }
  function closePalette() { const p = $('#palette'); p.classList.remove('open'); p.setAttribute('aria-hidden', 'true'); }
  function runPal(i) { const c = palItems[i]; closePalette(); if (c) setTimeout(c.run, 80); }
  $('#openPalette').addEventListener('click', openPalette);
  $$('[data-pclose]').forEach(b => b.addEventListener('click', closePalette));
  $('#paletteInput').addEventListener('input', () => { palSel = 0; renderPalette(); });
  $('#paletteInput').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); palSel = (palSel + 1) % Math.max(1, palItems.length); renderPalette(); scrollSel(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel - 1 + palItems.length) % Math.max(1, palItems.length); renderPalette(); scrollSel(); }
    if (e.key === 'Enter') { e.preventDefault(); runPal(palSel); }
  });
  const scrollSel = () => { const s = $('#paletteList .sel'); if (s) s.scrollIntoView({ block: 'nearest' }); };

  /* ---------------- Global keys ---------------- */
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#palette').classList.contains('open') ? closePalette() : openPalette(); return; }
    if (e.key === 'Escape') { if ($('#palette').classList.contains('open')) closePalette(); else if (currentCase) closeCase(); }
    if (currentCase && !$('#palette').classList.contains('open') && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      if (e.key === 'ArrowRight') stepCase(1);
      if (e.key === 'ArrowLeft') stepCase(-1);
    }
    if (currentCase && e.key === 'Tab') {   // trampa de foco en el panel
      const f = $$('.drawer-panel button, .drawer-panel input, .drawer-panel [tabindex="0"], .drawer-panel a').filter(x => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------------- Terminal ---------------- */
  const out = $('#termOut');
  const print = (html, cls = '') => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };
  const hist = []; let hi = 0;
  const termCmds = {
    help: () => [
      '<b>whoami</b>      ' + (lang === 'es' ? 'quién soy' : 'who I am'),
      '<b>projects</b>    ' + (lang === 'es' ? 'lista de proyectos' : 'project list'),
      '<b>open</b> &lt;n&gt;    ' + (lang === 'es' ? 'abre el proyecto n' : 'open project n'),
      '<b>skills</b>      ' + (lang === 'es' ? 'stack técnico' : 'tech stack'),
      '<b>contact</b>     ' + (lang === 'es' ? 'datos de contacto' : 'contact details'),
      '<b>cv</b>          ' + (lang === 'es' ? 'descarga el CV' : 'download CV'),
      '<b>lang</b> es|en  ' + (lang === 'es' ? 'cambia idioma' : 'switch language'),
      '<b>modbus</b> &lt;hz&gt; ' + (lang === 'es' ? 'trama RTU de referencia para un variador' : 'RTU reference frame for a drive'),
      '<b>clear</b>       ' + (lang === 'es' ? 'limpia la pantalla' : 'clear screen')
    ].join('<br>'),
    whoami: () => lang === 'es'
      ? 'Diego Fernando Tulcán Silva — Ingeniería en Automática Industrial (Unicauca, último semestre) + Ingeniería de Sistemas (USC). Docente de Tecnología y Robótica en Popayán.'
      : 'Diego Fernando Tulcán Silva — Industrial Automation Engineering (Unicauca, final semester) + Systems Engineering (USC). Technology & Robotics teacher in Popayán.',
    projects: () => S.projects.map((p, i) => `<b>${String(i + 1).padStart(2, ' ')}</b>  ${p.code.padEnd(9, ' ')} ${tx(p.title)}`).join('<br>'),
    ls: () => termCmds.projects(),
    open: (a) => { const n = parseInt(a, 10); const p = S.projects[n - 1] || S.projects.find(x => x.id === a || norm(x.code) === norm(a || '')); if (!p) return ['<span class="err">usage: open 1-' + S.projects.length + '</span>']; openCase(p.id); return `<span class="ok">→ ${tx(p.title)}</span>`; },
    skills: () => S.skills.map(g => `<b>${g[lang]}</b>: ${g.items.join(', ')}`).join('<br>'),
    contact: () => `email   <a href="mailto:${S.contact.email}">${S.contact.email}</a><br>tel     ${S.contact.phone}<br>linkedin <a href="${S.contact.linkedin}" target="_blank" rel="noopener">/in/diegotulcan</a><br>github  <a href="${S.contact.github}" target="_blank" rel="noopener">@stdiego</a>`,
    cv: () => { window.open(S.contact.cv, '_blank'); return '<span class="ok">↓ CV_Diego_Tulcan_ATS_2026.pdf</span>'; },
    lang: (a) => { if (a && a !== lang && I[a]) toggleLang(); return `<span class="ok">${t('lang.switched')}</span>`; },
    modbus: (a) => {
      const hz = Math.max(0, Math.min(400, parseFloat(a) || 50)); const v = Math.round(hz * 10);
      const pdu = [1, 6, 0x20, 0x01, v >> 8, v & 255]; let c = 0xFFFF;
      pdu.forEach(b => { c ^= b; for (let i = 0; i < 8; i++) c = c & 1 ? (c >>> 1) ^ 0xA001 : c >>> 1; });
      return `<span class="ok">${pdu.concat([c & 255, c >> 8]).map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')}</span>  ← ${hz} Hz`;
    },
    sudo: () => '<span class="err">' + (lang === 'es' ? 'Permiso denegado. Pero puedes contratarme 😉' : 'Permission denied. But you can hire me 😉') + '</span>',
    clear: () => { out.innerHTML = ''; return null; }
  };
  function termWelcome() {
    out.innerHTML = '';
    print(`<span class="ok">diego-os v2.0</span> — ${lang === 'es' ? 'portafolio interactivo' : 'interactive portfolio'}`);
    print(t('term.welcome'));
  }
  $('#termForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('#termInput'), raw = inp.value.trim(); inp.value = '';
    if (!raw) return;
    hist.push(raw); hi = hist.length;
    print(raw.replace(/</g, '&lt;'), 'cmd');
    const [cmd, ...args] = raw.split(/\s+/);
    const fn = termCmds[cmd.toLowerCase()];
    if (!fn) { print(`<span class="err">${cmd.replace(/</g, '&lt;')}: ${lang === 'es' ? 'comando no encontrado. Prueba' : 'command not found. Try'} <b>help</b></span>`); return; }
    const r = fn(args.join(' '));
    if (r) print(Array.isArray(r) ? r.join('<br>') : r);
  });
  $('#termInput').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); hi = Math.max(0, hi - 1); e.target.value = hist[hi]; }
    if (e.key === 'ArrowDown' && hist.length) { e.preventDefault(); hi = Math.min(hist.length, hi + 1); e.target.value = hist[hi] || ''; }
    if (e.key === 'Tab') { e.preventDefault(); const v = e.target.value; const m = Object.keys(termCmds).filter(k => k.startsWith(v)); if (m.length === 1) e.target.value = m[0] + ' '; }
  });
  $('#terminal').addEventListener('click', (e) => { if (e.target.tagName !== 'A') $('#termInput').focus({ preventScroll: true }); });

  /* ---------------- Copy email ---------------- */
  function copyMail() {
    const done = () => toast(t('contact.copied') + ' ✓');
    if (navigator.clipboard) navigator.clipboard.writeText(S.contact.email).then(done, () => location.href = 'mailto:' + S.contact.email);
    else location.href = 'mailto:' + S.contact.email;
  }
  $('#copyMail').addEventListener('click', copyMail);

  /* ---------------- Language toggle ---------------- */
  function toggleLang() {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('lang', lang); } catch {}
    renderAll(); termWelcome(); toast(t('lang.switched'));
    if (currentCase) openCase(currentCase);
  }
  $('#langToggle').addEventListener('click', toggleLang);

  /* ---------------- Reveal on scroll ---------------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((ents) => {
    ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  function observeReveal() { $$('.reveal:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in')); }

  /* ---------------- Counters ---------------- */
  const cio = new IntersectionObserver((ents) => {
    ents.forEach(e => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      REDUCED ? el.textContent = to : requestAnimationFrame(step);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------------- Nav: active section + progress ---------------- */
  const secs = ['work', 'skills', 'path', 'contact'].map(id => $('#' + id));
  function onScroll() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    $('#nav').classList.toggle('scrolled', y > 20);
    $('#progress').style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    let cur = null; secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
    $$('.nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------------- Cursor glow + magnetic buttons ---------------- */
  if (FINE && !REDUCED) {
    const g = $('.cursor-glow');
    window.addEventListener('pointermove', (e) => { g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; }, { passive: true });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .25}px)`; });
      b.addEventListener('pointerleave', () => b.style.transform = '');
    });
  } else $('.cursor-glow').style.display = 'none';

  /* ---------------- Background: red de instrumentos ---------------- */
  (function bg() {
    const cv = $('#bg'), ctx = cv.getContext('2d');
    let w, h, nodes = [], pulses = [], mouse = { x: -999, y: -999 };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / 26000));
      nodes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12, k: Math.random() < .14 }));
    };
    resize(); addEventListener('resize', resize);
    addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    const LINK = 150;
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) { n.x += n.vx; n.y += n.vy; if (n.x < 0 || n.x > w) n.vx *= -1; if (n.y < 0 || n.y > h) n.vy *= -1; }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          const md = Math.hypot((a.x + b.x) / 2 - mouse.x, (a.y + b.y) / 2 - mouse.y);
          const near = md < 180 ? (1 - md / 180) : 0;
          ctx.strokeStyle = `rgba(${near ? '255,181,71' : '120,150,170'},${(1 - d / LINK) * (0.1 + near * .35)})`;
          ctx.lineWidth = 1;
          // trazo ortogonal tipo diagrama P&ID
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          if (!REDUCED && Math.random() < 0.0009) pulses.push({ a, b, t: 0 });
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = n.k ? 'rgba(255,181,71,.55)' : 'rgba(150,175,190,.35)';
        if (n.k) { ctx.strokeStyle = 'rgba(255,181,71,.35)'; ctx.beginPath(); ctx.arc(n.x, n.y, 6, 0, 7); ctx.stroke(); }
        ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
      }
      pulses = pulses.filter(p => p.t <= 1);
      for (const p of pulses) {
        p.t += 0.012;
        const mid = Math.abs(p.b.x - p.a.x) / (Math.abs(p.b.x - p.a.x) + Math.abs(p.b.y - p.a.y) || 1);
        const x = p.t < mid ? p.a.x + (p.b.x - p.a.x) * (p.t / mid) : p.b.x;
        const y = p.t < mid ? p.a.y : p.a.y + (p.b.y - p.a.y) * ((p.t - mid) / (1 - mid || 1));
        ctx.fillStyle = 'rgba(62,230,193,.9)'; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill();
      }
      if (!REDUCED) requestAnimationFrame(frame);
    };
    frame();
  })();

  /* ---------------- Render ---------------- */
  function renderAll() {
    applyI18n(); rotator(); renderFilters(); renderProjects(); renderSkills(); renderPath();
  }
  renderAll();
  termWelcome();
  window.heroPID($('#loopPanel'));
  observeReveal();

  // Enlace directo a un proyecto: /#p/mpc
  const m = location.hash.match(/^#p\/([\w-]+)/);
  if (m) setTimeout(() => openCase(m[1]), 300);

  console.log('%c¡Hola! 👋  Si estás revisando el código, hablemos: tdiego@unicauca.edu.co', 'color:#ffb547;font:600 13px monospace');
})();
