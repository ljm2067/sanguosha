/* ============================================================
   三国杀 网页版 —— 本地联机服务

   作用：让**手机 APK** 能连到电脑上的网页版房间。
   浏览器自己不能监听端口，所以这里用 node 起一个小服务：
     · 提供网页页面（手机也能直接打开来玩）
     · 提供 WebSocket 端口，接收 APK 的连接
     · 把两边的消息互相转发

   用法：
     node serve.js
     然后浏览器打开它打印出来的地址
   ============================================================ */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const HTTP_PORT = parseInt(process.argv[2] || '8765', 10);
const WS_PORT = HTTP_PORT + 1;

const MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

/* 消息队列：必须在任何回调使用之前声明，
   否则 on('data') 里访问会触发 TDZ 错误，手机发来的消息全部丢失。 */
let msgSeq = 0;
const inbox = [];
const outbox = [];
const WEB = __dirname;

/* ---------------- 静态文件 ---------------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
};

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  // 先处理联机接口
  if (handleApi(req, res)) return;

  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/三国杀.html';
  const file = path.join(WEB, p);
  if (!file.startsWith(WEB)) {
    res.writeHead(403);
    res.end('no');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('404');
      return;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

/* ---------------- WebSocket（局域网端口，给 APK 用） ---------------- */
const peers = new Set();      // 所有已连接的 APK 客户端


function encode(str) {
  const payload = Buffer.from(str, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  header[0] = 0x81;
  return Buffer.concat([header, payload]);
}

function decodeFrame(buf) {
  if (buf.length < 2) return null;
  const opcode = buf[0] & 0x0f;
  const masked = (buf[1] & 0x80) !== 0;
  let len = buf[1] & 0x7f;
  let off = 2;
  if (len === 126) {
    if (buf.length < 4) return null;
    len = buf.readUInt16BE(2);
    off = 4;
  } else if (len === 127) {
    if (buf.length < 10) return null;
    len = Number(buf.readBigUInt64BE(2));
    off = 10;
  }
  let mask = null;
  if (masked) {
    if (buf.length < off + 4) return null;
    mask = buf.slice(off, off + 4);
    off += 4;
  }
  if (buf.length < off + len) return null;
  const data = buf.slice(off, off + len);
  if (masked) for (let i = 0; i < data.length; i++) data[i] ^= mask[i % 4];
  return { opcode, payload: data, used: off + len };
}

const wsServer = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('三国杀联机端口（给 APK 用）\n');
});

wsServer.on('upgrade', (req, socket) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.destroy(); return; }
  const accept = crypto.createHash('sha1').update(key + MAGIC).digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' +
    'Connection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: ' + accept + '\r\n\r\n');

  socket.on('error', () => { });
  peers.add(socket);
  log('APK 连上了，当前 ' + peers.size + ' 个客户端');

  let buf = Buffer.alloc(0);
  socket.on('data', (chunk) => {
    try {
      buf = Buffer.concat([buf, chunk]);
      for (;;) {
        const f = decodeFrame(buf);
        if (!f) break;
        buf = buf.slice(f.used);
        if (f.opcode === 0x8) { peers.delete(socket); socket.end(); return; }
        if (f.opcode !== 0x1) continue;
        const text = f.payload.toString('utf8');
        log('收到手机消息：' + (text.length > 60 ? text.substring(0, 60) + '…' : text));
        inbox.push({ seq: ++msgSeq, text: text });
      }
    } catch (e) {
      log('处理手机消息出错：' + e.message);
    }
  });
  socket.on('close', () => {
    peers.delete(socket);
    log('APK 断开，剩 ' + peers.size + ' 个');
  });
});

/* ---------------- 给网页用的中转接口 ---------------- */
// 原来又起了一个 server，却忘了 listen，导致 /status 一直 404。
// 现在把接口直接挂在主 server 上，省一个端口也少一处出错。
function handleApi(req, res) {
  const u = req.url.split('?')[0];

  if (u === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ peers: peers.size, port: WS_PORT }));
    return true;
  }

  // 网页取手机发来的消息。
  // 用 since 游标而不是「取走就清空」：
  // 多个网页同时轮询时，清空式的队列会让消息被其中一个抢走，另一个永远收不到。
  if (u.startsWith('/inbox')) {
    const q = req.url.indexOf('since=');
    const since = q >= 0 ? parseInt(req.url.substring(q + 6), 10) || 0 : 0;
    const out = [];
    for (const m of inbox) {
      if (m.seq > since) out.push(m.text);
    }
    // 清掉太老的
    while (inbox.length > 500) inbox.shift();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(out));
    return true;
  }

  // 网页发消息给 APK
  if (u === '/send' && req.method === 'POST') {
    let body = '';
    req.on('data', (d) => { body += d; });
    req.on('end', () => {
      const frame = encode(body);
      for (const s of peers) {
        try { s.write(frame); } catch (e) { }
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ sent: peers.size }));
    });
    return true;
  }

  return false;
}

const api = null;   // 不再单独监听


/* ---------------- 启动 ---------------- */
function log(s) {
  console.log('[' + new Date().toLocaleTimeString() + '] ' + s);
}

function localAddrs() {
  const os = require('os');
  const out = [];
  const nets = os.networkInterfaces();
  for (const k in nets) {
    for (const n of nets[k]) {
      if (n.family === 'IPv4' && !n.internal) out.push(n.address);
    }
  }
  return out;
}

server.listen(HTTP_PORT, '0.0.0.0', () => {
  wsServer.listen(WS_PORT, '0.0.0.0', () => {
    const addrs = localAddrs();
    console.log('');
    console.log('========================================');
    console.log('  三国杀 网页版 + 联机服务已启动');
    console.log('========================================');
    console.log('');
    console.log('  电脑上打开网页：');
    console.log('    http://localhost:' + HTTP_PORT + '/');
    for (const a of addrs) {
      console.log('    http://' + a + ':' + HTTP_PORT + '/   （手机也可以直接打开）');
    }
    console.log('');
    console.log('  手机 APK 连这里的房间时填：');
    for (const a of addrs) {
      console.log('    ws://' + a + ':' + WS_PORT);
    }
    console.log('');
    console.log('  按 Ctrl+C 停止');
    console.log('');
  });
});
