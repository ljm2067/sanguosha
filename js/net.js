/* ============================================================
   三国杀 网页版 —— 联机
   两种模式：
     1. 同设备联机：多开标签页，用 localStorage 传递消息（无需服务器）
     2. 自建服务器：填 WebSocket 地址连到自己的服务器
   ============================================================ */

/** 消息总线：localStorage 版本，同浏览器多标签页通信 */
class LocalBus {
  constructor(room) {
    this.room = room;
    this.key = 'sgs_bus_' + room;
    this.peer = 'p' + Math.random().toString(36).slice(2, 8);
    this.seen = {};
    this.onMsg = null;
    window.addEventListener('storage', (ev) => {
      if (ev.key !== this.key || !ev.newValue) return;
      let m;
      try { m = JSON.parse(ev.newValue); } catch (e) { return; }
      if (m.from === this.peer) return;
      if (this.seen[m.seq]) return;
      this.seen[m.seq] = 1;
      if (this.onMsg) this.onMsg(m);
    });
    this.seq = 0;
  }

  send(obj) {
    this.seq++;
    const m = Object.assign({}, obj, { from: this.peer, seq: this.peer + '_' + this.seq });
    localStorage.setItem(this.key, JSON.stringify(m));
    // 同一个标签页不会触发 storage 事件，手动派发给外部
    if (this.onSelf) this.onSelf(m);
  }

  close() {
    this.onMsg = null;
  }
}

/* ============================================================
   消息总线：WebRTC 点对点版本（**不需要任何服务器**）

   原理：两个浏览器直接建立 P2P 连接。建立连接需要交换一次
   "连接信息"（SDP），没有服务器时改成**手动复制粘贴**：

     房主点「生成连接码」→ 把码发给对方
     对方粘贴 → 点「生成回执」→ 把回执发回给房主
     房主粘贴回执 → 连接建立

   连接建立后所有消息都走 P2P 数据通道，不经过任何第三方。
   ============================================================ */

class RtcBus {
  constructor(room, isHost) {
    this.room = room;
    this.isHost = !!isHost;
    this.peer = 'p' + Math.random().toString(36).slice(2, 8);
    this.onMsg = null;
    this.dc = null;
    this.pc = null;
    this.ready = false;
    this.seq = 0;
  }

