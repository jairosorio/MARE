/* Mensajes con MARE: una sola app para todos los ganaderos.
   Cada ganadero ve solo su conversaci\u00f3n (chats/<id>/m). El equipo de MARE (Editores de la app)
   ve la bandeja con todos los ganaderos y responde por \u00e1rea.
   Atributos: data-host, data-wait, data-top, data-right. */
(() => {
  'use strict';
  const me = document.currentScript || document.querySelector('script[src*="mare-chat.js"]');
  const d = (me && me.dataset) || {};
  const HOST = d.host, POS = HOST ? 'absolute' : 'fixed';
  const AREAS = ['Peter \u00b7 Asistencia t\u00e9cnica', 'Facturaci\u00f3n', '\u00c1rea comercial', 'Equipos de orde\u00f1o', 'Energ\u00eda solar'];
  const S = { arranque: Date.now(), avisados: {}, listo: false, fallo: false, db: null, user: null, assets: null, uid: null, staff: false, viendo: null, hilos: [], msgs: {}, leido: {}, subs: {}, nombres: {}, enviando: false };

  const getClaude = () => { try { if (window.claude && window.claude.use) return window.claude; } catch (e) {} try { if (parent !== window && parent.claude && parent.claude.use) return parent.claude; } catch (e) {} return null; };
  const hora = t => { if (!t) return ''; const x = new Date(t), n = new Date(); const hm = x.getHours() + ':' + String(x.getMinutes()).padStart(2, '0'); return x.toDateString() === n.toDateString() ? hm : x.getDate() + '/' + (x.getMonth() + 1) + ' ' + hm; };
  const tam = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ---------- interfaz ---------- */
  const host = document.createElement('div'); host.id = 'mare-chat';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
:host{all:initial}
*{box-sizing:border-box;font-family:Nunito,system-ui,-apple-system,"Segoe UI",sans-serif}
.fab{position:${POS};${d.left ? 'left:' + d.left : 'right:' + (d.right || 12)}px;top:${d.top || 182}px;z-index:2147482998;width:54px;height:54px;border-radius:50%;border:2px solid #fff;background:#0038A8;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 16px rgba(0,30,90,.45)}
.fab svg{width:26px;height:26px}
.fab .n{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#E5322D;color:#fff;font:800 12px/22px system-ui,sans-serif;text-align:center}
[hidden]{display:none!important}
button:focus-visible,select:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid #00B33C;outline-offset:2px}
.pan{position:${POS};inset:0;z-index:2147483003;background:#EEF4FC;color:#0B2A6B;display:flex;flex-direction:column;max-width:560px;margin:0 auto}
.hd{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:#0038A8;color:#fff}
.hd .tt{flex:1;min-width:0}
.hd h2{margin:0;font-size:20px;font-weight:900;line-height:1.15}
.hd small{display:block;font-size:13px;font-weight:700;color:#BFF5CF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ib{flex:none;width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(255,255,255,.6);background:none;color:#fff;font-size:22px;cursor:pointer;display:grid;place-items:center}
.ib svg{width:20px;height:20px}
.bd{flex:1;overflow-y:auto;padding:12px;overscroll-behavior:contain}
.note{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#fff;border-left:4px solid #00B33C;font-size:14px;line-height:1.45}
.empty{margin:36px 12px;text-align:center;font-size:15px;color:#4A5F8A;font-style:italic}
.msg{max-width:86%;margin:0 0 10px;padding:9px 12px 6px;border-radius:16px;background:#fff;box-shadow:0 1px 2px rgba(0,30,90,.12);font-size:16px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.msg.yo{margin-left:auto;background:#0038A8;color:#fff;border-bottom-right-radius:4px}
.msg.otro{border-bottom-left-radius:4px}
.who{display:block;font-size:12px;font-weight:900;letter-spacing:.02em;color:#008A3A;margin-bottom:2px}
.msg.yo .who{color:#BFF5CF}
.mt{display:block;text-align:right;font-size:11px;opacity:.7;margin-top:2px}
.msg img,.msg video{display:block;max-width:100%;max-height:260px;border-radius:10px;margin-top:6px}
.adj{display:flex;align-items:center;gap:8px;margin-top:6px;padding:8px 10px;border-radius:10px;background:rgba(0,56,168,.08);color:inherit;text-decoration:none;font-size:14px;font-weight:700}
.msg.yo .adj{background:rgba(255,255,255,.15)}
.hilos{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.hilo{width:100%;display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;text-align:left;min-height:64px;padding:8px 12px;border-radius:16px;border:1px solid #D3DEEF;background:#fff;color:#0B2A6B;cursor:pointer}
.hilo.nuevo{border-color:#00B33C;box-shadow:inset 4px 0 0 #00B33C}
.av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:#0038A8;color:#fff;font-weight:900;font-size:18px}
.hx b{display:block;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hx small{display:block;font-size:13px;color:#4A5F8A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hilo time{font-size:12px;color:#4A5F8A}
.ft{padding:8px 10px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #D3DEEF;display:flex;flex-direction:column;gap:8px}
.ft select{width:100%;min-height:44px;border-radius:12px;border:1px solid #B9C9E4;background:#F6F9FE;color:#0B2A6B;font-size:15px;font-weight:700;padding:0 10px}
.row{display:flex;gap:8px;align-items:flex-end}
.row textarea{flex:1;min-height:48px;max-height:120px;resize:none;border-radius:24px;border:1px solid #B9C9E4;background:#F6F9FE;color:#0B2A6B;font-size:16px;padding:12px 16px}
.att,.go{flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;cursor:pointer}
.att{border:1px solid #B9C9E4;background:#fff;color:#0038A8}
.go{border:0;background:#00B33C;color:#fff}
.att svg,.go svg{width:22px;height:22px}
.go:disabled,.att:disabled{opacity:.5}
.st{font-size:13px;color:#B3261E;min-height:0}
input[type=file]{display:none}
</style>
<button class="fab" type="button" aria-label="Mensajes con MARE"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><span class="n" hidden></span></button>
<section class="pan" role="dialog" aria-modal="true" aria-labelledby="mcT" hidden>
 <div class="hd"><button class="ib back" type="button" aria-label="Volver a la bandeja" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="tt"><h2 id="mcT">Mensajes con MARE</h2><small></small></div><button class="ib apps" type="button" aria-label="Buz\u00f3n entre apps" title="Buz\u00f3n entre apps" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/></svg></button><button class="ib x" type="button" aria-label="Cerrar">\u00d7</button></div>
 <div class="bd" aria-live="polite"></div>
 <form class="ft" novalidate hidden>
  <select name="area" aria-label="\u00c1rea"></select>
  <div class="row">
   <input type="file" accept="image/*,video/*,application/pdf">
   <button class="att" type="button" aria-label="Adjuntar foto, video o PDF"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M21 11.5 12.5 20a5 5 0 0 1-7-7L14 4.5a3.3 3.3 0 0 1 4.7 4.7L10.2 17.7a1.7 1.7 0 0 1-2.4-2.4L15.5 7.6"/></svg></button>
   <textarea name="q" rows="1" placeholder="Escriba su mensaje" aria-label="Mensaje"></textarea>
   <button class="go" type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg></button>
  </div>
  <p class="st" role="status"></p>
 </form>
</section>`;
  const $ = s => root.querySelector(s);
  const fab = $('.fab'), pan = $('.pan'), bd = $('.bd'), form = $('form'), sub = $('.hd small'), back = $('.back');
  const area = form.elements.area, q = form.elements.q, file = $('input[type=file]'), att = $('.att'), go = $('.go'), st = $('.st');
  AREAS.forEach(a => { const o = el('option', null, a); o.value = a; area.appendChild(o); });

  /* ---------- datos ---------- */
  const nombre = id => S.nombres[id] || 'Ganadero';
  const cargarNombres = async ids => {
    const faltan = [...new Set(ids)].filter(i => i && !(i in S.nombres));
    if (!faltan.length || !S.user || !S.user.profiles) return;
    try { const ps = await S.user.profiles(faltan); faltan.forEach(i => { S.nombres[i] = (ps && ps[i] && ps[i].name) || ''; }); } catch (e) { faltan.forEach(i => { S.nombres[i] = ''; }); }
  };
  const sinLeer = () => {
    if (!S.listo) return 0;
    let n = (S.msgs[S.uid] || []).filter(m => m.de !== S.uid && (m.t || 0) > (S.leido[S.uid] || 0)).length;
    if (S.staff) n += S.hilos.filter(x => x.id !== S.uid && x.ultimoRol === 'ganadero' && (x.t || 0) > (S.leido[x.id] || 0)).length;
    return n;
  };
  const badge = () => { const n = sinLeer(), b = $('.n'); b.hidden = !n; b.textContent = n > 9 ? '9+' : String(n); fab.setAttribute('aria-label', n ? `Mensajes con MARE, ${n} sin leer` : 'Mensajes con MARE'); };
  let guardando = false, otraVez = false;
  const guardarLeido = async () => {
    if (!S.listo) return; if (guardando) { otraVez = true; return; }
    guardando = true; try { await S.db.doc('data/users/' + S.uid + '/estado').set({ leido: { ...S.leido } }); } catch (e) {}
    guardando = false; if (otraVez) { otraVez = false; guardarLeido(); }
  };
  const marcarLeido = h => { const t = Math.max(0, ...(S.msgs[h] || []).map(m => m.t || 0)); if (t > (S.leido[h] || 0)) { S.leido[h] = t; guardarLeido(); } badge(); };
  const viendo = h => !pan.hidden && S.viendo === h && !document.hidden;

  const escucharHilo = h => {
    if (S.subs[h]) return;
    S.subs[h] = S.db.collection('chats/' + h + '/m').orderBy('t', 'desc').limit(200).onSnapshot(snap => {
      S.msgs[h] = snap.docs.map(x => ({ id: x.id, ...x.data() })).reverse();
      /* el ganadero recibe una respuesta nueva del equipo: la app (Peter) puede avisarle */
      if (h === S.uid && !S.staff) S.msgs[h].forEach(m => {
        if (m.rol === 'mare' && m.t > S.arranque && !S.avisados[m.id]) { S.avisados[m.id] = 1; try { dispatchEvent(new CustomEvent('mare-respuesta', { detail: { area: String(m.area || ''), texto: String(m.texto || '') } })); } catch (e) {} }
      });
      if (!pan.hidden && S.viendo === h) { pintarHilo(h); if (!document.hidden) marcarLeido(h); }
      badge();
    }, () => { delete S.subs[h]; if (S.viendo === h) { bd.textContent = ''; bd.appendChild(el('p', 'empty', 'No se pudieron cargar los mensajes. Revise su conexi\u00f3n.')); } });
  };
  const soltarHilo = h => { if (h && h !== S.uid && S.subs[h]) { try { S.subs[h](); } catch (e) {} delete S.subs[h]; } };
  const escucharBandeja = () => {
    S.subs._b = S.db.collection('chats').orderBy('t', 'desc').limit(300).onSnapshot(snap => {
      S.hilos = snap.docs.map(x => ({ id: x.id, ...x.data() }));
      if (!pan.hidden && !S.viendo) pintarBandeja();
      badge();
    }, () => {});
  };

  /* ---------- pintar ---------- */
  const adjunto = a => {
    const url = typeof a.url === 'string' && /^(https:\/\/|\/_blob\/)/.test(a.url) ? a.url : '/_blob/' + encodeURIComponent(String(a.id || ''));
    const tipo = String(a.tipo || '');
    if (tipo.startsWith('image/')) { const l = el('a'); l.href = url; l.target = '_blank'; l.rel = 'noopener'; const i = el('img'); i.src = url; i.alt = 'Imagen: ' + String(a.nombre || ''); i.loading = 'lazy'; l.appendChild(i); return l; }
    if (tipo.startsWith('video/')) { const v = el('video'); v.src = url; v.controls = true; v.preload = 'metadata'; return v; }
    const l = el('a', 'adj', String(a.nombre || 'Archivo') + ' \u00b7 ' + tam(+a.tam || 0)); l.href = url; l.target = '_blank'; l.rel = 'noopener'; return l;
  };
  const pintarHilo = async h => {
    const lista = S.msgs[h];
    await cargarNombres([h, ...(lista || []).map(m => m.de)]);
    if (pan.hidden || S.viendo !== h) return;
    const otro = S.staff && h !== S.uid;
    sub.textContent = otro ? nombre(h) : 'Le responde el equipo de MARE';
    back.hidden = !S.staff;
    bd.textContent = '';
    bd.appendChild(el('p', 'note', otro ? 'Usted responde como MARE. Elija el \u00e1rea y escriba: el ganadero lo ve en su app.' : 'Aqu\u00ed le responde una persona del equipo de MARE. Elija el \u00e1rea de su consulta. Puede enviar fotos, videos o PDF.'));
    if (!lista) bd.appendChild(el('p', 'empty', 'Cargando mensajes\u2026'));
    else if (!lista.length) bd.appendChild(el('p', 'empty', otro ? 'Escriba el primer mensaje a este ganadero.' : 'A\u00fan no hay mensajes. Escriba el primero.'));
    else for (const m of lista) {
      const yo = m.de === S.uid;
      const b = el('div', 'msg ' + (yo ? 'yo' : 'otro'));
      const quien = m.rol === 'mare' ? 'MARE \u00b7 ' + String(m.area || 'Equipo') : (yo ? 'Usted' : nombre(m.de)) + (m.area ? ' \u00b7 ' + String(m.area) : '');
      b.appendChild(el('span', 'who', quien));
      if (m.texto) b.appendChild(document.createTextNode(String(m.texto)));
      if (m.archivo && m.archivo.id) b.appendChild(adjunto(m.archivo));
      b.appendChild(el('time', 'mt', hora(m.t)));
      bd.appendChild(b);
    }
    form.hidden = false;
    bd.scrollTop = bd.scrollHeight;
  };
  const pintarBandeja = async () => {
    form.hidden = true; back.hidden = true; sub.textContent = 'Bandeja del equipo de MARE';
    const hs = S.hilos.filter(x => x.id !== S.uid);
    await cargarNombres(hs.map(x => x.id));
    if (pan.hidden || S.viendo) return;
    bd.textContent = '';
    bd.appendChild(el('p', 'note', 'Usted ve la bandeja porque es del equipo de MARE. Cada ganadero ve solo su propia conversaci\u00f3n.'));
    if (!hs.length) { bd.appendChild(el('p', 'empty', 'Todav\u00eda no hay conversaciones. Cuando un ganadero escriba, aparecer\u00e1 aqu\u00ed.')); return; }
    const ul = el('ul', 'hilos');
    for (const x of hs) {
      const nuevo = x.ultimoRol === 'ganadero' && (x.t || 0) > (S.leido[x.id] || 0);
      const li = el('li'), b = el('button', 'hilo' + (nuevo ? ' nuevo' : '')); b.type = 'button';
      const nom = nombre(x.id);
      b.appendChild(el('span', 'av', nom.charAt(0).toUpperCase()));
      const hx = el('span', 'hx'); hx.appendChild(el('b', null, nom)); hx.appendChild(el('small', null, (x.area ? String(x.area) + ': ' : '') + String(x.ultimo || ''))); b.appendChild(hx);
      b.appendChild(el('time', null, hora(x.t)));
      b.addEventListener('click', () => abrir(x.id));
      li.appendChild(b); ul.appendChild(li);
    }
    bd.appendChild(ul);
  };
  const render = () => {
    form.hidden = true;
    if (!S.listo) {
      bd.textContent = ''; sub.textContent = '';
      bd.appendChild(el('p', S.fallo ? 'note' : 'empty', S.fallo ? 'Para escribirle a MARE, abra la app con su cuenta de Claude. MARE le comparte el acceso.' : 'Conectando con MARE\u2026'));
      return;
    }
    if (S.staff && !S.viendo) { pintarBandeja(); return; }
    if (!S.viendo) S.viendo = S.uid;
    escucharHilo(S.viendo); pintarHilo(S.viendo); if (!document.hidden) marcarLeido(S.viendo);
  };
  const abrir = h => { if (S.viendo && S.viendo !== h) soltarHilo(S.viendo); S.viendo = h; render(); };

  /* ---------- enviar ---------- */
  const enviar = async (texto, archivo) => {
    texto = (texto || '').trim(); const h = S.viendo;
    if ((!texto && !archivo) || !S.listo || !h || S.enviando) return false;
    S.enviando = true; go.disabled = att.disabled = true; st.textContent = '';
    const rol = S.staff && h !== S.uid ? 'mare' : 'ganadero';
    const m = { de: S.uid, rol, area: area.value, texto: texto.slice(0, 4000), t: Date.now() };
    if (archivo) m.archivo = archivo;
    let ok = false;
    try {
      await S.db.collection('chats/' + h + '/m').add(m);
      await S.db.doc('chats/' + h).set({ ganadero: h, t: m.t, area: m.area, ultimo: (texto || 'Archivo: ' + archivo.nombre).slice(0, 140), ultimoRol: rol, ultimoDe: S.uid });
      S.leido[h] = Math.max(S.leido[h] || 0, m.t); guardarLeido(); ok = true;
    } catch (err) {
      st.textContent = err && err.code === 'quota_exceeded' ? 'La base de mensajes est\u00e1 llena. Avise a MARE.' : 'No se pudo enviar. Revise su conexi\u00f3n e int\u00e9ntelo otra vez.';
    }
    S.enviando = false; go.disabled = att.disabled = false; badge();
    return ok;
  };
  form.addEventListener('submit', async e => { e.preventDefault(); if (await enviar(q.value, null)) { q.value = ''; q.focus(); } });
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  att.addEventListener('click', () => { if (!S.assets) { st.textContent = 'En esta vista no se pueden adjuntar archivos. Pida a MARE acceso como Colaborador.'; return; } file.click(); });
  file.addEventListener('change', async () => {
    const f = file.files && file.files[0]; file.value = ''; if (!f) return;
    if (f.size > 20 * 1048576) { st.textContent = 'El archivo pesa m\u00e1s de 20 MB. Env\u00ede uno m\u00e1s liviano.'; return; }
    if (!/^(image|video)\//.test(f.type) && f.type !== 'application/pdf') { st.textContent = 'Puede enviar fotos, videos o PDF.'; return; }
    st.textContent = 'Subiendo ' + f.name + '\u2026'; att.disabled = true;
    try { const r = await S.assets.upload(f); if (await enviar(q.value, { id: r.id, url: r.url, nombre: f.name.slice(0, 120), tipo: r.contentType || f.type, tam: r.sizeBytes || f.size })) { q.value = ''; st.textContent = ''; } }
    catch (e) { st.textContent = 'No se pudo subir el archivo. Int\u00e9ntelo otra vez.'; }
    att.disabled = false;
  });

  /* ---------- abrir / cerrar ---------- */
  fab.addEventListener('click', () => { if (window.MARE_WA && !S.listo) { window.MARE_WA.abrir(); return; } const isl = HOST && document.querySelector('.island'); $('.hd').style.paddingTop = isl && getComputedStyle(isl).display !== 'none' ? '58px' : ''; pan.hidden = false; $('.apps').hidden = !window.abrirBuzon; render(); $('.x').focus(); });
  $('.apps').addEventListener('click', () => { $('.x').click(); if (window.abrirBuzon) window.abrirBuzon(); });
  $('.x').addEventListener('click', () => { if (S.viendo) marcarLeido(S.viendo); pan.hidden = true; if (S.staff) { soltarHilo(S.viendo); S.viendo = null; } fab.focus(); });
  back.addEventListener('click', () => { soltarHilo(S.viendo); S.viendo = null; render(); });
  pan.addEventListener('keydown', e => { if (e.key === 'Escape') $('.x').click(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !pan.hidden && S.viendo) marcarLeido(S.viendo); });

  /* ---------- arranque ---------- */
  /* data-align: alinea el borde inferior del sobre con el de otro elemento (ej. el bot\u00f3n SALIR) */
  const align = () => {
    const t = (d.alignTop || d.align) && document.querySelector(d.alignTop || d.align), h = HOST && document.querySelector(HOST);
    if (!t || !h || fab.hidden) return;
    const hr = h.getBoundingClientRect(), tr = t.getBoundingClientRect();
    if (!tr.height || !h.offsetHeight) return;
    const k = hr.height / h.offsetHeight || 1;
    fab.style.top = Math.round(d.alignTop ? (tr.top - hr.top) / k : (tr.bottom - hr.top) / k - fab.offsetHeight) + 'px';
  };
  addEventListener('resize', () => requestAnimationFrame(align));
  const show = () => { const b = !!(d.wait && document.querySelector(d.wait)); fab.hidden = b || !!(d.hide && document.querySelector(d.hide)); align(); if (b && !pan.hidden) $('.x').click(); setTimeout(show, 250); };
  const start = async () => {
    (HOST && document.querySelector(HOST) || document.body).appendChild(host);
    fab.hidden = true; show();
    try {
      let cl = null;
      for (let i = 0; i < 80 && !(cl = getClaude()); i++) await new Promise(r => setTimeout(r, 125));
      if (!cl) throw 0;
      const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]);
      if (!db || !user) throw 0;
      const uid = await user.id(); if (!uid) throw 0;
      Object.assign(S, { db, user, uid });
      try { S.staff = !!(await user.canEdit()); } catch (e) {}
      try { S.assets = await cl.use('assets'); } catch (e) {}
      try { const s = await db.doc('data/users/' + uid + '/estado').get(); if (s.exists) Object.assign(S.leido, (s.data() || {}).leido || {}); } catch (e) {}
      S.listo = true;
      escucharHilo(uid);
      if (S.staff) escucharBandeja();
    } catch (e) { S.fallo = true; }
    if (!pan.hidden) render();
    badge();
  };
  /* Para la app: enviar un mensaje del ganadero a un área (por ejemplo la cotización) sin abrir el chat */
  window.mareMensajes = {
    listo: () => S.listo, /* también para el dueño cuando prueba la app como ganadero */
    enviar: async (areaNombre, texto) => {
      if (!S.listo || !S.uid) return false;
      const t = Date.now(), m = { de: S.uid, rol: 'ganadero', area: String(areaNombre || AREAS[0]), texto: String(texto || '').slice(0, 4000), t };
      try {
        await S.db.collection('chats/' + S.uid + '/m').add(m);
        await S.db.doc('chats/' + S.uid).set({ ganadero: S.uid, t, area: m.area, ultimo: m.texto.slice(0, 140), ultimoRol: 'ganadero', ultimoDe: S.uid });
        S.leido[S.uid] = Math.max(S.leido[S.uid] || 0, t); guardarLeido(); badge(); return true;
      } catch (e) { return false; }
    },
    abrir: () => { try { fab.click(); } catch (e) {} }
  };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
