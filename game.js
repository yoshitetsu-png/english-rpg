'use strict';
// ===== データ =====
const KEY = 'ejmw-v1';
const RAR = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY'], RCOL = ['#9fb3d9', '#4aa8ff', '#c07bff', '#ffd24a'];
const SLOTS = [['weapon', '武器'], ['shield', '盾'], ['head', '頭'], ['body', '胴'], ['feet', '靴'], ['acc1', 'アクセ1'], ['acc2', 'アクセ2']];
// [id, スロット, 名前, レア, 必要Lv, 価格(0=初期装備,-1=ドロップ限定), 攻, 防, HP]
const ITEMS = [
 ['w1','weapon','木の剣',0,1,0,4,0,0],['w2','weapon','鉄の剣',0,3,120,9,0,0],['w3','weapon','魔法の杖',1,5,420,16,0,10],
 ['w4','weapon','炎の剣',2,10,1600,30,0,0],['w5','weapon','聖剣エクスカリバー',3,14,-1,55,5,20],
 ['s1','shield','木の盾',0,1,60,0,3,0],['s2','shield','鋼の盾',1,6,520,0,9,10],
 ['h1','head','革の帽子',0,1,50,0,2,8],['h2','head','鉄の兜',1,5,360,0,5,20],
 ['b1','body','布のローブ',0,1,0,0,2,10],['b2','body','鉄の鎧',1,6,640,0,10,40],['b3','body','竜鱗の鎧',2,12,-1,0,22,80],
 ['f1','feet','革のブーツ',0,2,80,0,2,8],['f2','feet','疾風のブーツ',1,8,480,0,6,25],
 ['a1','acc','銅の指輪',0,2,100,3,0,0],['a2','acc','銀の指輪',1,7,700,7,2,0],
 ['a3','acc','守りのネックレス',1,4,320,0,3,30],['a4','acc','星のネックレス',2,12,2200,12,4,60],
].map(a => ({ id: a[0], slot: a[1], name: a[2], rar: a[3], lv: a[4], price: a[5], atk: a[6], def: a[7], hp: a[8] }));
const IT = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const SK = [[3,'ファイアスラッシュ','a',2],[6,'サンダーアタック','a',2.5],[9,'ヒール','h',.3],[12,'クリティカルブレード','a',3]];
const AREAS = [
 ['はじまりの草原',['daily'],[['🟢','スライム'],['🐺','ウルフ'],['🐗','ビッグボア']]],
 ['迷いの森',['daily','travel'],[['👺','ゴブリン'],['🕷️','大グモ'],['🌳','エルダーツリー']]],
 ['炎の火山',['travel'],[['🔥','フレイム'],['🦎','サラマンダー'],['🐉','ファイアドラゴン']]],
 ['氷の洞窟',['travel','business'],[['🦇','アイスバット'],['🐻‍❄️','氷の魔獣'],['🧊','フロストゴーレム']]],
 ['古代遺跡',['business'],[['💀','スケルトン'],['🗿','ゴーレム'],['👁️','遺跡の守護者']]],
 ['魔王の城',['daily','travel','business'],[['🛡️','魔王軍の騎士'],['🦂','闇の魔獣'],['😈','魔王']]],
];
const STG = [];
AREAS.forEach((a, ai) => a[2].forEach((m, k) => STG.push({ id: ai + '-' + k, ai, k, g: STG.length, boss: k === 2, icon: m[0], name: m[1], cats: a[1] })));
const RV = { id: 'rv', g: 3, boss: false, icon: '👻', name: '苦手ゴースト', rv: true };
const SV = {
 sword: '<path d="M13 2l2 1-1 9-2 2-2-2-1-9 2-1zM6 15h12v2H6zM11 17h2v5h-2z"/>',
 staff: '<circle cx="12" cy="6" r="4"/><path d="M11 9h2v13h-2z"/>',
 shield: '<path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5z"/>',
 head: '<path d="M3 15a9 9 0 0118 0v3H3zM2 19h20v2H2z"/>',
 body: '<path d="M8 3l4 2 4-2 5 4-3 4v11H6V11L3 7z"/>',
 feet: '<path d="M7 3h6v10l7 3v4H5V3z"/>',
 ring: '<circle cx="12" cy="15" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 1l3 4h-6z"/>',
 neck: '<path d="M4 3c0 11 16 11 16 0" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 12l4 4-4 5-4-5z"/>',
};
const kindOf = it => it.slot === 'weapon' ? (it.id === 'w3' ? 'staff' : 'sword') : it.slot === 'acc' ? (['a1', 'a2'].includes(it.id) ? 'ring' : 'neck') : it.slot;
const ico = (it, z = 24) => `<svg viewBox="0 0 24 24" width="${z}" height="${z}" style="color:${RCOL[it.rar]};fill:currentColor">${SV[kindOf(it)]}</svg>`;
const BG = ['linear-gradient(#9fe3ff,#6fcf8f 70%,#3d8f55)', 'linear-gradient(#5a9a6a,#1f4a33)', 'linear-gradient(#ff9a4a,#8a1f10)', 'linear-gradient(#e6f6ff,#6bb4e6)', 'linear-gradient(#d9c08a,#6b5a45)', 'linear-gradient(#5a2a7a,#12061f)', 'linear-gradient(#162a66,#0f1d4a)'];
const fxHtml = () => !B || !B.fx ? '' : B.fx === 'o' ? '<div class="fx o"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/></svg></div>' : '<div class="fx x"><svg viewBox="0 0 100 100"><path d="M20 20L80 80M80 20L20 80"/></svg></div>';
let AC; const beep = ok => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); (ok ? [880, 1319] : [220, 165]).forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .1; o.type = ok ? 'sine' : 'square'; o.frequency.value = f; g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .1); }); } catch (e) {} };
const LK = {};   // 着せ替え画像(look_<胴装備ID>.jpg)があるか
const TIERS = [null, ['易しい', '中学', '英検5級〜2級'], ['普通', '高校', '英検準3級〜準1級'], ['難しい', '大学・社会人', '英検2級〜1級']];
const DM = [0, 1, 1.2, 1.5];   // 難しいほど報酬アップ
const TIME = 10000, FAST = 5000, MAXP = 5;

