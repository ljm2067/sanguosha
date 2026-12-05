import re

p = 'check_interact.js'
s = open(p, encoding='utf-8').read()

start = s.index('// 完全复刻 App.runLoop 的驱动方式')
end = s.index('// 1) 玩家点一张牌后')

new_drive = '''// 完全复刻 App.runLoop 的驱动方式（用循环，避免递归太深）
function drive(eng, onAsk, maxSteps) {
  const limit = maxSteps || 500;
  for (let steps = 0; steps < limit; steps++) {
    try {
      if (eng.running) eng.running = false;   // 与修复后的 runLoop 一致
      eng.run();
    } catch (e) {
      if (e instanceof NeedUI) {
        const again = onAsk(e.ask);
        if (again === 'stop') return 'stop';
        continue;
      }
      return 'error:' + e.message;
    }
    return eng.over ? 'over' : 'end';
  }
  return 'stuck';
}

'''
s = s[:start] + new_drive + s[end:]
open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('已改成循环')
