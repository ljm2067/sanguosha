const fs=require('fs'),path=require('path');
const base=path.join(process.cwd(),'js');
const files=['sgs_data.js','sgs_generals.js','sgs_extra.js','card.js','custom_skill.js','hero.js','ask.js','engine.js','turn.js','tricks.js','skills.js','skills_impl.js','skills_hook.js','skills_wusheng.js','ai.js'];
let code='';for(const f of files)code+=fs.readFileSync(path.join(base,f),'utf8')+'\n';
const sandbox={console,Math,JSON,String,Number,Array,Object,Map,Set};
require('vm').createContext(sandbox);
require('vm').runInContext(code+`
General.loadBuiltin();
const eng=new Engine();
const hs=[];
const names=['黄盖','关羽','张飞'];
for(let i=0;i<3;i++){
  const g=General.byName(names[i]);
  const h=new Hero(i);
  h.name=i===0?'我':'电脑'+i; h.general=g.name; h.faction=g.faction;
  h.maxHp=g.maxHp; h.hp=g.maxHp; h.role=i===0?'king':'rebel'; h.king=i===0;
  h.customs=g.customs.slice();
  hs.push(h);
}
eng.start(hs);
const me=eng.players[0];
for(let i=0;i<5;i++) me.hand.push(new Card(1000+i,i%4,i+1,K.PEACH));
const hp0=me.hp, hand0=me.hand.length;
const impl=skillImpl('kurou');
const before={hp:me.hp,hand:me.hand.length};
impl.run(eng,me);
this.__r={hp0:hp0,hp1:me.hp,hand0:hand0,hand1:me.hand.length,hasImpl:!!impl,trigger:impl?impl.trigger:null,inList:eng.builtinActiveSkills(me).map(s=>s.name)};
`,sandbox);
console.log('苦肉实现存在:', sandbox.__r.hasImpl, '触发类型:', sandbox.__r.trigger);
console.log('体力', sandbox.__r.hp0, '→', sandbox.__r.hp1);
console.log('手牌', sandbox.__r.hand0, '→', sandbox.__r.hand1);
console.log('主动技能列表:', sandbox.__r.inList.join(','));
