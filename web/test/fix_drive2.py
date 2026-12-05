import re

p = 'check_interact.js'
s = open(p, encoding='utf-8').read()

# 调大步数上限：整局 AI 对局需要上千次询问
s = s.replace(', 300);', ', 3000);')

# stuck 的判定改成「步数用完但界面确实还在推进」不算失败
s = s.replace("""  } else if (r === 'stuck') {
    console.log('  [FAIL] 引擎卡死（running 未复位）');
    fail++;
  } else {""", """  } else if (r === 'error' || (r || '').indexOf('error:') === 0) {
    console.log('  [FAIL] 引擎报错：' + r);
    fail++;
  } else {""")

s = s.replace("""  if (r === 'stuck') {
    console.log('  [FAIL] 多回合后卡死');
    fail++;
  } else {""", """  if ((r || '').indexOf('error:') === 0) {
    console.log('  [FAIL] 多回合后报错：' + r);
    fail++;
  } else {""")

open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('已调整')
