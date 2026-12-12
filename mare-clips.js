/* Peter en video: los 47 clips de HeyGen y el reposo L-01, recortados (sin fondo) sobre la granja.
   Cada archivo video/XX.mp4 trae el color arriba y la transparencia abajo (720x2560); se dibuja en un
   <canvas> con WebGL, así funciona también en iPhone. Los clips se bajan solo cuando se necesitan.
   Si algo falla (sin WebGL, sin señal, el video no carga a tiempo) la app sigue con la foto y la voz. */
(() => {
  'use strict';
  const TXT = {
    'P-01': '¡Hola! Bienvenido a MARE. Yo soy Peter, técnico multimarcas. Estoy aquí para ayudarle con su equipo de ordeño, su factura o lo que necesite en la finca. Cuénteme, ¿en qué le puedo colaborar?',
    'P-02': '¡Qué bueno verlo de nuevo! ¿Cómo va todo por la finca?',
    'P-03': '¡Buenos días! ¿Cómo amaneció?',
    'P-04': '¡Buenas tardes! ¿En qué le ayudo hoy?',
    'P-05': '¡Buenas noches! Aquí estoy, dígame.',
    'P-06': 'Le puedo ayudar con fallas del equipo de ordeño, mantenimiento, facturas y pagos, repuestos, energía solar y con hablar con alguien del equipo de MARE.',
    'P-07': 'Si tiene las manos ocupadas, toque el micrófono y hábleme. Yo le escucho.',
    'C-01': 'Cuénteme, ¿qué está pasando?',
    'C-02': 'Entendido.',
    'C-03': 'Déjeme revisar un momentico.',
    'C-04': 'Listo, ya le explico.',
    'C-05': '¡Muy buena pregunta!',
    'C-06': '¿Me puede mandar una foto o un video corto del equipo? Así le ayudo mejor.',
    'C-07': '¿Me da un poquito más de detalle? ¿Desde cuándo le pasa?',
    'C-08': 'Vamos paso a paso. Primero...',
    'C-09': '¿Le funcionó?',
    'C-10': '¡Perfecto! Me alegra mucho.',
    'C-11': '¿Le puedo ayudar con algo más?',
    'C-12': 'Con mucho gusto, para eso estamos.',
    'A-01': 'Para eso estoy yo. Dígame qué le está fallando y lo resolvemos juntos.',
    'A-02': 'Un consejo: revise y limpie el equipo después de cada ordeño. La mayoría de las fallas se evitan así.',
    'A-03': 'Con gusto le ayudo con su factura. Aquí puede ver lo que debe y pagar desde la app.',
    'A-04': 'Su pago quedó registrado. ¡Muchas gracias!',
    'A-05': '¿Está pensando en ampliar o renovar el equipo? Le cuento las opciones que tenemos.',
    'A-06': 'Le voy a poner en contacto con un asesor comercial para que le arme una propuesta a su medida.',
    'A-07': 'Cuénteme qué equipo tiene y cuántas vacas ordeña. Así le recomiendo lo que más le sirve.',
    'A-08': 'Recuerde agendar el mantenimiento preventivo. Un equipo al día ordeña mejor y dura más.',
    'A-09': 'Con energía solar puede bajar lo que paga de luz en el ordeño. ¿Quiere que le cuente cómo funciona?',
    'A-10': 'Para saber cuántos paneles necesita, lo mejor es una visita a la finca. ¿Le agendo una?',
    'A-11': 'Bienvenido al área comercial. Aquí encuentra suplementos, vitaminas, medicamentos veterinarios y todo lo que su ganado necesita. Escoja una línea y le armo la cotización.',
    'A-12': 'Bienvenido a equipos de ordeño. Aquí encuentra equipos y accesorios multimarcas para su ordeño. Escoja lo que necesita y le armo la cotización.',
    'A-13': 'Bienvenido a energía solar. Aquí ve los equipos solares para su finca. Si me envía sus tres últimas facturas de luz, le cotizamos todo el proyecto con su ahorro.',
    'D-01': 'Esto es mejor que lo vea una persona del equipo. Ya le paso su mensaje.',
    'D-02': 'Esto hay que revisarlo en persona. Le voy a agendar la visita de un técnico.',
    'D-03': 'Eso es urgente. Ya le aviso al equipo técnico para que le llamen lo antes posible.',
    'D-04': 'Por seguridad, no use ese equipo hasta que lo revise un técnico.',
    'D-05': 'Mientras le responden, puede seguir escribiéndome aquí.',
    'D-06': '¡Ya le respondieron! Mire el mensaje en su buzón.',
    'E-01': 'Disculpe, no le entendí bien. ¿Me lo repite, por favor?',
    'E-02': 'Hay mucho ruido por allá. ¿Me lo puede escribir?',
    'E-03': 'Parece que se fue la señal. Apenas vuelva, seguimos.',
    'E-04': 'Eso no lo sé con seguridad y no le quiero dar un dato equivocado. Le paso la pregunta al equipo.',
    'E-05': 'La foto no me llegó. ¿La puede enviar otra vez?',
    'E-06': 'Me estoy demorando un poquito más de lo normal. Ya casi.',
    'E-07': 'Estoy teniendo un problema técnico. Intente de nuevo en unos minutos, por favor.',
    'F-01': '¡Que le vaya muy bien! Aquí estoy cuando me necesite.',
    'F-02': '¡Que tenga un buen ordeño!',
    'F-03': 'Que descanse. Mañana seguimos.',
    'F-04': 'Gracias por confiar en MARE y en DeLaval.',
    'F-05': 'Si le sirvió mi ayuda, regálenos una calificación. Nos ayuda a mejorar.',
    'F-06': 'Gracias por elegirnos. ¡Hasta mañana! Aquí estaré cuando me necesite.',
    'T-1-1': "Entendido, Don: vacío bajo o inestable. Si va a tocar partes eléctricas o la bomba, apague y desconecte el equipo. Paso uno: con la unidad en marcha, mire el manómetro. ¿El vacío marca el nivel de su equipo y se mantiene estable? En línea baja va de cuarenta y dos a cuarenta y seis kilopascales, en línea media de cuarenta y seis a cuarenta y nueve, y en línea alta de cuarenta y siete a cincuenta y uno.",
    'T-1-2': "Paso dos: revise la trampa sanitaria y el filtro de la línea de vacío. ¿Hay leche, agua o suciedad acumulada?",
    'T-1-3': "Paso tres: escuche y mire las mangueras de aire, las pezoneras y los colectores. ¿Hay silbidos, rajaduras o conexiones sueltas?",
    'T-1-4': "Paso cuatro: con el equipo apagado, revise el nivel de aceite de la bomba de vacío y la tensión de la correa, sin abrir ninguna parte interna.",
    'T-2-1': "Entendido, Don: pulsadores irregulares. Si va a tocar partes eléctricas o la bomba, apague y desconecte el equipo. Paso uno: escuche cada pulsador con la unidad en marcha. ¿Alguno suena distinto, más lento o no suena?",
    'T-2-2': "Paso dos: marque el pulsador sospechoso y revise sus mangueras cortas de pulsación. ¿Están rotas, flojas o dobladas?",
    'T-2-3': "Paso tres: revise y limpie el filtro de aire del pulsador, si su modelo lo tiene.",
    'T-2-4': "Paso cuatro: intercambie ese pulsador con uno que funcione bien. ¿El problema se va con el pulsador, o se queda en la misma posición?",
    'T-3-1': "Entendido, Don: pezoneras desgastadas o que se caen. Si va a tocar partes eléctricas o la bomba, apague y desconecte el equipo. Paso uno: revise cuántos ordeños llevan las pezoneras. En equipos multimarcas se cambian a los dos mil quinientos ordeños, a los seis meses o a las cuatrocientas cincuenta horas, lo que llegue primero. Algunos modelos se cambian a los mil doscientos ordeños o a los tres meses. Si ya cumplieron, cámbielas aunque se vean bien.",
    'T-3-2': "Paso dos: mírelas de cerca. ¿Hay grietas, brillo excesivo, deformación o endurecimiento?",
    'T-3-3': "Paso tres: compruebe que el tamaño y el ajuste sean los correctos para los pezones de sus vacas, y que estén bien montadas en la copa.",
    'T-3-4': "Paso cuatro: cambie el juego completo de la unidad, no solo una pezonera, y avíseme cómo queda el ordeño.",
    'T-4-1': "Entendido, Don: ordeño lento o leche residual. Si va a tocar partes eléctricas o la bomba, apague y desconecte el equipo. Paso uno: mire el vacío y las pezoneras. Un vacío bajo o unas pezoneras gastadas son la causa más común de un ordeño lento.",
    'T-4-2': "Paso dos: revise el colector. ¿El orificio de entrada de aire está tapado o sucio?",
    'T-4-3': "Paso tres: revise las mangueras largas de leche. ¿Hay dobleces o acumulaciones?",
    'T-4-4': "Paso cuatro: confirme que la preparación de la ubre, antes de poner la unidad, se hace siempre igual y con tiempo suficiente.",
    'T-5-1': "Entendido, Don: mala calidad de leche o problemas de lavado. Si va a tocar partes eléctricas o la bomba, apague y desconecte el equipo. Paso uno: verifique la temperatura del agua del lavado al inicio y al final del ciclo. ¿Cumple lo que indica el fabricante del detergente?",
    'T-5-2': "Paso dos: compruebe la dosis de detergente y desinfectante. ¿Se mide siempre, o se echa a ojo?",
    'T-5-3': "Paso tres: confirme que el agua circula por todas las unidades y por la línea de leche, sin tramos que queden sin lavar.",
    'T-5-4': "Paso cuatro: revise las pezoneras y las mangueras de leche. El caucho agrietado guarda residuos que el lavado no saca.",
    'T-6-1': "Entendido, Don: el robot de ordeño tiene una alarma. Si va a tocar partes eléctricas o la bomba, apague y desconecte el equipo. Paso uno: anote el código o el mensaje que muestra la pantalla del robot, y desde cuándo aparece.",
    'T-6-2': "Paso dos: mire sin tocar. ¿Hay algo que estorbe en el box o en el área del brazo, como suciedad, mangueras o una vaca fuera de posición?",
    'T-6-3': "Paso tres: no intente mover el brazo ni abrir cubiertas con la mano. Si la alarma se repite después de despejar el área, le paso con el técnico con el código anotado.",
    'T-7-1': "Entendido, Don: el motor o la bomba no arrancan. Por seguridad, no abra el tablero ni toque cables. Paso uno: revise solo lo que se ve por fuera. ¿Está activado el paro de emergencia?",
    'T0-1': "Cuénteme, Don, ¿qué le está pasando a su equipo de ordeño? Por ejemplo: el vacío está bajo o sube y baja, los pulsadores suenan raro, las pezoneras se caen, el ordeño está lento, la leche sale con mala calidad, el robot muestra una alarma, o el motor no arranca. Dígame cuál se parece a lo suyo.",
    'T0-2': "Perdone, Don, no le entendí bien la falla. ¿Me la cuenta con otras palabras? Por ejemplo: se caen las pezoneras, o el vacío está bajo.",
    'T0-3': "Esa falla es mejor que la revise un técnico de MARE. Le paso su caso a un asesor y lo llaman de siete de la mañana a seis de la tarde.",
    'Q-04': "Listo, Don, ya tengo su solicitud. Toque el botón verde de WhatsApp que está a la izquierda y envíela al asesor de MARE. Él la tramita y le da pronta respuesta, de siete de la mañana a seis de la tarde.",
    'T-7-2': "Paso dos: ¿el interruptor o el térmico de la caja eléctrica está caído? Puede subirlo una sola vez. Si vuelve a caerse, no insista.",
    'Q-01': 'Listo. Recibí su cotización y se la paso a un asesor de MARE. Le responde en menos de dos horas, de siete de la mañana a seis de la tarde.',
    'Q-02': 'Para responderle, necesito su número de celular. Escríbamelo aquí abajo, por favor.',
    'Q-03': 'Gracias. El asesor le responde a ese número y también aquí, en Mensajes con MARE.'
  };
  /* Clips hechos con el avatar nuevo PETER-2 (Peter más lejos, con los brazos completos). Se irán sumando aquí. */
  /* los 47 clips ya están hechos con PETER-2 */
  const NUEVOS = new Set(['R-01', ...Object.keys(TXT)]);
  const RUTA = c => 'video/' + c + '.mp4?v=' + (['R-01', 'P-01', 'A-12', 'T-3-1'].includes(c) ? 3 : NUEVOS.has(c) ? 2 : 1);
  /* clips que ya están subidos; los demás de TXT usan la voz del celular hasta que lleguen */
  /* clips de fallas (T-…) que aún no se han subido: mientras tanto esos pasos van con la voz del celular */
  /* los 27 clips de fallas ya están subidos */
  const LISTOS_T = new Set(Object.keys(TXT).filter(c => /^T-/.test(c)));
  const PENDIENTES = new Set(Object.keys(TXT).filter(c => /^T-/.test(c) && !LISTOS_T.has(c)));
  const DISPONIBLES = new Set(Object.keys(TXT).filter(c => !PENDIENTES.has(c)));
  const REPOSO = 'R-01'; /* Peter quieto: boca cerrada, medio sonriente, parpadea cada 5 s (avatar PETER-2) */
  /* Encuadre de cada avatar: ancho de la gorra y altura de su borde de arriba, medidos en el video recortado.
     Con eso Peter en video queda del mismo tamaño y en el mismo sitio que en la foto. */
  const ENC = { viejo: { gorra: 0.255, arriba: 0.019 }, nuevo: { gorra: 0.2056, arriba: 0.346 } };
  const FOTO = { gorra: 0.1925, arriba: 0.018 };
  const ESPERA_CARGA = 4500; /* si el clip no arranca en este tiempo, Peter habla con la foto */

  const css = document.createElement('style');
  css.textContent = `
.mc-cv{position:absolute;pointer-events:none;opacity:0;transition:opacity .5s ease;
 -webkit-mask-image:linear-gradient(#000 88%,transparent);mask-image:linear-gradient(#000 88%,transparent)}
.mc-cv.on{opacity:1}
.mc-cv.nuevo{-webkit-mask-image:linear-gradient(#000 97%,transparent);mask-image:linear-gradient(#000 97%,transparent)}
.mc-cv.quieto{transform-origin:50% 100%;animation:mcRespira 5s ease-in-out infinite}
@keyframes mcRespira{0%,100%{transform:scale(1)}50%{transform:scale(1.006)}}
.mc-v{position:absolute;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none}
.head.mc-hide,.pic .mi-rot.mc-hide{opacity:0!important;transition:opacity .15s ease}
@media (prefers-reduced-motion:reduce){.mc-cv,.head.mc-hide{transition:none}.mc-cv.quieto{animation:none}}`;
  document.head.appendChild(css);

  const $ = id => document.getElementById(id);
  let scr, hero, pic, head, cv, gl, vReposo, vHabla, hablaba = false, vClip, vA, vB, hold = null, tocando = null, listo = false, reposoOk = false, desbloq = false, mute = false;

  function hacerVideo(loop) {
    const v = document.createElement('video');
    v.className = 'mc-v'; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.preload = 'none'; v.loop = loop; v.muted = loop; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    hero.appendChild(v); return v;
  }

  function iniciarGl() {
    try {
      gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
      if (!gl) return false;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2((p.x+1.)*.5,(1.-p.y)*.5);gl_Position=vec4(p,0.,1.);}'));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D t;uniform sampler2D t2;uniform float m;varying vec2 uv;'+
        'vec4 px(sampler2D s){vec3 c=texture2D(s,vec2(uv.x,uv.y*.5)).rgb;float a=texture2D(s,vec2(uv.x,.5+uv.y*.5)).r;a=clamp((a-.04)/.92,0.,1.);return vec4(c*a,a);}'+
        'void main(){vec4 o=px(t);if(m>0.)o=mix(o,px(t2),m);gl_FragColor=o*smoothstep(0.,.012,uv.x)*smoothstep(1.,.988,uv.x);}'));
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
      gl.useProgram(p);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      const tex = u => { gl.activeTexture(gl.TEXTURE0 + u); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); };
      tex(1); tex(0);
      gl.uniform1i(gl.getUniformLocation(p, 't'), 0); gl.uniform1i(gl.getUniformLocation(p, 't2'), 1);
      uMez = gl.getUniformLocation(p, 'm'); gl.uniform1f(uMez, 0);
      gl.clearColor(0, 0, 0, 0);
      return true;
    } catch (e) { return false; }
  }

  /* Peter del video del mismo tamaño que en la foto: la gorra se alinea con la de la foto */
  let encuadre = 'viejo';
  function ubicar() {
    if (!pic || !hero) return;
    const h = hero.getBoundingClientRect(), p = pic.getBoundingClientRect();
    if (!p.width) return;
    if (encuadre === 'nuevo') {
      /* PETER-2 un 12 % más grande que la foto; la gorra queda a la misma altura y la cintura baja detrás de los botones */
      const e = ENC.nuevo, w = p.width * FOTO.gorra / e.gorra * 1.12, alto = w * 16 / 9;
      cv.style.width = w + 'px'; cv.style.height = alto + 'px';
      cv.style.left = ((h.width - w) / 2) + 'px';
      cv.style.top = (p.top - h.top + p.height * FOTO.arriba - alto * e.arriba) + 'px';
      return;
    }
    /* el video de HeyGen trae los brazos cortados a los lados: se agranda hasta 6 % y se ensancha hasta 8 %
       para que los brazos lleguen al borde de la pantalla sin que Peter quede muy grande */
    const base = p.width * 0.733, meta = h.width + 2;
    const sube = Math.min(meta / base, 1.06), alto = base * sube * 16 / 9;
    const w = Math.min(meta, base * sube * 1.08);
    cv.style.width = w + 'px'; cv.style.height = alto + 'px';
    cv.style.left = ((h.width - w) / 2) + 'px';
    cv.style.top = (p.top - h.top + p.height * 0.018 - alto * 0.019) + 'px';
  }

  let dibujado = null, tDib = -1, uMez = null;
  /* al terminar un clip, Peter vuelve en 0,4 s a la pose de reposo (desde el último cuadro del clip) */
  let fundido = null; const FUNDIDO = 400;
  function dibujar() {
    requestAnimationFrame(dibujar);
    /* sin hablar, Peter queda quieto: el último cuadro del clip que dijo (termina en reposo) o el primero del reposo */
    /* Peter responde con la voz del celular: en vez de la foto, un clip hablando en silencio (P-06) en bucle */
    const habla = scr.classList.contains('talking') && !tocando && !terminar;
    if (habla) {
      if (!vHabla.src) { vHabla.src = RUTA('P-06'); vHabla.dataset.enc = 'nuevo'; vHabla.preload = 'auto'; }
      if (vHabla.paused) { const r = vHabla.play(); if (r && r.catch) r.catch(() => { }); }
    } else if (hablaba) { fundido = { v: vHabla, t0: performance.now() }; hold = null; setTimeout(() => { if (!scr.classList.contains('talking')) vHabla.pause(); }, FUNDIDO + 50); }
    hablaba = habla;
    const v = tocando || (habla && vHabla.readyState >= 2 ? vHabla : null) || hold || (reposoOk ? vReposo : null);
    if (v === vReposo) { if (vReposo.paused && !document.hidden) { const r = vReposo.play(); if (r && r.catch) r.catch(() => { }); } }
    else if (!vReposo.paused) vReposo.pause();
    const ver = !!v && v.readyState >= 2 && debeVerse();
    cv.classList.toggle('on', ver);
    cv.classList.toggle('quieto', ver && !tocando && !habla);
    /* las fotos de Peter ya no se muestran: siempre va en video */
    head.classList.add('mc-hide');
    const rot = pic.querySelector('.mi-rot'); if (rot) rot.classList.add('mc-hide');
    if (!ver) { dibujado = null; return; }
    const enc = v.dataset && v.dataset.enc === 'nuevo' ? 'nuevo' : 'viejo';
    if (enc !== encuadre) { encuadre = enc; cv.classList.toggle('nuevo', enc === 'nuevo'); ubicar(); }
    /* quieto: no se vuelve a subir el mismo cuadro */
    let m = 0;
    if (fundido && v === vReposo && !tocando) {
      m = 1 - (performance.now() - fundido.t0) / FUNDIDO;
      if (m <= 0 || fundido.v.readyState < 2) { m = 0; fundido = null; tDib = -1; }
    } else fundido = null;
    if (!m && v.paused && v === dibujado && v.currentTime === tDib) return;
    dibujado = v; tDib = v.currentTime;
    try {
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
      if (m) { gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, fundido.v); gl.activeTexture(gl.TEXTURE0); }
      gl.uniform1f(uMez, m);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } catch (e) { }
  }
  /* El video se ve siempre, menos cuando Peter habla con la voz del celular (ahí va la foto con la boca animada) */
  function debeVerse() {
    if (tocando || terminar) return true;
    if ($('intro') || document.hidden) return false;
    if (scr.classList.contains('shop-open')) return false;
    return true;
  }

  /* iPhone: el video con sonido solo arranca si la persona tocó la pantalla; se desbloquea en el primer toque */
  function desbloquear(ev) {
    if (desbloq || !listo) return;
    if (ev && ev.target && ev.target.closest && ev.target.closest('#mic')) return;
    desbloq = true;
    try {
      [vA, vB].forEach(x => {
        if (!x.src) x.src = RUTA('C-02');
        x.muted = true;
        const r = x.play(); const fin = () => { x.pause(); x.muted = mute; };
        if (r && r.then) r.then(fin, () => { desbloq = false; x.muted = mute; }); else fin();
      });
    } catch (e) { desbloq = false; }
    arrancarReposo();
  }
  function arrancarReposo() {
    if (!vReposo.src) { vReposo.src = RUTA(REPOSO); vReposo.dataset.enc = 'nuevo'; vReposo.preload = 'auto'; vReposo.load(); }
    vReposo.addEventListener('playing', () => { reposoOk = true; }, { once: true });
    vReposo.addEventListener('loadeddata', () => { reposoOk = true; }, { once: true });
    const r = vReposo.play(); if (r && r.catch) r.catch(() => { });
  }

  let terminar = null;
  function parar() {
    if (!terminar) return;
    const t = terminar; terminar = null; t('parado');
  }
  /* Pone un clip. Devuelve una promesa: 'fin' si terminó, 'parado' si se cortó, 'falla' si no se pudo ver */
  function play(code) {
    parar();
    if (!listo || !TXT[code]) return Promise.resolve('falla');
    return new Promise(res => {
      let hecho = false, tOut = null;
      const v = vClip = (hold === vA ? vB : vA);
      const cerrar = r => {
        if (hecho) return; hecho = true; clearTimeout(tOut);
        v.onended = v.onerror = v.onplaying = null;
        try { v.pause(); } catch (e) { }
        if (tocando === v) {
          /* clip nuevo: vuelve suave al reposo nuevo; clip viejo: se queda en su último cuadro */
          if (r === 'fin' && NUEVOS.has(code) && reposoOk) { hold = null; fundido = { v, t0: performance.now() }; }
          else hold = r === 'fin' ? v : null;
        }
        tocando = null; terminar = null;
        res(r);
      };
      terminar = cerrar;
      v.muted = mute;
      v.src = RUTA(code); v.preload = 'auto'; v.dataset.enc = NUEVOS.has(code) ? 'nuevo' : 'viejo';
      v.onplaying = () => { clearTimeout(tOut); tocando = v; hold = null; ubicar(); };
      v.onended = () => cerrar('fin');
      v.onerror = () => cerrar(tocando ? 'fin' : 'falla');
      tOut = setTimeout(() => cerrar('falla'), ESPERA_CARGA);
      const r = v.play();
      if (r && r.catch) r.catch(() => {
        /* sin permiso para sonar: se intenta en silencio (el texto queda en pantalla) */
        if (hecho) return; v.muted = true; const r2 = v.play(); if (r2 && r2.catch) r2.catch(() => cerrar('falla'));
      });
    });
  }
  /* Baja por adelantado un clip que viene enseguida (por ejemplo el saludo) */
  function preparar(code) {
    if (!listo || !TXT[code] || tocando) return;
    const l = document.createElement('link'); l.rel = 'preload'; l.as = 'video'; l.href = RUTA(code);
    try { fetch(RUTA(code)).catch(() => { }); } catch (e) { }
  }

  function iniciar() {
    scr = $('screen'); hero = document.querySelector('.hero'); pic = hero && hero.querySelector('.pic'); head = $('head');
    if (!scr || !hero || !pic || !head) return;
    cv = document.createElement('canvas'); cv.className = 'mc-cv'; cv.width = 720; cv.height = 1280; cv.setAttribute('aria-hidden', 'true');
    pic.after(cv);
    if (!iniciarGl()) { cv.remove(); return; }
    vReposo = hacerVideo(true); vReposo.muted = true; vHabla = hacerVideo(true); vHabla.muted = true; vA = hacerVideo(false); vB = hacerVideo(false); vClip = vA;
    listo = true;
    vReposo.src = RUTA(REPOSO); vReposo.dataset.enc = 'nuevo'; vReposo.preload = 'auto'; try { vReposo.load(); } catch (e) { }
    vReposo.addEventListener('loadeddata', () => { reposoOk = true; }, { once: true });
    ubicar();
    if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(ubicar); ro.observe(hero); ro.observe(pic); }
    addEventListener('resize', ubicar);
    ['pointerdown', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, desbloquear, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) parar();
    });
    requestAnimationFrame(dibujar);
    /* mientras está la entrada, se baja el saludo para que Peter aparezca enseguida al tocar el logo */
    if ($('intro')) setTimeout(() => { ['P-01', 'P-07'].forEach(c => { try { fetch(RUTA(c)).catch(() => { }); } catch (e) { } }); }, 300);
  }

  window.mareClips = {
    texto: c => TXT[c] || '',
    tiene: c => DISPONIBLES.has(c),
    listo: () => listo,
    play, parar, preparar, desbloquear,
    tocando: () => !!tocando || !!terminar,
    silencio: m => { mute = !!m; if (vA) { vA.muted = vB.muted = mute; } }
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