// ===== セーブ =====
const fresh = () => ({ lv: 1, exp: 0, gold: 0, stone: 0, inv: [{ id: 'w1', p: 0 }, { id: 'b1', p: 0 }], eq: { weapon: 0, body: 1 }, diff: 1, cl: {}, seen: {}, ws: {}, ans: 0, ok: 0 });
let S = (() => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return Object.assign(fresh(), s); } catch (e) {} return fresh(); })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// ===== 計算 =====
const need = l => 40 + l * l * 10;
const base = l => ({ hp: 50 + l * 12, atk: Math.round(6 + l * 2.4), def: Math.round(2 + l * 1.2), spd: 5 + l, mag: Math.round(4 + l * 1.5), crit: 5 });
const itemVal = (e, k) => e ? Math.round(IT[e.id][k] * (1 + .2 * e.p)) : 0;
function stats() {
  const t = base(S.lv);
  SLOTS.forEach(([k]) => { const e = S.inv[S.eq[k]]; t.atk += itemVal(e, 'atk'); t.def += itemVal(e, 'def'); t.hp += itemVal(e, 'hp'); });
  return t;
}
const FORM_LV = [1, 4, 8, 12, 16];   // 衣装が進化するレベル
const FORMS = [['leather', '革'], ['bronze', '銅'], ['iron', '鉄'], ['gold', 'ゴールド'], ['magic', '魔法のダイヤ']];
const formOf = l => FORM_LV.filter(v => v <= l).length - 1;
const heroImg = () => { const b = S.inv[S.eq.body]; return b && LK[b.id] ? `look_${b.id}.jpg` : `assets/hero/lv${formOf(S.lv) + 1}_${FORMS[formOf(S.lv)][0]}.jpg`; };
const rew = st => { const m = st.rv ? .6 : 1; return { exp: Math.round((25 + st.g * 12) * (st.boss ? 2 : 1) * m * DM[S.diff]), gold: Math.round((20 + st.g * 14) * (st.boss ? 2.5 : 1) * m * DM[S.diff]) }; };
const enemyOf = st => { const hp = Math.round((40 + st.g * 45) * (st.boss ? 1.8 : 1)); return { hp, mhp: hp, atk: Math.round((6 + st.g * 3) * (st.boss ? 1.3 : 1)), def: 1 + st.g * 2 }; };
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const TW = () => WORDS.filter(w => w.diff === S.diff);
const wstat = w => S.ws[w.id] || { c: 0, w: 0, m: 0 };
const isWeak = w => { const s = S.ws[w.id]; return s && s.w > 0 && s.m < 3; };

