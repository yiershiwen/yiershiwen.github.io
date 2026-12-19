/* 意境小动画 + 小书童卡通人物
 * 纯 SVG + CSS 动画（无外部图片、无版权问题）：
 *  - 按篇目匹配 18 种诗意场景（月夜、梅雪、春花、荷塘、青山、江舟、沧海、边塞、
 *    壮志、秋色、田园、书斋、典籍、佳节、烟雨、竹松、思乡、送别）；
 *  - 右下/左下角的小书童“小诗童”会眨眼、点头、拿不同的道具；
 *  - 点击小书童会蹦一下并说一句鼓励的话；朗读时小书童跟着摇头晃脑、飘出音符。
 */
(function () {
  'use strict';

  const LABELS = {
    moon: ['🌙', '月夜'], snow: ['❄️', '梅雪'], spring: ['🌸', '春花'], lotus: ['🌺', '荷塘'],
    mountain: ['⛰️', '青山'], river: ['⛵', '江舟'], sea: ['🌊', '沧海'], frontier: ['🏜️', '边塞'],
    hero: ['🚩', '壮志'], autumn: ['🍁', '秋色'], farm: ['🌾', '田园'], study: ['📖', '书斋'],
    classic: ['📜', '典籍'], festival: ['🏮', '佳节'], rain: ['🌧️', '烟雨'], bamboo: ['🎋', '竹松'],
    home: ['🏠', '思乡'], farewell: ['🌿', '送别'],
  };

  // 每篇对应一个意境（全书 193 篇全覆盖）
  const THEME_IDS = {
    moon: ['u1-08', 'u1-17', 'u1-18', 'u3-07', 'u3-10', 'u3-11', 'u3-16', 'u3-22', 'u5-10', 'u6-17', 'u6-19', 'u7-09', 'u7-10'],
    snow: ['u1-02', 'u1-06', 'u1-10', 'u3-26', 'u4-15', 'u5-02', 'u5-06', 'u5-15', 'u5-16', 'u6-02', 'u6-18', 'u6-20'],
    spring: ['u1-03', 'u1-04', 'u3-25', 'u4-06', 'u4-08', 'u4-11', 'u6-01', 'u6-03', 'u6-06', 'u7-04', 'u7-21'],
    lotus: ['u4-12', 'u6-16', 'u7-02', 'u7-11'],
    mountain: ['u4-10', 'u4-13', 'u4-14', 'u4-17', 'u6-11', 'u7-05', 'u7-15', 'u7-16', 'u7-19', 'u7-20', 'u7-23', 'u8-07', 'u8-13'],
    river: ['u3-18', 'u3-19', 'u3-20', 'u4-03', 'u5-04', 'u6-04', 'u6-15', 'u7-06', 'u7-08', 'u7-18', 'u7-24'],
    sea: ['u3-17', 'u8-12'],
    frontier: ['u3-12', 'u3-14', 'u5-11', 'u5-12', 'u8-01', 'u8-02', 'u8-03', 'u8-16', 'u8-17', 'u8-22', 'u8-23'],
    hero: ['u1-13', 'u3-21', 'u5-03', 'u5-07', 'u5-08', 'u5-13', 'u5-14', 'u6-09', 'u8-04', 'u8-05', 'u8-06', 'u8-08', 'u8-09', 'u8-10', 'u8-11', 'u8-14', 'u8-15', 'u8-18', 'u8-19', 'u8-20', 'u8-21', 'u8-24'],
    autumn: ['u1-07', 'u1-09', 'u2-10', 'u3-24', 'u4-01', 'u4-02', 'u4-04', 'u4-16', 'u4-20'],
    farm: ['u6-13', 'u7-03', 'u7-07', 'u7-13', 'u7-14', 'u7-22'],
    study: ['u2-01', 'u2-02', 'u2-03', 'u2-04', 'u2-05', 'u2-06', 'u2-07', 'u2-08', 'u2-09', 'u2-11', 'u2-12', 'u4-09', 'u4-19'],
    classic: ['u1-19', 'u1-20', 'u1-22', 'u1-23', 'u1-24', 'u1-25', 'u2-13', 'u2-14', 'u2-15', 'u2-16', 'u2-17', 'u2-18', 'u2-19', 'u2-20', 'u2-21', 'u2-22', 'u2-23', 'u4-21', 'u4-22', 'u4-23', 'u4-24', 'u5-17', 'u5-18', 'u5-19', 'u5-20', 'u5-21', 'u5-22', 'u5-23', 'u6-22', 'u6-23', 'u6-24', 'u7-01'],
    festival: ['u3-08'],
    rain: ['u3-09', 'u3-23', 'u6-07', 'u6-08', 'u6-21', 'u7-12'],
    bamboo: ['u1-01', 'u1-05', 'u1-11', 'u1-12', 'u1-14', 'u1-15', 'u1-21', 'u4-05', 'u4-07', 'u4-18', 'u5-09', 'u7-17'],
    home: ['u1-16', 'u3-01', 'u3-02', 'u3-03', 'u3-04', 'u3-05', 'u3-06', 'u3-13', 'u5-01', 'u6-10'],
    farewell: ['u3-15', 'u5-05', 'u6-05', 'u6-12', 'u6-14'],
  };
  const BY_ID = {};
  Object.keys(THEME_IDS).forEach((k) => THEME_IDS[k].forEach((id) => { BY_ID[id] = k; }));

  const GREET = {
    moon: '今晚的月亮真圆呀，一起来读诗吧！',
    snow: '下雪啦！梅花开得真香～',
    spring: '春天来啦，花儿都开了！',
    lotus: '荷塘里的小蜻蜓在等你哦～',
    mountain: '青山绿水，一起大声读一读！',
    river: '小船摇呀摇，跟着我念一念～',
    sea: '大海真辽阔，读诗也要有气势！',
    frontier: '大漠的风好大呀，读诗要读得响亮！',
    hero: '小小少年，志气高高！',
    autumn: '秋天到，落叶飘，读诗正当时～',
    farm: '田园风光真美呀，一起读诗吧！',
    study: '读书不觉已春深，一寸光阴一寸金～',
    classic: '古人的智慧都在这里啦，慢慢读～',
    festival: '过节啦！点灯笼，读古诗～',
    rain: '下雨啦，听听雨声，读读诗～',
    bamboo: '竹子青青，节节高！',
    home: '想家的时候，就读一读这首诗吧～',
    farewell: '送别朋友，情谊长存～',
  };
  const TIPS = [
    '点一下原文，可以一句一句跟着读哦！',
    '读的时候，在脑子里画出诗里的画面吧！',
    '背会了记得点下面的“我背会了”哦！',
    '点“朗读”按钮，我会陪你一起读～',
    '点任意一句诗，就能从那一句开始读～',
  ];

  // ---------- 小工具 ----------
  function rnd(seed) {
    let s = seed % 233280;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  function grad(c1, c2) {
    return `<defs><linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="360" height="150" fill="url(#scSky)"/>`;
  }
  function sun(x, y, r, c, halo) {
    return `<circle cx="${x}" cy="${y}" r="${r + 14}" fill="${c}" opacity=".16" class="sc-pulse"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#fff" opacity=".22"/>${halo ? `<circle cx="${x}" cy="${y}" r="${r + 24}" fill="none" stroke="${c}" stroke-width="1.4" opacity=".25" class="sc-pulse"/>` : ''}`;
  }
  function moon(x, y, r) {
    return `<circle cx="${x}" cy="${y}" r="${r + 16}" fill="#fff6cc" opacity=".16" class="sc-pulse"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff4c9"/><circle cx="${x - r * 0.32}" cy="${y - r * 0.25}" r="${r * 0.2}" fill="#efe0ab" opacity=".75"/><circle cx="${x + r * 0.34}" cy="${y + r * 0.18}" r="${r * 0.14}" fill="#efe0ab" opacity=".6"/><circle cx="${x + r * 0.05}" cy="${y + r * 0.4}" r="${r * 0.1}" fill="#efe0ab" opacity=".55"/>`;
  }
  function cloud(y, opts) {
    const o = opts || {};
    const s = o.s || 1;
    const c = o.color || '#ffffff';
    const op = o.opacity != null ? o.opacity : 0.85;
    return `<g transform="translate(0 ${y})"><g class="sc-cloud" style="--dur:${o.dur || 46}s;--delay:${o.delay || 0}s" opacity="${op}">
      <ellipse cx="0" cy="0" rx="${22 * s}" ry="${8 * s}" fill="${c}"/>
      <ellipse cx="${15 * s}" cy="${-6 * s}" rx="${14 * s}" ry="${9 * s}" fill="${c}"/>
      <ellipse cx="${-14 * s}" cy="${1 * s}" rx="${12 * s}" ry="${6 * s}" fill="${c}"/>
    </g></g>`;
  }
  function stars(seed, n, color) {
    const r = rnd(seed);
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = (10 + r() * 340).toFixed(1);
      const y = (6 + r() * 78).toFixed(1);
      const rad = (0.6 + r() * 1.1).toFixed(2);
      const d = (-r() * 3).toFixed(2);
      out += `<circle class="sc-star" cx="${x}" cy="${y}" r="${rad}" fill="${color || '#fff8dc'}" style="--delay:${d}s"/>`;
    }
    return out;
  }
  function fallers(kind, count, palette, seed) {
    const r = rnd(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = (8 + r() * 344).toFixed(1);
      const delay = (-r() * 9).toFixed(2);
      const dur = (5.5 + r() * 5).toFixed(2);
      const dx = ((r() - 0.5) * 44).toFixed(0);
      const rot = Math.round((r() > 0.5 ? 1 : -1) * (160 + r() * 320));
      const col = palette[i % palette.length];
      if (kind === 'snow') {
        const rad = (1.4 + r() * 1.8).toFixed(1);
        out += `<circle class="sc-fall" cx="${x}" cy="-4" r="${rad}" fill="${col}" style="--dx:${dx}px;--rot:${rot}deg;--dur:${dur}s;--delay:${delay}s;--o:.9"/>`;
      } else {
        const w = (3.2 + r() * 2.4).toFixed(1);
        const h = (4.6 + r() * 3).toFixed(1);
        out += `<rect class="sc-fall" x="${x}" y="-6" width="${w}" height="${h}" rx="${(w * 0.55).toFixed(1)}" fill="${col}" style="--dx:${dx}px;--rot:${rot}deg;--dur:${dur}s;--delay:${delay}s;--o:.92"/>`;
      }
    }
    return out;
  }
  function rain(count, seed) {
    const r = rnd(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = (r() * 390).toFixed(0);
      const len = (8 + r() * 10).toFixed(0);
      const dur = (0.65 + r() * 0.6).toFixed(2);
      const delay = (-r() * 1.5).toFixed(2);
      out += `<line class="sc-rain" x1="${x}" y1="0" x2="${Number(x) - 8}" y2="${len}" stroke="#ffffff" stroke-opacity=".6" stroke-width="1.2" stroke-linecap="round" style="--dur:${dur}s;--delay:${delay}s"/>`;
    }
    return out;
  }
  function birds(x, y, n, color, seed) {
    const r = rnd(seed || 3);
    let out = '';
    for (let i = 0; i < n; i++) {
      const bx = x + i * 15 + r() * 8;
      const by = y + (i % 2) * 7 - r() * 5;
      const dur = (11 + i * 2.5).toFixed(1);
      out += `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})"><path class="sc-bird" d="M0 0 q4 -4.5 8 0 q4 -4.5 8 0" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" style="--dur:${dur}s;--delay:-${(i * 2.4).toFixed(1)}s"/></g>`;
    }
    return out;
  }
  function waves(y, color, seed, n) {
    const r = rnd(seed || 5);
    let out = '';
    for (let i = 0; i < (n || 4); i++) {
      const yy = y + i * 9 + r() * 3;
      const d = `M${(-20 + r() * 20).toFixed(0)} ${yy.toFixed(0)} q18 -4 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0`;
      out += `<path class="sc-wave" d="${d}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" opacity=".7" style="--dur:${(4 + r() * 3).toFixed(1)}s;--delay:-${(r() * 4).toFixed(1)}s"/>`;
    }
    return out;
  }
  function smoke(x, y, scale) {
    const s = scale || 1;
    return `<g transform="translate(${x} ${y})"><g class="sc-smoke">
      <circle cx="0" cy="0" r="${5 * s}" fill="#ffffff" opacity=".75"/>
      <circle cx="${4 * s}" cy="${-7 * s}" r="${6 * s}" fill="#ffffff" opacity=".62"/>
      <circle cx="${-2 * s}" cy="${-14 * s}" r="${5 * s}" fill="#ffffff" opacity=".45"/>
    </g></g>`;
  }
  function tree(x, y, trunk, leaves, seed) {
    const r = rnd(seed || 9);
    let blob = '';
    const pts = [[0, -34, 17], [-14, -24, 13], [14, -25, 14], [-4, -46, 12], [12, -40, 11], [-18, -36, 9]];
    pts.forEach((p, i) => { blob += `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${leaves[i % leaves.length]}"/>`; });
    return `<g transform="translate(${x} ${y})"><path d="M-5 0 Q-3 -20 -2 -38 L4 -38 Q4 -20 7 0 Z" fill="${trunk}"/><path d="M0 -34 L-13 -46 M2 -34 L14 -46" stroke="${trunk}" stroke-width="3" stroke-linecap="round"/>${blob}</g>`;
  }

  // ---------- 18 个意境场景 ----------
  const SCENES = {
    moon() {
      return grad('#1b2747', '#4a5c86') + stars(11, 26) + moon(292, 34, 19) +
        cloud(42, { s: 1.1, color: '#c7d3ee', opacity: 0.5, dur: 60, delay: -22 }) +
        cloud(64, { s: 0.8, color: '#b7c5e4', opacity: 0.4, dur: 50, delay: -38 }) +
        `<path d="M0 116 Q60 84 122 104 T250 94 T360 108 V150 H0 Z" fill="#2b3b60"/>` +
        `<path d="M0 128 Q80 104 160 118 T320 112 T360 120 V150 H0 Z" fill="#1f2c4b"/>` +
        `<path d="M286 122 L292 96 L298 122 Z" fill="#16203a"/><circle cx="292" cy="92" r="9" fill="#16203a"/><circle cx="288" cy="95" r="6" fill="#16203a"/>` +
        `<ellipse cx="250" cy="128" rx="46" ry="8" fill="#8fa3d6" opacity=".16"/><ellipse cx="258" cy="126" rx="24" ry="4" fill="#fff1c2" opacity=".28"/>` +
        `<circle class="sc-firefly" cx="190" cy="98" r="1.8" fill="#fff0a8" style="--delay:0s"/><circle class="sc-firefly" cx="228" cy="86" r="1.5" fill="#fff0a8" style="--delay:-1.3s"/><circle class="sc-firefly" cx="320" cy="104" r="1.6" fill="#fff0a8" style="--delay:-2.1s"/>`;
    },
    snow() {
      return grad('#e6eef3', '#fbfdff') +
        cloud(34, { s: 1.1, color: '#ffffff', opacity: 0.9, dur: 70, delay: -30 }) +
        `<path d="M0 112 Q70 80 140 100 T290 92 T360 104 V150 H0 Z" fill="#d3dfe8"/>` +
        `<path d="M0 124 Q90 108 180 118 T360 112 V150 H0 Z" fill="#ffffff"/>` +
        tree(296, 118, '#6b4a3a', ['#ffffff', '#ffffff', '#f3dcdc', '#ffffff'], 4) +
        `<g transform="translate(268 112)"><circle cx="0" cy="-2" r="4" fill="#d9554f"/><circle cx="8" cy="-8" r="4.6" fill="#e0605a"/><circle cx="-7" cy="-9" r="4.2" fill="#d9554f"/><circle cx="0" cy="-14" r="4" fill="#e0605a"/><circle cx="0" cy="-8" r="1.8" fill="#ffd76a"/><circle cx="8" cy="-8" r="1.5" fill="#ffd76a"/></g>` +
        `<path d="M298 118 Q294 88 300 60 M300 74 L284 62 M300 66 L316 54" fill="none" stroke="#6b4a3a" stroke-width="3" stroke-linecap="round"/>` +
        `<g transform="translate(284 62)"><circle r="4.2" fill="#d9554f"/><circle r="1.5" fill="#ffd76a"/></g><g transform="translate(316 54)"><circle r="4.6" fill="#e0605a"/><circle r="1.6" fill="#ffd76a"/></g>` +
        fallers('snow', 28, ['#ffffff', '#f4f9ff'], 21);
    },
    spring() {
      return grad('#ffefd0', '#ffe1d4') + sun(300, 32, 15, '#f6b24a') +
        cloud(38, { s: 1, color: '#ffffff', opacity: 0.9, dur: 58, delay: -14 }) +
        `<path d="M0 106 Q70 70 140 94 T270 84 T360 100 V150 H0 Z" fill="#b4d8a0"/>` +
        `<path d="M0 122 Q90 102 180 114 T360 108 V150 H0 Z" fill="#9ccf86"/>` +
        tree(294, 116, '#7a5238', ['#f7a8bd', '#fbc4d2', '#ffd9e2', '#f28ca6'], 7) +
        `<path d="M300 116 Q298 90 302 66" stroke="#7a5238" stroke-width="4" fill="none" stroke-linecap="round"/>` +
        `<g fill="#ffd27a"><circle cx="150" cy="122" r="2.4"/><circle cx="168" cy="130" r="2.2"/><circle cx="204" cy="126" r="2.4"/></g>` +
        birds(150, 44, 3, '#7a6a5a', 2) +
        fallers('petal', 16, ['#f7a8bd', '#fbc4d2', '#ffd9e2'], 31);
    },
    lotus() {
      return grad('#dff1ee', '#f5f9ec') + sun(298, 30, 14, '#f4c04a') +
        cloud(34, { s: 0.9, color: '#ffffff', opacity: 0.85, dur: 64, delay: -28 }) +
        `<path d="M0 92 Q80 70 160 84 T320 76 T360 88 V150 H0 Z" fill="#b7d9cb"/>` +
        `<rect x="0" y="96" width="360" height="54" fill="#8ecdd0"/>` +
        waves(102, '#ffffff', 8, 4) +
        `<g fill="#5aa978"><ellipse cx="150" cy="112" rx="30" ry="9"/><ellipse cx="214" cy="126" rx="34" ry="10"/><ellipse cx="286" cy="110" rx="28" ry="8.5"/><ellipse cx="330" cy="128" rx="26" ry="8"/></g>` +
        `<g fill="#6fb98a"><ellipse cx="166" cy="122" rx="22" ry="7"/><ellipse cx="250" cy="104" rx="20" ry="6.5"/></g>` +
        `<g transform="translate(246 100)"><path d="M0 0 Q-12 -10 -8 -22 Q-2 -14 0 -8 Q2 -16 8 -22 Q12 -10 0 0 Z" fill="#f48fb0"/><path d="M0 0 Q-16 -4 -18 -16 Q-8 -12 -4 -6 Q-4 -14 0 -20 Q4 -14 4 -6 Q8 -12 18 -16 Q16 -4 0 0 Z" fill="#f9b3c9" opacity=".9"/><circle cy="-6" r="3.2" fill="#ffd76a"/></g>` +
        `<g transform="translate(322 122)"><path d="M0 0 Q-6 -14 0 -24 Q6 -14 0 0 Z" fill="#f48fb0"/><circle cy="-10" r="2.2" fill="#ffd76a"/></g>` +
        `<g transform="translate(196 72)"><g class="sc-dragonfly"><ellipse cx="0" cy="0" rx="5" ry="1.6" fill="#3f7f9c"/><ellipse cx="-4" cy="-3" rx="6" ry="2" fill="#bfe6f2" opacity=".85"/><ellipse cx="4" cy="-3" rx="6" ry="2" fill="#bfe6f2" opacity=".85"/></g></g>` +
        `<rect x="180" y="84" width="2" height="22" fill="#5a8a4a"/><ellipse cx="181" cy="82" rx="3.4" ry="5" fill="#8a5a3a"/>`;
    },
    mountain() {
      return grad('#dbeef4', '#fbf4e2') + sun(302, 32, 14, '#f4c04a') +
        cloud(44, { s: 1.1, color: '#ffffff', opacity: 0.9, dur: 60, delay: -20 }) +
        cloud(72, { s: 0.8, color: '#ffffff', opacity: 0.75, dur: 48, delay: -34 }) +
        `<path d="M0 116 L66 60 L118 96 L172 48 L238 104 L292 68 L360 112 V150 H0 Z" fill="#b3cbc6"/>` +
        `<path d="M0 130 L88 84 L150 112 L214 74 L282 120 L332 92 L360 108 V150 H0 Z" fill="#8fb0a8"/>` +
        `<g fill="#ffffff" opacity=".62"><ellipse cx="120" cy="98" rx="46" ry="7"/><ellipse cx="232" cy="96" rx="54" ry="7"/><ellipse cx="312" cy="104" rx="36" ry="6"/></g>` +
        `<path d="M0 138 Q90 116 180 128 T360 122 V150 H0 Z" fill="#6e968d"/>` +
        `<g fill="#4f7a70"><path d="M132 112 L137 98 L142 112 Z"/><path d="M142 114 L148 97 L154 114 Z"/><path d="M268 110 L273 96 L278 110 Z"/></g>` +
        birds(150, 36, 3, '#5d6f6c', 6);
    },
    river() {
      return grad('#dceef2', '#fbf2de') + sun(306, 30, 14, '#f2b24a') +
        cloud(36, { s: 1, color: '#ffffff', opacity: 0.9, dur: 56, delay: -16 }) +
        `<path d="M0 100 Q80 72 160 90 T320 82 T360 94 V112 H0 Z" fill="#adc9be"/>` +
        `<rect x="0" y="100" width="360" height="50" fill="#7fc3d2"/>` +
        waves(106, '#ffffff', 12, 4) +
        `<g transform="translate(206 104)"><path d="M-26 12 Q0 24 28 12 L21 4 H-19 Z" fill="#7a5a3e"/><rect x="-1" y="-22" width="2.4" height="28" fill="#6b4a30"/><path d="M1 -22 L22 6 L1 6 Z" fill="#fff6e2"/><path d="M1 -14 L14 6 L1 6 Z" fill="#e8b06a" opacity=".85"/></g>` +
        `<g transform="translate(322 92)"><path d="M-20 0 Q0 -12 20 0 Q12 -3 8 0 Q0 -5 -8 0 Q-12 -3 -20 0 Z" fill="#b0503c"/><rect x="-5" y="0" width="3" height="12" fill="#8a412f"/><rect x="3" y="0" width="3" height="12" fill="#8a412f"/><rect x="-9" y="12" width="18" height="3" fill="#8a412f"/></g>` +
        birds(150, 34, 3, '#6a7a7a', 5);
    },
    sea() {
      return grad('#cfe8f0', '#f3f7ee') + sun(298, 30, 15, '#f4b64a') +
        cloud(36, { s: 1.1, color: '#ffffff', opacity: 0.9, dur: 54, delay: -18 }) +
        `<rect x="0" y="88" width="360" height="62" fill="#4e97b6"/>` +
        `<path class="sc-wave" d="M-14 100 Q16 90 46 100 T106 100 T166 100 T226 100 T286 100 T346 100 T374 100 V150 H-14 Z" fill="#5fa8c6" style="--dur:6s"/>` +
        `<path class="sc-wave" d="M-14 116 Q16 106 46 116 T106 116 T166 116 T226 116 T286 116 T346 116 T374 116 V150 H-14 Z" fill="#6fb2cc" style="--dur:4.4s;--delay:-2s"/>` +
        waves(124, '#ffffff', 15, 3) +
        `<path d="M292 150 L300 96 L318 84 L342 86 L360 98 V150 Z" fill="#6c7f7e"/><path d="M304 150 L312 100 L338 96 L360 108 V150 Z" fill="#5a6c6c"/>` +
        `<path d="M314 88 L318 68 M318 74 L308 64 M318 72 L328 62" stroke="#4a5c5c" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
        `<g fill="#ffffff" opacity=".8"><circle cx="70" cy="106" r="2"/><circle cx="96" cy="104" r="1.6"/><circle cx="130" cy="112" r="2.2"/><circle cx="170" cy="100" r="1.6"/><circle cx="250" cy="108" r="2"/></g>` +
        birds(140, 32, 4, '#4a6570', 8);
    },
    frontier() {
      return grad('#f9d8a0', '#f0b072') + sun(294, 44, 20, '#ef7b3c', true) +
        cloud(30, { s: 0.9, color: '#fff0d0', opacity: 0.7, dur: 66, delay: -24 }) +
        `<path d="M0 104 Q70 78 150 94 T290 86 T360 98 V150 H0 Z" fill="#e0ac68"/>` +
        `<path d="M0 124 Q80 102 170 116 T340 108 T360 114 V150 H0 Z" fill="#cf9752"/>` +
        `<path d="M0 142 Q100 124 190 136 T360 130 V150 H0 Z" fill="#c28c4a"/>` +
        `<g transform="translate(312 112)"><path d="M-16 0 L-10 -34 H10 L16 0 Z" fill="#8f6238"/><rect x="-14" y="-38" width="7" height="7" fill="#8f6238"/><rect x="-4" y="-38" width="7" height="7" fill="#8f6238"/><rect x="7" y="-38" width="7" height="7" fill="#8f6238"/><rect x="-3" y="-20" width="6" height="9" fill="#6b4526"/></g>` +
        smoke(312, 72, 1) +
        `<g fill="#7a5a3a"><ellipse cx="120" cy="132" rx="8" ry="2.4"/><ellipse cx="232" cy="140" rx="9" ry="2.4"/><ellipse cx="160" cy="120" rx="6" ry="2"/></g>` +
        birds(150, 42, 4, '#7a5a3a', 12);
    },
    hero() {
      return grad('#ffe2ac', '#ffc18c') +
        `<g transform="translate(296 50)"><g class="sc-rays"><g fill="#ef6b3c" opacity=".28"><path d="M0 -44 L5 -30 L-5 -30 Z"/><path d="M0 44 L5 30 L-5 30 Z"/><path d="M-44 0 L-30 -5 L-30 5 Z"/><path d="M44 0 L30 -5 L30 5 Z"/><path d="M-31 -31 L-19 -24 L-24 -19 Z"/><path d="M31 -31 L19 -24 L24 -19 Z"/><path d="M-31 31 L-19 24 L-24 19 Z"/><path d="M31 31 L19 24 L24 19 Z"/></g></g></g>` +
        sun(296, 50, 24, '#e8562f') +
        cloud(34, { s: 0.9, color: '#fff2d8', opacity: 0.8, dur: 58, delay: -20 }) +
        `<path d="M0 110 L70 62 L130 94 L190 56 L256 100 L310 70 L360 104 V150 H0 Z" fill="#8a6450"/>` +
        `<path d="M0 128 Q90 102 180 116 T360 108 V150 H0 Z" fill="#5c4136"/>` +
        `<path d="M150 96 Q190 78 232 92 T310 86" fill="none" stroke="#9a7a60" stroke-width="6" stroke-linecap="round"/>` +
        `<g fill="#9a7a60"><rect x="168" y="80" width="7" height="9"/><rect x="182" y="77" width="7" height="9"/><rect x="198" y="76" width="7" height="9"/><rect x="214" y="78" width="7" height="9"/><rect x="230" y="80" width="7" height="9"/><rect x="246" y="81" width="7" height="9"/><rect x="262" y="80" width="7" height="9"/></g>` +
        `<g transform="translate(272 82)"><rect x="-4" y="-18" width="8" height="20" fill="#9a7a60"/><path d="M-5 -18 L0 -26 L5 -18 Z" fill="#8a6450"/><path d="M4 -24 l16 3 l-16 5 Z" fill="#d93a2e" class="sc-flag"/></g>` +
        `<g transform="translate(120 98)"><line x1="0" y1="0" x2="0" y2="-22" stroke="#6b4a30" stroke-width="2.4"/><path d="M1 -22 l15 3 l-15 5 Z" fill="#d93a2e" class="sc-flag"/></g>` +
        birds(160, 34, 3, '#7a5a48', 14);
    },
    autumn() {
      return grad('#fbe3c4', '#f5c795') + sun(300, 46, 18, '#f08a4b') +
        cloud(34, { s: 1, color: '#fff3e0', opacity: 0.8, dur: 62, delay: -26 }) +
        `<path d="M0 108 Q70 76 140 98 T280 88 T360 102 V150 H0 Z" fill="#d39a66"/>` +
        `<path d="M0 126 Q90 104 180 118 T360 110 V150 H0 Z" fill="#b97c4b"/>` +
        `<path d="M0 142 Q100 124 190 136 T360 130 V150 H0 Z" fill="#d9a160"/>` +
        tree(296, 116, '#7a5238', ['#e8833f', '#f2a541', '#d75b3f', '#f2c14e'], 11) +
        `<path d="M40 130 Q120 120 200 134" fill="none" stroke="#f0d2a2" stroke-width="6" stroke-linecap="round" opacity=".7"/>` +
        birds(160, 38, 4, '#7a5a48', 16) +
        fallers('petal', 20, ['#e8833f', '#d75b3f', '#f2c14e', '#c9502f'], 41);
    },
    farm() {
      return grad('#e4f2e0', '#faf4da') + sun(302, 32, 15, '#f4b64a') +
        cloud(36, { s: 1, color: '#ffffff', opacity: 0.9, dur: 58, delay: -18 }) +
        `<path d="M0 96 Q80 70 160 88 T320 80 T360 92 V104 H0 Z" fill="#a9cf9c"/>` +
        `<rect x="0" y="100" width="360" height="16" fill="#cfe3a2"/><rect x="0" y="116" width="360" height="34" fill="#b7d98c"/>` +
        `<g stroke="#a3c97a" stroke-width="2" opacity=".7"><line x1="30" y1="122" x2="30" y2="136"/><line x1="66" y1="124" x2="66" y2="144"/><line x1="110" y1="122" x2="110" y2="138"/><line x1="150" y1="126" x2="150" y2="146"/><line x1="200" y1="122" x2="200" y2="138"/><line x1="250" y1="126" x2="250" y2="146"/><line x1="330" y1="124" x2="330" y2="142"/></g>` +
        `<g transform="translate(286 104)"><rect x="-28" y="-22" width="56" height="24" fill="#fff3dc"/><path d="M-34 -22 Q0 -42 34 -22 Q18 -26 0 -22 Q-18 -26 -34 -22 Z" fill="#8f5a44"/><rect x="-6" y="-12" width="12" height="14" fill="#7a4f3a"/><rect x="10" y="-16" width="11" height="10" fill="#ffd27a"/><rect x="-22" y="-16" width="10" height="9" fill="#ffd27a"/><rect x="18" y="-38" width="6" height="12" fill="#8f5a44"/></g>` +
        smoke(313, 66, 0.8) +
        tree(332, 104, '#7a5238', ['#8fc47a', '#a8d68e', '#79b568'], 13) +
        `<g transform="translate(196 44)"><g class="sc-kite"><path d="M0 -14 L11 0 L0 14 L-11 0 Z" fill="#e85f4a"/><path d="M0 -14 V14 M-11 0 H11" stroke="#fff3dc" stroke-width="1.2"/><path d="M0 14 q4 8 -2 14 q6 4 2 12" fill="none" stroke="#e85f4a" stroke-width="1.6"/></g></g>` +
        birds(130, 40, 2, '#7a6a5a', 18);
    },
    study() {
      return `<rect width="360" height="150" fill="#f6ead3"/>` +
        `<rect x="0" y="118" width="360" height="32" fill="#e6d3b0"/>` +
        `<g transform="translate(224 12)"><rect width="112" height="74" rx="4" fill="#8a5a3e"/><rect x="5" y="5" width="102" height="64" fill="#26406b"/><circle cx="84" cy="28" r="11" fill="#fff4c9"/><circle cx="80" cy="25" r="2.4" fill="#efe0ab" opacity=".7"/>` +
        `<g stroke="#3d6a5a" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M26 69 Q30 46 24 22"/><path d="M24 44 L12 34 M25 36 L37 28"/><path d="M40 69 Q44 52 40 34"/></g>` +
        `<g fill="#5d8a6a"><ellipse cx="12" cy="34" rx="8" ry="2.6" transform="rotate(-28 12 34)"/><ellipse cx="37" cy="28" rx="8" ry="2.6" transform="rotate(24 37 28)"/></g>` +
        `<g fill="#8a5a3e"><rect x="33" y="0" width="4" height="68"/><rect x="70" y="0" width="4" height="68"/><rect x="0" y="32" width="112" height="4"/></g></g>` +
        `<rect x="110" y="112" width="250" height="10" rx="4" fill="#9a6a48"/><rect x="124" y="122" width="8" height="28" fill="#8a5a3e"/><rect x="336" y="122" width="8" height="28" fill="#8a5a3e"/>` +
        `<g transform="translate(160 110)"><path d="M-22 -2 Q-10 -8 0 -2 L0 14 Q-10 8 -22 14 Z" fill="#fffaf0" stroke="#b9975f" stroke-width="1.4"/><path d="M0 -2 Q10 -8 22 -2 L22 14 Q10 8 0 14 Z" fill="#fdf0d2" stroke="#b9975f" stroke-width="1.4"/><g stroke="#c9b48e" stroke-width="1.2"><line x1="-17" y1="2" x2="-5" y2="0"/><line x1="-17" y1="6" x2="-5" y2="4"/><line x1="5" y1="0" x2="17" y2="2"/><line x1="5" y1="4" x2="17" y2="6"/></g></g>` +
        `<g transform="translate(238 110)"><rect x="-4" y="-6" width="8" height="8" rx="2" fill="#5a7a8a"/><line x1="0" y1="-6" x2="-2" y2="-28" stroke="#7a5238" stroke-width="2.6" stroke-linecap="round"/><path d="M-2 -28 q-4 -6 0 -10 q4 4 0 10 Z" fill="#2f2a26"/></g>` +
        `<g transform="translate(306 110)"><rect x="-6" y="-14" width="12" height="16" rx="3" fill="#c9443a"/><rect x="-5" y="-16" width="10" height="3" rx="1" fill="#f0c14b"/><line x1="0" y1="-16" x2="0" y2="-24" stroke="#5a3b2a" stroke-width="1.4"/><g transform="translate(0 -28)"><g class="sc-flame"><ellipse cx="0" cy="0" rx="4" ry="7" fill="#ffb43a"/><ellipse cx="0" cy="2" rx="2.2" ry="4" fill="#fff2c0"/></g></g><circle cx="0" cy="-26" r="22" fill="#ffd27a" opacity=".18" class="sc-pulse"/></g>` +
        `<ellipse cx="300" cy="112" rx="60" ry="20" fill="#ffd27a" opacity=".12"/>`;
    },
    classic() {
      return `<rect width="360" height="150" fill="#f4e8cd"/>` +
        `<path d="M0 122 Q80 96 160 112 T320 104 T360 114 V150 H0 Z" fill="#e8d5ad" opacity=".8"/>` +
        `<g fill="#e9dcc0"><ellipse cx="60" cy="30" rx="30" ry="9"/><ellipse cx="76" cy="23" rx="18" ry="10"/><ellipse cx="44" cy="26" rx="16" ry="8"/></g>` +
        `<g transform="translate(150 26)">` +
        `<rect x="-8" y="0" width="12" height="86" rx="5" fill="#b8945a"/><rect x="-6" y="4" width="8" height="78" rx="3" fill="#e6c88e"/>` +
        `<rect x="10" y="-2" width="14" height="88" rx="4" fill="#c9a468"/><rect x="12" y="2" width="10" height="80" fill="#efd8a8"/>` +
        `<rect x="30" y="0" width="14" height="86" rx="4" fill="#c9a468"/><rect x="32" y="4" width="10" height="78" fill="#efd8a8"/>` +
        `<rect x="50" y="-2" width="14" height="88" rx="4" fill="#c9a468"/><rect x="52" y="2" width="10" height="80" fill="#efd8a8"/>` +
        `<rect x="70" y="0" width="14" height="86" rx="4" fill="#c9a468"/><rect x="72" y="4" width="10" height="78" fill="#efd8a8"/>` +
        `<rect x="90" y="-2" width="14" height="88" rx="4" fill="#c9a468"/><rect x="92" y="2" width="10" height="80" fill="#efd8a8"/>` +
        `<rect x="110" y="0" width="14" height="86" rx="4" fill="#c9a468"/><rect x="112" y="4" width="10" height="78" fill="#efd8a8"/>` +
        `<rect x="130" y="-2" width="14" height="88" rx="4" fill="#c9a468"/><rect x="132" y="2" width="10" height="80" fill="#efd8a8"/>` +
        `<rect x="150" y="0" width="14" height="86" rx="4" fill="#c9a468"/><rect x="152" y="4" width="10" height="78" fill="#efd8a8"/>` +
        `<rect x="170" y="-2" width="14" height="88" rx="4" fill="#c9a468"/><rect x="172" y="2" width="10" height="80" fill="#efd8a8"/>` +
        `<g stroke="#6b5236" stroke-width="1.5" stroke-linecap="round" opacity=".72"><line x1="16" y1="16" x2="16" y2="30"/><line x1="17" y1="18" x2="21" y2="18"/><line x1="17" y1="23" x2="20" y2="23"/><line x1="36" y1="14" x2="36" y2="32"/><line x1="37" y1="16" x2="41" y2="16"/><line x1="56" y1="18" x2="56" y2="34"/><line x1="57" y1="20" x2="61" y2="20"/><line x1="76" y1="14" x2="76" y2="30"/><line x1="96" y1="18" x2="96" y2="36"/><line x1="97" y1="20" x2="101" y2="20"/><line x1="116" y1="14" x2="116" y2="30"/><line x1="136" y1="18" x2="136" y2="34"/><line x1="156" y1="14" x2="156" y2="32"/><line x1="176" y1="18" x2="176" y2="30"/></g>` +
        `</g>` +
        `<g transform="translate(320 100)"><rect x="-6" y="0" width="12" height="36" rx="4" fill="#7a5238"/><path d="M0 0 L0 -18" stroke="#b8945a" stroke-width="4" stroke-linecap="round"/><path d="M0 -18 q-5 -8 0 -14 q5 6 0 14 Z" fill="#2f2a26"/></g>` +
        `<g transform="translate(128 126)"><ellipse cx="0" cy="0" rx="16" ry="6" fill="#3a3530"/><ellipse cx="0" cy="-1" rx="11" ry="3.6" fill="#57504a"/></g>` +
        `<g transform="translate(300 40) rotate(8)"><rect x="-12" y="-12" width="24" height="24" rx="3" fill="#c9443a"/><text x="0" y="5" text-anchor="middle" font-size="14" font-family="KaiTi,serif" fill="#fff6e8">文</text></g>` +
        `<circle class="sc-firefly" cx="250" cy="112" r="1.8" fill="#fff0a8" style="--delay:0s"/><circle class="sc-firefly" cx="212" cy="120" r="1.5" fill="#fff0a8" style="--delay:-1.6s"/>`;
    },
    festival() {
      return grad('#262446', '#4b3a62') + stars(19, 24) +
        `<g transform="translate(116 34)"><g class="sc-firework" style="--delay:0s"><g stroke="#ffd166" stroke-width="1.8" stroke-linecap="round"><line x1="0" y1="-16" x2="0" y2="-26"/><line x1="12" y1="-11" x2="19" y2="-18"/><line x1="16" y1="0" x2="26" y2="0"/><line x1="12" y1="11" x2="19" y2="18"/><line x1="0" y1="16" x2="0" y2="26"/><line x1="-12" y1="11" x2="-19" y2="18"/><line x1="-16" y1="0" x2="-26" y2="0"/><line x1="-12" y1="-11" x2="-19" y2="-18"/></g><circle r="3" fill="#fff3c0"/></g></g>` +
        `<g transform="translate(216 24)"><g class="sc-firework" style="--delay:-1.2s"><g stroke="#ff8f7a" stroke-width="1.8" stroke-linecap="round"><line x1="0" y1="-14" x2="0" y2="-24"/><line x1="10" y1="-10" x2="17" y2="-17"/><line x1="14" y1="0" x2="24" y2="0"/><line x1="10" y1="10" x2="17" y2="17"/><line x1="0" y1="14" x2="0" y2="24"/><line x1="-10" y1="10" x2="-17" y2="17"/><line x1="-14" y1="0" x2="-24" y2="0"/><line x1="-10" y1="-10" x2="-17" y2="-17"/></g><circle r="3" fill="#ffe0d8"/></g></g>` +
        `<g transform="translate(318 40)"><g class="sc-firework" style="--delay:-2.4s"><g stroke="#8fdcff" stroke-width="1.8" stroke-linecap="round"><line x1="0" y1="-14" x2="0" y2="-24"/><line x1="10" y1="-10" x2="17" y2="-17"/><line x1="14" y1="0" x2="24" y2="0"/><line x1="10" y1="10" x2="17" y2="17"/><line x1="0" y1="14" x2="0" y2="24"/><line x1="-10" y1="10" x2="-17" y2="17"/><line x1="-14" y1="0" x2="-24" y2="0"/><line x1="-10" y1="-10" x2="-17" y2="-17"/></g><circle r="3" fill="#dff6ff"/></g></g>` +
        `<g transform="translate(150 0)"><g class="sc-sway" style="--delay:0s"><line x1="0" y1="0" x2="0" y2="22" stroke="#f0c14b" stroke-width="1.4"/><ellipse cx="0" cy="34" rx="11" ry="13" fill="#d93a2e"/><rect x="-6" y="20" width="12" height="4" rx="1.5" fill="#f0c14b"/><rect x="-6" y="44" width="12" height="4" rx="1.5" fill="#f0c14b"/><line x1="0" y1="48" x2="0" y2="60" stroke="#f0c14b" stroke-width="1.8"/><text x="0" y="39" text-anchor="middle" font-size="12" fill="#ffe8a8" font-family="KaiTi,serif">福</text></g></g>` +
        `<g transform="translate(210 0)"><g class="sc-sway" style="--delay:-1.4s"><line x1="0" y1="0" x2="0" y2="14" stroke="#f0c14b" stroke-width="1.4"/><ellipse cx="0" cy="26" rx="10" ry="12" fill="#e8483a"/><rect x="-5.5" y="13" width="11" height="4" rx="1.5" fill="#f0c14b"/><rect x="-5.5" y="35" width="11" height="4" rx="1.5" fill="#f0c14b"/><line x1="0" y1="39" x2="0" y2="50" stroke="#f0c14b" stroke-width="1.8"/></g></g>` +
        `<g transform="translate(330 0)"><g class="sc-sway" style="--delay:-0.7s"><line x1="0" y1="0" x2="0" y2="18" stroke="#f0c14b" stroke-width="1.4"/><ellipse cx="0" cy="30" rx="10" ry="12" fill="#d93a2e"/><rect x="-5.5" y="17" width="11" height="4" rx="1.5" fill="#f0c14b"/><rect x="-5.5" y="39" width="11" height="4" rx="1.5" fill="#f0c14b"/><line x1="0" y1="43" x2="0" y2="54" stroke="#f0c14b" stroke-width="1.8"/></g></g>` +
        `<path d="M0 122 L34 106 L70 118 L112 100 L150 118 L196 102 L240 120 L288 104 L330 120 L360 110 V150 H0 Z" fill="#1f1e38"/>` +
        `<g fill="#ffd27a" opacity=".9"><rect x="40" y="118" width="6" height="8"/><rect x="120" y="114" width="6" height="8"/><rect x="206" y="116" width="6" height="8"/><rect x="298" y="116" width="6" height="8"/></g>`;
    },
    rain() {
      return grad('#cfdee2', '#e9efec') +
        cloud(30, { s: 1.2, color: '#b9c8cb', opacity: 0.85, dur: 70, delay: -30 }) +
        `<path d="M0 100 Q70 72 140 90 T260 80 T360 94 V116 H0 Z" fill="#a7bcb5"/>` +
        `<path d="M0 114 Q80 96 170 106 T360 102 V150 H0 Z" fill="#8ea9a1"/>` +
        `<rect x="0" y="112" width="360" height="38" fill="#86b4bd"/>` +
        waves(118, '#ffffff', 22, 3) +
        tree(300, 116, '#5f6f6a', ['#8fb39a', '#a4c4ad', '#7ba48a'], 17) +
        `<g stroke="#7ba48a" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M282 78 q-3 14 1 26"/><path d="M292 74 q-2 16 2 28"/><path d="M308 76 q3 14 -1 26"/><path d="M318 82 q3 12 -1 22"/></g>` +
        `<g transform="translate(214 108)"><path d="M-22 12 Q0 20 22 12 L16 6 H-16 Z" fill="#6f7f6c"/><path d="M-12 6 Q-10 -10 0 -14 Q10 -10 12 6 Z" fill="#c9b98a"/><path d="M-16 -14 H16 L0 -24 Z" fill="#a89a6e"/><circle cx="0" cy="-4" r="3" fill="#f0d2a2"/><line x1="7" y1="-4" x2="20" y2="-16" stroke="#6b5a3a" stroke-width="1.8"/></g>` +
        rain(52, 23);
    },
    bamboo() {
      return grad('#e4f2e4', '#f7f8ec') + sun(304, 30, 13, '#f0d27a') +
        cloud(40, { s: 0.9, color: '#ffffff', opacity: 0.8, dur: 62, delay: -24 }) +
        `<path d="M0 114 Q80 92 160 106 T320 98 T360 108 V150 H0 Z" fill="#b7d3bd"/>` +
        `<g fill="#a8c9ae"><path d="M0 132 Q90 112 180 124 T360 118 V150 H0 Z"/></g>` +
        `<g stroke="#5b9a66" stroke-width="7" stroke-linecap="round" fill="none"><path d="M132 150 Q130 96 134 34"/><path d="M170 150 Q174 100 168 52"/><path d="M206 150 Q204 104 208 66"/><path d="M300 150 Q296 94 302 42"/><path d="M336 150 Q338 104 334 64"/></g>` +
        `<g stroke="#8fc48f" stroke-width="2"><line x1="124" y1="126" x2="140" y2="126"/><line x1="124" y1="98" x2="140" y2="98"/><line x1="126" y1="70" x2="141" y2="70"/><line x1="162" y1="120" x2="179" y2="120"/><line x1="164" y1="92" x2="180" y2="92"/><line x1="164" y1="72" x2="181" y2="72"/><line x1="199" y1="110" x2="215" y2="110"/><line x1="293" y1="112" x2="308" y2="112"/><line x1="292" y1="84" x2="308" y2="84"/><line x1="292" y1="58" x2="308" y2="58"/><line x1="328" y1="122" x2="344" y2="122"/><line x1="329" y1="94" x2="344" y2="94"/></g>` +
        `<g fill="#6fae74"><ellipse cx="118" cy="44" rx="16" ry="4.6" transform="rotate(-24 118 44)"/><ellipse cx="152" cy="36" rx="15" ry="4.4" transform="rotate(22 152 36)"/><ellipse cx="194" cy="58" rx="14" ry="4.2" transform="rotate(-18 194 58)"/><ellipse cx="220" cy="68" rx="13" ry="4" transform="rotate(26 220 68)"/><ellipse cx="320" cy="44" rx="16" ry="4.6" transform="rotate(-22 320 44)"/><ellipse cx="284" cy="58" rx="14" ry="4.2" transform="rotate(20 284 58)"/><ellipse cx="346" cy="76" rx="13" ry="4" transform="rotate(-18 346 76)"/></g>` +
        `<g fill="#8b9b8d"><ellipse cx="140" cy="140" rx="20" ry="8"/><ellipse cx="270" cy="142" rx="26" ry="9"/></g>` +
        birds(180, 34, 2, '#6a8a72', 27);
    },
    home() {
      return grad('#f8e8cf', '#f7d5b0') + moon(300, 30, 12) +
        cloud(38, { s: 0.9, color: '#fff0d8', opacity: 0.75, dur: 64, delay: -26 }) +
        `<path d="M0 106 Q70 80 140 96 T280 86 T360 100 V150 H0 Z" fill="#c9a98a"/>` +
        `<path d="M0 128 Q90 108 180 120 T360 114 V150 H0 Z" fill="#dcb98a"/>` +
        `<g transform="translate(268 112)"><rect x="-46" y="-36" width="92" height="38" fill="#fff1d8"/><path d="M-56 -36 Q0 -62 56 -36 Q30 -42 0 -36 Q-30 -42 -56 -36 Z" fill="#8a5a44"/><rect x="-10" y="-24" width="20" height="26" fill="#7a4f3a"/><circle cx="5" cy="-11" r="1.6" fill="#f0c14b"/><rect x="-34" y="-28" width="18" height="14" fill="#ffd47a" class="sc-pulse"/><rect x="16" y="-28" width="18" height="14" fill="#ffd47a" class="sc-pulse"/><rect x="-38" y="-62" width="10" height="18" fill="#8a5a44"/><path d="M-33 -44 V-24 M-33 -36 H-20 M-20 -44 V-24" stroke="#8a5a44" stroke-width="2.4"/></g>` +
        smoke(232, 50, 0.9) +
        tree(336, 112, '#7a5238', ['#a8c98a', '#8fb877', '#c2d99e'], 23) +
        `<path d="M258 112 Q220 126 190 150" fill="none" stroke="#e8cfa6" stroke-width="10" stroke-linecap="round" opacity=".8"/>` +
        birds(150, 40, 3, '#8a6a5a', 25);
    },
    farewell() {
      return grad('#e4ebf0', '#f7ecda') + sun(296, 36, 15, '#f4b64a') +
        cloud(34, { s: 1, color: '#ffffff', opacity: 0.9, dur: 58, delay: -20 }) +
        `<path d="M0 96 Q70 70 140 88 T270 78 T360 92 V104 H0 Z" fill="#b9c7c4"/>` +
        `<rect x="0" y="102" width="360" height="48" fill="#8fc0c9"/>` +
        waves(108, '#ffffff', 31, 4) +
        `<g transform="translate(186 106)"><path d="M-18 8 Q0 16 18 8 L13 3 H-13 Z" fill="#7a5a3e"/><rect x="-1" y="-14" width="2" height="18" fill="#6b4a30"/><path d="M1 -14 L14 4 L1 4 Z" fill="#fff6e2"/></g>` +
        `<g transform="translate(300 118)"><path d="M-7 0 Q-4 -26 -2 -48 L5 -48 Q5 -26 9 0 Z" fill="#7a5238"/><path d="M2 -46 Q24 -44 34 -28 M2 -44 Q-18 -40 -30 -24" fill="none" stroke="#7a5238" stroke-width="4" stroke-linecap="round"/></g>` +
        `<g class="sc-willow" fill="none" stroke="#7fb07a" stroke-width="2" stroke-linecap="round"><path d="M286 68 q-4 20 -1 44"/><path d="M298 58 q-3 26 1 56"/><path d="M312 62 q3 22 -1 48"/><path d="M326 72 q4 18 0 38"/><path d="M270 78 q-5 14 -2 32"/></g>` +
        `<g fill="#9cc489"><ellipse cx="283" cy="92" rx="3" ry="6" transform="rotate(18 283 92)"/><ellipse cx="299" cy="86" rx="3" ry="6" transform="rotate(-16 299 86)"/><ellipse cx="312" cy="96" rx="3" ry="6" transform="rotate(18 312 96)"/><ellipse cx="326" cy="96" rx="3" ry="6" transform="rotate(-16 326 96)"/></g>` +
        birds(150, 36, 3, '#6a7a7a', 29);
    },
  };

  // ---------- 小书童（卡通人物） ----------
  const ROBE = {
    moon: ['#3f5f94', '#2f4a78', '#5b7db3', '#f0c14b'], snow: ['#b23a2b', '#8f2c20', '#d2574a', '#f0c14b'],
    spring: ['#3f7f66', '#2f6650', '#5c9c82', '#f2b84b'], lotus: ['#3f8f86', '#2f7068', '#63ada3', '#f2b84b'],
    mountain: ['#4f7f6a', '#3a6454', '#6f9e88', '#e8c26a'], river: ['#3f6f94', '#2f5678', '#5f8db3', '#f0c14b'],
    sea: ['#2f6c8f', '#235572', '#4f8cb0', '#f0c14b'], frontier: ['#8f5a2c', '#6f4420', '#b07a45', '#f0c14b'],
    hero: ['#b23a2b', '#8f2c20', '#d2574a', '#f0c14b'], autumn: ['#a8572b', '#86411e', '#c97a45', '#f0c14b'],
    farm: ['#5b8a4e', '#466f3c', '#7ba86c', '#e8b84b'], study: ['#3f7f66', '#2f6650', '#5c9c82', '#e8c26a'],
    classic: ['#7a5a3c', '#5f452c', '#9a7856', '#f0c14b'], festival: ['#b23a2b', '#8f2c20', '#d2574a', '#f0c14b'],
    rain: ['#4f7f8a', '#3a646e', '#6f9ba5', '#e8c26a'], bamboo: ['#3f7f66', '#2f6650', '#5c9c82', '#e8c26a'],
    home: ['#a8523a', '#86402c', '#c97054', '#f0c14b'], farewell: ['#4f7a86', '#3a5f6a', '#6f9aa5', '#e8c26a'],
  };

  function accessory(theme, accent) {
    switch (theme) {
      case 'study':
        return `<g class="mascot-item"><path d="M58 92 Q70 87 80 92 L80 107 Q70 102 58 107 Z" fill="#fffaf0" stroke="#b9975f" stroke-width="1.4"/><path d="M80 92 Q90 87 102 92 L102 107 Q90 102 80 107 Z" fill="#fdf0d2" stroke="#b9975f" stroke-width="1.4"/><path d="M80 92 V107" stroke="#b9975f" stroke-width="1.4"/><g stroke="#c9b48e" stroke-width="1.2" fill="none"><path d="M64 96 Q70 94 76 96"/><path d="M64 100 Q70 98 76 100"/><path d="M84 96 Q90 94 96 96"/><path d="M84 100 Q90 98 96 100"/></g></g>`;
      case 'classic':
        return `<g class="mascot-item"><rect x="82" y="60" width="13" height="44" rx="3" fill="#f5e4c0" stroke="#b08c55" stroke-width="1.4" transform="rotate(12 88 82)"/><rect x="81" y="56" width="15" height="5" rx="2" fill="#9a7444" transform="rotate(12 88 82)"/><rect x="81" y="103" width="15" height="5" rx="2" fill="#9a7444" transform="rotate(12 88 82)"/><g stroke="#8a6a44" stroke-width="1.2" transform="rotate(12 88 82)"><line x1="86" y1="66" x2="86" y2="94"/><line x1="90" y1="68" x2="90" y2="96"/></g></g>`;
      case 'moon':
      case 'festival':
        return `<g class="mascot-item"><line x1="78" y1="96" x2="98" y2="50" stroke="#8a6440" stroke-width="2.6" stroke-linecap="round"/><circle cx="98" cy="58" r="16" fill="#ffd27a" opacity=".22" class="sc-pulse"/><ellipse class="sc-sway" cx="98" cy="60" rx="9" ry="11" fill="#d94b3e" style="--delay:0s"/><rect x="92.5" y="47" width="11" height="4" rx="1.5" fill="#f0c14b"/><rect x="92.5" y="69" width="11" height="4" rx="1.5" fill="#f0c14b"/><line x1="98" y1="73" x2="98" y2="84" stroke="#f0c14b" stroke-width="2"/></g>`;
      case 'rain':
        return `<g class="mascot-item"><line x1="76" y1="97" x2="72" y2="22" stroke="#7a5238" stroke-width="2.8" stroke-linecap="round"/><path d="M20 26 Q68 -4 112 26 Q98 20 85 26 Q71 20 56 26 Q40 20 20 26 Z" fill="#d95d4a" stroke="#b0483a" stroke-width="1.4"/><path d="M56 6 Q50 16 48 24 M72 2 Q68 14 68 24 M86 8 Q86 18 86 24" fill="none" stroke="#f7b0a0" stroke-width="1.2" opacity=".8"/><path d="M112 26 q4 4 3 9" fill="none" stroke="#7a5238" stroke-width="2.4" stroke-linecap="round"/></g>`;
      case 'snow':
        return `<g class="mascot-item"><path d="M80 98 Q94 84 100 58 M92 74 L84 66 M97 66 L106 60" fill="none" stroke="#7a543c" stroke-width="3" stroke-linecap="round"/><g fill="#d9554f"><circle cx="100" cy="56" r="5"/><circle cx="84" cy="66" r="4.2"/><circle cx="106" cy="60" r="4.2"/><circle cx="93" cy="48" r="3.8"/></g><g fill="#ffd76a"><circle cx="100" cy="56" r="1.8"/><circle cx="84" cy="66" r="1.5"/><circle cx="106" cy="60" r="1.5"/><circle cx="93" cy="48" r="1.4"/></g></g>`;
      case 'spring':
        return `<g class="mascot-item"><path d="M80 98 Q94 84 98 58 M91 74 L83 68" fill="none" stroke="#7a543c" stroke-width="3" stroke-linecap="round"/><g fill="#f48fb0"><circle cx="98" cy="56" r="5"/><circle cx="83" cy="68" r="4.2"/><circle cx="104" cy="68" r="4"/><circle cx="92" cy="82" r="3.6"/></g><g fill="#ffd76a"><circle cx="98" cy="56" r="1.8"/><circle cx="83" cy="68" r="1.5"/><circle cx="104" cy="68" r="1.4"/></g></g>`;
      case 'lotus':
        return `<g class="mascot-item"><path d="M80 98 Q90 80 92 62" fill="none" stroke="#4f8a5a" stroke-width="3.4" stroke-linecap="round"/><g transform="translate(94 56) rotate(-18)"><ellipse rx="17" ry="9" fill="#5fae79"/><path d="M-14 0 H14 M-8 -6 L6 6 M8 -6 L-6 6" stroke="#3f8a5a" stroke-width="1.2" opacity=".7"/></g><g transform="translate(74 74)"><path d="M0 0 Q-6 -10 0 -18 Q6 -10 0 0 Z" fill="#f48fb0"/><circle cy="-7" r="2" fill="#ffd76a"/></g></g>`;
      case 'flag':
        return `<g class="mascot-item"><line x1="82" y1="98" x2="82" y2="28" stroke="#6b4a30" stroke-width="3.2" stroke-linecap="round"/><circle cx="82" cy="27" r="3" fill="#f0c14b"/><path class="sc-flag" d="M84 30 Q98 26 108 36 Q98 42 84 42 Z" fill="#d93a2e"/></g>`;
      case 'autumn':
        return `<g class="mascot-item"><path d="M82 98 Q92 86 96 70" fill="none" stroke="#7a543c" stroke-width="3" stroke-linecap="round"/><path d="M96 70 l2 -14 l8 8 l12 -2 l-8 10 l6 10 l-12 -2 l-8 8 l0 -12 z" fill="#d9623a" stroke="#b04a28" stroke-width="1.2"/></g>`;
      case 'farm':
        return `<g class="mascot-item"><g stroke="#c9983a" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M88 98 Q90 78 86 62"/><path d="M94 98 Q98 78 98 60"/><path d="M100 98 Q106 80 108 66"/></g><g fill="#e8b84b"><ellipse cx="86" cy="60" rx="3" ry="6" transform="rotate(-14 86 60)"/><ellipse cx="98" cy="58" rx="3" ry="6"/><ellipse cx="108" cy="64" rx="3" ry="6" transform="rotate(14 108 64)"/></g></g>`;
      case 'bamboo':
        return `<g class="mascot-item"><path d="M84 98 Q92 66 98 32" fill="none" stroke="#5b9a66" stroke-width="5" stroke-linecap="round"/><g stroke="#8fc48f" stroke-width="1.6"><line x1="82" y1="86" x2="90" y2="88"/><line x1="87" y1="68" x2="95" y2="70"/><line x1="93" y1="50" x2="101" y2="52"/></g><g fill="#6fae74"><ellipse cx="88" cy="46" rx="10" ry="3.2" transform="rotate(-28 88 46)"/><ellipse cx="108" cy="40" rx="10" ry="3.2" transform="rotate(24 108 40)"/><ellipse cx="102" cy="28" rx="9" ry="3" transform="rotate(-20 102 28)"/></g></g>`;
      case 'farewell':
        return `<g class="mascot-item"><path d="M82 98 Q96 82 100 52" fill="none" stroke="#7a5238" stroke-width="3" stroke-linecap="round"/><g class="sc-willow" fill="none" stroke="#7fb07a" stroke-width="2" stroke-linecap="round"><path d="M98 54 q-3 14 0 26"/><path d="M102 60 q4 12 1 24"/><path d="M94 62 q-6 12 -4 24"/></g><g fill="#9cc489"><ellipse cx="98" cy="72" rx="2.4" ry="5"/><ellipse cx="103" cy="76" rx="2.4" ry="5"/><ellipse cx="90" cy="78" rx="2.4" ry="5"/></g></g>`;
      case 'home':
        return `<g class="mascot-item"><rect x="64" y="88" width="30" height="20" rx="3" fill="#fff4dd" stroke="#b58f5c" stroke-width="1.6"/><path d="M64 89 L79 100 L94 89" fill="none" stroke="#b58f5c" stroke-width="1.6" stroke-linejoin="round"/><circle cx="79" cy="101" r="2.6" fill="#c9443a"/></g>`;
      case 'river':
      case 'sea':
        return `<g class="mascot-item sc-boat"><path d="M60 100 L102 100 L91 113 L71 113 Z" fill="#fff8ea" stroke="#8fa9b0" stroke-width="1.4"/><path d="M72 100 L81 83 L90 100 Z" fill="#ffe9c9" stroke="#8fa9b0" stroke-width="1.4"/><path d="M81 83 V113" stroke="#8fa9b0" stroke-width="1.2" opacity=".6"/></g>`;
      case 'mountain':
        return `<g class="mascot-item"><line x1="80" y1="98" x2="102" y2="34" stroke="#8a6440" stroke-width="3.6" stroke-linecap="round"/><circle cx="102" cy="32" r="4.4" fill="#a8784a"/><path d="M92 66 q6 -6 12 0" fill="none" stroke="#c9983a" stroke-width="2" stroke-linecap="round"/></g>`;
      default:
        return '';
    }
  }

  function mascotSvg(theme) {
    const rc = ROBE[theme] || ROBE.study;
    const robe = rc[0], dark = rc[1], light = rc[2], accent = rc[3];
    const cape = theme === 'hero' ? `<path d="M42 74 Q16 96 14 122 L36 122 Q38 98 52 78 Z" fill="#c9352b" opacity=".92"/>` : '';
    const hat = theme === 'farm' ? `<path d="M18 30 Q55 2 92 30 Q55 40 18 30 Z" fill="#e8c26a" stroke="#c79b45" stroke-width="1.6"/><path d="M36 24 Q55 16 74 24" fill="none" stroke="#c79b45" stroke-width="1.6"/>` : '';
    const band = theme === 'frontier' ? `<path d="M32 38 Q55 30 78 38 L78 44 Q55 36 32 44 Z" fill="#c9352b"/>` : '';
    const isFlag = theme === 'hero' || theme === 'frontier';
    const acc = accessory(isFlag ? 'flag' : theme, accent);
    return `<svg class="mascot-svg" viewBox="0 0 110 132" aria-hidden="true">
      ${cape}
      <ellipse cx="55" cy="125" rx="30" ry="5" fill="rgba(40,25,10,.16)"/>
      <g class="mascot-body">
        <path d="M40 78 Q22 96 26 108 Q34 110 44 96 Z" fill="${dark}"/>
        <path d="M42 70 Q55 63 68 70 L83 114 Q86 122 77 122 L33 122 Q24 122 27 114 Z" fill="${robe}"/>
        <path d="M42 70 Q55 63 68 70 L72 82 Q55 76 38 82 Z" fill="${light}" opacity=".55"/>
        <path d="M31 112 Q55 118 79 112" fill="none" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="38" y="94" width="34" height="6" rx="3" fill="${accent}"/>
        <path d="M69 97 l6 10" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M45 69 L55 84 L65 69 L60 66 L55 76 L50 66 Z" fill="#fff7e8"/>
        <path d="M45 69 L55 84 L65 69" fill="none" stroke="${dark}" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="31" cy="49" r="5" fill="#f4c9a6"/><circle cx="79" cy="49" r="5" fill="#f4c9a6"/>
        <circle cx="55" cy="46" r="24" fill="#ffe0c2"/>
        <path d="M31 46 Q29 22 55 20 Q81 22 79 46 Q74 33 55 33 Q36 33 31 46 Z" fill="#2e2620"/>
        <path d="M36 34 Q40 40 40 46 Q37 40 36 34 Z" fill="#2e2620"/>
        <circle cx="55" cy="14" r="8.5" fill="#2e2620"/>
        <path d="M47 14 Q55 18 63 14" fill="none" stroke="${accent}" stroke-width="2.4"/>
        <g class="mascot-ribbon"><path d="M63 13 q9 -6 14 -2 q-6 4 -12 5 Z" fill="${accent}"/><path d="M63 15 q10 2 12 8 q-7 -1 -12 -4 Z" fill="${accent}" opacity=".85"/></g>
        ${hat}${band}
        <g class="mascot-eyes">
          <ellipse cx="46" cy="48" rx="3.2" ry="4" fill="#2b2118"/>
          <ellipse cx="64" cy="48" rx="3.2" ry="4" fill="#2b2118"/>
          <circle cx="47.2" cy="46.6" r="1.2" fill="#fff"/><circle cx="65.2" cy="46.6" r="1.2" fill="#fff"/>
        </g>
        <path d="M41 41 Q46 38 51 41" fill="none" stroke="#3a2d24" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M59 41 Q64 38 69 41" fill="none" stroke="#3a2d24" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="38.5" cy="56" r="3.8" fill="#f7a08c" opacity=".65"/>
        <circle cx="71.5" cy="56" r="3.8" fill="#f7a08c" opacity=".65"/>
        <path d="M50 56 Q55 62 60 56" fill="#c4573f" stroke="#a34833" stroke-width="1.2" stroke-linejoin="round"/>
        <ellipse cx="42" cy="123" rx="8" ry="4" fill="#4a3325"/>
        <ellipse cx="68" cy="123" rx="8" ry="4" fill="#4a3325"/>
        <path d="M67 76 Q74 86 77 95" fill="none" stroke="${robe}" stroke-width="11" stroke-linecap="round"/>
        ${acc}
        <circle cx="78" cy="97" r="5" fill="#ffe0c2"/>
        <g class="sc-notes" fill="${accent}" font-size="14" font-family="serif"><text x="92" y="42">♪</text><text x="104" y="28" style="animation-delay:-.5s">♫</text><text x="100" y="48" style="animation-delay:-1s">♪</text></g>
      </g>
    </svg>`;
  }

  // ---------- 对外接口 ----------
  let bubbleTimer = null;
  let tipIdx = 0;

  const Scene = {
    themes: Object.keys(LABELS),

    themeFor(entry) {
      if (!entry) return 'study';
      if (BY_ID[entry.id]) return BY_ID[entry.id];
      if (entry.genre === '文' || entry.genre === '典故' || entry.genre === '赋' || entry.genre === '蒙学') return 'classic';
      const t = String(entry.title || '') + String((entry.text && entry.text[0]) || '');
      if (/月|夜|中秋|嫦娥/.test(t)) return 'moon';
      if (/雪|梅/.test(t)) return 'snow';
      if (/春|花|杏|桃|柳/.test(t)) return 'spring';
      if (/荷|莲|池/.test(t)) return 'lotus';
      if (/山|峰|岭|岳/.test(t)) return 'mountain';
      if (/江|舟|船|渡|湖|水/.test(t)) return 'river';
      if (/秋|枫|菊/.test(t)) return 'autumn';
      if (/雨/.test(t)) return 'rain';
      if (/竹|松/.test(t)) return 'bamboo';
      if (/归|乡|家|故园/.test(t)) return 'home';
      if (/别|送|赠/.test(t)) return 'farewell';
      if (/田|村|农|渔/.test(t)) return 'farm';
      return 'study';
    },

    label(theme) {
      const l = LABELS[theme] || LABELS.study;
      return l[1];
    },

    html(entry) {
      const theme = Scene.themeFor(entry);
      const l = LABELS[theme] || LABELS.study;
      const scene = (SCENES[theme] || SCENES.study)();
      return `<section class="scene-card scene-${theme}" id="sceneBox" aria-label="意境小动画：${l[1]}">
        <div class="scene-stage">
          <svg class="scene-svg" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene}</svg>
          <span class="scene-tag">${l[0]} ${l[1]}</span>
          <div class="scene-mascot-wrap">
            <button class="scene-mascot" type="button" data-action="mascot" aria-label="点一点小书童">${mascotSvg(theme)}</button>
            <div class="scene-bubble" id="sceneBubble" role="status" aria-live="polite"></div>
          </div>
        </div>
      </section>`;
    },

    /** 点击小书童：蹦一下 + 换一句话 */
    poke() {
      const card = document.getElementById('sceneBox');
      if (!card) return;
      const btn = card.querySelector('.scene-mascot');
      const bubble = card.querySelector('#sceneBubble');
      const theme = (card.className.match(/scene-(\w+)/) || [])[1] || 'study';
      const lines = [GREET[theme] || GREET.study].concat(TIPS);
      const text = lines[tipIdx % lines.length];
      tipIdx++;
      if (btn) {
        btn.classList.remove('jump');
        void btn.offsetWidth;
        btn.classList.add('jump');
      }
      if (bubble) {
        bubble.textContent = text;
        bubble.classList.add('show');
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => bubble.classList.remove('show'), 3600);
      }
      if (window.U && window.U.Sfx) window.U.Sfx.pop();
    },

    /** 朗读时让小书童摇头晃脑、飘出音符 */
    setReading(on) {
      const card = document.getElementById('sceneBox');
      if (card) card.classList.toggle('reading', !!on);
    },
  };

  window.Scene = Scene;
})();
