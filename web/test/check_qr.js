/* 二维码自检：验证矩阵结构正确（定位图形、时序、尺寸） */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'qr.js'), 'utf8');

const sandbox = {
  console, Math, JSON, String, Number, Array, Object, Uint8Array, Error,
  btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  document: {
    createElement: () => ({ getContext: () => ({ fillRect() {}, fillStyle: '' }), width: 0, height: 0 })
  }
};
vm.createContext(sandbox);
vm.runInContext(code + '\nthis.QR = QR;', sandbox);
const QR = sandbox.QR;

let ok = 0, fail = 0;

function check(name, fn) {
  try {
    const r = fn();
    if (r === true) { console.log('  [OK] ' + name); ok++; }
    else { console.log('  [FAIL] ' + name + '：' + r); fail++; }
  } catch (e) {
    console.log('  [FAIL] ' + name + ' 异常：' + e.message);
    fail++;
  }
}

// 1) 能生成正确的尺寸
check('尺寸符合版本公式', () => {
  for (const text of ['A', 'hello', 'R1234', 'eyJ0Ijoib2ZmZXIiLCJzIjoidj0wIn0']) {
    const m = QR.make(text);
    const n = m.length;
    if ((n - 17) % 4 !== 0) return text + ' 尺寸 ' + n + ' 不是 4k+17';
    if (n < 21 || n > 97) return text + ' 尺寸越界 ' + n;
  }
  return true;
});

// 2) 三个定位图形位置正确
check('三个定位图形正确', () => {
  const m = QR.make('HELLO');
  const n = m.length;
  // 左上角 7x7 的黑框
  const finderOK = (ox, oy) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const edge = (x === 0 || x === 6 || y === 0 || y === 6);
        const core = (x >= 2 && x <= 4 && y >= 2 && y <= 4);
        const want = (edge || core) ? 1 : 0;
        if (m[oy + y][ox + x] !== want) return false;
      }
    }
    return true;
  };
  if (!finderOK(0, 0)) return '左上定位图形不对';
  if (!finderOK(n - 7, 0)) return '右上定位图形不对';
  if (!finderOK(0, n - 7)) return '左下定位图形不对';
  return true;
});

// 3) 时序图形交错
check('时序图形交错', () => {
  const m = QR.make('TEST');
  const n = m.length;
  for (let i = 8; i < n - 8; i++) {
    const want = i % 2 === 0 ? 1 : 0;
    if (m[6][i] !== want) return '行 6 第 ' + i + ' 列不对';
    if (m[i][6] !== want) return '列 6 第 ' + i + ' 行不对';
  }
  return true;
});

// 4) 不同内容生成不同矩阵
check('不同内容不同结果', () => {
  const a = JSON.stringify(QR.make('AAA'));
  const b = JSON.stringify(QR.make('AAB'));
  if (a === b) return '不同内容生成了相同矩阵';
  return true;
});

// 5) 长文本（模拟真实连接码）也能生成
check('长连接码可生成', () => {
  const fake = 'eyJ0IjoibyIsInUiOiJBQUFBQUFBQUFBQUFBQUFBQUFBIiwidyI6IkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkIiwiZiI6IjExOjIyOjMzOjQ0OjU1OjY2Ojc3Ojg4Ojk5OkFBOkJCOkNDOkREOkVFOkZGOjAwOjExOjIyOjMzOjQ0OjU1OjY2Ojc3Ojg4Ojk5OkFBOkJCOkNDOkREOkVFOkZGIiwiYyI6WyIxOTIuMTY4LjEuMiw1NDMyMSJdfQ';
  const m = QR.make(fake);
  if (!m || !m.length) return '没生成';
  console.log('    长度 ' + fake.length + ' 字符 → ' + m.length + 'x' + m.length + ' 矩阵');
  return true;
});

console.log(fail === 0 ? 'QR OK (' + ok + ')' : 'QR FAILED (' + fail + ')');
process.exit(fail === 0 ? 0 : 1);