  /** 建本机的 PeerConnection（不带 STUN，纯局域网/公网直连） */
  _newPc() {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });
    pc.onicecandidate = () => { };
    return pc;
  }

  /** 房主：生成邀请码 */
  async createOffer() {
    this.pc = this._newPc();
    this.dc = this.pc.createDataChannel('sgs', { ordered: true });
    this._bindDc(this.dc);
    const off = await this.pc.createOffer();
    await this.pc.setLocalDescription(off);
    // 等 ICE 收集完再打包
    await this._waitIce(this.pc);
    return this._pack(this.pc.localDescription);
  }

  /** 对方：粘贴邀请码，生成回执 */
  async acceptOffer(code) {
    this.pc = this._newPc();
    this.pc.ondatachannel = (ev) => {
      this.dc = ev.channel;
      this._bindDc(this.dc);
    };
    const desc = this._unpack(code);
    await this.pc.setRemoteDescription(new RTCSessionDescription(desc));
    const ans = await this.pc.createAnswer();
    await this.pc.setLocalDescription(ans);
    await this._waitIce(this.pc);
    return this._pack(this.pc.localDescription);
  }

  /** 房主：粘贴回执，完成连接 */
  async finish(answerCode) {
    const desc = this._unpack(answerCode);
    await this.pc.setRemoteDescription(new RTCSessionDescription(desc));
  }

  _bindDc(dc) {
    dc.onopen = () => {
      this.ready = true;
      if (this.onReady) this.onReady();
    };
    dc.onmessage = (ev) => {
      let m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (this.onMsg) this.onMsg(m);
    };
    dc.onclose = () => { this.ready = false; };
  }

  _waitIce(pc) {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') { resolve(); return; }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve();
      };
      const timer = setTimeout(finish, 3000);   // 最多等 3 秒
      pc.onicecandidate = (ev) => {
        if (!ev.candidate) { clearTimeout(timer); finish(); }
      };
      pc.addEventListener('icegatheringstatechange', () => {
        if (pc.iceGatheringState === 'complete') { clearTimeout(timer); finish(); }
      });
    });
  }

  /**
   * 把 SDP 压成尽可能短的码。
   *
   * 原始 SDP 有几百上千字符，手机上根本没法手动输入。
   * 这里只保留真正必需的三样东西：
   *   - ufrag / pwd（ICE 用户名密码）
   *   - 主机候选的 IP:端口
   *   - 指纹（dtls）
   * 其余（各种 a= 行、扩展、媒体属性）全部丢掉，由固定的模板重建。
   */
  _pack(desc) {
    const sdp = desc.sdp;
    const ufrag = (sdp.match(/a=ice-ufrag:(\S+)/) || [])[1] || '';
    const pwd = (sdp.match(/a=ice-pwd:(\S+)/) || [])[1] || '';
    const fp = (sdp.match(/a=fingerprint:sha-256 (\S+)/) || [])[1] || '';
    // 优先取 host 候选（局域网直连最靠谱），其次 srflx
    const cands = [];
    for (const line of sdp.split('\r\n')) {
      if (line.indexOf('a=candidate:') !== 0) continue;
      const p = line.substring(12).split(' ');
      // [foundation, component, protocol, priority, ip, port, typ, ...]
      if (p.length < 8) continue;
      const ip = p[4], port = p[5], typ = p[7];
      if (typ !== 'host' && typ !== 'srflx') continue;
      cands.push(ip + ',' + port);
    }
    const obj = { t: desc.type === 'offer' ? 'o' : 'a', u: ufrag, w: pwd, f: fp, c: cands };
    return this._b64(JSON.stringify(obj));
  }

  _unpack(code) {
    const clean = String(code).replace(/\s+/g, '');
    let json;
    try {
      json = decodeURIComponent(escape(atob(this._unb64(clean))));
    } catch (e) {
      throw new Error('连接码格式不对');
    }
    const o = JSON.parse(json);
    if (!o.u || !o.w || !o.f) throw new Error('连接码内容不完整');

    // 用固定模板重建一份最小 SDP
    const type = o.t === 'o' ? 'offer' : 'answer';
    // 关键：a=setup 的值必须分角色
    //   offer  → actpass（"我发起也行、等你发起也行"）
    //   answer → active 或 passive（**不能**是 actpass，否则浏览器直接拒绝）
    // 房主发 actpass 表示两边都行，所以答案方选 passive（等对方发起握手）最稳。
    const setup = type === 'offer' ? 'actpass' : 'passive';
    const lines = [
      'v=0',
      'o=- 0 2 IN IP4 127.0.0.1',
      's=-',
      't=0 0',
      'a=group:BUNDLE 0',
      'a=msid-semantic: WMS',
      'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
      'c=IN IP4 0.0.0.0',
      'a=ice-ufrag:' + o.u,
      'a=ice-pwd:' + o.w,
      'a=ice-options:trickle',
      'a=fingerprint:sha-256 ' + o.f,
      'a=setup:' + setup,
      'a=mid:0',
      'a=sctp-port:5000',
      'a=max-message-size:262144',
    ];
    (o.c || []).forEach((c, i) => {
      const [ip, port] = c.split(',');
      lines.push('a=candidate:' + (i + 1) + ' 1 udp 2122260223 ' + ip + ' ' + port + ' typ host generation 0');
    });
    return { type: type, sdp: lines.join('\r\n') + '\r\n' };
  }

  /** base64（URL 安全，去掉填充） */
  _b64(str) {
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  _unb64(str) {
    let s = str.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return s;
  }

  send(obj) {
    if (!this.dc || this.dc.readyState !== 'open') return;
    this.seq++;
    const m = Object.assign({}, obj, { from: this.peer, seq: this.seq });
    try { this.dc.send(JSON.stringify(m)); } catch (e) { }
  }

  close() {
    this.onMsg = null;
    try { if (this.dc) this.dc.close(); } catch (e) { }
    try { if (this.pc) this.pc.close(); } catch (e) { }
  }
}

/** 消息总线：WebSocket 版本 */
class WsBus {
  constructor(url, room) {
    this.url = url;
    this.room = room;
    this.peer = 'p' + Math.random().toString(36).slice(2, 8);
    this.onMsg = null;
    this.ready = false;
    this.ws = new WebSocket(url);
    this.ws.onopen = () => {
      this.ready = true;
      this.send({ t: 'join', room: room });
    };
    this.ws.onmessage = (ev) => {
      let m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.from === this.peer) return;
      if (this.onMsg) this.onMsg(m);
    };
    this.ws.onerror = () => { this.ready = false; };
  }

  send(obj) {
    if (!this.ws || this.ws.readyState !== 1) return;
    const m = Object.assign({}, obj, { from: this.peer, room: this.room });
    this.ws.send(JSON.stringify(m));
  }

  close() {
    this.onMsg = null;
    try { this.ws.close(); } catch (e) { }
  }
}

/* ============================================================
   联机房间（主机侧）
   ============================================================ */

