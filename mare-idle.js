/* Sin movimiento: Peter muestra sus fotos de gestos una vez y la app vuelve a la entrada (logo de MARE). */
(() => {
  'use strict';
  const ESPERA = 15000, PASO = 1800; /* mismo tiempo en las tres apps: 15 s quieta + 8 gestos x 1,8 s = unos 30 s hasta volver al logo */
  const FOTOS = ['c-sonrisa', 'c-saludo', 'c-hablando', 'c-pensando', 'c-confirma', 'c-ofrece', 'c-brazos', 'c-escucha'];
  const css = document.createElement('style');
  css.textContent = `
.mi-rot{position:absolute;inset:0;z-index:2;pointer-events:none}
.mi-rot img{position:absolute;inset:0;width:100%;height:100%;display:block;max-width:none;opacity:0;transition:opacity .45s ease}
.mi-rot img.on{opacity:1}
.head.mi-hide{opacity:0;transition:opacity .45s ease}
@media (prefers-reduced-motion:reduce){.mi-rot img,.head.mi-hide{transition:none}}`;
  document.head.appendChild(css);
  FOTOS.forEach(n => { const i = new Image(); i.src = 'peter/' + n + '.webp'; });

  const $ = id => document.getElementById(id);
  const scr = $('screen');
  let tIdle = null, tPaso = null, activo = false, capa = null;

  const panelAbierto = () => ['buzon-apps', 'pagos-app', 'mare-chat'].some(id => {
    const h = $(id); const p = h && h.shadowRoot && h.shadowRoot.querySelector('.pan');
    return p && !p.hidden;
  });
  const ocupado = () => !scr || !!$('intro') || ['talking', 'listening', 'shop-open'].some(c => scr.classList.contains(c)) ||
    panelAbierto() || document.hidden ||
    (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.value);

  const limpiar = () => {
    const head = $('head'); if (head) head.classList.remove('mi-hide');
    if (capa) { const c = capa; capa = null; c.querySelectorAll('img').forEach(i => i.classList.remove('on')); setTimeout(() => c.remove(), 500); }
  };
  const parar = () => { clearTimeout(tPaso); if (activo) { activo = false; limpiar(); } };
  const mostrar = n => {
    const pic = scr.querySelector('.pic'); if (!pic) return;
    if (!capa) { capa = document.createElement('div'); capa.className = 'mi-rot'; capa.setAttribute('aria-hidden', 'true'); pic.appendChild(capa); }
    const img = document.createElement('img'); img.alt = ''; img.src = 'peter/' + n + '.webp';
    capa.appendChild(img);
    const prev = [...capa.querySelectorAll('img.on')];
    const go = () => { requestAnimationFrame(() => { img.classList.add('on'); prev.forEach(p => { p.classList.remove('on'); setTimeout(() => p.remove(), 500); }); }); };
    if (img.complete) go(); else img.onload = go;
    const head = $('head'); if (head) head.classList.add('mi-hide');
  };
  const paso = i => {
    if (ocupado()) { parar(); armar(); return; }
    activo = true;
    if (i < FOTOS.length) { mostrar(FOTOS[i]); tPaso = setTimeout(() => paso(i + 1), PASO); return; }
    activo = false; limpiar();
    const r = $('replay'); if (r) r.click();
    armar();
  };
  const armar = () => { clearTimeout(tIdle); tIdle = setTimeout(() => { if (ocupado()) armar(); else paso(0); }, ESPERA); };
  const actividad = () => { parar(); armar(); };
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'input'].forEach(ev => addEventListener(ev, actividad, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', actividad);
  armar();
})();
