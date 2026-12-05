/* ============================================================
   三国杀 网页版 —— 引擎主体
   流程与安卓版 engine2.Engine 对齐：回合开始 → 判定 → 摸牌 → 出牌 → 弃牌 → 结束
   ============================================================ */

class Engine {
  constructor() {
    this.players = [];
    this.deck = new Deck();
    this.discard = [];
    this.turn = 0;
    this.phase = 0;
    this.cur = 0;
    this.over = false;
    this.winner = -1;
    this.events = [];
    this.responder = null;    // (ask)=>void  由界面/AI 填写 answer 后调用 clamp
    this.attacker = null;     // 当前攻击者（用于「不可响应」判定）
    this.running = false;
  }

  /* ---------------- 基础 ---------------- */

  fire(text) {
    this.events.push(text);
    if (this.events.length > 200) this.events.shift();
    if (this.onEvent) this.onEvent(text);
  }

  ask(h, kind, id, title, sub) {
    const a = new Ask(kind, h.seat, id, title, sub);
    return a;
  }

  answer(a) {
    a.answer = -1;
    a.answers = [];
    if (this.responder) this.responder(a);
    a.clamp();
  }

  heroAt(seat) {
    for (const p of this.players) if (p.seat === seat) return p;
    return null;
  }

  alivePlayers() { return this.players.filter(p => p.alive()); }

  /* ---------------- 开局 ---------------- */

  start(heroes) {
    this.players = heroes;
    this.turn = 0;
    this.over = false;
    this.winner = -1;
    this.deck.reset();
    // 每人摸 4 张
    for (const h of heroes) for (let i = 0; i < 4; i++) h.hand.push(this.deck.draw());
    this.cur = 0;
  }

  /** 距离：a 到 b */
  distance(a, b) {
    const n = this.players.length;
    const d = Math.abs(a.seat - b.seat);
    let ring = Math.min(d, n - d);
    // 防守方的 +1 马拉远，进攻方的 -1 马拉近
    for (const c of b.equips) if (isDefensiveHorse(c.kind)) ring++;
    for (const c of a.equips) if (isOffensiveHorse(c.kind)) ring--;
    return Math.max(1, ring);
  }

  attackRange(h) {
    let n = 1;
    for (const c of h.equips) if (isWeapon(c.kind)) n = weaponRange(c.kind);
    return n;
  }

  hasArmor(h, kind) {
    for (const c of h.equips) if (c.kind === kind) return true;
    return false;
  }

  /* ---------------- 摸牌 ---------------- */

  drawCards(h, n) {
    for (let i = 0; i < n; i++) {
      if (this.deck.size() === 0) {
        this.deck.cards = this.discard.splice(0);
        this.deck.shuffle();
        this.fire('牌堆洗牌');
      }
      const c = this.deck.draw();
      if (c) h.hand.push(c);
    }
  }

  /* ---------------- 标记规则 ---------------- */

  /** 角色文件里声明的标记效果 */
  markBonus(h, effect) {
    let n = 0;
    const g = General.byName(h.general);
    if (!g) return 0;
    for (const cs of g.customs) {
      if (!cs.marks) continue;
      for (const m of cs.marks) {
        if (m.effect === effect && (h.marks[m.name] || 0) >= m.atLeast) n++;
      }
    }
    // 复制来的技能也生效
    for (const nm of h.copiedSkills) {
      const cs2 = this.findCustomByName(nm);
      if (!cs2 || !cs2.marks) continue;
      for (const m of cs2.marks) {
        if (m.effect === effect && (h.marks[m.name] || 0) >= m.atLeast) n++;
      }
    }
    return n;
  }

  findCustomByName(name) {
    for (const g of General.all()) {
      for (const cs of g.customs) if (cs.name === name) return cs;
    }
    return null;
  }

  /* ---------------- 询问辅助 ---------------- */

  pickSeats(me, id, title, cands, min, max) {
    if (!cands || cands.length === 0) return [];
    const a = this.ask(me, KIND_SEATS, id, title, '');
    a.seats = cands.slice();
    a.min = min;
    a.max = max;
    a.cancelable = (min === 0);
    this.answer(a);
    // 统一成座位号
    const out = [];
    for (const v of a.answers) {
      let seat = -1;
      if (cands.indexOf(v) >= 0) seat = v;
      else if (v >= 0 && v < cands.length) seat = cands[v];
      if (seat >= 0 && out.indexOf(seat) < 0) out.push(seat);
    }
    return out;
  }

  pickCards(me, id, title, cards, min, max, cancelable) {
    if (!cards || cards.length === 0) return [];
    const a = this.ask(me, KIND_CARDS, id, title, '');
    a.cards = cards.slice();
    a.min = min;
    a.max = max;
    a.cancelable = cancelable;
    this.answer(a);
    return a.answers.slice();
  }

  yesNo(h, id, title) {
    const a = this.ask(h, KIND_YESNO, id, title, '');
    a.cancelable = true;
    this.answer(a);
    return a.answer === 0;
  }

  pickEquipSlot(me, title) {
    const a = this.ask(me, KIND_OPTION, 'equipSlot', title, '');
    a.opts = ['武器', '防具', '-1马', '+1马'];
    a.min = 1;
    a.max = 1;
    a.cancelable = true;
    this.answer(a);
    return a.answer;
  }

  /** 判定 */
  judge(h, why) {
    if (this.deck.size() === 0) {
      this.deck.cards = this.discard.splice(0);
      this.deck.shuffle();
    }
    const c = this.deck.draw();
    if (!c) return null;
    this.discard.push(c);
    this.fire('【判定】' + h.name + ' ' + why + ' → ' + c.label());
    return c;
  }
}
