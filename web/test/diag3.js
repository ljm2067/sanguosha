const fs=require('fs'),path=require('path'),vm=require('vm');
const base=path.join(process.cwd(),'js');
const files=['sgs_data.js','sgs_generals.js','sgs_extra.js','card.js','custom_skill.js','hero.js','ask.js','engine.js','turn.js','tricks.js','skills.js','skills_impl.js','skills_hook.js','skills_wusheng.js','ai.js'];
let code='';for(const f of files)code+=fs.readFileSync(path.join(base,f),'utf8')+'\n';
const sb={console,Math,JSON,String,Number,Array,Object,Map,Set};
vm.createContext(sb);
vm.runInContext(code+`
General.loadBuiltin();
class NeedUI extends Error{constructor(a){super('u');this.name='NeedUI';this.ask=a;}}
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
// 记录每次 run 停止时的状态
const trace=[];
eng.responder=(a)=>{
  if(a.seat!==0){eng.aiAnswer(a);return;}
  trace.push('停:'+a.id+'/'+a.title+' 牌'+a.cards.length+' 座'+a.seats.length);
  throw new NeedUI(a);
};
const me=eng.players[0];
let asked=0;
for(let step=0;step<20;step++){
  try{
    if(eng.running)eng.running=false;
    eng.run();
    break;
  }catch(e){
    if(!(e instanceof NeedUI)){ this.__err=e.message; break; }
    asked++;
    // 第一次到出牌阶段：点苦肉
    if(e.ask.act && asked<8){
      const lb=e.ask.labels;
      let i=-1; for(let k=0;k<lb.length;k++) if(lb[k].indexOf('苦肉')>=0) i=k;
      if(i>=0) e.ask.answer=i;
      else e.ask.answer=lb.length-1;
    } else {
      e.ask.answer = e.ask.act ? e.ask.labels.length-1 : 0;
      if(e.ask.cards.length) e.ask.answers=[0];
    }
    e.ask.clamp();
  }
}
this.__r={asked:asked,trail:trace.slice(0,6),hp:me.hp,maxHp:me.maxHp,err:this.__err};
`,sb);
const r=sb.__r;
console.log('询问次数:', r.asked);
console.log('前几次停点:', r.trail.join(' → '));
console.log('终局体力:', r.hp+'/'+r.maxHp);
console.log(r.err?('异常:'+r.err):'');
