/* 意境背景配乐 —— 18 种场景各有一首原创古风循环配乐（audio/bgm/<theme>.mp3）
 * - 朗读时自动轻声垫在配音下（可在“我的 → 设置 → 背景配乐”关闭）；
 * - 篇目页 / 课堂模式另有“🎵 配乐”按钮，可单独循环播放场景配乐；
 * - 纯 HTMLAudio 实现，不依赖 Web Audio；文件缺失（如单文件离线版）时静默降级。
 */
(function () {
  'use strict';

  const THEMES = ['moon', 'snow', 'spring', 'lotus', 'mountain', 'river', 'sea', 'frontier', 'hero',
    'autumn', 'farm', 'study', 'classic', 'festival', 'rain', 'bamboo', 'home', 'farewell'];
  const BASE = 'audio/bgm/';
  const VOL_MANUAL = 0.36;   // 单独播放配乐
  const VOL_SPEECH = 0.19;   // 朗读时压低，避免盖过人声
  const FADE_MS = 420;

  let cur = null; // { audio, theme, mode: 'manual'|'speech', ducked, failed }

  function emit() {
    try {
      document.dispatchEvent(new CustomEvent('bgmchange', {
        detail: { theme: cur ? cur.theme : null, playing: !!cur, mode: cur ? cur.mode : null, ducked: !!(cur && cur.ducked) },
      }));
    } catch (e) { /* ignore */ }
  }

  function fadeTo(audio, target, ms, done) {
    if (!audio) { if (done) done(); return; }
    if (audio._bgmFade) { clearInterval(audio._bgmFade); audio._bgmFade = null; }
    let start = 0;
    try { start = audio.volume; } catch (e) { start = 0; }
    const dur = Math.max(1, ms || FADE_MS);
    const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const now = () => ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());
    const tick = () => {
      const k = Math.min(1, (now() - t0) / dur);
      try { audio.volume = Math.max(0, Math.min(1, start + (target - start) * k)); } catch (e) { /* ignore */ }
      if (k >= 1) {
        if (audio._bgmFade) { clearInterval(audio._bgmFade); audio._bgmFade = null; }
        if (done) done();
      }
    };
    audio._bgmFade = setInterval(tick, 30);
    tick();
  }

  function release(audio, fadeMs, done) {
    if (!audio) return;
    const finish = () => {
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch (e) { /* ignore */ }
      if (done) done();
    };
    if (fadeMs > 0) fadeTo(audio, 0, fadeMs, finish);
    else finish();
  }

  function stop(fadeMs) {
    const old = cur;
    cur = null;
    if (old) release(old.audio, fadeMs == null ? 260 : fadeMs);
    emit();
  }

  function start(theme, opts) {
    const o = opts || {};
    if (typeof Audio === 'undefined') return false;
    if (!THEMES.includes(theme)) theme = 'study';
    if (cur && cur.theme === theme && !cur.failed) {
      if (cur.audio.paused) {
        try {
          const p = cur.audio.play();
          if (p && p.catch) p.catch(() => { /* ignore */ });
        } catch (e) { /* ignore */ }
      }
      fadeTo(cur.audio, o.duck ? VOL_SPEECH : VOL_MANUAL, FADE_MS);
      return true;
    }
    // 换曲：旧曲淡出，新曲淡入
    if (cur) {
      const old = cur;
      release(old.audio, 260);
    }
    let audio;
    try { audio = new Audio(); } catch (e) { return false; }
    const obj = { audio, theme, mode: o.mode || 'manual', ducked: !!o.duck, failed: false };
    cur = obj;
    audio.loop = true;
    audio.preload = 'auto';
    try { audio.volume = 0; } catch (e) { /* ignore */ }
    audio.addEventListener('error', () => {
      obj.failed = true;
      if (cur === obj) { cur = null; emit(); }
    });
    audio.src = BASE + theme + '.mp3';
    const target = o.duck ? VOL_SPEECH : VOL_MANUAL;
    try {
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => { if (cur === obj && !obj.failed) fadeTo(audio, obj.ducked ? VOL_SPEECH : VOL_MANUAL, FADE_MS); }).catch(() => {
          if (cur === obj) { cur = null; emit(); }
        });
      } else {
        fadeTo(audio, target, FADE_MS);
      }
    } catch (e) {
      if (cur === obj) { cur = null; emit(); }
      return false;
    }
    emit();
    return true;
  }

  const Bgm = {
    themes: THEMES.slice(),
    url(theme) { return BASE + (THEMES.includes(theme) ? theme : 'study') + '.mp3'; },
    get currentTheme() { return cur ? cur.theme : null; },
    get playing() { return !!cur; },
    get mode() { return cur ? cur.mode : null; },
    get ducked() { return !!(cur && cur.ducked); },

    /** 自动设置里是否允许朗读配乐 */
    enabled() {
      try {
        if (window.Store && window.Store.state && window.Store.state.settings) {
          return window.Store.state.settings.bgm !== false;
        }
      } catch (e) { /* ignore */ }
      return true;
    },

    /** 单独播放/暂停某个场景的配乐；点击按钮时调用（属于用户手势，可正常出声） */
    toggle(theme) {
      if (!THEMES.includes(theme)) theme = 'study';
      if (cur && cur.theme === theme && !cur.failed) {
        if (cur.mode === 'manual' && !cur.ducked) {
          stop(320);
          return false;
        }
        // 朗读占用中：接管为单独循环，恢复常音量
        cur.mode = 'manual';
        cur.ducked = false;
        if (cur.audio.paused) {
          try {
            const p = cur.audio.play();
            if (p && p.catch) p.catch(() => { /* ignore */ });
          } catch (e) { /* ignore */ }
        }
        fadeTo(cur.audio, VOL_MANUAL, FADE_MS);
        emit();
        return true;
      }
      start(theme, { mode: 'manual', duck: false });
      return true;
    },

    /** 朗读开始：若已有同曲则压低音量，否则新建并轻声淡入 */
    startSpeech(theme) {
      if (!Bgm.enabled()) return;
      if (!THEMES.includes(theme)) theme = 'study';
      if (cur && cur.theme === theme && !cur.failed) {
        cur.ducked = true;
        if (cur.audio.paused) {
          try {
            const p = cur.audio.play();
            if (p && p.catch) p.catch(() => { /* ignore */ });
          } catch (e) { /* ignore */ }
        }
        fadeTo(cur.audio, VOL_SPEECH, FADE_MS);
        emit();
        return;
      }
      start(theme, { mode: 'speech', duck: true });
    },

    /** 朗读结束/停止：朗读启动的配乐淡出；手动播放的恢复常音量 */
    endSpeech() {
      if (!cur) return;
      if (cur.mode === 'speech') {
        stop(480);
        return;
      }
      if (cur.ducked) {
        cur.ducked = false;
        fadeTo(cur.audio, VOL_MANUAL, FADE_MS);
        emit();
      }
    },

    /** 立即停止（切换页面、关闭设置时） */
    stop(fadeMs) { stop(fadeMs); },
  };

  window.Bgm = Bgm;
})();