// ===== バトル =====
let WORDS = [], B = null, view = 'title', tab = 'mon', flash = '';
function startBattle(id) {
  const st = id === 'rv' ? RV : STG.find(s => s.id === id);
  const pool = TW().filter(w => !st.rv || isWeak(w));
  if (!pool.length) return;
  let q = []; while (q.length < 60) q = q.concat(shuffle(pool));
  const s = stats();
  B = { st, e: enemyOf(st), hp: s.hp, mhp: s.hp, q, qi: 0, combo: 0, msg: '', lock: true, rev: null, timer: null, cur: null };
  nextQ();
}
function nextQ() {
  const w = B.q[B.qi++];
  const tw = TW(), same = tw.filter(x => x.id !== w.id && x.category === w.category);
  const ch = shuffle([w, ...shuffle(same.length >= 3 ? same : tw.filter(x => x.id !== w.id)).slice(0, 3)]);
  B.cur = { w, ch }; B.lock = false; B.rev = null; B.fx = null; B.t0 = Date.now();
  view = 'battle'; render();
  B.timer = setTimeout(() => answer(-1), TIME);
}
function answer(i) {
  if (!B || B.lock) return;
  B.lock = true; clearTimeout(B.timer);
  const { w, ch } = B.cur, ok = i >= 0 && ch[i].id === w.id, el = Date.now() - B.t0, s = stats();
  const ws = S.ws[w.id] = wstat(w); S.ans++;
  if (ok) {
    S.ok++; ws.c++; ws.m = Math.min(5, ws.m + 1); B.combo++;
    let mult = B.combo >= 3 ? 1.3 : 1, tag = B.combo >= 3 ? `${B.combo}コンボ! ` : '';
    const sk = B.combo % 5 === 0 ? ([...SK].reverse().find(k => k[0] <= S.lv) || [0, '連続攻撃', 'a', 1.8]) : null;
    if (sk) { if (sk[2] === 'h') { B.hp = Math.min(B.mhp, B.hp + Math.round(B.mhp * sk[3])); tag += `✨${sk[1]}(HP回復) `; } else { mult *= sk[3]; tag += `✨${sk[1]}! `; } }
    const crit = Math.random() * 100 < s.crit + (el <= FAST ? 20 : 0); if (crit) { mult *= 2; tag += 'CRITICAL! '; }
    const dmg = Math.max(1, Math.round(s.atk * mult * (.9 + Math.random() * .2) - B.e.def * .5));
    B.e.hp = Math.max(0, B.e.hp - dmg); B.msg = `${tag}${dmg}ダメージ`;
  } else {
    ws.w++; ws.m = Math.max(0, ws.m - 2); B.combo = 0;
    const d = Math.max(1, Math.round(B.e.atk - s.def * .6)); B.hp = Math.max(0, B.hp - d);
    B.msg = `${i < 0 ? '時間切れ! ' : ''}反撃を受けた… ${d}ダメージ`;
  }
  B.rev = { sel: i }; B.fx = ok ? 'o' : 'x'; beep(ok); save(); render();
  const cur = B; setTimeout(() => { if (B !== cur) return; B.e.hp <= 0 ? finish(true) : B.hp <= 0 ? finish(false) : nextQ(); }, ok ? 900 : 1500);
}
function drop(st) {
  const b = st.boss, x = Math.random(), res = {};
  if (Math.random() < (b ? 1 : .3)) {
    let r = x < .01 + (b ? .05 : 0) ? 3 : x < .07 + (b ? .2 : 0) ? 2 : x < .3 + (b ? .3 : 0) ? 1 : 0, pool;
    while (!(pool = ITEMS.filter(i => i.rar === r && i.price !== 0)).length) r--;
    res.item = rnd(pool); S.inv.push({ id: res.item.id, p: 0 });
  }
  res.stone = (Math.random() < .4 ? 1 : 0) + (b ? 3 : 0); S.stone += res.stone;
  return res;
}
function finish(win) {
  clearTimeout(B.timer); const st = B.st, r = { win };
  if (win) {
    const rw = rew(st), old = S.lv; r.exp = rw.exp; r.gold = rw.gold; S.exp += rw.exp; S.gold += rw.gold;
    while (S.exp >= need(S.lv)) { S.exp -= need(S.lv); S.lv++; }
    if (S.lv > old) { const a = base(old), b = base(S.lv); r.up = { lv: S.lv, hp: b.hp - a.hp, atk: b.atk - a.atk, def: b.def - a.def,
      sk: SK.filter(k => k[0] > old && k[0] <= S.lv).map(k => k[1]), items: ITEMS.filter(i => i.lv > old && i.lv <= S.lv && i.price > 0).map(i => i.name), form: heroImg(), evo: formOf(old) !== formOf(S.lv) }; }
    Object.assign(r, drop(st)); S.cl[st.id] = (S.cl[st.id] || 0) + 1; S.seen[st.name] = (S.seen[st.name] || 0) + 1;
  }
  B.res = r; save(); view = 'result'; render();
}

