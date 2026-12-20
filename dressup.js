/* 着せ替え・装備レベルアップ コンポーネント(単体で動作。既存ゲームとは独立)
   使い方: DressUp.mount(document.getElementById('du-root'))
   画像: assets/base/*.png, assets/equipment/<部位>/lv<N>_<素材>.png (相対パス) */
(function () {
  'use strict';
  const KEY = 'dressup-v1';
  const CFG = { root: '' };   // 画像はサイトのトップ(index.htmlと同じ場所)に置く
  const PARTS = [['head', '頭部装備', '帽子・ティアラ'], ['staff', '杖', '魔導杖'], ['dress', 'ドレス', 'ケープ＆ドレス'], ['boots', '靴', 'ブーツ']];
  const TIERS = [['leather', '革', 'Leather', '#b9824a'], ['bronze', '銅', 'Bronze', '#cd7f32'], ['iron', '鉄', 'Iron', '#aab4c4'], ['gold', 'ゴールド', 'Gold', '#ffd24a'], ['magic', '魔法のダイヤ', 'Magic Diamond', '#c7a6ff']];
  const Z = { body: 1, boots: 2, dress: 3, head: 4, staff: 5, eo: 6, ec: 7 };
  const BOX = { head: [35, 0, 30, 16], staff: [21, 10, 19, 62], dress: [31, 17, 43, 49], boots: [43, 84, 14, 16] };   // プレースホルダーの位置 [左,上,幅,高さ]%
  const BASE = { body: '01_body.png', outfit: '02_outfit.png', eo: '03_eyes_open.png', ec: '04_eyes_closed.png' };
  const MISS = {}, OKS = {};   // 画像の読み込み結果(404 / 成功)
  let S = load(), root = null;

  function load() {
    const d = { parts: { head: 1, staff: 1, dress: 1, boots: 1 }, ph: true, mode: 'look' };
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s) { PARTS.forEach(([k]) => { const v = +(s.parts && s.parts[k]); if (v >= 1 && v <= 5) d.parts[k] = v; }); if (typeof s.ph === 'boolean') d.ph = s.ph; if (s.mode === 'parts') d.mode = 'parts'; }
    } catch (e) {}
    return d;
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const clamp = n => Math.min(5, Math.max(1, n));
  const url = (k, lv) => `${CFG.root}equip_${k}_lv${lv}_${TIERS[lv - 1][0]}.png`;
  const lvs = () => PARTS.map(([k]) => S.parts[k]);
  const batch = () => { const v = lvs(); return v.every(x => x === v[0]) ? v[0] : Math.max(...v); };
  const img = (src, cls, z, alt) => MISS[src] ? '' : `<img class="du-l ${cls}" src="${src}" alt="${alt}" style="z-index:${z}" onerror="DressUp._err('${src}')" onload="DressUp._ok('${src}')">`;

  const lookUrl = lv => `${CFG.root}look_lv${lv}_${TIERS[lv - 1][0]}.jpg`;
  function lookStage() {   // 全身の進化画像(1枚絵)
    const lv = batch(), t = TIERS[lv - 1], u = lookUrl(lv);
    return `<div class="du-lookbox">${MISS[u] ? `<div class="du-lookph">Lv.${lv} ${t[1]} の全身画像が未配置です<br><small>${u}</small></div>` : `<img class="du-look" src="${u}" alt="Lv.${lv} ${t[1]}" onerror="DressUp._err('${u}')" onload="DressUp._ok('${u}')">`}</div><div class="du-cap">Lv.${lv} ${t[1]} <small>${t[2]}</small></div>`;
  }
  function stage() {
    if (S.mode === 'look') return lookStage();
    const ps = PARTS.map(([k, name]) => ({ k, name, lv: S.parts[k], u: url(k, S.parts[k]) }));
    const none = ps.every(p => MISS[p.u]);   // 4部位とも画像が無い → 初期衣装(02_outfit.png)で代用
    const v = lvs(), same = v.every(x => x === v[0]);
    let h = img(CFG.root + BASE.body, 'du-body', Z.body, '体');
    if (none) h += img(CFG.root + BASE.outfit, 'du-outfit', Z.dress, '初期衣装');
    ['boots', 'dress', 'head', 'staff'].forEach(k => {
      const p = ps.find(x => x.k === k), t = TIERS[p.lv - 1], [l, tp, w, hh] = BOX[k];
      h += MISS[p.u] ? (S.ph ? `<div class="du-ph" style="left:${l}%;top:${tp}%;width:${w}%;height:${hh}%;z-index:${Z[k]};--c:${t[3]}"><span>${p.name}<br>Lv.${p.lv} ${t[1]}</span></div>` : '')
        : img(p.u, 'du-' + k, Z[k], p.name);
    });
    h += img(CFG.root + BASE.eo, 'du-eo', Z.eo, '目(開)') + img(CFG.root + BASE.ec, 'du-ec', Z.ec, '目(閉)');
    return `<div class="du-char ${same ? 'du-set' : ''}" style="--set:${TIERS[v[0] - 1][3]}">${h}</div>`;
  }
  function summary() {
    const v = lvs(), min = Math.min(...v), max = Math.max(...v);
    return min === max ? `<span class="du-ok">✨ セット効果:全部位が「${TIERS[min - 1][1]}」で揃っています!</span>`
      : `<span class="du-warn">⚠️ 部位のレベルが揃っていません(Lv.${min}〜Lv.${max})。全部位をLv.${max}にするとセット効果が出ます。</span>`;
  }
  function status() {
    const st = u => MISS[u] ? '✗' : OKS[u] ? '✓' : '…';
    if (S.mode === 'look') return `全身画像: ${st(lookUrl(batch()))}`;
    const eq = PARTS.map(([k]) => url(k, S.parts[k]));
    return `画像: 体${st(CFG.root + BASE.body)} 目${st(CFG.root + BASE.eo)}${st(CFG.root + BASE.ec)} / 装備 ${eq.filter(u => OKS[u]).length}/4 配置済み`;
  }
  function frame() {
    const b = batch(), parts = S.mode === 'parts';
    return `<div class="du-seg2"><button class="du-btn ${parts ? '' : 'on'}" data-du="mode:look">全身の進化</button><button class="du-btn ${parts ? 'on' : ''}" data-du="mode:parts">パーツ着せ替え</button></div>
<div class="du-stagewrap">${stage()}</div>
<div class="du-sum">${parts ? summary() : ''}</div>
<div class="du-row"><button class="du-btn" data-du="down" ${b <= 1 ? 'disabled' : ''}>◀ 一括レベルダウン</button><button class="du-btn" data-du="up" ${b >= 5 ? 'disabled' : ''}>一括レベルアップ ▶</button></div>
<div class="du-seg" role="group" aria-label="一括レベル">${TIERS.map((t, i) => `<button class="du-btn ${lvs().every(x => x === i + 1) ? 'on' : ''}" data-du="lv:${i + 1}">Lv.${i + 1}<small>${t[1]}</small></button>`).join('')}</div>
${parts ? `<div class="du-parts">${PARTS.map(([k, n, d]) => `<label><span>${n}<small>${d}</small></span><select data-part="${k}">${TIERS.map((t, i) => `<option value="${i + 1}" ${S.parts[k] === i + 1 ? 'selected' : ''}>Lv.${i + 1} ${t[1]} (${t[2]})</option>`).join('')}</select></label>`).join('')}</div>
<label class="du-chk"><input type="checkbox" data-ph ${S.ph ? 'checked' : ''}> 未配置の画像をプレースホルダーで表示</label>` : '<div class="du-chk">全身の進化画像でレベルを確認できます。パーツごとの組み合わせは「パーツ着せ替え」で。</div>'}
<div class="du-status">${status()}</div>`;
  }
  function refresh() {   // 画像の読み込み結果が変わったときは、ステージと状態表示だけ更新する
    if (!root || !root.isConnected) return;
    const w = root.querySelector('.du-stagewrap'), s = root.querySelector('.du-status');
    if (w) w.innerHTML = stage();
    if (s) s.textContent = status();
  }
  function draw() { if (root) { root.innerHTML = frame(); } }
  function act(a) {
    if (a.startsWith('mode:')) S.mode = a.slice(5) === 'parts' ? 'parts' : 'look';
    else if (a === 'up' || a === 'down') { const n = clamp(batch() + (a === 'up' ? 1 : -1)); PARTS.forEach(([k]) => { S.parts[k] = n; }); }
    else if (a.startsWith('lv:')) { const n = clamp(+a.slice(3)); PARTS.forEach(([k]) => { S.parts[k] = n; }); }
    save(); draw();
  }
  function mount(el) {
    if (!el) return;
    root = el; el.classList.add('du'); draw();
    el.addEventListener('click', e => { const b = e.target.closest('[data-du]'); if (b && !b.disabled) act(b.dataset.du); });
    el.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.part) { S.parts[t.dataset.part] = clamp(+t.value); save(); draw(); }
      else if ('ph' in t.dataset) { S.ph = t.checked; save(); draw(); }
    });
  }
  window.DressUp = { mount, config: CFG, state: () => S,
    setAll: n => act('lv:' + n), step: d => act(d > 0 ? 'up' : 'down'),
    setPart: (k, n) => { S.parts[k] = clamp(n); save(); draw(); },
    _err: src => { MISS[src] = true; refresh(); }, _ok: src => { OKS[src] = true; const s = root && root.querySelector('.du-status'); if (s) s.textContent = status(); } };
})();
