const fs=require('fs');
let s=fs.readFileSync('check_flow.js','utf8');
s=s.replace("const sandbox = { console, Math, JSON, String, Number, Array, Object, Map, Set };",
            "const sandbox = { console, Math, JSON, String, Number, Array, Object, Map, Set,\n  setImmediate: setImmediate, setTimeout: setTimeout, clearTimeout: clearTimeout };");
fs.writeFileSync('check_flow.js',s);
console.log('patched');
