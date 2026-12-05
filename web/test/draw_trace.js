/* 诊断 draw 流程：把 Board 内部状态和绘制调用打出来 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const base = path.join(__dirname, '..', 'js');
const files = ['sgs_data.js', 'sgs_generals.js', 'sgs_extra.js', 'card.js',
  'custom_skill.js', 'hero.js', 'ask.js', 'engine.js', 'turn.js',
  'tricks.js', 'skills.js', 'ai.js', 'board.js'];

let code = '';
for (const f of files) code += fs.readFileSync(path.join(base, f), 'utf8') + '\n';

const calls = [];
const ctx2d = new Proxy({}, {
  get(t, k) {
    if (k === 'measureText') return () => ({ width: 20 });
    if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
    if (k === 'fillText') return (txt) => calls.push('text:' + txt);
    if (k === 'fillRect') return (x, y, w, h) => calls.push('rect:' + [x, y, w, h].join(','));
    if (k === 'fill') return () => calls.push('fill');
    if (k === 'stroke') return () => calls.push('stroke');
    return () => {};
  },
  set(t, k, v) { calls.push('set:' + k); return true; }
});

const sandbox = {
  console, Math, JSON, Date, String, Number, Array, Object, Map, Set,
  requestAnimationFrame: (f) => f(),
  setTimeout: (f) => f(),
  window: { devicePixelRatio: 1, innerWidth: 1100, innerHeight: 544, addEventListener() {} },
  __calls: calls,
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

sandbox.document = {
  getElementById(id) {
    if (id === 'board') {
      return { clientWidth: 1100, clientHeight: 544, width: 0, height: 0,
        getContext: () => ctx2d, style: {} };
    }
    return { innerHTML: '', appendChild() {}, classList: { add() {}, remove() {} },
      textContent: '', style: {} };
  },
  createElement: () => ({ style: {}, classList: { add() {}, toggle() {} }, appendChild() {} })
};

const script = `
General.loadBuiltin();
const eng = new Engine();
const heroes = [];
const all = General.all();
for (let i = 0; i < 5; i++) {
  const h = new Hero(i);
  h.name = i === 0 ? '我' : ('电脑' + i);
  const g = all[i % all.length];
  h.general = g.name; h.faction = g.faction; h.maxHp = g.maxHp; h.hp = g.maxHp;
  h.customs = g.customs.slice();
  heroes.push(h);
}
eng.start(heroes);
Board.canvas = document.getElementById('board');
Board.ctx = Board.canvas.getContext('2d');
try {
  Board.draw(eng, 0, { isTarget: () => false, chosen: [] });
} catch (e) {
  this.__err = e.message + ' @ ' + (e.stack || '').split('\\n')[1];
}
this.__n = { players: eng.players.length };
`;

vm.runInContext(code + script, sandbox);

console.log('players:', sandbox.__n.players);
if (sandbox.__err) console.log('绘制异常:', sandbox.__err);
console.log('绘制调用次数:', calls.length);
console.log('前 24 次调用:');
for (const c of calls.slice(0, 24)) console.log('   ', c);
