/* Sin movimiento: cuando nadie toca la app por un rato, Peter se despide en video y la app vuelve a la entrada (logo de MARE).
   Si la persona toca la pantalla mientras Peter se despide, la despedida se corta y sigue en la conversación. */
(() => {
  'use strict';
  const ESPERA = 7500; /* 7,5 s desde que Peter termina de hablar y nadie toca la app */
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

  /* Se revisa cada medio segundo: mientras Peter habla, escucha o hay un panel abierto, el reloj vuelve a cero,
     así la espera se cuenta desde que termina el último diálogo y no se suma a lo que dura el clip. */
  let ultimo = Date.now();
  const revisar = () => {
    if (despidiendo) return;
    if (ocupado()) { ultimo = Date.now(); return; }
    if (Date.now() - ultimo < ESPERA) return;
    despidiendo = true;
    const fin = () => { despidiendo = false; ultimo = Date.now(); };
    if (window.mareDespedida) window.mareDespedida().then(fin, fin);
    else { const r = $('replay'); if (r) r.click(); fin(); }
  };
  const armar = () => { ultimo = Date.now(); };
  clearInterval(tIdle); tIdle = setInterval(revisar, 500);
  const actividad = () => {
    if (despidiendo && window.mareCancelarDespedida) window.mareCancelarDespedida();
    armar();
  };
  ['pointerdown', 'keydown', 'touchstart', 'wheel', 'input'].forEach(ev => addEventListener(ev, actividad, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', actividad);
  armar();
})();
