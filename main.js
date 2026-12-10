import { state, reset } from './state.js';
import { need, setTitles, titleFor } from './progression.js';
import { makeQuiz, answer } from './quiz.js';
import { on } from './events.js';
import { sfx, floatText, showLevelUp } from './effects.js';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const HEROES = [[1, '🧒'], [5, '🧑‍🎒'], [10, '🧙'], [20, '🤴']];   // レベル帯ごとの主人公
const heroFor = l => HEROES.filter(h => h[0] <= l).pop()[1];

let words = [], quiz = [], qi = 0, score = 0;

async function init() {
  const [w, t] = await Promise.all(['data/words.json', 'data/titles.json'].map(u => fetch(u).then(r => r.json())));
  words = w; setTitles(t);
  on('levelup', showLevelUp);
  on('exp', ({ gain, bonus }) => floatText($('#quiz-stage'), `+${gain} EXP${bonus ? ' 連続ボーナス!' : ''}`));
  $$('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
  $('#lvup').addEventListener('click', () => { $('#lvup').hidden = true; });
  show('home');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
}

function go(target) {
  if (target === 'start') return start();
  if (target === 'reset') {
    if (confirm('レベルと記録をすべて消します。よろしいですか?')) { reset(); show('home'); }
    return;
  }
  show(target);
}

function show(view) {
  $$('[data-view]').forEach(s => { s.hidden = s.dataset.view !== view; });
  renderPlayer();
}

function renderPlayer() {
  const l = state.level, n = need(l);
  $$('.hero').forEach(e => { e.textContent = heroFor(l); });
  $$('.p-lv').forEach(e => { e.textContent = `Lv ${l}`; });
  $$('.p-title').forEach(e => { e.textContent = titleFor(l); });
  $$('.p-exp').forEach(e => { e.textContent = `${state.exp} / ${n} EXP`; });
  $$('.bar i').forEach(e => { e.style.width = `${(state.exp / n) * 100}%`; });
  $('#s-correct').textContent = state.totalCorrect;
  $('#s-words').textContent = Object.keys(state.wordStats).length;
}

function start() {
  quiz = makeQuiz(words); qi = 0; score = 0;
  $('#streak').textContent = '';
  show('quiz'); next();
}

function next() {
  const box = $('#choices'); box.innerHTML = '';
  if (qi >= quiz.length) {
    $('#q-count').textContent = '冒険の結果';
    $('#q-word').textContent = `${score} / ${quiz.length} 正解`;
    $('#q-hint').textContent = 'おつかれさま。また冒険に出よう';
    const b = document.createElement('button');
    b.className = 'primary'; b.textContent = '村に戻る';
    b.onclick = () => show('home');
    box.append(b);
    return;
  }
  const q = quiz[qi];
  $('#q-count').textContent = `${qi + 1} / ${quiz.length}`;
  $('#q-word').textContent = q.word.en;
  $('#q-hint').textContent = '正しい意味を選ぼう';
  q.choices.forEach(c => {
    const b = document.createElement('button');
    b.textContent = c.ja;
    b.onclick = () => pick(q, c, b);
    box.append(b);
  });
}

function pick(q, choice, btn) {
  const ok = answer(q, choice);
  $$('#choices button').forEach(b => { b.disabled = true; if (b.textContent === q.word.ja) b.classList.add('ok'); });
  if (ok) { score++; sfx.ok(); } else { btn.classList.add('ng'); sfx.ng(); }
  $('#streak').textContent = state.streak >= 2 ? `${state.streak}連続正解` : '';
  qi++;
  setTimeout(next, ok ? 700 : 1400);
}

init();