// ===== 画面 =====
const hdr = t => `<div class="row"><button class="btn sm" data-a="go:home">◀ もどる</button><b>💰 ${S.gold}G</b></div><h2>${t}</h2>`;
const stTxt = (it, p) => [['攻', 'atk'], ['防', 'def'], ['HP', 'hp']].filter(x => it[x[1]]).map(x => `${x[0]}+${Math.round(it[x[1]] * (1 + .2 * p))}`).join(' ');
const card = (it, p, extra) => `<div class="card it" style="--c:${RCOL[it.rar]}"><div class="row"><b>${it.name}${p ? ` +${p}` : ''}</b><small style="color:${RCOL[it.rar]}">${RAR[it.rar]}</small></div><div class="dim">${stTxt(it, p)} ・ 必要Lv${it.lv}</div>${extra || ''}</div>`;
const slotName = k => { const e = S.inv[S.eq[k]]; return e ? `${IT[e.id].name}${e.p ? ' +' + e.p : ''}` : 'ー'; };
const unlocked = st => st.g === 0 || S.cl[STG[st.g - 1].id];
const diff = (e, slotKey) => {
  const cur = S.inv[S.eq[slotKey]];
  return ['atk', 'def', 'hp'].map((k, n) => { const d = itemVal(e, k) - itemVal(cur, k); return d ? `<span class="${d > 0 ? 'up' : 'dn'}">${['攻', '防', 'HP'][n]}${d > 0 ? '+' : ''}${d}</span>` : ''; }).join(' ');
};
const eqOf = k => S.inv[S.eq[k]];
const topRar = () => Math.max(-1, ...SLOTS.map(([k]) => { const e = eqOf(k); return e ? IT[e.id].rar : -1; }));
const totalPlus = () => SLOTS.reduce((n, [k]) => n + (eqOf(k) ? eqOf(k).p : 0), 0);
const badge = k => { const e = eqOf(k), it = e && IT[e.id]; return `<div class="bd" ${it ? `style="--c:${RCOL[it.rar]}" title="${it.name}"` : ''}>${it ? ico(it) + (e.p ? `<i>+${e.p}</i>` : '') : '·'}</div>`; };
const heroBox = s => `<div class="hb ${totalPlus() >= 5 ? 'sp' : ''}"><div class="col">${['head', 'weapon', 'shield', 'feet'].map(badge).join('')}</div><img class="hero ${s ? 's' : ''} r${topRar()}" src="${heroImg()}" alt="ヒロイン"><div class="col">${['body', 'acc1', 'acc2'].map(badge).join('')}</div></div>`;
const eqStrip = () => SLOTS.map(([k]) => { const e = eqOf(k); return e ? ico(IT[e.id], 18) : '・'; }).join(' ');
const eqKey = it => it.slot !== 'acc' ? it.slot : (S.eq.acc1 === undefined || S.eq.acc2 !== undefined ? 'acc1' : 'acc2');

