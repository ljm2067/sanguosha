/* 原版技能自检：逐个验证关键技能是否真的生效 */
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

let ok = 0, fail = 0;
function check(name, fn) {
  try {
    const r = fn();
    if (r === true) { console.log('  [OK] ' + name); ok++; }
    else { console.log('  [FAIL] ' + name + (r ? '：' + r : '')); fail++; }
  } catch (e) {
    console.log('  [FAIL] ' + name + ' 异常：' + e.message);
    fail++;
  }
}

/** 造一个指定武将的引擎 */
function mk(generals) {
  const eng = new Engine();
  const heroes = [];
  for (let i = 0; i < generals.length; i++) {
    const g = General.byName(generals[i]) || General.byName('刘备');
    const h = new Hero(i);
    h.name = i === 0 ? '我' : ('电脑' + i);
    h.general = g.name;
    h.faction = g.faction;
    h.maxHp = g.maxHp;
    h.hp = g.maxHp;
    h.role = i === 0 ? 'king' : 'rebel';
    h.king = i === 0;
    h.customs = g.customs.slice();
    heroes.push(h);
  }
  eng.start(heroes);
  eng.responder = (a) => eng.aiAnswer(a);
  return eng;
}

// 1) 技能表完整：32 个技能都有实现
check('32 个技能都有实现', () => {
  const missing = [];
  for (const id in SGS_SKILLS) {
    if (!skillImpl(id)) missing.push(id + '(' + SGS_SKILLS[id].n + ')');
  }
  if (missing.length) return '缺少 ' + missing.join(',');
  return true;
});

// 2) 苦肉：掉血摸两张
check('苦肉：失去1体力摸2张', () => {
  const e = mk(['黄盖', '关羽', '张飞']);
  const me = e.players[0];
  const hp0 = me.hp, h0 = me.hand.length;
  const impl = skillImpl('kurou');
  impl.run(e, me);
  if (me.hp !== hp0 - 1) return '体力没变 ' + hp0 + '->' + me.hp;
  if (me.hand.length !== h0 + 2) return '手牌 ' + h0 + '->' + me.hand.length;
  return true;
});

// 3) 遗计：受伤摸两张
check('遗计：受伤摸2张', () => {
  const e = mk(['郭嘉', '关羽', '张飞']);
  const me = e.players[0];
  const h0 = me.hand.length;
  e.damage(e.players[1], me, 1, null, 0);
  if (me.hand.length < h0 + 2) return '手牌只多了 ' + (me.hand.length - h0);
  return true;
});

// 4) 刚烈：受伤判定
check('刚烈：受伤后判定', () => {
  const e = mk(['夏侯惇', '关羽', '张飞']);
  const me = e.players[0];
  const src = e.players[1];
  let fired = false;
  const origFire = e.fire.bind(e);
  e.fire = (t) => { if (t.indexOf('刚烈') >= 0) fired = true; origFire(t); };
  e.damage(src, me, 1, null, 0);
  if (!fired) return '刚烈没触发';
  return true;
});

// 5) 闭月：回合结束摸一张
check('闭月：回合结束摸1张', () => {
  const e = mk(['小乔', '关羽', '张飞']);
  const me = e.players[0];
  const h0 = me.hand.length;
  e.fireBuiltin(me, 'turn_end');
  if (me.hand.length !== h0 + 1) return '手牌 ' + h0 + '->' + me.hand.length;
  return true;
});

// 6) 武圣：红牌当杀（可出牌判定）
check('武圣：红牌可当杀', () => {
  const e = mk(['关羽', '张飞', '赵云']);
  const me = e.players[0];
  me.hand = [new Card(1001, 2, 5, K.PEACH)];   // 红桃桃
  if (!e.canPlay(me, me.hand[0])) return '红牌不能当杀出';
  if (!e.hasSlashTarget(me)) return '没有杀的目标';
  return true;
});

// 7) 咆哮：出杀无限制
check('咆哮：连出多张杀', () => {
  const e = mk(['张飞', '关羽', '赵云']);
  const me = e.players[0];
  for (let i = 0; i < 5; i++) me.hand.push(new Card(1100 + i, 3, 5, K.SLASH));
  let cnt = 0;
  for (const c of me.hand) if (e.canPlay(me, c)) cnt++;
  if (cnt < 3) return '只能出 ' + cnt + ' 张杀';
  return true;
});

// 8) 英姿：摸牌阶段多摸
check('英姿：摸牌阶段多摸1张', () => {
  const e = mk(['周瑜', '关羽', '张飞']);
  const me = e.players[0];
  e.phase = 2;
  me._yingziDone = false;
  const h0 = me.hand.length;
  e.drawCards(me, 2);
  if (me.hand.length !== h0 + 3) return '摸了 ' + (me.hand.length - h0) + ' 张';
  return true;
});

// 9) 急救：濒死自救
check('急救：濒死时自救', () => {
  const e = mk(['华佗', '关羽', '张飞']);
  const me = e.players[0];
  me.hp = 1;
  me.hand = [new Card(1200, 2, 3, K.PEACH), new Card(1201, 0, 4, K.DODGE)];
  e.damage(e.players[1], me, 2, null, 0);
  if (me.hp <= 0) return '没有被救回';
  return true;
});

// 10) 主动技能出现在动作列表
check('主动技能出现在出牌阶段', () => {
  const e = mk(['黄盖', '关羽', '张飞']);
  const me = e.players[0];
  const a = e.buildActionAsk(me);
  const labels = a.labels.join(' ');
  if (labels.indexOf('苦肉') < 0) return '动作列表里没有苦肉：' + labels;
  return true;
});

// 11) 全武将跑一局不崩
check('全部武将逐一出场跑通', () => {
  const all = General.all().map(g => g.name);
  let n = 0;
  for (let i = 0; i < all.length; i += 4) {
    const set = [all[i], all[(i + 1) % all.length], all[(i + 2) % all.length], all[(i + 3) % all.length]];
    const e = mk(set);
    e.run();
    n++;
  }
  return true;
});

console.log(fail === 0 ? 'SKILLS OK (' + ok + ')' : 'SKILLS FAILED (' + fail + ')');
process.exit(fail === 0 ? 0 : 1);
`;

fs.writeFileSync(path.join(__dirname, '_skills.js'), sandbox);
require('./_skills.js');
