/* 闯关题目生成：书内拓展训练选择题 + 自动生成的填字题 / 接句题（均来自本书第一单元已入库篇目） */
(function () {
  'use strict';

  const U = window.U;
  const { shuffle, pick, isHan } = U;

  function plainText(entry, i) {
    return entry.tokens[i].map((t) => t.c).filter((c) => !/[①-⑳]/.test(c)).join('');
  }

  function hanTokens(entry, i) {
    return entry.tokens[i].map((t, idx) => ({ ...t, idx })).filter((t) => isHan(t.c));
  }

  /**
   * @param {object} unit  BOOK_DATA.units 中的某个单元（需有 available 篇目）
   * @param {number} count 题量
   */
  function buildUnitQuiz(unit, count) {
    const total = count || 10;
    const entries = unit.entries.filter((e) => e.available);
    const verse = entries.filter((e) => e.layout !== 'prose' && e.text.length >= 2);
    const questions = [];
    const usedKeys = new Set();

    // 1) 原书拓展训练中的选择题（最多 4 题）
    const choicePool = [];
    for (const e of entries) {
      e.exercises.forEach((ex, xi) => {
        if (ex.type === 'choice' && !ex.bookAnswer) {
          choicePool.push({ entry: e, ex, key: e.id + '|c' + xi });
        }
      });
    }
    for (const c of shuffle(choicePool).slice(0, 4)) {
      if (usedKeys.has(c.key)) continue;
      usedKeys.add(c.key);
      questions.push({
        type: 'choice', kind: '拓展训练',
        entryId: c.entry.id, title: c.entry.title, author: c.entry.author, dynasty: c.entry.dynasty,
        stem: c.ex.stem, options: c.ex.options, answer: c.ex.answer, analysis: c.ex.analysis || '',
      });
    }

    // 2) 自动生成填字题（3 题）
    const allChars = [];
    for (const e of verse) for (let i = 0; i < e.text.length; i++) for (const t of hanTokens(e, i)) allChars.push(t.c);
    const fillCands = [];
    for (const e of verse) {
      for (let i = 0; i < e.text.length; i++) {
        const hs = hanTokens(e, i);
        if (hs.length < 5) continue;
        fillCands.push({ e, i, hs });
      }
    }
    let fillAdded = 0;
    for (const c of shuffle(fillCands)) {
      if (fillAdded >= 3) break;
      const key = c.e.id + '|f' + c.i;
      if (usedKeys.has(key)) continue;
      const k = 1 + Math.floor(Math.random() * (c.hs.length - 1));
      const target = c.hs[k];
      const seen = new Set([target.c]);
      const opts = [target.c];
      for (const ch of shuffle(allChars)) {
        if (opts.length >= 4) break;
        if (seen.has(ch)) continue;
        seen.add(ch);
        opts.push(ch);
      }
      if (opts.length < 4) continue;
      const options = shuffle(opts);
      usedKeys.add(key);
      fillAdded += 1;
      questions.push({
        type: 'fillchar', kind: '填汉字',
        entryId: c.e.id, title: c.e.title, author: c.e.author, dynasty: c.e.dynasty,
        line: plainText(c.e, c.i), lineTokens: c.e.tokens[c.i],
        blankIdx: target.idx, blankChar: target.c, pinyinHint: target.p,
        options, answer: options.indexOf(target.c),
        answerDisplay: `${target.c}（${target.p}）—— ${plainText(c.e, c.i)}`,
        analysis: `出自《${c.e.title}》：${plainText(c.e, c.i)}`,
      });
    }

    // 3) 自动生成接句题（补足到 total 题）
    const linePool = [];
    for (const e of verse) for (let i = 0; i < e.text.length; i++) {
      const cells = hanTokens(e, i);
      if (cells.length >= 4) linePool.push({ e, i, plain: plainText(e, i) });
    }
    const nextCands = [];
    for (const e of verse) {
      for (let i = 0; i < e.text.length - 1; i++) {
        const a = hanTokens(e, i);
        const b = hanTokens(e, i + 1);
        if (a.length >= 4 && b.length >= 4) nextCands.push({ e, i });
      }
    }
    for (const c of shuffle(nextCands)) {
      if (questions.length >= total) break;
      const key = c.e.id + '|n' + c.i;
      if (usedKeys.has(key)) continue;
      const stem = plainText(c.e, c.i).replace(/[，。？！、；：]$/, '');
      const correctFull = plainText(c.e, c.i + 1);
      const correct = correctFull.replace(/[，。？！、；：]$/, '');
      const others = shuffle(linePool.filter((l) => l.e.id !== c.e.id && l.plain.replace(/[，。？！、；：]$/, '') !== correct));
      const distract = [];
      const seen = new Set([correct]);
      for (const o of others) {
        const p = o.plain.replace(/[，。？！、；：]$/, '');
        if (seen.has(p)) continue;
        seen.add(p);
        distract.push(p);
        if (distract.length >= 3) break;
      }
      if (distract.length < 3) continue;
      const options = shuffle([correct, ...distract]);
      usedKeys.add(key);
      questions.push({
        type: 'next', kind: '接诗句',
        entryId: c.e.id, title: c.e.title, author: c.e.author, dynasty: c.e.dynasty,
        stem, options, answer: options.indexOf(correct), answerDisplay: correct,
        analysis: `出自《${c.e.title}》：${stem}，${correct}。`,
      });
    }

    return shuffle(questions).slice(0, total);
  }

  function availableUnits(data) {
    return data.units.filter((u) => u.available > 0);
  }

  window.Quiz = { buildUnitQuiz, availableUnits };
})();
