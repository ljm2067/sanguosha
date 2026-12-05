/* ============================================================
   三国杀 网页版 —— 界面交互
   对应安卓版 GameActivity / GameScreen 的 chips + 手牌 + 询问处理
   ============================================================ */

const UI = {
  engine: null,
  mySeat: 0,
  ask: null,
  chosen: [],        // 已选：选牌=下标，选目标=座位号
  pending: null,
  resolveAsk: null,  // Promise 回调

  /* ---------- 询问渲染 ---------- */

  renderAsk(a) {
    this.ask = a;
    this.chosen = [];
    this.render();
  },

  clearAsk() {
    this.ask = null;
    this.chosen = [];
    this.render();
  },

  isTarget(seat) {
    return this.chosen.indexOf(seat) >= 0;
  },

  /* ---------- 渲染 ---------- */

  render() {
    this.renderChips();
    this.renderHand();
    try {
      Board.draw(this.engine, this.mySeat, this);
    } catch (e) {
      console.error('牌桌绘制失败', e);
    }
    this.renderInfo();
  },

  /** 点座位卡 = 在选目标时切换选中 */
  clickSeat(seat) {
    const a = this.ask;
    if (a && a.seats.length > 0 && a.seats.indexOf(seat) >= 0) {
      const p = this.chosen.indexOf(seat);
      if (p >= 0) this.chosen.splice(p, 1);
      else {
        if (this.chosen.length >= a.max) this.chosen = [];
        this.chosen.push(seat);
      }
      this.render();
      return;
    }
    // 不是选目标时：点一下看这个角色的详情
    this.showSeatInfo(seat);
  },

  showSeatInfo(seat) {
    const h = this.engine && this.engine.heroAt(seat);
    if (!h) return;
    const g = General.byName(h.general);
    let body = (h.name || '') + '\n' + (FACTION_CN[h.faction] || '') + ' · ' +
      h.general + ' · ♥' + h.hp + '/' + (h.maxHp + h.maxBonus) + ' · 手牌' + h.hand.length;
    if (h.equips.length) body += '\n装备：' + h.equips.map(e => e.name()).join('、');
    const marks = Object.keys(h.marks || {}).filter(n => h.marks[n] > 0);
    if (marks.length) body += '\n标记：' + marks.map(n => n + h.marks[n]).join('、');
    if (g) {
      body += '\n\n';
      for (const id of g.skills) {
        let d = General.skillDesc(id);
        if (!d) {
          const cs = g.customOf(General.skillName(id));
          if (cs) d = cs.desc;
        }
        body += '【' + General.skillName(id) + '】' + (d || '') + '\n';
      }
    }
    App.modal(h.general || h.name, body, [{ t: '关闭' }]);
  },

  renderInfo() {
    const e = this.engine;
    if (!e) return;
    const me = e.heroAt(this.mySeat);
    const phases = ['', '判定', '摸牌', '出牌', '弃牌', '结束'];
    let txt = '';
    if (me) {
      txt = '我的：' + me.general + ' ♥' + me.hp + '/' + (me.maxHp + me.maxBonus) +
        ' 牌堆' + e.deck.size();
    }
    // 诊断信息：确认绘制链路是否走通
    if (Board.seatsEl) {
      txt += ' | 座位' + Board.seatsEl.children.length + ' 人数' + e.players.length;
    }
    if (this.ask) {
      txt += ' | 询问:' + this.ask.title + '(act=' + this.ask.act +
        ' 牌' + this.ask.cards.length + ' 座位' + this.ask.seats.length +
        ' 选项' + this.ask.opts.length + ')';
    } else {
      txt += ' | 无询问';
    }
    document.getElementById('infoBar').textContent = txt;
    const cur = e.heroAt(e.cur);
    document.getElementById('turnText').textContent =
      cur ? (cur.seat === this.mySeat ? '你的回合' : cur.name + ' 的回合') +
        (e.phase ? ' · ' + phases[e.phase] : '') : '';
  },

  renderChips() {
    const box = document.getElementById('chips');
    box.innerHTML = '';
    const a = this.ask;
    if (!a) return;

    // 出牌阶段：动作列表
    if (a.act) {
      a.labels.forEach((lb, i) => {
        const el = document.createElement('div');
        el.className = 'chip' + (lb.indexOf('结束') >= 0 ? ' warn' : '');
        el.textContent = lb;
        el.onclick = () => { this.submit(i); };
        box.appendChild(el);
      });
      return;
    }

    // 选牌
    if (a.cards.length > 0) {
      if (a.cancelable) box.appendChild(this.mkChip('取消', -2, ''));
      if (a.max > 1) box.appendChild(this.mkChip('清空', -3, ''));
      box.appendChild(this.mkChip('确定', -1, 'key'));
      return;
    }

    // 选目标
    if (a.seats.length > 0) {
      if (a.cancelable) box.appendChild(this.mkChip('取消', -2, ''));
      box.appendChild(this.mkChip('确定', -1, 'key'));
      a.seats.forEach((seat, i) => {
        const h = this.engine.heroAt(seat);
        const nm = h ? (h.name + '（' + h.general + '）') : ('座位' + seat);
        const on = this.chosen.indexOf(seat) >= 0;
        box.appendChild(this.mkChip((on ? '✓' : '') + nm, 100 + i, on ? 'on' : ''));
      });
      return;
    }

    // 选项
    if (a.opts.length > 0) {
      if (a.cancelable) box.appendChild(this.mkChip('取消', -2, ''));
      a.opts.forEach((op, i) => {
        box.appendChild(this.mkChip(op, 100 + i, ''));
      });
      return;
    }
  },

  mkChip(text, val, cls) {
    const el = document.createElement('div');
    el.className = 'chip ' + (cls || '');
    el.textContent = text;
    el.onclick = () => this.onChip(val);
    return el;
  },

  renderHand() {
    const box = document.getElementById('handBar');
    box.innerHTML = '';
    const e = this.engine;
    if (!e) return;
    const me = e.heroAt(this.mySeat);
    if (!me) return;
    const a = this.ask;
    const selectableCards = a && a.cards.length > 0 && !a.act;

    me.hand.forEach((c, i) => {
      const el = document.createElement('div');
      el.className = 'card';
      let usable = false, idx = -1;

      if (selectableCards) {
        idx = a.cards.indexOf(c);
        usable = idx >= 0;
        if (this.chosen.indexOf(idx) >= 0) el.className = 'card on';
      } else if (a && a.act) {
        usable = (a.labels.indexOf(c.label()) >= 0);
      }

      const sc = c.red() ? 'cr' : 'cb';
      el.innerHTML = '<div class="' + sc + '">' + c.suitChar() + c.rankChar() + '</div>' +
        '<div class="cn">' + c.name() + '</div>';

      if (usable) {
        el.onclick = () => {
          if (selectableCards) this.toggleCard(idx);
          else this.pickActionLabel(c.label());
        };
      } else {
        el.style.opacity = '0.42';
        el.style.cursor = 'default';
      }
      box.appendChild(el);
    });
  },

  /* ---------- 交互 ---------- */

  toggleCard(idx) {
    const a = this.ask;
    if (!a) return;
    const p = this.chosen.indexOf(idx);
    if (p >= 0) this.chosen.splice(p, 1);
    else {
      if (this.chosen.length >= a.max) this.chosen = [];
      this.chosen.push(idx);
    }
    this.render();
  },

  pickActionLabel(label) {
    const a = this.ask;
    if (!a || !a.act) return;
    const i = a.labels.indexOf(label);
    if (i >= 0) this.submit(i);
  },

  onChip(val) {
    const a = this.ask;
    if (!a) return;

    if (val === -1) { this.submitConfirm(); return; }
    if (val === -2) { this.submitCancel(); return; }
    if (val === -3) { this.chosen = []; this.render(); return; }

    if (val >= 100) {
      const i = val - 100;
      if (a.act) { this.submit(i); return; }
      // 选目标：转换成座位号
      if (a.seats.length > 0) {
        const seat = a.seats[i];
        const p = this.chosen.indexOf(seat);
        if (p >= 0) this.chosen.splice(p, 1);
        else {
          if (this.chosen.length >= a.max) this.chosen = [];
          this.chosen.push(seat);
        }
        this.render();
        return;
      }
      // 选项：直接提交
      if (a.opts.length > 0) {
        a.answer = i;
        this.finish();
        return;
      }
    }
  },

  submitConfirm() {
    const a = this.ask;
    if (!a) return;
    if (a.seats.length > 0) {
      if (this.chosen.length === 0) return;   // 没选就不提交
      a.answers = this.chosen.slice();
      a.answer = a.answers[0];
      this.finish();
      return;
    }
    if (a.cards.length > 0) {
      if (this.chosen.length < a.min) return;
      a.answers = this.chosen.slice();
      a.answer = a.answers[0];
      this.finish();
      return;
    }
  },

  submitCancel() {
    const a = this.ask;
    if (!a) return;
    a.answer = -1;
    a.answers = [];
    this.finish();
  },

  submit(i) {
    const a = this.ask;
    if (!a) return;
    a.answer = i;
    a.answers = [];
    this.finish();
  },

  finish() {
    const a = this.ask;
    this.ask = null;
    this.chosen = [];
    // 交回给引擎：它会从暂停处继续（Generator 恢复）
    if (typeof this.onAnswer === 'function') {
      this.onAnswer(a);
    } else if (this.resolveAsk) {
      const r = this.resolveAsk;
      this.resolveAsk = null;
      r(a);
    }
  }
};
