/* ============================================================
   三国杀 网页版 —— 主控
   主页 / 训练模式 / 选将 / 导入角色 / 对局启动
   ============================================================ */

const App = {
  engine: null,
  myGeneral: null,
  myName: '玩家',
  mySeat: 0,
  players: 5,
  aiDelay: 450,
  playLimit: 0,
  aiGenerals: {},       // 座位号 -> 武将名
  custom: [],           // 自制武将
  netMode: false,       // 是否在联机房间里

  init() {
    General.loadBuiltin();
    this.loadCustom();
    this.bindHome();
    this.renderHome();
    document.getElementById('nickname').value = this.myName;
  },

  /* ---------- 存档 ---------- */
  loadCustom() {
    try {
      const raw = localStorage.getItem('sgs_custom');
      if (!raw) return;
      const arr = JSON.parse(raw);
      let lost = false;
      for (const d of arr) {
        const cs = (d.skills || []).map(s => CustomSkill.parse(s)).filter(Boolean);
        const ids = (d.skills || []).map(s => (typeof s === 'string' ? s : s.name));
        for (const s of cs) if (ids.indexOf(s.name) < 0) ids.push(s.name);
        if (d.lost) lost = true;
        const g = new General(d.name, d.faction, d.hp, d.title, ids, cs, d.img || '');
        General.register(g);
        this.custom.push(g);
      }
      if (lost) {
        this.toast('检测到旧版本保存的角色，技能可能不完整，建议重新导入角色文件', true);
      }
    } catch (e) {
      console.warn('读取自定义角色失败', e);
    }
  },

  saveCustom() {
    try {
      const arr = this.custom.map(g => ({
        name: g.name, faction: g.faction, hp: g.maxHp, title: g.title,
        img: g.img,
        skills: g.customs.map(cs => ({
          name: cs.name, trigger: cs.trigger, desc: cs.desc, cond: cs.cond,
          lock: cs.lockTurns, marks: cs.marks, effects: cs.effects
        }))
      }));
      localStorage.setItem('sgs_custom', JSON.stringify(arr));
    } catch (e) {
      console.warn('保存失败', e);
    }
  },

  /* ---------- 主页 ---------- */

  bindHome() {
    document.getElementById('nickname').oninput = (e) => {
      this.myName = e.target.value.trim() || '玩家';
    };
  },

  renderHome() {
    const box = document.getElementById('homeBtns');
    box.innerHTML = '';
    box.appendChild(this.mkBtn('创建房间', 'gold', () => {
      this.showCreateChoice();
    }));
    box.appendChild(this.mkBtn('训练模式', 'gold', () => this.openRoom(true)));
    box.appendChild(this.mkBtn('加入房间', '', () => this.showJoin()));
    box.appendChild(this.mkBtn('制作角色', 'sm', () => this.showMaker()));
    box.appendChild(this.mkBtn('导入角色文件', 'sm', () => this.importFile()));
    box.appendChild(this.mkBtn('设置', 'sm', () => this.showSettings()));

    const right = document.getElementById('homeRight');
    right.innerHTML = '';
    right.innerHTML = '<div class="panel-title">选将</div>' +
      '<div class="panel-sub">点武将选择，长按（或点「详情」）查看技能</div>' +
      '<div class="gen-grid" id="genGrid"></div>';
    this.renderGeneralGrid();
  },

  /** 建房前选方式 */
  showCreateChoice() {
    const right = document.getElementById('homeRight');
    right.innerHTML =
      '<div class="panel-title">创建房间</div>' +
      '<div class="panel-sub">选一种方式</div>' +
      '<button class="btn gold" id="ccLocal" style="width:100%;margin-top:10px">' +
      '同一台设备（多开标签页）</button>' +
      '<div class="panel-label" style="margin-top:6px">最简单，不用任何配置</div>' +
      '<button class="btn" id="ccRtc" style="width:100%;margin-top:14px">' +
      '跨设备 · 网页 ↔ 网页</button>' +
      '<div class="panel-label" style="margin-top:6px">扫码，不需要服务器</div>' +
      '<button class="btn" id="ccApk" style="width:100%;margin-top:14px">' +
      '等手机 APK 连进来</button>' +
      '<div class="panel-label" style="margin-top:6px">需要在电脑上运行 serve.js</div>' +
      '<button class="btn sm" id="ccBack" style="width:100%;margin-top:14px">返回</button>';

    document.getElementById('ccBack').onclick = () => this.renderHome();
    document.getElementById('ccLocal').onclick = () => {
      Net.createRoom();
      this.netMode = true;
      this.showNetRoom(true);
    };
    document.getElementById('ccRtc').onclick = () => this.showHostRtc();
    document.getElementById('ccApk').onclick = () => this.waitApk();
  },

    /**
   * 等手机 APK 连进来（网页当房主）。
   *
   * 浏览器不能监听端口，所以需要电脑上跑 serve.js：
   * 它开 WebSocket 端口给 APK 连，网页用 HTTP 轮询收发。
   * 对局由**网页**跑引擎，手机端的操作推过去、答案收回来。
   */
  waitApk() {
    const right = document.getElementById('homeRight');
    right.innerHTML =
      '<div class="panel-title">开房间（手机可加入）</div>' +
      '<div class="panel-label">房间密码（可留空）</div>' +
      '<input id="hostPw" class="inp" style="width:100%" placeholder="留空就是不设密码">' +
      '<button class="btn gold" id="hostGo" style="width:100%;margin-top:12px">开房</button>' +
      '<button class="btn sm" id="hostBack" style="width:100%;margin-top:8px">返回</button>' +
      '<div class="panel-sub" style="margin-top:16px">' +
      '需要先在电脑上运行 serve.js（双击「启动联机.bat」）</div>';

    document.getElementById('hostBack').onclick = () => this.renderHome();
    document.getElementById('hostGo').onclick = () => {
      const pw = (document.getElementById('hostPw').value || '').trim();
      HostMode.start(pw);
    };
  },

  onApkMessage(text) {
    let m;
    try { m = JSON.parse(text); } catch (e) { return; }
    if (m.t === 'hello') {
      this.toast('手机「' + (m.name || '玩家') + '」已连进来', true);
      return;
    }
    if (m.t === 'pick') {
      this.toast('手机选了武将：' + (m.general || ''), true);
    }
  },

  /** 给 APK 发消息 */
  async sendToApk(obj) {
    try {
      await fetch('/send', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(obj)
      });
    } catch (e) { }
  },

  /* ---------- 联机（无需服务器） ---------- */

  showJoin() {
    const right = document.getElementById('homeRight');
    right.innerHTML =
      '<div class="panel-title">加入房间</div>' +
      '<div class="panel-sub">三种方式，都<b>不需要服务器</b></div>' +
      '<div class="panel-label">① 连手机 APK 的房间</div>' +
      '<input id="apkAddr" class="inp" style="width:100%" ' +
      'placeholder="房间号（如 R2M02-19574）或 ws://地址">' +
      '<input id="apkPw" class="inp" style="width:100%;margin-top:6px" placeholder="房间密码（房主没设就留空）">' +
      '<button class="btn gold" id="joinApk" style="width:100%;margin-top:6px">连进 APK</button>' +
      '<div class="panel-label" style="margin-top:14px">② 同一台设备（多开标签页）</div>' +
      '<input id="joinCode" class="inp" style="width:100%" placeholder="例如 R1234">' +
      '<button class="btn" id="joinLocal" style="width:100%;margin-top:6px">加入</button>' +
      '<div class="panel-label" style="margin-top:14px">③ 网页 ↔ 网页（跨设备，扫码）</div>' +
      '<div style="text-align:center;margin-bottom:8px">' +
      '<div id="scanBox" style="display:inline-block;padding:8px;background:#1C2329;border-radius:8px;' +
      'cursor:pointer;font-size:12px;color:#B8B2A8">📷 扫房主的二维码</div></div>' +
      '<textarea id="joinOffer" style="width:100%;height:48px;padding:6px;font-size:11px;' +
      'background:#1C2329;color:#E8E4DC;border:none;border-radius:8px;resize:none" ' +
      'placeholder="或把房主的邀请码粘到这里"></textarea>' +
      '<button class="btn" id="joinRtc" style="width:100%;margin-top:6px">生成回执</button>' +
      '<div id="joinReplyBox" style="display:none;margin-top:10px">' +
      '<div class="panel-label">把回执给房主（扫码或复制）</div>' +
      '<div style="text-align:center;margin:6px 0">' +
      '<canvas id="replyQr" style="background:#fff;border-radius:8px;max-width:220px"></canvas></div>' +
      '<textarea id="joinReply" readonly style="width:100%;height:44px;padding:6px;font-size:11px;' +
      'background:#1C2329;color:#B8B2A8;border:none;border-radius:8px;resize:none"></textarea>' +
      '<button class="btn sm" id="copyReply" style="width:100%;margin-top:6px">复制回执</button>' +
      '</div>' +
      '<button class="btn sm" id="joinBack" style="width:100%;margin-top:12px">返回</button>';

    document.getElementById('joinBack').onclick = () => this.renderHome();

    // ① 连 APK
    document.getElementById('joinApk').onclick = () => {
      let addr = (document.getElementById('apkAddr').value || '').trim();
      const pw = (document.getElementById('apkPw').value || '').trim();
      if (!addr) { this.toast('请填房间号或 ws:// 地址', true); return; }

      // 填的是房间号就还原成地址
      if (!addr.startsWith('ws://') && !addr.startsWith('wss://')) {
        if (RoomCode.looksLikeCode(addr)) {
          const url = RoomCode.toWsUrl(addr);
          if (!url) { this.toast('房间号看不懂：' + addr, true); return; }
          addr = url;
        } else {
          addr = 'ws://' + addr;
        }
      }
      this.connectApk(addr, pw);
    };

    // ② 同设备
    document.getElementById('joinLocal').onclick = () => {
      const code = (document.getElementById('joinCode').value || '').trim().toUpperCase();
      if (!code) { this.toast('请填房间号', true); return; }
      Net.joinRoom(code);
      this.netMode = true;
      this.showNetRoom(false);
    };

    // 方式二：WebRTC
    document.getElementById('scanBox').onclick = () => this.scanToTextarea('joinOffer');

    document.getElementById('joinRtc').onclick = async () => {
      const offer = (document.getElementById('joinOffer').value || '').trim();
      if (!offer) { this.toast('请先扫码或粘贴房主的邀请码', true); return; }
      try {
        this.toast('正在生成回执…');
        const reply = await Net.acceptRtcOffer(offer);
        document.getElementById('joinReplyBox').style.display = 'block';
        document.getElementById('joinReply').value = reply;
        try {
          QR.toCanvas(reply, document.getElementById('replyQr'), { scale: 4, quiet: 2 });
        } catch (e) {
          console.warn('回执二维码生成失败', e);
        }
        this.toast('回执已生成，给房主扫或复制');
      } catch (e) {
        this.toast('生成失败：' + e.message, true);
      }
    };

    document.getElementById('copyReply').onclick = () => {
      const el = document.getElementById('joinReply');
      el.select();
      try { document.execCommand('copy'); this.toast('已复制'); } catch (e) { this.toast('请手动复制'); }
    };
  },

  /**
   * 调起摄像头扫码，把结果写进指定输入框
   * 用浏览器原生的 BarcodeDetector；不支持就提示手动粘贴
   */
  async scanToTextarea(targetId) {
    if (!('BarcodeDetector' in window)) {
      this.toast('这个浏览器不支持扫码，请让对方把码复制给你粘贴', true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      // 全屏遮罩 + 视频
      const box = document.createElement('div');
      box.id = 'scanOverlay';
      box.style.cssText = 'position:fixed;inset:0;background:#000;z-index:999;display:flex;' +
        'flex-direction:column;align-items:center;justify-content:center';
      box.innerHTML =
        '<video id="scanVideo" autoplay playsinline style="width:100%;max-width:520px"></video>' +
        '<div style="color:#E8C060;font-size:13px;margin-top:10px">把二维码对准画面</div>' +
        '<button id="scanCancel" style="margin-top:14px;padding:10px 24px;border:none;' +
        'border-radius:10px;background:#3C4753;color:#fff;font-size:14px">取消</button>';
      document.body.appendChild(box);
      const video = document.getElementById('scanVideo');
      video.srcObject = stream;
      await video.play();

      const detector = new BarcodeDetector({ formats: ['qr_code'] });
      let stop = false;
      const cleanup = () => {
        stop = true;
        stream.getTracks().forEach(t => t.stop());
        if (box.parentNode) box.parentNode.removeChild(box);
      };
      document.getElementById('scanCancel').onclick = cleanup;

      const tick = async () => {
        if (stop) return;
        try {
          const codes = await detector.detect(video);
          if (codes && codes.length) {
            const txt = codes[0].rawValue;
            cleanup();
            document.getElementById(targetId).value = txt;
            this.toast('已扫码');
            return;
          }
        } catch (e) { }
        requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      this.toast('无法打开摄像头：' + e.message, true);
    }
  },

  /**
   * 连进 APK 房间（APK 那边开了 WebSocket 端口）
   * 连上后网页显示房间状态；对局中若轮到网页这个席位，就由网页作答。
   */
  connectApk(addr, pw) {
    // HTTPS 页面连不了 ws://（浏览器强制规定），先给个能看懂的提示，
    // 否则只会弹一句英文报错，不知道该怎么办。
    if (location.protocol === 'https:' && addr.startsWith('ws://')) {
      this.modal('连不了，需要换个打开方式',
        '网页现在是 <b>https://</b> 打开的，浏览器禁止它连 <b>ws://</b>（明文）地址。\n\n' +
        '这是浏览器的硬性规定，绕不过去。\n\n' +
        '<b>电脑上想连手机 APK，请这样做：</b>\n' +
        '1. 在电脑上双击运行「启动联机.bat」\n' +
        '2. 浏览器打开它显示的 http:// 地址\n' +
        '3. 在那边填手机 APK 的房间号\n\n' +
        '<b>手机上想玩，直接用现在这个网址就行</b>，扫二维码联机，不需要 APK。',
        [{ t: '知道了' }]);
      return;
    }
    try {
      const ws = new WebSocket(addr);
      this.apkWs = ws;
      this.apkPw = pw || '';
      let connected = false;

      ws.onopen = () => {
        connected = true;
        ws.send(JSON.stringify({
          t: 'hello',
          name: this.myName,
          general: this.myGeneral || '',
          pw: pw || ''
        }));
      };

      ws.onmessage = (ev) => {
        let m;
        try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.t === 'error') {
          this.toast(m.msg || '加入失败', true);
          try { ws.close(); } catch (e) { }
          return;
        }
        if (m.t === 'joined') {
          this.toast('已进入房间，等房主开局');
          return;
        }
        if (m.t === 'room') {
          this.apkRoom = m;
          this.netMode = true;
          this.showApkRoom(m);
          return;
        }
        // APK 把「现在该你操作」推过来
        if (m.t === 'ask') {
          this.onApkAsk(m);
          return;
        }
      };

      ws.onerror = () => {
        if (!connected) this.toast('连不上：' + addr + '\n确认手机和电脑在同一 WiFi', true);
      };

      ws.onclose = () => {
        if (this.netMode && this.apkRoom) {
          this.toast('与 APK 的连接断开了', true);
        }
      };

      // 最多等 5 秒
      setTimeout(() => {
        if (!connected) {
          try { ws.close(); } catch (e) { }
          this.toast('连接超时，检查地址和 WiFi', true);
        }
      }, 5000);
    } catch (e) {
      this.toast('地址格式不对：' + e.message, true);
    }
  },

  /**
   * APK 把「现在该你操作」推过来了。
   * 在网页上显示可点项，点了之后把答案发回 APK。
   */
  onApkAsk(m) {
    const c = m.choice || {};
    const right = document.getElementById('homeRight');
    // 退出房间界面，切到操作界面
    this.netMode = true;

    const labels = c.labels || [];
    const opts = c.opts || [];
    const seats = c.seats || [];
    const cards = c.cardList || [];
    const isAct = !!(c.act || c.isAction || c.kind === 'action');

    let html = '<div class="panel-title">轮到你操作</div>' +
      '<div class="panel-sub">' + (c.title || '') + '（' + (m.name || '') + '）</div>';

    if (isAct && labels.length > 0) {
      html += '<div class="panel-label">可以做的事</div><div class="choice-row" id="askBox"></div>';
    } else if (cards.length > 0) {
      html += '<div class="panel-label">选择牌（' + (c.min || 1) + '~' + (c.max || 1) + ' 张）</div>' +
        '<div class="choice-row" id="askBox"></div>';
    } else if (opts.length > 0) {
      html += '<div class="panel-label">请选择</div><div class="choice-row" id="askBox"></div>';
    } else if (seats.length > 0) {
      html += '<div class="panel-label">请选择目标</div><div class="choice-row" id="askBox"></div>';
    } else {
      html += '<div class="panel-sub">这个操作暂时没法在网页上选（kind=' + (c.kind || '?') + '）</div>';
    }
    html += '<div id="askMsg" class="panel-sub" style="margin-top:10px"></div>';
    right.innerHTML = html;

    const box = document.getElementById('askBox');
    if (!box) return;

    const send = (idx, picked) => {
      // APK 侧按「席位名」找对应座位，所以把名字一起带上；
      // 选牌场景还要把选中的牌下标放进 m
      const payload = {
        t: 'ans',
        name: this.myName,
        r: { a: idx, m: picked || [] }
      };
      try {
        this.apkWs.send(JSON.stringify(payload));
        document.getElementById('askMsg').textContent = '已提交，等手机那边结算…';
        box.innerHTML = '';
      } catch (e) {
        document.getElementById('askMsg').textContent = '发送失败：' + e.message;
      }
    };

    // 选牌：点选后按「确定」
    if (!isAct && cards.length > 0) {
      const chosen = [];
      const btns = [];
      cards.forEach((txt, i) => {
        const b = document.createElement('button');
        b.className = 'choice';
        b.textContent = typeof txt === 'string' ? txt : (txt.name || ('牌' + i));
        b.onclick = () => {
          const p = chosen.indexOf(i);
          if (p >= 0) { chosen.splice(p, 1); b.classList.remove('on'); }
          else {
            if (chosen.length >= (c.max || 1)) {
              chosen.length = 0;
              btns.forEach(x => x.classList.remove('on'));
            }
            chosen.push(i);
            b.classList.add('on');
          }
        };
        btns.push(b);
        box.appendChild(b);
      });
      const ok = document.createElement('button');
      ok.className = 'btn gold';
      ok.style.width = '100%';
      ok.style.marginTop = '12px';
      ok.textContent = '确定';
      ok.onclick = () => {
        const need = c.min || 1;
        if (chosen.length < need) {
          document.getElementById('askMsg').textContent =
            '还要再选 ' + (need - chosen.length) + ' 张';
          return;
        }
        send(chosen[0], chosen.slice());
      };
      right.appendChild(ok);
      if (!c.noCancel) {
        const cancel = document.createElement('button');
        cancel.className = 'btn sm';
        cancel.style.width = '100%';
        cancel.style.marginTop = '8px';
        cancel.textContent = '取消';
        cancel.onclick = () => send(-1);
        right.appendChild(cancel);
      }
      return;
    }

    const src = isAct ? labels : (opts.length ? opts : seats);
    src.forEach((txt, i) => {
      const b = document.createElement('button');
      b.className = 'choice';
      b.textContent = (!isAct && seats.length && !opts.length)
        ? ('座位' + txt) : txt;
      b.onclick = () => send(i);
      box.appendChild(b);
    });

    // 可选取消
    if (!isAct && !c.noCancel && src.length > 0) {
      const cancel = document.createElement('button');
      cancel.className = 'btn sm';
      cancel.style.width = '100%';
      cancel.style.marginTop = '10px';
      cancel.textContent = '取消';
      cancel.onclick = () => send(-1);
      right.appendChild(cancel);
    }

    // 有「结束出牌」时给个更醒目的按钮
    const endIdx = isAct ? labels.indexOf('结束出牌') : -1;
    if (endIdx >= 0) {
      const b = document.createElement('button');
      b.className = 'btn gold';
      b.style.width = '100%';
      b.style.marginTop = '12px';
      b.textContent = '结束出牌';
      b.onclick = () => send(endIdx);
      right.appendChild(b);
    }
  },

  /** 显示 APK 房间的席位 */
  showApkRoom(room) {
    const right = document.getElementById('homeRight');
    let html = '<div class="panel-title">已连上手机 APK</div>' +
      '<div class="panel-sub">房间：' + (room.name || '') +
      (room.started ? '（已开局）' : '（等待开始）') + '</div>' +
      '<div class="panel-label">席位 ' + (room.seats ? room.seats.length : 0) + '</div>';
    (room.seats || []).forEach((s, i) => {
      html += '<div class="list-item"><span>' + (i === 0 ? '👑 ' : '') + (s.name || '') +
        (s.ai ? '（电脑）' : '') + '</span><span style="color:#B8B2A8">' +
        (s.general || '未选将') + (s.ready ? ' ✓' : '') + '</span></div>';
    });
    html += '<div class="panel-sub" style="margin-top:12px">' +
      '在手机上点「开始游戏」，这里会自动进入对局。</div>' +
      '<button class="btn sm" id="apkLeave" style="width:100%;margin-top:10px">断开连接</button>';
    right.innerHTML = html;
    document.getElementById('apkLeave').onclick = () => {
      try { if (this.apkWs) this.apkWs.close(); } catch (e) { }
      this.apkRoom = null;
      this.netMode = false;
      this.renderHome();
    };
  },
  /** 房主：显示二维码 + 邀请码，等对方回执 */
  showHostRtc() {
    const right = document.getElementById('homeRight');
    right.innerHTML =
      '<div class="panel-title">创建房间（跨设备）</div>' +
      '<div class="panel-sub">第 1 步：让对方用手机扫下面这个码</div>' +
      '<div style="text-align:center;margin:8px 0">' +
      '<canvas id="hostQr" style="background:#fff;border-radius:8px;max-width:260px"></canvas></div>' +
      '<div class="panel-sub" id="hostQrTip">正在生成…</div>' +
      '<div class="panel-label">或者手动复制邀请码</div>' +
      '<textarea id="hostOffer" readonly style="width:100%;height:56px;padding:6px;' +
      'font-size:11px;background:#1C2329;color:#B8B2A8;border:none;border-radius:8px;resize:none">生成中…</textarea>' +
      '<button class="btn sm" id="hostCopy1" style="width:100%;margin-top:6px">复制邀请码</button>' +
      '<div class="panel-label" style="margin-top:14px">第 2 步：对方回执（可扫码或粘贴）</div>' +
      '<textarea id="hostAnswer" style="width:100%;height:56px;padding:6px;font-size:11px;' +
      'background:#1C2329;color:#E8E4DC;border:none;border-radius:8px;resize:none" ' +
      'placeholder="把对方的回执粘到这里"></textarea>' +
      '<button class="btn gold" id="hostDone" style="width:100%;margin-top:8px">完成连接</button>' +
      '<div id="hostStatus" class="panel-sub" style="margin-top:10px"></div>' +
      '<button class="btn sm" id="hostBack" style="width:100%;margin-top:10px">返回</button>';

    document.getElementById('hostBack').onclick = () => { Net.leave(); this.renderHome(); };

    document.getElementById('hostCopy1').onclick = () => {
      const el = document.getElementById('hostOffer');
      el.select();
      try { document.execCommand('copy'); this.toast('已复制'); } catch (e) { this.toast('请手动复制'); }
    };

    Net.createRtcHost().then((code) => {
      document.getElementById('hostOffer').value = code;
      // 生成二维码
      try {
        QR.toCanvas(code, document.getElementById('hostQr'), { scale: 4, quiet: 2 });
        document.getElementById('hostQrTip').textContent =
          '码已生成（' + code.length + ' 字符），对方扫码即可';
      } catch (e) {
        document.getElementById('hostQrTip').textContent = '二维码生成失败：' + e.message;
      }
    }).catch((e) => {
      document.getElementById('hostOffer').value = '生成失败：' + e.message;
      document.getElementById('hostQrTip').textContent = '生成失败：' + e.message;
    });

    document.getElementById('hostDone').onclick = async () => {
      const ans = (document.getElementById('hostAnswer').value || '').trim();
      if (!ans) { this.toast('请先粘贴对方的回执', true); return; }
      try {
        document.getElementById('hostStatus').textContent = '正在连接…';
        await Net.finishRtc(ans);
        setTimeout(() => {
          document.getElementById('hostStatus').textContent = '已连接！';
          this.netMode = true;
          this.showNetRoom(true);
        }, 1500);
      } catch (e) {
        document.getElementById('hostStatus').textContent = '连接失败：' + e.message;
      }
    };
  },

  showNetRoom(isHost) {
    const right = document.getElementById('homeRight');
    const draw = () => {
      const seats = Net.seats;
      let html = '<div class="panel-title">' + (isHost ? '房间 ' + Net.room : '已加入 ' + Net.room) + '</div>' +
        '<div class="panel-sub">房间号：<b style="color:#E8C060">' + Net.room + '</b>' +
        (isHost ? '（把这个号告诉别人）' : '') + '</div>';
      html += '<div class="panel-label">席位 ' + seats.length + ' / 8</div>';
      seats.forEach((s, i) => {
        html += '<div class="list-item"><span>' + (i === 0 ? '👑 ' : '') + s.name +
          (s.ai ? '（电脑）' : '') + '</span><span style="color:#B8B2A8">' +
          (s.general || '未选将') + (s.ready ? ' ✓' : '') + '</span></div>';
      });
      if (isHost) {
        html += '<button class="btn sm" id="nrAddAi" style="width:100%;margin-top:10px">＋ 添加电脑</button>' +
          '<button class="btn gold" id="nrStart" style="width:100%;margin-top:8px">开始游戏</button>';
      } else {
        html += '<div class="panel-sub" style="margin-top:12px">等待房主开始…</div>';
      }
      html += '<button class="btn sm" id="nrLeave" style="width:100%;margin-top:8px">离开房间</button>';
      right.innerHTML = html;
      document.getElementById('nrLeave').onclick = () => { Net.leave(); this.netMode = false; this.renderHome(); };
      if (isHost) {
        document.getElementById('nrAddAi').onclick = () => { Net.addAi(); draw(); };
        document.getElementById('nrStart').onclick = () => {
          if (Net.seats.length < 2) { this.toast('至少 2 人才能开始', true); return; }
          Net.start();
          this.startNetGame(Net.seats);
        };
      }
    };
    this.refreshNetRoom = draw;
    draw();
  },

  startNetGame(seats) {
    // 用房间里的席位建一局（其他人用 AI 代打，同设备联机可各自操作自己的回合）
    this.players = Math.max(2, Math.min(8, seats.length));
    for (let i = 1; i < this.players; i++) {
      if (seats[i] && seats[i].general) this.aiGenerals[i] = seats[i].general;
    }
    this.startGame();
  },

  mkBtn(text, cls, fn) {
    const b = document.createElement('button');
    b.className = 'btn ' + (cls || '');
    b.textContent = text;
    b.onclick = fn;
    return b;
  },

  renderGeneralGrid() {
    const grid = document.getElementById('genGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const all = General.all();
    // 自制排前面
    all.sort((a, b) => {
      const ac = this.custom.some(g => g.name === a.name) ? 0 : 1;
      const bc = this.custom.some(g => g.name === b.name) ? 0 : 1;
      return ac - bc;
    });
    for (const g of all) {
      const el = document.createElement('div');
      el.className = 'gen-cell' + (this.myGeneral === g.name ? ' on' : '') +
        (this.custom.some(x => x.name === g.name) ? ' custom' : '');
      el.innerHTML = '<div>' + g.name + '</div><div class="gen-sub">' +
        (FACTION_CN[g.faction] || '?') + ' ' + g.maxHp + '</div>';
      el.onclick = () => {
        this.myGeneral = g.name;
        this.renderGeneralGrid();
      };
      el.oncontextmenu = (e) => { e.preventDefault(); this.showGeneralInfo(g.name); };
      let timer = null;
      el.addEventListener('touchstart', () => {
        timer = setTimeout(() => this.showGeneralInfo(g.name), 550);
      }, { passive: true });
      el.addEventListener('touchend', () => { if (timer) clearTimeout(timer); });
      grid.appendChild(el);
    }
  },

  showGeneralInfo(name) {
    const g = General.byName(name);
    if (!g) return;
    let body = (FACTION_CN[g.faction] || '?') + ' · ' + g.maxHp + ' 体力';
    if (g.title) body += ' · ' + g.title;
    body += '\n\n';
    if (g.skills.length === 0) body += '（没有技能）';
    for (const id of g.skills) {
      const nm = General.skillName(id);
      let d = General.skillDesc(id);
      if (!d) {
        const cs = g.customOf(nm);
        if (cs) d = cs.desc;
      }
      body += '【' + nm + '】' + (d || '') + '\n';
    }
    this.modal(g.name, body, [{ t: '知道了' }]);
  },

  /* ---------- 房间设置 ---------- */

  openRoom(training) {
    this.training = !!training;
    const right = document.getElementById('homeRight');
    right.innerHTML = '';

    const t = document.createElement('div');
    t.className = 'panel-title';
    t.textContent = training ? '训练设置' : '房间设置';
    right.appendChild(t);

    const s = document.createElement('div');
    s.className = 'panel-sub';
    s.textContent = training ? '和电脑对战，改完点下面开始' : '建房设置';
    right.appendChild(s);

    // 人数
    const lb1 = document.createElement('div');
    lb1.className = 'panel-label';
    lb1.textContent = '玩家人数';
    right.appendChild(lb1);
    const rowN = document.createElement('div');
    rowN.className = 'choice-row';
    const nBtns = [];
    for (let n = 2; n <= 8; n++) {
      const b = document.createElement('button');
      b.className = 'choice' + (n === this.players ? ' on' : '');
      b.textContent = n;
      b.onclick = () => {
        this.players = n;
        nBtns.forEach((x, i) => x.classList.toggle('on', i + 2 === n));
        renderAi();
      };
      nBtns.push(b);
      rowN.appendChild(b);
    }
    right.appendChild(rowN);

    // 电脑角色
    const lb2 = document.createElement('div');
    lb2.className = 'panel-label';
    lb2.textContent = '电脑角色（点名字可以换）';
    right.appendChild(lb2);
    const aiBox = document.createElement('div');
    right.appendChild(aiBox);

    const renderAi = () => {
      aiBox.innerHTML = '';
      for (let seat = 1; seat < this.players; seat++) {
        const item = document.createElement('div');
        item.className = 'list-item';
        const nm = this.aiGenerals[seat] || '随机';
        item.innerHTML = '<span>电脑' + seat + '：' + nm + '</span><span style="color:#E8C060">换将 ›</span>';
        item.onclick = () => this.pickAiGeneral(seat, renderAi);
        aiBox.appendChild(item);
      }
    };
    renderAi();

    // 停顿
    const lb3 = document.createElement('div');
    lb3.className = 'panel-label';
    lb3.textContent = '电脑思考停顿';
    right.appendChild(lb3);
    const rowD = document.createElement('div');
    rowD.className = 'choice-row';
    const delays = [0, 200, 450, 800, 1200];
    const dNames = ['不停', '0.2秒', '0.45秒', '0.8秒', '1.2秒'];
    const dBtns = [];
    delays.forEach((ms, i) => {
      const b = document.createElement('button');
      b.className = 'choice' + (ms === this.aiDelay ? ' on' : '');
      b.textContent = dNames[i];
      b.onclick = () => {
        this.aiDelay = ms;
        dBtns.forEach((x, j) => x.classList.toggle('on', j === i));
      };
      dBtns.push(b);
      rowD.appendChild(b);
    });
    right.appendChild(rowD);

    // 限时
    const lb4 = document.createElement('div');
    lb4.className = 'panel-label';
    lb4.textContent = '出牌限时';
    right.appendChild(lb4);
    const rowL = document.createElement('div');
    rowL.className = 'choice-row';
    const limits = [0, 15, 30, 45, 60];
    const lNames = ['不限', '15秒', '30秒', '45秒', '60秒'];
    const lBtns = [];
    limits.forEach((sec, i) => {
      const b = document.createElement('button');
      b.className = 'choice' + (sec === this.playLimit ? ' on' : '');
      b.textContent = lNames[i];
      b.onclick = () => {
        this.playLimit = sec;
        lBtns.forEach((x, j) => x.classList.toggle('on', j === i));
      };
      lBtns.push(b);
      rowL.appendChild(b);
    });
    right.appendChild(rowL);

    // 开始
    const start = document.createElement('button');
    start.className = 'btn gold';
    start.style.marginTop = '16px';
    start.style.width = '100%';
    start.textContent = training ? '开始训练' : '开始游戏';
    start.onclick = () => this.startGame();
    right.appendChild(start);

    const back = document.createElement('button');
    back.className = 'btn sm';
    back.style.marginTop = '8px';
    back.style.width = '100%';
    back.textContent = '返回';
    back.onclick = () => this.renderHome();
    right.appendChild(back);
  },

  pickAiGeneral(seat, after) {
    const right = document.getElementById('homeRight');
    right.innerHTML = '<div class="panel-title">电脑' + seat + ' 的武将</div>' +
      '<div class="panel-sub">点一下选它；长按查看技能</div><div class="gen-grid" id="aiGrid"></div>';
    const grid = document.getElementById('aiGrid');
    for (const g of General.all()) {
      const el = document.createElement('div');
      el.className = 'gen-cell';
      el.innerHTML = '<div>' + g.name + '</div><div class="gen-sub">' +
        (FACTION_CN[g.faction] || '?') + ' ' + g.maxHp + '</div>';
      el.onclick = () => {
        this.aiGenerals[seat] = g.name;
        this.openRoom(this.training);
      };
      el.oncontextmenu = (e) => { e.preventDefault(); this.showGeneralInfo(g.name); };
      grid.appendChild(el);
    }
    const back = document.createElement('button');
    back.className = 'btn sm';
    back.style.marginTop = '12px';
    back.style.width = '100%';
    back.textContent = '返回设置';
    back.onclick = () => this.openRoom(this.training);
    right.appendChild(back);
  },

  /* ---------- 开局 ---------- */

  startGame() {
    const n = this.players;
    const eng = new Engine();
    const heroes = [];
    const pool = General.all();
    const used = {};

    for (let i = 0; i < n; i++) {
      const h = new Hero(i);
      h.name = i === this.mySeat ? this.myName : ('电脑' + i);
      let gname = null;
      if (i === this.mySeat && this.myGeneral) gname = this.myGeneral;
      else if (this.aiGenerals[i]) gname = this.aiGenerals[i];
      if (!gname) {
        // 随机一个没被用的
        const free = pool.filter(x => !used[x.name]);
        gname = (free.length ? free : pool)[Math.floor(Math.random() * (free.length || pool.length))].name;
      }
      used[gname] = true;
      const g = General.byName(gname) || pool[0];
      h.general = g.name;
      h.faction = g.faction;
      h.maxHp = g.maxHp;
      h.hp = g.maxHp;
      h.role = i === 0 ? 'king' : (n >= 4 && i === n - 1 ? 'traitor' : (i % 2 === 1 ? 'rebel' : 'loyal'));
      h.king = (i === 0);
      h.customs = g.customs.slice();
      heroes.push(h);
    }

    eng.responder = (a) => {
      if (a.seat !== this.mySeat) {
        eng.aiAnswer(a);
        return;
      }
      // 玩家：交给界面，异步等待
      UI.renderAsk(a);
      // 同步等待（引擎是同步流程，用忙等 + 定时器太重，改用 Promise 包装）
      throw new NeedUI(a);
    };

    this.engine = eng;
    UI.engine = eng;
    UI.mySeat = this.mySeat;
    this.showGame();

    eng.start(heroes);
    this.runLoop(eng);
  },

  /**
   * 驱动引擎。
   *
   * 用 Generator 实现「暂停 / 恢复」：
   * 引擎 yield 一个询问 → 界面渲染 → 玩家点完 → resumeFlow 从**暂停处**继续。
   * 以前用抛异常中断再重跑，会从头开始，玩家的点击全部丢失。
   */
  runLoop(eng) {
    // 引擎询问玩家时回调
    eng.onAsk = (a) => {
      if (a.seat !== this.mySeat) {
        // 电脑：直接答，然后继续推进（下一帧处理）
        setTimeout(() => {
          try {
            eng.aiAnswer(a);
            a.clamp();
            eng.resumeFlow(a.answer, a.answers);
          } catch (e) {
            console.error(e);
          }
        }, Math.max(0, this.aiDelay));
        return;
      }
      // 玩家：渲染出来等点击
      UI.renderAsk(a);
    };

    // 界面作答
    UI.onAnswer = (a) => {
      eng.resumeFlow(a.answer, a.answers);
      UI.render();
      if (eng.over) this.showResult(eng);
    };

    // 开跑
    setTimeout(() => {
      try {
        eng.startFlow();
      } catch (e) {
        console.error('引擎启动失败', e);
        this.toast('引擎启动失败：' + e.message, true);
      }
    }, 60);
  },

  showGame() {
    document.getElementById('home').classList.remove('active');
    document.getElementById('game').classList.add('active');
    Board.init();
    AI_DELAY = this.aiDelay;
  },

  showResult(eng) {
    const w = eng.heroAt(eng.winner);
    const meWin = w && w.seat === this.mySeat;
    this.modal(meWin ? '胜利' : '失败',
      meWin ? '你赢得了这场对局！' : '很遗憾，败北了。',
      [{ t: '再来一局', fn: () => { this.startGame(); } },
      { t: '返回主页', fn: () => this.backHome() }]);
  },

  backHome() {
    document.getElementById('game').classList.remove('active');
    document.getElementById('home').classList.add('active');
    this.engine = null;
    UI.engine = null;
    this.renderHome();
  },

  /* ---------- 弹窗 ---------- */

  modal(title, body, acts) {
    const m = document.getElementById('modal');
    const box = document.getElementById('modalBox');
    box.innerHTML = '';
    const t = document.createElement('div');
    t.className = 'modal-title';
    t.textContent = title;
    box.appendChild(t);
    const b = document.createElement('div');
    b.className = 'modal-body';
    b.textContent = body;
    box.appendChild(b);
    const row = document.createElement('div');
    row.className = 'modal-acts';
    for (const a of (acts || [{ t: '好的' }])) {
      const btn = document.createElement('button');
      btn.className = 'btn ' + (a.primary ? 'gold' : '');
      btn.textContent = a.t;
      btn.onclick = () => {
        m.classList.add('hidden');
        if (a.fn) a.fn();
      };
      row.appendChild(btn);
    }
    box.appendChild(row);
    m.classList.remove('hidden');
  },

  toast(msg, sticky) {
    const bar = document.getElementById('infoBar');
    if (bar && document.getElementById('game').classList.contains('active')) {
      bar.textContent = msg;
      return;
    }
    if (sticky) {
      this.modal('提示', msg, [{ t: '知道了' }]);
    } else {
      console.log(msg);
    }
  },

  /* ---------- 导入 / 制作 ---------- */

  importFile() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const added = this.parseGenerals(r.result);
          if (added.length === 0) { this.toast('没有解析到武将', true); return; }
          this.saveCustom();
          this.renderHome();
          this.toast('导入成功：' + added.map(g => g.name).join('、'), true);
        } catch (e) {
          this.toast('导入失败：' + e.message, true);
        }
      };
      r.readAsText(f, 'utf-8');
    };
    inp.click();
  },

  parseGenerals(text) {
    let root = JSON.parse(text);
    let items = [];
    if (Array.isArray(root)) items = root;
    else if (root && root.generals) items = root.generals;
    else if (root) items = [root];

    const out = [];
    for (const m of items) {
      if (!m) continue;
      const name = String(m.name || m.n || '').trim();
      if (!name) continue;
      let hp = parseInt(m.hp || m.maxHp || 4, 10);
      if (!hp || hp < 1) hp = 1;
      const faction = m.faction || m.f || 'Qun';
      const title = m.title || m.t || '';
      const ids = [];
      const cs = [];
      for (const s of (m.skills || m.s || [])) {
        if (typeof s === 'string') {
          if (ids.indexOf(s) < 0) ids.push(s);
        } else {
          const c = CustomSkill.parse(s);
          if (c) { cs.push(c); if (ids.indexOf(c.name) < 0) ids.push(c.name); }
        }
      }
      const g = new General(name, faction, hp, title, ids, cs, m.img || m.image || '');
      General.register(g);
      const i = this.custom.findIndex(x => x.name === name);
      if (i >= 0) this.custom[i] = g; else this.custom.push(g);
      out.push(g);
    }
    return out;
  },

  showMaker() {
    const right = document.getElementById('homeRight');
    right.innerHTML = '<div class="panel-title">制作角色</div>' +
      '<div class="panel-sub">填好后点保存</div>' +
      '<div class="panel-label">角色名</div><input id="mkName" class="inp" style="width:100%" placeholder="例如：五条悟">' +
      '<div class="panel-label">称号（可不填）</div><input id="mkTitle" class="inp" style="width:100%" placeholder="例如：最强的术师">' +
      '<div class="panel-label">体力上限（可超过 8）</div><input id="mkHp" class="inp" type="number" value="4" style="width:110px">' +
      '<div class="panel-label">势力</div><div class="choice-row" id="mkFac"></div>' +
      '<div class="panel-label">技能</div><div id="mkSkills" style="font-size:12px;color:#B8B2A8;margin-bottom:8px">还没选技能</div>' +
      '<button class="btn sm" id="mkAdd" style="width:100%">＋ 添加技能</button>' +
      '<button class="btn gold" id="mkSave" style="width:100%;margin-top:12px">保存角色</button>' +
      '<button class="btn sm" id="mkBack" style="width:100%;margin-top:8px">返回</button>';

    const facs = [['Qun', '群'], ['Wei', '魏'], ['Shu', '蜀'], ['Wu', '吴'], ['God', '神']];
    let selFac = 0;
    const facBox = document.getElementById('mkFac');
    const facBtns = [];
    facs.forEach(([code, cn], i) => {
      const b = document.createElement('button');
      b.className = 'choice' + (i === 0 ? ' on' : '');
      b.textContent = cn;
      b.onclick = () => { selFac = i; facBtns.forEach((x, j) => x.classList.toggle('on', j === i)); };
      facBtns.push(b);
      facBox.appendChild(b);
    });

    const picked = [];
    const info = document.getElementById('mkSkills');
    const refresh = () => {
      info.textContent = picked.length === 0 ? '还没选技能' : '已选：' + picked.map(x => x.name).join('、');
    };

    document.getElementById('mkAdd').onclick = () => this.pickSkill(picked, refresh);

    document.getElementById('mkSave').onclick = () => {
      const name = (document.getElementById('mkName').value || '').trim();
      if (!name) { this.toast('请先填角色名', true); return; }
      let hp = parseInt(document.getElementById('mkHp').value, 10);
      if (!hp || hp < 1) hp = 1;
      const title = (document.getElementById('mkTitle').value || '').trim();
      const ids = picked.map(c => c.name);
      const g = new General(name, facs[selFac][0], hp, title, ids, picked.slice(), '');
      General.register(g);
      const i = this.custom.findIndex(x => x.name === name);
      if (i >= 0) this.custom[i] = g; else this.custom.push(g);
      this.saveCustom();
      this.renderHome();
      this.toast('已保存：' + name, true);
    };

    document.getElementById('mkBack').onclick = () => this.renderHome();
  },

  pickSkill(picked, refresh) {
    const right = document.getElementById('homeRight');
    // 收集所有武将的技能（含自制）
    const map = new Map();
    for (const g of General.all()) {
      for (const id of g.skills) {
        const nm = General.skillName(id);
        if (!map.has(nm)) map.set(nm, { name: nm, id: id, desc: General.skillDesc(id) || '' });
      }
      for (const cs of g.customs) {
        if (!map.has(cs.name)) map.set(cs.name, { name: cs.name, id: cs.name, desc: cs.desc || '', cs: cs });
      }
    }
    const names = [];
    for (const [nm, v] of map) {
      if (picked.some(x => x.name === nm)) continue;
      names.push(v);
    }
    right.innerHTML = '<div class="panel-title">选择技能</div>' +
      '<div class="panel-sub">共 ' + names.length + ' 项，点一下加入</div><div id="skList"></div>';
    const list = document.getElementById('skList');
    for (const v of names) {
      const el = document.createElement('div');
      el.className = 'list-item';
      el.innerHTML = '<span>【' + v.name + '】</span>' +
        '<span style="color:#7E7A73;font-size:11px">' + (v.desc || '').substring(0, 18) + '</span>';
      el.onclick = () => {
        const cs = v.cs || new CustomSkill({
          name: v.name, trigger: 'active', desc: v.desc,
          effects: [{ act: 'draw', n: 1 }]
        });
        picked.push(cs);
        refresh();
        this.pickSkill(picked, refresh);
      };
      list.appendChild(el);
    }
    const back = document.createElement('button');
    back.className = 'btn sm';
    back.style.marginTop = '12px';
    back.style.width = '100%';
    back.textContent = '返回制作';
    back.onclick = () => this.showMaker();
    right.appendChild(back);
  },

  showSettings() {
    this.modal('设置',
      '· 角色数据保存在浏览器本地\n' +
      '· 可随时导入导出角色文件\n' +
      '· 联机不需要服务器：\n' +
      '  同设备用房间号，跨设备用连接码（点对点直连）',
      [
        { t: '重置内置角色', fn: () => { this.resetBuiltin(); } },
        { t: '关闭' }
      ]);
  },

  resetBuiltin() {
    for (const n of ['羂索', '野薙丹·饭月', '秤金次', '乙骨憂太', '神机·万枢', '张芝']) {
      General.unregister(n);
    }
    this.custom = this.custom.filter(g =>
      ['羂索', '野薙丹·饭月', '秤金次', '乙骨憂太', '神机·万枢', '张芝'].indexOf(g.name) < 0);
    this.saveCustom();
    this.renderHome();
    this.toast('内置角色已重置', true);
  }
};

/** 引擎为了等界面作答，用异常中断流程 */
class NeedUI extends Error {
  constructor(ask) { super('need ui'); this.ask = ask; }
}

let AI_DELAY = 450;

window.addEventListener('DOMContentLoaded', () => App.init());
