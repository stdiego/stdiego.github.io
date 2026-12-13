/* =========================================================================
   Lógica del sitio: idioma, lista de proyectos desplegable, secciones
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

  /* ---------- Aviso breve ---------- */
  let toastT;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 1800);
  }

  /* ---------- Textos ---------- */
  function applyI18n() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => { const v = t(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  }

  /* ---------- Proyectos ---------- */
  const cleanups = {};
  function renderProjects() {
    Object.values(cleanups).forEach(fn => fn && fn());
    $('#projectList').innerHTML = S.projects.map(p => {
      const repos = p.repos || [p.repo];
      return `
      <li class="project" id="p-${p.id}">
        <div class="p-head">
          <h3 class="p-title">${esc(tx(p.title))}</h3>
          <span class="p-kind">${esc(tx(p.kind))}</span>
        </div>
        <p class="p-sum">${esc(tx(p.summary))}</p>
        <p class="p-stack">${p.stack.map(esc).join(', ')}</p>
        <div class="p-actions">
          <button type="button" class="btn p-toggle" aria-expanded="false" aria-controls="d-${p.id}" data-id="${p.id}">${t('case.open')}</button>
          ${repos.length === 1 ? `<a class="btn btn-quiet" href="${S.contact.repoBase}${repos[0]}" target="_blank" rel="noopener">${t('case.code')}</a>` : ''}
        </div>
        <div class="p-detail" id="d-${p.id}" hidden></div>
      </li>`;
    }).join('');
    $$('.p-toggle').forEach(b => b.addEventListener('click', () => toggle(b.dataset.id)));
  }

  function detailHTML(p) {
    const repos = p.repos || [p.repo];
    return `
      ${p.demo ? `<div class="demo-frame"><h4>${t('case.demo')}</h4><div class="demo-mount"></div>${p.demoNote ? `<p class="demo-note">${esc(tx(p.demoNote))}</p>` : ''}</div>` : ''}
      <div class="p-cols">
        <section><h4>${t('case.problem')}</h4><p>${esc(tx(p.problem))}</p></section>
        <section><h4>${t('case.outcome')}</h4><p>${esc(tx(p.outcome))}</p>
          ${repos.length > 1 ? `<div class="p-repos">${repos.map(r => `<a href="${S.contact.repoBase}${r}" target="_blank" rel="noopener">github.com/stdiego/${r}</a>`).join('')}</div>` : ''}
        </section>
        <section class="p-approach"><h4>${t('case.approach')}</h4><ul>${tx(p.approach).map(a => `<li>${esc(a)}</li>`).join('')}</ul></section>
      </div>`;
  }

  function toggle(id, forceOpen) {
    const p = S.projects.find(x => x.id === id); if (!p) return;
    const btn = $(`.p-toggle[data-id="${id}"]`), box = $('#d-' + id);
    const open = forceOpen ?? box.hidden;
    if (!open) {
      if (cleanups[id]) { cleanups[id](); delete cleanups[id]; }
      box.hidden = true; box.innerHTML = '';
      btn.setAttribute('aria-expanded', 'false'); btn.textContent = t('case.open');
      return;
    }
    box.innerHTML = detailHTML(p); box.hidden = false;
    box.classList.remove('opening'); void box.offsetWidth; if (!REDUCED) box.classList.add('opening');
    btn.setAttribute('aria-expanded', 'true'); btn.textContent = t('case.close');
    const mount = $('.demo-mount', box);
    if (mount && window.DEMOS[p.demo]) requestAnimationFrame(() => { cleanups[id] = window.DEMOS[p.demo](mount, lang); });
  }

  /* ---------- Herramientas ---------- */
  function renderSkills() {
    $('#skillsGrid').innerHTML = S.skills.map(g => `
      <div><h3>${esc(g[lang])}</h3><p>${g.items.map(esc).join(', ')}.</p></div>`).join('');
  }

  /* ---------- Experiencia ---------- */
  function renderPath() {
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
    const openIds = $$('.p-toggle[aria-expanded="true"]').map(b => b.dataset.id);
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('lang', lang); } catch {}
    renderAll();
    openIds.forEach(id => toggle(id, true));
    toast(t('lang.switched'));
  });

  /* ---------- Barra superior y sección activa ---------- */
  const secs = ['proyectos', 'herramientas', 'experiencia', 'contacto'].map(id => document.getElementById(id));
  function onScroll() {
    $('.top').classList.toggle('scrolled', window.scrollY > 8);
    let cur = null; secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.35) cur = s.id; });
    $$('.top nav a').forEach(a => a.getAttribute('href') === '#' + cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  function renderAll() { applyI18n(); renderProjects(); renderSkills(); renderPath(); }
  renderAll(); onScroll();
  window.heroPID($('#loopPanel'));

  // Enlace directo a un proyecto: /#p-robot
  const m = location.hash.match(/^#p-([\w-]+)/);
  if (m && S.projects.some(p => p.id === m[1])) { toggle(m[1], true); setTimeout(() => document.getElementById('p-' + m[1]).scrollIntoView(), 50); }
})();
