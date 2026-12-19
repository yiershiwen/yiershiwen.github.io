/* 语音朗读：基于浏览器 Web Speech API，逐句朗读并回调当前句，方便高亮
 * “主持人”音色策略：
 *  - 优先挑选设备自带的自然/神经语音（如 Edge 的“晓晓 / 云希 Online (Natural)”、
 *    Chrome 的“Google 普通话”、iOS 的“婷婷”），这些音色最接近节目主持人；
 *  - 按“主持人 / 女声 / 男声 / 系统默认”偏好挑选，并微调语速、音高与句间停顿；
 *  - 支持朗读前播报篇名与作者（“主持人开场白”）。
 */
(function () {
  'use strict';

  const synth = window.speechSynthesis;
  const supported = !!(synth && window.SpeechSynthesisUtterance);
  let voices = [];
  let token = 0;
  let active = false;
  let timer = null;

  const FEMALE_RE = /xiaoxiao|xiaoyi|xiaohan|xiaomeng|xiaomo|xiaorui|xiaoshuang|xiaoyan|xiaoni|xiaobei|huihui|yaoyao|ting-?ting|tingting|mei-?jia|meijia|sinji|yu-?shu|female|女/i;
  const MALE_RE = /yunxi|yunyang|yunjian|yunjie|yunfeng|yunye|yunze|kangkang|male|男/i;
  const STYLES = {
    host: { rateMul: 0.96, pitch: 1.01, gap: 320, introGap: 420 },
    female: { rateMul: 1.0, pitch: 1.06, gap: 240, introGap: 320 },
    male: { rateMul: 1.0, pitch: 0.94, gap: 240, introGap: 320 },
    auto: { rateMul: 1.0, pitch: 1.02, gap: 220, introGap: 300 },
  };
  const PREFS = ['host', 'female', 'male', 'auto'];

  function loadVoices() {
    if (!supported) return;
    try { voices = synth.getVoices() || []; } catch (e) { voices = []; }
  }

  function normLang(v) {
    return String((v && v.lang) || '').toLowerCase().replace('_', '-');
  }

  // 语种/音色基础分：自然、神经、在线语音得分最高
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
    if (/xiaoxiao/i.test(name)) s += 26;   // 晓晓：亲和、最像少儿节目主持人
    else if (/yunxi/i.test(name)) s += 22; // 云希：新闻主播般的男声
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
      // 主持人：晓晓、云希、晓伊、云扬一档；像儿童/卡通角色的声音降权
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

  // 声音列表变化时，刷新设置页里的“当前声音”显示
  function refreshVoiceLabel() {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('voiceNow');
    if (!el) return;
    const info = Speech.voiceInfo(currentPref());
    el.textContent = info.name || '未检测到中文语音';
    el.classList.toggle('voice-natural', !!info.natural);
  }

  if (supported) {
    loadVoices();
    const onChanged = () => { loadVoices(); refreshVoiceLabel(); };
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', onChanged);
    } else {
      synth.onvoiceschanged = onChanged;
    }
  }

  const Speech = {
    get supported() { return supported; },
    get speaking() { return active; },

    /** 返回当前设备可用的中文语音（按主持人偏好排序后的原始列表） */
    voices() {
      if (!voices.length) loadVoices();
      return voices.filter((v) => baseScore(v) >= 0);
    },

    /** 查询某个偏好下选中的声音：{ name, natural, count, pref } */
    voiceInfo(pref) {
      const p = normalizePref(pref || currentPref());
      const v = pickVoice(p);
      const count = voices.filter((x) => baseScore(x) >= 0).length;
      return {
        pref: p,
        name: v ? String(v.name || '') : '',
        natural: !!(v && /natural|neural|online|google|premium|enhanced/i.test(String(v.name || ''))),
        count,
      };
    },

    /** 供设置页调用：按指定偏好试听一句话 */
    preview(pref, text) {
      return Speech.speak([text || '小朋友们好，欢迎来到贻尔诗文国学课堂。今天，我们一起读古诗。'], {
        rate: Number(window.Store && window.Store.state.settings.rate) || 0.9,
        voicePref: normalizePref(pref || currentPref()),
      });
    },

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
     * @param {{rate?:number, pitch?:number, gap?:number, intro?:string, voicePref?:string,
     *          onLine?:(i:number)=>void, onEnd?:()=>void, onError?:(e:string)=>void}} opts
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
      const pref = normalizePref(o.voicePref || currentPref());
      const style = STYLES[pref] || STYLES.host;
      const rate = Math.max(0.5, Math.min(1.6, (Number(o.rate) || 0.9) * style.rateMul));
      const pitch = o.pitch != null ? o.pitch : style.pitch;
      const gap = o.gap != null ? o.gap : style.gap;
      const voice = pickVoice(pref);

      // 把“开场白”排在最前面；line 下标仅用于正文，方便高亮
      const queue = [];
      if (o.intro) queue.push({ text: String(o.intro), line: -1, gap: style.introGap });
      lines.forEach((t, idx) => queue.push({ text: t, line: idx, gap }));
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
        // 主持人风格：语速略缓、句末自然下沉；开场白稍慢一点更郑重
        u.rate = item.line < 0 ? Math.max(0.5, rate * 0.95) : rate;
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
        u.onerror = (e) => {
          const err = (e && e.error) || '';
          // interrupted / canceled 通常是主动停止导致，不算错误
          finish(false);
        };
        if (item.line >= 0 && o.onLine) o.onLine(item.line);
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
