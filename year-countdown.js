/*!
 * year-countdown.js — عدّاد نهاية السنة | Rexar Systems | MIT
 * عنصران ويب مستقلان بلا مكتبات، يعملان في أي صفحة HTML أو PHP أو Go أو Next.js:
 *
 *   <year-countdown variant="ring" switcher></year-countdown>
 *       variant : ring | hourglass | tide | mosaic   (الشكل)
 *       switcher: يُظهر شريط اختيار الشكل أسفل العدّاد
 *       target  : موعد الانتهاء (الافتراضي: بداية السنة القادمة بتوقيت الزائر)
 *       done-text: نص التهنئة بعد انتهاء العد
 *
 *   <yc-cord></yc-cord>
 *       خيط معلّق أعلى الصفحة، اسحبه للأسفل لتغيير ألوان الصفحة كلها.
 *
 * الألوان تُقرأ من متغيرات CSS في الصفحة:
 *   --yc-bg --yc-surface --yc-fg --yc-muted --yc-accent --yc-accent-2
 */
(function () {
  'use strict';
  if (customElements.get('year-countdown')) return;

  var NS = 'http://www.w3.org/2000/svg';
  var DAY = 864e5;
  var MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var VARIANTS = [
    { id: 'ring',      name: 'الحلقة',  icon: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="1.5 2.6"/><circle cx="12" cy="4" r="2" fill="currentColor"/>' },
    { id: 'hourglass', name: 'الرملية', icon: '<path d="M6 3h12M6 21h12M7 3c0 5 4 6 5 9-1 3-5 4-5 9M17 3c0 5-4 6-5 9 1 3 5 4 5 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 19h6l-3-3z" fill="currentColor"/>' },
    { id: 'tide',      name: 'المدّ',   icon: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 13c2.5-2 5-2 8.5 0s6 2 8.5 0V15a9 9 0 0 1-17 0z" fill="currentColor"/>' },
    { id: 'mosaic',    name: 'الفسيفساء', icon: '<g fill="currentColor"><rect x="3" y="3" width="4" height="4" rx="1" opacity=".35"/><rect x="10" y="3" width="4" height="4" rx="1" opacity=".35"/><rect x="17" y="3" width="4" height="4" rx="1"/><rect x="3" y="10" width="4" height="4" rx="1" opacity=".35"/><rect x="10" y="10" width="4" height="4" rx="1"/><rect x="17" y="10" width="4" height="4" rx="1"/><rect x="3" y="17" width="4" height="4" rx="1"/><rect x="10" y="17" width="4" height="4" rx="1"/><rect x="17" y="17" width="4" height="4" rx="1"/></g>' }
  ];

  function daysWord(n) { return n === 1 ? 'يوم' : n === 2 ? 'يومان' : (n >= 3 && n <= 10) ? 'أيام' : 'يوماً'; }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ======================================================================
     <year-countdown>
     ====================================================================== */
  var CSS = `
  :host{display:block;width:100%;max-width:560px;margin-inline:auto;
    --bg:var(--yc-bg,#0a0c16);--sf:var(--yc-surface,#11152a);--fg:var(--yc-fg,#eef0ff);--mut:var(--yc-muted,#7f86ad);
    --a:var(--yc-accent,#7b8cff);--a2:var(--yc-accent-2,#d3a8ff);
    --line:color-mix(in oklab,var(--fg) 9%,transparent);--dim:color-mix(in oklab,var(--fg) 15%,transparent);
    font-family:var(--yc-font,'Noto Kufi Arabic','Segoe UI',system-ui,sans-serif);color:var(--fg)}
  *{box-sizing:border-box}
  .w{position:relative;aspect-ratio:1;container-type:inline-size;border-radius:9cqw;overflow:hidden;isolation:isolate;
    background:radial-gradient(120% 90% at 50% 0%,color-mix(in oklab,var(--a) 10%,var(--sf)) 0%,var(--sf) 55%);
    box-shadow:0 0 0 1px var(--line),0 60px 120px -50px color-mix(in oklab,var(--a) 45%,transparent),0 30px 60px -30px rgba(0,0,0,.35);
    transition:background .6s,box-shadow .6s,opacity .28s,transform .28s,filter .28s}
  .w.out{opacity:0;transform:scale(.965);filter:blur(8px)}
  .w.in{animation:in .6s cubic-bezier(.2,.8,.2,1)}
  @keyframes in{from{opacity:0;transform:scale(1.03);filter:blur(8px)}}
  .grain{position:absolute;inset:0;pointer-events:none;opacity:.05;mix-blend-mode:overlay;
    background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E")}
  svg{display:block;overflow:visible}
  .stage{position:absolute;inset:0}
  .stage svg{width:100%;height:100%}

  /* ---------- معلومات العد ---------- */
  .info{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1cqw;pointer-events:none}
  .lbl{font-size:3.1cqw;color:var(--mut);letter-spacing:.01em}
  .lbl b{color:var(--fg);font-weight:700}
  .days{display:flex;align-items:baseline;gap:1.6cqw;line-height:1}
  .dn{font-size:18cqw;font-weight:800;letter-spacing:-.05em;color:var(--fg)}
  .dw{font-size:4.4cqw;font-weight:700;color:var(--a)}
  .time{direction:ltr;display:flex;gap:1.2cqw;align-items:flex-start;margin-top:.4cqw}
  .u{display:flex;flex-direction:column;align-items:center;gap:.6cqw}
  .u small{font-size:2.2cqw;color:var(--mut)}
  .num{display:flex;direction:ltr;font-variant-numeric:tabular-nums}
  .time .num{font-size:6.4cqw;font-weight:700}
  .sep{font-size:5.4cqw;color:var(--mut);line-height:1.15;animation:blink 1s steps(1) infinite}
  @keyframes blink{50%{opacity:.25}}
  .dg{display:inline-block;height:1.1em;overflow:hidden;line-height:1.1em}
  .st{display:flex;flex-direction:column;transition:transform .6s cubic-bezier(.34,1.56,.5,1)}
  .st span{height:1.1em}
  .pct{margin-top:1cqw;font-size:2.4cqw;color:var(--mut);font-variant-numeric:tabular-nums}
  .pct b{color:var(--fg);font-weight:600;display:inline-block;min-width:14ch;direction:ltr}

  /* ---------- الحلقة ---------- */
  .v-ring .ml{fill:var(--mut);font-size:8.5px;font-family:inherit;text-anchor:middle;dominant-baseline:middle;transition:fill .6s}
  .v-ring .ml.cur{fill:var(--fg);font-weight:700}
  .past{fill:var(--dim)}
  .fut{fill:var(--a);animation:breathe 2.6s ease-in-out infinite;animation-delay:var(--d)}
  .today{fill:var(--fg)}
  .track{fill:none;stroke:var(--line);stroke-width:1.5}
  .prog{fill:none;stroke-width:2.4;stroke-linecap:round}
  .head{fill:var(--fg)}
  .halo{fill:var(--a);opacity:.35}
  .pulse{fill:none;stroke:var(--fg);stroke-width:1;animation:pulse 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}
  @keyframes breathe{0%,100%{opacity:.3}50%{opacity:1}}
  @keyframes pulse{from{opacity:.9;transform:scale(1)}to{opacity:0;transform:scale(4)}}

  /* ---------- الساعة الرملية ---------- */
  .v-hourglass .stage{inset:5cqw 0 31cqw}
  .v-hourglass .info{top:auto;height:33cqw;gap:.6cqw;justify-content:flex-start}
  .v-hourglass .lbl{display:none}
  .v-hourglass .dn{font-size:11cqw}
  .v-hourglass .time .num{font-size:5cqw}
  .v-hourglass .pct{margin-top:.2cqw}
  .hg-glass{fill:color-mix(in oklab,var(--fg) 4%,transparent);stroke:color-mix(in oklab,var(--fg) 30%,transparent);stroke-width:1.2}
  .hg-bar{fill:var(--fg)}
  .hg-rod{stroke:color-mix(in oklab,var(--fg) 55%,transparent);stroke-width:2.2;stroke-linecap:round}
  .hg-stream{stroke:var(--a2);stroke-width:1.6;stroke-linecap:round;stroke-dasharray:1.2 5;animation:fall .5s linear infinite}
  .hg-shine{fill:none;stroke:color-mix(in oklab,#fff 35%,transparent);stroke-width:2;stroke-linecap:round;opacity:.5}
  @keyframes fall{to{stroke-dashoffset:-6.2}}

  /* ---------- المدّ ---------- */
  .wv1{animation:wave 4.8s linear infinite}
  .wv2{animation:wave 7s linear infinite reverse}
  @keyframes wave{to{transform:translateX(-100px)}}
  .tide-ring{fill:none;stroke:var(--line);stroke-width:1}
  .tide-tick{stroke:var(--mut);stroke-width:1;opacity:.6}
  .tide-tick.on{stroke:var(--a);opacity:1}
  .v-tide .info.inv{color:var(--bg)}
  .v-tide .info.inv .lbl,.v-tide .info.inv .u small,.v-tide .info.inv .pct,.v-tide .info.inv .sep,.v-tide .info.inv .lbl b,.v-tide .info.inv .pct b,.v-tide .info.inv .dn,.v-tide .info.inv .dw{color:var(--bg)}

  /* ---------- الفسيفساء ---------- */
  .v-mosaic .info{bottom:auto;height:40cqw;flex-direction:row;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;padding:0 7cqw 3cqw;text-align:start;gap:1cqw 3cqw}
  .v-mosaic .head-r{display:flex;flex-direction:column;align-items:flex-start;gap:.4cqw}
  .v-mosaic .head-l{display:flex;flex-direction:column;align-items:flex-end;gap:1cqw}
  .v-mosaic .dn{font-size:15cqw}
  .v-mosaic .time .num{font-size:5.2cqw}
  .v-mosaic .pct{margin:0}
  .mz{position:absolute;inset:auto 7cqw 7cqw;display:grid;gap:.55cqw}
  .mz-row{display:grid;grid-template-columns:10cqw repeat(31,1fr);gap:.45cqw;align-items:center}
  .mz-row span{font-size:2cqw;color:var(--mut);white-space:nowrap;transition:color .4s}
  .mz-row.cur span{color:var(--fg);font-weight:700}
  .mz i{display:block;aspect-ratio:1;border-radius:.5cqw;background:var(--dim);transition:background .6s}
  .mz i.x{visibility:hidden}
  .mz i.fut{background:var(--a);animation:ripple 2.4s ease-in-out infinite;animation-delay:var(--d)}
  .mz i.today{background:var(--fg);box-shadow:0 0 0 .35cqw color-mix(in oklab,var(--fg) 30%,transparent);animation:tpulse 1.6s ease-in-out infinite}
  @keyframes ripple{0%,100%{opacity:.6;transform:scale(.8)}40%{opacity:1;transform:scale(1.08)}}
  @keyframes tpulse{50%{box-shadow:0 0 0 .8cqw color-mix(in oklab,var(--fg) 0%,transparent)}}

  /* ---------- بعد انتهاء العد ---------- */
  .fin{position:absolute;inset:0;display:none;place-items:center;font-size:11cqw;font-weight:800;text-align:center;color:var(--fg);animation:pop 1s cubic-bezier(.3,1.6,.5,1) both}
  :host([data-done]) .fin{display:grid}
  :host([data-done]) .info{display:none}
  :host([data-done]) .dot,:host([data-done]) .mz i{animation:burst 1.8s cubic-bezier(.2,.8,.2,1) both;fill:var(--a);background:var(--a)}
  @keyframes burst{to{transform:translate(var(--bx),var(--by)) scale(.2);opacity:0}}
  @keyframes pop{from{transform:scale(.3);opacity:0}}

  /* ---------- شريط اختيار الشكل ---------- */
  .dock{position:relative;display:flex;justify-content:center;gap:4px;margin:22px auto 0;padding:5px;width:max-content;max-width:100%;border-radius:999px;
    background:color-mix(in oklab,var(--sf) 80%,transparent);box-shadow:0 0 0 1px var(--line),0 14px 30px -18px rgba(0,0,0,.4);backdrop-filter:blur(12px)}
  .pill{position:absolute;top:5px;bottom:5px;border-radius:999px;background:var(--fg);transition:left .5s cubic-bezier(.34,1.4,.5,1),width .5s cubic-bezier(.34,1.4,.5,1),background .6s}
  .dock button{position:relative;z-index:1;display:flex;align-items:center;gap:7px;border:0;background:none;cursor:pointer;font:600 13px/1 inherit;font-family:inherit;color:var(--mut);padding:10px 15px;border-radius:999px;transition:color .35s}
  .dock button:hover{color:var(--fg)}
  .dock button[aria-pressed="true"]{color:var(--bg)}
  .dock svg{width:17px;height:17px}
  .dock button:focus-visible{outline:2px solid var(--a);outline-offset:2px}
  @media (max-width:440px){.dock button span{display:none}.dock button{padding:10px 13px}}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
  `;

  class YearCountdown extends HTMLElement {
    static get observedAttributes() { return ['variant', 'target', 'done-text']; }

    connectedCallback() {
      if (this._ready) { this.raf = requestAnimationFrame(this.loop); return; }
      this._ready = true;
      this.uid = 'yc' + Math.random().toString(36).slice(2, 8);
      var root = this.attachShadow({ mode: 'open' });
      root.innerHTML = '<style>' + CSS + '</style><div class="w"></div>';
      this.$w = root.querySelector('.w');
      if (this.hasAttribute('switcher')) {
        var saved = store('yc-variant');
        if (!this.hasAttribute('variant') && saved) this.setAttribute('variant', saved);
        this.buildDock(root);
      }
      this.render();
      this.loop = this.loop.bind(this);
      this.raf = requestAnimationFrame(this.loop);
    }
    disconnectedCallback() { cancelAnimationFrame(this.raf); }
    attributeChangedCallback(name, oldV, newV) {
      if (!this._ready || oldV === newV) return;
      if (name === 'variant') this.swap(); else this.render();
    }

    get variant() {
      var v = this.getAttribute('variant');
      return VARIANTS.some(function (x) { return x.id === v; }) ? v : 'ring';
    }

    /* ---------- شريط الاختيار ---------- */
    buildDock(root) {
      var self = this, dock = document.createElement('div');
      dock.className = 'dock'; dock.setAttribute('role', 'group'); dock.setAttribute('aria-label', 'شكل العدّاد');
      dock.innerHTML = '<span class="pill"></span>' + VARIANTS.map(function (v) {
        return '<button type="button" data-v="' + v.id + '" title="' + v.name + '"><svg viewBox="0 0 24 24">' + v.icon + '</svg><span>' + v.name + '</span></button>';
      }).join('');
      root.appendChild(dock);
      this.$dock = dock;
      dock.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        self.setAttribute('variant', b.dataset.v); store('yc-variant', b.dataset.v);
      });
      new ResizeObserver(function () { self.syncDock(); }).observe(dock);
    }
    syncDock() {
      if (!this.$dock) return;
      var v = this.variant, pill = this.$dock.querySelector('.pill'), act;
      this.$dock.querySelectorAll('button').forEach(function (b) {
        var on = b.dataset.v === v; b.setAttribute('aria-pressed', on); if (on) act = b;
      });
      if (act) { pill.style.left = act.offsetLeft + 'px'; pill.style.width = act.offsetWidth + 'px'; }
    }

    swap() {
      var self = this;
      if (reduced) { this.render(); return; }
      this.$w.classList.add('out');
      clearTimeout(this._sw);
      this._sw = setTimeout(function () {
        self.render();
        self.$w.classList.remove('out'); self.$w.classList.add('in');
        setTimeout(function () { self.$w.classList.remove('in'); }, 650);
      }, 280);
      this.syncDock();
    }

    /* ---------- الحسابات الأساسية ---------- */
    computeRange() {
      var t = this.getAttribute('target'), end = t ? new Date(t) : null;
      if (!end || isNaN(end)) { var n = new Date(); end = new Date(n.getFullYear() + 1, 0, 1); }
      var start = new Date(end); start.setFullYear(end.getFullYear() - 1);
      this.end = end; this.start = start;
      this.total = Math.round((end - start) / DAY);
      this.year = start.getFullYear();
      // تاريخ كل يوم من أيام السنة
      this.dates = [];
      var d = new Date(start);
      for (var i = 0; i < this.total; i++) { this.dates.push({ m: d.getMonth(), dd: d.getDate() }); d.setDate(d.getDate() + 1); }
    }

    infoHTML(extra) {
      return '<div class="info ' + (extra || '') + '">' +
        '<div class="head-r"><div class="lbl">متبقٍ على نهاية <b>' + this.year + '</b></div>' +
        '<div class="days"><span class="dn num" data-k="d"></span><span class="dw">يوماً</span></div></div>' +
        '<div class="head-l"><div class="time">' +
          '<div class="u"><div class="num" data-k="h"></div><small>ساعة</small></div><span class="sep">:</span>' +
          '<div class="u"><div class="num" data-k="m"></div><small>دقيقة</small></div><span class="sep">:</span>' +
          '<div class="u"><div class="num" data-k="s"></div><small>ثانية</small></div>' +
        '</div><div class="pct">انقضى من العام <b>0%</b></div></div>' +
      '</div>';
    }

    render() {
      this.computeRange();
      this.removeAttribute('data-done');
      var v = this.variant, w = this.$w;
      w.className = 'w v-' + v;
      w.setAttribute('role', 'timer');
      w.innerHTML = '<div class="stage"></div>' + this.infoHTML() + (v === 'tide' ? this.infoHTML('inv') : '') +
        '<div class="fin">' + (this.getAttribute('done-text') || ('أهلاً ' + (this.year + 1))) + '</div><div class="grain"></div>';
      // مكوّنات .head-r/.head-l تُعرض متتالية في كل الأشكال عدا الفسيفساء
      if (v !== 'mosaic') w.querySelectorAll('.head-r,.head-l').forEach(function (h) { h.style.display = 'contents'; });
      this.$stage = w.querySelector('.stage');
      this.rollers = {}; this._days = null; this.lastDay = -2;
      this.$dw = w.querySelectorAll('.dw'); this.$pct = w.querySelectorAll('.pct b');
      this['build_' + v]();
      this.syncDock();
    }

    /* ---------- أرقام متدحرجة ---------- */
    roller(k, len) {
      var self = this;
      this.rollers[k] = [];
      this.$w.querySelectorAll('.num[data-k="' + k + '"]').forEach(function (n) {
        n.innerHTML = ''; var ds = [];
        for (var i = 0; i < len; i++) {
          var dg = document.createElement('span'); dg.className = 'dg';
          var st = document.createElement('span'); st.className = 'st';
          for (var j = 0; j < 10; j++) { var s = document.createElement('span'); s.textContent = j; st.appendChild(s); }
          dg.appendChild(st); n.appendChild(dg); ds.push({ st: st, v: -1 });
        }
        self.rollers[k].push(ds);
      });
    }
    setNum(k, n, len) {
      var s = String(n).padStart(len, '0');
      if (!this.rollers[k] || !this.rollers[k][0] || this.rollers[k][0].length !== s.length) this.roller(k, s.length);
      this.rollers[k].forEach(function (ds) {
        for (var i = 0; i < ds.length; i++) {
          var v = +s[i];
          if (ds[i].v !== v) { ds[i].v = v; ds[i].st.style.transform = 'translateY(' + (-v * 1.1) + 'em)'; }
        }
      });
    }

    /* ---------- الشكل ١: الحلقة ---------- */
    build_ring() {
      var u = this.uid, svg = el('svg', { viewBox: '0 0 400 400' }, this.$stage);
      svg.innerHTML = '<defs><linearGradient id="' + u + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--a2)"/><stop offset="1" style="stop-color:var(--a)"/></linearGradient>' +
        '<filter id="' + u + 'f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>' +
        '<circle class="track" cx="200" cy="200" r="184"/>' +
        '<circle class="prog" cx="200" cy="200" r="184" transform="rotate(-90 200 200)" stroke="url(#' + u + 'g)"/>' +
        '<circle class="halo" r="9" filter="url(#' + u + 'f)"/><circle class="head" r="3.4"/>';
      this.$prog = svg.querySelector('.prog'); this.$head = svg.querySelector('.head'); this.$halo = svg.querySelector('.halo');
      this.circ = 2 * Math.PI * 184; this.$prog.style.strokeDasharray = this.circ;

      var GAP = 2.4, slots = this.total + 12 * GAP, mi = -1, lastM = -1, starts = [];
      this.dots = [];
      for (var i = 0; i < this.total; i++) {
        var m = this.dates[i].m;
        if (m !== lastM) { lastM = m; mi++; starts.push({ m: m, i: i }); }
        var a = ((i + mi * GAP + GAP / 2) / slots) * Math.PI * 2 - Math.PI / 2;
        var c = el('circle', { cx: (200 + 150 * Math.cos(a)).toFixed(2), cy: (200 + 150 * Math.sin(a)).toFixed(2), r: 2.3, 'class': 'dot' }, svg);
        c.style.setProperty('--bx', (Math.cos(a) * (60 + Math.random() * 160)).toFixed(1) + 'px');
        c.style.setProperty('--by', (Math.sin(a) * (60 + Math.random() * 160)).toFixed(1) + 'px');
        this.dots.push(c);
      }
      this.labels = [];
      for (var k = 0; k < starts.length; k++) {
        var from = starts[k].i, to = k + 1 < starts.length ? starts[k + 1].i : this.total;
        var ang = (((from + to) / 2 + k * GAP + GAP / 2) / slots) * Math.PI * 2 - Math.PI / 2;
        var t = el('text', { x: (200 + 167 * Math.cos(ang)).toFixed(1), y: (200 + 167 * Math.sin(ang)).toFixed(1), 'class': 'ml' }, svg);
        t.textContent = MONTHS[starts[k].m];
        this.labels.push({ el: t, from: from, to: to });
      }
      this.$pulse = el('circle', { 'class': 'pulse', r: 3 }, svg);
      this.upd = function (now, p, today) {
        this.$prog.style.strokeDashoffset = this.circ * (1 - p);
        var a = p * Math.PI * 2 - Math.PI / 2, x = 200 + 184 * Math.cos(a), y = 200 + 184 * Math.sin(a);
        this.$head.setAttribute('cx', x); this.$head.setAttribute('cy', y);
        this.$halo.setAttribute('cx', x); this.$halo.setAttribute('cy', y);
        if (today === this.lastDay) return;
        this.lastDay = today;
        for (var i = 0; i < this.dots.length; i++) {
          var c = this.dots[i];
          c.setAttribute('class', 'dot ' + (i < today ? 'past' : i === today ? 'today' : 'fut'));
          c.setAttribute('r', i === today ? 4.4 : 2.3);
          if (i > today) c.style.setProperty('--d', (((i - today) * 0.05) % 2.6).toFixed(2) + 's');
        }
        var td = this.dots[today];
        if (td) { this.$pulse.setAttribute('cx', td.getAttribute('cx')); this.$pulse.setAttribute('cy', td.getAttribute('cy')); }
        this.labels.forEach(function (l) { l.el.setAttribute('class', 'ml' + (today >= l.from && today < l.to ? ' cur' : '')); });
      };
    }

    /* ---------- الشكل ٢: الساعة الرملية ---------- */
    build_hourglass() {
      var u = this.uid, svg = el('svg', { viewBox: '0 0 200 260', preserveAspectRatio: 'xMidYMid meet' }, this.$stage);
      var TOP = 'M48 20 H152 C152 74 110 102 103.5 130 H96.5 C90 102 48 74 48 20Z';
      var BOT = 'M96.5 130 H103.5 C110 158 152 186 152 240 H48 C48 186 90 158 96.5 130Z';
      svg.innerHTML = '<defs><clipPath id="' + u + 't"><path d="' + TOP + '"/></clipPath><clipPath id="' + u + 'b"><path d="' + BOT + '"/></clipPath>' +
        '<linearGradient id="' + u + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a2)"/><stop offset="1" style="stop-color:var(--a)"/></linearGradient></defs>' +
        '<line class="hg-rod" x1="38" y1="18" x2="38" y2="242"/><line class="hg-rod" x1="162" y1="18" x2="162" y2="242"/>' +
        '<path class="hg-glass" d="' + TOP + '"/><path class="hg-glass" d="' + BOT + '"/>' +
        '<g clip-path="url(#' + u + 't)"><rect class="hg-top" x="40" width="120" fill="url(#' + u + 's)"/></g>' +
        '<g clip-path="url(#' + u + 'b)"><rect class="hg-bot" x="40" width="120" fill="url(#' + u + 's)"/><path class="hg-mound" fill="url(#' + u + 's)"/></g>' +
        '<line class="hg-stream" x1="100" y1="128" x2="100"/>' +
        '<path class="hg-shine" d="M60 30 C60 60 72 78 86 92"/><path class="hg-shine" d="M60 230 C60 200 70 186 84 172"/>' +
        '<rect class="hg-bar" x="30" y="10" width="140" height="10" rx="5"/><rect class="hg-bar" x="30" y="240" width="140" height="10" rx="5"/>';
      var top = svg.querySelector('.hg-top'), bot = svg.querySelector('.hg-bot'), mound = svg.querySelector('.hg-mound'), stream = svg.querySelector('.hg-stream');
      this.upd = function (now, p) {
        var rem = 1 - p;
        var ty = 130 - 106 * Math.pow(rem, 0.5);
        top.setAttribute('y', ty.toFixed(2)); top.setAttribute('height', (132 - ty).toFixed(2));
        var by = 240 - 96 * Math.pow(p, 0.85);
        bot.setAttribute('y', by.toFixed(2)); bot.setAttribute('height', (242 - by).toFixed(2));
        mound.setAttribute('d', 'M58 ' + by.toFixed(2) + ' Q100 ' + (by - 18).toFixed(2) + ' 142 ' + by.toFixed(2) + 'Z');
        stream.setAttribute('y2', (by - 12).toFixed(2));
        stream.style.display = rem > 0 ? '' : 'none';
      };
    }

    /* ---------- الشكل ٣: المدّ ---------- */
    build_tide() {
      var u = this.uid, svg = el('svg', { viewBox: '0 0 200 200' }, this.$stage);
      function wave(amp, y) {
        var d = 'M-100 ' + y;
        for (var x = -100; x <= 300; x += 25) d += ' Q' + (x + 12.5) + ' ' + (y + (((x / 25) % 2) ? amp : -amp)) + ' ' + (x + 25) + ' ' + y;
        return d + ' V220 H-100Z';
      }
      var ticks = '';
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2 - Math.PI / 2;
        ticks += '<line class="tide-tick" data-m="' + i + '" x1="' + (100 + 93 * Math.cos(a)).toFixed(2) + '" y1="' + (100 + 93 * Math.sin(a)).toFixed(2) + '" x2="' + (100 + 97 * Math.cos(a)).toFixed(2) + '" y2="' + (100 + 97 * Math.sin(a)).toFixed(2) + '"/>';
      }
      svg.innerHTML = '<defs><clipPath id="' + u + 'c"><circle cx="100" cy="100" r="86"/></clipPath>' +
        '<linearGradient id="' + u + 'l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--a2)"/><stop offset="1" style="stop-color:var(--a)"/></linearGradient></defs>' +
        '<circle class="tide-ring" cx="100" cy="100" r="86"/><circle class="tide-ring" cx="100" cy="100" r="90" stroke-dasharray="0.6 2.4"/>' + ticks +
        '<g clip-path="url(#' + u + 'c)"><g class="lvl">' +
          '<g class="wv2"><path d="' + wave(3.4, 0) + '" fill="var(--a2)" opacity=".45"/></g>' +
          '<g class="wv1"><path d="' + wave(4.2, 2) + '" fill="url(#' + u + 'l)"/></g>' +
        '</g></g>';
      var lvl = svg.querySelector('.lvl'), inv = this.$w.querySelector('.info.inv'), base = this.$w.querySelector('.info:not(.inv)'), tk = svg.querySelectorAll('.tide-tick');
      var lastM = -1;
      this.upd = function (now, p, today) {
        var y = 186 - 172 * p;                                // الماء يرتفع حتى يمتلئ مع نهاية العام
        lvl.setAttribute('transform', 'translate(0 ' + y.toFixed(2) + ')');
        var cut = ((y + 2) / 2).toFixed(2);
        inv.style.clipPath = 'inset(' + cut + '% 0 0 0)';
        base.style.clipPath = 'inset(0 0 ' + (100 - cut).toFixed(2) + '% 0)';
        var m = this.dates[Math.min(today, this.total - 1)].m;
        if (m !== lastM) { lastM = m; tk.forEach(function (t) { t.setAttribute('class', 'tide-tick' + (+t.dataset.m === m ? ' on' : '')); }); }
      };
    }

    /* ---------- الشكل ٤: الفسيفساء ---------- */
    build_mosaic() {
      var mz = document.createElement('div'); mz.className = 'mz';
      this.cells = []; this.rows = [];
      var byMonth = {};
      for (var i = 0; i < this.total; i++) {
        var dt = this.dates[i], key = dt.m;
        if (!byMonth[key]) {
          var row = document.createElement('div'); row.className = 'mz-row';
          row.innerHTML = '<span>' + MONTHS[dt.m] + '</span>';
          for (var c = 0; c < 31; c++) { var cell = document.createElement('i'); cell.className = 'x'; row.appendChild(cell); }
          mz.appendChild(row); byMonth[key] = row; this.rows.push({ row: row, m: key });
        }
        var cellEl = byMonth[key].children[dt.dd];
        cellEl.className = '';
        cellEl.style.setProperty('--bx', ((Math.random() - .5) * 300).toFixed(1) + 'px');
        cellEl.style.setProperty('--by', ((Math.random() - .5) * 300).toFixed(1) + 'px');
        this.cells.push(cellEl);
      }
      this.$stage.appendChild(mz);
      this.upd = function (now, p, today) {
        if (today === this.lastDay) return;
        this.lastDay = today;
        for (var i = 0; i < this.cells.length; i++) {
          var c = this.cells[i];
          c.className = i < today ? '' : i === today ? 'today' : 'fut';
          if (i > today) c.style.setProperty('--d', (((i - today) * 0.04) % 2.4).toFixed(2) + 's');
        }
        var m = this.dates[Math.min(today, this.total - 1)].m;
        this.rows.forEach(function (r) { r.row.classList.toggle('cur', r.m === m); });
      };
    }

    /* ---------- الحلقة الزمنية ---------- */
    loop() {
      this.raf = requestAnimationFrame(this.loop);
      if (!this.upd) return;
      var now = Date.now(), left = this.end - now;
      if (left <= 0) {
        if (!this.hasAttribute('data-done')) {
          this.upd(now, 1, this.total); this.setAttribute('data-done', '');
          this.dispatchEvent(new CustomEvent('done', { bubbles: true }));
        }
        return;
      }
      var sec = Math.floor(left / 1000);
      var days = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
      if (this._days !== days) {
        this._days = days; var dw = daysWord(days);
        this.$dw.forEach(function (e) { e.textContent = dw; });
        this.$w.setAttribute('aria-label', 'متبقٍ ' + days + ' ' + dw + ' على نهاية ' + this.year);
      }
      this.setNum('d', days, 1); this.setNum('h', h, 2); this.setNum('m', m, 2); this.setNum('s', s, 2);
      var p = Math.min(1, Math.max(0, (now - this.start) / (this.end - this.start)));
      var txt = (p * 100).toFixed(7) + '%';
      this.$pct.forEach(function (e) { e.textContent = txt; });
      this.upd(now, p, Math.floor((now - this.start) / DAY));
    }
  }
  customElements.define('year-countdown', YearCountdown);

  /* ======================================================================
     <yc-cord> — خيط تغيير الألوان
     ====================================================================== */
  var PALETTES = [
    { name: 'منتصف الليل', bg: '#0a0c16', surface: '#11152a', fg: '#eef0ff', muted: '#7f86ad', a: '#7b8cff', a2: '#d3a8ff', dark: 1 },
    { name: 'رمال',        bg: '#efe6d8', surface: '#f8f2e8', fg: '#2b2016', muted: '#8f7b65', a: '#c45a2c', a2: '#e9a45a' },
    { name: 'زمرّد',       bg: '#03120d', surface: '#082019', fg: '#e4fff3', muted: '#6c9a88', a: '#22e39a', a2: '#c4ff6e', dark: 1 },
    { name: 'شفق',         bg: '#14091f', surface: '#1f1130', fg: '#fff3fb', muted: '#a08ab8', a: '#ff5c9f', a2: '#ffb46b', dark: 1 },
    { name: 'ورق',         bg: '#f4f3ef', surface: '#ffffff', fg: '#141414', muted: '#8b8a85', a: '#141414', a2: '#9a9a96' },
    { name: 'محيط',        bg: '#02161f', surface: '#062634', fg: '#e8f9ff', muted: '#6a97aa', a: '#33c6ff', a2: '#7dffd9', dark: 1 },
    { name: 'ذهب',         bg: '#0d0b07', surface: '#191510', fg: '#f8efdd', muted: '#9b8b6f', a: '#e3b458', a2: '#fff1c4', dark: 1 }
  ];

  function applyPalette(p) {
    var r = document.documentElement.style;
    r.setProperty('--yc-bg', p.bg); r.setProperty('--yc-surface', p.surface); r.setProperty('--yc-fg', p.fg);
    r.setProperty('--yc-muted', p.muted); r.setProperty('--yc-accent', p.a); r.setProperty('--yc-accent-2', p.a2);
    r.setProperty('color-scheme', p.dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', p.bg);
  }

  var CORD_CSS = `
  :host{position:fixed;top:0;inset-inline-end:var(--yc-cord-x,9vw);z-index:1000;width:0;height:0;
    --fg:var(--yc-fg,#eef0ff);--mut:var(--yc-muted,#7f86ad);font-family:var(--yc-font,'Noto Kufi Arabic',system-ui,sans-serif)}
  svg{position:absolute;left:0;top:0;overflow:visible;width:1px;height:1px;pointer-events:none}
  .rope{fill:none;stroke:color-mix(in oklab,var(--fg) 60%,transparent);stroke-width:1.6;stroke-linecap:round}
  .anchor{fill:var(--fg)}
  .knob{position:absolute;left:0;top:0;user-select:none;-webkit-user-select:none;width:30px;height:42px;margin:-6px 0 0 -15px;border:0;padding:0;background:none;cursor:grab;touch-action:none;outline:none}
  .knob:active{cursor:grabbing}
  .bead{position:absolute;left:5px;top:0;width:20px;height:34px;border-radius:10px 10px 12px 12px;
    background:linear-gradient(160deg,color-mix(in oklab,var(--fg) 92%,#fff),color-mix(in oklab,var(--fg) 70%,#000));
    box-shadow:0 10px 18px -6px rgba(0,0,0,.45),inset 0 -3px 6px rgba(0,0,0,.18)}
  .bead i{position:absolute;left:50%;bottom:6px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:var(--next);box-shadow:0 0 0 2px color-mix(in oklab,var(--next) 35%,transparent),0 0 12px var(--next);transition:background .4s}
  .knob:focus-visible .bead{outline:2px solid var(--fg);outline-offset:3px}
  .tag{position:absolute;left:0;top:0;white-space:nowrap;font-size:12.5px;font-weight:600;color:var(--mut);transform:translate(22px,4px);transition:opacity .5s;pointer-events:none}
  :host(:dir(ltr)) .tag{transform:translate(calc(-100% - 22px),4px)}
  .tag b{color:var(--fg)}
  .hint .arr{display:inline-block;animation:nudge 1.6s ease-in-out infinite}
  @keyframes nudge{50%{transform:translateY(4px)}}
  @media (prefers-reduced-motion:reduce){.hint .arr{animation:none}}
  `;

  class YcCord extends HTMLElement {
    connectedCallback() {
      if (this._ready) return; this._ready = true;
      if (this.shadowRoot) { this.raf = requestAnimationFrame(this.tick); return; }
      var self = this, root = this.attachShadow({ mode: 'open' });
      root.innerHTML = '<style>' + CORD_CSS + '</style><svg><path class="rope"/><circle class="anchor" r="3"/></svg>' +
        '<button class="knob" aria-label="تغيير ألوان الصفحة"><span class="bead"><i></i></span></button><div class="tag"></div>';
      this.$rope = root.querySelector('.rope'); this.$knob = root.querySelector('.knob'); this.$tag = root.querySelector('.tag');
      this.L = +(this.getAttribute('length') || 110);
      this.p = { x: 0, y: this.L }; this.v = { x: 0, y: 0 }; this.mid = { x: 0, y: this.L / 2 }; this.mv = { x: 0, y: 0 };
      var saved = parseInt(store('yc-palette'), 10);
      this.i = isNaN(saved) ? 0 : saved % PALETTES.length;
      applyPalette(PALETTES[this.i]);
      this.updateNext();
      if (!store('yc-pulled')) this.showTag('<span class="hint">اسحبني <span class="arr">↓</span></span>', 0);

      if (!document.getElementById('yc-vt')) {
        var st = document.createElement('style'); st.id = 'yc-vt';
        st.textContent = '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}::view-transition-group(root){animation-duration:.95s}';
        document.head.appendChild(st);
      }

      var k = this.$knob, start = null, moved = 0;
      k.addEventListener('pointerdown', function (e) {
        e.preventDefault(); k.setPointerCapture(e.pointerId); self.drag = true; moved = 0;
        start = { x: e.clientX - self.p.x, y: e.clientY - self.p.y };
      });
      k.addEventListener('pointermove', function (e) {
        if (!self.drag) return;
        var nx = e.clientX - start.x, ny = e.clientY - start.y;
        var len = Math.hypot(nx, ny), max = self.L + 150;
        if (len > max) { nx *= max / len; ny *= max / len; }
        ny = Math.max(20, ny);
        moved = Math.max(moved, Math.hypot(nx - self.p.x, ny - self.p.y) + moved * 0);
        self.v.x = nx - self.p.x; self.v.y = ny - self.p.y;
        self.p.x = nx; self.p.y = ny;
        if (Math.abs(self.p.x) + Math.abs(self.p.y - self.L) > 4) moved = 99;
      });
      var end = function () {
        if (!self.drag) return; self.drag = false;
        if (self.p.y - self.L > 55) self.fire();
        else if (moved < 5) { self.v.y += 16; self.fire(); }
      };
      k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
      k.addEventListener('click', function (e) { if (e.detail === 0) { self.v.y += 16; self.fire(); } }); // تفعيل من لوحة المفاتيح/قارئ الشاشة

      this.tick = this.tick.bind(this); this.t0 = performance.now(); this.last = this.t0;
      this.raf = requestAnimationFrame(this.tick);
    }
    disconnectedCallback() { cancelAnimationFrame(this.raf); this._ready = false; }

    updateNext() { this.style.setProperty('--next', PALETTES[(this.i + 1) % PALETTES.length].a); }

    showTag(html, ms) {
      var t = this.$tag; t.innerHTML = html; t.style.opacity = 1;
      clearTimeout(this._tg);
      if (ms) this._tg = setTimeout(function () { t.style.opacity = 0; }, ms);
    }

    fire() {
      store('yc-pulled', 1);
      var self = this, next = (this.i + 1) % PALETTES.length, pal = PALETTES[next];
      var r = this.$knob.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var go = function () { self.i = next; applyPalette(pal); self.updateNext(); };
      if (document.startViewTransition && !reduced) {
        var vt = document.startViewTransition(go);
        vt.ready.then(function () {
          var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
          document.documentElement.animate(
            { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] },
            { duration: 950, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
        }).catch(function () {});
      } else go();
      store('yc-palette', next);
      this.showTag('<b>' + pal.name + '</b>', 1600);
      this.dispatchEvent(new CustomEvent('palettechange', { bubbles: true, detail: pal }));
    }

    tick(now) {
      this.raf = requestAnimationFrame(this.tick);
      var dt = Math.min(2.5, (now - this.last) / 16.67); this.last = now;
      var p = this.p, v = this.v, L = this.L;
      if (!this.drag) {
        var sway = reduced ? 0 : Math.sin((now - this.t0) / 1400) * 1.6;
        var ax = (sway - p.x) * 0.06 - v.x * 0.12, ay = (L - p.y) * 0.08 - v.y * 0.14;
        v.x += ax * dt; v.y += ay * dt; p.x += v.x * dt; p.y += v.y * dt;
      }
      // نقطة المنتصف تتبع بتأخير لتبدو كخيط حقيقي
      var tx = p.x * 0.5, ty = p.y * 0.5, m = this.mid, mv = this.mv;
      mv.x += ((tx - m.x) * 0.18 - mv.x * 0.25) * dt; mv.y += ((ty - m.y) * 0.18 - mv.y * 0.25) * dt;
      m.x += mv.x * dt; m.y += mv.y * dt;
      this.$rope.setAttribute('d', 'M0 0 Q' + (2 * m.x - p.x / 2).toFixed(2) + ' ' + (2 * m.y - p.y / 2).toFixed(2) + ' ' + p.x.toFixed(2) + ' ' + p.y.toFixed(2));
      var ang = Math.atan2(p.x, p.y) * -180 / Math.PI;
      this.$knob.style.transform = 'translate(' + p.x.toFixed(2) + 'px,' + p.y.toFixed(2) + 'px) rotate(' + ang.toFixed(2) + 'deg)';
      this.$tag.style.left = p.x + 'px'; this.$tag.style.top = p.y + 'px';
    }
  }
  YcCord.palettes = PALETTES;
  customElements.define('yc-cord', YcCord);
})();
