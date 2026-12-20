/* 语音朗读
 * 1. 优先播放预生成的 MiniMax 主持人配音（audio/<篇目id>/<句序号>.mp3）：
 *    全设备音色统一、自然接近少儿节目主持人；逐句播放并回调 onLine 高亮当前句。
 * 2. 当配音不可用（离线且未缓存、单文件版、加载失败等）时，自动回退到浏览器
 *    Web Speech API，并按“主持人 / 女声 / 男声 / 系统默认”偏好挑选设备自带语音。
 */
(function () {
  'use strict';

  const synth = window.speechSynthesis;
  const synthSupported = !!(synth && window.SpeechSynthesisUtterance);
  let voices = [];
  let token = 0;
  let active = false;
  let timer = null;
  let currentAudio = null;

  const FEMALE_RE = /xiaoxiao|xiaoyi|xiaohan|xiaomeng|xiaomo|xiaorui|xiaoshuang|xiaoyan|xiaoni|xiaobei|huihui|yaoyao|ting-?ting|tingting|mei-?jia|meijia|sinji|yu-?shu|female|女/i;
  const MALE_RE = /yunxi|yunyang|yunjian|yunjie|yunfeng|yunye|yunze|kangkang|male|男/i;
  const STYLES = {
    host: { rateMul: 0.96, pitch: 1.01, gap: 320, introGap: 420 },
    female: { rateMul: 1.0, pitch: 1.06, gap: 240, introGap: 320 },
    male: { rateMul: 1.0, pitch: 0.94, gap: 240, introGap: 320 },
    auto: { rateMul: 1.0, pitch: 1.02, gap: 220, introGap: 300 },
  };
  const PREFS = ['host', 'female', 'male', 'auto'];

  function audioData() {
    const d = window.AUDIO_DATA;
    return d && d.entries ? d : null;
  }

  function audioBase() {
    const d = audioData();
    return (d && d.base) || 'audio/';
  }

  function audioUrl(file) {
    return audioBase() + file;
  }

  // 获取篇目的单元音频信息：{ file: 'u1.mp3', lines: [[startMs,endMs], ...] }
  function audioInfo(entryId, startIndex, count) {
    const d = audioData();
    if (!d || !entryId || !d.entries) return null;
    const info = d.entries[entryId];
    if (!info || !info.file || !Array.isArray(info.lines)) return null;
    if (!(count > 0) || info.lines.length < startIndex + count) return null;
    return info;
  }

  function loadVoices() {
    if (!synthSupported) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }

  function normLang(v) {
    return String((v && v.lang) || '').toLowerCase().replace('_', '-');
  }

  // 语种/音色基础分：自然、神经、在线语音得分最高（仅在回退浏览器朗读时使用）
  function baseScore(v) {
    const lang = normLang(v);
    const name = String(v.name || '');
    let s;
    if (lang.startsWith('zh-cn') || lang === 'zh' || lang.startsWith('cmn')) s = 60;
    else if (lang.startsWith('zh')) s = 20;
    else return -1;
    if (/natural/i.test(name)) s += 34;
    else if (/neural/i.test(name)) s += 30;
    if (/online/i.test(name)) s += 18;
    if (/google/i.test(name)) s += 12;
    if (/premium|enhanced|siri/i.test(name)) s += 10;
    if (/xiaoxiao/i.test(name)) s += 26;
    else if (/yunxi/i.test(name)) s += 22;
    else if (/xiaoyi/i.test(name)) s += 16;
    else if (/yunyang/i.test(name)) s += 15;
    else if (/xiaohan|xiaomeng/i.test(name)) s += 10;
    else if (/yunfeng|yunye|yunze|yunjian|yunjie/i.test(name)) s += 8;
    else if (/huihui|yaoyao|ting-?ting|tingting|mei-?jia|sinji|yu-?shu/i.test(name)) s += 5;
    if (/natural|neural|online/i.test(name) && !/xiaoxiao|yunxi/i.test(name)) s += 4;
    return s;
  }

  function voiceScore(v, pref) {
    let s = baseScore(v);
    if (s < 0) return -1;
    const name = String(v.name || '');
    const female = FEMALE_RE.test(name);
    const male = MALE_RE.test(name);
    if (pref === 'female') {
      if (female) s += 24;
      if (male) s -= 16;
    } else if (pref === 'male') {
      if (male) s += 24;
      if (female) s -= 16;
    } else if (pref === 'host') {
      if (/kangkang|yaoyao/i.test(name)) s -= 6;
      if (/google/i.test(name)) s += 4;
    } else {
      if (female) s += 3;
    }
    return s;
  }

  function pickVoice(pref) {
    if (!voices.length) loadVoices();
    let best = null;
    let bestScore = -1;
    for (const v of voices) {
      const sc = voiceScore(v, pref);
      if (sc > bestScore) { bestScore = sc; best = v; }
    }
    return bestScore >= 0 ? best : null;
  }

  function normalizePref(pref) {
    return PREFS.includes(pref) ? pref : 'host';
  }

  function currentPref() {
    try {
      if (window.Store && window.Store.state && window.Store.state.settings) {
        return normalizePref(window.Store.state.settings.voice);
      }
    } catch (e) { /* ignore */ }
    return 'host';
  }

  function refreshVoiceLabel() {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('voiceNow');
    if (!el) return;
    const info = Speech.voiceInfo(currentPref());
    el.textContent = info.name || '未检测到中文语音';
    el.classList.toggle('voice-natural', !!info.natural);
  }

  if (synthSupported) {
    loadVoices();
    const onChanged = () => { loadVoices(); refreshVoiceLabel(); };
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', onChanged);
    } else {
      synth.onvoiceschanged = onChanged;
    }
  }

  function releaseAudio() {
    if (currentAudio) {
      try {
        currentAudio.onended = null;
        currentAudio.onerror = null;
        currentAudio.pause();
        currentAudio.removeAttribute('src');
        currentAudio.load();
      } catch (e) { /* ignore */ }
      currentAudio = null;
    }
  }

  // 浏览器 Web Speech 回退朗读：从 lines 的第 startRel 句开始
  function speakSynth(lines, o, my, pref, startRel) {
    const style = STYLES[pref] || STYLES.host;
    const rateSetting = Number(o.rate) || 0.9;
    const rate = Math.max(0.5, Math.min(1.6, rateSetting * style.rateMul));
    const pitch = o.pitch != null ? o.pitch : style.pitch;
    const gap = o.gap != null ? o.gap : style.gap;
    const voice = pickVoice(pref);

    const queue = [];
    for (let idx = Math.max(0, startRel || 0); idx < lines.length; idx++) {
      queue.push({ text: lines[idx], line: idx, gap });
    }
    let qi = 0;
    const next = () => {
      if (my !== token) return;
      if (qi >= queue.length) {
        active = false;
        if (o.onEnd) o.onEnd();
        return;
      }
      const item = queue[qi++];
      let u;
      try {
        u = new SpeechSynthesisUtterance(item.text);
      } catch (e) {
        active = false;
        if (o.onError) o.onError('speak-failed');
        return;
      }
      u.lang = 'zh-CN';
      u.rate = rate;
      u.pitch = pitch;
      u.volume = 1;
      if (voice) u.voice = voice;

      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        if (my !== token) return;
        if (!ok) {
          active = false;
          if (o.onError) o.onError('speak-failed');
          return;
        }
        timer = setTimeout(next, item.gap);
      };
      u.onend = () => finish(true);
      u.onerror = () => finish(false);
      if (o.onLine) o.onLine(item.line);
      try {
        synth.speak(u);
      } catch (e) {
        finish(false);
      }
    };
    timer = setTimeout(next, 70);
  }

  const Speech = {
    get supported() { return synthSupported || !!audioData(); },
    get speaking() { return active; },
    get usingAI() { return !!audioData(); },

    voices() {
      if (!voices.length) loadVoices();
      return voices.filter((v) => baseScore(v) >= 0);
    },

    /** 查询当前选中的声音：{ name, natural, count, pref, ai } */
    voiceInfo(pref) {
      const d = audioData();
      if (d) {
        const v = d.voice || {};
        return {
          pref: normalizePref(pref || currentPref()),
          name: (v.name || 'AI 主持人') + '（AI 主持人）',
          natural: true,
          count: 0,
          ai: true,
        };
      }
      const p = normalizePref(pref || currentPref());
      const v = pickVoice(p);
      const count = voices.filter((x) => baseScore(x) >= 0).length;
      return {
        pref: p,
        name: v ? String(v.name || '') : '',
        natural: !!(v && /natural|neural|online|google|premium|enhanced/i.test(String(v.name || ''))),
        count,
        ai: false,
      };
    },

    /** 设置页试听：有 AI 配音时播放样音 audio/demo.mp3，否则用浏览器语音 */
    preview(pref, text) {
      if (audioData()) {
        Speech.stop();
        const my = ++token;
        active = true;
        let a;
        try {
          a = new Audio();
        } catch (e) {
          active = false;
          return false;
        }
        currentAudio = a;
        a.src = audioUrl(audioData().demo || 'demo.mp3');
        const end = () => { if (my === token) { active = false; currentAudio = null; } };
        a.onended = end;
        a.onerror = end;
        try {
          const p = a.play();
          if (p && p.catch) p.catch(() => end());
        } catch (e) { end(); }
        return true;
      }
      return Speech.speak([text || '小朋友们好，欢迎来到贻尔诗文国学课堂。今天，我们一起读古诗。'], {
        rate: Number(window.Store && window.Store.state.settings.rate) || 0.9,
        voicePref: normalizePref(pref || currentPref()),
      });
    },

    stop() {
      token++;
      active = false;
      if (timer) { clearTimeout(timer); timer = null; }
      releaseAudio();
      if (synthSupported) {
        try { synth.cancel(); } catch (e) { /* ignore */ }
      }
    },

    /**
     * 逐句朗读
     * @param {string[]} lines
     * @param {{entryId?:string, startIndex?:number, rate?:number, pitch?:number, gap?:number,
     *          voicePref?:string, forceBrowser?:boolean,
     *          onLine?:(i:number)=>void, onEnd?:()=>void, onError?:(e:string)=>void}} opts
     * @returns {boolean} 是否成功开始
     */
    speak(lines, opts) {
      const o = opts || {};
      if (!lines || !lines.length) {
        if (o.onEnd) o.onEnd();
        return false;
      }
      Speech.stop();
      const my = ++token;
      active = true;
      const pref = normalizePref(o.voicePref || currentPref());
      const startIndex = Math.max(0, Number(o.startIndex) || 0);
      const info = !o.forceBrowser ? audioInfo(o.entryId, startIndex, lines.length) : null;

      if (!info) {
        if (!synthSupported) {
          active = false;
          if (o.onError) o.onError('unsupported');
          return false;
        }
        speakSynth(lines, o, my, pref, 0);
        return true;
      }

      // ---------- AI 配音：按单元合并的 MP3 + 逐句时间轴 ----------
      const rateSetting = Number(o.rate) || 0.9;
      const playbackRate = Math.max(0.6, Math.min(1.5, rateSetting / 0.9));
      const slice = info.lines.slice(startIndex, startIndex + lines.length);
      const startMs = slice[0][0];
      const stopMs = slice[slice.length - 1][1];
      let a = null;
      let switched = false;
      let finished = false;
      let rafId = 0;
      let lastRel = 0;
      let seekDone = false;

      const cancelRaf = () => {
        if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
        rafId = 0;
      };

      const fallbackToSynth = (fromRel) => {
        if (switched || my !== token) return;
        switched = true;
        cancelRaf();
        releaseAudio();
        if (synthSupported) {
          speakSynth(lines, o, my, pref, Math.max(0, fromRel));
        } else {
          active = false;
          if (o.onError) o.onError('audio-failed');
        }
      };

      const finish = () => {
        if (finished || my !== token) return;
        finished = true;
        active = false;
        cancelRaf();
        releaseAudio();
        if (o.onEnd) o.onEnd();
      };

      const lineAt = (ms) => {
        let rel = 0;
        for (let i = 0; i < slice.length; i++) {
          if (ms >= slice[i][0] - 50) rel = i; else break;
        }
        return rel;
      };

      const check = () => {
        if (my !== token || switched || finished) return true;
        if (!a) return false;
        const ms = a.currentTime * 1000;
        if (ms >= stopMs - 25) { finish(); return true; }
        if (ms >= startMs - 80) {
          const rel = lineAt(ms);
          if (rel !== lastRel) {
            lastRel = rel;
            if (o.onLine) o.onLine(rel);
          }
        }
        return false;
      };

      const rafLoop = () => {
        if (my !== token || switched || finished) return;
        if (check()) return;
        if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(rafLoop);
      };

      try {
        a = new Audio();
      } catch (e) {
        fallbackToSynth(0);
        return true;
      }
      currentAudio = a;
      a.preload = 'auto';
      try { a.playbackRate = playbackRate; } catch (e) { /* ignore */ }
      const needSeek = startMs > 40;
      if (needSeek) a.muted = true; // 先静音，定位到起始句后再出声
      const unmute = () => {
        if (!a) return;
        try { a.muted = false; } catch (e) { /* ignore */ }
      };
      const doSeek = () => {
        if (seekDone || !a) return;
        seekDone = true;
        try { a.currentTime = startMs / 1000; } catch (e) { /* ignore */ }
      };
      a.addEventListener('loadedmetadata', doSeek);
      a.addEventListener('canplay', doSeek);
      a.addEventListener('seeked', unmute);
      a.addEventListener('timeupdate', () => { check(); });
      a.addEventListener('ended', () => {
        if (my === token && !switched) finish();
      });
      a.addEventListener('error', () => {
        if (my !== token || switched) return;
        fallbackToSynth(lastRel);
      });
      a.src = audioUrl(info.file);
      if (o.onLine) o.onLine(0);
      lastRel = 0;
      let p;
      try {
        p = a.play();
      } catch (e) {
        fallbackToSynth(0);
        return true;
      }
      if (p && typeof p.then === 'function') {
        p.then(() => { if (needSeek) unmute(); }).catch(() => {
          if (my !== token || switched) return;
          fallbackToSynth(lastRel);
        });
      } else if (needSeek) {
        setTimeout(unmute, 600);
      }
      rafLoop();
      return true;
    },
  };

  window.Speech = Speech;
})();
