/* Generator 流程自检：点技能必须真的生效 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const base = path.join(__dirname, '..', 'js');
const files = ['sgs_data.js', 'sgs_generals.js', 'sgs_extra.js', 'card.js',
  'custom_skill.js', 'hero.js', 'ask.js', 'engine.js', 'turn.js',
  'tricks.js', 'skills.js', 'skills_impl.js', 'skills_hook.js',
  'skills_wusheng.js', 'ai.js', 'flow.js', 'flow_combat.js'];

let code = '';
for (const f of files) code += fs.readFileSync(path.join(base, f), 'utf8') + '\n';

const sandbox = { console, Math, JSON, String, Number, Array, Object, Map, Set,
  setImmediate: setImmediate, setTimeout: setTimeout, clearTimeout: clearTimeout,
  process: process };
vm.createContext(sandbox);

const script = `
${code}

General.loadBuiltin();

let ok = 0, fail = 0;
function check(name, fn) {
  try {
    const r = fn();
    if (r === true) { console.log('  [OK] ' + name); ok++; }
    else { console.log('  [FAIL] ' + name + '：' + r); fail++; }
  } catch (e) {
    console.log('  [FAIL] ' + name + ' 异常：' + e.message);
    fail++;
  }
}

function mk(generals) {
  const eng = new Engine();
  const hs = [];
  for (let i = 0; i < generals.length; i++) {
    const g = General.byName(generals[i]) || General.byName('刘备');
    const h = new Hero(i);
    h.name = i === 0 ? '我' : ('电脑' + i);
    h.general = g.name; h.faction = g.faction;
    h.maxHp = g.maxHp; h.hp = g.maxHp;
    h.role = i === 0 ? 'king' : 'rebel'; h.king = i === 0;
    h.customs = g.customs.slice();
    hs.push(h);
  }
  eng.start(hs);
  for (const h of hs) {
    for (let i = 0; i < 5; i++) h.hand.push(new Card(2000 + h.seat * 10 + i, i % 4, i + 1, K.PEACH));
  }
  return eng;
}

/** 用 Generator 驱动跑若干步，playerLogic 决定玩家怎么答 */
function drive(eng, playerLogic, maxSteps) {
  let steps = 0;
  const limit = maxSteps || 400;
  return new Promise((resolve) => {
    const go = () => {
      if (steps++ > limit) { resolve('limit'); return; }
      if (eng.flowDone) { resolve('done'); return; }
      if (!eng.waiting) { eng.stepFlow(); }
      const a = eng.waiting;
      if (!a) { resolve('stop'); return; }
      if (a.seat === 0) {
        const r = playerLogic(a);
        if (r === 'stop') { resolve('stop'); return; }
      } else {
        eng.aiAnswer(a);
        a.clamp();
      }
      eng.waiting = null;
      eng.stepFlow();
      setImmediate(go);
    };
    eng.onAsk = () => { setImmediate(go); };
    eng.startFlow();
  });
}

const tests = [];

// 1) 苦肉：点一次必须掉血
tests.push(() => new Promise((resolve) => {
  const eng = mk(['黄盖', '关羽', '张飞']);
  const me = eng.players[0];
  const hp0 = me.hp;
  let clicked = 0, saw = false;
  drive(eng, (a) => {
    if (a.act) {
      let idx = -1;
      for (let i = 0; i < a.labels.length; i++) if (a.labels[i].indexOf('苦肉') >= 0) idx = i;
      if (idx >= 0) {
        saw = true;
        if (clicked === 0) {
          clicked++;
          a.answer = idx;
          a.answers = [];
          a.clamp();
          return 'go';
        }
      }
      a.answer = a.labels.length - 1;
      a.answers = [];
      a.clamp();
      return 'stop';
    }
    a.answer = 0;
    a.answers = a.cards.length ? [0] : [];
    a.clamp();
    return 'go';
  }, 60).then(() => {
    if (!saw) { console.log('  [FAIL] 苦肉 没出现在动作列表'); fail++; resolve(); return; }
    if (me.hp !== hp0 - 1) { console.log('  [FAIL] 苦肉 没掉血：' + hp0 + '→' + me.hp); fail++; resolve(); return; }
    console.log('  [OK] 苦肉生效：hp ' + hp0 + '→' + me.hp); ok++;
    resolve();
  });
}));

