/* WebRTC 连接码自检：验证重建的 SDP 结构合法 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'net.js'), 'utf8');

const sandbox = {
  console, Math, JSON, String, Number, Array, Object, Map, Set, Error,
  btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  window: { addEventListener() {} },
  localStorage: { setItem() {}, getItem() { return null; } },
  RTCPeerConnection: function () {},
  WebSocket: function () {},
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(code + '\nthis.RtcBus = RtcBus;', sandbox);
const RtcBus = sandbox.RtcBus;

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

const bus = new RtcBus('TEST', true);

// 造一份假的 offer 描述
const fakeOffer = {
  type: 'offer',
  sdp: [
    'v=0',
    'o=- 123 2 IN IP4 127.0.0.1',
    's=-',
    't=0 0',
    'a=group:BUNDLE 0',
    'a=ice-ufrag:AbCd',
    'a=ice-pwd:EfGhIjKlMnOpQrStUvWxYz',
    'a=fingerprint:sha-256 AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99',
    'a=setup:actpass',
    'a=mid:0',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'a=candidate:1 1 udp 2122260223 192.168.1.5 54321 typ host generation 0',
    'a=candidate:2 1 udp 2122260223 10.0.0.3 54322 typ host generation 0',
  ].join('\r\n')
};

// 1) 打包能成功且码不太长
check('邀请码可以生成', () => {
  const code = bus._pack(fakeOffer);
  if (!code) return '空';
  if (code.length > 400) return '太长：' + code.length;
  console.log('    长度 ' + code.length + ' 字符');
  return true;
});

// 2) offer 重建后 setup 必须是 actpass
check('offer 的 setup 是 actpass', () => {
  const c = bus._pack(fakeOffer);
  const d = bus._unpack(c);
  if (d.type !== 'offer') return '类型错：' + d.type;
  if (d.sdp.indexOf('a=setup:actpass') < 0) return '没有 actpass';
  return true;
});

// 3) answer 重建后 setup **不能**是 actpass（这是截图里的报错）
check('answer 的 setup 不是 actpass', () => {
  const fakeAnswer = Object.assign({}, fakeOffer, { type: 'answer' });
  const c = bus._pack(fakeAnswer);
  const d = bus._unpack(c);
  if (d.type !== 'answer') return '类型错：' + d.type;
  if (d.sdp.indexOf('a=setup:actpass') >= 0) return 'answer 用了 actpass（会被浏览器拒绝）';
  if (d.sdp.indexOf('a=setup:active') < 0 && d.sdp.indexOf('a=setup:passive') < 0) {
    return 'answer 缺少合法 setup 值';
  }
  const m = d.sdp.match(/a=setup:(\w+)/);
  console.log('    answer setup = ' + m[1]);
  return true;
});

// 4) 重建的 SDP 必须有这些必需字段
check('SDP 必需字段齐全', () => {
  const c = bus._pack(fakeOffer);
  const d = bus._unpack(c);
  const need = ['v=0', 'o=-', 's=-', 't=0 0', 'm=application', 'a=ice-ufrag:',
    'a=ice-pwd:', 'a=fingerprint:', 'a=setup:', 'a=mid:', 'a=sctp-port:'];
  for (const n of need) {
    if (d.sdp.indexOf(n) < 0) return '缺少 ' + n;
  }
  return true;
});

// 5) 候选地址数量正确
check('候选地址保留', () => {
  const c = bus._pack(fakeOffer);
  const d = bus._unpack(c);
  const n = (d.sdp.match(/a=candidate:/g) || []).length;
  if (n !== 2) return '候选数 = ' + n;
  return true;
});

console.log(fail === 0 ? 'RTC OK (' + ok + ')' : 'RTC FAILED (' + fail + ')');
process.exit(fail === 0 ? 0 : 1);
