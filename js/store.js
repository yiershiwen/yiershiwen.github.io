/* 学习进度与设置存储 —— 贻尔诗文 · 国学课堂 */
(function () {
  'use strict';

  const KEY = 'yiershiwen.app.v1';
  const U = window.U;

  const RANKS = [
    { name: '蒙学童生', min: 0, emoji: '🌱' },
    { name: '书院学子', min: 3, emoji: '📖' },
    { name: '生员秀才', min: 8, emoji: '✒️' },
    { name: '乡试举人', min: 15, emoji: '🏮' },
    { name: '贡士进士', min: 25, emoji: '🎓' },
    { name: '翰林学士', min: 50, emoji: '👑' },
    { name: '一代大儒', min: 100, emoji: '🌟' },
  ];

  const ACHIEVEMENTS = [
    { id: 'first', emoji: '📖', name: '开卷有益', desc: '学会第一篇课文', test: (s) => count(s.learned) >= 1 },
    { id: 'recite1', emoji: '🧠', name: '过目成诵', desc: '背会第一篇课文', test: (s) => count(s.recited) >= 1 },
    { id: 'u1', emoji: '🎋', name: '立德树人', desc: '学会第一单元全部 25 篇', test: (s) => Object.keys(s.learned).filter((k) => k.startsWith('u1-')).length >= 25 },
    { id: 'ten', emoji: '📚', name: '学富五车', desc: '学会 10 篇课文', test: (s) => count(s.learned) >= 10 },
    { id: 'fav5', emoji: '💝', name: '藏书小阁', desc: '收藏 5 篇课文', test: (s) => count(s.favorites) >= 5 },
    { id: 'ex10', emoji: '✏️', name: '勤学好问', desc: '拓展训练累计答对 10 题', test: (s) => exRight(s) >= 10 },
    { id: 'quiz1', emoji: '🎯', name: '初试锋芒', desc: '完成第一次闯关', test: (s) => s.quiz.rounds >= 1 },
    { id: 'perfect', emoji: '🏆', name: '满分答卷', desc: '一局闯关全部答对', test: (s) => s.quiz.perfect >= 1 },
    { id: 'combo5', emoji: '🔥', name: '连中五元', desc: '单局连续答对 5 题', test: (s) => s.quiz.bestCombo >= 5 },
    { id: 'wiki10', emoji: '🗺️', name: '博闻强识', desc: '阅读 10 条知识链接', test: (s) => count(s.wikiRead) >= 10 },
    { id: 'streak3', emoji: '📅', name: '持之以恒', desc: '连续学习 3 天', test: (s) => s.streak.count >= 3 },
  ];

  function count(obj) { return obj ? Object.keys(obj).length : 0; }
  function exRight(s) {
    let n = 0;
    for (const k of Object.keys(s.ex || {})) n += (s.ex[k] && s.ex[k].right) || 0;
    return n;
  }

  function defaults() {
    return {
      nickname: '书院学子',
      createdAt: '',
      learned: {},      // 已学会 { entryId: ts }
      everLearned: {},  // 曾学会（只奖励一次星星）
      recited: {},      // 已背会
      everRecited: {},
      favorites: {},
      stars: 0,
      quiz: { rounds: 0, correct: 0, total: 0, bestCombo: 0, perfect: 0 },
      streak: { count: 0, last: '' },
      achievements: {},
      ex: {},           // 拓展训练作答记录 { entryId: { right, wrong } }
      wikiRead: {},     // 已读知识链接
      settings: { pinyinMode: 'rare', rate: 0.9, sound: true, voice: 'host', intro: true, bgm: true },
    };
  }

  function merge(base, saved) {
    if (!saved || typeof saved !== 'object') return base;
    const out = { ...base, ...saved };
    for (const k of ['quiz', 'streak', 'settings']) out[k] = { ...base[k], ...(saved[k] || {}) };
    for (const k of ['learned', 'everLearned', 'recited', 'everRecited', 'favorites', 'achievements', 'ex', 'wikiRead']) {
      out[k] = saved[k] && typeof saved[k] === 'object' ? saved[k] : {};
    }
    out.stars = Number(out.stars) || 0;
    if (!['rare', 'full', 'off'].includes(out.settings.pinyinMode)) out.settings.pinyinMode = 'rare';
    out.settings.rate = Number(out.settings.rate) || 0.9;
    out.settings.sound = out.settings.sound !== false;
    out.settings.bgm = out.settings.bgm !== false;
    if (!['host', 'female', 'male', 'auto'].includes(out.settings.voice)) out.settings.voice = 'host';
    out.settings.intro = out.settings.intro !== false;
    if (typeof out.nickname !== 'string' || !out.nickname.trim()) out.nickname = '书院学子';
    return out;
  }

  let memoryFallback = null;
  function readStorage() {
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return memoryFallback; }
  }
  function writeStorage(data) {
    memoryFallback = data;
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* 仅保存在内存 */ }
  }

  const Store = {
    state: defaults(),
    RANKS,
    ACHIEVEMENTS,

    init() {
      this.state = merge(defaults(), readStorage());
      if (!this.state.createdAt) this.state.createdAt = Date.now();
      this.touchDay();
      writeStorage(this.state);
    },

    touchDay() {
      const today = U.dateKey();
      const st = this.state.streak;
      if (st.last === today) return false;
      st.count = st.last === U.yesterdayKey() ? (st.count || 0) + 1 : 1;
      st.last = today;
      return true;
    },

    checkAchievements() {
      const newly = [];
      const s = this.state;
      for (const a of ACHIEVEMENTS) {
        if (!s.achievements[a.id] && a.test(s)) {
          s.achievements[a.id] = Date.now();
          s.stars += 3;
          newly.push({ ...a, reward: 3 });
        }
      }
      return newly;
    },

    commit() {
      const newly = this.checkAchievements();
      writeStorage(this.state);
      document.dispatchEvent(new CustomEvent('storechange', { detail: { newly } }));
      return newly;
    },
    save() { writeStorage(this.state); },

    isLearned(id) { return !!this.state.learned[id]; },
    isRecited(id) { return !!this.state.recited[id]; },
    isFavorite(id) { return !!this.state.favorites[id]; },
    learnedCount() { return count(this.state.learned); },
    recitedCount() { return count(this.state.recited); },
    exRightTotal() { return exRight(this.state); },

    toggleFavorite(id) {
      const fav = this.state.favorites;
      let on;
      if (fav[id]) { delete fav[id]; on = false; } else { fav[id] = Date.now(); on = true; }
      return { on, newly: this.commit() };
    },

    toggleLearned(id) {
      const learned = this.state.learned;
      const was = !!learned[id];
      let stars = 0;
      if (was) delete learned[id];
      else {
        learned[id] = Date.now();
        if (!this.state.everLearned[id]) {
          this.state.everLearned[id] = Date.now();
          this.state.stars += 2;
          stars = 2;
        }
      }
      return { on: !was, firstTime: stars > 0, stars, newly: this.commit() };
    },

    toggleRecited(id) {
      const rec = this.state.recited;
      const was = !!rec[id];
      let stars = 0;
      if (was) delete rec[id];
      else {
        rec[id] = Date.now();
        if (!this.state.everRecited[id]) {
          this.state.everRecited[id] = Date.now();
          this.state.stars += 3;
          stars = 3;
        }
      }
      return { on: !was, firstTime: stars > 0, stars, newly: this.commit() };
    },

    recordExercise(entryId, right) {
      const ex = this.state.ex[entryId] || (this.state.ex[entryId] = { right: 0, wrong: 0 });
      if (right) ex.right += 1; else ex.wrong += 1;
      return { newly: this.commit() };
    },

    markWikiRead(entryId) {
      if (this.state.wikiRead[entryId]) return { newly: [] };
      this.state.wikiRead[entryId] = Date.now();
      return { newly: this.commit() };
    },

    recordQuiz({ correct, total, bestCombo }) {
      const q = this.state.quiz;
      q.rounds += 1;
      q.correct += correct;
      q.total += total;
      q.bestCombo = Math.max(q.bestCombo || 0, bestCombo || 0);
      if (total > 0 && correct === total) q.perfect += 1;
      const starsEarned = correct;
      this.state.stars += starsEarned;
      return { starsEarned, newly: this.commit() };
    },

    setSetting(key, value) { this.state.settings[key] = value; this.commit(); },
    setNickname(name) { this.state.nickname = name; this.commit(); },

    reset() {
      const created = this.state.createdAt;
      this.state = defaults();
      this.state.createdAt = created;
      this.touchDay();
      this.commit();
    },

    rankInfo() {
      const n = this.learnedCount();
      let idx = 0;
      for (let i = 0; i < RANKS.length; i++) if (n >= RANKS[i].min) idx = i;
      const cur = RANKS[idx];
      const next = RANKS[idx + 1] || null;
      let progress = 1;
      let remaining = 0;
      if (next) {
        progress = Math.max(0, Math.min(1, (n - cur.min) / (next.min - cur.min)));
        remaining = next.min - n;
      }
      return { rank: cur, next, progress, remaining, learned: n };
    },

    achievements() {
      const s = this.state;
      return ACHIEVEMENTS.map((a) => ({ ...a, unlocked: !!s.achievements[a.id] }));
    },
  };

  window.Store = Store;
})();
