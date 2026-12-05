/* 房间号解析自检：网页解析结果必须和 APK 生成的一致 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'roomcode.js'), 'utf8');
const sandbox = { console, Math, String, Number, Object, RegExp };
vm.createContext(sandbox);
vm.runInContext(code + '\nthis.RoomCode = RoomCode;', sandbox);
const RoomCode = sandbox.RoomCode;

// 由 Java 的 RoomCode.encode 生成的样本
const cases = [
  ['R2M02-19574', 'ws://192.168.1.5:9529'],
  ['R2M02-T956W', 'ws://192.168.1.105:9527'],
  ['18000-0S28C', 'ws://10.0.0.3:8771'],
  ['FW000-09574', 'ws://127.0.0.1:9529']
];

let ok = 0, fail = 0;

for (const [code, want] of cases) {
  const got = RoomCode.toWsUrl(code);
  if (got === want) {
    console.log('  [OK] ' + code + ' → ' + got);
    ok++;
  } else {
    console.log('  [FAIL] ' + code + ' → ' + got + '，应为 ' + want);
    fail++;
  }
}

// 大小写和空格容错
const loose = RoomCode.toWsUrl('r2m02 19574');
if (loose === 'ws://192.168.1.5:9529') {
  console.log('  [OK] 小写+空格也能解析');
  ok++;
} else {
  console.log('  [FAIL] 容错解析失败：' + loose);
  fail++;
}

// 非法输入
if (RoomCode.toWsUrl('abc') === null) {
  console.log('  [OK] 非法长度返回 null');
  ok++;
} else {
  console.log('  [FAIL] 非法输入没被拒绝');
  fail++;
}

// looksLikeCode
if (RoomCode.looksLikeCode('R2M02-Q9XP3') && !RoomCode.looksLikeCode('ws://1.2.3.4:9529')) {
  console.log('  [OK] 能区分房间号和地址');
  ok++;
} else {
  console.log('  [FAIL] looksLikeCode 判断错');
  fail++;
}

console.log(fail === 0 ? 'ROOMCODE OK (' + ok + ')' : 'ROOMCODE FAILED (' + fail + ')');
process.exit(fail === 0 ? 0 : 1);
