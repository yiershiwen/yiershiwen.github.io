/* 通用工具函数：DOM、字符串、日期、提示、弹窗、彩带、音效 */
(function () {
  'use strict';

  const U = {};

  U.$ = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  U.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  U.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  U.sample = (arr, n) => U.shuffle(arr).slice(0, n);
  U.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  U.isHan = (ch) => /\p{Script=Han}/u.test(ch);
  U.hanChars = (s) => Array.from(s).filter(U.isHan);
  U.hanCount = (s) => U.hanChars(s).length;
  U.stripPunc = (s) => String(s).replace(/[，。？！、；：""''《》（）\s]/g, '');

  U.dateKey = (d) => {
    const x = d || new Date();
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  };
  U.yesterdayKey = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return U.dateKey(d);
  };
  U.todayLabel = () => {
    const d = new Date();
    const wd = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
    return `${d.getMonth() + 1}月${d.getDate()}日 · 星期${wd}`;
  };
  U.greeting = () => {
    const h = new Date().getHours();
    if (h < 5) return '夜深了';
    if (h < 11) return '早上好';
    if (h < 13) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  };

  U.hashStr = (s) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  };

  // ---------- 轻提示 ----------
  let toastTimer = null;
  U.toast = (msg, ms) => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2300);
  };

  // ---------- 弹窗 ----------
  U.openModal = (html) => {
    const root = document.getElementById('modalRoot');
    if (!root) return;
    root.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    root.hidden = false;
    requestAnimationFrame(() => root.classList.add('show'));
    document.body.classList.add('modal-open');
  };
  U.closeModal = () => {
    const root = document.getElementById('modalRoot');
    if (!root || root.hidden) return;
    root.classList.remove('show');
    document.body.classList.remove('modal-open');
    setTimeout(() => { root.hidden = true; root.innerHTML = ''; }, 180);
  };

  // ---------- 彩带 ----------
  U.confetti = (count) => {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = document.getElementById('confettiLayer');
    if (!layer) return;
    const colors = ['#f2673a', '#f5b02e', '#1fa98a', '#3d8fe0', '#ff6fb5', '#8e5be8', '#7ed957'];
    const n = count || 36;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'confetti-piece';
      const size = 6 + Math.random() * 8;
      s.style.left = Math.random() * 100 + 'vw';
      s.style.width = size + 'px';
      s.style.height = size * (Math.random() > 0.5 ? 1 : 2.2) + 'px';
      s.style.background = colors[i % colors.length];
      s.style.borderRadius = Math.random() > 0.6 ? '50%' : '2px';
      s.style.animationDelay = (Math.random() * 0.25) + 's';
      s.style.animationDuration = (1.5 + Math.random() * 0.9) + 's';
      s.style.setProperty('--dx', (Math.random() * 220 - 110) + 'px');
      s.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      frag.appendChild(s);
    }
    layer.appendChild(frag);
    setTimeout(() => {
      layer.querySelectorAll('.confetti-piece').forEach((node) => node.remove());
    }, 3200);
  };

  // ---------- 音效（WebAudio 合成，无需音频文件） ----------
  const Sfx = {
    ctx: null,
    on() { return !!(window.Store && Store.state.settings.sound); },
    ac() {
      if (!this.ctx) {
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = AC ? new AC() : null;
        } catch (e) { this.ctx = null; }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        try { this.ctx.resume(); } catch (e) { /* ignore */ }
      }
      return this.ctx;
    },
    tone(freq, start, dur, type, vol) {
      const ctx = this.ac();
      if (!ctx) return;
      try {
        const t0 = ctx.currentTime + start;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.07, t0 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t0);
        o.stop(t0 + dur + 0.03);
      } catch (e) { /* ignore */ }
    },
    click() { if (!this.on()) return; this.tone(660, 0, 0.07, 'triangle', 0.04); },
    pop() { if (!this.on()) return; this.tone(880, 0, 0.07, 'sine', 0.05); },
    correct() {
      if (!this.on()) return;
      this.tone(659.25, 0, 0.14, 'sine', 0.07);
      this.tone(783.99, 0.09, 0.14, 'sine', 0.07);
      this.tone(1046.5, 0.18, 0.24, 'sine', 0.07);
    },
    wrong() {
      if (!this.on()) return;
      this.tone(293.66, 0, 0.16, 'triangle', 0.06);
      this.tone(220, 0.13, 0.24, 'triangle', 0.06);
    },
    win() {
      if (!this.on()) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, i * 0.1, 0.26, 'sine', 0.07));
    },
  };
  U.Sfx = Sfx;

  window.U = U;
})();