// 2) 苦肉连发两次
tests.push(() => new Promise((resolve) => {
  const eng = mk(['黄盖', '关羽', '张飞']);
  const me = eng.players[0];
  const hp0 = me.hp;
  let clicked = 0;
  drive(eng, (a) => {
    if (a.act) {
      let idx = -1;
      for (let i = 0; i < a.labels.length; i++) if (a.labels[i].indexOf('苦肉') >= 0) idx = i;
      if (idx >= 0 && clicked < 2) {
        clicked++;
        a.answer = idx; a.answers = []; a.clamp();
        return 'go';
      }
      a.answer = a.labels.length - 1; a.answers = []; a.clamp();
      return 'stop';
    }
    a.answer = 0;
    a.answers = a.cards.length ? [0] : [];
    a.clamp();
    return 'go';
  }, 80).then(() => {
    if (clicked < 2) { console.log('  [FAIL] 苦肉 只能点 ' + clicked + ' 次'); fail++; resolve(); return; }
    if (me.hp !== hp0 - 2) { console.log('  [FAIL] 连点两次只掉了 ' + (hp0 - me.hp)); fail++; resolve(); return; }
    console.log('  [OK] 苦肉连点两次：hp ' + hp0 + '→' + me.hp); ok++;
    resolve();
  });
}));

// 3) 出杀要有目标选择
tests.push(() => new Promise((resolve) => {
  const eng = mk(['关羽', '张飞', '赵云']);
  const me = eng.players[0];
  me.hand.push(new Card(3001, 3, 7, K.SLASH));
  let askedSeat = false;
  drive(eng, (a) => {
    if (a.kind === KIND_SEATS) { askedSeat = true; a.answers = [a.seats[0]]; a.answer = a.seats[0]; a.clamp(); return 'stop'; }
    if (a.act) {
      const i = a.labels.findIndex(x => x.indexOf('杀') >= 0);
      if (i >= 0) { a.answer = i; a.answers = []; a.clamp(); return 'go'; }
      a.answer = a.labels.length - 1; a.answers = []; a.clamp(); return 'stop';
    }
    a.answer = 0; a.answers = a.cards.length ? [0] : []; a.clamp(); return 'go';
  }, 80).then(() => {
    if (!askedSeat) { console.log('  [FAIL] 出杀 没弹出选目标'); fail++; resolve(); return; }
    console.log('  [OK] 出杀能选目标'); ok++;
    resolve();
  });
}));

// 4) 完整跑一局不卡
tests.push(() => new Promise((resolve) => {
  const eng = mk(['黄盖', '关羽', '张飞', '赵云', '马超']);
  drive(eng, (a) => {
    if (a.act) { a.answer = a.labels.length - 1; a.answers = []; }
    else if (a.cards.length) { a.answers = [0]; a.answer = 0; }
    else if (a.seats.length) { a.answers = [a.seats[0]]; a.answer = a.seats[0]; }
    else { a.answer = 0; }
    a.clamp();
    return 'go';
  }, 1500).then((r) => {
    if (r === 'stop') { console.log('  [FAIL] 对局异常停止'); fail++; resolve(); return; }
    console.log('  [OK] 对局跑完（' + r + '），胜者 ' + eng.winner); ok++;
    resolve();
  });
}));

(async () => {
  for (const t of tests) await t();
  console.log(fail === 0 ? 'FLOW OK (' + ok + ')' : 'FLOW FAILED (' + fail + ')');
  process.exit(fail === 0 ? 0 : 1);
})();
`;

vm.runInContext(script, sandbox);
