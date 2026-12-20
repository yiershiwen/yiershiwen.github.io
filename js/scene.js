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

  // ---------- 新国漫·电影感 图层工具 ----------
  function filmDefs(sky, glow, haze) {
    const h = haze || '#ffffff';
    return `<defs>
      <linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".55" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
      <radialGradient id="scGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${glow}" stop-opacity=".95"/><stop offset=".35" stop-color="${glow}" stop-opacity=".4"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
      <linearGradient id="scRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${glow}" stop-opacity=".4"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></linearGradient>
      <linearGradient id="scHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h}" stop-opacity="0"/><stop offset=".5" stop-color="${h}" stop-opacity=".5"/><stop offset="1" stop-color="${h}" stop-opacity="0"/></linearGradient>
      <linearGradient id="scCliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b333d"/><stop offset="1" stop-color="#070a0f"/></linearGradient>
      <linearGradient id="scWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".3"/><stop offset="1" stop-color="#000000" stop-opacity=".25"/></linearGradient>
    </defs>`;
  }
  function skyRect() {
    return `<rect x="-10" y="-10" width="380" height="170" fill="url(#scSky)"/>`;
  }
  function sunCine(x, y, r, color) {
    return `<circle cx="${x}" cy="${y}" r="${r * 5}" fill="url(#scGlow)"/><circle cx="${x}" cy="${y}" r="${r + 12}" fill="${color}" opacity=".18" class="sc-pulse"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x}" cy="${y}" r="${(r * 0.66).toFixed(1)}" fill="#ffffff" opacity=".32"/>`;
  }
  function rays(list) {
    return list.map((p, i) => `<path class="sc-ray" d="M${p[0]} ${p[1]} L${p[2]} 160 L${p[3]} 160 Z" fill="url(#scRay)" style="--delay:${(-i * 1.7).toFixed(1)}s"/>`).join('');
  }
  function mistBand(y, color, opacity, dur, delay) {
    return `<g class="sc-mist" opacity="${opacity}" style="--dur:${dur || 26}s;--delay:${delay || 0}s"><ellipse cx="60" cy="${y}" rx="86" ry="6" fill="${color}"/><ellipse cx="190" cy="${y + 4}" rx="110" ry="7" fill="${color}"/><ellipse cx="308" cy="${y - 2}" rx="72" ry="6" fill="${color}"/></g>`;
  }
  function dust(seed, n, color, opts) {
    const o = opts || {};
    const r = rnd(seed);
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = (10 + r() * 340).toFixed(1);
      const y = (o.y0 != null ? o.y0 : 34) + r() * (o.h != null ? o.h : 96);
      const rad = ((o.min || 0.8) + r() * ((o.max || 2) - (o.min || 0.8))).toFixed(2);
      const dur = (o.durMin || 7) + r() * (o.dur || 6);
      const delay = (-r() * dur).toFixed(1);
      const dx = ((r() - 0.5) * (o.dx || 26)).toFixed(0);
      out += `<circle class="sc-dust${o.bokeh ? ' sc-bokeh' : ''}" cx="${x}" cy="${y}" r="${rad}" fill="${color}" style="--dx:${dx}px;--dur:${dur.toFixed(1)}s;--delay:${delay}s;--o:${o.opacity || 0.6}"/>`;
    }
    return out;
  }

  // ---------- 18 个意境场景（新国漫·电影感版） ----------
  const SCENES = {
    moon() {
      return filmDefs(['#070d24', '#1a2854', '#4f5e94'], '#ffe9a8', '#c3d0ff') +
        `<g class="sc-cam">
          ${skyRect()}
          ${stars(11, 40, '#fff6d8')}
          <circle cx="288" cy="38" r="96" fill="url(#scGlow)"/>
          ${moon(288, 38, 20)}
          ${cloud(46, { s: 1.25, color: '#c9d4f2', opacity: 0.42, dur: 72, delay: -24 })}
          ${cloud(70, { s: 0.9, color: '#9fb0e0', opacity: 0.34, dur: 58, delay: -40 })}
          <path d="M-10 112 Q46 84 104 102 T214 92 T310 104 T370 98 V160 H-10 Z" fill="#253661" opacity=".9"/>
          <path d="M-10 124 Q70 100 150 116 T280 108 T370 118 V160 H-10 Z" fill="#192746"/>
          <path d="M-10 134 Q90 120 190 130 T370 126 V160 H-10 Z" fill="#0e182f"/>
          <rect x="-10" y="128" width="380" height="32" fill="#0b142a"/>
          <ellipse cx="288" cy="136" rx="42" ry="12" fill="url(#scGlow)" opacity=".75"/>
          <g class="sc-reflect" opacity=".55"><path d="M258 132 H318 M268 137 H308 M276 142 H300" stroke="#ffe9a8" stroke-width="1.2" stroke-linecap="round"/></g>
          <g transform="translate(292 126)"><path d="M-13 0 L-8 -22 H8 L13 0 Z" fill="#0a1226"/><path d="M-18 -22 Q0 -34 18 -22 Z" fill="#0a1226"/><rect x="-2" y="-16" width="4" height="8" fill="#ffcf7a" opacity=".8"/></g>
          <g transform="translate(326 124)"><path d="M-10 0 L-6 -16 H6 L10 0 Z" fill="#080f20"/><path d="M-14 -16 Q0 -25 14 -16 Z" fill="#080f20"/></g>
          <g fill="#0a1226"><ellipse cx="160" cy="138" rx="12" ry="3"/><ellipse cx="176" cy="141" rx="8" ry="2.2"/></g>
          ${mistBand(118, '#9fb2e6', .3, 28, -8)}
          ${rays([[284, 46, 238, 320], [296, 52, 318, 356]])}
          <g class="sc-shoot"><line x1="70" y1="22" x2="98" y2="38" stroke="#fff6d8" stroke-width="1.4" stroke-linecap="round"/></g>
          <g class="sc-dust-layer">${dust(51, 14, '#fff6d8', { opacity: .55, min: .7, max: 1.6, dur: 9, durMin: 7, dx: 18, y0: 44, h: 70 })}</g>
          <circle class="sc-firefly" cx="186" cy="106" r="1.8" fill="#fff0a8" style="--delay:0s"/><circle class="sc-firefly" cx="226" cy="94" r="1.5" fill="#fff0a8" style="--delay:-1.3s"/><circle class="sc-firefly" cx="330" cy="112" r="1.6" fill="#fff0a8" style="--delay:-2.1s"/>
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V118 Q14 102 34 118 Q22 122 26 132 Q40 128 46 140 L50 160 Z" fill="url(#scCliff)"/>
          <path d="M-6 60 Q24 52 48 62 Q30 66 10 74 Z" fill="#060a16" opacity=".9"/>
          <g fill="#060a16"><ellipse cx="26" cy="64" rx="9" ry="3" transform="rotate(-18 26 64)"/><ellipse cx="44" cy="58" rx="8" ry="2.6" transform="rotate(12 44 58)"/></g>
        </g>`;
    },
    snow() {
      return filmDefs(['#8ea6bd', '#cfe0ec', '#f6fbff'], '#fff0cc', '#ffffff') +
        `<g class="sc-cam">
          ${skyRect()}
          <circle cx="120" cy="42" r="70" fill="url(#scGlow)" opacity=".7"/>
          ${cloud(36, { s: 1.3, color: '#ffffff', opacity: 0.85, dur: 78, delay: -30 })}
          ${cloud(62, { s: 0.9, color: '#eef5fb', opacity: 0.65, dur: 62, delay: -44 })}
          <path d="M-10 110 Q60 78 130 98 T260 88 T370 102 V160 H-10 Z" fill="#b9cddd"/>
          <path d="M-10 122 Q86 96 172 114 T300 104 T370 112 V160 H-10 Z" fill="#e7f0f7"/>
          <path d="M-10 134 Q90 118 190 130 T370 124 V160 H-10 Z" fill="#fbfdff"/>
          <path d="M-10 138 Q70 126 140 136 T300 132 L370 140 V160 H-10 Z" fill="#dbe8f2"/>
          <g fill="#94aec4" opacity=".55"><path d="M36 112 L50 92 L62 108 L76 96 L90 114 Z"/><path d="M212 108 L226 88 L240 106 L252 96 L266 110 Z"/></g>
          <g transform="translate(292 126)"><path d="M-6 0 L-3 -34 Q-1 -52 1 -64 M1 -48 Q-12 -58 -22 -52 M1 -40 Q14 -52 24 -44 M1 -30 Q-10 -38 -16 -30" fill="none" stroke="#4a3428" stroke-width="4" stroke-linecap="round"/></g>
          <g fill="#d94a46"><circle cx="269" cy="68" r="5"/><circle cx="270" cy="67" r="1.8" fill="#ffd76a"/><circle cx="286" cy="54" r="5.6"/><circle cx="286" cy="53" r="2" fill="#ffd76a"/><circle cx="296" cy="70" r="5"/><circle cx="296" cy="69" r="1.8" fill="#ffd76a"/><circle cx="316" cy="68" r="4.6"/><circle cx="316" cy="67" r="1.6" fill="#ffd76a"/><circle cx="306" cy="88" r="4.4"/><circle cx="306" cy="87" r="1.5" fill="#ffd76a"/><circle cx="278" cy="86" r="4"/><circle cx="278" cy="85" r="1.4" fill="#ffd76a"/></g>
          <g fill="#ffffff" opacity=".9"><ellipse cx="267" cy="64" rx="5" ry="2.4" transform="rotate(-20 267 64)"/><ellipse cx="300" cy="50" rx="4.4" ry="2" transform="rotate(18 300 50)"/><ellipse cx="318" cy="64" rx="4" ry="2" transform="rotate(16 318 64)"/></g>
          <g transform="translate(64 124)"><path d="M-30 0 Q-10 -10 12 -2 Q6 4 0 10 L-26 10 Z" fill="#c7d9e6"/><path d="M-26 -2 Q-12 -9 4 -4 Q-6 0 -14 2 Z" fill="#ffffff"/></g>
          ${mistBand(118, '#ffffff', .55, 30, -10)}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V126 Q22 112 52 128 Q36 134 40 144 L44 160 Z" fill="#e9f2f8"/>
          <path d="M-10 132 Q20 120 48 132 Q28 134 8 144 Z" fill="#ffffff"/>
          <path d="M300 160 V142 Q322 128 370 136 V160 Z" fill="#d5e3ee"/>
        </g>
        <g class="sc-fall-layer">${fallers('snow', 42, ['#ffffff', '#eef6ff', '#ffffff'], 21)}</g>
        <g class="sc-dust-layer">${dust(52, 12, '#ffffff', { opacity: .55, min: .9, max: 2.2, dur: 10, durMin: 7, dx: 18, y0: 20, h: 90, bokeh: true })}</g>`;
    },
    spring() {
      return filmDefs(['#ffc98f', '#ffe6cf', '#fff6ee'], '#ffd27a', '#ffe2c4') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(300, 38, 16, '#ffcf70')}
          ${cloud(40, { s: 1.15, color: '#ffffff', opacity: 0.85, dur: 66, delay: -16 })}
          ${cloud(66, { s: 0.8, color: '#fff4ea', opacity: 0.7, dur: 54, delay: -34 })}
          <path d="M-10 104 Q50 72 116 92 T236 82 T370 100 V160 H-10 Z" fill="#a9c9a0" opacity=".85"/>
          <path d="M-10 118 Q74 92 158 110 T290 102 T370 112 V160 H-10 Z" fill="#86b886"/>
          <path d="M-10 132 Q90 114 184 128 T370 120 V160 H-10 Z" fill="#6f9f72"/>
          <path d="M-10 144 Q90 130 190 140 T370 136 V160 H-10 Z" fill="#9cc47f"/>
          <g transform="translate(290 124)"><path d="M-5 0 Q-4 -22 -3 -42 L3 -42 Q4 -22 6 0 Z" fill="#5f4030"/><path d="M0 -36 L-16 -50 M2 -38 L16 -52" stroke="#5f4030" stroke-width="3" stroke-linecap="round"/></g>
          <g fill="#f59db6"><circle cx="290" cy="66" r="20"/><circle cx="270" cy="80" r="15"/><circle cx="310" cy="80" r="16"/><circle cx="284" cy="48" r="13"/></g>
          <g fill="#fbc4d4"><circle cx="282" cy="62" r="11"/><circle cx="303" cy="72" r="10"/><circle cx="266" cy="76" r="9"/><circle cx="294" cy="44" r="7"/></g>
          <g fill="#ffd9e2"><circle cx="288" cy="56" r="5"/><circle cx="274" cy="70" r="4"/><circle cx="306" cy="66" r="4.4"/></g>
          <g fill="#ffffff" opacity=".7"><circle cx="276" cy="72" r="2"/><circle cx="300" cy="54" r="2"/><circle cx="314" cy="82" r="2"/></g>
          <g fill="#ffd27a"><circle cx="150" cy="126" r="2.2"/><circle cx="170" cy="134" r="2"/><circle cx="208" cy="130" r="2.2"/><circle cx="112" cy="132" r="2"/></g>
          <g fill="#f28ca6"><circle cx="204" cy="126" r="2.2"/><circle cx="130" cy="128" r="1.8"/></g>
          ${birds(146, 44, 4, '#6a5a50', 2)}
          ${mistBand(116, '#fff2e0', .45, 28, -6)}
          ${rays([[300, 40, 236, 330], [298, 46, 310, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V124 Q20 108 54 122 Q36 130 42 142 L48 160 Z" fill="#4c6e52"/>
          <path d="M-10 128 Q18 116 52 130 Q30 130 8 140 Z" fill="#5f8462"/>
          <g transform="translate(30 128)"><path d="M0 0 Q-4 -18 2 -30 M10 2 Q8 -14 14 -24" fill="none" stroke="#3c5a42" stroke-width="2.4" stroke-linecap="round"/><circle cx="2" cy="-32" r="4.4" fill="#f7a8bd"/><circle cx="15" cy="-26" r="3.8" fill="#fbc4d2"/></g>
        </g>
        <g class="sc-fall-layer">${fallers('petal', 22, ['#f7a8bd', '#fbc4d2', '#ffd9e2'], 31)}</g>
        <g class="sc-dust-layer">${dust(61, 16, '#fff3d6', { opacity: .55, min: .8, max: 1.9, dur: 7, durMin: 6, dx: 30 })}</g>`;
    },
    lotus() {
      return filmDefs(['#9fd3d4', '#d8efe8', '#fbf8e8'], '#fff0b0', '#e8fff6') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(298, 34, 14, '#ffe08a')}
          ${cloud(34, { s: 1, color: '#ffffff', opacity: 0.85, dur: 68, delay: -28 })}
          <path d="M-10 92 Q60 66 136 82 T262 74 T370 88 V110 H-10 Z" fill="#8fc3b4"/>
          <path d="M-10 104 Q80 82 170 98 T330 92 T370 98 V110 H-10 Z" fill="#6ea899"/>
          <rect x="-10" y="96" width="380" height="64" fill="#4f9bb0"/>
          <rect x="-10" y="96" width="380" height="64" fill="url(#scWater)"/>
          <ellipse cx="298" cy="104" rx="40" ry="8" fill="url(#scGlow)" opacity=".65"/>
          <g class="sc-reflect" opacity=".5"><path d="M270 102 H326 M280 108 H316 M286 114 H310" stroke="#fff2c0" stroke-width="1.2" stroke-linecap="round"/></g>
          ${waves(106, '#ffffff', 8, 4)}
          <g fill="#3f8f6a"><ellipse cx="150" cy="118" rx="34" ry="10"/><ellipse cx="216" cy="130" rx="38" ry="11"/><ellipse cx="290" cy="116" rx="32" ry="9.5"/><ellipse cx="334" cy="134" rx="28" ry="9"/></g>
          <g fill="#58a87a"><ellipse cx="166" cy="128" rx="24" ry="7.5"/><ellipse cx="254" cy="110" rx="22" ry="7"/><ellipse cx="92" cy="132" rx="26" ry="8"/></g>
          <g stroke="#2f7a58" stroke-width="1.2" opacity=".55" fill="none"><path d="M150 118 L134 126 M150 118 L166 126 M216 130 L198 138 M216 130 L234 138 M290 116 L274 122 M290 116 L306 122"/></g>
          <g transform="translate(250 104)"><path d="M0 0 Q-14 -12 -9 -25 Q-3 -16 0 -9 Q3 -18 9 -25 Q14 -12 0 0 Z" fill="#f48fb0"/><path d="M0 0 Q-18 -5 -20 -18 Q-9 -13 -4 -7 Q-4 -16 0 -22 Q4 -16 4 -7 Q9 -13 20 -18 Q18 -5 0 0 Z" fill="#f9b3c9" opacity=".92"/><circle cy="-7" r="3.4" fill="#ffd76a"/></g>
          <g transform="translate(324 126)"><path d="M0 0 Q-7 -15 0 -26 Q7 -15 0 0 Z" fill="#f48fb0"/><circle cy="-11" r="2.4" fill="#ffd76a"/></g>
          <g transform="translate(110 122)"><path d="M0 0 Q-9 -10 0 -20 Q9 -10 0 0 Z" fill="#f7a3bf"/><circle cy="-8" r="2.2" fill="#ffd76a"/></g>
          <g transform="translate(196 74)"><g class="sc-dragonfly"><ellipse cx="0" cy="0" rx="6" ry="1.8" fill="#2f6f8c"/><ellipse cx="-5" cy="-3.4" rx="7" ry="2.2" fill="#bfe6f2" opacity=".85"/><ellipse cx="5" cy="-3.4" rx="7" ry="2.2" fill="#bfe6f2" opacity=".85"/><ellipse cx="-4" cy="3" rx="6" ry="1.8" fill="#d8f0f8" opacity=".7"/><ellipse cx="4" cy="3" rx="6" ry="1.8" fill="#d8f0f8" opacity=".7"/></g></g>
          <rect x="180" y="86" width="2" height="22" fill="#4f8a4a"/><ellipse cx="181" cy="84" rx="3.6" ry="5.2" fill="#7a5034"/>
          ${mistBand(100, '#e8fff6', .45, 30, -8)}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V128 Q22 112 58 128 Q88 118 118 138 L124 160 Z" fill="#1f4f43" opacity=".92"/>
          <g fill="#2f6b58"><ellipse cx="24" cy="136" rx="34" ry="11"/><ellipse cx="74" cy="146" rx="30" ry="10"/></g>
          <g stroke="#1c463b" stroke-width="1.3" opacity=".7" fill="none"><path d="M24 136 L4 144 M24 136 L44 144 M74 146 L56 152 M74 146 L94 152"/></g>
        </g>
        <g class="sc-dust-layer">${dust(71, 14, '#fff6c8', { opacity: .5, min: .8, max: 1.8, dur: 7, durMin: 6, dx: 24, y0: 50, h: 70 })}</g>`;
    },
    mountain() {
      return filmDefs(['#7fb6cf', '#cfe7ea', '#fdf4dd'], '#ffe3a6', '#ffffff') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(300, 36, 15, '#ffe08a')}
          ${cloud(42, { s: 1.15, color: '#ffffff', opacity: 0.9, dur: 66, delay: -20 })}
          ${cloud(72, { s: 0.85, color: '#ffffff', opacity: 0.72, dur: 52, delay: -34 })}
          <path d="M-10 108 L58 52 L110 90 L166 40 L232 98 L288 62 L370 106 V160 H-10 Z" fill="#9fc2c8" opacity=".8"/>
          <path d="M-10 120 L78 74 L142 104 L208 64 L278 112 L330 84 L370 100 V160 H-10 Z" fill="#79a6a6"/>
          <path d="M-10 132 L88 90 L152 116 L220 84 L290 124 L340 100 L370 112 V160 H-10 Z" fill="#4f807c"/>
          <g fill="#ffffff" opacity=".62"><ellipse cx="108" cy="100" rx="52" ry="7"/><ellipse cx="222" cy="98" rx="60" ry="7"/><ellipse cx="318" cy="106" rx="40" ry="6"/></g>
          <g fill="none" stroke="#eaf6f6" stroke-linecap="round" opacity=".85"><path d="M168 52 Q164 78 170 102" stroke-width="2.4"/><path d="M162 72 Q158 88 162 104" stroke-width="1.4"/></g>
          <path d="M-10 142 Q90 118 180 132 T370 124 V160 H-10 Z" fill="#35625c"/>
          <g fill="#264f49"><path d="M126 118 L131 102 L136 118 Z"/><path d="M137 120 L143 100 L149 120 Z"/><path d="M262 116 L267 100 L272 116 Z"/><path d="M274 118 L280 102 L286 118 Z"/></g>
          ${birds(150, 36, 4, '#48625f', 6)}
          ${mistBand(112, '#ffffff', .5, 26, -6)}
          ${mistBand(132, '#e8f5f2', .35, 34, -18)}
          ${rays([[296, 40, 232, 330], [300, 46, 316, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V122 L18 108 L40 124 L58 116 L78 160 Z" fill="url(#scCliff)"/>
          <g fill="#0d1a1c"><path d="M54 160 L58 132 L62 160 Z"/><path d="M64 160 L70 126 L76 160 Z"/><path d="M48 134 L60 126 L58 138 Z"/><path d="M66 128 L82 118 L78 134 Z"/></g>
        </g>
        <g class="sc-dust-layer">${dust(81, 14, '#ffffff', { opacity: .45, min: .7, max: 1.6, dur: 8, durMin: 6, dx: 22 })}</g>`;
    },
    river() {
      return filmDefs(['#7fa9cf', '#f6cf9e', '#fff0d6'], '#ffd28a', '#fff0d8') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(298, 46, 16, '#ffd27a')}
          ${cloud(36, { s: 1.1, color: '#fff2e2', opacity: 0.85, dur: 62, delay: -16 })}
          <path d="M-10 96 Q54 68 120 86 T238 76 T370 94 V112 H-10 Z" fill="#8fa9ad" opacity=".85"/>
          <path d="M-10 106 Q70 82 152 98 T300 90 T370 100 V112 H-10 Z" fill="#6b8b8f"/>
          <rect x="-10" y="100" width="380" height="60" fill="#4f8fa6"/>
          <rect x="-10" y="100" width="380" height="60" fill="url(#scWater)"/>
          <ellipse cx="298" cy="108" rx="40" ry="8" fill="url(#scGlow)" opacity=".75"/>
          <g class="sc-reflect" opacity=".55"><path d="M268 106 H328 M280 113 H316 M286 120 H310" stroke="#ffe6b0" stroke-width="1.2" stroke-linecap="round"/></g>
          ${waves(110, '#ffffff', 12, 5)}
          <g transform="translate(204 112)"><path d="M-30 12 Q0 26 32 12 L24 3 H-22 Z" fill="#3d2b1d"/><path d="M-26 13 Q0 22 28 13" fill="none" stroke="#ffd9a0" stroke-width="1.2" opacity=".7"/><rect x="-1" y="-26" width="2.6" height="32" fill="#2c1e14"/><path d="M1 -26 L26 4 L1 4 Z" fill="#fff7e6"/><path d="M1 -16 L16 4 L1 4 Z" fill="#e8b06a" opacity=".85"/></g>
          <g transform="translate(326 92)"><path d="M-22 0 Q0 -13 22 0 Q13 -3 9 0 Q0 -5 -9 0 Q-13 -3 -22 0 Z" fill="#8a3a2c"/><rect x="-5" y="0" width="3" height="12" fill="#6a2a20"/><rect x="3" y="0" width="3" height="12" fill="#6a2a20"/><rect x="-9" y="12" width="18" height="3" fill="#6a2a20"/><rect x="-2" y="-8" width="4" height="4" fill="#ffd27a" opacity=".85"/></g>
          ${birds(146, 34, 4, '#5a6b70', 5)}
          ${mistBand(104, '#ffffff', .42, 30, -8)}
          ${rays([[292, 50, 236, 330], [300, 54, 320, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V132 Q24 118 60 136 L64 160 Z" fill="url(#scCliff)"/>
          <g stroke="#182422" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M8 132 Q10 112 6 96"/><path d="M18 134 Q22 112 20 100"/><path d="M28 136 Q32 116 30 104"/><path d="M38 138 Q44 120 44 110"/></g>
          <g fill="#182422"><ellipse cx="6" cy="94" rx="2.4" ry="6"/><ellipse cx="20" cy="98" rx="2.4" ry="6"/><ellipse cx="30" cy="102" rx="2.4" ry="6"/><ellipse cx="44" cy="108" rx="2.2" ry="5.4"/></g>
        </g>
        <g class="sc-dust-layer">${dust(91, 12, '#fff3d0', { opacity: .5, min: .7, max: 1.6, dur: 8, durMin: 6, dx: 20, y0: 46, h: 60 })}</g>`;
    },
    sea() {
      return filmDefs(['#122a4c', '#35688c', '#f5b267'], '#ffcc7a', '#ffd9a8') +
        `<g class="sc-cam">
          ${skyRect()}
          ${stars(31, 16, '#fff4d8')}
          ${sunCine(292, 46, 18, '#ffcf78')}
          ${cloud(34, { s: 1.2, color: '#f6d6b4', opacity: 0.55, dur: 70, delay: -18 })}
          ${cloud(62, { s: 0.9, color: '#c9d2e0', opacity: 0.4, dur: 56, delay: -36 })}
          <rect x="-10" y="86" width="380" height="74" fill="#1f5573"/>
          <rect x="-10" y="86" width="380" height="74" fill="url(#scWater)"/>
          <ellipse cx="292" cy="98" rx="48" ry="10" fill="url(#scGlow)" opacity=".8"/>
          <g class="sc-reflect" opacity=".6"><path d="M262 96 H322 M274 104 H310 M280 112 H304 M286 120 H298" stroke="#ffd98a" stroke-width="1.3" stroke-linecap="round"/></g>
          <path class="sc-wave" d="M-14 102 Q16 90 46 102 T106 102 T166 102 T226 102 T286 102 T346 102 T374 102 V160 H-14 Z" fill="#2f7192" style="--dur:6s"/>
          <path class="sc-wave" d="M-14 116 Q16 104 46 116 T106 116 T166 116 T226 116 T286 116 T346 116 T374 116 V160 H-14 Z" fill="#3d84a4" style="--dur:4.6s;--delay:-2s"/>
          <path class="sc-wave" d="M-14 130 Q16 120 46 130 T106 130 T166 130 T226 130 T286 130 T346 130 T374 130 V160 H-14 Z" fill="#4f97b4" style="--dur:3.8s;--delay:-1s"/>
          <g fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity=".7"><path class="sc-wave" d="M20 108 q8 -4 16 0" style="--dur:3.4s"/><path class="sc-wave" d="M96 122 q9 -4 18 0" style="--dur:3.8s;--delay:-1s"/><path class="sc-wave" d="M176 112 q8 -4 16 0" style="--dur:3.2s;--delay:-2s"/><path class="sc-wave" d="M236 134 q10 -4 20 0" style="--dur:4s;--delay:-.6s"/></g>
          <g fill="#ffffff" opacity=".8"><circle cx="70" cy="106" r="2"/><circle cx="96" cy="104" r="1.6"/><circle cx="130" cy="114" r="2.2"/><circle cx="170" cy="100" r="1.6"/><circle cx="250" cy="110" r="2"/><circle cx="60" cy="128" r="1.8"/></g>
          <path d="M286 160 L294 100 L308 84 L336 78 L360 92 V160 Z" fill="#2f3a40"/>
          <path d="M300 160 L310 104 L334 94 L360 106 V160 Z" fill="#232c32"/>
          <g fill="#1a2228"><path d="M312 86 L318 62 L324 86 Z"/><path d="M330 82 L336 60 L342 82 Z"/></g>
          <g transform="translate(318 118)"><path d="M-10 0 L-6 -16 H6 L10 0 Z" fill="#141b20"/><path d="M-14 -16 Q0 -25 14 -16 Z" fill="#141b20"/><rect x="-2" y="-20" width="4" height="8" fill="#ffcf7a" opacity=".8"/></g>
          ${birds(140, 36, 5, '#dbe6ee', 8)}
          ${mistBand(94, '#ffd9a8', .32, 26, -6)}
          ${rays([[288, 52, 232, 330], [296, 56, 322, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V126 Q18 110 46 126 Q72 120 92 142 L98 160 Z" fill="url(#scCliff)"/>
          <path d="M270 160 Q294 138 330 146 Q350 138 370 150 V160 Z" fill="#0b1118"/>
          <g fill="#ffffff" opacity=".65"><circle cx="30" cy="126" r="2"/><circle cx="52" cy="122" r="1.6"/><circle cx="76" cy="134" r="2.2"/><circle cx="112" cy="144" r="1.8"/></g>
        </g>
        <g class="sc-dust-layer">${dust(101, 16, '#ffe6b0', { opacity: .5, min: .8, max: 2, dur: 7, durMin: 5, dx: 30, y0: 60, h: 70, bokeh: true })}</g>`;
    },
    frontier() {
      return filmDefs(['#4a2340', '#c65a3e', '#f7c27c'], '#ffb05a', '#ffd9a8') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(292, 52, 21, '#ff9d4a')}
          ${cloud(30, { s: 0.95, color: '#ffd6b0', opacity: 0.5, dur: 74, delay: -24 })}
          ${cloud(58, { s: 0.8, color: '#e8a98a', opacity: 0.38, dur: 60, delay: -40 })}
          <path d="M-10 102 Q50 76 126 92 T250 84 T370 98 V160 H-10 Z" fill="#c97a4c" opacity=".9"/>
          <path d="M-10 118 Q76 94 166 110 T320 102 T370 110 V160 H-10 Z" fill="#aa5f3c"/>
          <path d="M-10 136 Q88 116 182 130 T370 122 V160 H-10 Z" fill="#8a4830"/>
          <g transform="translate(312 118)"><path d="M-18 0 L-12 -38 H12 L18 0 Z" fill="#4a2a1c"/><rect x="-16" y="-42" width="8" height="7" fill="#4a2a1c"/><rect x="-4" y="-42" width="8" height="7" fill="#4a2a1c"/><rect x="8" y="-42" width="8" height="7" fill="#4a2a1c"/><rect x="-3" y="-22" width="6" height="10" fill="#2c1810"/><path d="M0 -42 L0 -58" stroke="#3a2016" stroke-width="2"/></g>
          ${smoke(312, 72, 1.1)}
          <g fill="#3a2116" opacity=".9"><ellipse cx="120" cy="136" rx="9" ry="2.6"/><ellipse cx="232" cy="144" rx="10" ry="2.6"/><ellipse cx="160" cy="124" rx="7" ry="2.2"/></g>
          <g transform="translate(172 122)" fill="#2f1a12"><path d="M0 0 Q2 -10 4 -12 L8 -12 Q6 -8 6 0 Z"/><path d="M8 -12 Q10 -16 14 -14 L22 -10 L22 -4 L14 -2 L8 -4 Z"/><path d="M12 -2 L12 8 M20 -2 L20 8" stroke="#2f1a12" stroke-width="1.8"/><circle cx="22" cy="-10" r="2.4"/></g>
          ${birds(146, 42, 5, '#4a2a1c', 12)}
          ${mistBand(106, '#ffd0a0', .35, 32, -8)}
          ${rays([[288, 56, 232, 330], [296, 62, 322, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V130 Q26 114 64 132 Q94 122 120 144 L126 160 Z" fill="url(#scCliff)"/>
          <g stroke="#1c0f0a" stroke-width="2" stroke-linecap="round" fill="none"><path d="M14 132 Q16 116 10 104"/><path d="M26 136 Q30 118 26 106"/><path d="M40 140 Q46 124 44 112"/><path d="M56 142 Q64 128 64 118"/></g>
          <g fill="#1c0f0a"><ellipse cx="10" cy="102" rx="2.2" ry="5.6"/><ellipse cx="26" cy="104" rx="2.2" ry="5.6"/><ellipse cx="44" cy="110" rx="2.2" ry="5.4"/><ellipse cx="64" cy="116" rx="2" ry="5"/></g>
        </g>
        <g class="sc-dust-layer">${dust(111, 22, '#ffcf8a', { opacity: .55, min: .8, max: 2.2, dur: 8, durMin: 6, dx: 36, y0: 60, h: 80 })}</g>`;
    },
    hero() {
      return filmDefs(['#5a1a1e', '#c94828', '#ffcf86'], '#ffc56a', '#ffe0b0') +
        `<g class="sc-cam">
          ${skyRect()}
          <g transform="translate(292 52)"><g class="sc-rays"><g fill="#ffd27a" opacity=".3"><path d="M0 -54 L7 -36 L-7 -36 Z"/><path d="M0 54 L7 36 L-7 36 Z"/><path d="M-54 0 L-36 -7 L-36 7 Z"/><path d="M54 0 L36 -7 L36 7 Z"/><path d="M-38 -38 L-23 -29 L-29 -23 Z"/><path d="M38 -38 L23 -29 L29 -23 Z"/><path d="M-38 38 L-23 29 L-29 23 Z"/><path d="M38 38 L23 29 L29 23 Z"/></g></g></g>
          ${sunCine(292, 52, 25, '#f0562f')}
          ${cloud(34, { s: 1, color: '#ffd9b8', opacity: 0.55, dur: 66, delay: -20 })}
          <path d="M-10 108 L58 58 L118 92 L180 50 L248 98 L304 66 L370 102 V160 H-10 Z" fill="#6a3a30" opacity=".92"/>
          <path d="M-10 124 Q86 98 178 114 T370 104 V160 H-10 Z" fill="#42221e"/>
          <path d="M-10 138 Q96 120 196 134 T370 126 V160 H-10 Z" fill="#2c1514"/>
          <path d="M138 98 Q178 78 222 92 T316 84" fill="none" stroke="#8a5a42" stroke-width="7" stroke-linecap="round"/>
          <g fill="#8a5a42"><rect x="158" y="80" width="8" height="10"/><rect x="172" y="75" width="8" height="10"/><rect x="188" y="73" width="8" height="10"/><rect x="204" y="75" width="8" height="10"/><rect x="220" y="78" width="8" height="10"/><rect x="238" y="80" width="8" height="10"/><rect x="256" y="80" width="8" height="10"/><rect x="274" y="78" width="8" height="10"/></g>
          <g transform="translate(282 82)"><rect x="-5" y="-22" width="10" height="24" fill="#9a6a4a"/><path d="M-7 -22 L0 -32 L7 -22 Z" fill="#6a3a30"/><path d="M5 -28 l20 4 l-20 6 Z" fill="#e33a2e" class="sc-flag"/></g>
          <g transform="translate(116 102)"><line x1="0" y1="0" x2="0" y2="-26" stroke="#2c1514" stroke-width="2.8"/><path d="M1 -26 l20 4 l-20 7 Z" fill="#e33a2e" class="sc-flag"/></g>
          ${birds(156, 34, 4, '#3a1c18', 14)}
          ${mistBand(112, '#ffc9a0', .32, 30, -6)}
          ${rays([[286, 58, 230, 330], [296, 64, 320, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V124 L20 108 L44 126 L62 118 L84 160 Z" fill="url(#scCliff)"/>
          <g transform="translate(40 128)"><line x1="0" y1="0" x2="0" y2="-42" stroke="#0b0d12" stroke-width="3.2"/><path d="M1 -42 q20 -4 30 6 q-14 6 -30 8 Z" fill="#b82f26" opacity=".9"/></g>
        </g>
        <g class="sc-dust-layer">${dust(121, 18, '#ffd9a0', { opacity: .5, min: .8, max: 2, dur: 8, durMin: 6, dx: 30, bokeh: true })}</g>`;
    },
    autumn() {
      return filmDefs(['#5c3244', '#c9784a', '#ffd39a'], '#ffb060', '#ffe0b8') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(300, 48, 18, '#ff9a52')}
          ${cloud(34, { s: 1.05, color: '#ffe0c4', opacity: 0.55, dur: 68, delay: -26 })}
          <path d="M-10 104 Q50 72 120 94 T244 84 T370 100 V160 H-10 Z" fill="#b07650" opacity=".9"/>
          <path d="M-10 118 Q80 94 170 112 T310 102 T370 110 V160 H-10 Z" fill="#8a5638"/>
          <path d="M-10 132 Q90 112 186 128 T370 120 V160 H-10 Z" fill="#6a3e2a"/>
          <rect x="-10" y="134" width="380" height="26" fill="#3f2a22"/>
          <ellipse cx="300" cy="140" rx="46" ry="8" fill="url(#scGlow)" opacity=".6"/>
          <g transform="translate(292 128)"><path d="M-6 0 Q-5 -22 -4 -40 L4 -40 Q5 -22 7 0 Z" fill="#3a2418"/><path d="M0 -34 L-18 -50 M2 -36 L18 -52" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/></g>
          <g fill="#d9622f"><circle cx="292" cy="62" r="20"/><circle cx="270" cy="78" r="15"/><circle cx="314" cy="78" r="16"/><circle cx="284" cy="44" r="12"/></g>
          <g fill="#f2a541"><circle cx="282" cy="58" r="11"/><circle cx="306" cy="70" r="10"/><circle cx="266" cy="74" r="9"/><circle cx="296" cy="42" r="7"/></g>
          <g fill="#c9502f"><circle cx="290" cy="68" r="6"/><circle cx="272" cy="82" r="5"/><circle cx="312" cy="82" r="5"/></g>
          <path d="M38 132 Q118 122 202 136" fill="none" stroke="#f0c890" stroke-width="5" stroke-linecap="round" opacity=".45"/>
          ${birds(156, 38, 5, '#3a2418', 16)}
          ${mistBand(114, '#ffd6a8', .34, 32, -8)}
          ${rays([[294, 52, 240, 330], [302, 58, 326, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V128 Q22 112 56 128 Q86 120 110 142 L116 160 Z" fill="url(#scCliff)"/>
          <g stroke="#1f120c" stroke-width="2" stroke-linecap="round" fill="none"><path d="M12 132 Q14 116 8 104"/><path d="M26 136 Q30 118 26 106"/><path d="M42 140 Q48 124 46 112"/></g>
        </g>
        <g class="sc-fall-layer">${fallers('petal', 26, ['#e8833f', '#d75b3f', '#f2c14e', '#c9502f'], 41)}</g>
        <g class="sc-dust-layer">${dust(131, 14, '#ffe0b0', { opacity: .45, min: .7, max: 1.8, dur: 8, durMin: 6, dx: 26 })}</g>`;
    },
    farm() {
      return filmDefs(['#83bdd4', '#cfe9d4', '#fdf6da'], '#fff0a8', '#ffffff') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(302, 36, 15, '#ffe08a')}
          ${cloud(36, { s: 1.1, color: '#ffffff', opacity: 0.9, dur: 64, delay: -18 })}
          ${cloud(60, { s: 0.8, color: '#f4fbee', opacity: 0.7, dur: 52, delay: -32 })}
          <path d="M-10 96 Q60 66 136 86 T260 78 T370 94 V106 H-10 Z" fill="#8fbd94" opacity=".85"/>
          <path d="M-10 104 Q80 78 160 96 T320 88 T370 96 V108 H-10 Z" fill="#74a87e"/>
          <rect x="-10" y="102" width="380" height="20" fill="#a9cf84"/>
          <rect x="-10" y="118" width="380" height="42" fill="#8fbd6c"/>
          <path d="M-10 126 H370 M-10 136 H370" stroke="#7aa85c" stroke-width="1.4" opacity=".6"/>
          <g stroke="#6f9c54" stroke-width="1.8" opacity=".7"><line x1="30" y1="122" x2="30" y2="138"/><line x1="66" y1="124" x2="66" y2="146"/><line x1="110" y1="122" x2="110" y2="140"/><line x1="150" y1="126" x2="150" y2="148"/><line x1="200" y1="122" x2="200" y2="140"/><line x1="250" y1="126" x2="250" y2="148"/><line x1="330" y1="124" x2="330" y2="144"/></g>
          <g transform="translate(286 108)"><rect x="-30" y="-24" width="60" height="26" fill="#fff3dc"/><path d="M-38 -24 Q0 -46 38 -24 Q20 -29 0 -24 Q-20 -29 -38 -24 Z" fill="#7a4a38"/><rect x="-7" y="-13" width="14" height="15" fill="#5a3528"/><rect x="10" y="-18" width="12" height="11" fill="#ffd27a" class="sc-pulse"/><rect x="-24" y="-18" width="11" height="10" fill="#ffd27a" class="sc-pulse"/><rect x="18" y="-42" width="7" height="14" fill="#7a4a38"/><rect x="-34" y="-36" width="10" height="8" fill="#7a4a38"/></g>
          ${smoke(313, 64, 0.95)}
          <g transform="translate(332 108)"><path d="M-4 0 Q-3 -18 -2 -30 L3 -30 Q4 -18 5 0 Z" fill="#4f3828"/><circle cx="0" cy="-38" r="15" fill="#6fa85c"/><circle cx="-12" cy="-30" r="10" fill="#7fb86a"/><circle cx="11" cy="-30" r="11" fill="#8fc47a"/></g>
          <g transform="translate(196 42)"><g class="sc-kite"><path d="M0 -16 L12 0 L0 16 L-12 0 Z" fill="#e85f4a"/><path d="M0 -16 V16 M-12 0 H12" stroke="#fff3dc" stroke-width="1.2"/><path d="M0 16 q4 9 -2 16 q6 4 2 13" fill="none" stroke="#e85f4a" stroke-width="1.6"/></g></g>
          <path d="M196 58 Q160 90 110 126" fill="none" stroke="#fff6e0" stroke-width="1" opacity=".7"/>
          ${birds(128, 40, 3, '#5a6a5a', 18)}
          ${mistBand(102, '#ffffff', .4, 30, -8)}
          ${rays([[298, 40, 236, 330], [304, 44, 322, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V130 Q28 114 68 132 Q96 124 122 146 L128 160 Z" fill="#3f6836"/>
          <g stroke="#2c4d28" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M14 134 Q16 116 10 102"/><path d="M28 138 Q32 120 28 106"/><path d="M44 142 Q50 126 48 112"/><path d="M62 144 Q70 130 70 118"/><path d="M82 148 Q92 136 94 124"/></g>
          <g fill="#c9983a"><ellipse cx="10" cy="100" rx="2.4" ry="6"/><ellipse cx="28" cy="104" rx="2.4" ry="6"/><ellipse cx="48" cy="110" rx="2.4" ry="6"/><ellipse cx="70" cy="116" rx="2.2" ry="5.6"/><ellipse cx="94" cy="122" rx="2.2" ry="5.6"/></g>
        </g>
        <g class="sc-dust-layer">${dust(141, 14, '#fffbe0', { opacity: .45, min: .7, max: 1.8, dur: 8, durMin: 6, dx: 24 })}</g>`;
    },
    study() {
      return `<defs>
          <linearGradient id="scWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1c14"/><stop offset=".62" stop-color="#4a2f1f"/><stop offset="1" stop-color="#2a1a12"/></linearGradient>
          <linearGradient id="scNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1430"/><stop offset="1" stop-color="#27406e"/></linearGradient>
          <radialGradient id="scLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb45a" stop-opacity=".38"/><stop offset="1" stop-color="#ffb45a" stop-opacity="0"/></radialGradient>
          <linearGradient id="scFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2418"/><stop offset="1" stop-color="#1a100b"/></linearGradient>
        </defs>
        <g class="sc-cam">
          <rect x="-10" y="-10" width="380" height="170" fill="url(#scWall)"/>
          <rect x="-10" y="116" width="380" height="44" fill="url(#scFloor)"/>
          <path d="M0 116 H370" stroke="#6b452c" stroke-width="2" opacity=".7"/>
          <g transform="translate(224 10)"><rect width="114" height="78" rx="4" fill="#3a2418"/><rect x="6" y="6" width="102" height="66" fill="url(#scNight)"/>
            <circle cx="88" cy="28" r="10" fill="#fff4c9"/><circle cx="84" cy="25" r="2.4" fill="#efe0ab" opacity=".7"/><circle cx="30" cy="20" r="1" fill="#fff"/><circle cx="54" cy="34" r=".9" fill="#fff"/><circle cx="70" cy="14" r="1.1" fill="#fff"/><circle cx="98" cy="50" r=".9" fill="#fff"/>
            <g stroke="#1f3a2c" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".9"><path d="M26 72 Q30 48 24 22"/><path d="M24 46 L12 36 M25 38 L38 30"/><path d="M42 72 Q46 54 42 36"/></g>
            <g fill="#2f5a44"><ellipse cx="12" cy="36" rx="8" ry="2.6" transform="rotate(-28 12 36)"/><ellipse cx="38" cy="30" rx="8" ry="2.6" transform="rotate(24 38 30)"/></g>
            <g fill="#3a2418"><rect x="33" y="-2" width="5" height="70"/><rect x="72" y="-2" width="5" height="70"/><rect x="0" y="34" width="114" height="5"/></g>
            <rect x="0" y="70" width="114" height="8" fill="#3a2418"/>
          </g>
          <g transform="translate(250 112)"><ellipse cx="0" cy="0" rx="58" ry="12" fill="#ffd27a" opacity=".14"/></g>
          <rect x="104" y="110" width="256" height="11" rx="4" fill="#6b452c"/><rect x="112" y="114" width="240" height="3" fill="#a06a44" opacity=".6"/>
          <rect x="120" y="121" width="9" height="29" fill="#4a2f1f"/><rect x="334" y="121" width="9" height="29" fill="#4a2f1f"/>
          <g transform="translate(162 108)"><path d="M-24 -2 Q-11 -9 0 -2 L0 15 Q-11 9 -24 15 Z" fill="#fffaf0" stroke="#b9975f" stroke-width="1.4"/><path d="M0 -2 Q11 -9 24 -2 L24 15 Q11 9 0 15 Z" fill="#fdf0d2" stroke="#b9975f" stroke-width="1.4"/><g stroke="#c9b48e" stroke-width="1.2"><line x1="-18" y1="2" x2="-5" y2="0"/><line x1="-18" y1="6" x2="-5" y2="4"/><line x1="5" y1="0" x2="18" y2="2"/><line x1="5" y1="4" x2="18" y2="6"/></g></g>
          <g transform="translate(238 108)"><rect x="-5" y="-7" width="10" height="9" rx="2" fill="#3f5562"/><line x1="0" y1="-7" x2="-2" y2="-32" stroke="#7a5238" stroke-width="2.8" stroke-linecap="round"/><path d="M-2 -32 q-4 -7 0 -12 q4 5 0 12 Z" fill="#1a1512"/></g>
          <g transform="translate(304 108)"><circle cx="0" cy="-26" r="34" fill="url(#scLamp)" class="sc-pulse"/>
            <rect x="-7" y="-16" width="14" height="18" rx="3" fill="#c9443a"/><rect x="-6" y="-18" width="12" height="3.4" rx="1" fill="#f0c14b"/><line x1="0" y1="-18" x2="0" y2="-27" stroke="#2a1a12" stroke-width="1.6"/>
            <g transform="translate(0 -32)"><g class="sc-flame"><ellipse cx="0" cy="0" rx="4.4" ry="8" fill="#ffb43a"/><ellipse cx="0" cy="2" rx="2.4" ry="4.4" fill="#fff2c0"/></g></g>
          </g>
          <ellipse cx="296" cy="112" rx="66" ry="20" fill="#ffd27a" opacity=".16"/>
          <g class="sc-dust-layer">${dust(151, 18, '#ffe2a8', { opacity: .55, min: .7, max: 1.8, dur: 9, durMin: 7, dx: 18, y0: 40, h: 70 })}</g>
          ${mistBand(112, '#ffd9a0', .18, 30, -8)}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V-10 H26 Q12 40 18 86 Q22 124 6 160 Z" fill="#120b08" opacity=".92"/>
          <path d="M-10 138 Q30 128 60 142 L64 160 H-10 Z" fill="#150d09"/>
        </g>`;
    },
    classic() {
      return `<defs>
          <linearGradient id="scBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a120c"/><stop offset=".55" stop-color="#3a2818"/><stop offset="1" stop-color="#20150d"/></linearGradient>
          <radialGradient id="scLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd88a" stop-opacity=".85"/><stop offset=".5" stop-color="#ffb85a" stop-opacity=".3"/><stop offset="1" stop-color="#ffb85a" stop-opacity="0"/></radialGradient>
          <linearGradient id="scSlip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dfb2"/><stop offset="1" stop-color="#d9bd84"/></linearGradient>
        </defs>
        <g class="sc-cam">
          <rect x="-10" y="-10" width="380" height="170" fill="url(#scBg)"/>
          <circle cx="150" cy="72" r="130" fill="url(#scLamp)" opacity=".85"/>
          <path d="M-10 124 Q80 98 160 114 T330 106 T370 116 V160 H-10 Z" fill="#2c1d12" opacity=".85"/>
          <g transform="translate(204 18) rotate(2)"><rect x="-8" y="0" width="15" height="96" rx="4" fill="#9a743f"/><rect x="-5" y="4" width="9" height="88" fill="url(#scSlip)"/><g stroke="#7a5a30" stroke-width="1.3" opacity=".75"><line x1="-2" y1="18" x2="-2" y2="34"/><line x1="-1" y1="20" x2="2" y2="20"/><line x1="-1" y1="26" x2="2" y2="26"/><line x1="-2" y1="48" x2="-2" y2="64"/><line x1="-1" y1="50" x2="2" y2="50"/><line x1="-2" y1="74" x2="-2" y2="86"/></g></g>
          <g transform="translate(240 16)"><rect x="0" y="0" width="16" height="98" rx="4" fill="#8f6a3a"/><rect x="2" y="4" width="12" height="90" fill="url(#scSlip)"/><g stroke="#7a5a30" stroke-width="1.3" opacity=".75"><line x1="8" y1="16" x2="8" y2="34"/><line x1="5" y1="18" x2="11" y2="18"/><line x1="8" y1="46" x2="8" y2="62"/><line x1="5" y1="48" x2="11" y2="48"/><line x1="8" y1="74" x2="8" y2="88"/></g></g>
          <g transform="translate(278 18)"><rect x="0" y="0" width="16" height="96" rx="4" fill="#8f6a3a"/><rect x="2" y="4" width="12" height="88" fill="url(#scSlip)"/><g stroke="#7a5a30" stroke-width="1.3" opacity=".75"><line x1="8" y1="16" x2="8" y2="32"/><line x1="5" y1="18" x2="11" y2="18"/><line x1="8" y1="44" x2="8" y2="60"/><line x1="8" y1="72" x2="8" y2="84"/></g></g>
          <g transform="translate(122 124) rotate(-8)"><rect x="-34" y="-4" width="68" height="7" rx="3" fill="#5a3a22"/><path d="M0 -4 L0 -40" stroke="#c9a468" stroke-width="4" stroke-linecap="round"/><path d="M0 -40 q-6 -9 0 -16 q6 7 0 16 Z" fill="#1a1410"/></g>
          <g transform="translate(286 118)"><ellipse cx="0" cy="0" rx="22" ry="8" fill="#423b33"/><ellipse cx="0" cy="-1" rx="15" ry="4.6" fill="#5c544a"/></g>
          <g transform="translate(318 90) rotate(6)"><rect x="-13" y="-13" width="26" height="26" rx="3" fill="#c23a30"/><rect x="-10" y="-10" width="20" height="20" rx="2" fill="none" stroke="#f6d9a8" stroke-width="1" opacity=".5"/><text x="0" y="6" text-anchor="middle" font-size="15" font-family="KaiTi,serif" fill="#fff6e8">文</text></g>
          <g class="sc-dust-layer">${dust(161, 20, '#ffe2a8', { opacity: .55, min: .7, max: 1.9, dur: 9, durMin: 7, dx: 18, y0: 36, h: 80 })}</g>
        </g>
        <g class="sc-fore">
          <g transform="translate(326 170) rotate(16)"><rect x="-40" y="-150" width="18" height="150" rx="5" fill="#1a110a"/><rect x="-36" y="-146" width="10" height="142" fill="#3a2616"/></g>
          <path d="M-10 160 V136 Q28 124 64 140 L70 160 Z" fill="#140d08"/>
        </g>`;
    },
    festival() {
      return filmDefs(['#070b24', '#1d1a45', '#4a2a5e'], '#ffcf7a', '#ffc0a0') +
        `<g class="sc-cam">
          ${skyRect()}
          ${stars(19, 36, '#fff4d0')}
          <circle cx="150" cy="70" r="130" fill="url(#scGlow)" opacity=".28"/>
          <g transform="translate(104 38)"><g class="sc-firework" style="--delay:0s"><g stroke="#ffd166" stroke-width="1.8" stroke-linecap="round"><line x1="0" y1="-18" x2="0" y2="-30"/><line x1="13" y1="-13" x2="22" y2="-22"/><line x1="18" y1="0" x2="30" y2="0"/><line x1="13" y1="13" x2="22" y2="22"/><line x1="0" y1="18" x2="0" y2="30"/><line x1="-13" y1="13" x2="-22" y2="22"/><line x1="-18" y1="0" x2="-30" y2="0"/><line x1="-13" y1="-13" x2="-22" y2="-22"/></g><circle r="3.4" fill="#fff3c0"/></g></g>
          <g transform="translate(212 26)"><g class="sc-firework" style="--delay:-1.2s"><g stroke="#ff8f7a" stroke-width="1.8" stroke-linecap="round"><line x1="0" y1="-16" x2="0" y2="-28"/><line x1="11" y1="-11" x2="20" y2="-20"/><line x1="16" y1="0" x2="28" y2="0"/><line x1="11" y1="11" x2="20" y2="20"/><line x1="0" y1="16" x2="0" y2="28"/><line x1="-11" y1="11" x2="-20" y2="20"/><line x1="-16" y1="0" x2="-28" y2="0"/><line x1="-11" y1="-11" x2="-20" y2="-20"/></g><circle r="3.4" fill="#ffe0d8"/></g></g>
          <g transform="translate(322 42)"><g class="sc-firework" style="--delay:-2.4s"><g stroke="#8fdcff" stroke-width="1.8" stroke-linecap="round"><line x1="0" y1="-16" x2="0" y2="-28"/><line x1="11" y1="-11" x2="20" y2="-20"/><line x1="16" y1="0" x2="28" y2="0"/><line x1="11" y1="11" x2="20" y2="20"/><line x1="0" y1="16" x2="0" y2="28"/><line x1="-11" y1="11" x2="-20" y2="20"/><line x1="-16" y1="0" x2="-28" y2="0"/><line x1="-11" y1="-11" x2="-20" y2="-20"/></g><circle r="3.4" fill="#dff6ff"/></g></g>
          <path d="M0 10 H360" stroke="#f0c14b" stroke-width="1" opacity=".5"/>
          <g transform="translate(140 0)"><g class="sc-sway" style="--delay:0s"><line x1="0" y1="0" x2="0" y2="20" stroke="#f0c14b" stroke-width="1.4"/><circle cx="0" cy="34" r="26" fill="url(#scGlow)" opacity=".45"/><ellipse cx="0" cy="34" rx="12" ry="14" fill="#d93a2e"/><rect x="-6.5" y="19" width="13" height="4.4" rx="1.5" fill="#f0c14b"/><rect x="-6.5" y="44" width="13" height="4.4" rx="1.5" fill="#f0c14b"/><line x1="0" y1="48" x2="0" y2="62" stroke="#f0c14b" stroke-width="1.8"/><text x="0" y="39" text-anchor="middle" font-size="13" fill="#ffe8a8" font-family="KaiTi,serif">福</text></g></g>
          <g transform="translate(206 0)"><g class="sc-sway" style="--delay:-1.4s"><line x1="0" y1="0" x2="0" y2="12" stroke="#f0c14b" stroke-width="1.4"/><circle cx="0" cy="26" r="22" fill="url(#scGlow)" opacity=".4"/><ellipse cx="0" cy="26" rx="10.5" ry="12.5" fill="#e8483a"/><rect x="-5.5" y="12" width="11" height="4" rx="1.5" fill="#f0c14b"/><rect x="-5.5" y="35" width="11" height="4" rx="1.5" fill="#f0c14b"/><line x1="0" y1="39" x2="0" y2="50" stroke="#f0c14b" stroke-width="1.8"/></g></g>
          <g transform="translate(334 0)"><g class="sc-sway" style="--delay:-0.7s"><line x1="0" y1="0" x2="0" y2="16" stroke="#f0c14b" stroke-width="1.4"/><circle cx="0" cy="30" r="22" fill="url(#scGlow)" opacity=".4"/><ellipse cx="0" cy="30" rx="10.5" ry="12.5" fill="#d93a2e"/><rect x="-5.5" y="16" width="11" height="4" rx="1.5" fill="#f0c14b"/><rect x="-5.5" y="39" width="11" height="4" rx="1.5" fill="#f0c14b"/><line x1="0" y1="43" x2="0" y2="54" stroke="#f0c14b" stroke-width="1.8"/></g></g>
          <path d="M-10 126 L30 106 L68 120 L112 100 L150 120 L196 102 L242 122 L290 104 L332 122 L370 108 V160 H-10 Z" fill="#12112a"/>
          <path d="M-10 140 L40 126 L90 138 L146 122 L204 138 L262 124 L320 138 L370 126 V160 H-10 Z" fill="#0b0a1c"/>
          <g fill="#ffd27a"><rect x="38" y="118" width="7" height="9" class="sc-pulse"/><rect x="120" y="114" width="7" height="9" class="sc-pulse"/><rect x="206" y="116" width="7" height="9" class="sc-pulse"/><rect x="298" y="116" width="7" height="9" class="sc-pulse"/><rect x="66" y="132" width="6" height="8"/><rect x="248" y="130" width="6" height="8"/></g>
          ${mistBand(128, '#ffcf7a', .16, 30, -8)}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V132 Q26 120 58 136 L64 160 Z" fill="#080716"/>
          <g transform="translate(30 108)"><line x1="0" y1="-30" x2="0" y2="0" stroke="#f0c14b" stroke-width="1.4"/><ellipse cx="0" cy="10" rx="10" ry="12" fill="#b83028"/><rect x="-5" y="-2" width="10" height="3.6" rx="1.4" fill="#f0c14b"/><rect x="-5" y="18" width="10" height="3.6" rx="1.4" fill="#f0c14b"/><line x1="0" y1="22" x2="0" y2="32" stroke="#f0c14b" stroke-width="1.6"/></g>
        </g>`;
    },
    rain() {
      return filmDefs(['#5c7880', '#9fb8b6', '#e3ece6'], '#f2f6ee', '#eef5f0') +
        `<g class="sc-cam">
          ${skyRect()}
          <circle cx="120" cy="36" r="80" fill="url(#scGlow)" opacity=".55"/>
          ${cloud(30, { s: 1.35, color: '#7f989c', opacity: 0.75, dur: 80, delay: -30 })}
          ${cloud(56, { s: 0.95, color: '#b9cbcb', opacity: 0.6, dur: 62, delay: -46 })}
          <path d="M-10 96 Q56 68 126 86 T250 76 T370 92 V112 H-10 Z" fill="#7e9a95" opacity=".85"/>
          <path d="M-10 108 Q72 88 160 102 T300 94 T370 104 V118 H-10 Z" fill="#5f7f78"/>
          <rect x="-10" y="110" width="380" height="50" fill="#4f7d86"/>
          <rect x="-10" y="110" width="380" height="50" fill="url(#scWater)"/>
          ${waves(116, '#ffffff', 22, 4)}
          <g opacity=".5"><ellipse cx="120" cy="132" rx="18" ry="3.4" fill="none" stroke="#fff" stroke-width="1"/><ellipse cx="240" cy="140" rx="22" ry="4" fill="none" stroke="#fff" stroke-width="1"/></g>
          <g transform="translate(302 118)"><path d="M-5 0 Q-4 -22 -2 -34 L4 -34 Q5 -22 7 0 Z" fill="#3a4f4a"/><path d="M0 -30 L-14 -42 M2 -32 L14 -44" stroke="#3a4f4a" stroke-width="3" stroke-linecap="round"/></g>
          <g fill="#4f6f58"><ellipse cx="286" cy="74" rx="18" ry="7"/><ellipse cx="316" cy="70" rx="16" ry="6"/><ellipse cx="300" cy="62" rx="14" ry="6"/></g>
          <g stroke="#4f6f58" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M276 76 q-3 16 1 30"/><path d="M288 72 q-2 18 2 30"/><path d="M304 74 q3 16 -1 28"/><path d="M318 78 q3 14 -1 24"/></g>
          <g transform="translate(208 112)"><path d="M-26 12 Q0 22 26 12 L19 5 H-19 Z" fill="#3f4f44"/><path d="M-13 5 Q-11 -12 0 -16 Q11 -12 13 5 Z" fill="#c9b98a"/><path d="M-18 -16 H18 L0 -27 Z" fill="#a89a6e"/><circle cx="0" cy="-5" r="3.2" fill="#e8c9a0"/><path d="M-4 -6 q4 2 8 0" stroke="#5a4a3a" stroke-width="1.2" fill="none"/><line x1="8" y1="-5" x2="26" y2="-20" stroke="#3a4a3a" stroke-width="1.8"/></g>
          <g transform="translate(110 126)"><path d="M-16 4 Q0 10 16 4 L11 0 H-11 Z" fill="#3a4a42"/><path d="M-8 0 Q0 -10 8 0 Z" fill="#b8c4a8"/></g>
          ${mistBand(104, '#e8f2ee', .55, 28, -6)}
          ${mistBand(126, '#ffffff', .32, 34, -18)}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V128 Q26 112 60 130 Q88 122 112 144 L118 160 Z" fill="#22332f"/>
          <g stroke="#162622" stroke-width="2" stroke-linecap="round" fill="none"><path d="M10 132 Q12 116 6 104"/><path d="M24 136 Q28 118 24 106"/><path d="M40 140 Q46 124 44 112"/><path d="M58 142 Q66 128 66 118"/></g>
        </g>
        <g class="sc-rain-layer">${rain(64, 23)}</g>`;
    },
    bamboo() {
      return filmDefs(['#6fa58a', '#b9d9bf', '#f0f6e2'], '#f2e8a0', '#e8f6e0') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(300, 34, 14, '#f6e08a')}
          ${cloud(42, { s: 0.95, color: '#ffffff', opacity: 0.75, dur: 66, delay: -24 })}
          <path d="M-10 112 Q70 88 150 104 T310 96 T370 106 V160 H-10 Z" fill="#9cc2a4" opacity=".8"/>
          <path d="M-10 128 Q86 108 180 122 T370 114 V160 H-10 Z" fill="#7ba98a"/>
          <g stroke="#4f8f66" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"><path d="M70 150 Q68 100 72 42"/><path d="M102 150 Q106 104 100 56"/><path d="M280 150 Q276 98 282 46"/><path d="M318 150 Q322 106 316 64"/></g>
          <g stroke="#8fc48f" stroke-width="1.8" opacity=".8"><line x1="63" y1="122" x2="77" y2="122"/><line x1="64" y1="92" x2="78" y2="92"/><line x1="95" y1="118" x2="111" y2="118"/><line x1="97" y1="88" x2="112" y2="88"/><line x1="273" y1="114" x2="287" y2="114"/><line x1="272" y1="84" x2="287" y2="84"/><line x1="310" y1="122" x2="326" y2="122"/><line x1="310" y1="94" x2="326" y2="94"/></g>
          <g fill="#4f8f66"><ellipse cx="58" cy="48" rx="16" ry="4.6" transform="rotate(-24 58 48)"/><ellipse cx="90" cy="40" rx="15" ry="4.4" transform="rotate(22 90 40)"/><ellipse cx="120" cy="62" rx="14" ry="4.2" transform="rotate(-18 120 62)"/><ellipse cx="292" cy="50" rx="16" ry="4.6" transform="rotate(-22 292 50)"/><ellipse cx="264" cy="60" rx="14" ry="4.2" transform="rotate(20 264 60)"/><ellipse cx="330" cy="72" rx="13" ry="4" transform="rotate(-18 330 72)"/></g>
          <g stroke="#6fae74" stroke-width="7" stroke-linecap="round" fill="none"><path d="M136 150 Q134 96 138 36"/><path d="M172 150 Q176 100 170 54"/><path d="M208 150 Q206 104 210 68"/></g>
          <g stroke="#a4d4a4" stroke-width="2"><line x1="128" y1="126" x2="144" y2="126"/><line x1="128" y1="98" x2="144" y2="98"/><line x1="130" y1="70" x2="145" y2="70"/><line x1="164" y1="120" x2="181" y2="120"/><line x1="166" y1="92" x2="182" y2="92"/><line x1="166" y1="72" x2="183" y2="72"/><line x1="201" y1="110" x2="217" y2="110"/></g>
          <g fill="#7fba84"><ellipse cx="148" cy="48" rx="15" ry="4.4" transform="rotate(22 148 48)"/><ellipse cx="192" cy="58" rx="14" ry="4.2" transform="rotate(-18 192 58)"/><ellipse cx="222" cy="70" rx="13" ry="4" transform="rotate(26 222 70)"/><ellipse cx="122" cy="40" rx="14" ry="4.2" transform="rotate(-20 122 40)"/></g>
          <g fill="#3f6f5a"><ellipse cx="150" cy="142" rx="22" ry="9"/><ellipse cx="262" cy="144" rx="28" ry="10"/></g>
          ${birds(184, 34, 3, '#4f7f68', 27)}
          ${mistBand(112, '#f0fff0', .5, 28, -8)}
          ${rays([[296, 38, 228, 330], [302, 44, 318, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V-10 H22 Q10 40 16 86 Q20 124 4 160 Z" fill="#16342a" opacity=".94"/>
          <path d="M-10 160 V128 Q26 112 62 132 Q90 124 116 148 L122 160 Z" fill="#1c3f32"/>
          <g fill="#2a5a44"><ellipse cx="30" cy="44" rx="22" ry="5.4" transform="rotate(-28 30 44)"/><ellipse cx="52" cy="62" rx="20" ry="5" transform="rotate(18 52 62)"/><ellipse cx="22" cy="76" rx="18" ry="4.6" transform="rotate(-12 22 76)"/></g>
        </g>
        <g class="sc-dust-layer">${dust(171, 16, '#f6ffd8', { opacity: .5, min: .7, max: 1.9, dur: 9, durMin: 6, dx: 22, y0: 44, h: 70 })}</g>`;
    },
    home() {
      return filmDefs(['#1a2148', '#5a4a7a', '#e8a878'], '#ffcf8a', '#ffd6b0') +
        `<g class="sc-cam">
          ${skyRect()}
          ${stars(23, 22, '#fff2d0')}
          <circle cx="300" cy="32" r="60" fill="url(#scGlow)" opacity=".55"/>
          ${moon(300, 32, 12)}
          ${cloud(38, { s: 0.95, color: '#e8cfc0', opacity: 0.5, dur: 68, delay: -26 })}
          <path d="M-10 102 Q56 76 126 94 T256 82 T370 98 V160 H-10 Z" fill="#5a4a72" opacity=".85"/>
          <path d="M-10 118 Q76 94 166 110 T320 102 T370 112 V160 H-10 Z" fill="#3f3458"/>
          <path d="M-10 134 Q90 116 186 130 T370 122 V160 H-10 Z" fill="#2c2542"/>
          <ellipse cx="268" cy="122" rx="74" ry="18" fill="url(#scGlow)" opacity=".35"/>
          <g transform="translate(268 118)"><rect x="-48" y="-38" width="96" height="40" fill="#4a3644"/><rect x="-44" y="-34" width="88" height="34" fill="#2f2436"/><path d="M-58 -38 Q0 -66 58 -38 Q30 -44 0 -38 Q-30 -44 -58 -38 Z" fill="#1a1424"/><rect x="-11" y="-26" width="22" height="26" fill="#3a2a2e"/><circle cx="6" cy="-12" r="1.8" fill="#ffd27a"/><rect x="-36" y="-30" width="19" height="15" fill="#ffcf7a" class="sc-pulse"/><rect x="17" y="-30" width="19" height="15" fill="#ffcf7a" class="sc-pulse"/><rect x="-40" y="-64" width="10" height="19" fill="#1a1424"/></g>
          ${smoke(234, 52, 0.95)}
          <g transform="translate(334 118)"><path d="M-4 0 Q-3 -18 -2 -30 L3 -30 Q4 -18 5 0 Z" fill="#1f1828"/><circle cx="0" cy="-38" r="16" fill="#3a4a5a"/><circle cx="-12" cy="-30" r="11" fill="#44566a"/><circle cx="11" cy="-30" r="11" fill="#4e6076"/></g>
          <path d="M258 118 Q216 132 186 160" fill="none" stroke="#ffcf8a" stroke-width="10" stroke-linecap="round" opacity=".25"/>
          <path d="M258 118 Q216 132 186 160" fill="none" stroke="#d8b88a" stroke-width="5" stroke-linecap="round" opacity=".45"/>
          ${birds(146, 42, 3, '#c9b8b0', 25)}
          ${mistBand(112, '#ffd6b0', .25, 30, -8)}
          <circle class="sc-firefly" cx="192" cy="112" r="1.8" fill="#fff0a8" style="--delay:0s"/><circle class="sc-firefly" cx="216" cy="128" r="1.5" fill="#fff0a8" style="--delay:-1.4s"/><circle class="sc-firefly" cx="150" cy="132" r="1.6" fill="#fff0a8" style="--delay:-2.2s"/>
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V126 Q24 110 58 128 Q88 120 112 142 L118 160 Z" fill="#120f20"/>
          <path d="M-8 64 Q26 54 54 68 Q32 72 10 80 Z" fill="#0d0b18" opacity=".9"/>
          <g fill="#0d0b18"><ellipse cx="30" cy="66" rx="10" ry="3.2" transform="rotate(-16 30 66)"/><ellipse cx="48" cy="60" rx="8" ry="2.8" transform="rotate(12 48 60)"/></g>
        </g>
        <g class="sc-dust-layer">${dust(181, 14, '#ffe6b0', { opacity: .45, min: .7, max: 1.8, dur: 9, durMin: 6, dx: 22, y0: 50, h: 70 })}</g>`;
    },
    farewell() {
      return filmDefs(['#4f6f96', '#9fb6c8', '#f6d8b0'], '#ffd28a', '#ffe6c8') +
        `<g class="sc-cam">
          ${skyRect()}
          ${sunCine(296, 44, 16, '#ffd08a')}
          ${cloud(34, { s: 1.05, color: '#fff0e0', opacity: 0.65, dur: 66, delay: -20 })}
          ${cloud(60, { s: 0.8, color: '#f6e2d0', opacity: 0.5, dur: 54, delay: -36 })}
          <path d="M-10 96 Q52 68 118 86 T240 76 T370 94 V106 H-10 Z" fill="#7f95a4" opacity=".8"/>
          <path d="M-10 106 Q70 82 152 98 T300 90 T370 100 V112 H-10 Z" fill="#5f7a88"/>
          <rect x="-10" y="102" width="380" height="58" fill="#4f7f96"/>
          <rect x="-10" y="102" width="380" height="58" fill="url(#scWater)"/>
          <ellipse cx="296" cy="110" rx="38" ry="8" fill="url(#scGlow)" opacity=".7"/>
          <g class="sc-reflect" opacity=".5"><path d="M268 108 H324 M278 115 H314 M284 122 H308" stroke="#ffe6b0" stroke-width="1.2" stroke-linecap="round"/></g>
          ${waves(112, '#ffffff', 31, 5)}
          <g transform="translate(190 112)"><path d="M-22 9 Q0 19 22 9 L16 3 H-16 Z" fill="#3a2a20"/><rect x="-1" y="-18" width="2.4" height="22" fill="#2c1e14"/><path d="M1 -18 L17 4 L1 4 Z" fill="#fff7e6"/><path d="M1 -10 L11 4 L1 4 Z" fill="#e8b06a" opacity=".85"/></g>
          <g transform="translate(304 122)"><path d="M-8 0 Q-5 -28 -2 -52 L5 -52 Q5 -28 10 0 Z" fill="#3a2820"/><path d="M2 -50 Q26 -48 36 -30 M2 -48 Q-20 -44 -32 -26" fill="none" stroke="#3a2820" stroke-width="4.4" stroke-linecap="round"/></g>
          <g class="sc-willow" fill="none" stroke="#7fb07a" stroke-width="2.2" stroke-linecap="round"><path d="M286 66 q-4 22 -1 48"/><path d="M300 56 q-3 28 1 60"/><path d="M316 60 q3 24 -1 52"/><path d="M332 72 q4 20 0 42"/><path d="M270 78 q-5 16 -2 34"/></g>
          <g fill="#9cc489"><ellipse cx="283" cy="92" rx="3.2" ry="6.4" transform="rotate(18 283 92)"/><ellipse cx="301" cy="86" rx="3.2" ry="6.4" transform="rotate(-16 301 86)"/><ellipse cx="316" cy="98" rx="3.2" ry="6.4" transform="rotate(18 316 98)"/><ellipse cx="332" cy="98" rx="3.2" ry="6.4" transform="rotate(-16 332 98)"/></g>
          ${birds(146, 36, 4, '#4a5a68', 29)}
          ${mistBand(104, '#fff0e0', .45, 30, -8)}
          ${rays([[292, 48, 238, 330], [300, 54, 322, 356]])}
        </g>
        <g class="sc-fore">
          <path d="M-10 160 V134 Q26 120 62 138 L66 160 Z" fill="url(#scCliff)"/>
          <g stroke="#14201e" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M10 136 Q12 118 6 104"/><path d="M24 140 Q28 122 24 108"/><path d="M40 144 Q46 128 44 116"/></g>
          <g fill="#14201e"><ellipse cx="6" cy="102" rx="2.4" ry="6"/><ellipse cx="24" cy="106" rx="2.4" ry="6"/><ellipse cx="44" cy="114" rx="2.2" ry="5.6"/></g>
        </g>
        <g class="sc-dust-layer">${dust(191, 14, '#fff2d6', { opacity: .45, min: .7, max: 1.8, dur: 8, durMin: 6, dx: 22, y0: 46, h: 66 })}</g>`;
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
        <path d="M42 70 Q55 63 68 70 L83 114 Q86 122 77 122 L33 122 Q24 122 27 114 Z" fill="none" stroke="rgba(255,246,216,.38)" stroke-width="1.4"/>
        <path d="M42 70 Q55 63 68 70 L72 82 Q55 76 38 82 Z" fill="${light}" opacity=".55"/>
        <path d="M34 108 Q45 112 50 122 M76 106 Q66 112 62 122" fill="none" stroke="${dark}" stroke-width="1.4" opacity=".55" stroke-linecap="round"/>
        <path d="M45 90 Q55 94 65 90" fill="none" stroke="${light}" stroke-width="1.2" opacity=".5" stroke-linecap="round"/>
        <path d="M31 112 Q55 118 79 112" fill="none" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="38" y="94" width="34" height="6" rx="3" fill="${accent}"/>
        <path d="M69 97 l6 10" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M45 69 L55 84 L65 69 L60 66 L55 76 L50 66 Z" fill="#fff7e8"/>
        <path d="M45 69 L55 84 L65 69" fill="none" stroke="${dark}" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="31" cy="49" r="5" fill="#f4c9a6"/><circle cx="79" cy="49" r="5" fill="#f4c9a6"/>
        <circle cx="55" cy="46" r="24" fill="#ffe0c2"/>
        <path d="M31 46 Q29 22 55 20 Q81 22 79 46 Q74 33 55 33 Q36 33 31 46 Z" fill="#2e2620"/>
        <path d="M36 34 Q40 40 40 46 Q37 40 36 34 Z" fill="#2e2620"/>
        <path d="M39 30 Q50 23 65 26" fill="none" stroke="#6b5546" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>
        <circle cx="55" cy="14" r="8.5" fill="#2e2620"/>
        <path d="M48 11 Q55 7 62 11" fill="none" stroke="#6b5546" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>
        <path d="M47 14 Q55 18 63 14" fill="none" stroke="${accent}" stroke-width="2.4"/>
        <circle cx="55" cy="36" r="1.9" fill="${accent}" opacity=".85"/>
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
      const title = String((entry && entry.title) || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      return `<section class="scene-card scene-${theme}" id="sceneBox" aria-label="意境小动画：${l[1]}">
        <div class="scene-stage">
          <svg class="scene-svg" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scene}</svg>
          <div class="scene-cine" aria-hidden="true"><i class="sc-bar top"></i><i class="sc-bar bot"></i><i class="sc-vignette"></i><i class="sc-leak"></i><i class="sc-grain"></i></div>
          <span class="scene-tag scene-title" title="${title}">${title}</span>
          <span class="scene-badge">贻尔诗文 · 国学课堂</span>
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
