/* ============================================================
   三国杀 网页版 —— 房主模式（网页当服务端）
   ============================================================

   场景：电脑网页版建房，手机 APK 连进来一起打。

   浏览器不能监听端口，所以由 serve.js 开一个 WebSocket 端口，
   网页这边用 HTTP 轮询收发；对局由**网页**跑引擎：
     · 房主（网页）= seat 0，本地操作
     · 手机 APK = seat 1..n，操作通过 serve.js 转发
   ============================================================ */

const HostMode = {
  running: false,
  eng: null,
  seats: [],        // {name, general, remote}
  timer: null,
  pw: '',

  /** 开始等手机连进来 */
  async start(pw) {
    this.pw = pw || '';
    this.seats = [{ name: App.myName || '房主', general: App.myGeneral || '', remote: false }];
    this.running = true;
    this.render();
    this.poll();
  },

  stop() {
    this.running = false;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  },

  /** 轮询 serve.js 拿手机发来的消息 */
  async poll() {
    if (!this.running) return;
    try {
      const r = await fetch('/status');
      const st = await r.json();
      this.peerCount = st.peers || 0;

      if (this.peerCount > 0) {
        // 带游标取：只拿上次之后的新消息，避免和其他轮询者抢
        const m = await fetch('/inbox?since=' + (this.seq || 0));
        const msgs = await m.json();
        for (const t of msgs) {
          this.seq = (this.seq || 0) + 1;
          this.onMessage(t);
        }
      }
    } catch (e) {
      // serve.js 没起来
      this.peerCount = -1;
    }
    this.render();
    if (this.running) this.timer = setTimeout(() => this.poll(), 700);
  },

  /** 发给所有手机端 */
  async send(obj) {
    try {
      await fetch('/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(obj)
      });
    } catch (e) { }
  },

  /** 收到手机的消息 */
  onMessage(text) {
    let m;
    try { m = JSON.parse(text); } catch (e) { return; }

    if (m.t === 'hello') {
      if (this.pw && m.pw !== this.pw) {
        this.send({ t: 'error', msg: '密码不对' });
        return;
      }
      if (this.seats.length >= 8) return;
      // 同名的不重复加
      if (this.seats.some(s => s.name === (m.name || ''))) {
        this.send({ t: 'joined', name: m.name });
        return;
      }
      this.seats.push({
        name: m.name || '手机玩家',
        general: m.general || '',
        remote: true
      });
      this.send({ t: 'joined', name: m.name });
      this.sendRoom();
      return;
    }

    if (m.t === 'ans') {
      // 手机作答
      if (this.pendingSeat >= 0) {
        const a = this.pendingAsk;
        if (a && a.seat === this.pendingSeat) {
          const r = m.r || {};
          a.answer = typeof r.a === 'number' ? r.a : -1;
          a.answers = Array.isArray(r.m) ? r.m : [];
          a.clamp();
          this.pendingSeat = -1;
          this.pendingAsk = null;
          this.eng.resumeFlow(a.answer, a.answers);
          UI.render();
        }
      }
      return;
    }
  },

  async sendRoom() {
    this.send({
      t: 'room',
      name: '网页房间',
      port: location.port,
      started: !!this.eng,
      seats: this.seats.map((s, i) => ({
        id: i, name: s.name, ai: false, host: i === 0, ready: true, general: s.general
      }))
    });
  },

  render() {
    const right = document.getElementById('homeRight');
    if (!right) return;
    const local = location.hostname || 'localhost';
    const wsPort = parseInt(location.port || '80', 10) + 1;

    let html = '<div class="panel-title">房间已开（等手机进来）</div>';
    if (this.peerCount === -1) {
      html += '<div class="panel-sub" style="color:#E07A76">还没连上 serve.js，请先在电脑上运行它</div>';
    } else {
      html += '<div class="panel-sub">手机 APK →「加入房间」→「连网页版房间」，填：</div>' +
        '<div style="background:#1C2329;border-radius:8px;padding:12px;margin:10px 0;' +
        'font-size:15px;color:#E8C060;text-align:center;user-select:all">ws://' +
        local + ':' + wsPort + '</div>';
      if (this.pw) {
        html += '<div class="panel-sub">房间密码：<b style="color:#E8C060">' +
          this.pw + '</b>（手机上要填）</div>';
      }
    }

    html += '<div class="panel-label">席位 ' + this.seats.length + ' / 8</div>';
    this.seats.forEach((s, i) => {
      html += '<div class="list-item"><span>' + (i === 0 ? '👑 ' : '') + s.name +
        (s.remote ? '（手机）' : '') + '</span><span style="color:#B8B2A8">' +
        (s.general || '随机') + '</span></div>';
    });

    html += '<button class="btn gold" id="hostStart" style="width:100%;margin-top:12px">' +
      '开始游戏</button>' +
      '<button class="btn sm" id="hostStop" style="width:100%;margin-top:8px">关闭房间</button>';
    right.innerHTML = html;

    document.getElementById('hostStop').onclick = () => {
      this.stop();
      App.renderHome();
    };
    document.getElementById('hostStart').onclick = () => {
      if (this.seats.length < 2) { App.toast('至少 2 人才能开始', true); return; }
      this.startGame();
    };
  },

  /** 开始对局：网页跑引擎 */
  startGame() {
    const n = this.seats.length;
    const eng = new Engine();
    const heroes = [];
    const used = {};

    for (let i = 0; i < n; i++) {
      const gname = this.seats[i].general || this.pickRandom(used);
      used[gname] = true;
      const g = General.byName(gname) || General.all()[0];
      const h = new Hero(i);
      h.name = this.seats[i].name;
      h.general = g.name;
      h.faction = g.faction;
      h.maxHp = g.maxHp;
      h.hp = g.maxHp;
      h.role = i === 0 ? 'king' : 'rebel';
      h.king = (i === 0);
      h.customs = g.customs.slice();
      heroes.push(h);
    }

    this.eng = eng;
    App.engine = eng;
    App.mySeat = 0;
    UI.engine = eng;
    UI.mySeat = 0;
    App.showGame();

    eng.onAsk = (a) => {
      if (a.seat === 0) {
        UI.renderAsk(a);                 // 房主本地操作
      } else {
        // 手机端：推过去等它答
        this.pendingSeat = a.seat;
        this.pendingAsk = a;
        const label = a.labels || [];
        this.send({
          t: 'ask',
          seat: a.seat,
          name: (this.seats[a.seat] || {}).name || '',
          choice: {
            kind: a.act ? 'action' : 'pick',
            title: a.title || '',
            min: a.min, max: a.max,
            noCancel: !a.cancelable,
            labels: label.slice(),
            opts: (a.opts || []).slice(),
            seats: (a.seats || []).slice()
          }
        });
        // 超时兜底：30 秒没答就让 AI 顶
        const t0 = Date.now();
        const wait = () => {
          if (this.pendingAsk !== a) return;       // 已经答了
          if (Date.now() - t0 > 30000) {
            eng.aiAnswer(a);
            a.clamp();
            this.pendingSeat = -1;
            this.pendingAsk = null;
            eng.resumeFlow(a.answer, a.answers);
            UI.render();
            return;
          }
          setTimeout(wait, 500);
        };
        wait();
      }
    };

    UI.onAnswer = (a) => {
      eng.resumeFlow(a.answer, a.answers);
      UI.render();
      if (eng.over) App.showResult(eng);
    };

    eng.start(heroes);
    setTimeout(() => eng.startFlow(), 60);
    this.sendRoom();
  },

  pickRandom(used) {
    const all = General.all().filter(g => !used[g.name]);
    const pool = all.length ? all : General.all();
    return pool[Math.floor(Math.random() * pool.length)].name;
  }
};
