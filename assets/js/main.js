/* =========================================================================
   Lógica del sitio: idioma, proyectos (pestañas, panel de detalle),
   herramientas, línea de tiempo
   ========================================================================= */
(function () {
  'use strict';
  const S = window.SITE, I = window.I18N;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lang = (() => { try { return localStorage.getItem('lang') || ((navigator.language || 'es').startsWith('es') ? 'es' : 'en'); } catch { return 'es'; } })();
  if (!I[lang]) lang = 'es';
  const t = (k) => I[lang][k] ?? I.es[k] ?? k;
  const tx = (o) => (o && typeof o === 'object' && !Array.isArray(o)) ? (o[lang] ?? o.es) : o;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let toastT;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800);
  }
  function applyI18n() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  }

  /* ---------------------------------------------------------------------
     Ilustraciones técnicas de cada proyecto (SVG 480 × 270)
     --------------------------------------------------------------------- */
  const INK = '#1C2024', MUTED = '#6E7780', RULE = '#C9CEC6', COB = '#2440B8', RED = '#C53A2A', GRN = '#1E7F57', OCH = '#B4690E';
  const F = 'font-family="Archivo, system-ui, sans-serif"';
  const gridBg = (step = 20) => {
    let g = '';
    for (let x = step; x < 480; x += step) g += `<line x1="${x}" y1="0" x2="${x}" y2="270" stroke="${x % (step * 5) === 0 ? '#DADED6' : '#ECEEE9'}"/>`;
    for (let y = step; y < 270; y += step) g += `<line x1="0" y1="${y}" x2="480" y2="${y}" stroke="${y % (step * 5) === 0 ? '#DADED6' : '#ECEEE9'}"/>`;
    return g;
  };
  function art(id) {
    let p = '';
    switch (id) {
      case 'robot': {
        let c = ''; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2; c += `${(330 + 62 * Math.cos(a)).toFixed(1)},${(118 + 62 * Math.sin(a)).toFixed(1)} `; }
        p = gridBg() + `<rect x="236" y="34" width="198" height="176" fill="rgba(180,105,14,.05)" stroke="${OCH}" stroke-dasharray="7 5" stroke-width="1.5"/>
          <text x="244" y="52" ${F} font-size="12" fill="${OCH}">caja de seguridad</text>
          <polyline points="${c}" fill="none" stroke="${COB}" stroke-width="2.5"/>
          <rect x="66" y="222" width="96" height="18" fill="${INK}"/>
          <line x1="114" y1="222" x2="190" y2="96" stroke="#5D6670" stroke-width="22" stroke-linecap="round"/><line x1="114" y1="222" x2="190" y2="96" stroke="#E9ECE6" stroke-width="10" stroke-linecap="round"/>
          <line x1="190" y1="96" x2="330" y2="56" stroke="#5D6670" stroke-width="16" stroke-linecap="round"/><line x1="190" y1="96" x2="330" y2="56" stroke="#E9ECE6" stroke-width="6" stroke-linecap="round"/>
          <circle cx="114" cy="222" r="11" fill="${OCH}"/><circle cx="190" cy="96" r="10" fill="${OCH}"/><circle cx="330" cy="56" r="8" fill="${GRN}"/>
          <text x="20" y="28" ${F} font-size="13" fill="${MUTED}">Z</text><text x="456" y="256" ${F} font-size="13" fill="${MUTED}">X</text>`;
        break; }
      case 'vision': {
        p = `<rect width="480" height="270" fill="#2E3338"/>`;
        for (let x = -20; x < 500; x += 34) p += `<line x1="${x}" y1="20" x2="${x - 22}" y2="250" stroke="#3B4147" stroke-width="2"/>`;
        const B = [[70, 96, '#8cc63f', 'freshunripe 0.91', 7], [196, 170, '#f5c22e', 'ripe 0.88', 8], [300, 84, '#c7862f', 'overripe 0.79', 9]];
        B.forEach(([x, y, c, l, id]) => {
          p += `<g transform="rotate(-24 ${x + 50} ${y + 10})"><path d="M${x + 8} ${y} Q${x + 50} ${y + 46} ${x + 94} ${y + 4}" fill="none" stroke="${c}" stroke-width="17" stroke-linecap="round"/><path d="M${x + 94} ${y + 4} l8 -6" stroke="#4a3a20" stroke-width="6" stroke-linecap="round"/></g>`;
          p += `<rect x="${x - 6}" y="${y - 22}" width="112" height="62" fill="none" stroke="${c}" stroke-width="2.5"/>`;
          p += `<rect x="${x - 6}" y="${y - 40}" width="${l.length * 6.6 + 30}" height="18" fill="${c}"/><text x="${x}" y="${y - 27}" ${F} font-size="12" font-weight="600" fill="#111">#${id} ${l}</text>`;
        });
        p += `<polyline points="10,140 60,126 120,112" fill="none" stroke="#8cc63f" stroke-width="2" opacity=".7"/>`;
        p += `<line x1="410" y1="12" x2="410" y2="258" stroke="${RED}" stroke-width="3" stroke-dasharray="10 7"/>`;
        p += `<rect x="420" y="24" width="52" height="48" fill="#fff"/><text x="446" y="46" text-anchor="middle" ${F} font-size="20" font-weight="800" fill="${INK}">23</text><text x="446" y="63" text-anchor="middle" ${F} font-size="10" fill="${MUTED}">contados</text>`;
        break; }
      case 'event':
        p = `<rect width="480" height="270" fill="#F3F4F0"/>
          <rect x="24" y="30" width="220" height="210" fill="#fff" stroke="${RULE}"/><rect x="24" y="30" width="220" height="24" fill="${INK}"/>
          <circle cx="38" cy="42" r="4" fill="#fff" opacity=".5"/><circle cx="52" cy="42" r="4" fill="#fff" opacity=".5"/>
          ${[0, 1, 2, 3].map(i => `<rect x="40" y="${70 + i * 40}" width="188" height="30" fill="${i === 1 ? 'rgba(36,64,184,.08)' : '#F7F8F5'}" stroke="${i === 1 ? COB : RULE}"/>
            <rect x="48" y="${78 + i * 40}" width="${[90, 120, 70, 104][i]}" height="6" fill="${INK}"/><rect x="48" y="${89 + i * 40}" width="60" height="5" fill="${RULE}"/>
            <rect x="${190}" y="${77 + i * 40}" width="30" height="16" rx="2" fill="${i === 1 ? COB : '#fff'}" stroke="${COB}"/>`).join('')}
          <path d="M252 135 H292" stroke="${INK}" stroke-width="2" marker-end="url(#a1)"/>
          <defs><marker id="a1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker></defs>
          <rect x="298" y="70" width="80" height="130" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <text x="338" y="94" text-anchor="middle" ${F} font-size="13" font-weight="700" fill="${INK}">NestJS</text>
          ${['auth', 'events', 'regs', 'stats'].map((m, i) => `<rect x="308" y="${106 + i * 22}" width="60" height="16" fill="${i === 0 ? 'rgba(36,64,184,.12)' : '#F3F4F0'}"/><text x="338" y="${118 + i * 22}" text-anchor="middle" ${F} font-size="10" fill="${INK}">${m}</text>`).join('')}
          <path d="M378 135 H404" stroke="${INK}" stroke-width="2" marker-end="url(#a1)"/>
          <ellipse cx="438" cy="98" rx="28" ry="9" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M410 98 V170 A28 9 0 0 0 466 170 V98" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <path d="M410 122 A28 9 0 0 0 466 122 M410 146 A28 9 0 0 0 466 146" fill="none" stroke="${RULE}" stroke-width="2"/>
          <text x="438" y="196" text-anchor="middle" ${F} font-size="11" fill="${MUTED}">PostgreSQL</text>`;
        break;
      case 'icd': {
        p = gridBg();
        const R = ['Cauca', 'Valle', 'Nariño', 'Huila', 'Meta'];
        R.forEach((r, i) => {
          const y = 40 + i * 46;
          p += `<text x="16" y="${y + 4}" ${F} font-size="12" fill="${MUTED}">${r}</text>`;
          for (let k = 0; k < 26; k++) { const x = 120 + ((k * 37 + i * 11) % 200) + Math.sin(k + i) * 8; p += `<circle cx="${x.toFixed(1)}" cy="${(y + Math.cos(k * 2.1 + i) * 9).toFixed(1)}" r="3" fill="rgba(93,102,112,.5)"/>`; }
          p += `<circle cx="${[96, 352, 340, 92, 360][i]}" cy="${y + 2}" r="4.5" fill="${RED}"/>`;
          const sc = [0.91, 0.84, 0.93, 0.88, 0.95][i];
          p += `<rect x="388" y="${y - 7}" width="${(sc - 0.7) * 260}" height="14" fill="${sc > 0.9 ? GRN : OCH}"/><text x="470" y="${y + 4}" text-anchor="end" ${F} font-size="12" font-weight="700" fill="${INK}">${sc.toFixed(2)}</text>`;
        });
        p += `<rect x="114" y="20" width="214" height="232" fill="rgba(36,64,184,.05)" stroke="${COB}" stroke-dasharray="4 4"/>`;
        break; }
      case 'educontrol':
        p = `<rect width="480" height="270" fill="#F3F4F0"/>
          <rect x="24" y="40" width="150" height="70" fill="#fff" stroke="${RULE}"/><text x="38" y="66" ${F} font-size="13" font-weight="700" fill="${INK}">Tesorero A</text><text x="38" y="88" ${F} font-size="12" fill="${GRN}">$300.000 ✓</text>
          <rect x="24" y="160" width="150" height="70" fill="#fff" stroke="${RULE}"/><text x="38" y="186" ${F} font-size="13" font-weight="700" fill="${INK}">Tesorero B</text><text x="38" y="208" ${F} font-size="12" fill="${RED}">$250.000 ✕</text>
          <path d="M174 75 C230 75 230 130 280 130" fill="none" stroke="${GRN}" stroke-width="2.5"/>
          <path d="M174 195 C230 195 230 145 280 145" fill="none" stroke="${RED}" stroke-width="2.5" stroke-dasharray="6 5"/>
          <rect x="280" y="92" width="176" height="90" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <rect x="296" y="106" width="22" height="18" rx="2" fill="${OCH}"/><path d="M300 106 V100 A7 7 0 0 1 314 100 V106" fill="none" stroke="${OCH}" stroke-width="3"/>
          <text x="328" y="121" ${F} font-size="13" font-weight="700" fill="${INK}">obligación #42</text>
          <text x="296" y="152" ${F} font-size="12" fill="${MUTED}">saldo</text><text x="296" y="172" ${F} font-size="22" font-weight="800" fill="${INK}">$100.000</text>
          <text x="280" y="222" ${F} font-size="12" fill="${MUTED}">SELECT … FOR UPDATE</text>`;
        break;
      case 'stream': {
        p = gridBg();
        const cols = [OCH, COB, GRN, '#7A57C2', RED];
        p += `<rect x="20" y="104" width="76" height="60" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="58" y="139" text-anchor="middle" ${F} font-size="12" font-weight="700" fill="${INK}">ANI</text>`;
        [[118, 116], [136, 140], [154, 122], [172, 146], [190, 128]].forEach(([x, y], i) => p += `<rect x="${x}" y="${y}" width="10" height="10" fill="${cols[i]}"/>`);
        p += `<rect x="214" y="70" width="110" height="128" fill="#fff" stroke="${INK}" stroke-width="2"/><text x="269" y="92" text-anchor="middle" ${F} font-size="13" font-weight="700" fill="${INK}">Kafka</text>`;
        for (let r = 0; r < 3; r++) { p += `<rect x="226" y="${106 + r * 28}" width="86" height="18" fill="#F3F4F0" stroke="${RULE}"/>`; for (let k = 0; k < 5; k++) p += `<rect x="${230 + k * 16}" y="${110 + r * 28}" width="11" height="10" fill="${cols[(k + r) % 5]}"/>`; }
        p += `<text x="346" y="58" ${F} font-size="12" font-weight="700" fill="${INK}">Spark, ventana 5 min</text>`;
        [92, 60, 120, 40, 78].forEach((v, i) => p += `<rect x="346" y="${74 + i * 34}" width="${v}" height="18" fill="${cols[i]}"/>`);
        break; }
      case 'odonto': {
        p = `<rect width="480" height="270" fill="#F3F4F0"/><defs><marker id="a2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker></defs>`;
        const N = [[70, 90, 'Pendiente'], [190, 90, 'Confirmada'], [310, 90, 'En atención'], [420, 90, 'Atendida'], [130, 200, 'Cancelada'], [310, 200, 'No asistió']];
        [[0, 1], [1, 2], [2, 3], [0, 4], [1, 4], [1, 5]].forEach(([a, b]) => { const A = N[a], B = N[b]; const on = a === 1 && b === 2; p += `<line x1="${A[0] + (B[0] > A[0] ? 46 : 0)}" y1="${A[1] + (B[1] > A[1] ? 18 : 0)}" x2="${B[0] - (B[0] > A[0] && B[1] === A[1] ? 48 : 0)}" y2="${B[1] - (B[1] > A[1] ? 20 : 0)}" stroke="${on ? COB : INK}" stroke-width="${on ? 3 : 1.5}" marker-end="url(#a2)"/>`; });
        N.forEach(([x, y, l], i) => p += `<rect x="${x - 48}" y="${y - 18}" width="96" height="36" rx="${i === 3 || i > 3 ? 18 : 3}" fill="${i === 1 ? COB : '#fff'}" stroke="${i === 1 ? COB : INK}" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" ${F} font-size="12" font-weight="600" fill="${i === 1 ? '#fff' : INK}">${l}</text>`);
        break; }
      case 'nexora': {
        p = `<rect width="480" height="270" fill="#F3F4F0"/>`;
        [['KMP', '#6d4aff', 70], ['Android', GRN, 200], ['SwiftUI', '#0a84ff', 330]].forEach(([n, c, x], i) => {
          const y = 24 + (i === 1 ? -6 : 8);
          p += `<rect x="${x}" y="${y}" width="96" height="${226 - (i === 1 ? -12 : 0)}" rx="16" fill="#2E3338"/><rect x="${x + 6}" y="${y + 8}" width="84" height="${210 - (i === 1 ? -12 : 0)}" rx="11" fill="#fff"/>`;
          p += `<rect x="${x + 14}" y="${y + 18}" width="40" height="12" rx="3" fill="${c}"/><text x="${x + 34}" y="${y + 27}" text-anchor="middle" ${F} font-size="8" font-weight="700" fill="#fff">${n}</text>`;
          for (let k = 0; k < 6; k++) p += `<rect x="${x + 14 + (k % 2) * 36}" y="${y + 40 + Math.floor(k / 2) * 40}" width="32" height="34" rx="5" fill="${['#fde7c7', '#e3eefc', '#fde0e3', '#eef0f3', '#fff3cf', '#e3eefc'][k]}"/>`;
          p += `<rect x="${x + 14}" y="${y + 172}" width="68" height="20" rx="5" fill="${INK}"/>`;
        });
        break; }
    }
    return `<svg viewBox="0 0 480 270" role="img" aria-hidden="true">${p}</svg>`;
  }

  /* ---------------------------------------------------------------------
     Proyectos: pestañas, cuadrícula y panel de detalle
     --------------------------------------------------------------------- */
  let filter = 'all';
  function renderTabs() {
    $('#tabs').innerHTML = S.domains.map(d => {
      const n = d.id === 'all' ? S.projects.length : S.projects.filter(p => p.domains.includes(d.id)).length;
      return `<button type="button" role="tab" aria-selected="${d.id === filter}" data-d="${d.id}">${esc(d[lang])} <span>${n}</span></button>`;
    }).join('');
    $$('#tabs button').forEach(b => b.addEventListener('click', () => { filter = b.dataset.d; renderTabs(); renderProjects(); }));
  }
  function renderProjects() {
    const list = S.projects.filter(p => filter === 'all' || p.domains.includes(filter));
    $('#projectGrid').innerHTML = list.map((p, i) => {
      const big = filter === 'all' && p.featured;
      const repos = p.repos || [p.repo];
      return `
      <article class="work ${big ? 'work-big' : ''} ${big && i % 2 ? 'work-flip' : ''}" id="p-${p.id}">
        <button type="button" class="work-art" data-open="${p.id}" aria-label="${esc(t('case.open'))}: ${esc(tx(p.title))}">${art(p.id)}</button>
        <div class="work-text">
          <p class="work-kind">${esc(tx(p.kind))}</p>
          <h3><button type="button" class="work-title" data-open="${p.id}">${esc(tx(p.title))}</button></h3>
          <p class="work-sum">${esc(tx(p.summary))}</p>
          ${big ? `<p class="work-problem">${esc(tx(p.problem))}</p>` : ''}
          <p class="work-stack">${p.stack.slice(0, big ? 8 : 5).map(esc).join(', ')}</p>
          <div class="work-actions">
            <button type="button" class="btn" data-open="${p.id}">${t('case.open')}</button>
            <a class="btn btn-quiet" href="${S.contact.repoBase}${repos[0]}" target="_blank" rel="noopener">${repos.length > 1 ? 'GitHub (' + repos.length + ' repos)' : t('case.code')}</a>
          </div>
        </div>
      </article>`;
    }).join('');
    $$('#projectGrid [data-open]').forEach(b => b.addEventListener('click', () => openSheet(b.dataset.open)));
  }

  let current = null, cleanup = null, lastFocus = null;
  function openSheet(id) {
    const idx = S.projects.findIndex(p => p.id === id); if (idx < 0) return;
    const p = S.projects[idx], repos = p.repos || [p.repo];
    if (cleanup) { cleanup(); cleanup = null; }
    if (!current) lastFocus = document.activeElement;
    current = id;
    $('#sheetPos').textContent = `${idx + 1} / ${S.projects.length}`;
    $('#sheetBody').innerHTML = `
      <p class="work-kind">${esc(tx(p.kind))}</p>
      <h2 id="sheetTitle">${esc(tx(p.title))}</h2>
      <p class="sheet-sum">${esc(tx(p.summary))}</p>
      <div class="sheet-links">${repos.map(r => `<a class="btn btn-quiet btn-small" href="${S.contact.repoBase}${r}" target="_blank" rel="noopener">github.com/stdiego/${r}</a>`).join('')}</div>
      ${p.demo ? `<div class="demo-frame"><h4>${t('case.demo')}</h4><div class="demo-mount"></div>${p.demoNote ? `<p class="demo-note">${esc(tx(p.demoNote))}</p>` : ''}</div>` : ''}
      <div class="p-cols">
        <section><h4>${t('case.problem')}</h4><p>${esc(tx(p.problem))}</p></section>
        <section><h4>${t('case.outcome')}</h4><p>${esc(tx(p.outcome))}</p></section>
        <section class="p-approach"><h4>${t('case.approach')}</h4><ol>${tx(p.approach).map(a => `<li>${esc(a)}</li>`).join('')}</ol></section>
        <section class="p-approach"><h4>Stack</h4><p>${p.stack.map(esc).join(', ')}</p></section>
      </div>`;
    const sh = $('#sheet'); sh.classList.add('open'); sh.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
    $('.sheet-panel').scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => { const m = $('.demo-mount'); if (m && window.DEMOS[p.demo]) cleanup = window.DEMOS[p.demo](m, lang); }));
    try { history.replaceState(null, '', '#p-' + id); } catch {}
    setTimeout(() => $('#sheetClose').focus({ preventScroll: true }), 50);
  }
  function closeSheet() {
    if (cleanup) { cleanup(); cleanup = null; }
    const sh = $('#sheet'); sh.classList.remove('open'); sh.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock');
    current = null;
    try { history.replaceState(null, '', location.pathname); } catch {}
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  const stepSheet = (d) => { const i = S.projects.findIndex(p => p.id === current); openSheet(S.projects[(i + d + S.projects.length) % S.projects.length].id); };
  $$('#sheet [data-close]').forEach(b => b.addEventListener('click', closeSheet));
  $('#sheetPrev').addEventListener('click', () => stepSheet(-1));
  $('#sheetNext').addEventListener('click', () => stepSheet(1));
  document.addEventListener('keydown', (e) => {
    if (!current) return;
    if (e.key === 'Escape') closeSheet();
    if (!/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { if (e.key === 'ArrowRight') stepSheet(1); if (e.key === 'ArrowLeft') stepSheet(-1); }
    if (e.key === 'Tab') {
      const f = $$('.sheet-panel button, .sheet-panel a, .sheet-panel input, .sheet-panel [tabindex="0"]').filter(x => x.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------------------------------------------------------------------
     Herramientas: tabla por área; en negrita las usadas en proyectos
     --------------------------------------------------------------------- */
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const used = (tool) => { const parts = norm(tool).split(/\s*\/\s*/); return S.projects.some(p => p.stack.some(s => { const n = norm(s); return parts.some(x => n === x || n.includes(x) || x.includes(n)); })); };
  function renderTools() {
    $('#toolsTable').innerHTML = `<tbody>${S.skills.map(g => `<tr><th scope="row">${esc(g[lang])}</th><td>${g.items.map(i => used(i) ? `<strong>${esc(i)}</strong>` : `<span>${esc(i)}</span>`).join('')}</td></tr>`).join('')}</tbody>`;
  }

  /* ---------------------------------------------------------------------
     Línea de tiempo (Gantt) + listas
     --------------------------------------------------------------------- */
  function renderPath() {
    const Y0 = 2016, Y1 = 2027, pct = (y) => ((y - Y0) / (Y1 - Y0)) * 100;
    const now = 2026.95;
    const rows = S.timeline.map(e => {
      const cls = e.type === 'work' ? 'g-work' : 'g-edu';
      const mark = e.ongoing
        ? `<span class="g-dot ${cls}" style="left:${pct(now)}%"></span>`
        : `<span class="g-bar ${cls}" style="left:${pct(e.from)}%;width:${pct(e.to) - pct(e.from)}%"></span>`;
      return `<div class="g-row"><span class="g-label">${esc(tx(e.title))}</span><div class="g-track">${mark}</div></div>`;
    }).join('');
    let ticks = ''; for (let y = Y0; y <= 2026; y++) ticks += `<span style="left:${pct(y)}%">${y}</span>`;
    $('#gantt').innerHTML = `${rows}<div class="g-row g-axis"><span class="g-label"></span><div class="g-track">${ticks}<i class="g-now" style="left:${pct(now)}%" title="${t('gantt.now')}"></i></div></div>`;

    const item = (e) => `<li><span class="when">${esc(tx(e.when))}</span><h4>${esc(tx(e.title))}</h4><div class="org">${esc(e.org)}</div><p>${esc(tx(e.text))}</p></li>`;
    $('#tlWork').innerHTML = S.timeline.filter(e => e.type === 'work').map(item).join('');
    $('#tlEdu').innerHTML = S.timeline.filter(e => e.type === 'edu').map(item).join('');
    $('#certs').innerHTML = S.certs.map(c => `<li><b>${esc(c[lang])}</b><small>${esc(c.sub)}</small></li>`).join('');
  }

  /* ---------- Correo ---------- */
  $('#copyMail').addEventListener('click', () => {
    const done = () => toast(t('contact.copied'));
    if (navigator.clipboard) navigator.clipboard.writeText(S.contact.email).then(done, () => location.href = 'mailto:' + S.contact.email);
    else location.href = 'mailto:' + S.contact.email;
  });

  /* ---------- Idioma ---------- */
  $('#langToggle').addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('lang', lang); } catch {}
    renderAll();
    if (current) openSheet(current);
    toast(t('lang.switched'));
  });

  /* ---------- Barra superior ---------- */
  const secs = ['proyectos', 'herramientas', 'experiencia', 'contacto'].map(id => document.getElementById(id));
  function onScroll() {
    const hero = $('.hero').getBoundingClientRect().bottom;
    $('.top').classList.toggle('solid', hero < 70);
    let cur = null; secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s.id; });
    $$('.top nav a').forEach(a => a.getAttribute('href') === '#' + cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  function renderAll() { applyI18n(); renderTabs(); renderProjects(); renderTools(); renderPath(); }
  renderAll(); onScroll();
  window.heroPID($('#loopPanel'));

  const m = location.hash.match(/^#p-([\w-]+)/);
  if (m && S.projects.some(p => p.id === m[1])) setTimeout(() => openSheet(m[1]), 200);
})();