const V = {
  title: () => `<h1>英単語<br>マジカルワールド</h1><img class="hero" src="${heroImg()}" alt="ヒロイン"><p class="msg">英単語を覚えて、ヒロインを強化し、ストーリーをクリアしよう!</p><button class="btn gold" data-a="go:home">▶ はじめる</button>`,
  home: () => { const s = stats(), n = need(S.lv); return `<h2>ホーム</h2><div class="card">${heroBox()}
<div class="row"><b>Lv ${S.lv}</b><span>${S.exp} / ${n} EXP</span></div><div class="bar xp"><i style="width:${S.exp / n * 100}%"></i></div>
<div class="dim" style="text-align:center">衣装:${FORMS[formOf(S.lv)][1]}(${FORM_LV[formOf(S.lv) + 1] ? `次の進化 Lv${FORM_LV[formOf(S.lv) + 1]}` : "最終形態"})</div><div class="grid2"><span>❤️ HP ${s.hp}</span><span>⚔️ 攻撃 ${s.atk}</span><span>🛡️ 防御 ${s.def}</span><span>💰 ${S.gold}G</span></div>
<div class="dim">${SLOTS.map(([k, l]) => `${l}:${slotName(k)}`).join(' / ')}</div></div>
<button class="btn gold" data-a="go:areas">⚔️ ダンジョンへ進む</button>
<div class="grid2"><button class="btn" data-a="go:shop">🛒 ショップ</button><button class="btn" data-a="go:equip">🔧 装備・強化</button><button class="btn" data-a="go:status">📊 ステータス</button><button class="btn" data-a="go:dex">📖 図鑑・復習</button><button class="btn" data-a="go:dressup">👗 着せ替え</button><button class="btn" data-a="go:settings">⚙️ 設定(${TIERS[S.diff][0]})</button></div>`; },
  dressup: () => `${hdr('着せ替え')}<div id="du-root"></div>`,
  settings: () => `${hdr('設定')}<div class="card"><b>難易度</b><div class="dim">出題される単語のレベルが変わります。難しいほど報酬が増えます。英検の級は目安です。</div>${[1, 2, 3].map(n => `<button class="btn ${S.diff === n ? 'gold' : ''}" style="margin-top:8px;text-align:left" data-a="diff:${n}">${S.diff === n ? '✅ ' : ''}${TIERS[n][0]}:${TIERS[n][1]}(${TIERS[n][2]})\n<small>${WORDS.filter(w => w.diff === n).length}語 ・ 報酬×${DM[n]}</small></button>`).join('')}</div>
<div class="card"><b>データ</b><button class="btn" style="margin-top:8px" data-a="reset">最初からやり直す(全データ削除)</button></div>`,
  status: () => { const s = stats(), b = base(S.lv); return `${hdr('ステータス')}<div class="card">${heroBox(1)}<div class="grid2">
<span>Lv ${S.lv}</span><span>EXP ${S.exp}/${need(S.lv)}</span><span>HP ${s.hp}</span><span>攻撃力 ${s.atk}</span><span>防御力 ${s.def}</span><span>素早さ ${b.spd}</span><span>魔力 ${b.mag}</span><span>会心率 ${b.crit}%</span></div></div>
<div class="card"><b>スキル</b>(5コンボごとに発動)${SK.map(k => `<div class="${S.lv >= k[0] ? '' : 'dim'}">${S.lv >= k[0] ? '✅' : '🔒Lv' + k[0]} ${k[1]}${k[2] === 'h' ? ' (HP回復)' : ` (威力×${k[3]})`}</div>`).join('')}</div>
<div class="card"><b>装備</b>${SLOTS.map(([k, l]) => `<div>${l}:${slotName(k)}</div>`).join('')}</div>`; },
  areas: () => `${hdr('ダンジョン')}${AREAS.map((a, ai) => `<div class="card"><b>${a[0]}</b><div class="dim">推奨Lv${1 + ai * 3}〜 ・ 難易度:${TIERS[S.diff][0]}(${TIERS[S.diff][1]})</div>${STG.filter(s => s.ai === ai).map(s => `<button class="btn" style="margin-top:6px" data-a="start:${s.id}" ${unlocked(s) ? '' : 'disabled'}>${unlocked(s) ? '' : '🔒 '}${s.icon} ${s.boss ? '【BOSS】' : ''}${s.name} ・ 推奨Lv${1 + Math.round(s.g * .9)} ${S.cl[s.id] ? `★${S.cl[s.id]}` : ''}</button>`).join('')}</div>`).join('')}`,
  battle: () => { const q = B.cur, rv = B.rev; return `${fxHtml()}<div class="row"><span>${B.st.name}</span><span>第${B.qi}問 ・ ${B.combo}コンボ</span></div>
<div class="card arena" style="background:linear-gradient(rgba(10,19,48,.3),rgba(10,19,48,.45)),${BG[B.st.ai === undefined ? 6 : B.st.ai]}"><div><img class="hero s r${topRar()}" src="${heroImg()}" alt=""><div class="dim">${eqStrip()}</div><div class="dim">Lv${S.lv} HP ${B.hp}/${B.mhp}</div><div class="bar hp"><i style="width:${B.hp / B.mhp * 100}%"></i></div></div>
<div class="foe"><div class="em">${B.st.icon}</div><div class="dim">HP ${B.e.hp}/${B.e.mhp}</div><div class="bar eh"><i style="width:${B.e.hp / B.e.mhp * 100}%"></i></div></div></div>
${rv ? '' : '<div class="tm"><i></i></div>'}<div class="msg">${B.msg}</div><div class="card"><div class="word">${q.w.en}</div></div>
${q.ch.map((c, i) => `<button class="btn ${rv && c.id === q.w.id ? 'ok' : rv && rv.sel === i ? 'ng' : ''}" data-a="ans:${i}" ${rv ? 'disabled' : ''}>${c.ja}</button>`).join('')}
<button class="btn sm" data-a="go:areas">撤退する</button>`; },
  result: () => { const r = B.res, u = r.up; return `${u ? `<div class="ov" data-a="close"><div class="big">LEVEL UP!</div><img class="hero s" src="${u.form}" alt=""><b>Lv ${u.lv}</b>${u.evo ? `<div class="up">✨ 進化! 衣装が「${FORMS[formOf(u.lv)][1]}」になった</div>` : ''}<div>HP +${u.hp} ・ 攻撃 +${u.atk} ・ 防御 +${u.def}</div>${u.sk.length ? `<div class="up">新スキル:${u.sk.join('、')}</div>` : ''}${u.items.length ? `<div class="up">装備可能に:${u.items.join('、')}</div>` : ''}<p class="dim">タップして続ける</p></div>` : ''}
<h2>${r.win ? 'VICTORY!' : '力尽きた…'}</h2><div class="card">${r.win ? `<div>経験値 +${r.exp} / ゴールド +${r.gold}G</div>${r.stone ? `<div>💎 強化石 +${r.stone}</div>` : ''}${r.item ? `<div style="color:${RCOL[r.item.rar]}">🎁 ${r.item.name} を手に入れた!(${RAR[r.item.rar]})</div>` : ''}` : '<div>間違えた単語は「図鑑・復習」で見直せます。装備を整えて再挑戦しよう。</div>'}</div>
<button class="btn gold" data-a="start:${B.st.id}">もう一度挑戦</button><button class="btn" data-a="go:areas">ダンジョンへ</button><button class="btn" data-a="go:home">ホームへ</button>`; },
  shop: () => `${hdr('ショップ')}<div class="dim">💎 強化石 ${S.stone}</div>${ITEMS.filter(i => i.price > 0).sort((a, b) => a.price - b.price).map(i => { const own = S.inv.some(e => e.id === i.id); return card(i, 0, `<button class="btn sm" style="margin-top:6px" data-a="buy:${i.id}" ${own || S.gold < i.price || S.lv < i.lv ? 'disabled' : ''}>${own ? '購入済み' : S.lv < i.lv ? `Lv${i.lv}で解放` : `${i.price}G で購入`}</button>`); }).join('')}`,
  equip: () => `${hdr('装備・強化')}${flash ? `<div class="msg">${flash}</div>` : ''}<div class="card">${heroBox(1)}</div><div class="dim">💎 強化石 ${S.stone} ・ 強化は最大+${MAXP}(成功率100%)</div>
<div class="card">${SLOTS.map(([k, l]) => `<div class="row"><span class="dim">${l}</span><span>${slotName(k)}</span></div>`).join('')}</div>
${S.inv.map((e, i) => { const it = IT[e.id], k = eqKey(it), on = Object.values(S.eq).includes(i), g = 60 * (e.p + 1) * (it.rar + 1), st = e.p + 1;
  return card(it, e.p, `<div class="dim">${on ? '装備中' : diff(e, k)}</div><div class="row" style="margin-top:6px"><button class="btn sm" data-a="eq:${i}" ${on || S.lv < it.lv ? 'disabled' : ''}>${on ? '装備中' : '装備'}</button><button class="btn sm" data-a="up:${i}" ${e.p >= MAXP || S.gold < g || S.stone < st ? 'disabled' : ''}>${e.p >= MAXP ? 'MAX' : `強化 ${g}G+💎${st}`}</button></div>`); }).join('')}`,
  dex: () => { const wk = TW().filter(isWeak), acc = S.ans ? Math.round(S.ok / S.ans * 100) : 0;
    const tabs = `<div class="tabs">${[['mon', 'モンスター'], ['word', '英単語'], ['rev', '復習']].map(t => `<button class="btn ${tab === t[0] ? 'on' : ''}" data-a="tab:${t[0]}">${t[1]}</button>`).join('')}</div>`;
    const sum = `<div class="card dim">学習記録:回答${S.ans}回 ・ 正答率${acc}% ・ 習得${TW().filter(w => wstat(w).m >= 4).length}/${TW().length}語(${TIERS[S.diff][0]})</div>`;
    const body = tab === 'mon' ? STG.map(s => `<div class="card row"><span>${S.seen[s.name] ? s.icon + ' ' + s.name : '？？？'}</span><span class="dim">討伐${S.seen[s.name] || 0}</span></div>`).join('')
      : tab === 'word' ? TW().map(w => { const t = wstat(w); return `<div class="card row"><span><b>${w.en}</b> ${w.ja}</span><span class="dim">${'★'.repeat(t.m)}${'☆'.repeat(5 - t.m)} ${t.c}/${t.w}</span></div>`; }).join('')
      : `<button class="btn gold" data-a="start:rv" ${wk.length >= 3 ? '' : 'disabled'}>${wk.length >= 3 ? '👻 苦手特訓バトル' : '苦手単語が3つたまると特訓できます'}</button>` + (wk.map(w => `<div class="card row"><span><b>${w.en}</b> ${w.ja}</span><span class="dim">✖${wstat(w).w}</span></div>`).join('') || '<div class="dim">苦手な単語はまだありません</div>');
    return `${hdr('図鑑・復習')}${sum}${tabs}${body}`; },
};
function render() { document.getElementById('app').innerHTML = V[view](); window.scrollTo(0, 0); if (view === 'dressup' && window.DressUp) DressUp.mount(document.getElementById('du-root')); }

