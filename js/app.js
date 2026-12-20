/* 贻尔诗文 · 国学课堂 —— 主程序（路由、视图、交互） */
(function () {
  'use strict';

  const U = window.U;
  const h = U.esc;
  const DATA = window.BOOK_DATA;
  const UNITS = DATA.units;
  const ENTRY = {};
  const UNIT_BY_NO = {};
  UNITS.forEach((u) => {
    UNIT_BY_NO[u.no] = u;
    u.entries.forEach((e) => { e.unitTitle = u.title; e.unitTone = u.tone; e.unitNo = u.no; ENTRY[e.id] = e; });
  });
  const AVAIL = UNITS.reduce((arr, u) => arr.concat(u.entries.filter((e) => e.available)), []);
  const BOOK = DATA.book;
  const GENRE_EMOJI = { 诗: '📜', 词: '🎼', 曲: '🎵', 诗经: '📜', 乐府: '🎵', 文: '📖', 赋: '📖', 典故: '🏛️', 蒙学: '📖' };
  const UNIT_INTROS = {
    1: ['“为天地立心，为生民立命，为往圣继绝学，为万世开太平。”第一单元“立德树人”，旨在揭示蕴含在中华民族国学典籍中的安身立命法则，让青少年感念祖先在历史长河中积淀的信仰和品格，沐浴前人的真情、善品、美德等人性光辉，获取精神的升华、品格的提升、生命意义的确定和人生价值的彰显。', '“富润屋，德润身。”青少年通过立德树人的锻造，将努力跻身智慧高地，坚守理性的尊严，去领悟和创造生命之美，品德之善，人格之真。'],
  };
  const PY_MODES = [['rare', '生僻字'], ['full', '全文'], ['off', '关闭']];
  const RECITE_LEVELS = [
    { key: 'easy', name: '小试牛刀', verse: '隐藏 1/4', desc: '隐藏 1/4' },
    { key: 'mid', name: '渐入佳境', verse: '隐藏 1/2', desc: '隐藏 1/2' },
    { key: 'hard', name: '倒背如流', verse: '隐藏 3/4', desc: '隐藏 3/4' },
  ];

  // ---------- 运行时状态 ----------
  let route = { name: 'home', id: null, no: null, query: {} };
  let internalNav = 0;
  let detail = null;
  let quizState = null;
  let lastQuizUnit = 1;
  let homePlaying = false;
  let wikiState = { q: '' };
  let classState = { showTrans: false, showNotes: false, pinyin: 'off', scale: 1, speakingIdx: -1 };
  let libState = { q: '' };

  function newDetail(entry) {
    return {
      id: entry.id, mode: 'read', tab: 'notes',
      pinyinMode: Store.state.settings.pinyinMode || 'rare',
      reciteLevel: 'easy', revealed: new Set(), speakingIdx: -1,
      exChoice: {}, exReveal: {}, noteFlash: null,
    };
  }

  function cleanText(e, i) {
    return e.tokens[i].map((t) => (t.mark ? '' : t.c)).join('');
  }

  // ============================================================
  //  路由
  // ============================================================
  function parseHash() {
    const raw = (location.hash || '#/home').replace(/^#\/?/, '');
    const [pathPart, queryPart] = raw.split('?');
    const segs = pathPart.split('/').filter(Boolean).map((s) => { try { return decodeURIComponent(s); } catch (e) { return s; } });
    const query = {};
    if (queryPart) {
      for (const kv of queryPart.split('&')) {
        const eq = kv.indexOf('=');
        const k = eq >= 0 ? kv.slice(0, eq) : kv;
        const v = eq >= 0 ? kv.slice(eq + 1) : '';
        if (k) { try { query[decodeURIComponent(k)] = decodeURIComponent(v); } catch (e) { /* ignore */ } }
      }
    }
    if (!segs.length) return { name: 'home', id: null, no: null, query };
    const [a, b] = segs;
    if (a === 'units') return { name: 'units', id: null, no: null, query };
    if (a === 'unit' && b) return { name: 'unit', no: Number(b), id: null, query };
    if (a === 'entry' && b) return { name: 'entry', id: b, no: null, query };
    if (a === 'quiz') return { name: 'quiz', id: null, no: null, query };
    if (a === 'wiki') return { name: 'wiki', id: null, no: null, query };
    if (a === 'me') return { name: 'me', id: null, no: null, query };
    if (a === 'class') return { name: 'class', id: b || null, no: null, query };
    return { name: 'home', id: null, no: null, query };
  }

  // ============================================================
  //  通用小组件
  // ============================================================
  function dailyEntry() {
    // 今日一篇从已入库的古诗词中轮换（文言文篇幅较长，不参与每日轮换）
    const pool = AVAIL.filter((e) => e.layout !== 'prose');
    const list = pool.length ? pool : AVAIL;
    const idx = U.hashStr('yiershiwen-' + U.dateKey()) % list.length;
    return list[idx];
  }

  function unitProgress(u) {
    const done = u.entries.filter((e) => Store.isLearned(e.id)).length;
    return { done, total: u.count, pct: u.count ? Math.round((done / u.count) * 100) : 0 };
  }

  function unitEntryRow(e) {
    if (!e.available) {
      return `<span class="u-entry disabled">
        <span class="u-idx">${String(e.order).padStart(2, '0')}</span>
        <span class="u-name">${h(e.title)}</span>
        <span class="u-author">${h(e.authorRaw)}</span>
        <span class="u-state u-soon">待上线</span>
      </span>`;
    }
    const learned = Store.isLearned(e.id);
    const recited = Store.isRecited(e.id);
    return `<a class="u-entry" href="#/entry/${e.id}">
      <span class="u-idx">${String(e.order).padStart(2, '0')}</span>
      <span class="u-name">${h(e.title)}</span>
      <span class="u-author">${e.dynasty ? h(e.dynasty) + '·' : ''}${h(e.author)}</span>
      <span class="u-state">${recited ? '🧠' : ''}${learned ? '✅' : ''}</span>
    </a>`;
  }

  function unitCard(u) {
    const pr = unitProgress(u);
    const live = u.available > 0;
    return `<details class="unit-card tone-${u.tone} ${live ? '' : 'pending'}"${u.no === 1 ? ' open' : ''}>
      <summary class="unit-summary">
        <span class="unit-emoji" aria-hidden="true">${u.emoji}</span>
        <span class="unit-sum-head">
          <span class="unit-no">第${'一二三四五六七八'[u.no - 1]}单元</span>
          <span class="unit-title">${u.title}</span>
          <span class="unit-meta">${u.count} 篇 · 书页 ${String(u.startPage).padStart(3, '0')}–${String(u.endPage).padStart(3, '0')}${live ? ` · 已学会 ${pr.done}/${pr.total}` : ' · 内容整理中'}</span>
        </span>
        <span class="unit-toggle" aria-hidden="true">清单</span>
      </summary>
      <div class="unit-body">
        ${live ? `<div class="unit-bar"><i style="width:${pr.pct}%"></i></div>` : ''}
        <div class="unit-entries">${u.entries.map(unitEntryRow).join('')}</div>
        <a class="unit-more" href="#/unit/${u.no}">进入单元页查看导语与详情 →</a>
      </div>
    </details>`;
  }

  function entryRow(e) {
    if (!e.available) {
      return `<div class="entry-row disabled">
        <span class="entry-idx">${String(e.order).padStart(2, '0')}</span>
        <div class="entry-main"><h4>${h(e.title)}</h4><p>${h(e.authorRaw)} · ${h(e.subtitle)}</p></div>
        <span class="entry-state">待上线</span>
      </div>`;
    }
    const learned = Store.isLearned(e.id);
    const recited = Store.isRecited(e.id);
    return `<a class="entry-row" href="#/entry/${e.id}">
      <span class="entry-idx">${String(e.order).padStart(2, '0')}</span>
      <div class="entry-main">
        <h4>${h(e.title)} <span class="genre-tag">${GENRE_EMOJI[e.genre] || '📜'} ${e.genre}</span></h4>
        <p>${e.dynasty ? h(e.dynasty) + ' · ' : ''}${h(e.author)}</p>
        <p class="entry-sub">知识链接：${h(e.subtitle)}</p>
      </div>
      <div class="entry-right">
        ${recited ? '<span class="state-badge recited">已背</span>' : ''}
        ${learned ? '<span class="state-badge learned">已学</span>' : ''}
        <small>p${String(e.bookPage).padStart(3, '0')}</small>
      </div>
    </a>`;
  }

  // ============================================================
  //  首页
  // ============================================================
  function renderHome() {
    const s = Store.state;
    const daily = dailyEntry();
    const u1 = UNIT_BY_NO[1];
    const pr = unitProgress(u1);
    const dailyLines = daily.text.map((_, i) => cleanText(daily, i));
    return `
    <header class="brand-head">
      <div class="brand-seal" aria-hidden="true">贻</div>
      <div class="brand-text">
        <h1>贻尔诗文 <span>· 国学课堂</span></h1>
        <p>《${h(BOOK.title)}》配套学习应用</p>
      </div>
      <a class="streak-pill" href="#/me" aria-label="连续学习 ${s.streak.count} 天">🔥 <b>${s.streak.count}</b><small>天</small></a>
    </header>

    <section class="daily-card card tone-${daily.unitTone}" aria-label="今日一篇">
      <div class="daily-head">
        <span class="pill pill-red">📅 今日一篇</span>
        <span class="daily-unit-chip">第${'一二三四五六七八'[daily.unitNo - 1]}单元 · ${h(daily.unitTitle)} · ${daily.genre}</span>
        <span class="daily-seal" aria-hidden="true">${UNIT_BY_NO[daily.unitNo].emoji}</span>
      </div>
      <h2 class="daily-title">${h(daily.title)}</h2>
      <p class="daily-author">${daily.dynasty ? '〔' + h(daily.dynasty) + '〕' : ''}${h(daily.author)}${daily.source && daily.source !== daily.author ? '　出自' + h(daily.source) : ''}</p>
      <div class="daily-poem">${dailyLines.map((line) => `<p class="daily-poem-line poem-font">${h(line)}</p>`).join('')}</div>
      <div class="daily-actions">
        <button class="btn btn-soft btn-sm" id="dailyPlayBtn" data-action="daily-play">${homePlaying ? '⏹ 停止' : '🔊 听一听'}</button>
        <a class="btn btn-primary btn-sm" href="#/entry/${daily.id}">去学习 →</a>
        <span class="daily-sub">书页 p${String(daily.bookPage).padStart(3, '0')}</span>
      </div>
    </section>

    <div class="stat-row">
      <a class="stat-card" href="#/unit/1"><span class="stat-emoji">📖</span><b>${pr.done}<small>/${pr.total}</small></b><small>第一单元已学</small></a>
      <a class="stat-card" href="#/me"><span class="stat-emoji">🧠</span><b>${Store.recitedCount()}</b><small>已背会</small></a>
      <a class="stat-card" href="#/quiz"><span class="stat-emoji">🎯</span><b>${s.quiz.rounds}</b><small>闯关局数</small></a>
      <a class="stat-card" href="#/me"><span class="stat-emoji">⭐</span><b>${s.stars}</b><small>我的星星</small></a>
    </div>

    <section class="section">
      <div class="section-head"><h3>八单元 · 单元清单</h3><a class="section-link" href="#/units">全部目录 →</a></div>
      <div class="unit-grid">${UNITS.map(unitCard).join('')}</div>
    </section>

    <section class="section">
      <div class="section-head"><h3>快捷入口</h3></div>
      <div class="quick-grid">
        <a class="quick-card tone-indigo" href="#/class"><span class="quick-emoji">🖥️</span><b>课堂模式</b><small>大字投屏 · 读讲结合</small></a>
        <a class="quick-card tone-jade" href="#/wiki"><span class="quick-emoji">🗺️</span><b>国学小百科</b><small>知识链接 · 文化常识</small></a>
        <a class="quick-card tone-red" href="#/quiz"><span class="quick-emoji">🎯</span><b>闯关乐园</b><small>拓展训练 · 赢取星星</small></a>
        <a class="quick-card tone-amber" href="#/me"><span class="quick-emoji">🏅</span><b>我的书院</b><small>进度 · 成就 · 导出</small></a>
      </div>
    </section>

    <footer class="foot">
      内容底本：《${h(BOOK.title)}》（${h(BOOK.editor)}，${h(BOOK.publisher)}，${BOOK.year}）<br>
      经本书总策划人授权制作 · 第一版试点：第一单元已入库 25 / ${DATA.total} 篇
    </footer>`;
  }

  // ============================================================
  //  单元目录 / 单元页
  // ============================================================
  function renderUnits() {
    return `
    <header class="page-head">
      <div><h1>课程目录 <span class="head-count">${DATA.total} 篇</span></h1><p>按原书“四向八部”排列 · 共 8 个单元</p></div>
    </header>
    <div class="unit-list">
      ${UNITS.map((u) => {
        const pr = unitProgress(u);
        return `<a class="unit-row card tone-${u.tone}" href="#/unit/${u.no}">
          <span class="unit-row-no">${String(u.no).padStart(2, '0')}</span>
          <div class="unit-row-main">
            <h3>${u.emoji} ${u.title}</h3>
            <p>${u.count} 篇 · 书页 ${String(u.startPage).padStart(3, '0')}–${String(u.endPage).padStart(3, '0')} · ${u.available > 0 ? '已上线 ' + u.available + ' 篇' : '内容整理中'}</p>
            <div class="unit-bar"><i style="width:${pr.pct}%"></i></div>
          </div>
          <span class="unit-row-arrow">→</span>
        </a>`;
      }).join('')}
    </div>
    <footer class="foot">内容底本：《${h(BOOK.title)}》 · ${h(BOOK.publisher)}</footer>`;
  }

  function renderUnit(no) {
    const u = UNIT_BY_NO[no];
    if (!u) return renderUnits();
    const pr = unitProgress(u);
    const intros = UNIT_INTROS[u.no] || [];
    const live = u.available > 0;
    return `
    <header class="detail-nav">
      <button class="icon-btn" data-action="back" aria-label="返回">←</button>
      <span class="detail-nav-title">第${'一二三四五六七八'[u.no - 1]}单元 · ${u.title}</span>
      <span class="icon-btn placeholder" aria-hidden="true"></span>
    </header>

    <section class="unit-hero tone-${u.tone}">
      <span class="unit-hero-no">第${'一二三四五六七八'[u.no - 1]}单元</span>
      <h1>${u.emoji} ${u.title}</h1>
      <p class="unit-hero-meta">共 ${u.count} 篇 · 原书第 ${u.startPage}–${u.endPage} 页 · 已学会 ${pr.done} 篇</p>
      <div class="unit-bar light"><i style="width:${pr.pct}%"></i></div>
      ${intros.map((t) => `<p class="unit-intro">${h(t)}</p>`).join('')}
    </section>

    ${live ? '' : `<div class="notice card">🚧 本单元内容正在按单元整理入库中（篇目清单来自原书目录）。目前已开放：第一单元《立德树人》25 篇。</div>`}

    <div class="entry-list card">
      ${u.entries.map(entryRow).join('')}
    </div>
    <footer class="foot">${live ? '点击篇目开始学习；带“待上线”标识的篇目将在后续版本开放' : '以上为原书目录篇目，按整理进度逐步开放'}</footer>`;
  }

  // ============================================================
  //  篇目学习页
  // ============================================================
  function hiddenRule(level, layout) {
    if (layout === 'prose') {
      if (level === 'hard') return (hi) => hi % 2 === 1;
      if (level === 'mid') return (hi) => hi % 4 === 1;
      return (hi) => hi % 8 === 3;
    }
    if (level === 'mid') return (hi) => hi % 2 === 1;
    if (level === 'hard') return (hi) => hi % 4 !== 0;
    return (hi) => hi % 4 === 1;
  }

  function hiddenIndices(e, level) {
    const rule = hiddenRule(level, e.layout);
    const out = [];
    let hi = 0;
    for (const line of e.tokens) for (const t of line) if (t.p != null) { if (rule(hi)) out.push(hi); hi++; }
    return out;
  }

  function renderTokens(e) {
    const recite = detail.mode === 'recite';
    const rule = recite ? hiddenRule(detail.reciteLevel, e.layout) : null;
    let hi = 0;
    return e.tokens.map((line, li) => {
      let inner = '';
      for (const t of line) {
        if (t.mark) { inner += `<button class="mark" data-action="goto-note" data-n="${t.mark}" aria-label="查看注释 ${t.mark}">${t.c}</button>`; continue; }
        if (t.p == null) { inner += `<span class="punc">${h(t.c)}</span>`; continue; }
        const rareCls = t.r ? ' rare' : '';
        if (rule && rule(hi) && !detail.revealed.has(hi)) {
          inner += `<button class="zi blank${rareCls}" data-action="reveal" data-hi="${hi}" aria-label="填空，点击揭晓"><i class="py">${h(t.p)}</i><b class="hz">${h(t.c)}</b></button>`;
        } else {
          const was = rule && rule(hi) && detail.revealed.has(hi);
          inner += `<span class="zi${rareCls}${was ? ' revealed' : ''}"><i class="py">${h(t.p)}</i><b class="hz">${h(t.c)}</b></span>`;
        }
        hi++;
      }
      const speak = detail.speakingIdx === li ? ' speaking' : '';
      if (e.layout === 'prose') return `<p class="tu para${speak}" data-action="speak-from" data-i="${li}">${inner}</p>`;
      return `<p class="tu line${speak}" data-action="speak-from" data-i="${li}">${inner}</p>`;
    }).join('');
  }

  function tabContent(e) {
    if (detail.tab === 'translation') {
      return `<div class="trans-list">${e.text.map((_, i) => `<div class="trans-item">
        <p class="t-orig poem-font">${h(cleanText(e, i))}</p>
        <p class="t-trans">${h(e.translation[i] || '')}</p>
      </div>`).join('')}</div>`;
    }
    if (detail.tab === 'knowledge') {
      return `<div class="know-card">
        <h4 class="know-title">● ${h(e.knowledge.title)} ●</h4>
        ${e.knowledge.paragraphs.map((p) => `<p>${h(p)}</p>`).join('')}
        <p class="know-foot">本篇知识链接已收入「国学小百科」，可在首页进入查阅。</p>
      </div>`;
    }
    if (detail.tab === 'exercises') {
      return renderExercises(e);
    }
    // notes
    if (!e.notes || !e.notes.length) return '<p class="muted">本篇暂无注释</p>';
    return `<ol class="note-list">${e.notes.map((n) => `<li id="note-${n.n}" class="note-item${detail.noteFlash === n.n ? ' flash' : ''}">
      <span class="note-num">${n.n}</span>
      <div class="note-text">${h(n.text)}</div>
    </li>`).join('')}</ol>`;
  }

  function renderExercises(e) {
    const totalChoice = e.exercises.filter((x) => x.type === 'choice').length;
    let choiceDone = 0; let choiceRight = 0;
    e.exercises.forEach((ex, xi) => {
      if (ex.type === 'choice' && detail.exChoice[xi] != null) {
        choiceDone += 1;
        if (detail.exChoice[xi] === ex.answer) choiceRight += 1;
      }
    });
    const items = e.exercises.map((ex, xi) => {
      if (ex.type === 'choice') {
        const sel = detail.exChoice[xi];
        const answered = sel != null;
        const opts = ex.options.map((o, i) => {
          let cls = '';
          let mark = '';
          if (answered) {
            if (i === ex.answer) { cls = 'correct'; mark = '<span class="opt-mark">✓</span>'; }
            else if (i === sel) { cls = 'wrong'; mark = '<span class="opt-mark">✗</span>'; }
            else cls = 'dim';
          }
          return `<button class="q-option ${cls}" data-action="ex-choice" data-ex="${xi}" data-i="${i}" ${answered ? 'disabled' : ''}>
            <span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${h(o)}</span>${mark}
          </button>`;
        }).join('');
        const fb = answered ? `<div class="ex-feedback ${sel === ex.answer ? 'ok' : 'no'}">
          <b>${sel === ex.answer ? '🎉 回答正确！' : '💡 正确答案：' + 'ABCD'[ex.answer]}</b>
          ${ex.analysis ? `<p>${h(ex.analysis)}</p>` : ''}
        </div>` : '';
        return `<div class="ex-item">
          <div class="ex-stem"><span class="ex-no">${xi + 1}</span><div>${h(ex.stem)}</div></div>
          <div class="q-options">${opts}</div>${fb}
        </div>`;
      }
      if (ex.type === 'fill') {
        const shown = detail.exReveal[xi];
        return `<div class="ex-item">
          <div class="ex-stem"><span class="ex-no">${xi + 1}</span><div>${h(ex.stem)}</div></div>
          ${shown
            ? `<div class="ex-answer"><b>参考答案：</b>${ex.blanks.map((b, i) => `<span class="blank-chip">${h(b)}</span>`).join('')}
                ${ex.analysis ? `<p class="ex-analysis">${h(ex.analysis)}</p>` : ''}</div>`
            : `<button class="btn btn-soft btn-sm" data-action="ex-reveal" data-ex="${xi}">👀 显示参考答案</button>`}
        </div>`;
      }
      // completion
      const shown = detail.exReveal[xi];
      return `<div class="ex-item">
        <div class="ex-stem"><span class="ex-no">${xi + 1}</span><div>${h(ex.stem)}</div></div>
        <div class="ex-subitems">${ex.items.map((it) => `<div class="ex-subitem">
          <p>${h(it.stem)}</p>
          ${shown ? `<p class="sub-answer">✓ ${h(it.answer)}</p>` : ''}
        </div>`).join('')}</div>
        ${shown
          ? `<div class="ex-answer">${ex.analysis ? `<p class="ex-analysis">${h(ex.analysis)}</p>` : ''}</div>`
          : `<button class="btn btn-soft btn-sm" data-action="ex-reveal" data-ex="${xi}">👀 显示参考答案</button>`}
      </div>`;
    }).join('');
    return `<div class="ex-summary">📝 拓展训练 · 原书题目互动版　${totalChoice ? `选择题已答对 <b>${choiceRight}</b> / ${totalChoice}` : ''}</div>
      ${items}
      <p class="ex-note">说明：答案与解析依据原书《本单元参考答案》整理，标注“参考解析”供学习使用。</p>`;
  }

  function renderRecitePanel(e) {
    const hidden = hiddenIndices(e, detail.reciteLevel);
    const done = hidden.filter((i) => detail.revealed.has(i)).length;
    const allDone = hidden.length > 0 && done === hidden.length;
    const pct = hidden.length ? Math.round((done / hidden.length) * 100) : 100;
    const lvText = e.layout === 'prose' ? { easy: '隐藏 1/8', mid: '隐藏 1/4', hard: '隐藏 1/2' } : { easy: '隐藏 1/4', mid: '隐藏 1/2', hard: '隐藏 3/4' };
    return `<div class="recite-panel card">
      <p class="recite-tip">🧠 先自己回忆，想不起来再点方框揭晓。${e.layout === 'prose' ? '文言文按段落逐字挖空，量力而行即可。' : '看着拼音提示，把藏起来的字想起来吧。'}</p>
      <div class="recite-levels">
        ${RECITE_LEVELS.map((lv) => `<button class="recite-level ${detail.reciteLevel === lv.key ? 'active' : ''}" data-action="recite-level" data-level="${lv.key}"><b>${lv.name}</b><small>${lvText[lv.key]}</small></button>`).join('')}
      </div>
      <div class="recite-progress">
        <div class="recite-bar"><i style="width:${pct}%"></i></div>
        <span>已想起 <b>${done}</b> / ${hidden.length}</span>
      </div>
      ${allDone ? '<div class="recite-done">🎉 全部想起来啦！你太棒了！' + (Store.isRecited(e.id) ? '' : ' 别忘了点下面的“我背会了”。') + '</div>' : ''}
      <div class="recite-actions">
        <button class="btn btn-soft btn-sm" data-action="recite-reveal-all">👀 显示全部</button>
        <button class="btn btn-soft btn-sm" data-action="recite-reset">🙈 重新隐藏</button>
      </div>
    </div>`;
  }

  function detailTabs(e) {
    const tabs = [['notes', '注释'], ['translation', '译文'], ['knowledge', '知识链接'], ['exercises', '拓展训练']];
    return `<div class="tabs" role="tablist">${tabs.map(([k, label]) => `<button class="tab ${detail.tab === k ? 'active' : ''}" data-action="tab" data-tab="${k}">${label}</button>`).join('')}</div>`;
  }

  function detailBarHtml(e) {
    const learned = Store.isLearned(e.id);
    const recited = Store.isRecited(e.id);
    return `<button class="btn ${recited ? 'btn-soft bar-on' : 'btn-soft'}" data-action="toggle-recited" data-id="${e.id}">🧠 ${recited ? '已背会 ✓' : '我背会了'}</button>
      <button class="btn ${learned ? 'btn-soft bar-on' : 'btn-primary'}" data-action="toggle-learned" data-id="${e.id}">✅ ${learned ? '已学会 ✓' : '我学会了'}</button>`;
  }

  function renderEntry(e) {
    const fav = Store.isFavorite(e.id);
    const idx = AVAIL.indexOf(e);
    const prev = AVAIL[idx - 1];
    const next = AVAIL[idx + 1];
    const pyCls = detail.mode === 'recite' ? 'py-blank' : 'py-' + detail.pinyinMode;
    return `
    <header class="detail-nav">
      <button class="icon-btn" data-action="back" aria-label="返回">←</button>
      <span class="detail-nav-title">${h(e.title)}</span>
      <button class="icon-btn fav-btn ${fav ? 'on' : ''}" data-action="toggle-fav" data-id="${e.id}" aria-label="${fav ? '取消收藏' : '收藏本篇'}">${fav ? '❤️' : '🤍'}</button>
    </header>

    <article class="entry-hero tone-${e.unitTone}">
      <span class="entry-hero-unit">第${'一二三四五六七八'[e.unitNo - 1]}单元 · ${h(e.unitTitle)} · 书页 p${String(e.bookPage).padStart(3, '0')}</span>
      <h1>${h(e.title)}</h1>
      <p class="entry-hero-author">${e.dynasty ? '〔' + h(e.dynasty) + '〕' : ''}${h(e.author)}${e.source && e.source !== e.author ? '　出自' + h(e.source) : ''}</p>
      <div class="entry-hero-tags">
        <span class="hero-chip">${GENRE_EMOJI[e.genre] || '📜'} ${e.genre}</span>
        <span class="hero-chip">🗺️ ${h(e.subtitle)}</span>
      </div>
    </article>

    ${window.Scene ? Scene.html(e) : ''}

    <div class="toolbar card">
      <button class="btn btn-primary speak-btn" id="speakBtn" data-action="speak-entry">${detail.speakingIdx >= 0 ? '⏹ 停止' : '🔊 朗读'}</button>
      <button class="btn btn-soft btn-sm bgm-btn" id="bgmBtn" data-action="bgm-toggle" aria-pressed="false" title="播放/暂停本场景的古风背景配乐">🎵 配乐</button>
      <div class="seg-mini" role="group" aria-label="注音方式">
        ${PY_MODES.map(([k, label]) => `<button class="${detail.pinyinMode === k ? 'active' : ''}" data-action="pinyin-mode" data-mode="${k}" ${detail.mode === 'recite' ? 'disabled' : ''}>${label}</button>`).join('')}
      </div>
      <a class="btn btn-soft btn-sm class-link" href="#/class/${e.id}">🖥️ 课堂模式</a>
    </div>

    <section class="text-card card ${pyCls}" id="textCard" aria-label="课文原文">${renderTokens(e)}
      <p class="text-tip">${detail.mode === 'recite' ? '💡 点方框揭晓答案；点击难度可调整隐藏比例' : (detail.pinyinMode === 'rare' ? '💡 默认只给生僻字、易误读字注音；点①②等序号查看注释；点任意一句可从那句开始朗读' : detail.pinyinMode === 'full' ? '💡 全文注音已开启；点任意一句可从那句开始朗读' : '💡 注音已关闭；点任意一句可从那句开始朗读')}</p>
    </section>

    <div class="segmented" role="tablist" aria-label="学习模式">
      <button class="seg-btn ${detail.mode === 'read' ? 'active' : ''}" data-action="mode" data-mode="read">📖 读一读</button>
      <button class="seg-btn ${detail.mode === 'recite' ? 'active' : ''}" data-action="mode" data-mode="recite">🧠 背一背</button>
    </div>

    <div id="panel">${detail.mode === 'recite' ? renderRecitePanel(e) : `<div class="read-panel card">${detailTabs(e)}<div class="tab-body" id="tabBody">${tabContent(e)}</div></div>`}</div>

    <nav class="prev-next">
      ${prev ? `<a class="pn-btn" href="#/entry/${prev.id}"><small>← 上一篇</small><span>${h(prev.title)}</span></a>` : '<span></span>'}
      ${next ? `<a class="pn-btn pn-next" href="#/entry/${next.id}"><small>下一篇 →</small><span>${h(next.title)}</span></a>` : '<span></span>'}
    </nav>

    <div class="detail-bar"><div class="detail-bar-inner" id="detailBar">${detailBarHtml(e)}</div></div>`;
  }

  // 局部刷新：原文 + 面板 + 分段按钮
  function refreshEntryArea(e) {
    const card = U.$('#textCard');
    if (card) {
      const pyCls = detail.mode === 'recite' ? 'py-blank' : 'py-' + detail.pinyinMode;
      card.className = 'text-card card ' + pyCls;
      card.innerHTML = renderTokens(e) + `<p class="text-tip">${detail.mode === 'recite' ? '💡 点方框揭晓答案；点击难度可调整隐藏比例' : (detail.pinyinMode === 'rare' ? '💡 默认只给生僻字、易误读字注音；点①②等序号查看注释；点任意一句可从那句开始朗读' : detail.pinyinMode === 'full' ? '💡 全文注音已开启；点任意一句可从那句开始朗读' : '💡 注音已关闭；点任意一句可从那句开始朗读')}</p>`;
    }
    const panel = U.$('#panel');
    if (panel) {
      panel.innerHTML = detail.mode === 'recite'
        ? renderRecitePanel(e)
        : `<div class="read-panel card">${detailTabs(e)}<div class="tab-body" id="tabBody">${tabContent(e)}</div></div>`;
    }
    U.$$('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === detail.mode));
    U.$$('[data-action="pinyin-mode"]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === detail.pinyinMode);
      b.disabled = detail.mode === 'recite';
    });
  }

  function refreshPanel(e) {
    const panel = U.$('#panel');
    if (!panel) return;
    if (detail.mode === 'recite') { panel.innerHTML = renderRecitePanel(e); return; }
    panel.innerHTML = `<div class="read-panel card">${detailTabs(e)}<div class="tab-body" id="tabBody">${tabContent(e)}</div></div>`;
  }

  function refreshText(e) {
    const card = U.$('#textCard');
    if (!card) return;
    card.innerHTML = renderTokens(e) + card.querySelector('.text-tip').outerHTML;
  }

  function refreshBar(e) {
    const bar = U.$('#detailBar');
    if (bar) bar.innerHTML = detailBarHtml(e);
  }

  function setSpeakUI(e, speaking, idx) {
    detail.speakingIdx = speaking ? idx : -1;
    if (window.Scene) Scene.setReading(speaking);
    const btn = U.$('#speakBtn');
    if (btn) { btn.innerHTML = speaking ? '⏹ 停止' : '🔊 朗读'; btn.classList.toggle('speaking', speaking); }
    U.$$('#textCard .tu').forEach((el, i) => el.classList.toggle('speaking', speaking && i === idx));
  }

  function bgmThemeForEntry(e) {
    return (window.Scene && e) ? Scene.themeFor(e) : 'study';
  }

  function syncBgmUI() {
    const e = (route && (route.name === 'entry' || route.name === 'class')) ? ENTRY[route.id] : null;
    const theme = e ? bgmThemeForEntry(e) : null;
    const on = !!(window.Bgm && theme && Bgm.playing && Bgm.currentTheme === theme);
    const entryBtn = U.$('#bgmBtn');
    if (entryBtn) {
      entryBtn.classList.toggle('on', on);
      entryBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      entryBtn.innerHTML = on ? '🎵 配乐中' : '🎵 配乐';
    }
    const classBtn = U.$('[data-action="class-bgm"]');
    if (classBtn) {
      classBtn.classList.toggle('btn-amber', on);
      classBtn.classList.toggle('btn-soft', !on);
      classBtn.innerHTML = on ? '🎵 配乐中' : '🎵 配乐';
      classBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  document.addEventListener('bgmchange', syncBgmUI);

  function speakEntry(e, fromIdx) {
    if (!Speech.supported) { U.toast('当前浏览器不支持朗读，请使用 Chrome 或 Edge 浏览器打开'); return; }
    if (Speech.speaking) { Speech.stop(); setSpeakUI(e, false, -1); if (window.Bgm) Bgm.endSpeech(); syncBgmUI(); return; }
    const start = fromIdx || 0;
    const lines = [];
    for (let i = start; i < e.text.length; i++) lines.push(cleanText(e, i));
    const started = Speech.speak(lines, {
      entryId: e.id,
      startIndex: start,
      rate: Number(Store.state.settings.rate) || 0.9,
      onLine: (i) => setSpeakUI(e, true, start + i),
      onEnd: () => { setSpeakUI(e, false, -1); if (window.Bgm) Bgm.endSpeech(); syncBgmUI(); },
      onError: () => { setSpeakUI(e, false, -1); if (window.Bgm) Bgm.endSpeech(); syncBgmUI(); U.toast('朗读出了点小问题，再点一次试试吧'); },
    });
    if (started) {
      setSpeakUI(e, true, start);
      if (window.Bgm) Bgm.startSpeech(bgmThemeForEntry(e));
      syncBgmUI();
    }
  }

  // ============================================================
  //  课堂模式
  // ============================================================
  function renderClass(id) {
    if (!id) {
      return `
      <header class="detail-nav">
        <button class="icon-btn" data-action="back" aria-label="返回">←</button>
        <span class="detail-nav-title">课堂模式</span>
        <span class="icon-btn placeholder"></span>
      </header>
      <header class="page-head"><div><h1>课堂模式 <span class="head-emoji">🖥️</span></h1><p>选择一篇课文，投屏带学生读一读、讲一讲</p></div></header>
      <div class="entry-list card">
        ${AVAIL.map((e) => `<a class="entry-row" href="#/class/${e.id}">
          <span class="entry-idx">${String(e.order).padStart(2, '0')}</span>
          <div class="entry-main"><h4>${h(e.title)}</h4><p>${e.dynasty ? h(e.dynasty) + ' · ' : ''}${h(e.author)}</p></div>
          <div class="entry-right"><small>投屏上课 →</small></div>
        </a>`).join('')}
      </div>
      <footer class="foot">课堂模式：大字原文 + 逐句朗读 + 一键显示译文/注释，适合投影或一体机</footer>`;
    }
    const e = ENTRY[id];
    if (!e || !e.available) {
      return `<div class="notice card">该篇目暂未上线。<a href="#/class">返回课堂模式目录</a></div>`;
    }
    const idx = AVAIL.indexOf(e);
    const prev = AVAIL[idx - 1];
    const next = AVAIL[idx + 1];
    return `
    <div class="class-top">
      <button class="icon-btn" data-action="back" aria-label="返回">←</button>
      <div class="class-title"><b>${h(e.title)}</b><small>${e.dynasty ? h(e.dynasty) + ' · ' : ''}${h(e.author)} · 第${'一二三四五六七八'[e.unitNo - 1]}单元 ${h(e.unitTitle)}</small></div>
      <div class="class-nav">
        ${prev ? `<a class="icon-btn" href="#/class/${prev.id}" aria-label="上一篇">←</a>` : '<span class="icon-btn placeholder"></span>'}
        ${next ? `<a class="icon-btn" href="#/class/${next.id}" aria-label="下一篇">→</a>` : '<span class="icon-btn placeholder"></span>'}
      </div>
    </div>

    <div class="class-stage py-${classState.pinyin}" style="--class-scale:${classState.scale}">
      <div class="class-text ${e.layout}">${renderClassTokens(e)}</div>
    </div>

    <div class="class-controls">
      <button class="btn btn-primary" data-action="class-speak">${classState.speakingIdx >= 0 ? '⏹ 停止朗读' : '🔊 朗读全文'}</button>
      <button class="btn btn-soft" data-action="class-bgm" title="播放/暂停本场景的古风背景配乐">🎵 配乐</button>
      <button class="btn ${classState.showTrans ? 'btn-amber' : 'btn-soft'}" data-action="class-toggle" data-key="showTrans">译文 ${classState.showTrans ? '开' : '关'}</button>
      <button class="btn ${classState.showNotes ? 'btn-amber' : 'btn-soft'}" data-action="class-toggle" data-key="showNotes">注释 ${classState.showNotes ? '开' : '关'}</button>
      <div class="seg-mini class-seg" role="group" aria-label="注音方式">
        ${[['off', '无注音'], ['rare', '生僻字'], ['full', '全文注音']].map(([k, label]) => `<button class="${classState.pinyin === k ? 'active' : ''}" data-action="class-pinyin" data-mode="${k}">${label}</button>`).join('')}
      </div>
      <div class="class-scale">
        <button class="btn btn-soft btn-sm" data-action="class-scale" data-d="-1" aria-label="缩小字号">A-</button>
        <button class="btn btn-soft btn-sm" data-action="class-scale" data-d="1" aria-label="放大字号">A+</button>
      </div>
      <a class="btn btn-soft btn-sm" href="#/entry/${e.id}">📖 学习页</a>
    </div>

    ${(classState.showTrans || classState.showNotes) ? `<div class="class-panels">
      ${classState.showTrans ? `<section class="class-panel card"><h3>译文</h3>${e.text.map((_, i) => `<div class="trans-item"><p class="t-orig poem-font">${h(cleanText(e, i))}</p><p class="t-trans">${h(e.translation[i] || '')}</p></div>`).join('')}</section>` : ''}
      ${classState.showNotes ? `<section class="class-panel card"><h3>注释</h3><ol class="note-list">${e.notes.map((n) => `<li class="note-item"><span class="note-num">${n.n}</span><div class="note-text">${h(n.text)}</div></li>`).join('')}</ol></section>` : ''}
    </div>` : ''}`;
  }

  function renderClassTokens(e) {
    let html = '';
    for (const line of e.tokens) {
      let inner = '';
      for (const t of line) {
        if (t.mark) { inner += `<sup class="mark">${t.c}</sup>`; continue; }
        if (t.p == null) { inner += `<span class="punc">${h(t.c)}</span>`; continue; }
        inner += `<span class="zi${t.r ? ' rare' : ''}"><i class="py">${h(t.p)}</i><b class="hz">${h(t.c)}</b></span>`;
      }
      html += e.layout === 'prose' ? `<p class="c-para">${inner}</p>` : `<p class="c-line">${inner}</p>`;
    }
    return html;
  }

  // ============================================================
  //  闯关
  // ============================================================
  function renderQuiz() {
    if (quizState && quizState.phase === 'playing') return renderQuizQuestion();
    if (quizState && quizState.phase === 'result') return renderQuizResult();
    return renderQuizSetup();
  }

  function renderQuizSetup() {
    const q = Store.state.quiz;
    const liveUnits = UNITS.filter((u) => u.available > 0);
    return `
    <header class="page-head"><div><h1>闯关乐园 <span class="head-emoji">🎯</span></h1><p>题目来源于原书拓展训练与课文名句，答对赢星星</p></div></header>
    <div class="quiz-overview card">
      <div><b>${q.rounds}</b><small>闯关局数</small></div>
      <div><b>${q.correct}</b><small>累计答对</small></div>
      <div><b>${q.bestCombo}</b><small>最高连对</small></div>
      <div><b>${q.perfect}</b><small>满分次数</small></div>
    </div>
    <div class="mode-cards">
      ${liveUnits.map((u) => `<button class="mode-card tone-${u.tone}" data-action="start-quiz" data-unit="${u.no}">
        <span class="mode-emoji">${u.emoji}</span>
        <h3>第${'一二三四五六七八'[u.no - 1]}单元 · ${u.title}</h3>
        <p>从本单元 ${u.available} 篇课文中出 10 道题：拓展训练选择题、填汉字、接诗句</p>
        <span class="mode-cta">开始闯关 →</span>
      </button>`).join('')}
    </div>
    <div class="quiz-tips card">
      <h4>💡 闯关说明</h4>
      <ul>
        <li>每答对一题奖励 <b>1 颗 ⭐</b>；连对越多越厉害，全部答对有惊喜。</li>
        <li>题型：<b>拓展训练</b>（原书选择题）、<b>填汉字</b>（看拼音/上下文补字）、<b>接诗句</b>（给上句选下句）。</li>
        <li>答错会给出出处与解析，结算后可一键跳回对应课文复习。</li>
        <li>其余单元随内容入库陆续开放。</li>
      </ul>
    </div>`;
  }

  function optionBtn(q, i) {
    const qs = quizState;
    let cls = ''; let mark = '';
    if (qs.answered) {
      if (i === q.answer) { cls = 'correct'; mark = '<span class="opt-mark">✓</span>'; }
      else if (i === qs.selected) { cls = 'wrong'; mark = '<span class="opt-mark">✗</span>'; }
      else cls = 'dim';
    }
    return `<button class="q-option ${cls}" data-action="answer" data-index="${i}" ${qs.answered ? 'disabled' : ''}>
      <span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${h(q.options[i])}</span>${mark}
    </button>`;
  }

  function fillCharLineHtml(q) {
    const qs = quizState;
    return q.lineTokens.map((t) => {
      if (t.mark) return '';
      if (t.p == null) return `<span class="fill-punc">${h(t.c)}</span>`;
      const qi = q.lineTokens.indexOf(t);
      if (qi === q.blankIdx) {
        return `<span class="fill-blank ${qs.answered ? 'right' : ''}"><span class="py">${h(q.pinyinHint)}</span><span class="box">${qs.answered ? h(q.blankChar) : '？'}</span></span>`;
      }
      return `<span class="fill-char">${h(t.c)}</span>`;
    }).join('');
  }

  function renderQuizQuestion() {
    const qs = quizState;
    const q = qs.questions[qs.index];
    const n = qs.questions.length;
    const pct = Math.round((qs.index / n) * 100);
    const isRight = qs.selected === q.answer;
    let prompt = ''; let options = '';
    if (q.type === 'fillchar') {
      prompt = `<div class="q-card card"><p class="q-kind">✏️ 填汉字</p><p class="q-label">看拼音，补全诗句中的字</p><p class="q-line poem-font">${fillCharLineHtml(q)}</p><p class="q-ask">方框里应该填哪个字？</p></div>`;
      options = `<div class="q-options q-options-char">${q.options.map((o, i) => {
        let cls = '';
        if (qs.answered) cls = i === q.answer ? 'correct' : (i === qs.selected ? 'wrong' : 'dim');
        return `<button class="q-option q-char ${cls}" data-action="answer" data-index="${i}" ${qs.answered ? 'disabled' : ''}>${h(o)}</button>`;
      }).join('')}</div>`;
    } else if (q.type === 'next') {
      prompt = `<div class="q-card card"><p class="q-kind">📝 接诗句</p><p class="q-label">上句</p><p class="q-stem poem-font">${h(q.stem)}，</p><p class="q-ask">下一句是什么？</p></div>`;
      options = `<div class="q-options q-options-text">${q.options.map((o, i) => optionBtn(q, i)).join('')}</div>`;
    } else {
      prompt = `<div class="q-card card"><p class="q-kind">📚 拓展训练</p><p class="q-label">《${h(q.title)}》· ${h(q.author)}</p><div class="q-meaning"><p>${h(q.stem)}</p></div></div>`;
      options = `<div class="q-options q-options-text">${q.options.map((o, i) => optionBtn(q, i)).join('')}</div>`;
    }
    const feedback = qs.answered ? `<div class="q-feedback ${isRight ? 'ok' : 'no'}" role="status">
      <div class="fb-head"><span class="fb-emoji">${isRight ? '🎉' : '💡'}</span><b>${isRight ? '答对啦！+1 ⭐' : '正确答案：' + h(q.answerDisplay || q.options[q.answer])}</b></div>
      <p class="fb-explain">${q.analysis ? h(q.analysis) + ' ' : ''}出自《${h(q.title)}》· ${h(q.author)}</p>
      <button class="btn btn-primary fb-next" data-action="quiz-next">${qs.index === n - 1 ? '看看成绩 🏆' : '下一题 →'}</button>
    </div>` : '';
    return `
    <header class="quiz-top">
      <button class="icon-btn" data-action="quiz-quit" aria-label="退出闯关">✕</button>
      <div class="quiz-progress"><div class="bar"><i style="width:${pct}%"></i></div></div>
      <span class="quiz-count">${qs.index + 1}/${n}</span>
    </header>
    <div class="quiz-meta">
      <span class="quiz-type-badge">第${'一二三四五六七八'[qs.unitNo - 1]}单元 · ${UNIT_BY_NO[qs.unitNo].title}</span>
      <span class="quiz-score">⭐ 答对 <b>${qs.correct}</b> · 🔥 连对 <b>${qs.combo}</b></span>
    </div>
    <div class="quiz-stage">
      ${prompt}${options}${feedback}
    </div>`;
  }

  function renderQuizResult() {
    const qs = quizState;
    const total = qs.questions.length;
    const correct = qs.correct;
    const acc = total ? correct / total : 0;
    const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : acc >= 0.5 ? 1 : 0;
    let title; let sub;
    if (acc === 1) { title = '满分！堪称小状元！'; sub = '全部答对，每一道题都难不倒你。'; }
    else if (acc >= 0.8) { title = '真棒，只差一点点！'; sub = '把错题对应的课文再读一读，下次一定满分。'; }
    else if (acc >= 0.5) { title = '不错，再接再厉！'; sub = '回到课文读一读，再来挑战一次吧。'; }
    else { title = '没关系，慢慢来！'; sub = '先读一读课文、做做拓展训练，下次一定进步。'; }
    const wrongs = qs.answers.filter((a) => !a.correct);
    return `
    <header class="quiz-top quiz-top-result">
      <button class="icon-btn" data-action="quiz-setup" aria-label="返回闯关乐园">←</button>
      <span class="detail-nav-title">闯关成绩</span>
      <span class="icon-btn placeholder"></span>
    </header>
    <section class="result-card card">
      <div class="result-stars">${[0, 1, 2].map((i) => `<span class="rstar ${i < stars ? 'on' : ''}" style="animation-delay:${0.15 + i * 0.18}s">⭐</span>`).join('')}</div>
      <h1>${title}</h1>
      <p class="result-sub">${sub}</p>
      <div class="result-nums">
        <div><b>${correct}</b><small>答对题数</small></div>
        <div><b>${total}</b><small>总题数</small></div>
        <div><b>${qs.bestCombo}</b><small>最高连对</small></div>
      </div>
      <div class="result-earn">本局获得 <b>+${qs.earned}</b> ⭐ 星星</div>
      <div class="result-actions">
        <button class="btn btn-primary" data-action="quiz-again">🔁 再来一局</button>
        <button class="btn btn-soft" data-action="quiz-setup">返回闯关乐园</button>
      </div>
    </section>
    ${wrongs.length ? `<section class="result-review card"><h3>📌 错题回顾 · 回到课文再读一读</h3>
      ${wrongs.map((a) => `<a class="review-item" href="#/entry/${a.q.entryId}">
        <span class="review-q">${h(reviewPrompt(a.q))}</span>
        <span class="review-a">✓ ${h(a.q.answerDisplay || a.q.options[a.q.answer])}</span>
        <small>《${h(a.q.title)}》· ${h(a.q.author)} · 去读一读 →</small>
      </a>`).join('')}
    </section>` : '<p class="result-perfect">✨ 全部答对，没有错题，太棒了！</p>'}
    <div class="result-more"><a class="btn btn-soft btn-sm" href="#/unit/${qs.unitNo}">📚 回本单元目录</a><a class="btn btn-soft btn-sm" href="#/home">🏠 回首页</a></div>`;
  }

  function reviewPrompt(q) {
    if (q.type === 'next') return `“${q.stem}，”的下一句是？`;
    if (q.type === 'fillchar') return `“${q.line}”中，${q.pinyinHint} 是哪个字？`;
    return `【拓展训练】${q.stem}`;
  }

  function startQuiz(unitNo) {
    const unit = UNIT_BY_NO[unitNo];
    if (!unit || !unit.available) { U.toast('该单元内容尚未上线'); return; }
    const questions = Quiz.buildUnitQuiz(unit, 10);
    if (questions.length < 3) { U.toast('题库生成失败，请稍后再试'); return; }
    lastQuizUnit = unitNo;
    quizState = { phase: 'playing', unitNo, questions, index: 0, correct: 0, combo: 0, bestCombo: 0, answers: [], selected: null, answered: false, earned: 0 };
    U.Sfx.click();
    if (location.hash === '#/quiz') render();
    else location.hash = '#/quiz';
  }

  function finishQuiz() {
    const qs = quizState;
    const res = Store.recordQuiz({ correct: qs.correct, total: qs.questions.length, bestCombo: qs.bestCombo });
    qs.phase = 'result';
    qs.earned = res.starsEarned;
    render();
    if (qs.correct === qs.questions.length) { U.Sfx.win(); U.confetti(64); }
    else if (qs.correct >= qs.questions.length * 0.7) U.Sfx.win();
    celebrate(res.newly);
  }

  // ============================================================
  //  国学小百科
  // ============================================================
  function wikiItems() {
    const q = wikiState.q.trim().toLowerCase();
    return AVAIL.filter((e) => {
      if (!q) return true;
      const hay = [e.title, e.author, e.knowledge.title, e.knowledge.paragraphs.join('')].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  function renderWiki() {
    const all = AVAIL.length;
    const read = Object.keys(Store.state.wikiRead).length;
    const items = wikiItems();
    return `
    <header class="page-head"><div><h1>国学小百科 <span class="head-count">${all} 条</span></h1><p>全书《知识链接》汇集 · 已读 ${Math.min(read, all)} / ${all}</p></div></header>
    <div class="search-box">
      <span class="search-ico">🔍</span>
      <input id="wikiSearch" type="search" placeholder="搜索文化常识，如：岁寒三友、谥号、八拜之交…" value="${h(wikiState.q)}" autocomplete="off" aria-label="搜索知识链接">
      <button class="search-clear" data-action="wiki-clear" ${wikiState.q ? '' : 'hidden'}>✕</button>
    </div>
    <p class="result-count" id="wikiCount">共 ${items.length} 条知识链接</p>
    <div class="wiki-list" id="wikiList">
      ${items.length ? items.map((e) => `<details class="wiki-card card" data-id="${e.id}">
        <summary>
          <span class="wiki-idx">${String(e.order).padStart(2, '0')}</span>
          <div class="wiki-head"><h4>${h(e.knowledge.title)}</h4><p>出自《${h(e.title)}》· ${e.dynasty ? h(e.dynasty) + ' · ' : ''}${h(e.author)}</p></div>
          <span class="wiki-arrow">▾</span>
        </summary>
        <div class="wiki-body">${e.knowledge.paragraphs.map((p) => `<p>${h(p)}</p>`).join('')}
          <a class="wiki-link" href="#/entry/${e.id}">去读《${h(e.title)}》→</a>
        </div>
      </details>`).join('') : '<div class="empty card"><span class="empty-emoji">🔍</span><h3>没有找到相关条目</h3><p>换一个关键词试试，比如“岁寒三友”“八拜之交”。</p></div>'}
    </div>
    <footer class="foot">小百科条目均来自原书各篇【知识链接】，按内容入库进度逐步增加</footer>`;
  }

  // ============================================================
  //  我的
  // ============================================================
  function renderMe() {
    const s = Store.state;
    const vinfo = Speech.voiceInfo();
    const rank = Store.rankInfo();
    const achs = Store.achievements();
    const unlocked = achs.filter((a) => a.unlocked).length;
    const favList = AVAIL.filter((e) => Store.isFavorite(e.id));
    const learnedList = AVAIL.filter((e) => Store.isLearned(e.id));
    const recitedList = AVAIL.filter((e) => Store.isRecited(e.id));
    const rankLine = rank.next
      ? `再学会 <b>${rank.remaining}</b> 篇，晋升「${rank.next.name}」${rank.next.emoji}`
      : '你已达到最高称号「一代大儒」，太厉害了！🌟';
    const listHtml = (list, emptyTxt) => list.length
      ? `<div class="mini-list">${list.map((e) => `<a class="mini-item" href="#/entry/${e.id}"><span>${GENRE_EMOJI[e.genre] || '📜'} ${h(e.title)}</span><small>${e.dynasty ? h(e.dynasty) + ' · ' : ''}${h(e.author)} →</small></a>`).join('')}</div>`
      : `<div class="empty card small"><p>${emptyTxt}</p></div>`;
    return `
    <header class="page-head"><div><h1>我的书院 <span class="head-emoji">🏫</span></h1><p>学习进度、成就与学习记录导出</p></div></header>
    <section class="profile-card tone-jade">
      <div class="profile-top">
        <div class="profile-avatar" aria-hidden="true">${rank.rank.emoji}</div>
        <div class="profile-main">
          <h2>${h(s.nickname)} <button class="edit-name" data-action="edit-name" aria-label="修改昵称">✏️</button></h2>
          <p class="profile-rank"><span class="rank-badge">${rank.rank.emoji} ${rank.rank.name}</span> 已学会 ${rank.learned} 篇</p>
        </div>
      </div>
      <div class="rank-progress">
        <div class="rank-bar"><i style="width:${Math.round(rank.progress * 100)}%"></i></div>
        <p>${rankLine}</p>
      </div>
    </section>

    <div class="stat-grid">
      <div class="mini-stat"><b>${Store.learnedCount()}</b><small>已学会</small></div>
      <div class="mini-stat"><b>${Store.recitedCount()}</b><small>已背会</small></div>
      <div class="mini-stat"><b>${favList.length}</b><small>已收藏</small></div>
      <div class="mini-stat"><b>${s.stars}</b><small>总星星</small></div>
      <div class="mini-stat"><b>${s.streak.count}</b><small>连续天数</small></div>
      <div class="mini-stat"><b>${Store.exRightTotal()}</b><small>训练答对</small></div>
    </div>

    <section class="section">
      <div class="section-head"><h3>🏅 我的成就</h3><span class="section-sub">已解锁 ${unlocked} / ${achs.length}</span></div>
      <div class="badge-grid">
        ${achs.map((a) => `<div class="ach-card ${a.unlocked ? 'unlocked' : 'locked'}">
          <span class="ach-emoji">${a.unlocked ? a.emoji : '🔒'}</span><b>${a.name}</b><small>${a.desc}</small>
        </div>`).join('')}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h3>⭐ 我学会的课文</h3><span class="section-sub">${learnedList.length} 篇</span></div>
      ${listHtml(learnedList, '还没有学会的课文。去第一单元读一篇，然后点“我学会了”吧！')}
    </section>
    <section class="section">
      <div class="section-head"><h3>🧠 我背会的课文</h3><span class="section-sub">${recitedList.length} 篇</span></div>
      ${listHtml(recitedList, '还没有背会的课文。试试“背一背”挖空模式，背完点“我背会了”。')}
    </section>
    <section class="section">
      <div class="section-head"><h3>❤️ 我的收藏</h3><span class="section-sub">${favList.length} 篇</span></div>
      ${listHtml(favList, '还没有收藏。在课文页点右上角的爱心，把喜欢的课文收藏到这里。')}
    </section>

    <section class="section">
      <div class="section-head"><h3>📤 学习记录</h3></div>
      <div class="settings card">
        <div class="set-row">
          <div class="set-label"><b>导出学习记录</b><small>生成 JSON 文件，包含已学、已背、收藏、闯关与拓展训练成绩，可用于教师收集</small></div>
          <button class="btn btn-primary btn-sm" data-action="export-data">导出</button>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h3>⚙️ 设置</h3></div>
      <div class="settings card">
        <div class="set-row">
          <div class="set-label"><b>默认注音方式</b><small>读课文时默认显示哪些拼音</small></div>
          <div class="seg-mini">
            ${PY_MODES.map(([k, label]) => `<button class="${(s.settings.pinyinMode || 'rare') === k ? 'active' : ''}" data-action="set-pinyin-default" data-mode="${k}">${label}</button>`).join('')}
          </div>
        </div>
        <div class="set-row">
          <div class="set-label"><b>朗读声音</b><small>当前：<span id="voiceNow" class="${vinfo.natural ? 'voice-natural' : ''}">${h(vinfo.name || '未检测到中文语音')}</span>${vinfo.ai ? ' · 每台设备音色统一' : ' · 由浏览器提供'}</small></div>
          <button class="btn btn-soft btn-sm" data-action="voice-preview">🔊 试听</button>
        </div>
        <div class="set-row">
          <div class="set-label"><b>朗读语速</b><small>朗读时使用的速度</small></div>
          <div class="seg-mini">
            ${[[0.7, '慢'], [0.9, '适中'], [1.1, '快']].map(([v, l]) => `<button class="${Math.abs(Number(s.settings.rate) - v) < 0.01 ? 'active' : ''}" data-action="set-rate" data-rate="${v}">${l}</button>`).join('')}
          </div>
        </div>
        <label class="set-row">
          <div class="set-label"><b>背景配乐</b><small>朗读和课堂模式时，轻声播放对应意境的古风配乐</small></div>
          <span class="switch"><input type="checkbox" id="setBgm" ${s.settings.bgm !== false ? 'checked' : ''}><i></i></span>
        </label>
        <label class="set-row">
          <div class="set-label"><b>游戏音效</b><small>答题和庆祝时播放声音</small></div>
          <span class="switch"><input type="checkbox" id="setSound" ${s.settings.sound ? 'checked' : ''}><i></i></span>
        </label>
        <div class="set-row">
          <div class="set-label"><b>我的昵称</b><small>当前：${h(s.nickname)}</small></div>
          <button class="btn btn-soft btn-sm" data-action="edit-name">✏️ 修改</button>
        </div>
        <div class="set-row">
          <div class="set-label"><b>重置学习记录</b><small>清空已学、已背、收藏、星星、成就与作答记录</small></div>
          <button class="btn btn-danger btn-sm" data-action="reset-progress">重置</button>
        </div>
      </div>
    </section>

    <footer class="foot">
      贻尔诗文 · 国学课堂（第一版试点）<br>
      内容底本：《${h(BOOK.title)}》 ${h(BOOK.editor)} · ${h(BOOK.publisher)} · ${BOOK.year}<br>
      经本书总策划人授权制作 · 学习数据仅保存在本设备
    </footer>`;
  }

  // ============================================================
  //  弹窗 / 庆祝 / 导出
  // ============================================================
  function openNameModal() {
    U.openModal(`<h3>修改昵称</h3><p class="modal-sub">给自己起一个书院雅号吧（最多 8 个字）</p>
      <input id="nameInput" class="modal-input" maxlength="8" value="${h(Store.state.nickname)}" placeholder="如：明德学子" autocomplete="off">
      <div class="modal-actions"><button class="btn btn-soft" data-action="close-modal">取消</button><button class="btn btn-primary" data-action="save-name">保存</button></div>`);
    setTimeout(() => { const inp = U.$('#nameInput'); if (inp) { inp.focus(); inp.select(); } }, 60);
  }

  function openResetModal() {
    U.openModal(`<h3>确定要重置吗？</h3><p class="modal-sub">已学会、已背会、收藏、星星、成就和闯关记录都会被清空，且无法恢复。</p>
      <div class="modal-actions"><button class="btn btn-soft" data-action="close-modal">再想想</button><button class="btn btn-danger" data-action="confirm-reset">确定重置</button></div>`);
  }

  function celebrate(newly) {
    if (!newly || !newly.length) return;
    newly.forEach((a, i) => {
      setTimeout(() => {
        U.toast(`🏅 解锁成就「${a.name}」 +${a.reward || 3}⭐`, 2900);
        U.Sfx.win();
        if (i === 0) U.confetti(30);
      }, 1100 + i * 1500);
    });
  }

  function exportData() {
    const s = Store.state;
    const summarize = (list) => AVAIL.filter((e) => list[e.id]).map((e) => ({
      id: e.id, unit: e.unitNo, title: e.title, author: e.author, dynasty: e.dynasty, bookPage: e.bookPage,
    }));
    const payload = {
      app: '贻尔诗文 · 国学课堂',
      book: `${BOOK.title}（${BOOK.editor}，${BOOK.publisher}，${BOOK.year}）`,
      exportedAt: new Date().toISOString(),
      nickname: s.nickname,
      stars: s.stars,
      streak: s.streak,
      quiz: s.quiz,
      learned: summarize(s.learned),
      recited: summarize(s.recited),
      favorites: summarize(s.favorites),
      exercises: s.ex,
      wikiRead: Object.keys(s.wikiRead).length,
      achievements: Store.achievements().filter((a) => a.unlocked).map((a) => a.name),
    };
    const text = JSON.stringify(payload, null, 2);
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `贻尔诗文-学习记录-${U.dateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      U.toast('学习记录已导出为 JSON 文件 📤', 2600);
      U.Sfx.pop();
    } catch (e) {
      U.openModal(`<h3>学习记录</h3><p class="modal-sub">请复制下面的内容保存：</p><textarea class="modal-input" rows="8" readonly>${h(text)}</textarea><div class="modal-actions"><button class="btn btn-primary" data-action="close-modal">关闭</button></div>`);
    }
  }

  // ============================================================
  //  事件
  // ============================================================
  const actions = {
    'go'(el) { location.hash = el.dataset.to || '#/home'; },
    'back'() { if (internalNav > 0) history.back(); else location.hash = '#/home'; },
    'mascot'() { if (window.Scene) Scene.poke(); },

    'bgm-toggle'() {
      const e = ENTRY[route.id];
      if (!e || !window.Bgm) return;
      const theme = bgmThemeForEntry(e);
      const on = Bgm.toggle(theme);
      U.Sfx.click();
      syncBgmUI();
      if (on) U.toast(`已开启「${window.Scene ? Scene.label(theme) : '意境'}」配乐 🎵`, 1600);
    },

    'class-bgm'() {
      const e = ENTRY[route.id];
      if (!e || !window.Bgm) return;
      const theme = bgmThemeForEntry(e);
      const on = Bgm.toggle(theme);
      U.Sfx.click();
      syncBgmUI();
      if (on) U.toast(`已开启「${window.Scene ? Scene.label(theme) : '意境'}」配乐 🎵`, 1600);
    },

    'daily-play'() {
      const e = dailyEntry();
      if (!Speech.supported) { U.toast('当前浏览器不支持朗读，请使用 Chrome 或 Edge 打开'); return; }
      if (homePlaying) { Speech.stop(); homePlaying = false; syncDailyBtn(); return; }
      homePlaying = true; syncDailyBtn(); U.Sfx.click();
      const lines = e.text.map((_, i) => cleanText(e, i));
      Speech.speak(lines, {
        entryId: e.id,
        rate: Number(Store.state.settings.rate) || 0.9,
        onEnd: () => { homePlaying = false; syncDailyBtn(); },
        onError: () => { homePlaying = false; syncDailyBtn(); U.toast('朗读出了点小问题，再点一次试试吧'); },
      });
    },

    // ---- 篇目页 ----
    'toggle-fav'(el) {
      const e = ENTRY[el.dataset.id];
      if (!e) return;
      const res = Store.toggleFavorite(e.id);
      el.classList.toggle('on', res.on);
      el.textContent = res.on ? '❤️' : '🤍';
      el.setAttribute('aria-label', res.on ? '取消收藏' : '收藏本篇');
      U.Sfx.pop();
      U.toast(res.on ? `已收藏《${e.title}》` : `已取消收藏《${e.title}》`);
      celebrate(res.newly);
    },

    'speak-entry'() {
      const e = ENTRY[route.id];
      if (e) speakEntry(e, 0);
    },

    'speak-from'(el) {
      const e = ENTRY[route.id];
      if (!e || !e.available || detail.mode === 'recite') return;
      const i = Math.max(0, Number(el.dataset.i) || 0);
      if (Speech.speaking) {
        const cur = detail.speakingIdx;
        Speech.stop();
        setSpeakUI(e, false, -1);
        if (window.Bgm) Bgm.endSpeech();
        syncBgmUI();
        if (cur === i) return;
      }
      speakEntry(e, i);
    },

    'pinyin-mode'(el) {
      const e = ENTRY[route.id];
      if (!e || detail.mode === 'recite') return;
      detail.pinyinMode = el.dataset.mode;
      Store.setSetting('pinyinMode', detail.pinyinMode);
      U.Sfx.click();
      refreshEntryArea(e);
    },

    'mode'(el) {
      const e = ENTRY[route.id];
      if (!e) return;
      const mode = el.dataset.mode === 'recite' ? 'recite' : 'read';
      if (detail.mode === mode) return;
      if (Speech.speaking) { Speech.stop(); detail.speakingIdx = -1; if (window.Bgm) Bgm.endSpeech(); syncBgmUI(); }
      detail.mode = mode;
      if (mode === 'recite') detail.revealed = new Set();
      U.Sfx.click();
      refreshEntryArea(e);
      if (mode === 'recite') U.toast('先自己回忆，想不起来再点方框揭晓～', 2000);
    },

    'recite-level'(el) {
      const e = ENTRY[route.id];
      if (!e) return;
      detail.reciteLevel = el.dataset.level || 'easy';
      detail.revealed = new Set();
      U.Sfx.click();
      refreshEntryArea(e);
    },

    'reveal'(el) {
      const e = ENTRY[route.id];
      if (!e) return;
      const hi = Number(el.dataset.hi);
      if (detail.revealed.has(hi)) return;
      detail.revealed.add(hi);
      U.Sfx.pop();
      refreshEntryArea(e);
      const hidden = hiddenIndices(e, detail.reciteLevel);
      if (hidden.length && hidden.every((i) => detail.revealed.has(i))) {
        U.Sfx.win(); U.confetti(24);
        U.toast('🎉 全部想起来啦！你太棒了！', 2400);
      }
    },

    'recite-reveal-all'() {
      const e = ENTRY[route.id];
      if (!e) return;
      detail.revealed = new Set(hiddenIndices(e, detail.reciteLevel));
      U.Sfx.click();
      refreshEntryArea(e);
    },

    'recite-reset'() {
      const e = ENTRY[route.id];
      if (!e) return;
      detail.revealed = new Set();
      U.Sfx.click();
      refreshEntryArea(e);
    },

    'tab'(el) {
      const e = ENTRY[route.id];
      if (!e) return;
      detail.tab = el.dataset.tab || 'notes';
      detail.noteFlash = null;
      U.Sfx.click();
      refreshPanel(e);
      afterTabOpen(e);
    },

    'goto-note'(el) {
      const e = ENTRY[route.id];
      if (!e) return;
      const n = Number(el.dataset.n);
      if (detail.mode === 'recite') return;
      detail.tab = 'notes';
      detail.noteFlash = n;
      refreshPanel(e);
      afterTabOpen(e);
      const target = U.$('#note-' + n);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      U.Sfx.pop();
    },

    'ex-choice'(el) {
      const e = ENTRY[route.id];
      if (!e) return;
      const xi = Number(el.dataset.ex);
      const i = Number(el.dataset.i);
      if (detail.exChoice[xi] != null) return;
      const ex = e.exercises[xi];
      if (!ex || ex.type !== 'choice') return;
      detail.exChoice[xi] = i;
      const right = i === ex.answer;
      if (right) U.Sfx.correct(); else U.Sfx.wrong();
      const res = Store.recordExercise(e.id, right);
      refreshPanel(e);
      celebrate(res.newly);
    },

    'ex-reveal'(el) {
      const e = ENTRY[route.id];
      if (!e) return;
      detail.exReveal[Number(el.dataset.ex)] = true;
      U.Sfx.pop();
      refreshPanel(e);
    },

    'toggle-learned'(el) {
      const e = ENTRY[el.dataset.id];
      if (!e) return;
      const res = Store.toggleLearned(e.id);
      if (res.on) {
        U.Sfx.win(); U.confetti(40);
        U.toast(`🎉 已学会《${e.title}》${res.stars ? ` +${res.stars}⭐` : ''}`, 2600);
      } else {
        U.Sfx.click();
        U.toast(`已取消《${e.title}》的“已学会”标记`);
      }
      refreshBar(e);
      celebrate(res.newly);
    },

    'toggle-recited'(el) {
      const e = ENTRY[el.dataset.id];
      if (!e) return;
      const res = Store.toggleRecited(e.id);
      if (res.on) {
        U.Sfx.win(); U.confetti(40);
        U.toast(`🧠 已背会《${e.title}》${res.stars ? ` +${res.stars}⭐` : ''}`, 2600);
      } else {
        U.Sfx.click();
        U.toast(`已取消《${e.title}》的“已背会”标记`);
      }
      refreshBar(e);
      celebrate(res.newly);
    },

    // ---- 课堂模式 ----
    'class-toggle'(el) {
      const key = el.dataset.key;
      classState[key] = !classState[key];
      U.Sfx.click();
      render();
    },
    'class-pinyin'(el) {
      classState.pinyin = el.dataset.mode;
      U.Sfx.click();
      render();
    },
    'class-scale'(el) {
      classState.scale = Math.max(0.8, Math.min(1.5, +(classState.scale + Number(el.dataset.d) * 0.1).toFixed(2)));
      const stage = U.$('.class-stage');
      if (stage) stage.style.setProperty('--class-scale', classState.scale);
      U.Sfx.click();
    },
    'class-speak'() {
      const e = ENTRY[route.id];
      if (!e || !e.available) return;
      if (!Speech.supported) { U.toast('当前浏览器不支持朗读，请使用 Chrome 或 Edge 打开'); return; }
      if (classState.speakingIdx >= 0) { Speech.stop(); setClassSpeaking(-1); if (window.Bgm) Bgm.endSpeech(); syncBgmUI(); return; }
      const lines = e.text.map((_, i) => cleanText(e, i));
      const started = Speech.speak(lines, {
        entryId: e.id,
        rate: Number(Store.state.settings.rate) || 0.9,
        onLine: (i) => setClassSpeaking(i),
        onEnd: () => { setClassSpeaking(-1); if (window.Bgm) Bgm.endSpeech(); syncBgmUI(); },
        onError: () => { setClassSpeaking(-1); if (window.Bgm) Bgm.endSpeech(); syncBgmUI(); U.toast('朗读出了点小问题，再点一次试试吧'); },
      });
      if (started) {
        setClassSpeaking(0);
        if (window.Bgm) Bgm.startSpeech(bgmThemeForEntry(e));
        syncBgmUI();
      }
    },

    // ---- 闯关 ----
    'start-quiz'(el) { startQuiz(Number(el.dataset.unit) || 1); },
    'answer'(el) {
      const qs = quizState;
      if (!qs || qs.phase !== 'playing' || qs.answered) return;
      const idx = Number(el.dataset.index);
      const q = qs.questions[qs.index];
      const right = idx === q.answer;
      qs.selected = idx; qs.answered = true;
      if (right) { qs.correct += 1; qs.combo += 1; qs.bestCombo = Math.max(qs.bestCombo, qs.combo); U.Sfx.correct(); }
      else { qs.combo = 0; U.Sfx.wrong(); }
      qs.answers.push({ q, selected: idx, correct: right });
      render({ keepScroll: true });
      const nb = U.$('.fb-next');
      if (nb) { try { nb.focus({ preventScroll: true }); } catch (e) { /* ignore */ } nb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    },
    'quiz-next'() {
      const qs = quizState;
      if (!qs || qs.phase !== 'playing' || !qs.answered) return;
      U.Sfx.click();
      if (qs.index < qs.questions.length - 1) { qs.index += 1; qs.selected = null; qs.answered = false; render(); }
      else finishQuiz();
    },
    'quiz-quit'() { quizState = null; U.Sfx.click(); U.toast('已退出闯关，随时可以再来～'); render(); },
    'quiz-again'() { startQuiz(lastQuizUnit); },
    'quiz-setup'() { quizState = null; U.Sfx.click(); render(); },

    // ---- 百科 ----
    'wiki-clear'() {
      wikiState.q = '';
      const inp = U.$('#wikiSearch');
      if (inp) { inp.value = ''; inp.focus(); }
      try { render(); const el = U.$('#wikiSearch'); if (el) el.focus(); } catch (e) { /* ignore */ }
    },

    // ---- 我的 ----
    'edit-name'() { openNameModal(); },
    'save-name'() {
      const inp = U.$('#nameInput');
      const name = inp ? inp.value.trim() : '';
      if (!name) { U.toast('昵称不能为空哦'); if (inp) inp.focus(); return; }
      Store.setNickname(name);
      U.closeModal(); U.Sfx.pop(); U.toast(`好的，以后就叫你「${name}」啦！`);
      render();
    },
    'reset-progress'() { openResetModal(); },
    'confirm-reset'() {
      Store.reset(); U.closeModal(); quizState = null;
      U.toast('已重置学习记录，我们重新出发吧！🌱');
      if (parseHash().name !== 'home') location.hash = '#/home'; else render();
    },
    'set-pinyin-default'(el) {
      Store.setSetting('pinyinMode', el.dataset.mode);
      U.Sfx.click();
      U.toast(`默认注音方式已设为「${el.textContent}」`);
      U.$$('[data-action="set-pinyin-default"]').forEach((b) => b.classList.toggle('active', b.dataset.mode === el.dataset.mode));
    },
    'set-rate'(el) {
      const rate = Number(el.dataset.rate);
      Store.setSetting('rate', rate);
      U.Sfx.click();
      U.$$('[data-action="set-rate"]').forEach((b) => b.classList.toggle('active', Math.abs(Number(b.dataset.rate) - rate) < 0.01));
    },
    'voice-preview'() {
      if (!Speech.supported) { U.toast('当前浏览器不支持朗读，请使用 Chrome 或 Edge 浏览器打开'); return; }
      if (Speech.speaking) { Speech.stop(); if (window.Bgm) Bgm.endSpeech(); syncBgmUI(); return; }
      U.Sfx.click();
      Speech.preview();
    },
    'export-data'() { exportData(); },
    'close-modal'(el, e) {
      if (el.classList.contains('modal-backdrop') && e.target.closest('.modal')) return;
      U.closeModal();
    },
  };

  function afterTabOpen(e) {
    if (detail.tab === 'knowledge') {
      const res = Store.markWikiRead(e.id);
      celebrate(res.newly);
    }
  }

  function setClassSpeaking(idx) {
    classState.speakingIdx = idx;
    const btn = U.$('[data-action="class-speak"]');
    if (btn) btn.innerHTML = idx >= 0 ? '⏹ 停止朗读' : '🔊 朗读全文';
    U.$$('.class-text .c-line, .class-text .c-para').forEach((el, i) => el.classList.toggle('speaking', idx >= 0 && i === idx));
  }

  function syncDailyBtn() {
    const b = U.$('#dailyPlayBtn');
    if (b) b.innerHTML = homePlaying ? '⏹ 停止' : '🔊 听一听';
  }

  function bindEvents() {
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el) return;
      const fn = actions[el.dataset.action];
      if (!fn) return;
      if (el.tagName === 'A') e.preventDefault();
      fn(el, e);
    });

    document.addEventListener('input', (e) => {
      const t = e.target;
      if (!t) return;
      if (t.id === 'wikiSearch') {
        wikiState.q = t.value || '';
        const list = U.$('#wikiList');
        const count = U.$('#wikiCount');
        const clr = U.$('.search-clear');
        if (clr) clr.hidden = !wikiState.q;
        if (list && count) {
          const items = wikiItems();
          count.textContent = `共 ${items.length} 条知识链接`;
          list.innerHTML = items.length ? items.map((en) => `<details class="wiki-card card" data-id="${en.id}">
            <summary><span class="wiki-idx">${String(en.order).padStart(2, '0')}</span>
            <div class="wiki-head"><h4>${h(en.knowledge.title)}</h4><p>出自《${h(en.title)}》· ${en.dynasty ? h(en.dynasty) + ' · ' : ''}${h(en.author)}</p></div>
            <span class="wiki-arrow">▾</span></summary>
            <div class="wiki-body">${en.knowledge.paragraphs.map((p) => `<p>${h(p)}</p>`).join('')}
            <a class="wiki-link" href="#/entry/${en.id}">去读《${h(en.title)}》→</a></div></details>`).join('') : '<div class="empty card"><span class="empty-emoji">🔍</span><h3>没有找到相关条目</h3><p>换一个关键词试试，比如“岁寒三友”“八拜之交”。</p></div>';
        }
      }
    });

    // details 打开时记录“已读知识链接”
    document.addEventListener('toggle', (e) => {
      const t = e.target;
      if (t && t.matches && t.matches('details.wiki-card') && t.open) {
        const res = Store.markWikiRead(t.dataset.id);
        celebrate(res.newly);
      }
    }, true);

    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t && t.id === 'setSound') {
        Store.setSetting('sound', t.checked);
        if (t.checked) U.Sfx.click();
        U.toast(t.checked ? '已开启游戏音效' : '已关闭游戏音效');
      }
      if (t && t.id === 'setBgm') {
        Store.setSetting('bgm', t.checked);
        if (!t.checked && window.Bgm) { Bgm.stop(); syncBgmUI(); }
        U.toast(t.checked ? '已开启背景配乐' : '已关闭背景配乐');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const root = document.getElementById('modalRoot');
        if (root && !root.hidden) U.closeModal();
        return;
      }
      if (e.key === 'Enter') {
        if (e.target && e.target.id === 'nameInput') { e.preventDefault(); actions['save-name'](); return; }
        if (quizState && quizState.phase === 'playing' && quizState.answered) {
          const nb = U.$('.fb-next');
          if (nb && document.activeElement !== nb) { e.preventDefault(); actions['quiz-next'](); }
        }
      }
    });

    window.addEventListener('hashchange', () => { internalNav += 1; render(); });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && Store.touchDay()) Store.save();
    });
  }

  // ============================================================
  //  渲染入口
  // ============================================================
  function updateDock() {
    const map = { home: 'home', units: 'units', unit: 'units', entry: 'units', quiz: 'quiz', wiki: 'wiki', me: 'me', class: 'home' };
    const active = map[route.name] || 'home';
    U.$$('#dock .dock-item').forEach((a) => {
      const on = a.dataset.nav === active;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function render(opts) {
    const prevRoute = route;
    const r = parseHash();
    route = r;
    Speech.stop();
    if (window.Bgm) {
      const sameEntry = prevRoute && (prevRoute.name === 'entry' || prevRoute.name === 'class') && prevRoute.name === r.name && prevRoute.id === r.id;
      if (sameEntry) Bgm.endSpeech(); else Bgm.stop();
    }
    homePlaying = false;
    classState.speakingIdx = -1;
    document.body.classList.remove('no-dock', 'has-detail-bar', 'class-mode');
    if (r.name !== 'quiz') quizState = null;

    let html = '';
    if (r.name === 'home') html = renderHome();
    else if (r.name === 'units') html = renderUnits();
    else if (r.name === 'unit') html = renderUnit(r.no);
    else if (r.name === 'entry') {
      const e = ENTRY[r.id];
      if (!e || !e.available) {
        U.toast('该篇目暂未上线');
        history.replaceState(null, '', '#/units');
        route = { name: 'units', id: null, no: null, query: {} };
        html = renderUnits();
      } else {
        if (!detail || detail.id !== e.id) detail = newDetail(e);
        html = renderEntry(e);
        document.body.classList.add('no-dock', 'has-detail-bar');
      }
    } else if (r.name === 'quiz') {
      html = renderQuiz();
      if (quizState && quizState.phase === 'playing') document.body.classList.add('no-dock');
    } else if (r.name === 'wiki') html = renderWiki();
    else if (r.name === 'me') html = renderMe();
    else if (r.name === 'class') {
      html = renderClass(r.id);
      document.body.classList.add('no-dock');
      if (r.id) document.body.classList.add('class-mode');
    }

    const view = document.getElementById('view');
    view.innerHTML = html;
    view.classList.remove('view-enter');
    void view.offsetWidth;
    view.classList.add('view-enter');
    if (!opts || !opts.keepScroll) window.scrollTo(0, 0);
    updateDock();
    syncBgmUI();

    if (r.name === 'entry' && detail && detail.mode === 'read' && detail.tab === 'knowledge') {
      const e = ENTRY[r.id];
      if (e) { const res = Store.markWikiRead(e.id); celebrate(res.newly); }
    }
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    const go = () => navigator.serviceWorker.register('./sw.js').catch(() => { /* 离线缓存不可用不影响使用 */ });
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go);
  }

  function init() {
    Store.init();
    bindEvents();
    if (!location.hash) {
      try { history.replaceState(null, '', '#/home'); } catch (e) { /* ignore */ }
    }
    render();
    registerSW();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
