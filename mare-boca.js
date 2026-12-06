/* Boca de Peter: mueve los labios y la barbilla sobre la foto peter/cintura.webp (800x1000)
   mientras habla. Se dibuja en un <canvas> encima de la foto, al ritmo de las vocales del texto.
   Mismo método que la boca de LINA. Además fija el tamaño de Peter: no se achica cuando el
   diálogo crece, el texto solo le tapa la parte de abajo. */
(() => {
  'use strict';
  /* Boca en la foto, en píxeles: comisuras (x1,y1) y (x2,y2), yc línea de los labios en el centro,
     yb borde de la barbilla, aj medio ancho de la mandíbula, cuello zona bajo la barbilla que se estira. */
  const POSES = [
    /* foto principal: Peter con la mano adelante, hablando (ya tiene la boca un poco abierta) */
    { foto: /peter\/c-hablando\.webp/, x1: 372, y1: 261, x2: 444, y2: 255, yc: 266, yb: 332, aj: 46, cuello: 18, dientes: false, max: 9 },
    { foto: /peter\/cintura\.webp/, x1: 371, y1: 258, x2: 449, y2: 252, yc: 258, yb: 321, aj: 46, cuello: 18, dientes: true },
    /* saludo con la mano: ya sonríe mostrando los dientes de arriba; al hablar se abre por debajo de ellos */
    { foto: /peter\/saludo-sin-mano\.webp/, x1: 366, y1: 253, x2: 446, y2: 248, yc: 264, yb: 322, aj: 46, cuello: 18, dientes: false }
  ];
  const MAX = 12.5;
  const VOCAL = { a: 1, 'á': 1, o: 0.85, 'ó': 0.85, e: 0.75, 'é': 0.75, i: 0.45, 'í': 0.45, u: 0.4, 'ú': 0.4, 'ü': 0.4, y: 0.4 };

  function plan(texto, rate) {
    const s = String(texto || '').toLowerCase(), r = rate > 0 ? rate : 1;
    const cuadros = [{ t: 0, v: 0 }], marcas = new Array(s.length + 1);
    let t = 0;
    const poner = (v, ms) => { cuadros.push({ t: t + ms * 0.45 / r, v }); t += ms / r; };
    for (let i = 0; i < s.length; i++) {
      marcas[i] = t;
      const c = s[i];
      if (c in VOCAL) poner(VOCAL[c], 95);
      else if ('mbp'.includes(c)) poner(0, 70);
      else if (c === 'f' || c === 'v') poner(0.15, 65);
      else if (/[0-9]/.test(c)) { poner(0.6, 110); poner(0.2, 80); }
      else if (/[a-zñç]/.test(c)) poner(0.3, 55);
      else if (/[.!?¡¿…\n]/.test(c)) poner(0, 380);
      else if (/[,;:]/.test(c)) poner(0, 220);
      else if (/\s/.test(c)) poner(0.12, 30);
    }
    marcas[s.length] = t;
    cuadros.push({ t: t + 80, v: 0 });
    return { cuadros, marcas, duracion: t + 80 };
  }
  function apertura(cs, t) {
    if (t <= cs[0].t) return cs[0].v;
    let lo = 0, hi = cs.length - 1;
    if (t >= cs[hi].t) return cs[hi].v;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cs[m].t <= t) lo = m; else hi = m; }
    const a = cs[lo], b = cs[hi];
    return a.v + (b.v - a.v) * ((t - a.t) / ((b.t - a.t) || 1));
  }

  /* Dientes: los de arriba asoman bajo el labio de arriba y, si abre bastante, se ven un poco los de abajo.
     Se dibujan solo dentro de la boca abierta (el recorte ya está puesto por la forma de lente). */
  function dientes(c, cols, paso, corte, labio, izq, xm, a, k) {
    c.save();
    c.clip();
    const ancho = u => Math.max(0, 1 - Math.pow(Math.abs(u) / 0.82, 4));
    const arriba = i => Math.min(labio[i] * 0.72, 7.5 * k) * ancho((izq + i * paso - xm) / a);
    const abajo = i => labio[i] > 4 * k ? Math.min((labio[i] - 4 * k) * 0.4, 3 * k) * ancho((izq + i * paso - xm) / (a * 0.85)) : 0;
    const banda = (alto, deArriba, c1, c2) => {
      let y0 = Infinity, y1 = -Infinity;
      c.beginPath();
      for (let i = 0; i <= cols; i++) {
        const y = deArriba ? corte[i] - 1 : corte[i] + labio[i] + 1;
        c.lineTo(i * paso, y); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      for (let i = cols; i >= 0; i--) {
        const y = deArriba ? corte[i] + alto(i) : corte[i] + labio[i] - alto(i);
        c.lineTo(i * paso, y); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      c.closePath();
      const g = c.createLinearGradient(0, deArriba ? y0 : y1, 0, deArriba ? y1 : y0);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      c.fillStyle = g; c.fill();
    };
    banda(arriba, true, '#ece5da', '#cdc1b1');
    banda(abajo, false, '#e2d8cb', '#bfb2a3');
    /* rayitas suaves entre diente y diente, y sombra hacia las comisuras */
    c.strokeStyle = 'rgba(120,95,80,.28)'; c.lineWidth = Math.max(0.6, 0.5 * k);
    const xm0 = xm - izq;
    [-0.62, -0.42, -0.21, 0, 0.21, 0.42, 0.62].forEach(f => {
      const x = xm0 + f * a, i = Math.max(0, Math.min(cols, Math.round(x / paso))), h = arriba(i);
      if (h < 1) return;
      c.beginPath(); c.moveTo(x, corte[i]); c.lineTo(x, corte[i] + h * (f === 0 ? 0.95 : 0.85)); c.stroke();
    });
    const s = c.createLinearGradient(xm0 - a, 0, xm0 + a, 0);
    s.addColorStop(0, 'rgba(40,10,10,.55)'); s.addColorStop(0.3, 'rgba(40,10,10,0)');
    s.addColorStop(0.7, 'rgba(40,10,10,0)'); s.addColorStop(1, 'rgba(40,10,10,.55)');
    c.fillStyle = s; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.restore();
  }

  function iniciar() {
    const head = document.getElementById('head'), base = head && head.querySelector('.base');
    if (!base) return;
    /* capa del saludo: la foto sin la mano y la mano aparte, que se mueve desde la muñeca */
    const capa = document.createElement('div');
    capa.className = 'saluda';
    capa.setAttribute('aria-hidden', 'true');
    capa.innerHTML = '<img class="cuerpo" alt="">';
    base.insertAdjacentElement('afterend', capa);
    const cuerpo = capa.querySelector('.cuerpo');
    const canvas = document.createElement('canvas');
    canvas.className = 'boca';
    canvas.setAttribute('aria-hidden', 'true');
    capa.insertAdjacentElement('afterend', canvas);
    let img = base;
    const ctx = canvas.getContext('2d'), tmp = document.createElement('canvas'), tctx = tmp.getContext('2d');
    let pl = null, inicio = 0, desfase = 0, abre = 0, raf = 0, sucio = false, activo = null, arranque = 0, fin = 0, seguir = () => false;

    const limpiar = () => { if (sucio) { ctx.clearRect(0, 0, canvas.width, canvas.height); sucio = false; } };
    const dibujar = v => {
      limpiar();
      img = capa.classList.contains('on') ? cuerpo : base;
      const src = img.currentSrc || img.src, P = POSES.find(p => p.foto.test(src));
      if (!P || !img.complete || !img.naturalWidth || v < 0.02) return;
      const k = img.naturalWidth / 800;
      const x1 = P.x1 * k, x2 = P.x2 * k, a = (x2 - x1) / 2, xm = (x1 + x2) / 2;
      const aj = Math.max(P.aj * k, a + 2 * k), izq = Math.floor(xm - aj), w = Math.ceil(2 * aj);
      const tt = (P.y2 - P.y1) / 2 * k, q = ((P.y1 + P.y2) / 2 - P.yc) * k, yc = P.yc * k;
      const linea = u => yc + tt * u + q * u * u;
      const yb = P.yb * k, cuello = P.cuello * k;
      const arriba = Math.floor(Math.min(P.y1, P.y2, P.yc) * k - 3 * k), abajo = Math.ceil(yb + cuello), H = abajo - arriba;
      const d = Math.min((P.max || MAX) * k, (yb - yc) * 0.4) * v;
      if (tmp.width !== w || tmp.height !== H) { tmp.width = w; tmp.height = H; } else tctx.clearRect(0, 0, w, H);
      tctx.drawImage(img, izq, arriba, w, H, 0, 0, w, H);
      const paso = Math.max(1, Math.round(k * 1.5)), cols = Math.ceil(w / paso), corte = [], labio = [], barbilla = [];
      for (let i = 0; i <= cols; i++) {
        const x = izq + i * paso, u = (x - xm) / a, um = Math.min(1, Math.abs(u) / 0.95), uj = Math.min(1, Math.abs(x - xm) / aj);
        corte[i] = linea(Math.max(-1, Math.min(1, u))) - arriba;
        labio[i] = d * Math.pow(1 - um * um, 1.2);
        barbilla[i] = d * 0.8 * Math.pow(1 - uj * uj, 1.5);
      }
      /* dentro de la boca */
      const g = tctx.createLinearGradient(0, yc - arriba, 0, yc - arriba + d + 1);
      g.addColorStop(0, '#250809'); g.addColorStop(0.6, '#3d1013'); g.addColorStop(1, '#6a2426');
      tctx.fillStyle = g;
      const borde = i => Math.min(0.5, labio[i]);
      tctx.beginPath(); tctx.moveTo(0, corte[0] - borde(0));
      for (let i = 1; i <= cols; i++) tctx.lineTo(i * paso, corte[i] - borde(i));
      for (let i = cols; i >= 0; i--) tctx.lineTo(i * paso, corte[i] + labio[i] + borde(i));
      tctx.closePath(); tctx.fill();
      if (P.dientes) dientes(tctx, cols, paso, corte, labio, izq, xm, a, k); else tctx.beginPath();
      /* labio de abajo y barbilla bajan; debajo de la barbilla se estira hasta el cuello */
      const B = yb - arriba;
      for (let i = 0; i < cols; i++) {
        const cw = Math.min(paso, w - i * paso), sx = izq + i * paso, dx = i * paso;
        const c = (corte[i] + corte[i + 1]) / 2, dl = (labio[i] + labio[i + 1]) / 2, db = (barbilla[i] + barbilla[i + 1]) / 2;
        if (dl < 0.05 && db < 0.05) continue;
        const top = c + dl;
        if (B - c > 1) tctx.drawImage(img, sx, arriba + c, cw, B - c, dx, top, cw, Math.max(1, B + db - top));
        if (H - B > 1) tctx.drawImage(img, sx, arriba + B, cw, H - B, dx, B + db, cw, Math.max(1, H - B - db));
      }
      if (canvas.width !== img.naturalWidth) { canvas.width = img.naturalWidth; canvas.height = img.naturalHeight; }
      ctx.drawImage(tmp, izq, arriba);
      sucio = true;
    };
    const silabas = t => 0.15 + 0.7 * Math.pow(Math.abs(Math.sin(t / 135)), 1.5) * (0.7 + 0.3 * Math.sin(t / 470));
    const cuadro = ahora => {
      raf = 0;
      let objetivo = 0;
      if (pl && inicio) {
        const t = ahora - inicio + desfase;
        objetivo = t < pl.duracion ? apertura(pl.cuadros, t) : seguir() ? silabas(t) : 0;
      }
      abre += (objetivo - abre) * (objetivo > abre ? 0.6 : 0.4);
      dibujar(abre);
      if (pl || abre > 0.02) raf = requestAnimationFrame(cuadro);
      else { abre = 0; limpiar(); }
    };
    const correr = () => { if (!raf) raf = requestAnimationFrame(cuadro); };
    const empezar = () => { clearTimeout(arranque); if (!inicio) { inicio = performance.now(); desfase = 0; } correr(); };
    const parar = () => { clearTimeout(arranque); clearTimeout(fin); pl = null; activo = null; inicio = 0; seguir = () => false; correr(); };
    const hablar = u => {
      parar();
      if (!u) return;
      activo = u;
      pl = plan(u.text, u.rate);
      seguir = () => activo === u && speechSynthesis.speaking;
      const mio = f => e => { if (activo === u) f(e); };
      u.addEventListener('start', mio(empezar));
      u.addEventListener('boundary', mio(e => {
        empezar();
        const t = pl.marcas[Math.min(e.charIndex || 0, pl.marcas.length - 1)];
        if (t != null) desfase = t - (performance.now() - inicio);
      }));
      u.addEventListener('end', mio(parar));
      u.addEventListener('error', mio(parar));
      arranque = setTimeout(() => { if (activo === u) empezar(); }, 700);
    };
    const simular = (texto, ms) => {
      parar();
      const p = plan(texto), f = ms && p.duracion > ms ? ms / p.duracion : 1;
      pl = { cuadros: p.cuadros.map(c => ({ t: c.t * f, v: c.v })), marcas: p.marcas, duracion: p.duracion * f };
      empezar();
      fin = setTimeout(parar, pl.duracion + 50);
    };
    /* Fotos según lo que hace Peter: al entrar y mientras habla, la mano adelante (c-hablando);
       cuando termina, atento con la mano en la oreja (c-escucha); mientras piensa, la mano en la
       barbilla (c-pensando). El cambio se hace con un fundido suave, sin mostrar dos fotos a medias. */
    const scr = document.getElementById('screen'), st = document.getElementById('status'), lids = document.getElementById('lids');
    let actual = 'c-hablando', pedida = 'c-hablando', empezo = false, tCambio = 0, tBase = 0;
    const PARPADEA = { 'c-hablando': 'peter/lids-hablando.png' };
    const objetivo = () => scr.classList.contains('talking') ? 'c-hablando' : /pensando/i.test(st ? st.textContent : '') ? 'c-pensando' : 'c-escucha';
    const cambiar = n => {
      pedida = n;
      if (n === actual) { capa.classList.remove('on'); return; }
      const src = 'peter/' + n + '.webp';
      clearTimeout(tBase);
      cuerpo.onload = () => {
        if (pedida !== n) return;
        head.classList.add('saludando'); /* sin párpados durante el cambio */
        capa.classList.add('on');
        tBase = setTimeout(() => {
          if (pedida !== n) return;
          base.onload = () => {
            if (pedida !== n) return;
            actual = n;
            if (PARPADEA[n]) { lids.src = PARPADEA[n]; head.classList.remove('saludando'); }
            capa.classList.remove('on');
          };
          base.src = src;
        }, 60);
      };
      cuerpo.src = src;
      if (cuerpo.complete && cuerpo.naturalWidth) cuerpo.onload();
    };
    const revisar = () => {
      if (scr.classList.contains('talking')) empezo = true;
      if (!empezo) return;
      clearTimeout(tCambio);
      tCambio = setTimeout(() => { const n = objetivo(); if (n !== pedida) cambiar(n); }, 250);
    };
    if (scr) new MutationObserver(revisar).observe(scr, { attributes: true, attributeFilter: ['class'] });
    if (st) new MutationObserver(revisar).observe(st, { childList: true, characterData: true, subtree: true });
    ['c-escucha', 'c-pensando'].forEach(n => { const i = new Image(); i.src = 'peter/' + n + '.webp'; });
    const saludar = () => {}, finSaludo = () => {};
    window.mareBoca = { hablar, simular, parar, saludar, finSaludo, mostrar: v => dibujar(v) };
  }

  /* Tamaño fijo de Peter: se guarda la altura más grande del espacio de la foto (para este ancho de
     pantalla) y, si el diálogo lo encoge, Peter baja en vez de achicarse. */
  function tamano() {
    const hero = document.querySelector('.hero');
    if (!hero || typeof ResizeObserver === 'undefined') return;
    let max = 0, ancho = innerWidth;
    const medir = () => {
      const h = hero.clientHeight;
      if (innerWidth !== ancho) { ancho = innerWidth; max = 0; }
      if (h > max) max = h;
      hero.style.setProperty('--hmax', max + 'px');
      hero.style.setProperty('--baja', (max - h) + 'px');
    };
    new ResizeObserver(medir).observe(hero);
    medir();
  }

  const css = document.createElement('style');
  css.textContent = `
.head canvas.boca{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.head .saluda{position:absolute;inset:0;opacity:0;transition:none;pointer-events:none}
.head .saluda.on{opacity:1}
.head .saluda img{position:absolute;display:block;max-width:none}
.head .saluda .cuerpo{inset:0;width:100%;height:100%}
.head .saluda .mano{left:6.25%;top:19.5%;width:25.25%;height:27.1%;transform-origin:28.2% 94.1%;animation:mbOla .42s ease-in-out infinite alternate;animation-play-state:paused}
.head .saluda.on .mano{animation-play-state:running}
@keyframes mbOla{from{transform:rotate(-10deg)}to{transform:rotate(9deg)}}
.head.saludando .lids{visibility:hidden}
#screen.farmbg .hero .pic{height:min(calc(var(--hmax,100cqh) * .9),calc(124cqw * 1239/991))!important;bottom:calc(-66px - var(--baja,0px))!important}
@media (max-width:639px){#screen.farmbg .hero .pic{height:min(var(--hmax,100cqh),calc(136cqw * 1239/991))!important;bottom:calc(-96px - var(--baja,0px))!important}}`;
  document.head.appendChild(css);

  const listo = () => { iniciar(); tamano(); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', listo); else listo();
})();
