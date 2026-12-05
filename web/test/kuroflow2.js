const fs=require('fs'),path=require('path'),vm=require('vm');
const base=path.join(process.cwd(),'js');
const files=['sgs_data.js','sgs_generals.js','sgs_extra.js','card.js','custom_skill.js','hero.js','ask.js','engine.js','turn.js','tricks.js','skills.js','skills_impl.js','skills_hook.js','skills_wusheng.js','ai.js'];
let code='';for(const f of files)code+=fs.readFileSync(path.join(base,f),'utf8')+'\n';
const sb={console,Math,JSON,String,Number,Array,Object,Map,Set};
vm.createContext(sb);
vm.runInContext(code+`
General.loadBuiltin();
class NeedUI extends Error{constructor(a){super('u');this.ask=a;}}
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
for(let i=0;i<5;i++) eng.players[0].hand.push(new Card(1000+i,i%4,i+1,K.PEACH));
eng.responder=(a)=>{
  if(a.seat!==0){eng.aiAnswer(a);return;}
  throw new NeedUI(a);
};
const me=eng.players[0];
const hp0=me.hp;
let clicks=0, listSeen=null;
for(let step=0;step<60;step++){
  try{
    if(eng.running)eng.running=false;
    eng.run();
    break;
  }catch(e){
    if(!(e instanceof NeedUI)){ this.__err=e.message; break; }
    const a=e.ask;
    if(a.act){
      const lb=a.labels;
      if(!listSeen) listSeen = lb.slice();
      const idx=lb.indexOf('苦肉');
      if(idx>=0 && clicks===0){ clicks++; a.answer=idx; }
      else a.answer = lb.length-1;
    } else a.answer=0;
    a.clamp();
  }
}
this.__r={hp0:hp0,hp1:me.hp,clicks:clicks,list:listSeen,err:this.__err};
`,sb);
const r=sb.__r;
console.log('第一个动作列表:', r.list ? r.list.join(' | ') : '（无）');
console.log('苦肉点击次数:', r.clicks);
console.log('体力:', r.hp0, '→', r.hp1);
console.log(r.err?('异常: '+r.err):'');
console.log(r.clicks>0 && r.hp1<r.hp0 ? '苦肉 OK' : '苦肉 有问题');
