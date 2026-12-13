import { state, save, reset } from './state.js';
import { need, setTitles, titleFor } from './progression.js';
import { makeQuiz, answer } from './quiz.js';
import { on, emit } from './events.js';
import { sfx, floatText, showLevelUp } from './effects.js';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// 進化の段階: [このレベルから, 画像]
const HEROES = [[1, 'hero1.jpg'], [5, 'hero2.jpg'], [10, 'hero3.jpg']];
const heroFor = l => HEROES.filter(h => h[0] <= l).pop()[1];

// バトルの設定(ここを変えると難しさが変わる)
const TIME_MS = 10000;       // 1問の制限時間
const SKILL_MS = 5000;       // この時間内に正解でアンサースキル
const HERO_HP = 5;           // 主人公のHP(不正解・時間切れで1減る)
const DMG = 10, SKILL_DMG = 25;
const ENEMY_HP = [30, 50];   // 通常の敵 / ボス
const CLEAR_EXP = 50;        // クエストクリアのボーナスEXP
const REVIEW_MIN = 3;        // 苦手ダンジョンに必要な苦手単語数
const CAT = { daily: '日常', travel: '旅行', business: 'ビジネス', all: '全部', review: '復習' };

let words = [], stages = [], b = null;

async function init() {
  const [w, t, s] = await Promise.all(['words.json', 'titles.json', 'stages.json'].map(u => fetch(u).then(r => r.json())));
  words = w; stages = s; setTitles(t);
  on('levelup', d => {
    showLevelUp(d);
    $('#lvup-hero').src = heroFor(d.level);
    $('#lvup .evo').hidden = heroFor(d.level) === heroFor(d.level - 1);
  });
  on('exp', ({ gain, bonus }) => floatText($('#battle-stage'), `+${gain} EXP${bonus ? ' 連続ボーナス!' : ''}`));
  $$('[data-go]').forEach(el => el.addEventListener('click', () => go(el.dataset.go)));
  $('#lvup').addEventListener('click', () => { $('#lvup').hidden = true; });
  show('home');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
}

function go(target) {
  stopBattle();
  if (target === 'reset') {
    if (confirm('レベルと記録をすべて消します。よろしいですか?')) { reset(); show('home'); }
    return;
  }
  if (target === 'stages') renderStages();
  show(target);
}

function show(view) {
  $$('[data-view]').forEach(s => { s.hidden = s.dataset.view !== view; });
  renderPlayer();
}

function renderPlayer() {
  const l = state.level, n = need(l);
  $$('.hero').forEach(e => { e.src = heroFor(l); });
  $$('.p-lv').forEach(e => { e.textContent = `Lv ${l}`; });
  $$('.p-title').forEach(e => { e.textContent = titleFor(l); });
  $$('.p-exp').forEach(e => { e.textContent = `${state.exp} / ${n} EXP`; });
  $$('.bar:not(.foebar) i').forEach(e => { e.style.width = `${(state.exp / n) * 100}%`; });
  $('#s-correct').textContent = state.totalCorrect;
  $('#s-words').textContent = Object.keys(state.wordStats).length;
}

// ---- クエスト選択 ----
const weakWords = () => words.filter(w => { const s = state.wordStats[w.id]; return s && s.wrong > s.correct; });
const targetsFor = st => st.category === 'review' ? weakWords()
  : st.category === 'all' ? words : words.filter(w => w.category === st.category);

function renderStages() {
  const box = $('#stage-list'); box.innerHTML = '';
  stages.forEach(st => {
    let lock = '';
    if (state.level < st.minLevel) lock = `🔒 Lv${st.minLevel}で解放`;
    else if (st.category === 'review' && weakWords().length < REVIEW_MIN)
      lock = `🔒 苦手単語が${REVIEW_MIN}つたまると挑戦できます(いま${weakWords().length}つ)`;
    const btn = document.createElement('button');
    btn.className = 'stagebtn';
    btn.textContent = `${st.enemy} ${st.name}\n${lock || `${CAT[st.category]} ・ クリア${state.cleared[st.id] || 0}回`}`;
    btn.disabled = !!lock;
    btn.onclick = () => startBattle(st);
    box.append(btn);
  });
}

// ---- バトル ----
const later = (ms, fn) => { const cur = b; setTimeout(() => { if (b && b === cur) fn(); }, ms); };
const hit = el => { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); };

function stopBattle() { if (b) clearTimeout(b.timer); b = null; }

