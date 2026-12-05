/* 诊断：对局为什么跑不完 */
const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, '..', 'js');
const files = ['sgs_data.js', 'sgs_generals.js', 'sgs_extra.js', 'card.js',
  'custom_skill.js', 'hero.js', 'ask.js', 'engine.js', 'turn.js',
  'tricks.js', 'skills.js', 'ai.js'];

let code = '';
for (const f of files) code += fs.readFileSync(path.join(base, f), 'utf8') + '\n';

const sandbox = `
${code}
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

let asks = 0;
const hist = {};
eng.responder = (a) => {
  asks++;
  const key = a.kind + ':' + (a.id || '');
  hist[key] = (hist[key] || 0) + 1;
  eng.aiAnswer(a);
};

try {
  eng.run();
} catch (e) {
  console.log('异常:', e.message);
}

console.log('结束:', eng.over, '胜者:', eng.winner);
console.log('询问次数:', asks);
console.log('存活:', eng.players.map(p => p.name + ':' + p.hp + '/' + p.maxHp).join(' '));
console.log('回合数:', eng.turn);
const top = Object.entries(hist).sort((a, b) => b[1] - a[1]).slice(0, 8);
console.log('最常见询问:');
for (const [k, v] of top) console.log('   ', k, '=', v);
`;

fs.writeFileSync(path.join(__dirname, '_diag.js'), sandbox);
require('./_diag.js');
