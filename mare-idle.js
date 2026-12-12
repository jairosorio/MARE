/* Sin movimiento: cuando nadie toca la app por un rato, Peter se despide en video y la app vuelve a la entrada (logo de MARE).
   Si la persona toca la pantalla mientras Peter se despide, la despedida se corta y sigue en la conversación. */
(() => {
  'use strict';
  const ESPERA = 30000; /* 30 s sin tocar nada ni conversar */
  const $ = id => document.getElementById(id);
  const scr = $('screen');
  let tIdle = null, despidiendo = false;

  const panelAbierto = () => ['buzon-apps', 'pagos-app', 'mare-chat'].some(id => {
    const h = $(id); const p = h && h.shadowRoot && h.shadowRoot.querySelector('.pan');
    return p && !p.hidden;
  });
  const ocupado = () => !scr || !!$('intro') || ['talking', 'listening', 'thinking', 'shop-open'].some(c => scr.classList.contains(c)) ||
    panelAbierto() || document.hidden || !!document.getElementById('wa-cot') ||
    (window.mareClips && window.mareClips.tocando()) ||
    (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.value);

  const despedir = () => {
    if (ocupado()) { armar(); return; }
    despidiendo = true;
    const fin = () => { despidiendo = false; armar(); };
    if (window.mareDespedida) window.mareDespedida().then(fin, fin);
    else { const r = $('replay'); if (r) r.click(); fin(); }
  };
  const armar = () => { clearTimeout(tIdle); tIdle = setTimeout(despedir, ESPERA); };
  const actividad = () => {
    if (despidiendo && window.mareCancelarDespedida) window.mareCancelarDespedida();
    armar();
  };
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'input'].forEach(ev => addEventListener(ev, actividad, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', actividad);
  armar();
})();
