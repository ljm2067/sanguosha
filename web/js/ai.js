/* ============================================================
   三国杀 网页版 —— 电脑 AI
   ============================================================ */

Object.assign(Engine.prototype, {

  /** 给电脑回答询问 */
  aiAnswer(a) {
    const h = this.heroAt(a.seat);

    if (a.kind === KIND_ACTION) {
      // 能出杀就出杀，能发动技能就发动，否则结束
      for (let i = 0; i < a.labels.length; i++) {
        if (a.labels[i] === '结束出牌') continue;
        if (a.labels[i].charAt(0) === '【') { a.answer = i; return; }
      }
      for (let i = 0; i < a.labels.length; i++) {
        if (/^杀|^火杀|^雷杀/.test(a.labels[i])) { a.answer = i; return; }
      }
      for (let i = 0; i < a.labels.length; i++) {
        if (/^(无中生有|桃园|五谷|决斗|南蛮|万箭|过河|顺手)/.test(a.labels[i])) { a.answer = i; return; }
      }
      for (let i = 0; i < a.labels.length; i++) {
        if (a.labels[i].indexOf('连弩') >= 0 || a.labels[i].indexOf('武器') >= 0) { a.answer = i; return; }
      }
      a.answer = a.labels.length - 1;   // 结束出牌
      return;
    }

    if (a.kind === KIND_SEATS) {
      // 优先选血量最少的敌人
      let best = -1, bestHp = 99;
      for (let i = 0; i < a.seats.length; i++) {
        const o = this.heroAt(a.seats[i]);
        if (!o) continue;
        if (o.hp < bestHp) { bestHp = o.hp; best = a.seats[i]; }
      }
      if (best < 0) best = a.seats[0];
      a.answers = [best];
      a.answer = best;
      return;
    }

    if (a.kind === KIND_CARDS) {
      // 弃牌：优先弃价值低的
      const n = Math.min(a.max, a.cards.length);
      const scored = [];
      for (let i = 0; i < a.cards.length; i++) {
        scored.push({ i: i, v: this.cardValue(a.cards[i]) });
      }
      scored.sort((x, y) => x.v - y.v);
      const out = [];
      for (let k = 0; k < n; k++) out.push(scored[k].i);
      out.sort((x, y) => x - y);
      a.answers = out;
      a.answer = out.length ? out[0] : -1;
      return;
    }

    if (a.kind === KIND_OPTION) {
      a.answer = 0;
      return;
    }

    // 是/否
    a.answer = 0;
  },

  cardValue(c) {
    if (c.isPeach()) return 10;
    if (c.isDodge()) return 8;
    if (c.isSlash()) return 6;
    if (isEquip(c.kind)) return 5;
    return 4;
  }
});