const Net = {
  bus: null,
  isHost: false,
  room: '',
  seats: [],      // {peer, name, general, ready, ai}
  myPeer: '',

  /**
   * 跨设备建房（WebRTC，无需服务器）
   * 返回邀请码（字符串），交给对方粘贴
   */
  async createRtcHost() {
    this.room = 'R' + Math.floor(Math.random() * 9000 + 1000);
    this.isHost = true;
    this.seats = [{
      peer: 'host', name: App.myName, general: App.myGeneral || '',
      ready: true, ai: false
    }];
    this.bus = new RtcBus(this.room, true);
    this.bus.onMsg = (m) => this.onHostMsg(m);
    this.bus.onReady = () => {
      this.bus.send({ t: 'seats', seats: this.seats });
    };
    return await this.bus.createOffer();
  },

  /** 房主：粘贴对方回执，完成连接 */
  async finishRtc(answerCode) {
    if (!(this.bus instanceof RtcBus)) throw new Error('还没生成邀请码');
    this.isHost = true;
    this.bus.onMsg = (m) => this.onHostMsg(m);
    this.bus.onReady = () => {
      this.bus.send({ t: 'seats', seats: this.seats });
    };
    await this.bus.finish(answerCode);
    return true;
  },

  /** 对方：粘贴邀请码，生成回执 */
  async acceptRtcOffer(offerCode) {
    this.room = 'RTC';
    this.isHost = false;
    this.bus = new RtcBus(this.room, false);
    this.bus.onMsg = (m) => this.onClientMsg(m);
    this.bus.onReady = () => {
      this.bus.send({ t: 'hello', name: App.myName, general: App.myGeneral || '' });
      if (App.onRtcReady) App.onRtcReady();
    };
    return await this.bus.acceptOffer(offerCode);
  },

  /**
   * 创建房间（主机）
   * @param serverUrl 可选：填了就改用 WebSocket 中继服务器（可跨设备）
   */
  createRoom(roomCode, serverUrl) {
    this.room = roomCode || ('R' + Math.floor(Math.random() * 9000 + 1000));
    this.isHost = true;
    this.seats = [{ peer: 'host', name: App.myName, general: App.myGeneral || '', ready: true, ai: false }];
    this.bus = serverUrl
      ? new WsBus(serverUrl, this.room)
      : new LocalBus(this.room);
    this.bus.onMsg = (m) => this.onHostMsg(m);
    this.serverUrl = serverUrl || '';
    return this.room;
  },

  /** 加入房间（客户端） */
  joinRoom(roomCode, serverUrl) {
    this.room = roomCode;
    this.isHost = false;
    this.bus = serverUrl
      ? new WsBus(serverUrl, this.room)
      : new LocalBus(this.room);
    this.bus.onMsg = (m) => this.onClientMsg(m);
    this.serverUrl = serverUrl || '';
    // WebSocket 需要等连上才能发
    const send = () => this.bus.send({ t: 'hello', name: App.myName, general: App.myGeneral || '' });
    if (this.bus instanceof WsBus) setTimeout(send, 600);
    else send();
    return true;
  },

  onHostMsg(m) {
    if (m.t === 'hello') {
      if (this.seats.length >= 8) return;
      this.seats.push({
        peer: m.from, name: m.name || '玩家', general: m.general || '',
        ready: false, ai: false
      });
      this.broadcast({ t: 'seats', seats: this.seats });
      if (App.refreshNetRoom) App.refreshNetRoom();
    } else if (m.t === 'pick') {
      for (const s of this.seats) {
        if (s.peer === m.from) s.general = m.general;
      }
      this.broadcast({ t: 'seats', seats: this.seats });
      if (App.refreshNetRoom) App.refreshNetRoom();
    } else if (m.t === 'ready') {
      for (const s of this.seats) {
        if (s.peer === m.from) s.ready = true;
      }
      this.broadcast({ t: 'seats', seats: this.seats });
      if (App.refreshNetRoom) App.refreshNetRoom();
    }
  },

  onClientMsg(m) {
    if (m.t === 'seats') {
      this.seats = m.seats;
      if (App.refreshNetRoom) App.refreshNetRoom();
    } else if (m.t === 'start') {
      if (App.onNetStart) App.onNetStart(m);
    }
  },

  broadcast(obj) {
    if (this.bus) this.bus.send(obj);
  },

  /** 主机加电脑 */
  addAi() {
    if (!this.isHost || this.seats.length >= 8) return;
    this.seats.push({
      peer: 'ai' + this.seats.length, name: '电脑' + this.seats.length,
      general: '', ready: true, ai: true
    });
    this.broadcast({ t: 'seats', seats: this.seats });
    if (App.refreshNetRoom) App.refreshNetRoom();
  },

  /** 主机开始游戏 */
  start() {
    this.broadcast({ t: 'start', seats: this.seats });
  },

  leave() {
    if (this.bus) this.bus.close();
    this.bus = null;
    this.seats = [];
    this.isHost = false;
  }
};
