// 4択問題の作成と判定。判定結果は'answer'として通知するだけ
import { emit } from './events.js';

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

// all: 選択肢の候補にする全単語 / targets: 出題する単語
export function makeQuiz(all, targets, count = 10) {
  let pool = [];
  while (pool.length < count) pool = pool.concat(shuffle(targets));
  return pool.slice(0, count).map(word => {
    const same = all.filter(x => x.id !== word.id && x.category === word.category);
    const others = same.length >= 3 ? same : all.filter(x => x.id !== word.id);
    return { word, choices: shuffle([word, ...shuffle(others).slice(0, 3)]) };
  });
}

export function answer(question, choice) {
  const correct = choice.id === question.word.id;
  emit('answer', { id: question.word.id, correct });
  return correct;
}
