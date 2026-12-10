// 出来事の通知役。機能同士はここを通してつながる(モンスター機能などはon()で追加するだけ)
const handlers = {};
export const on = (name, fn) => (handlers[name] ??= []).push(fn);
export const emit = (name, data) => (handlers[name] || []).forEach(fn => fn(data));
