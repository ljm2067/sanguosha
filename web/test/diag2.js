const fs=require('fs'),path=require('path'),vm=require('vm');
const base=path.join(process.cwd(),'js');
const files=['sgs_data.js','sgs_generals.js','sgs_extra.js','card.js','custom_skill.js','hero.js','ask.js','engine.js','turn.js','tricks.js','skills.js','skills_impl.js','skills_hook.js','skills_wusheng.js','ai.js'];
let code='';for(const f of files)code+=fs.readFileSync(path.join(base,f),'utf8')+'\n';
const sb={console,Math,JSON,String,Number,Array,Object,Map,Set};
vm.createContext(sb);
vm.runInContext(code+`
General.loadBuiltin();
const eng=new Engine();
const hs=[];
const names=['黄盖','关羽','张飞'];
for(let i=0;i<3;i++){
  const g=General.byName(names[i]);
  const h=new Hero(i);
  h.name=i===0?'我':'c'+i; h.general=g.name; h.faction=g.faction;
  h.maxHp=g.maxHp; h.hp=g.maxHp; h.role=i===0?'king':'rebel'; h.king=i===0;
  h.customs=g.customs.slice();
  hs.push(h);
}
eng.start(hs);
const me=eng.players[0];
// 直接调 buildActionAsk 看 _builtinActive
const a=eng.buildActionAsk(me);
this.__l1=a.labels.join(' | ');
this.__b1=(eng._builtinActive||[]).map(s=>s.name).join(',');
// 调 doAction 看结果
const hp0=me.hp;
const r=eng.doAction(me,'〔苦肉〕');
this.__ret=r;
this.__hp=hp0+'→'+me.hp;
// 再试一次标准技能名调用
this.__a2 = eng.ask(me,KIND_ACTION,'play','t','');
`,sb);
console.log('labels:', sb.__l1);
console.log('_builtinActive:', sb.__b1);
console.log('doAction 返回值:', sb.__ret);
console.log('体力:', sb.__hp);
