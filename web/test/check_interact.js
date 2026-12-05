/* 交互流程自检：模拟「界面点牌 → 引擎继续 → 产生下一次询问」
   专门防止 running 标志卡死导致「点完牌界面变成无询问、再也动不了」 */
const fs = require('fs');
const path = require('path');

const base = path.join(__dirname, '..', 'js');
const files = ['sgs_data.js', 'sgs_generals.js', 'sgs_extra.js', 'card.js',
  'custom_skill.js', 'hero.js', 'ask.js', 'engine.js', 'turn.js',
  'tricks.js', 'skills.js', 'skills_impl.js', 'skills_hook.js',
  'skills_wusheng.js', 'ai.js'];

let code = '';
for (const f of files) code += fs.readFileSync(path.join(base, f), 'utf8') + '\n';

const sandbox = `
${code}
General.loadBuiltin();

class NeedUI extends Error {
  constructor(ask) { super('need ui'); this.ask = ask; }
}

let ok = 0, fail = 0;

// 完全复刻 App.runLoop 的驱动方式（用循环，避免递归太深）
function drive(eng, onAsk, maxSteps) {
  const limit = maxSteps || 500;
  for (let steps = 0; steps < limit; steps++) {
    try {
      if (eng.running) eng.running = false;   // 与修复后的 runLoop 一致
      eng.run();
    } catch (e) {
      if (e instanceof NeedUI) {
        const again = onAsk(e.ask);
        if (again === 'stop') return 'stop';
        continue;
      }
      return 'error:' + e.message;
    }
    return eng.over ? 'over' : 'end';
  }
  return 'stuck';
}

// 1) 玩家点一张牌后，必须能继续产生询问（复现原 bug 的场景）
try {
  const eng = new Engine();
  const heroes = [];
  const names = ['羂索', '马超', '张角', '许褚', '夏侯惇'];
  for (let i = 0; i < 5; i++) {
    const g = General.byName(names[i]);
    const h = new Hero(i);
    h.name = i === 0 ? '我' : ('电脑' + i);
    h.general = g.name; h.faction = g.faction; h.maxHp = g.maxHp; h.hp = g.maxHp;
    h.role = i === 0 ? 'king' : 'rebel'; h.king = i === 0;
    h.customs = g.customs.slice();
    heroes.push(h);
  }
  eng.start(heroes);

  let uiAsks = 0, acted = 0;
  eng.responder = (a) => {
    if (a.seat !== 0) { eng.aiAnswer(a); return; }
    throw new NeedUI(a);
  };

  const r = drive(eng, (a) => {
    uiAsks++;
    if (a.act) {
      // 出牌阶段：挑一张能出的牌（跳过结束出牌）
      let pick = -1;
      for (let i = 0; i < a.labels.length; i++) {
        if (a.labels[i] !== '结束出牌' && a.labels[i].charAt(0) !== '〔') { pick = i; break; }
      }
      if (pick >= 0 && acted < 3) { acted++; a.answer = pick; }
      else a.answer = a.labels.length - 1;   // 结束出牌
    } else if (a.cards.length) {
      a.answers = [0]; a.answer = 0;
    } else if (a.seats.length) {
      a.answers = [a.seats[0]]; a.answer = a.seats[0];
    } else {
      a.answer = 0;
    }
    a.clamp();
    return 'go';
  }, 3000);

  if (acted === 0) {
    console.log('  [FAIL] 一张牌都没能出出去');
    fail++;
  } else if (uiAsks < 3) {
    console.log('  [FAIL] 出牌后询问数异常少：' + uiAsks);
    fail++;
  } else if (r === 'error' || (r || '').indexOf('error:') === 0) {
    console.log('  [FAIL] 引擎报错：' + r);
    fail++;
  } else {
    console.log('  [OK] 点牌后正常继续：出牌 ' + acted + ' 次，共 ' + uiAsks + ' 次询问，结果 ' + r);
    ok++;
  }
} catch (e) {
  console.log('  [FAIL] 异常：' + e.message);
  fail++;
}

// 2) running 异常后必须被复位（直接测 finally）
try {
  const eng = new Engine();
  const heroes = [];
  for (let i = 0; i < 3; i++) {
    const g = General.byName('刘备');
    const h = new Hero(i);
    h.name = 'p' + i; h.general = g.name; h.faction = g.faction;
    h.maxHp = 4; h.hp = 4; h.role = i === 0 ? 'king' : 'rebel'; h.king = i === 0;
    heroes.push(h);
  }
  eng.start(heroes);
  eng.responder = () => { throw new Error('boom'); };
  try { eng.run(); } catch (e) { }
  if (eng.running) {
    console.log('  [FAIL] 异常后 running 仍为 true');
    fail++;
  } else {
    console.log('  [OK] 异常中断后 running 已复位');
    ok++;
  }
} catch (e) {
  console.log('  [FAIL] 异常：' + e.message);
  fail++;
}

// 3) 连续多次出牌不卡死
try {
  const eng = new Engine();
  const heroes = [];
  const names = ['黄盖', '关羽', '张飞', '赵云', '马超'];
  for (let i = 0; i < 5; i++) {
    const g = General.byName(names[i]);
    const h = new Hero(i);
    h.name = 'p' + i; h.general = g.name; h.faction = g.faction;
    h.maxHp = g.maxHp; h.hp = g.maxHp;
    h.role = i === 0 ? 'king' : 'rebel'; h.king = i === 0;
    h.customs = g.customs.slice();
    heroes.push(h);
  }
  eng.start(heroes);
  eng.responder = (a) => {
    if (a.seat !== 0) { eng.aiAnswer(a); return; }
    throw new NeedUI(a);
  };
  let n = 0;
  const r = drive(eng, (a) => {
    n++;
    if (a.act) a.answer = a.labels.length - 1;   // 直接结束出牌
    else if (a.cards.length) { a.answers = [0]; a.answer = 0; }
    else if (a.seats.length) { a.answers = [a.seats[0]]; a.answer = a.seats[0]; }
    else a.answer = 0;
    a.clamp();
    return 'go';
  }, 3000);
  if ((r || '').indexOf('error:') === 0) {
    console.log('  [FAIL] 多回合后报错：' + r);
    fail++;
  } else {
    console.log('  [OK] 连跑 ' + n + ' 次询问不卡死，结果 ' + r);
    ok++;
  }
} catch (e) {
  console.log('  [FAIL] 异常：' + e.message);
  fail++;
}

console.log(fail === 0 ? 'INTERACT OK (' + ok + ')' : 'INTERACT FAILED (' + fail + ')');
process.exit(fail === 0 ? 0 : 1);
`;

fs.writeFileSync(path.join(__dirname, '_interact.js'), sandbox);
require('./_interact.js');
