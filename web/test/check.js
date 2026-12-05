/* 无浏览器环境下的引擎自检：用 AI 自动打完一局，检查流程不卡死 */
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

function build(n) {
  const eng = new Engine();
  const heroes = [];
  const all = General.all();
  for (let i = 0; i < n; i++) {
    const h = new Hero(i);
    h.name = i === 0 ? '我' : ('电脑' + i);
    const g = all[i % all.length];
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
  return eng;
}

// 1) 牌种常量与牌名对得上（截图里出现「牌70」就是这里错了）
try {
  let bad = [];
  for (const k in SGS_DATA.NAMES) {
    const n = SGS_DATA.NAMES[k];
    if (!n || n.indexOf('未知') >= 0) bad.push(k);
  }
  // 牌堆里出现的每种牌都必须有名字
  const kinds = {};
  for (const a of SGS_DATA.DECK) kinds[a[2]] = 1;
  for (const k in kinds) {
    if (!SGS_DATA.NAMES[k]) bad.push(k);
  }
  if (bad.length) {
    console.log('  [FAIL] 这些牌种没有中文名:', bad.join(','));
    fail++;
  } else {
    console.log('  [OK] 牌名齐全，共', Object.keys(SGS_DATA.NAMES).length, '种');
    ok++;
  }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 2) 装备分类正确
try {
  const checks = [
    [K.CROSSBOW, '诸葛连弩', true, 0],
    [K.EIGHT_DIAGRAM, '八卦阵', false, 1],
    [K.CHITU, '赤兔', false, 2],
    [K.JUE_YING, '绝影', false, 3]
  ];
  let bad = [];
  for (const [k, nm, isW, slot] of checks) {
    if (cardName(k) !== nm) bad.push(nm + ' 名字错:' + cardName(k));
    if (isWeapon(k) !== isW) bad.push(nm + ' 武器判断错');
    if (equipSlot(k) !== slot) bad.push(nm + ' 槽位错:' + equipSlot(k));
  }
  if (bad.length) { console.log('  [FAIL]', bad.join('; ')); fail++; }
  else { console.log('  [OK] 装备分类正确（武器/防具/-1马/+1马）'); ok++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 3) 引擎能跑完一局
try {
  const eng = build(5);
  eng.responder = (a) => eng.aiAnswer(a);
  eng.run();
  if (eng.over) { console.log('  [OK] 跑完一局，胜者座位 =', eng.winner); ok++; }
  else { console.log('  [FAIL] 对局没结束'); fail++; }
} catch (e) { console.log('  [FAIL] 引擎异常:', e.message); fail++; }

// 4) 牌堆数量
try {
  const d = new Deck();
  if (d.size() === SGS_DATA.DECK.length) { console.log('  [OK] 牌堆', d.size(), '张'); ok++; }
  else { console.log('  [FAIL] 牌堆数量不对', d.size()); fail++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 5) 距离/马效果
try {
  const eng = build(4);
  const a = eng.players[0], b = eng.players[2];   // 隔一个人，距离才是 2
  const d1 = eng.distance(a, b);
  a.equips.push(new Card(900, 0, 5, K.CHITU));       // 赤兔 -1
  const d2 = eng.distance(a, b);
  b.equips.push(new Card(901, 0, 5, K.JUE_YING));    // 绝影 +1
  const d3 = eng.distance(a, b);
  if (d2 < d1 && d3 > d2) { console.log('  [OK] 马效果：', d1, '→', d2, '→', d3); ok++; }
  else { console.log('  [FAIL] 马效果不对：', d1, d2, d3); fail++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 6) 装备同部位替换
try {
  const eng = build(3);
  const h = eng.players[0];
  eng.equipCard(h, new Card(910, 0, 5, K.CROSSBOW));
  eng.equipCard(h, new Card(911, 0, 6, K.QINGGANG));
  const weapons = h.equips.filter(c => isWeapon(c.kind)).length;
  if (weapons === 1) { console.log('  [OK] 同部位替换，武器数 = 1'); ok++; }
  else { console.log('  [FAIL] 武器数 =', weapons); fail++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 7) 八卦阵：判定红色视为闪
try {
  const eng = build(4);
  const tgt = eng.players[1];
  tgt.equips.push(new Card(920, 0, 2, K.EIGHT_DIAGRAM));
  let dodged = 0, saved = 0;
  for (let i = 0; i < 60; i++) {
    eng.responder = (a) => { a.answer = 0; };   // 总是发动八卦阵
    if (eng.askDodge(tgt, null)) dodged++; else saved++;
  }
  if (dodged > 0 && saved > 0) {
    console.log('  [OK] 八卦阵：视为闪', dodged, '次，判定失败', saved, '次');
    ok++;
  } else {
    console.log('  [FAIL] 八卦阵没有随机性 dodged=' + dodged + ' saved=' + saved);
    fail++;
  }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 8) 万枢 equipTo
try {
  const eng = build(3);
  const me = eng.players[0], tgt = eng.players[1];
  me.hand.push(new Card(930, 2, 7, K.SLASH));
  const cs = CustomSkill.parse({ name: '万枢', trigger: 'active', effects: [{ act: 'equipTo' }] });
  eng.responder = (a) => {
    if (a.kind === KIND_SEATS) { a.answers = [tgt.seat]; a.answer = tgt.seat; }
    else if (a.kind === KIND_CARDS) { a.answers = [a.cards.length - 1]; a.answer = 0; }
    else a.answer = 0;
  };
  const before = tgt.equips.length;
  eng.runCustomSkill(me, cs);
  if (tgt.equips.length === before + 1) {
    console.log('  [OK] 万枢装备区操作：', tgt.equips[tgt.equips.length - 1].name());
    ok++;
  } else { console.log('  [FAIL] 万枢没装上去'); fail++; }
} catch (e) { console.log('  [FAIL] 万枢异常:', e.message); fail++; }

// 9) 是/否
try {
  const a = new Ask(KIND_YESNO, 0, 'x', 't', '');
  a.answer = 1; a.clamp();
  const no = a.answer;
  a.answer = 0; a.clamp();
  const yes = a.answer;
  if (no === 1 && yes === 0) { console.log('  [OK] 是/否：不发动=1 发动=0'); ok++; }
  else { console.log('  [FAIL] 是/否错误 no=', no, 'yes=', yes); fail++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

console.log(fail === 0 ? 'WEBCHECK OK (' + ok + ')' : 'WEBCHECK FAILED (' + fail + ')');
process.exit(fail === 0 ? 0 : 1);
`;

fs.writeFileSync(path.join(__dirname, '_run.js'), sandbox);
require('./_run.js');
