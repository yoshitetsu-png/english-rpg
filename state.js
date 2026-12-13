// セーブデータ。形式を変えたらVERSIONを上げ、load()で古いデータを変換する
const KEY = 'eigo-rpg-save';
const VERSION = 1;
const fresh = () => ({ version: VERSION, level: 1, exp: 0, totalCorrect: 0, streak: 0, wordStats: {}, cleared: {} });

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.version === VERSION) return { ...fresh(), ...s };
  } catch (e) {}
  return fresh();
}

export const state = load();
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}
export function reset() {
  Object.assign(state, fresh());
  save();
}
