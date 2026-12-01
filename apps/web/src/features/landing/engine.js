let mounted = false;

export function mountLanding() {
if (mounted) return;
mounted = true;

const root = document.documentElement;
const RM = root.classList.contains('rm');
const mqRM = matchMedia('(prefers-reduced-motion: reduce)');
if (mqRM.addEventListener) mqRM.addEventListener('change', () => location.reload());
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const range = (v, a, b) => clamp((v - a) / (b - a));
const eOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const eOutQuint = t => 1 - Math.pow(1 - t, 5);
const eInOutQuint = t => (t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2);
const EASE = 'cubic-bezier(.16,1,.3,1)';
const VH = () => window.innerHeight;
const pageTop = el => el.getBoundingClientRect().top + window.scrollY;
const usd = n => '$' + Math.round(n).toLocaleString('en-US');
const pad2 = n => String(n).padStart(2, '0');
const mmss = s => pad2(Math.floor(s / 60)) + ':' + pad2(Math.floor(s % 60));
const isMobile = () => window.innerWidth <= 860;

const CANCEL = { cancelled: true };
function makeRun() { return { cancelled: false, timers: new Set() }; }
function wait(run, ms) {
  return new Promise((res, rej) => {
    if (run.cancelled) return rej(CANCEL);
    const t = { rej };
    t.id = setTimeout(() => { run.timers.delete(t); run.cancelled ? rej(CANCEL) : res(); }, ms);
    run.timers.add(t);
  });
}
function cancelRun(run) {
  if (!run) return;
  run.cancelled = true;
  run.timers.forEach(t => { clearTimeout(t.id); t.rej(CANCEL); });
  run.timers.clear();
}

const tweens = new Set();
function tween(dur, update, done) {
  const tw = { start: performance.now(), dur, update, done };
  tweens.add(tw);
  return tw;
}
function runTweens(now) {
  tweens.forEach(tw => {
    const t = clamp((now - tw.start) / tw.dur);
    tw.update(t);
    if (t >= 1) { tweens.delete(tw); tw.done && tw.done(); }
  });
}

$$('.split').forEach(el => {
  const parts = [];
  el.childNodes.forEach(n => { if (n.nodeName === 'BR') parts.push('\n'); else parts.push(n.textContent); });
  const raw = parts.join(' ').replace(/[ \t]+/g, ' ').trim();
  const text = raw.replace(/\s*\n\s*/g, ' ');
  el.textContent = '';
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = text;
  el.appendChild(sr);
  const words = raw.replace(/\s*\n\s*/g, ' \n ').split(' ');
  let i = 0;
  words.forEach((w, k, arr) => {
    if (w === '\n') { el.appendChild(document.createElement('br')); return; }
    const o = document.createElement('span');
    o.className = 'w';
    o.setAttribute('aria-hidden', 'true');
    const n = document.createElement('span');
    n.textContent = w;
    n.style.setProperty('--i', i++);
    o.appendChild(n);
    el.appendChild(o);
    if (k < arr.length - 1 && arr[k + 1] !== '\n') el.appendChild(document.createTextNode(' '));
  });
});
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
}, { rootMargin: '0px 0px -12% 0px' });
$$('.split, .hbars').forEach(el => (RM ? el.classList.add('in') : revealIO.observe(el)));

const Smooth = {
  on: FINE && !RM,
  cur: window.scrollY, target: window.scrollY, lastSet: window.scrollY,
  mode: null, tw: null, locked: false,
  init() {
    if (!this.on) return;
    addEventListener('wheel', e => this.wheel(e), { passive: false });
    addEventListener('scroll', () => {
      if (Math.abs(window.scrollY - this.lastSet) > 2) {
        this.cur = this.target = this.lastSet = window.scrollY;
        this.mode = null;
      }
    }, { passive: true });
  },
  max() { return root.scrollHeight - VH(); },
  wheel(e) {
    if (e.ctrlKey || this.locked) return;
    let d = e.deltaY;
    if (e.deltaMode === 1) d *= 16; else if (e.deltaMode === 2) d *= VH();
    if (Math.abs(e.deltaX) > Math.abs(d)) return;
    e.preventDefault();
    if (this.mode !== 'lerp') this.cur = this.target = window.scrollY;
    this.target = clamp(this.target + d, 0, this.max());
    this.mode = 'lerp';
  },
  to(y, cb) {
    y = clamp(y, 0, root.scrollHeight - VH());
    if (!this.on) {
      window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
      if (cb) setTimeout(cb, RM ? 50 : 900);
      return;
    }
    const from = window.scrollY, dist = Math.abs(y - from);
    this.tw = { from, to: y, start: performance.now(), dur: clamp(500 + dist * 0.22, 700, 1700), cb };
    this.mode = 'tween';
  },
  tick(now, dt) {
    if (!this.mode) return;
    if (this.mode === 'lerp') {
      this.cur = lerp(this.cur, this.target, 1 - Math.pow(0.0009, dt));
      if (Math.abs(this.target - this.cur) < 0.4) { this.cur = this.target; this.mode = null; }
    } else {
      const tw = this.tw, t = clamp((now - tw.start) / tw.dur);
      this.cur = lerp(tw.from, tw.to, eInOutQuint(t));
      if (t >= 1) { this.mode = null; this.target = this.cur; tw.cb && tw.cb(); }
    }
    window.scrollTo(0, this.cur);
    this.lastSet = window.scrollY;
  }
};
Smooth.init();

function goTo(hash, cb) {
  const el = hash === '#main' ? document.body : $(hash);
  if (!el) return;
  const navH = parseFloat(getComputedStyle(root).getPropertyValue('--nav-h')) || 68;
  const y = hash === '#main' ? 0 : pageTop(el) - navH - 12;
  Smooth.to(y, () => {
    const f = hash === '#main' ? $('#main') : el;
    if (!f.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT)$/.test(f.tagName)) f.setAttribute('tabindex', '-1');
    f.focus({ preventScroll: true });
    cb && cb();
  });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const hash = a.getAttribute('href');
  e.preventDefault();
  if (hash === '#') return;
  const startDemo = a.hasAttribute('data-start-demo');
  goTo(hash, startDemo ? () => Demo.start() : null);
});

const nav = $('.nav');

