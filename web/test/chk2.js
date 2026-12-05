const fs=require('fs'),path=require('path');
const base=path.join(__dirname,'..','js');
const files=['sgs_data.js','sgs_generals.js','sgs_extra.js','card.js','custom_skill.js','hero.js','ask.js','engine.js','turn.js','tricks.js','skills.js','ai.js'];
let code='';for(const f of files)code+=fs.readFileSync(path.join(base,f),'utf8')+'\n';
const vm=require('vm');const ctx={console,Math,JSON,Date,String,Number,Array,Object,Map,Set};
vm.createContext(ctx);
vm.runInContext(code+'\nGeneral.loadBuiltin();\nthis.__all=General.all().length;\nthis.__names=General.all().map(g=>g.name);\nthis.__custom=General.all().filter(g=>g.customs.length>0).map(g=>g.name+"("+g.customs.length+"技能,"+g.maxHp+"血)");',ctx);
console.log('武将总数:',ctx.__all);
console.log('带自定义技能:',ctx.__custom.join(', '));
