/* 语音朗读：基于浏览器 Web Speech API，逐句朗读并回调当前句，方便高亮 */
(function () {
  'use strict';

  const synth = window.speechSynthesis;
  const supported = !!(synth && window.SpeechSynthesisUtterance);
  let voices = [];
  let token = 0;
  let active = false;
  let timer = null;

  function loadVoices() {
    if (!supported) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }

  if (supported) {
    loadVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
    } else {
      synth.onvoiceschanged = loadVoices;
    }
  }

  function voiceScore(v) {
    const lang = String(v.lang || '').toLowerCase().replace('_', '-');
    const name = String(v.name || '');
    let s;
    if (lang.startsWith('zh-cn') || lang === 'zh' || lang.startsWith('cmn')) s = 50;
    else if (lang.startsWith('zh')) s = 25;
    else return -1;
    if (/xiaoxiao|xiaoyi|huihui|yaoyao|ting-?ting|mei-?jia|sinji|yu-?shu|xiaohan|xiaomeng|natural|neural|online/i.test(name)) s += 20;
    if (/google/i.test(name)) s += 8;
    if (/female|女/i.test(name)) s += 5;
    if (/kangkang|yunxi|yunyang|yunjian|yunjie/i.test(name)) s -= 3;
    return s;
  }

  function pickVoice() {
    if (!voices.length) loadVoices();
    let best = null;
    let bestScore = -1;
    for (const v of voices) {
      const sc = voiceScore(v);
      if (sc > bestScore) { bestScore = sc; best = v; }
    }
    return bestScore >= 0 ? best : null;
  }

  const Speech = {
    get supported() { return supported; },
    get speaking() { return active; },

    stop() {
      token++;
      active = false;
      if (timer) { clearTimeout(timer); timer = null; }
      if (supported) {
        try { synth.cancel(); } catch (e) { /* ignore */ }
      }
    },

    /**
     * 逐句朗读
     * @param {string[]} lines
     * @param {{rate?:number, pitch?:number, onLine?:(i:number)=>void, onEnd?:()=>void, onError?:(e:string)=>void}} opts
     * @returns {boolean} 是否成功开始
     */
    speak(lines, opts) {
      const o = opts || {};
      if (!supported) {
        if (o.onError) o.onError('unsupported');
        return false;
      }
      Speech.stop();
      const my = ++token;
      active = true;
      const rate = Number(o.rate) || 0.9;
      const voice = pickVoice();
      let i = 0;

      const next = () => {
        if (my !== token) return;
        if (i >= lines.length) {
          active = false;
          if (o.onEnd) o.onEnd();
          return;
        }
        const idx = i++;
        const text = lines[idx];
        let u;
        try {
          u = new SpeechSynthesisUtterance(text);
        } catch (e) {
          active = false;
          if (o.onError) o.onError('speak-failed');
          return;
        }
        u.lang = 'zh-CN';
        u.rate = rate;
        u.pitch = o.pitch || 1.02;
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
          timer = setTimeout(next, 200);
        };
        u.onend = () => finish(true);
        u.onerror = (e) => {
          const err = (e && e.error) || '';
          // interrupted / canceled 通常是主动停止导致，不算错误
          if (err === 'interrupted' || err === 'canceled') { finish(false); return; }
          finish(false);
        };
        if (o.onLine) o.onLine(idx);
        try {
          synth.speak(u);
        } catch (e) {
          finish(false);
        }
      };

      // Chrome 在 cancel() 后立刻 speak 偶尔不生效，稍作延迟
      timer = setTimeout(next, 70);
      return true;
    },
  };

  window.Speech = Speech;
})();
