// 4択問題の作成と判定。判定結果は'answer'として通知するだけ
import { emit } from './events.js';

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

export function makeQuiz(words, count = 10) {
  return shuffle(words).slice(0, count).map(word => {
    const same = words.filter(x => x.id !== word.id && x.category === word.category);
    const pool = same.length >= 3 ? same : words.filter(x => x.id !== word.id);
    return { word, choices: shuffle([word, ...shuffle(pool).slice(0, 3)]) };
  });
}

export function answer(question, choice) {
  const correct = choice.id === question.word.id;
  emit('answer', { id: question.word.id, correct });
  return correct;
}