const COL = { agent: [255, 95, 21], tenant: [255, 168, 92], idle: [214, 192, 175] };
const WCOL = { agent: [255, 95, 21], tenant: [70, 40, 22], idle: [160, 132, 112] };
function makeNoise() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), d = x.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random(), dark = v < 0.5;
    d.data[i] = dark ? 60 : 255; d.data[i + 1] = dark ? 22 : 246; d.data[i + 2] = dark ? 4 : 232;
    d.data[i + 3] = Math.abs(v - 0.5) * 2 * 150;
  }
  x.putImageData(d, 0, 0);
  return c;
}
function charAmp(ch) {
  if (/[a-z0-9]/i.test(ch)) return 0.5 + Math.random() * 0.5;
  if (ch === ' ') return 0.28;
  return 0.08;
}
function makeOrbRenderer(c, o) {
  const ctx = c.getContext('2d');
  const st = { amp: 0, col: (o.bg ? COL.agent : COL.idle).slice(), ripples: [], lastRip: 0, w: 1, h: 1, k: 1, lx: 0, ly: 0, tlx: 0, tly: 0, done: false, pattern: null, visible: true };
  new IntersectionObserver(es => es.forEach(e => (st.visible = e.isIntersecting)), { threshold: 0 }).observe(c);
  function resize() {
    const r = c.getBoundingClientRect();
    st.w = Math.max(1, r.width); st.h = Math.max(1, r.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    st.k = o.maxPx ? Math.min(dpr, o.maxPx / st.w) : dpr;
    c.width = Math.round(st.w * st.k); c.height = Math.round(st.h * st.k);
    st.done = false; st.pattern = null;
  }
  const mix = (c1, c2, m) => c1.map((v, i) => Math.round(v + (c2[i] - v) * m));
  const PEACH = [255, 214, 176], WHITE = [255, 248, 240];
  const LAYERS = o.bg
    ? [{ s: 1.16, a: 0.1, sp: 0.45, o: 0, m: 0.75 }, { s: 1.0, a: 0.17, sp: 0.62, o: 1.3, m: 0.55 }, { s: 0.86, a: 0.34, sp: 0.85, o: 2.1, m: 0.32 }, { s: 0.73, a: 0.62, sp: 1.1, o: 3.3, m: 0.12 }, { s: 0.6, a: 1, sp: 1.35, o: 4.2, m: 0 }]
    : [{ s: 1.0, a: 0.2, sp: 0.7, o: 0, m: 0.45 }, { s: 0.86, a: 0.42, sp: 1.0, o: 2.1, m: 0.2 }, { s: 0.7, a: 1, sp: 1.4, o: 4.2, m: 0 }];
  function draw(now, V) {
    if (!st.visible || (RM && st.done)) return;
    const t = now / 1000, w = st.w, h = st.h, cx = w / 2, cy = h / 2;
    let target;
    if (V.mode === 'ring') target = 0.18 + 0.16 * (0.5 + 0.5 * Math.sin(t * 7.5)) * (Math.sin(t * 2.4) > 0 ? 1 : 0.25);
    else if (V.mode === 'idle') target = 0.05;
    else target = V.target;
    if (o.bg) target = 0.22 + 0.08 * Math.sin(t * 0.8) + target * 0.6;
    if (RM) target = 0.25;
    st.amp += (target - st.amp) * (o.bg ? 0.07 : 0.22);
    const goal = COL[V.speaker] || (o.bg || V.mode !== 'ring' ? COL.agent : COL.idle);
    for (let i = 0; i < 3; i++) st.col[i] += (goal[i] - st.col[i]) * 0.05;
    st.lx += (st.tlx - st.lx) * 0.05; st.ly += (st.tly - st.ly) * 0.05;
    const base = st.col.map(Math.round), [r, g, b] = base, A = st.amp, R = w * o.R;

    ctx.setTransform(st.k, 0, 0, st.k, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);

    const glowR = R * (o.bg ? 1.85 : 1.55) * (1 + A * 0.22);
    const gr = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, glowR);
    gr.addColorStop(0, `rgba(${r},${g},${b},${(o.bg ? 0.34 : 0.3) + A * 0.18})`);
    gr.addColorStop(0.55, `rgba(${mix(base, PEACH, 0.5)},${o.bg ? 0.14 : 0.1})`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(cx, cy, glowR, 0, Math.PI * 2); ctx.fill();

    const ringEvery = o.bg ? 2400 : 900;
    if (A > 0.62 && now - st.lastRip > 320 && V.mode !== 'ring') { st.ripples.push({ t: now }); st.lastRip = now; }
    if ((V.mode === 'ring' || o.bg) && now - st.lastRip > ringEvery) { st.ripples.push({ t: now }); st.lastRip = now; }
    const life = o.bg ? 3600 : 1600;
    st.ripples = st.ripples.filter(rp => now - rp.t < life);
    st.ripples.forEach(rp => {
      const k = (now - rp.t) / life, e = eOutExpo(k);
      ctx.strokeStyle = `rgba(${r},${g},${b},${(o.bg ? 0.42 : 0.55) * (1 - k)})`;
      ctx.lineWidth = o.bg ? 1.4 : 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, R * (0.95 + e * (o.bg ? 0.9 : 0.85)), 0, Math.PI * 2); ctx.stroke();
    });

    const N = 80;
    LAYERS.forEach((L, li) => {
      const col = mix(base, PEACH, L.m);
      ctx.beginPath();
      const pts = [];
      for (let i = 0; i < N; i++) {
        const th = (i / N) * Math.PI * 2;
        const d = 1 +
          (0.05 + A * 0.16) * Math.sin(3 * th + t * L.sp * 1.6 + L.o) +
          (0.03 + A * 0.11) * Math.sin(5 * th - t * L.sp * 2.2 + L.o * 1.3) +
          A * 0.07 * Math.sin(7 * th + t * L.sp * 3.4) +
          0.02 * Math.sin(2 * th + t * 0.6 + li);
        const rr = R * L.s * d * (0.94 + A * 0.12);
        pts.push([cx + Math.cos(th) * rr, cy + Math.sin(th) * rr]);
      }
      for (let i = 0; i <= N; i++) {
        const p0 = pts[i % N], p1 = pts[(i + 1) % N];
        const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
        if (i === 0) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(p0[0], p0[1], mx, my);
      }
      ctx.closePath();
      const rs = R * L.s;
      const hx = cx + rs * (-0.32 + 0.24 * st.lx + 0.05 * Math.cos(t * 0.35));
      const hy = cy + rs * (-0.36 + 0.24 * st.ly + 0.05 * Math.sin(t * 0.35));
      const lt = mix(col, [255, 255, 255], 0.45), dk = [Math.round(col[0] * 0.78), Math.round(col[1] * 0.6), Math.round(col[2] * 0.48)];
      const fg = ctx.createRadialGradient(hx, hy, rs * 0.04, cx, cy, rs * 1.12);
      fg.addColorStop(0, `rgba(${WHITE},${L.a})`);
      fg.addColorStop(0.28, `rgba(${lt},${L.a})`);
      fg.addColorStop(0.66, `rgba(${col},${L.a})`);
      fg.addColorStop(1, `rgba(${dk},${L.a})`);
      ctx.fillStyle = fg;
      ctx.fill();
      if (L.a === 1) {

        ctx.save();
        ctx.clip();
        const rim = ctx.createRadialGradient(cx - rs * 0.2, cy - rs * 0.25, rs * 0.55, cx, cy, rs * 1.08);
        rim.addColorStop(0, 'rgba(255,230,205,0)');
        rim.addColorStop(0.82, 'rgba(255,230,205,0)');
        rim.addColorStop(1, 'rgba(255,226,196,.55)');
        ctx.fillStyle = rim;
        ctx.fillRect(cx - rs * 1.4, cy - rs * 1.4, rs * 2.8, rs * 2.8);
        const sp = ctx.createRadialGradient(hx, hy, 0, hx, hy, rs * 0.3);
        sp.addColorStop(0, 'rgba(255,255,255,.75)');
        sp.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sp;
        ctx.fillRect(hx - rs * 0.3, hy - rs * 0.3, rs * 0.6, rs * 0.6);
        ctx.restore();
      }
    });

    if (o.grain) {
      if (!st.pattern) {
        st.pattern = ctx.createPattern(makeNoise(), 'repeat');
        try { st.pattern.setTransform(new DOMMatrix().scale(1 / st.k)); } catch (e) {}
      }
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = st.pattern;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    if (RM) st.done = true;
  }
  return { resize, draw, st };
}

const Orb = {
  target: 0, speaker: null, mode: 'idle', visible: true, list: [],
  feed(ch) { Orb.target = Math.max(Orb.target * 0.6, charAmp(ch)); },
  init() {
    this.list.push(makeOrbRenderer($('#orb'), { R: 0.25, grain: true }));
    const bg = $('#hero-orb');
    if (bg) {
      const r = makeOrbRenderer(bg, { R: 0.24, bg: true, maxPx: 760 });
      this.list.push(r);
      if (FINE && !RM) {
        const hero = $('.hero');
        hero.addEventListener('pointermove', e => {
          const b = bg.getBoundingClientRect();
          r.st.tlx = clamp((e.clientX - (b.left + b.width / 2)) / (b.width / 2), -1, 1);
          r.st.tly = clamp((e.clientY - (b.top + b.height / 2)) / (b.height / 2), -1, 1);
        });
        hero.addEventListener('pointerleave', () => { r.st.tlx = r.st.tly = 0; });
      }
    }
    this.resize();
  },
  resize() { this.list.forEach(r => r.resize()); },
  draw(now) {
    this.list.forEach(r => r.draw(now, this));
    this.target *= 0.9;
  }
};

const Wave = {
  c: $('#wave'), ctx: null, w: 0, h: 0, dpr: 1, hist: [], amp: 0, target: 0, speaker: null, last: 0, visible: false, staticDone: false,
  init() { this.ctx = this.c.getContext('2d'); this.resize(); },
  resize() {
    const r = this.c.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.c.width = Math.round(this.w * this.dpr); this.c.height = Math.round(this.h * this.dpr);
    const n = Math.ceil(this.w / 2 / 6) + 1;
    this.hist = Array.from({ length: n }, () => ({ v: 0.02, s: null }));
    this.staticDone = false;
  },
  feed(ch) { Wave.target = Math.max(Wave.target * 0.6, charAmp(ch)); },
  draw(now) {
    if (!this.visible || (RM && this.staticDone)) return;
    this.amp += (this.target - this.amp) * 0.3;
    this.target *= 0.9;
    if (now - this.last > 42) {
      this.last = now;
      const v = this.speaker ? Math.max(0.03, this.amp * (0.55 + Math.random() * 0.45)) : 0.025 + 0.012 * Math.sin(now / 260);
      this.hist.unshift({ v, s: this.speaker });
      this.hist.pop();
    }
    const ctx = this.ctx, w = this.w, h = this.h, cx = w / 2, cy = h / 2, n = this.hist.length;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (let k = 0; k < n; k++) {
      const { v, s } = this.hist[k];
      const c = WCOL[s] || WCOL.idle;
      const fade = Math.pow(1 - k / n, 0.7);
      const hh = Math.max(1.5, v * h * 0.42);
      ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(s ? 0.92 : 0.4) * fade})`;
      const x = k * 6;
      ctx.fillRect(cx + x, cy - hh, 3, hh * 2);
      ctx.fillRect(cx - x - 3, cy - hh, 3, hh * 2);
    }
    if (RM) this.staticDone = true;
  }
};

function Transcript(list, viewport) {
  return {
    clear() { list.innerHTML = ''; list.style.transform = ''; },
    fit() {
      const over = list.offsetHeight - viewport.clientHeight;
      list.style.transform = over > 0 ? `translateY(${-over}px)` : '';
    },
    add(who, label) {
      $$('.tx-line', list).forEach(l => l.classList.add('done'));
      const li = document.createElement('li');
      li.className = 'tx-line ' + who;
      li.innerHTML = `<span class="tx-who">${label}</span><span class="tx-text"></span>`;
      list.appendChild(li);
      void li.offsetWidth;
      li.classList.add('show');
      this.fit();
      return li.querySelector('.tx-text');
    }
  };
}
function parse(text) {
  const segs = [], re = /\[([^\]]+)\]\{(\w+)\}/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) segs.push({ t: text.slice(last, m.index) });
    segs.push({ t: m[1], f: m[2] });
    last = re.lastIndex;
  }
  if (last < text.length) segs.push({ t: text.slice(last) });
  return segs;
}
async function typeSegs(run, textEl, segs, cps, hooks) {
  if (RM) {
    segs.forEach(s => {
      if (s.f) { const tok = document.createElement('span'); tok.className = 'tok lit'; tok.textContent = s.t; textEl.appendChild(tok); hooks.onToken && hooks.onToken(tok, s.f); }
      else textEl.appendChild(document.createTextNode(s.t));
    });
    hooks.onFlow && hooks.onFlow();
    return;
  }
  const caret = document.createElement('span');
  caret.className = 'caret';
  textEl.appendChild(caret);
  let n = 0;
  try {
    for (const s of segs) {
      let host = textEl, tok = null;
      if (s.f) { tok = document.createElement('span'); tok.className = 'tok'; textEl.insertBefore(tok, caret); host = tok; }
      const node = document.createTextNode('');
      if (host === textEl) textEl.insertBefore(node, caret); else host.appendChild(node);
      for (const ch of s.t) {
        node.data += ch;
        n++;
        hooks.onChar && hooks.onChar(ch);
        if (n % 5 === 0) hooks.onFlow && hooks.onFlow();
        let d = (1000 / cps) * (0.7 + Math.random() * 0.6);
        if (ch === ',') d += 130; else if ('.?!'.includes(ch)) d += 250;
        await wait(run, d);
      }
      if (tok) { tok.classList.add('lit'); hooks.onToken && hooks.onToken(tok, s.f); }
    }
  } finally {
    caret.remove();
    hooks.onFlow && hooks.onFlow();
  }
}

const Hero = {
  stage: $('#stage'),
  lines: [
    { w: 'agent', t: "Alder Street Apartments, after-hours line. I'm the automated assistant. What's going on?" },
    { w: 'tenant', t: 'Hi, this is [Maria Delgado]{tenant}. Water is pouring out from [under my kitchen sink]{issue}.' },
    { w: 'agent', t: "I'm sorry, Maria. Let's stop the water first. There's a valve under the sink. Can you turn it clockwise?" },
    { w: 'tenant', t: "Okay... it stopped. I'm at [1420 Alder Street, unit 3B]{unit}." },
    { w: 'agent', t: "Thank you. I've marked this [urgent]{priority}, and [Lone Star Plumbing]{vendor} is on the way, [arriving around 3:30]{eta}. I'll text you when they're close." }
  ],
  chips: {
    tenant: ['tenant', 'Maria Delgado'], issue: ['issue', 'active_leak'], unit: ['unit', '3B'],
    priority: ['priority', 'urgent'], vendor: ['vendor', 'Lone Star'], eta: ['eta', '03:30']
  },
  run: null, gen: 0, visible: true, timerId: null,
  init() {
    this.tx = Transcript($('#hero-tx'), $('.tx-viewport', this.stage));
    this.wo = $('#wo-new');
    this.pms = $('.st-pms', this.stage);
    this.toast = $('#sms-toast');
    this.timer = $('.st-timer', this.stage);
    this.liveTxt = $('.live-txt', this.stage);
    $('#hero-replay').addEventListener('click', () => this.start());
    if (RM) $('#hero-replay').hidden = true;
    new IntersectionObserver(es => es.forEach(e => {
      this.visible = e.isIntersecting;
      Orb.visible = e.isIntersecting;
      if (e.isIntersecting && this.waiting) { this.waiting(); this.waiting = null; }
    }), { threshold: 0.05 }).observe(this.stage);
  },
  spk(who) { $$('.spk', this.stage).forEach(s => s.classList.toggle('on', !!who && s.classList.contains('spk-' + who))); },
  reset() {
    this.tx.clear();
    this.wo.classList.remove('show', 'complete');
    $$('.f', this.wo).forEach(f => f.classList.remove('filled', 'flash'));
    this.pms.classList.remove('has-urgent');
    this.toast.classList.remove('show');
    $$('.fly', this.stage).forEach(f => f.remove());
    this.stage.classList.remove('on-call');
    this.timer.textContent = '00:00';
    clearInterval(this.timerId);
    this.liveTxt.textContent = 'Incoming call';
    Orb.speaker = null;
  },
  fill(f) {
    const field = $(`.f[data-f="${f}"]`, this.wo);
    field.classList.add('filled', 'flash');
    setTimeout(() => field.classList.remove('flash'), 1000);
    if (f === 'priority') this.pms.classList.add('has-urgent');
  },
  fly(tok, f) {
    if (RM) { this.fill(f); return; }
    const [k, v] = this.chips[f];
    const dd = $(`.f[data-f="${f}"] dd`, this.wo);
    const sr = this.stage.getBoundingClientRect(), a = tok.getBoundingClientRect(), b = dd.getBoundingClientRect();
    const chip = document.createElement('span');
    chip.className = 'fly';
    chip.innerHTML = `<span style="color:var(--tide)">${k}:</span> ${v}`;
    this.stage.appendChild(chip);
    const x0 = a.left - sr.left - 10, y0 = a.top - sr.top - 6;
    const x1 = b.left - sr.left - 4, y1 = b.top - sr.top - 6;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const bow = Math.min(90, len * 0.22);
    const mx = x0 + dx / 2 + nx * bow, my = y0 + dy / 2 + ny * bow;
    chip.style.transform = `translate(${x0}px,${y0}px)`;
    chip.style.opacity = '0';
    tween(1150, t => {
      const e = eOutQuint(t), u = 1 - e;
      const x = u * u * x0 + 2 * u * e * mx + e * e * x1;
      const y = u * u * y0 + 2 * u * e * my + e * e * y1;
      const pop = t < 0.12 ? eOutExpo(t / 0.12) : 1;
      chip.style.opacity = String(pop * (1 - range(t, 0.78, 1)));
      chip.style.transform = `translate(${x}px,${y}px) scale(${0.9 + 0.12 * pop - 0.1 * range(t, 0.7, 1)})`;
      if (t > 0.72 && !chip._filled) { chip._filled = true; this.fill(f); }
    }, () => chip.remove());
  },
  async play(run) {
    this.reset();
    if (RM) return this.staticState();
    this.spk('ring');
    Orb.mode = 'ring';
    await wait(run, 1700);
    Orb.mode = 'talk';
    this.stage.classList.add('on-call');
    this.liveTxt.textContent = 'Answered in 0.8 s';
    const t0 = performance.now();
    this.timerId = setInterval(() => { this.timer.textContent = mmss((performance.now() - t0) / 1000); }, 250);
    await wait(run, 400);
    this.wo.classList.add('show');
    for (const L of this.lines) {
      this.spk(L.w);
      Orb.speaker = L.w;
      const el = this.tx.add(L.w, L.w === 'agent' ? 'Daysaver agent' : 'Maria');
      await typeSegs(run, el, parse(L.t), L.w === 'agent' ? 38 : 31, {
        onChar: Orb.feed, onFlow: () => this.tx.fit(), onToken: (tok, f) => this.fly(tok, f)
      });
      Orb.speaker = null;
      this.spk(null);
      await wait(run, 480);
    }
    $$('.tx-line', $('#hero-tx')).forEach(l => l.classList.add('done'));
    await wait(run, 700);
    this.wo.classList.add('complete');
    clearInterval(this.timerId);
    this.liveTxt.textContent = 'Call ended';
    this.stage.classList.remove('on-call');
    Orb.mode = 'idle';
    await wait(run, 500);
    this.toast.classList.add('show');
    await wait(run, 7000);
  },
  staticState() {
    this.lines.forEach(L => {
      const el = this.tx.add(L.w, L.w === 'agent' ? 'Daysaver agent' : 'Maria');
      parse(L.t).forEach(s => {
        if (s.f) { const t = document.createElement('span'); t.className = 'tok lit'; t.textContent = s.t; el.appendChild(t); this.fill(s.f); }
        else el.appendChild(document.createTextNode(s.t));
      });
    });
    this.tx.fit();
    this.wo.classList.add('show', 'complete');
    this.liveTxt.textContent = 'Call ended';
    this.timer.textContent = '03:12';
    this.toast.classList.add('show');
    Orb.mode = 'idle';
  },
  async start() {
    cancelRun(this.run);
    const gen = ++this.gen;
    if (RM) { this.reset(); this.staticState(); return; }
    while (gen === this.gen) {
      if (!this.visible) await new Promise(r => (this.waiting = r));
      if (gen !== this.gen) return;
      this.run = makeRun();
      try { await this.play(this.run); } catch (e) { if (e !== CANCEL) throw e; return; }
    }
  }
};

const SCEN = {
  maint: {
    ctx: 'Inbound call to Riverside Lofts, 11:42 PM', caller: 'Devon',
    lines: [
      ['agent', "Riverside Lofts after-hours line, I'm the automated assistant. How can I help?"],
      ['caller', "Hey, my AC stopped working and it's 84 degrees in here. I'm in 5C."],
      ['agent', 'Thanks, Devon. Is the thermostat screen on, and is any air coming out of the vents?'],
      ['caller', "The screen's on and the fan runs, but the air is warm."],
      ['agent', "That sounds like the compressor. It isn't dangerous overnight, so I've booked Arctic Air for 8 AM and opened a work order."],
      ['agent', "I'll text you a confirmation now. Anything else tonight?"],
      ['caller', "No, that's great. Thanks."]
    ],
    acts: [
      { after: 1, ic: 'user', t: 'Matched caller to Devon Brooks, Unit 5C', sys: 'PMS', rec: 'Tenant record' },
      { after: 3, ic: 'spark', t: 'Triage: likely compressor fault, not an emergency', sys: 'PMS', rec: 'Emergency rules' },
      { after: 4, ic: 'doc', t: 'Work order WO-4822 opened, HVAC, high priority', sys: 'PMS', rec: 'Work orders' },
      { after: 4, ic: 'cal', t: 'Arctic Air booked for Wed, 8:00 AM', sys: 'PMS', rec: 'Vendor schedule' },
      { after: 5, ic: 'msg', t: 'Confirmation texted to Devon', sys: 'CRM', rec: 'Contact timeline' }
    ]
  },
  lease: {
    ctx: 'Inbound call to The Linden, 1:06 PM', caller: 'Jordan',
    lines: [
      ['agent', "Thanks for calling The Linden. I'm the automated leasing assistant. Are you asking about an apartment?"],
      ['caller', 'Yes, the two-bedroom on your listing. Is it available mid-November?'],
      ['agent', 'It is. Unit 204 is $2,050 a month and opens November 15. Any pets?'],
      ['caller', 'One cat. And I make about $6,800 a month.'],
      ['agent', 'Cats are welcome, and that income qualifies. Would Saturday at 11 work for a tour?'],
      ['caller', 'Saturday at 11 is perfect.'],
      ['agent', "You're booked. I'll text you the address and where to park."]
    ],
    acts: [
      { after: 1, ic: 'user', t: 'New lead created: Jordan Reyes', sys: 'CRM', rec: 'Leasing pipeline' },
      { after: 3, ic: 'check', t: 'Qualified: move-in Nov 15, 1 cat, income 3.3x rent', sys: 'CRM', rec: 'Lead profile' },
      { after: 5, ic: 'cal', t: 'Tour booked: Sat 11:00 AM, The Linden #204', sys: 'PMS', rec: 'Showing calendar' },
      { after: 6, ic: 'msg', t: 'Address and parking details texted', sys: 'CRM', rec: 'Contact timeline' }
    ]
  },
  rent: {
    ctx: 'Outbound call from Alder Street Apartments, 9:04 AM', caller: 'Priya',
    lines: [
      ['agent', "Hi, is this Priya Natarajan? I'm the automated assistant for Alder Street Apartments, calling about October rent."],
      ['caller', 'Oh, yes. I meant to pay that this week.'],
      ['agent', 'No problem. Your balance is $1,800, and a $50 late fee applies after the 5th. Can I text you a payment link?'],
      ['caller', "Yes, please. I'll pay it Friday."],
      ['agent', "Done. I've noted Friday. If anything changes, just reply to the text. Have a good day, Priya."]
    ],
    acts: [
      { after: 0, ic: 'dollar', t: 'Balance checked: $1,800 due, Unit 2A', sys: 'PMS', rec: 'Tenant ledger' },
      { after: 3, ic: 'msg', t: 'Payment link sent by text', sys: 'PMS', rec: 'Payments' },
      { after: 3, ic: 'cal', t: 'Promise to pay logged for Friday, Oct 6', sys: 'CRM', rec: 'Contact timeline' },
      { after: 4, ic: 'bell', t: 'Follow-up call set for Saturday if unpaid', sys: 'CRM', rec: 'Tasks' }
    ]
  }
};
const Demo = {
  root: $('#demo'), btn: $('#call-btn'), scen: 'maint', run: null, calling: false, timerId: null,
  init() {
    this.tx = Transcript($('#demo-tx'), $('.dtx', this.root));
    this.acts = $('#act-list');
    this.live = $('#demo-live');
    this.ctx = $('#scen-ctx');
    this.time = $('#call-time');
    this.who = $('#who-now');
    this.radios = $$('.scen [role="radio"]');
    this.hl = $('.scen .hl');
    this.btn.addEventListener('click', () => (this.calling ? this.stop(true) : this.start()));
    this.radios.forEach((r, i) => {
      r.addEventListener('click', () => this.select(r.dataset.s));
      r.addEventListener('keydown', e => {
        let j = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % this.radios.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + this.radios.length) % this.radios.length;
        if (j !== null) { e.preventDefault(); this.radios[j].focus(); this.select(this.radios[j].dataset.s); }
      });
    });
    new IntersectionObserver(es => es.forEach(e => (Wave.visible = e.isIntersecting)), { threshold: 0 }).observe($('.wave-wrap'));
    this.moveHl();
  },
  moveHl() {
    const r = this.radios.find(x => x.getAttribute('aria-checked') === 'true');
    if (!r) return;
    this.hl.style.setProperty('--w', r.offsetWidth + 'px');
    this.hl.style.transform = `translateX(${r.offsetLeft}px)`;
  },
  select(s) {
    if (s === this.scen) return;
    const was = this.calling;
    this.stop(false);
    this.scen = s;
    this.radios.forEach(r => {
      const on = r.dataset.s === s;
      r.setAttribute('aria-checked', String(on));
      r.tabIndex = on ? 0 : -1;
    });
    this.ctx.textContent = SCEN[s].ctx;
    this.moveHl();
    this.resetView();
    if (was) this.start();
  },
  resetView() {
    this.tx.clear();
    this.root.classList.remove('started');
    this.acts.innerHTML = '<li class="act-ph" aria-hidden="true"><i></i><span><i></i><i></i></span></li>'.repeat(3);
    this.time.textContent = '00:00';
    this.who.textContent = '';
  },
  addAct(a) {
    if ($('.act-ph', this.acts)) this.acts.innerHTML = '';
    const li = document.createElement('li');
    li.className = 'act';
    li.innerHTML = `<span class="ai"><svg class="ic"><use href="#i-${a.ic}"/></svg></span><span>${a.t}<small><b>${a.sys}</b>${a.rec}</small></span>`;
    this.acts.appendChild(li);
    void li.offsetWidth;
    li.classList.add('show');
  },
  stop(manual) {
    cancelRun(this.run);
    this.run = null;
    clearInterval(this.timerId);
    this.calling = false;
    this.root.classList.remove('calling');
    Wave.speaker = null;
    $$('.caret', this.root).forEach(c => c.remove());
    if (manual) { this.who.textContent = 'Call ended'; this.live.textContent = 'Call ended.'; }
  },
  async start() {
    if (this.calling) return;
    this.resetView();
    this.calling = true;
    this.root.classList.add('calling', 'started');
    const S = SCEN[this.scen];
    const run = (this.run = makeRun());
    const t0 = performance.now();
    this.timerId = setInterval(() => { this.time.textContent = mmss((performance.now() - t0) / 1000); }, 250);
    this.live.textContent = 'Call started. ' + S.ctx + '.';
    try {
      this.who.textContent = 'Connecting';
      await wait(run, RM ? 200 : 700);
      for (let i = 0; i < S.lines.length; i++) {
        const [w, text] = S.lines[i];
        const label = w === 'agent' ? 'Daysaver agent' : S.caller;
        const who = w === 'agent' ? 'agent' : 'tenant';
        Wave.speaker = who;
        this.who.textContent = label + ' speaking';
        const el = this.tx.add(w === 'agent' ? 'agent' : 'tenant', label);
        await typeSegs(run, el, [{ t: text }], w === 'agent' ? 40 : 33, { onChar: Wave.feed, onFlow: () => this.tx.fit() });
        this.live.textContent = label + ': ' + text;
        Wave.speaker = null;
        await wait(run, RM ? 500 : 380);
        for (const a of S.acts.filter(x => x.after === i)) { this.addAct(a); await wait(run, RM ? 100 : 420); }
      }
      $$('.tx-line', $('#demo-tx')).forEach(l => l.classList.add('done'));
      this.stop(false);
      this.who.textContent = 'Call ended. Everything above is saved.';
      this.live.textContent = 'Call ended. ' + S.acts.length + ' records updated.';
    } catch (e) { if (e !== CANCEL) throw e; }
  }
};

const Story = {
  track: $('#day-track'),
  K: [[0, 167], [0.19, 169], [0.29, 540], [0.45, 556], [0.54, 780], [0.7, 788], [0.79, 1080], [1, 1080]],
  B: [0, 0.25, 0.5, 0.75, 1],
  lastP: -1, mins: 167,
  init() {
    this.chs = $$('.ch', this.track);
    this.copy = this.chs.map(c => $('.ch-copy', c));
    this.scene = this.chs.map(c => $('.ch-scene', c));
    this.cache = this.chs.map(() => ({ o: -1 }));
    this.steps0 = $$('.s-step', this.chs[0]).map(el => ({ el, at: parseFloat(el.dataset.at), on: false }));
    this.rows = $$('.calls li', this.chs[1]).map(li => ({ el: li, spans: $$('.st > span', li), state: -1 }));
    this.rentCount = $('#rent-count'); this.rentBar = $('#rent-bar');
    this.stages = $('#lead-stages'); this.stageSpans = $$('span', this.stages); this.stageHl = $('.hl', this.stages);
    this.qual = $$('.qual li', this.chs[2]); this.slot = $('#lead-slot');
    this.hrs = $('#hrs'); this.cnts = $$('.stats .cnt', this.chs[3]); this.hbars = $$('.hours-bar i', this.chs[3]);
    this.timeEl = $('#day-time'); this.timeSub = $('#day-time-sub');
    this.sunG = $('#sun-g');
    this.sunEls = $$('.sun-b, .sun-glow', this.sunG); this.moonEls = $$('.moon-b, .moon-glow', this.sunG);
    this.railBtns = $$('.day-rail button'); this.railFill = $('#rail-fill');

    const g = $('#dial-ticks'), NS = 'http://www.w3.org/2000/svg';
    this.ticks = [];
    for (let i = 0; i < 96; i++) {
      const m = i * 15, a = (m / 1440) * 360, hour = i % 4 === 0;
      const ln = document.createElementNS(NS, 'line');
      ln.setAttribute('x1', 120); ln.setAttribute('x2', 120);
      ln.setAttribute('y1', hour ? 226 : 228); ln.setAttribute('y2', hour ? 236 : 233);
      ln.setAttribute('transform', `rotate(${a} 120 120)`);
      const night = m < 360 || m > 1080;
      ln.setAttribute('class', 'tk' + (hour ? ' h' : '') + (night ? ' night' : ''));
      g.appendChild(ln);
      this.ticks.push({ el: ln, m, lit: false });
    }
    this.railBtns.forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.jump;
      const at = [0.06, 0.37, 0.62, 0.9][i];
      Smooth.to(this.top + at * (this.h - VH()));
    }));
    if (RM) this.renderStatic();
  },
  measure() {
    this.top = pageTop(this.track); this.h = this.track.offsetHeight;
    const sh = $('.day-sticky', this.track).offsetHeight;
    this.fit = this.scene.map(s => {
      const avail = sh - s.offsetTop - 14, h = s.offsetHeight;
      return h > avail && avail > 120 ? Math.max(0.62, avail / h) : 1;
    });
    this.cache.forEach(c => (c.o = -1));
    this.lastP = -1;
  },
  progress(y) { return clamp((y - this.top) / Math.max(1, this.h - VH())); },
  timeAt(p) {
    const K = this.K;
    for (let i = 0; i < K.length - 1; i++) {
      if (p <= K[i + 1][0]) {
        const l = range(p, K[i][0], K[i + 1][0]);
        const travel = K[i + 1][1] - K[i][1] > 30;
        return lerp(K[i][1], K[i + 1][1], travel ? eInOutQuint(l) : l);
      }
    }
    return K[K.length - 1][1];
  },
  fmt(mins) {
    const h = Math.floor(mins / 60) % 24, m = Math.floor(mins % 60);
    return { h: String(h % 12 || 12), m: pad2(m), ap: h < 12 ? 'AM' : 'PM' };
  },
  setTime(mins) {
    const f = this.fmt(mins), key = f.h + f.m + f.ap;
    if (key === this.lastKey) return;
    this.lastKey = key;
    const d = s => [...s].map(c => `<span class="d">${c}</span>`).join('');
    this.timeEl.innerHTML = `${d(f.h)}<span class="colon">:</span>${d(f.m)}<span class="ap">${f.ap}</span>`;
    const hr = Math.floor(mins / 60);
    this.timeSub.textContent = hr < 6 ? 'Tuesday, before sunrise' : hr < 12 ? 'Tuesday morning' : hr < 17 ? 'Tuesday afternoon' : 'Tuesday, end of the workday';
  },
  dial(mins) {
    const deg = (mins / 1440) * 360;
    this.sunG.style.transform = `rotate(${deg}deg)`;
    const c = Math.cos((deg * Math.PI) / 180);
    const s = clamp(0.5 - c * 3);
    this.sunEls.forEach(e => (e.style.opacity = s));
    this.moonEls.forEach(e => (e.style.opacity = 1 - s));
    this.ticks.forEach(t => {
      const lit = t.m >= 165 && t.m <= mins + 0.5;
      if (lit !== t.lit) { t.lit = lit; t.el.style.opacity = lit ? 0.95 : ''; }
    });
  },
  update(y) {
    const p = this.progress(y);
    if (p === this.lastP) return;
    this.lastP = p;
    const mins = (this.mins = this.timeAt(p));
    this.setTime(mins);
    this.dial(mins);
    const B = this.B;
    for (let i = 0; i < 4; i++) {
      const s = B[i], e = B[i + 1];
      const fin = i === 0 ? 1 : range(p, s - 0.015, s + 0.035);
      const fout = i === 3 ? 1 : 1 - range(p, e - 0.035, e + 0.015);
      const o = Math.min(eOutQuint(fin), eOutQuint(fout));
      const ty = (1 - eOutQuint(fin)) * 32 - (1 - eOutQuint(fout)) * 32;
      const c = this.cache[i];
      if (Math.abs(o - c.o) > 0.001 || Math.abs(ty - c.ty) > 0.1) {
        c.o = o; c.ty = ty;
        this.copy[i].style.opacity = o;
        this.copy[i].style.transform = `translate3d(0,${ty}px,0)`;
        this.scene[i].style.opacity = o;
        this.scene[i].style.transform = `translate3d(0,${ty * 1.5}px,0) scale(${(this.fit ? this.fit[i] : 1) * (0.97 + 0.03 * o)})`;
      }
    }
    this.scenes([range(p, 0.0, 0.21), range(p, 0.27, 0.47), range(p, 0.52, 0.72), range(p, 0.77, 0.96)]);
    const active = Math.min(3, Math.floor(p * 4 + 0.0001));
    this.railBtns.forEach((b, i) => b.classList.toggle('on', i === active));
    this.railFill.style.transform = `scaleX(${p})`;
  },
  scenes(lp) {

    this.steps0.forEach(s => { const on = lp[0] >= s.at; if (on !== s.on) { s.on = on; s.el.classList.toggle('on', on); } });

    this.rows.forEach((r, i) => {
      const a = 0.05 + i * 0.15, b = a + 0.12;
      const st = lp[1] < a ? 0 : lp[1] < b ? 1 : 2;
      if (st !== r.state) { r.state = st; r.spans.forEach((sp, j) => sp.classList.toggle('on', j === st)); }
    });
    const rent = lerp(31940, 48210, range(lp[1], 0.04, 0.92));
    const rs = usd(rent);
    if (rs !== this.rentLast) { this.rentLast = rs; this.rentCount.textContent = rs; }
    this.rentBar.style.transform = `scaleX(${rent / 61400})`;

    const si = lp[2] < 0.3 ? 0 : lp[2] < 0.74 ? 1 : 2;
    if (si !== this.si) {
      this.si = si;
      this.stageHl.style.transform = `translateX(${si * 100}%)`;
      this.stageSpans.forEach((s, i) => s.classList.toggle('on', i === si));
    }
    this.qual.forEach((q, i) => q.classList.toggle('ok', lp[2] >= 0.1 + i * 0.13));
    this.slot.classList.toggle('on', lp[2] >= 0.78);

    const hv = (6.5 * eOutQuint(range(lp[3], 0.02, 0.5))).toFixed(1);
    if (hv !== this.hrsLast) { this.hrsLast = hv; this.hrs.textContent = hv; }
    this.cnts.forEach((c, i) => {
      const to = +c.dataset.to, k = eOutQuint(range(lp[3], 0.08 + i * 0.04, 0.55 + i * 0.04));
      const v = c.dataset.fmt === 'usd' ? usd(to * k) : String(Math.round(to * k));
      if (c._v !== v) { c._v = v; c.textContent = v; }
    });
    this.hbars.forEach((b, i) => (b.style.transform = `scaleX(${eOutQuint(range(lp[3], 0.2 + i * 0.08, 0.62 + i * 0.08))})`));
  },
  renderStatic() {
    this.scenes([1, 1, 1, 1]);
    this.setTime(1080);
    this.dial(1080);
  }
};

const Sky = {
  dawn: $('.sky-dawn'), day: $('.sky-day'), dusk: $('.sky-dusk'),
  pill: $('.cp-time'), pSun: $('.cp-dot .sun'), pMoon: $('.cp-dot .moon'),
  marks: $$('.nav .bm-sun'), sun: $('.sky-sun'), last: {},
  update(mins) {
    const v = { dawn: range(mins, 240, 470), day: range(mins, 470, 680), dusk: range(mins, 900, 1080) };
    for (const k in v) if (Math.abs((this.last[k] ?? -1) - v[k]) > 0.002) { this.last[k] = v[k]; this[k].style.opacity = v[k]; }
    const f = Story.fmt(mins), txt = `${f.h}:${f.m} ${f.ap}`;
    if (txt !== this.lastTxt) { this.lastTxt = txt; this.pill.textContent = txt; }
    const deg = (mins / 1440) * 360, s = clamp(0.5 - Math.cos((deg * Math.PI) / 180) * 3);
    this.pSun.style.opacity = s; this.pMoon.style.opacity = 1 - s;
    this.marks.forEach(m => (m.style.transform = `rotate(${deg}deg)`));
    if (!RM || !this.sunSet) {
      const m2 = RM ? 780 : mins, a = (m2 / 1440) * Math.PI * 2, W = window.innerWidth, H = window.innerHeight;
      this.sun.style.transform = `translate3d(${W * 0.5 - Math.sin(a) * W * 0.62}px,${H * 0.78 + Math.cos(a) * H * 0.72}px,0)`;
      this.sunSet = true;
    }
  }
};

const Uni = {
  track: $('#uni-track'), stage: $('#uni-stage'), lastE: -1, visible: false,
  init() {
    this.panels = $$('.upanel', this.stage);
    this.rounds = this.panels.map(p => $('.round', p));
    this.chrome = $('#uni-chrome');
    this.sayA = $('.us-a', this.stage); this.sayB = $('.us-b', this.stage);
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'uni-backdrop';
    $('.uni-panels', this.stage).prepend(this.backdrop);
    this.seams = this.panels.slice(1).map(p => { const s = document.createElement('span'); s.className = 'seam'; p.appendChild(s); return s; });
    const wave = $('#uwave');
    let html = '';
    for (let i = 0; i < 56; i++) html += `<i style="--h:${(0.15 + Math.abs(Math.sin(i * 0.55) * Math.sin(i * 0.17 + 1)) * 0.85).toFixed(2)}"></i>`;
    wave.innerHTML = html;
    const NS = 'http://www.w3.org/2000/svg';
    this.svg = $('#uni-lines');
    this.dashes = [0, 1].map(() => {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'dash'); this.svg.appendChild(p); return p;
    });
    this.paths = ['p-tide', 'p-gold'].map(cl => {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('class', cl); this.svg.appendChild(p); return p;
    });
    this.ends = [0, 1, 2, 3].map(i => {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 3.5);
      c.setAttribute('fill', i < 2 ? '#FF5F15' : '#FF9A4A'); this.svg.appendChild(c); return c;
    });
    this.pulses = [0, 0.5].map(() => {
      const g = document.createElementNS(NS, 'g');
      g.innerHTML = '<circle r="10" fill="currentColor" opacity=".18"/><circle r="4" fill="currentColor"/>';
      this.svg.appendChild(g);
      return g;
    });
    this.a = $('#u-src-a'); this.b = $('#u-dst-a'); this.c = $('#u-dst-c');
    new IntersectionObserver(es => es.forEach(e => (this.visible = e.isIntersecting)), { threshold: 0 }).observe(this.stage);
  },
  measure() { this.top = pageTop(this.track); this.h = this.track.offsetHeight; this.mobile = isMobile(); this.lastE = -1; },
  update(y) {
    if (RM) return;
    const p = clamp((y - this.top) / Math.max(1, this.h - VH()));
    const e = eInOutQuint(range(p, 0.06, 0.58));
    if (e === this.lastE) return;
    this.lastE = e;
    const k = 1 - e, pw = this.panels[0].offsetWidth;
    const D = this.mobile
      ? [{ x: -14, y: -46, r: -2.5, s: 0.95 }, { x: 14, y: 0, r: 2, s: 0.95 }, { x: -10, y: 46, r: -2, s: 0.95 }]
      : [{ x: -pw * 0.2, y: 64, r: -5, s: 0.9 }, { x: 0, y: -44, r: 0, s: 0.94 }, { x: pw * 0.2, y: 64, r: 5, s: 0.9 }];
    this.panels.forEach((el, i) => {
      const o = D[i];
      el.style.transform = `translate3d(${o.x * k}px,${o.y * k}px,0) rotate(${o.r * k}deg) scale(${1 - (1 - o.s) * k})`;
    });
    this.rounds.forEach(r => (r.style.opacity = k));
    this.seams.forEach(s => (s.style.opacity = e));
    this.backdrop.style.opacity = e * e;
    const sa = range(p, 0.2, 0.34), sb = range(p, 0.4, 0.56);
    this.sayA.style.opacity = 1 - sa;
    this.sayA.style.transform = `translate3d(0,${-eOutQuint(sa) * 12}px,0)`;
    this.sayB.style.opacity = sb;
    this.sayB.style.transform = `translate3d(0,${(1 - eOutQuint(sb)) * 12}px,0)`;
    this.e = e;
    this.paths.forEach(pth => (pth.style.opacity = e));
    this.dashes.forEach(d => (d.style.opacity = 1 - e));
    const c = range(p, 0.48, 0.66);
    this.chrome.style.opacity = c;
    this.chrome.style.transform = `translate3d(0,${(1 - eOutQuint(c)) * 14}px,0)`;
    this.lines();
  },
  lines() {
    const S = this.stage.getBoundingClientRect();
    const rel = el => { const r = el.getBoundingClientRect(); return { l: r.left - S.left, r: r.right - S.left, t: r.top - S.top, b: r.bottom - S.top, w: r.width, h: r.height }; };
    const A = rel(this.a), Bx = rel(this.b), C = rel(this.c);
    const mk = (a, b) => {
      if (!this.mobile) {
        const x0 = a.r + 2, y0 = a.t + a.h / 2, x1 = b.l - 2, y1 = b.t + Math.min(b.h / 2, 30);
        const dx = Math.max(24, (x1 - x0) * 0.5);
        return [`M${x0} ${y0} C${x0 + dx} ${y0} ${x1 - dx} ${y1} ${x1} ${y1}`, x0, y0, x1, y1];
      }
      const x0 = a.l - 2, y0 = a.t + Math.min(a.h / 2, 26), x1 = b.l - 2, y1 = b.t + Math.min(b.h / 2, 20);
      const xg = Math.min(a.l, b.l) - 16;
      return [`M${x0} ${y0} C${xg} ${y0} ${xg} ${y1} ${x1} ${y1}`, x0, y0, x1, y1];
    };
    const p1 = mk(A, Bx), p2 = mk(Bx, C);
    this.paths[0].setAttribute('d', p1[0]);
    this.paths[1].setAttribute('d', p2[0]);
    this.dashes[0].setAttribute('d', p1[0]);
    this.dashes[1].setAttribute('d', p2[0]);
    [[p1[1], p1[2]], [p1[3], p1[4]], [p2[1], p2[2]], [p2[3], p2[4]]].forEach(([x, y], i) => this.ends[i].setAttribute('transform', `translate(${x} ${y})`));
    this.len = this.paths.map(p => p.getTotalLength());
  },
  tick(now) {
    if (RM || !this.visible || !this.len) return;
    this.pulses.forEach((g, i) => {
      const u = ((now / 3200) + i * 0.5) % 1;
      const onA = u < 0.5, path = this.paths[onA ? 0 : 1];
      const l = eInOutQuint(onA ? u * 2 : (u - 0.5) * 2);
      const pt = path.getPointAtLength(l * this.len[onA ? 0 : 1]);
      g.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      g.style.color = onA ? '#FF5F15' : '#FF9A4A';
      g.style.opacity = String(Math.min(1, l * 8, (1 - l) * 8) * (0.15 + 0.85 * (this.e ?? 1)));
    });
  }
};

const Bento = {
  init() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      e.target.classList.toggle('play', e.isIntersecting);
      if (e.target.classList.contains('tile-a')) e.isIntersecting ? this.startFeed() : this.stopFeed();
    }), { threshold: 0.3 });
    $$('[data-play]').forEach(t => (RM ? t.classList.add('play') : io.observe(t)));
    this.feed = $('#rt-feed'); this.total = 184320; this.totalEl = $('#rt-total'); this.bar = $('#rt-bar');
    this.pool = [['Aisha Khan', 'Alder St, 5B, ACH', 2100], ['Ben Carter', 'The Linden, 208, card', 2050], ['Hannah Wu', 'Riverside Lofts, 3A, ACH', 1890], ['Sofia Rossi', 'The Linden, 305, ACH', 1975], ['James Park', 'Riverside Lofts, 6D, ACH', 2320]];
    this.i = 0;
  },
  startFeed() { if (RM || this.timer || this.i >= this.pool.length) return; this.timer = setInterval(() => this.push(), 2600); },
  stopFeed() { clearInterval(this.timer); this.timer = null; },
  push() {
    if (this.i >= this.pool.length) return this.stopFeed();
    const [n, d, a] = this.pool[this.i++];
    const li = document.createElement('li');
    li.className = 'new';
    li.innerHTML = `<span>${n}<small>${d}</small></span><span class="amt">${usd(a)}</span>`;
    const ul = this.feed;
    ul.style.transition = 'none';
    ul.style.transform = 'translateY(-52px)';
    ul.prepend(li);
    void ul.offsetWidth;
    ul.style.transition = `transform .9s ${EASE}`;
    ul.style.transform = '';
    setTimeout(() => { while (ul.children.length > 5) ul.lastElementChild.remove(); }, 950);
    const from = this.total; this.total += a;
    tween(900, t => {
      const v = lerp(from, this.total, eOutQuint(t));
      this.totalEl.textContent = usd(v);
      this.bar.style.transform = `scaleX(${v / 196500})`;
    });
  }
};

function initCounters() {
  const els = $$('.count');
  if (RM) return;
  els.forEach(el => { el.dataset.final = el.textContent; el.textContent = (0).toFixed(+(el.dataset.dec || 0)); });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0);
    const idx = els.indexOf(el);
    setTimeout(() => tween(1800, t => (el.textContent = (to * eOutExpo(t)).toFixed(dec))), idx * 120);
  }), { threshold: 0.6 });
  els.forEach(el => io.observe(el));
}

const Steps = {
  wrap: $('#steps'), fill: $('#steps-fill'),
  init() { this.items = $$('.step', this.wrap); if (RM) { this.items.forEach(s => s.classList.add('on')); this.fill.style.transform = 'none'; } },
  measure() { this.top = pageTop(this.wrap); this.mobile = window.innerWidth <= 720; },
  update(y) {
    if (RM) return;
    const p = range(y + VH() * 0.78 - this.top, 0, this.mobile ? this.wrap.offsetHeight * 0.9 : VH() * 0.45);
    if (p === this.lastP) return;
    this.lastP = p;
    this.fill.style.transform = this.mobile ? `scaleY(${p})` : `scaleX(${p})`;
    this.items.forEach((s, i) => s.classList.toggle('on', p >= [0.01, 0.36, 0.7][i]));
  }
};

const Sunset = {
  el: $('#sunset'), sec: $('#cta'),
  measure() { this.top = pageTop(this.sec); this.S = this.el.offsetHeight; this.ground = $('.final-ground').offsetHeight; },
  update(y) {
    const p = RM ? 0.5 : range(y, this.top - VH(), root.scrollHeight - VH());
    if (p === this.lastP) return;
    this.lastP = p;
    const lift = lerp(this.S * 0.17, -this.S * 0.03, eOutQuint(p));
    this.el.style.transform = `translate3d(0,${this.S / 2 - this.ground - lift}px,0)`;
  }
};

const Pricing = {
  init() {
    this.sw = $('#bill-switch'); this.plans = $('#plans');
    this.odos = $$('.odo', this.plans);
    this.odos.forEach(o => {
      const str = Number(o.dataset.m).toLocaleString('en-US');
      let k = 0;
      o.innerHTML = [...str].map(ch => {
        if (ch === ',') return '<span class="sep">,</span>';
        const col = Array.from({ length: 10 }, (_, d) => `<span>${d}</span>`).join('');
        return `<span class="dg" style="--k:${k++}"><span>${col}</span></span>`;
      }).join('');
    });
    this.set(false);
    this.sw.addEventListener('click', () => this.set(this.sw.getAttribute('aria-checked') !== 'true'));
    $('#lbl-mo').addEventListener('click', () => this.set(false));
    $('#lbl-annual').addEventListener('click', () => this.set(true));
  },
  set(annual) {
    this.sw.setAttribute('aria-checked', String(annual));
    this.plans.classList.toggle('annual', annual);
    $('#lbl-mo').classList.toggle('on-lbl', !annual);
    $('#lbl-annual').classList.toggle('on-lbl', annual);
    this.odos.forEach(o => {
      const v = Number(annual ? o.dataset.y : o.dataset.m);
      const digits = [...v.toLocaleString('en-US')].filter(c => c !== ',');
      $$('.dg > span', o).forEach((strip, i) => (strip.style.transform = `translateY(${-10 * +digits[i]}%)`));
      const sr = $('.price-sr', o.parentElement);
      sr.textContent = annual ? `$${v.toLocaleString('en-US')} per month, billed annually` : `$${v.toLocaleString('en-US')} per month, billed monthly`;
    });
  }
};

const Faq = {
  list: $('#faq-list'),
  init() {
    this.items = $$('.qa', this.list);
    this.items.forEach(qa => $('.qa-btn', qa).addEventListener('click', () => this.toggle(qa)));
  },
  reserve() {
    this.list.style.minHeight = '';
    const open = this.items.filter(q => q.classList.contains('open'));
    let max = 0;
    this.items.forEach(qa => {
      const p = $('.qa-panel', qa);
      if (p.hidden) { p.hidden = false; max = Math.max(max, p.offsetHeight); p.hidden = true; }
      else max = Math.max(max, p.offsetHeight);
    });
    const base = this.list.offsetHeight - open.reduce((s, q) => s + $('.qa-panel', q).offsetHeight, 0);
    this.list.style.minHeight = base + max + 'px';
  },
  set(qa, open) {
    const btn = $('.qa-btn', qa), panel = $('.qa-panel', qa);
    btn.setAttribute('aria-expanded', String(open));
    if (open) { panel.hidden = false; void panel.offsetWidth; qa.classList.add('open'); }
    else { qa.classList.remove('open'); panel.hidden = true; }
  },
  async toggle(qa) {
    const opening = !qa.classList.contains('open');
    const current = this.items.find(q => q !== qa && q.classList.contains('open'));
    const closing = opening ? current : qa;
    if (closing && !RM) {
      const inner = $('.qa-panel .in', closing);
      await inner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE, fill: 'forwards' }).finished.catch(() => {});
      inner.getAnimations().forEach(a => a.cancel());
    }
    const before = this.items.map(q => q.getBoundingClientRect().top);
    if (closing) this.set(closing, false);
    if (opening) this.set(qa, true);
    if (RM) return;
    this.items.forEach((q, i) => {
      const d = before[i] - q.getBoundingClientRect().top;
      if (Math.abs(d) > 0.5) q.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 700, easing: EASE });
    });
  }
};

function initCursor() {
  if (!FINE || RM) return;

  $$('.magnetic').forEach(el => {
    const inner = el.querySelector(':scope > span') || null;
    let r = null;
    el.addEventListener('pointerenter', () => { el.style.transform = ''; r = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', e => {
      if (!r) r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate3d(${x * 0.22}px,${y * 0.32}px,0)`;
      if (inner) inner.style.transform = `translate3d(${x * 0.08}px,${y * 0.12}px,0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; if (inner) inner.style.transform = ''; r = null; });
  });

  $$('.tilt').forEach(el => {
    const sheen = $('.sheen', el);
    let r = null, sy = 0;
    el.addEventListener('pointerenter', () => { r = el.getBoundingClientRect(); sy = window.scrollY; });
    el.addEventListener('pointermove', e => {
      if (!r || window.scrollY !== sy) { el.style.transform = ''; r = el.getBoundingClientRect(); sy = window.scrollY; }
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1100px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`;
      if (sheen) sheen.style.transform = `translate3d(${e.clientX - r.left}px,${e.clientY - r.top}px,0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; r = null; });
  });

  $$('.spot-zone').forEach(z => {
    const spot = $('.spot', z);
    const st = { x: 0, y: 0, tx: 0, ty: 0, on: false };
    z.addEventListener('pointerenter', e => {
      const r = z.getBoundingClientRect();
      st.x = st.tx = e.clientX - r.left; st.y = st.ty = e.clientY - r.top;
      st.on = true; z.classList.add('spot-on');
    });
    z.addEventListener('pointermove', e => { const r = z.getBoundingClientRect(); st.tx = e.clientX - r.left; st.ty = e.clientY - r.top; });
    z.addEventListener('pointerleave', () => { st.on = false; z.classList.remove('spot-on'); });
    spots.push(() => {
      if (!st.on) return;
      st.x = lerp(st.x, st.tx, 0.14); st.y = lerp(st.y, st.ty, 0.14);
      spot.style.transform = `translate3d(${st.x}px,${st.y}px,0)`;
    });
  });
}
const spots = [];

function measureAll() {
  Story.measure(); Uni.measure(); Steps.measure(); Sunset.measure();
  Orb.resize(); Wave.resize(); Demo.moveHl(); Faq.reserve();
  lastY = -1;
}
let lastY = -1, lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  Smooth.tick(now, dt);
  const y = window.scrollY;
  if (y !== lastY) {
    lastY = y;
    nav.classList.toggle('scrolled', y > 24);
    if (!RM) Story.update(y);
    Sky.update(RM ? 167 + (1080 - 167) * range(y, 0, root.scrollHeight - VH()) : Story.mins);
    Uni.update(y);
    Steps.update(y);
    Sunset.update(y);
  }
  runTweens(now);
  Orb.draw(now);
  Wave.draw(now);
  Uni.tick(now);
  for (let i = 0; i < spots.length; i++) spots[i]();
  requestAnimationFrame(frame);
}

Orb.init(); Wave.init();
Hero.init(); Demo.init(); Story.init(); Uni.init(); Bento.init(); Steps.init(); Pricing.init(); Faq.init();
initCounters(); initCursor();
measureAll();
if (!RM) Story.update(window.scrollY);
Uni.lastE = -1; Uni.update(window.scrollY);
requestAnimationFrame(frame);
requestAnimationFrame(() => { $('.stage').classList.add('in'); $('.hero .split').classList.add('in'); });
Hero.start();

let rz;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { measureAll(); Uni.lastE = -1; Uni.update(window.scrollY); Story.lastP = -1; if (!RM) Story.update(window.scrollY); }, 120); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureAll(); Uni.lastE = -1; Uni.update(window.scrollY); });
addEventListener('load', () => { measureAll(); Uni.lastE = -1; Uni.update(window.scrollY); });
if ('ResizeObserver' in window) {
  let pending = false, lastH = document.body.offsetHeight;
  new ResizeObserver(() => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const h = document.body.offsetHeight;
      if (Math.abs(h - lastH) > 2) { lastH = h; Story.measure(); Uni.measure(); Steps.measure(); Sunset.measure(); lastY = -1; }
    });
  }).observe(document.body);
}
}
