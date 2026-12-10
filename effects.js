// 効果音(ブラウザ内で合成)とレベルアップ演出
let ctx;
function tones(freqs, step = 0.12) {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      const t = ctx.currentTime + i * step;
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + step * 0.95);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + step);
    });
  } catch (e) {}
}
export const sfx = {
  ok: () => tones([660, 880], 0.08),
  ng: () => tones([220, 165], 0.14),
  levelUp: () => tones([523, 659, 784, 1047, 784, 1047], 0.11),
};

export function floatText(parent, text) {
  const s = document.createElement('span');
  s.className = 'float'; s.textContent = text;
  parent.appendChild(s);
  setTimeout(() => s.remove(), 900);
}

export function showLevelUp({ level, title }) {
  sfx.levelUp();
  const o = document.getElementById('lvup');
  o.querySelector('.lv').textContent = `Lv ${level}`;
  o.querySelector('.ttl').textContent = `称号「${title}」`;
  o.hidden = false;
  o.classList.remove('show'); void o.offsetWidth; o.classList.add('show');
}