// ===== 操作 =====
const A = {
  go: v => { if (B) { clearTimeout(B.timer); B = null; } flash = ''; view = v; render(); },
  start: id => { startBattle(id); },
  ans: i => answer(+i),
  close: () => { B.res.up = null; render(); },
  diff: n => { S.diff = +n; save(); render(); },
  reset: () => { if (confirm('レベル・装備・学習記録をすべて消して最初からやり直します。よろしいですか?')) { S = fresh(); save(); view = 'home'; render(); } },
  tab: t => { tab = t; render(); },
  buy: id => { const i = IT[id]; if (S.gold < i.price || S.lv < i.lv || S.inv.some(e => e.id === id)) return; S.gold -= i.price; S.inv.push({ id, p: 0 }); save(); render(); },
  eq: n => { const i = +n, it = IT[S.inv[i].id]; if (S.lv < it.lv) return; S.eq[eqKey(it)] = i; save(); render(); },
  up: n => { const e = S.inv[+n], it = IT[e.id], g = 60 * (e.p + 1) * (it.rar + 1), s = e.p + 1; if (e.p >= MAXP || S.gold < g || S.stone < s) return;
    S.gold -= g; S.stone -= s; e.p++; flash = `✨ ${it.name} が +${e.p} に強化された!`; save(); render(); },
};
document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; const [a, ...r] = t.dataset.a.split(':'); if (A[a]) A[a](...r); });
fetch('words.json').then(r => r.json()).then(w => { WORDS = w; render(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
ITEMS.filter(i => i.slot === 'body').forEach(i => { const im = new Image(); im.onload = () => { LK[i.id] = true; if (['title', 'home', 'status', 'equip'].includes(view)) render(); }; im.src = `look_${i.id}.jpg`; });
