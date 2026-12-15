/* ==========================================================
   Jose Lopez Financiamiento — "La Bóveda de 13 Semanas"
   Un solo bucle rAF reparte el scroll. Todo con respaldo:
   si algo falla, el contenido queda visible.
   ========================================================== */

// ÚNICO lugar donde vive el número de WhatsApp (formato internacional sin "+").
const WHATSAPP_NUMBER = "523121219656";

(function () {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mqDesk = window.matchMedia('(min-width: 1024px)');
  const mqTab = window.matchMedia('(min-width: 700px)');
  const safe = (fn) => { try { fn(); } catch (e) { if (window.console) console.warn(e); } };

  const waLink = (texto) => WHATSAPP_NUMBER
    ? 'https://wa.me/' + WHATSAPP_NUMBER + (texto ? '?text=' + encodeURIComponent(texto) : '')
    : '#contacto';

  /* ---------- 1. Cargador "Apertura de bóveda" (lo primero, para que nunca se quede) ---------- */
  root.classList.add('lock');
  const loader = $('#loader');
  const lPct = $('#lPct');
  const t0 = performance.now();
  let loaderDone = false;
  let started = false;

  function startReady() {
    if (started) return;
    started = true;
    root.classList.add('ready');
    const h1 = $('.hero-h1');
    if (h1) h1.classList.add('in');
    setTimeout(() => safe(showBubble), 5000);
  }
  function closeLoader() {
    if (loaderDone) return;
    loaderDone = true;
    root.classList.remove('lock');
    if (lPct) lPct.textContent = '100';
    if (loader) {
      loader.classList.add('open');
      setTimeout(() => { loader.style.display = 'none'; }, 850);
    }
    setTimeout(startReady, 250);
  }
  function countLoader(now) {
    if (loaderDone) return;
    const p = clamp((now - t0) / 1400);
    if (lPct) lPct.textContent = String(Math.round(p * 100)).padStart(3, '0');
    requestAnimationFrame(countLoader);
  }
  requestAnimationFrame(countLoader);
  const whenLoaded = () => setTimeout(closeLoader, Math.max(0, 1400 - (performance.now() - t0)));
  if (document.readyState === 'complete') whenLoaded(); else window.addEventListener('load', whenLoaded, { once: true });
  setTimeout(closeLoader, 2200);
  setTimeout(() => { root.classList.remove('lock'); startReady(); if (loader) loader.style.display = 'none'; }, 3200);

  /* ---------- 2. Marca jsok: a partir de aquí los estados ocultos iniciales aplican ---------- */
  root.classList.add('jsok');

  /* ---------- 3. WhatsApp ---------- */
  function setWa(a) {
    a.href = waLink(a.dataset.msg || '');
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  safe(function () {
    if (!WHATSAPP_NUMBER) {
      root.classList.add('no-wa');
      const miss = $('#waMiss'); if (miss) miss.hidden = false;
      const sb = $('#fSubmit'); if (sb) sb.style.display = 'none';
      const ft = $('#footTel'); if (ft) ft.textContent = 'Escríbenos pronto por WhatsApp';
      return;
    }
    $$('[data-wa]').forEach(setWa);
    const ft = $('#footTel'); if (ft) { ft.href = waLink(''); ft.target = '_blank'; ft.rel = 'noopener noreferrer'; }
  });
  function showBubble() {
    const b = $('#waBubble'); if (!b || !WHATSAPP_NUMBER) return;
    b.classList.add('show');
    setTimeout(() => b.classList.remove('show'), 4000);
  }

  /* ---------- 4. Constructores decorativos ---------- */
  // Canto de las monedas: 18 capas
  safe(function () {
    $$('[data-edge]').forEach((e) => {
      let h = '';
      for (let i = 0; i < 18; i++) h += '<i style="--i:' + i + '"></i>';
      e.innerHTML = h;
    });
  });
  // Coronas de 13 marcas
  function crown(svg) {
    if (!svg) return;
    let h = '<circle class="r" r="226"/><circle class="r" r="196" opacity=".4"/>';
    for (let i = 0; i < 13; i++) {
      const a = (i * 2 * Math.PI) / 13 - Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      h += '<line class="m" x1="' + (c * 236).toFixed(1) + '" y1="' + (s * 236).toFixed(1) + '" x2="' + (c * 284).toFixed(1) + '" y2="' + (s * 284).toFixed(1) + '"/>';
      h += '<circle class="c" cx="' + (c * 262).toFixed(1) + '" cy="' + (s * 262).toFixed(1) + '" r="4"/>';
    }
    svg.innerHTML = h;
  }
  safe(() => { crown($('#crownMan')); crown($('#crownCon')); });

  // Anillo de 13 nodos del hero
  const ring = $('#ring');
  let ringNodes = [];
  safe(function () {
    if (!ring) return;
    let h = '<circle class="orb" r="92"/><circle class="orb" r="80" stroke-dasharray="1 4"/>';
    for (let i = 0; i < 13; i++) {
      const a = (i * 2 * Math.PI) / 13 - Math.PI / 2;
      const c = Math.cos(a), s = Math.sin(a);
      h += '<line class="tick" x1="' + (c * 85).toFixed(2) + '" y1="' + (s * 85).toFixed(2) + '" x2="' + (c * 89).toFixed(2) + '" y2="' + (s * 89).toFixed(2) + '"/>';
      h += '<circle class="n" cx="' + (c * 92).toFixed(2) + '" cy="' + (s * 92).toFixed(2) + '" r="2.6"/>';
      h += '<text x="' + (c * 103).toFixed(2) + '" y="' + (s * 103).toFixed(2) + '">S' + (i + 1) + '</text>';
    }
    ring.innerHTML = h;
    ringNodes = $$('.n', ring);
  });

  // Ciclo vivo: semana del hero sincronizada con el anillo
  safe(function () {
    const liveN = $('#liveN');
    const segs = $$('#segs i');
    let k = 4;
    function paint() {
      if (liveN) liveN.textContent = k;
      segs.forEach((s, i) => s.classList.toggle('on', i < k));
      ringNodes.forEach((n, i) => n.classList.toggle('act', i === k - 1));
    }
    paint();
    if (reduce) return;
    setInterval(function () {
      if (document.hidden) return;
      k = k % 13 + 1;
      if (k === 1) { ring && ring.classList.add('flash'); setTimeout(() => ring && ring.classList.remove('flash'), 700); }
      paint();
    }, 1100);
  });

  /* ---------- 5. Revelado con triple respaldo ---------- */
  const pending = new Set($$('.rv, .rv-h'));
  let io = null;
  const counted = new WeakSet();

  function tween(from, to, ms, cb, done) {
    const s = performance.now();
    (function f(now) {
      const p = clamp((now - s) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      cb(lerp(from, to, e));
      if (p < 1) requestAnimationFrame(f); else if (done) done();
    })(s);
  }
  function countUp(el) {
    if (counted.has(el)) return;
    counted.add(el);
    const target = parseFloat(el.dataset.count);
    if (reduce) { el.textContent = target; return; }
    el.textContent = '0';
    if (window.anime) {
      const o = { v: 0 };
      window.anime({ targets: o, v: target, round: 1, duration: 1600, easing: 'easeOutExpo', update: () => { el.textContent = o.v; }, complete: () => { el.textContent = target; } });
    } else {
      tween(0, target, 1600, (v) => { el.textContent = Math.round(v); }, () => { el.textContent = target; });
    }
  }
  function show(el) {
    if (!pending.has(el)) return;
    pending.delete(el);
    el.classList.add('in');
    if (io) io.unobserve(el);
    safe(() => {
      if (el.matches('[data-count]')) countUp(el);
      $$('[data-count]', el).forEach(countUp);
    });
  }
  function geo() {
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      // también revela lo que ya quedó arriba (scroll rápido): nunca se queda oculto
      if (r.top < window.innerHeight * 0.94) show(el);
    });
  }
  safe(function () {
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) show(e.target); }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      pending.forEach((el) => io.observe(el));
    }
  });
  if (reduce) pending.forEach(show);

  /* ---------- 6. Partículas (hero y contacto) ---------- */
  function Particles(canvas, opt) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, pts = [], vis = true, running = false;
    const mouse = { x: -999, y: -999 };
    function size() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = r.width; h = r.height;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(fresh) {
      return {
        x: Math.random() * w, y: fresh ? Math.random() * h : (opt.rain ? -10 : h + 10),
        vx: (Math.random() - 0.5) * 0.25, vy: (opt.rain ? 1 : -1) * (0.15 + Math.random() * 0.45),
        r: 0.8 + Math.random() * 1.8, a: 0.3 + Math.random() * 0.6
      };
    }
    function init() { size(); pts = []; for (let i = 0; i < opt.count; i++) pts.push(make(true)); }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduce) {
          if (opt.pointer) {
            const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
            if (d2 < 14000) { const d = Math.sqrt(d2) || 1; p.x += (dx / d) * 1.6; p.y += (dy / d) * 1.6; }
          }
          p.x += p.vx; p.y += p.vy;
          if (p.y < -12 || p.y > h + 12 || p.x < -12 || p.x > w + 12) pts[i] = make(false);
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = 'rgba(255,226,154,' + p.a + ')'; ctx.fill();
        if (opt.link) {
          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
            if (d2 < 12100) {
              ctx.strokeStyle = 'rgba(244,201,93,' + (0.22 * (1 - Math.sqrt(d2) / 110)).toFixed(3) + ')';
              ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
        }
      }
    }
    function loop() { if (!running) return; frame(); requestAnimationFrame(loop); }
    function run(on) { if (on && !running && !reduce) { running = true; loop(); } else if (!on) running = false; }
    init(); frame();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { vis = es[0].isIntersecting; run(vis && !document.hidden); }).observe(canvas);
    } else run(true);
    document.addEventListener('visibilitychange', () => run(vis && !document.hidden));
    window.addEventListener('resize', () => { init(); frame(); });
    if (opt.pointer) {
      window.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      }, { passive: true });
    }
  }
  safe(() => Particles($('#heroCanvas'), { count: window.innerWidth >= 1024 ? 80 : 36, link: true, pointer: true }));
  safe(() => Particles($('#contactCanvas'), { count: 30, link: false, rain: true }));

  /* ---------- 7. Marquesinas ---------- */
  const mqs = $$('[data-mq]').map((el) => ({
    el, track: $('.mq-track', el), dir: parseFloat(el.dataset.dir) || -1, speed: parseFloat(el.dataset.speed) || 1,
    sc: parseFloat(el.dataset.scroll) || 0, x: 0, half: 0, paused: false
  }));
  function measureMq() { mqs.forEach((m) => { m.half = m.track.scrollWidth / 2; }); }
  mqs.forEach((m) => {
    m.el.addEventListener('pointerenter', () => { m.paused = true; });
    m.el.addEventListener('pointerleave', () => { m.paused = false; });
  });
  let dirFactor = 1;

  /* ---------- 8. Estado del scroll y bucle principal ---------- */
  const hdr = $('#hdr');
  const progress = $('#progress');
  const heroText = $('#heroText');
  const stagePar = $('#stagePar');
  const hgrid = $('#hgrid');
  const man = $('#manifiesto');
  const manText = $('#manText');
  const crownMan = $('#crownMan');
  const hs = $('#como-funciona');
  const track = $('#track');
  const stepsWrap = $('.steps-wrap');
  const rail = $('.rail');
  const panels = $$('.panel');
  const cal = $('#calendario');
  const cells = $$('#cells .cell');
  const calN = $('#calN');
  const cardsEl = $$('#cards .card');
  const compGrid = $('#compGrid');
  const bigTilt = $('#bigTilt');
  const floor = $('#floor');
  const paraSec = $('#para-ti');
  const paraText = $('#paraText');
  const ticketWrap = $('.ticket-wrap');
  const ticket = $('#ticket');
  const contact = $('#contacto');
  const cGlow = $('#cGlow');
  const fWrap = $('#fWrap');
  const fcard = $('#fcard');
  const foot = $('.foot');
  const wordmark = $('#wordmark');
  const topArc = $('#topArc');
  const heroTilt = $('#heroTilt');
  const spyLinks = $$('.nav a');
  const spyIds = ['reglas', 'como-funciona', 'simulador', 'calendario', 'preguntas'];

  // Manifiesto: separar en palabras
  let words = [], marks = [];
  safe(function () {
    if (!manText) return;
    function wrapText(node) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((tk) => {
        if (!tk) return;
        if (/^\s+$/.test(tk)) frag.appendChild(document.createTextNode(tk));
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = tk; frag.appendChild(s); }
      });
      return frag;
    }
    Array.from(manText.childNodes).forEach((n) => {
      if (n.nodeType === 3) manText.replaceChild(wrapText(n), n);
      else if (n.nodeType === 1) { const f = wrapText(n); n.textContent = ''; n.appendChild(f); }
    });
    words = $$('.w', manText);
    marks = $$('.mk', manText).map((m) => ({ el: m, ws: $$('.w', m) }));
    if (reduce) { words.forEach((w) => w.classList.add('on')); marks.forEach((m) => m.el.classList.add('on')); }
  });
  let litCount = -1;

  // Altura del scroll horizontal fijado
  function hsSize() {
    if (!hs || !track) return;
    if (mqDesk.matches) {
      const max = Math.max(0, track.offsetWidth - window.innerWidth);
      hs.style.setProperty('--hs-h', (max + window.innerHeight) + 'px');
    } else {
      hs.style.removeProperty('--hs-h');
      track.style.transform = '';
    }
  }

  // Lluvia de monedas (una vez)
  let rained = false;
  function coinRain(sectionTop) {
    if (rained || reduce) { rained = true; return; }
    rained = true;
    const cv = $('#rain'); if (!cv) return;
    const r = cal.getBoundingClientRect();
    cv.width = r.width; cv.height = r.height;
    const c = cv.getContext('2d');
    const y0 = Math.max(0, -sectionTop);
    const list = [];
    for (let i = 0; i < 60; i++) list.push({ x: Math.random() * r.width, y: y0 - Math.random() * 300, vy: 3 + Math.random() * 5, s: 8 + Math.random() * 10, ph: Math.random() * 6.28, sp: 0.1 + Math.random() * 0.15 });
    const start = performance.now();
    (function f(now) {
      const t = now - start;
      c.clearRect(0, 0, cv.width, cv.height);
      list.forEach((p) => {
        p.y += p.vy; p.ph += p.sp;
        const sx = Math.abs(Math.cos(p.ph));
        c.save(); c.translate(p.x, p.y); c.scale(Math.max(.15, sx), 1);
        const g = c.createRadialGradient(-p.s * .3, -p.s * .3, 1, 0, 0, p.s);
        g.addColorStop(0, '#FFE29A'); g.addColorStop(.6, '#D9A441'); g.addColorStop(1, '#9C6F1F');
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.s, 0, 6.283); c.fill();
        c.restore();
      });
      if (t < 2500) requestAnimationFrame(f); else c.clearRect(0, 0, cv.width, cv.height);
    })(start);
  }

  // Puntero: inclinación de la moneda y del boleto
  const ptr = { x: 0, y: 0 };
  let heroRX = 0, heroRY = 0, tkRX = 0, tkRY = 0, tkTX = 0, tkTY = 0;
  window.addEventListener('pointermove', (e) => {
    ptr.x = e.clientX / window.innerWidth - 0.5;
    ptr.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });
  if (ticketWrap) {
    ticketWrap.addEventListener('pointermove', (e) => {
      if (!mqDesk.matches) return;
      const r = ticketWrap.getBoundingClientRect();
      tkTX = ((e.clientX - r.left) / r.width - 0.5) * 12;
      tkTY = -((e.clientY - r.top) / r.height - 0.5) * 10;
    });
    ticketWrap.addEventListener('pointerleave', () => { tkTX = 0; tkTY = 0; });
  }

  let lastY = window.scrollY, vel = 0, frameN = 0, ticking = true, lastNow = performance.now();
  let mainLoopReady = false;

  function tick(now) {
    requestAnimationFrame(tick);
    safe(function () {
      const dt = Math.min(48, now - lastNow) / 16.67; lastNow = now;
      const sy = window.scrollY || window.pageYOffset;
      const ih = window.innerHeight, iw = window.innerWidth;
      const dy = sy - lastY;
      vel = lerp(vel, dy, 0.15);
      const max = Math.max(1, document.documentElement.scrollHeight - ih);
      const sp = clamp(sy / max);
      frameN++;

      // progreso, encabezado, volver arriba
      if (progress) progress.style.transform = 'scaleX(' + sp.toFixed(4) + ')';
      if (topArc) topArc.style.strokeDashoffset = (131.9 * (1 - sp)).toFixed(1);
      if (hdr) {
        hdr.classList.toggle('solid', sy > 20);
        if (!root.classList.contains('lock') && !($('#menu') && $('#menu').classList.contains('open'))) {
          if (dy > 4 && sy > 200) hdr.classList.add('hide');
          else if (dy < -4 || sy < 120) hdr.classList.remove('hide');
        }
      }
      lastY = sy;

      // hero: parallax, desvanecer texto, inclinación de la moneda
      if (sy < ih * 1.3) {
        if (stagePar && !reduce) stagePar.style.transform = 'translate3d(0,' + (sy * -0.15).toFixed(1) + 'px,0)';
        if (heroText) heroText.style.opacity = String(clamp(1 - sy / (ih * 0.7))).slice(0, 5);
        if (hgrid) hgrid.style.transform = 'translate3d(0,' + (sy * 0.12).toFixed(1) + 'px,0)';
        if (heroTilt && mqDesk.matches && !reduce) {
          heroRY = lerp(heroRY, ptr.x * 24, 0.06); heroRX = lerp(heroRX, -ptr.y * 18, 0.06);
          heroTilt.style.transform = 'rotateY(' + heroRY.toFixed(2) + 'deg) rotateX(' + heroRX.toFixed(2) + 'deg)';
        }
      }

      // marquesinas
      const target = dy < -0.5 ? -1 : 1;
      dirFactor = lerp(dirFactor, target, 0.08);
      if (!reduce) {
        mqs.forEach((m) => {
          if (!m.half || m.paused) return;
          const boost = 1 + Math.min(Math.abs(vel), 40) * m.sc * 0.12;
          m.x += m.dir * m.speed * boost * dirFactor * dt;
          if (m.x <= -m.half) m.x += m.half;
          if (m.x > 0) m.x -= m.half;
          m.track.style.transform = 'translate3d(' + m.x.toFixed(1) + 'px,0,0)';
        });
      }

      // S1 manifiesto
      if (man && words.length && !reduce) {
        const r = man.getBoundingClientRect();
        if (r.bottom > -100 && r.top < ih + 100) {
          const p = clamp(-r.top / Math.max(1, r.height - ih));
          const lit = Math.round(clamp((p - 0.05) / 0.82) * words.length);
          if (lit !== litCount) {
            litCount = lit;
            words.forEach((w, i) => w.classList.toggle('on', i < lit));
            marks.forEach((m) => m.el.classList.toggle('on', m.ws.length > 0 && m.ws.every((w) => w.classList.contains('on'))));
          }
          if (crownMan) crownMan.style.setProperty('--rot', (p * 200).toFixed(1) + 'deg');
        }
      }

      // S3 cómo funciona
      if (hs && track) {
        const r = hs.getBoundingClientRect();
        if (mqDesk.matches) {
          const maxX = Math.max(0, track.offsetWidth - iw);
          const p = clamp(-r.top / Math.max(1, r.height - ih));
          track.style.transform = 'translate3d(' + (-p * maxX).toFixed(1) + 'px,0,0)';
          if (rail) { rail.style.setProperty('--rp', p.toFixed(4)); rail.style.setProperty('--rot', (p * 720).toFixed(1) + 'deg'); }
        } else if (stepsWrap) {
          const sr = stepsWrap.getBoundingClientRect();
          const p = clamp((ih * 0.6 - sr.top) / Math.max(1, sr.height));
          stepsWrap.style.setProperty('--vp', p.toFixed(4));
          stepsWrap.style.setProperty('--rot', (p * 720).toFixed(1) + 'deg');
        }
        if (r.bottom > 0 && r.top < ih) {
          panels.forEach((pn) => {
            if (pn.classList.contains('act')) return;
            const b = pn.getBoundingClientRect();
            if (b.left < iw * 0.62 && b.right > iw * 0.38 && b.top < ih * 0.85 && b.bottom > ih * 0.15) pn.classList.add('act');
          });
        }
      }

      // S4 boleto
      if (ticketWrap && ticket) {
        const r = ticketWrap.getBoundingClientRect();
        if (r.bottom > -50 && r.top < ih + 50) {
          const t = clamp((ih - r.top) / (ih * 0.75));
          const ease = 1 - Math.pow(1 - t, 2);
          tkRX = lerp(tkRX, tkTY, 0.1); tkRY = lerp(tkRY, tkTX, 0.1);
          ticket.style.transform = 'perspective(1200px) translateY(' + ((1 - ease) * 60).toFixed(1) + 'px) rotateX(' + ((1 - ease) * 24 + tkRX).toFixed(2) + 'deg) rotateY(' + tkRY.toFixed(2) + 'deg)';
        }
      }

      // S5 calendario
      if (cal && cells.length) {
        const r = cal.getBoundingClientRect();
        if (r.bottom > -50 && r.top < ih + 50) {
          let n;
          if (reduce) n = 14;
          else if (mqTab.matches) {
            const p = clamp(-r.top / Math.max(1, r.height - ih));
            n = Math.round(clamp((p - 0.04) / 0.8) * 14);
          } else {
            const g = $('#cells').getBoundingClientRect();
            const p = clamp((ih * 0.9 - g.top) / (g.height + ih * 0.1));
            n = Math.round(p * 14);
          }
          cells.forEach((c, i) => c.classList.toggle('flip', i < n));
          if (calN) calN.textContent = Math.min(13, n);
          if (n >= 14) coinRain(r.top);
        }
      }

      // S6 compromisos
      if (compGrid) {
        const r = compGrid.getBoundingClientRect();
        if (mqDesk.matches) {
          if (r.bottom > -50 && r.top < ih + 50) {
            const p = clamp((ih * 0.45 - r.top) / Math.max(1, r.height));
            const ry = p * 540;
            if (bigTilt && !reduce) bigTilt.style.transform = 'rotateY(' + ry.toFixed(1) + 'deg) rotateX(' + (Math.sin(p * 6.283) * 10).toFixed(1) + 'deg)';
            if (floor) floor.style.setProperty('--fs', (0.7 + 0.3 * Math.abs(Math.cos(ry * Math.PI / 180))).toFixed(3));
            cardsEl.forEach((li, i) => {
              if (i >= cardsEl.length - 1) return;
              const nxt = cardsEl[i + 1].getBoundingClientRect();
              const stickyNext = ih * 0.14 + (i + 1) * 26;
              const q = clamp(1 - (nxt.top - stickyNext) / Math.max(1, li.offsetHeight));
              li.style.transform = q > 0.001 ? 'scale(' + (1 - 0.06 * q).toFixed(4) + ')' : '';
              li.style.filter = q > 0.001 ? 'brightness(' + (1 - 0.45 * q).toFixed(3) + ')' : '';
            });
          }
        } else {
          if (bigTilt) bigTilt.style.transform = '';
          cardsEl.forEach((li) => { li.style.transform = ''; li.style.filter = ''; });
        }
      }

      // S7 para ti
      if (paraSec && paraText) {
        const r = paraSec.getBoundingClientRect();
        if (r.bottom > -50 && r.top < ih + 50) {
          const t = clamp((ih - r.top) / (ih * 0.9));
          paraText.style.transform = 'scale(' + (0.88 + 0.12 * t).toFixed(3) + ')';
          paraText.style.setProperty('--ls', (0.05 - 0.06 * t).toFixed(3) + 'em');
        }
      }

      // S9 contacto
      if (contact) {
        const r = contact.getBoundingClientRect();
        if (r.bottom > -50 && r.top < ih + 50) {
          const t = clamp((ih - r.top) / (ih + r.height * 0.4));
          if (cGlow) { cGlow.style.setProperty('--gs', (0.5 + 0.7 * t).toFixed(3)); cGlow.style.setProperty('--go', (0.4 + 0.6 * t).toFixed(3)); }
          if (crownMan === null) { /* noop */ }
          if (fWrap && fcard) {
            const fr = fWrap.getBoundingClientRect();
            const t2 = clamp((ih - fr.top) / (ih * 0.7));
            fcard.style.transform = 'perspective(1200px) rotateX(' + ((1 - t2) * 14).toFixed(2) + 'deg)';
          }
        }
      }

      // Pie
      if (foot && wordmark) {
        const r = foot.getBoundingClientRect();
        if (r.top < ih + 100) wordmark.style.setProperty('--fill', (clamp((ih - r.top) / (r.height * 0.85)) * 100).toFixed(1) + '%');
      }

      // scroll-spy y respaldo por geometría (cada ~8 cuadros)
      if (frameN % 8 === 0) {
        let cur = -1;
        spyIds.forEach((id, i) => { const s = document.getElementById(id); if (s && s.getBoundingClientRect().top <= ih * 0.35) cur = i; });
        const end = document.getElementById('para-ti');
        if (end && end.getBoundingClientRect().top <= ih * 0.35 && cur === 3) cur = -1;
        const href = cur >= 0 ? '#' + spyIds[cur] : null;
        spyLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === href));
        if (pending.size) geo();
      }
      mainLoopReady = true;
    });
  }
  requestAnimationFrame(tick);

  // respaldos de revelado por geometría
  let geoRaf = 0;
  const geoSoon = () => { if (geoRaf) return; geoRaf = requestAnimationFrame(() => { geoRaf = 0; geo(); }); };
  window.addEventListener('scroll', geoSoon, { passive: true });
  window.addEventListener('resize', geoSoon);
  setTimeout(geo, 2000);
  setTimeout(geo, 3500);
  geo();

  function onResize() { hsSize(); measureMq(); }
  window.addEventListener('resize', onResize);
  if (mqDesk.addEventListener) mqDesk.addEventListener('change', onResize);
  window.addEventListener('load', () => { onResize(); setTimeout(onResize, 800); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
  onResize();
  setTimeout(onResize, 1500);

  /* ---------- 9. Interacciones ---------- */
  // Menú móvil
  safe(function () {
    const burger = $('#burger'), menu = $('#menu');
    if (!burger || !menu) return;
    function setMenu(open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      root.classList.toggle('lock', open);
      if (open && hdr) hdr.classList.remove('hide');
    }
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    mqDesk.addEventListener && mqDesk.addEventListener('change', () => { if (mqDesk.matches) setMenu(false); });
  });

  // Foco de luz en tarjetas
  safe(function () {
    $$('.glow').forEach((c) => c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
  });

  // Botones magnéticos (solo con puntero fino)
  safe(function () {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduce) return;
    $$('.mag').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px');
        b.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  });

  // Acordeón
  safe(function () {
    const items = $$('#acc .qa');
    items.forEach((it) => {
      const btn = $('button', it);
      btn.addEventListener('click', () => {
        const open = !it.classList.contains('open');
        items.forEach((o) => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
        if (open) { it.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      });
    });
  });

  // Volver arriba
  safe(function () {
    const b = $('#toTop');
    if (b) b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
  });

  /* ---------- 10. Simulador ---------- */
  safe(function () {
    const input = $('#monto');
    if (!input) return;
    const fmtInt = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const fmtDec = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const money = (v) => (Math.abs(v - Math.round(v)) < 0.005 ? fmtInt : fmtDec).format(v);
    const els = { p: $('#rPrest'), c: $('#rCuota'), t: $('#rTotal') };
    const cur = { p: 5000, c: 500, t: 6500 };
    const cta = $('#simCta'), ctaT = $('#simCtaT');
    const pills = $$('.pill');
    function tw(key, to) {
      const from = cur[key];
      cur[key] = to;
      if (reduce) { els[key].textContent = money(to); return; }
      tween(from, to, 450, (v) => { els[key].textContent = money(v); }, () => { els[key].textContent = money(to); });
    }
    function digits(s) { return (s || '').replace(/\D/g, '').slice(0, 9); }
    function update(v) {
      const cuota = Math.round(v * 10) / 100;
      const total = Math.round(cuota * 13 * 100) / 100;
      tw('p', v); tw('c', cuota); tw('t', total);
      if (cta && ctaT) {
        if (v > 0) {
          ctaT.textContent = 'Quiero este préstamo de ' + money(v);
          cta.dataset.msg = 'Hola Jose, quiero un préstamo de ' + money(v) + '. Según la simulación serían 13 cuotas semanales de ' + money(cuota) + '.';
        } else {
          ctaT.textContent = 'Quiero mi préstamo';
          cta.dataset.msg = 'Hola Jose, quiero información sobre un préstamo.';
        }
        if (WHATSAPP_NUMBER) setWa(cta);
      }
      pills.forEach((p) => p.classList.toggle('on', parseInt(p.dataset.v, 10) === v));
    }
    input.addEventListener('input', () => {
      const d = digits(input.value);
      const v = d ? parseInt(d, 10) : 0;
      input.value = d ? v.toLocaleString('en-US') : '';
      update(v);
    });
    pills.forEach((p) => p.addEventListener('click', () => {
      const v = parseInt(p.dataset.v, 10);
      input.value = v.toLocaleString('en-US');
      update(v);
    }));
    update(parseInt(digits(input.value), 10) || 0);
  });

  /* ---------- 11. Formulario → WhatsApp ---------- */
  safe(function () {
    const form = $('#form');
    if (!form) return;
    const msg = $('#fMsg');
    const monto = $('#f-monto');
    const fmt = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    monto.addEventListener('input', () => {
      const d = monto.value.replace(/\D/g, '').slice(0, 9);
      monto.value = d ? parseInt(d, 10).toLocaleString('en-US') : '';
    });
    $('#f-nombre').addEventListener('input', () => { $('#f-nombre').parentNode.classList.remove('err'); msg.textContent = ''; msg.classList.remove('ok'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) { msg.textContent = 'El WhatsApp no está disponible por ahora.'; return; }
      const nombre = $('#f-nombre').value.trim();
      if (!nombre) {
        $('#f-nombre').parentNode.classList.add('err');
        msg.classList.remove('ok');
        msg.textContent = 'Dinos tu nombre para saber con quién platicamos.';
        $('#f-nombre').focus();
        return;
      }
      const d = monto.value.replace(/\D/g, '');
      const motivo = $('#f-motivo').value;
      const extra = $('#f-extra').value.trim();
      let t = 'Hola Jose, soy ' + nombre + '. Quiero información de un préstamo';
      if (d) t += ' de ' + fmt.format(parseInt(d, 10));
      if (motivo && motivo !== 'Otro') t += ' para ' + motivo.toLowerCase();
      t += '. Me interesa pagarlo en 13 cuotas semanales del 10%.';
      if (extra) t += ' ' + extra;
      const url = waLink(t);
      msg.classList.add('ok');
      msg.textContent = 'Abriendo WhatsApp…';
      const w = window.open(url, '_blank', 'noopener');
      if (!w) window.location.href = url;
    });
  });

})();
