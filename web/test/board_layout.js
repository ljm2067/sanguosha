/* 诊断：检查 canvas 尺寸和座位计算 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const base = path.join(__dirname, '..', 'js');
const files = ['sgs_data.js', 'sgs_generals.js', 'sgs_extra.js', 'card.js',
  'custom_skill.js', 'hero.js', 'ask.js', 'engine.js', 'turn.js',
  'tricks.js', 'skills.js', 'ai.js', 'board.js'];
let code = '';
for (const f of files) code += fs.readFileSync(path.join(base, f), 'utf8') + '\n';

// 模拟一个 1100x544 的画布
const ctx2d = new Proxy({}, {
  get(t, k) {
    if (k === 'measureText') return () => ({ width: 20 });
    if (k === 'createLinearGradient') return () => ({ addColorStop() {} });
    return () => {};
  },
  set() { return true; }
});

const sandbox = {
  console, Math, JSON, Date, String, Number, Array, Object, Map, Set,
  requestAnimationFrame: (f) => f(),
  setTimeout: (f) => f(),
  window: { devicePixelRatio: 1, innerWidth: 1100, innerHeight: 544, addEventListener() {} },
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

sandbox.document = {
  getElementById(id) {
    if (id === 'board') {
      return {
        clientWidth: 1100, clientHeight: 544,
        width: 0, height: 0,
        getContext: () => ctx2d,
        style: {},
      };
    }
    return { innerHTML: '', appendChild() {}, classList: { add() {}, remove() {} } };
  }
};

vm.runInContext(code + `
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
Board.layout();
Board.compute(eng, 0);
this.__out = {
  W: Board.W, H: Board.H,
  seats: Board.seats.map(s => ({seat: s.seat, x: Math.round(s.x), y: Math.round(s.y), w: Math.round(s.w), h: Math.round(s.h)})),
  me: Board.me, pile: Board.pile
};
`, sandbox);

const o = sandbox.__out;
console.log('画布尺寸:', o.W, 'x', o.H);
console.log('座位数:', o.seats.length);
for (const s of o.seats) console.log('  座位', s.seat, '→', s.x, s.y, s.w + 'x' + s.h);
console.log('自己:', JSON.stringify(o.me));
console.log('牌堆:', JSON.stringify(o.pile));

let ok = o.W > 0 && o.seats.length === 4;
const bad = o.seats.filter(s => s.w < 20 || s.h < 20 || s.y + s.h > o.H);
if (bad.length) { console.log('尺寸异常:', JSON.stringify(bad)); ok = false; }
console.log(ok ? 'BOARD OK' : 'BOARD FAILED');