function startBattle(st) {
  b = {
    st, qi: 0, hp: HERO_HP, ei: 0, locked: true, timer: null,
    queue: makeQuiz(words, targetsFor(st), 40),
    enemies: [
      { icon: st.enemy, name: st.enemyName, max: ENEMY_HP[0], hp: ENEMY_HP[0] },
      { icon: st.boss, name: st.bossName, max: ENEMY_HP[1], hp: ENEMY_HP[1] },
    ],
  };
  $('#b-hero').src = heroFor(state.level);
  $('#b-stage').textContent = st.name;
  $('#streak').textContent = '';
  $('#timer-wrap').hidden = false;
  show('battle'); renderFoe(); renderHearts(); next();
}

function renderFoe() {
  const e = b.enemies[Math.min(b.ei, b.enemies.length - 1)];
  $('#b-enemy').textContent = e.icon;
  $('#b-ename').textContent = `${e.name}  HP ${e.hp}/${e.max}`;
  $('#b-ehp').style.width = `${(e.hp / e.max) * 100}%`;
}
const renderHearts = () => { $('#b-hearts').textContent = '❤️'.repeat(b.hp) + '🖤'.repeat(HERO_HP - b.hp); };

function next() {
  if (b.qi >= b.queue.length) return finish(false);
  const q = b.q = b.queue[b.qi++];
  b.locked = false;
  $('#q-word').textContent = q.word.en;
  $('#q-hint').textContent = '正しい意味を選ぼう';
  const box = $('#choices'); box.innerHTML = '';
  q.choices.forEach(c => {
    const btn = document.createElement('button');
    btn.textContent = c.ja;
    btn.onclick = () => resolve(c, btn);
    box.append(btn);
  });
  const bar = $('#b-timer');
  bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth;
  bar.style.transition = `width ${TIME_MS}ms linear`; bar.style.width = '0%';
  b.t0 = Date.now();
  b.timer = setTimeout(() => resolve(null, null), TIME_MS);
}

function resolve(choice, btn) {
  if (!b || b.locked) return;
  b.locked = true; clearTimeout(b.timer);
  const elapsed = Date.now() - b.t0, q = b.q;
  const bar = $('#b-timer');
  bar.style.transition = 'none'; bar.style.width = `${Math.max(0, 100 - (elapsed / TIME_MS) * 100)}%`;
  let ok = false;
  if (choice) ok = answer(q, choice);
  else emit('answer', { id: q.word.id, correct: false });   // 時間切れ
  $$('#choices button').forEach(x => { x.disabled = true; if (x.textContent === q.word.ja) x.classList.add('ok'); });

  if (ok) {
    const skill = elapsed <= SKILL_MS, dmg = skill ? SKILL_DMG : DMG;
    const foe = b.enemies[b.ei];
    foe.hp = Math.max(0, foe.hp - dmg);
    sfx.ok(); hit($('#b-enemy'));
    floatText($('.foe'), `${skill ? '✨アンサースキル! ' : ''}-${dmg}`);
    renderFoe();
    if (foe.hp === 0) b.ei++;
  } else {
    if (btn) btn.classList.add('ng');
    if (!choice) $('#q-hint').textContent = '時間切れ!';
    sfx.ng(); b.hp--; hit($('#b-hero')); renderHearts();
  }
  $('#streak').textContent = state.streak >= 2 ? `${state.streak}連続正解` : '';

  if (b.ei >= b.enemies.length) return later(900, () => finish(true));
  if (b.hp <= 0) return later(900, () => finish(false));
  later(ok ? 700 : 1400, next);
}

function finish(win) {
  clearTimeout(b.timer);
  $('#timer-wrap').hidden = true;
  const box = $('#choices'); box.innerHTML = '';
  if (win) {
    state.cleared[b.st.id] = (state.cleared[b.st.id] || 0) + 1;
    save();
    $('#q-word').textContent = 'クエストクリア!';
    $('#q-hint').textContent = `${b.st.name}を突破! +${CLEAR_EXP} EXP`;
    emit('bonus', { exp: CLEAR_EXP });
  } else {
    $('#q-word').textContent = '力尽きた…';
    $('#q-hint').textContent = '間違えた単語は「苦手ダンジョン」で復習できます';
  }
  const btn = document.createElement('button');
  btn.className = 'primary'; btn.textContent = 'クエスト選択へ';
  btn.onclick = () => go('stages');
  box.append(btn);
}

init();
