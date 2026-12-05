import io
import re

p = 'check.js'
s = open(p, encoding='utf-8').read()

old_start = s.index('// 7) 八卦阵随机性')
old_end = s.index('// 8) 万枢 equipTo')
new_block = '''// 7) 八卦阵：判定红色视为闪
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

'''
s = s[:old_start] + new_block + s[old_end:]
open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('patched')
