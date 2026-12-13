// EXPとレベルの計算
import { state, save } from './state.js';
import { on, emit } from './events.js';

export const EXP_PER_CORRECT = 10;
export const STREAK_BONUS = 5;
export const need = level => 50 + level * 20;   // 次のレベルまでの必要EXP

let titles = [];
export const setTitles = t => { titles = t; };
export const titleFor = level => titles.filter(t => t.level <= level).pop()?.title ?? '';

on('answer', ({ id, correct }) => {
  const w = (state.wordStats[id] ??= { correct: 0, wrong: 0 });
  if (correct) {
    w.correct++; state.totalCorrect++; state.streak++;
    const bonus = state.streak % 3 === 0;
    const gain = EXP_PER_CORRECT + (bonus ? STREAK_BONUS : 0);
    emit('exp', { gain, bonus });
    addExp(gain);
  } else {
    w.wrong++; state.streak = 0;
  }
  save();
});

function addExp(gain) {
  state.exp += gain;
  while (state.exp >= need(state.level)) {
    state.exp -= need(state.level);
    state.level++;
    emit('levelup', { level: state.level, title: titleFor(state.level) });
  }
}
on('bonus', ({ exp }) => { addExp(exp); save(); });   // クエストクリア報酬など
