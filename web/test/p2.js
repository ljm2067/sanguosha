const fs=require('fs');
let s=fs.readFileSync('check_flow.js','utf8');
s=s.replace("  setImmediate: setImmediate, setTimeout: setTimeout, clearTimeout: clearTimeout };",
            "  setImmediate: setImmediate, setTimeout: setTimeout, clearTimeout: clearTimeout,\n  process: process };");
fs.writeFileSync('check_flow.js',s);
console.log('patched');
