/* ============================================================
   三国杀 网页版 —— 回合流程（Engine 的第二部分）
   ============================================================ */

Object.assign(Engine.prototype, {

  /* ============ 主循环 ============ */
  run() {
    if (this.running) return;
    this.running = true;
    try {
      let guard = 0;
      while (!this.over && guard++ < 20000) {
        const h = this.players[this.cur % this.players.length];
        if (!h.alive()) { this.nextTurn(); continue; }
        this.takeTurn(h);
        if (this.checkWinner()) break;
        this.nextTurn();
      }
      // 跑满还没分出胜负：按血量判个赢家，别停在 -1
      if (!this.over) {
        this.checkWinner();
        if (!this.over) {
          let best = -1, bestHp = -1;
          for (const p of this.players) {
            if (p.alive() && p.hp > bestHp) { bestHp = p.hp; best = p.seat; }
          }
          this.over = true;
          this.winner = best;
        }
      }
    } finally {
      // 关键：等待界面作答时会抛 NeedUI 中断流程，
      // 必须复位 running，否则下一次 step() 会因为 running=true 直接跳过引擎，
      // 表现就是「点完一张牌界面变成无询问、再也动不了」。
      this.running = false;
    }
  },

  nextTurn() {
    this.cur = (this.cur + 1) % this.players.length;
    if (this.cur === 0) this.turn++;
  },

  /**
   * 胜负判定。
   * - 只剩 1 人 → 他赢
   * - 主公死了 → 结束（简化：反贼方赢）
   * - 反贼和内奸全灭 → 主公方赢
   */
  checkWinner() {
    const alive = this.alivePlayers();
    if (alive.length <= 1) {
      this.over = true;
      this.winner = alive.length === 1 ? alive[0].seat : -1;
      return true;
    }
    const king = this.players.find(p => p.king);
    if (king && !king.alive()) {
      this.over = true;
      const rebel = alive.find(p => !p.king);
      this.winner = rebel ? rebel.seat : alive[0].seat;
      return true;
    }
    // 敌人（非主公方）是否还有活人
    const foes = alive.filter(p => !p.king);
    if (foes.length === 0) {
      this.over = true;
      this.winner = king.seat;
      return true;
    }
    return false;
  },

  /* ============ 一个回合 ============ */
  takeTurn(h) {
    // 冷却递减
    for (const k in h.skillLocks) {
      if (h.skillLocks[k] > 0) h.skillLocks[k]--;
    }
    if (h.noResponse > 0) h.noResponse--;

    this.fire('—— ' + h.name + ' 的回合 ——');

    // 回合开始技能
    this.fireCustomTrigger(h, 'turn_start');

    // 判定阶段
    this.phase = 1;
    this.judgePhase(h);

    // 摸牌阶段
    this.phase = 2;
    let n = 2 + this.markDrawBonus(h);
    this.drawCards(h, n);

    // 出牌阶段
    this.phase = 3;
    this.playPhase(h);

    // 弃牌阶段
    this.phase = 4;
    this.discardPhase(h);

    // 结束阶段
    this.phase = 5;
    this.fireCustomTrigger(h, 'turn_end');
    this.phase = 0;
  },

  markDrawBonus(h) { return this.markBonus(h, 'draw'); },

  judgePhase(h) {
    // 简化：只处理乐不思蜀
    for (let i = h.judgeArea.length - 1; i >= 0; i--) {
      const jc = h.judgeArea[i];
      h.judgeArea.splice(i, 1);
      this.discard.push(jc);
      if (jc.kind === C_INDULGENCE) {   // 乐不思蜀
        const r = this.judge(h, '乐不思蜀');
        if (r && !r.red()) {
          this.fire(h.name + ' 被【乐不思蜀】跳过出牌阶段');
          return true;
        }
      }
    }
    return false;
  },

  /* ============ 出牌阶段 ============ */
  playPhase(h) {
    const skip = this.judgePhase(h);
    if (skip) return;
    let guard = 0;
    while (guard++ < 60) {
      const a = this.buildActionAsk(h);
      this.answer(a);
      if (a.answer < 0) break;               // 结束出牌
      const label = a.labels[a.answer];
      if (!label || label === '结束出牌') break;
      if (!this.doAction(h, label)) break;
      if (this.checkWinner()) return;
    }
  },

  /** 出牌阶段的可选动作 */
  buildActionAsk(h) {
    const a = this.ask(h, KIND_ACTION, 'play', '出牌阶段', '');
    a.act = true;
    a.labels = [];

    // 可出的手牌
    for (const c of h.hand) {
      if (!this.canPlay(h, c)) continue;
      a.labels.push(c.label());
    }
    // 主动技能
    const avail = this.activeSkillsFor(h);
    for (const s of avail) a.labels.push('【' + s.name + '】');
    a.labels.push('结束出牌');
    this._actionCtx = { hand: h.hand.slice(), skills: avail };
    return a;
  },

  canPlay(h, c) {
    if (c.kind === C_DODGE) return false;      // 闪不能主动出
    if (isSlash(c.kind)) {
      const used = h._slashUsed || 0;
      const lim = (h.general === '张飞' ? 99 : 1) + this.markBonus(h, 'slash');
      if (used >= lim) return false;
      return this.hasSlashTarget(h);
    }
    if (c.kind === C_PEACH) return h.hp < h.maxHp;   // 桃：只有自己受伤时能自己吃
    return true;
  },

  hasSlashTarget(h) {
    for (const o of this.players) {
      if (o.seat === h.seat || !o.alive()) continue;
      if (this.distance(h, o) <= this.attackRange(h)) return true;
    }
    return false;
  },

  /** 当前可用的主动技能 */
  activeSkillsFor(h) {
    const out = [];
    const g = General.byName(h.general);
    const lists = [];
    if (g) lists.push(...g.customs);
    for (const nm of h.copiedSkills) {
      const cs = this.findCustomByName(nm);
      if (cs) lists.push(cs);
    }
    for (const cs of lists) {
      if (cs.trigger !== 'active') continue;
      if (h.skillLocked(cs.name)) continue;
      if (!this.customCondOk(h, cs)) continue;
      out.push(cs);
    }
    return out;
  },

  customCondOk(h, cs) {
    const c = cs.cond;
    if (!c) return true;
    if (c.mark && h.markOf(c.mark) < (c.atLeast || 0)) return false;
    if (c.hpAtMost !== undefined && h.hp > c.hpAtMost) return false;
    if (c.hpAtLeast !== undefined && h.hp < c.hpAtLeast) return false;
    if (c.handAtMost !== undefined && h.hand.length > c.handAtMost) return false;
    if (c.handAtLeast !== undefined && h.hand.length < c.handAtLeast) return false;
    return true;
  },

  /* ============ 执行一个动作 ============ */
  doAction(h, label) {
    if (label.charAt(0) === '【') {
      const name = label.substring(1, label.length - 1);
      const cs = this.findCustomByName(name);
      if (cs) { this.runCustomSkill(h, cs); return true; }
      return true;
    }
    // 出牌：按标签找手牌
    const idx = h.hand.findIndex(c => c.label() === label);
    if (idx < 0) return true;
    const card = h.hand[idx];
    h.hand.splice(idx, 1);
    this.discard.push(card);
    this.useCard(h, card);
    return true;
  },

  /* ============ 使用一张牌 ============ */
  useCard(me, c) {
    const k = c.kind;
    if (isSlash(k)) { this.useSlash(me, c); return; }
    switch (k) {
      case 4: break;                                    // 闪：不能主动使用
      case 5: this.heal(me, me, 1); break;               // 桃
      case 6: break;                                     // 酒（简化）
      case 7: this.useDuel(me, c); break;                // 决斗
      case 8: this.useDismantle(me, c, false); break;    // 过河拆桥
      case 9: this.useDismantle(me, c, true); break;     // 顺手牵羊
      case 10: this.useBarbarians(me, c); break;         // 南蛮
      case 11: this.useArchers(me, c); break;            // 万箭
      case 12: this.useGarden(me, c); break;             // 桃园
      case 13: this.useHarvest(me, c); break;            // 五谷
      case 14: this.drawCards(me, 2); this.fire(me.name + ' 使用【无中生有】摸两张牌'); break;
      case 15: this.useBorrow(me, c); break;             // 借刀
      case 18: this.useFireAttack(me, c); break;         // 火攻
      case 17: this.useIronChain(me, c); break;          // 铁索
      case 20: this.useDelayed(me, c); break;            // 闪电
      case 21: case 22: this.useDelayed(me, c); break;   // 乐/兵
      default:
        if (isEquip(k)) this.equipCard(me, c);
        break;
    }
  },

  heal(src, tgt, n) {
    tgt.hp = Math.min(tgt.maxHp + tgt.maxBonus, tgt.hp + n);
    this.fire(tgt.name + ' 回复 ' + n + ' 点体力');
  },

  /** 装备（同部位替换） */
  equipCard(h, c) {
    const slot = equipSlot(c.kind);
    for (let i = h.equips.length - 1; i >= 0; i--) {
      if (equipSlot(h.equips[i].kind) === slot) {
        this.discard.push(h.equips[i]);
        h.equips.splice(i, 1);
      }
    }
    h.equips.push(c);
    this.fire(h.name + ' 装备【' + c.name() + '】');
  },

  /* ============ 杀 ============ */
  useSlash(me, c) {
    const cands = [];
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      if (this.distance(me, o) <= this.attackRange(me)) cands.push(o.seat);
    }
    if (cands.length === 0) return;
    const ts = this.pickSeats(me, 'slash', '选择【杀】的目标', cands, 1, 1);
    if (ts.length === 0) return;
    const tgt = this.heroAt(ts[0]);
    me._slashUsed = (me._slashUsed || 0) + 1;
    this.fire(me.name + ' 对 ' + tgt.name + ' 使用【' + c.name() + '】');

    // 铁骑：判定红则不可闪
    let noDodge = false;
    if (me.general === '马超' && this.yesNo(me, 'tieqi', '是否发动【铁骑】？')) {
      const j = this.judge(me, '铁骑');
      noDodge = j && j.red();
      this.fire(me.name + (noDodge ? ' 铁骑成功，此杀不可闪避' : ' 铁骑失败'));
    }

    if (!noDodge) {
      this.attacker = me;
      const dodged = this.askDodge(tgt, c);
      this.attacker = null;
      if (dodged) { this.fire(tgt.name + ' 打出【闪】抵消了杀'); return; }
    }
    this.damage(me, tgt, 1, c, 0);
  },

  askDodge(tgt, slash) {
    // 攻击者不可被响应
    if (this.attacker && this.attacker.noResponse > 0) {
      this.fire(this.attacker.name + ' 的攻击无法响应');
      return false;
    }
    // 八卦阵
    if (this.hasArmor(tgt, K.EIGHT_DIAGRAM) && this.yesNo(tgt, 'bagua', '是否发动【八卦阵】？')) {
      const j = this.judge(tgt, '八卦阵');
      if (j && j.red()) {
        this.fire(tgt.name + ' 的【八卦阵】判定为红色，视为打出【闪】');
        return true;
      }
      this.fire(tgt.name + ' 的【八卦阵】判定失败');
    }
    // 找闪
    const idx = tgt.hand.findIndex(c => c.isDodge());
    if (idx < 0) return false;
    const a = this.pickCards(tgt, 'dodge', '是否打出【闪】？', [tgt.hand[idx]], 1, 1, true);
    if (a.length === 0) return false;
    const ci = tgt.hand.indexOf(tgt.hand[idx]);
    this.discard.push(tgt.hand.splice(ci, 1)[0]);
    return true;
  },

  /* ============ 伤害 ============ */
  damage(src, tgt, n, why, type) {
    if (!tgt.alive()) return;
    // 藤甲：普通杀无效
    if (type === 0 && why && why.isSlash() && this.hasArmor(tgt, K.VINE)) {
      this.fire(tgt.name + ' 的【藤甲】抵消了普通杀');
      return;
    }
    // 仁王盾：黑色杀无效
    if (why && why.isSlash() && why.black() && this.hasArmor(tgt, K.RENWANG)) {
      this.fire(tgt.name + ' 的【仁王盾】抵消了黑色的杀');
      return;
    }
    // 白银狮子
    n = Math.max(1, n - this.markBonus(tgt, 'reduce'));
    tgt.hp -= n;
    this.fire(tgt.name + ' 受到 ' + n + ' 点伤害（剩 ' + tgt.hp + '/' + tgt.maxHp + '）');
    if (src) this.fireCustomTrigger(src, 'after_damage', tgt, n);
    this.fireCustomTrigger(tgt, 'hurt', src, n);
    if (tgt.hp <= 0) this.dying(tgt, src);
  },

  dying(h, src) {
    if (h.hp > 0) return;
    // 有人出桃救
    for (const o of this.players) {
      if (!o.alive()) continue;
      const idx = o.hand.findIndex(c => c.isPeach());
      if (idx < 0) continue;
      const ok = this.yesNo(o, 'save', '是否对 ' + h.name + ' 使用【桃】？');
      if (!ok) continue;
      this.discard.push(o.hand.splice(idx, 1)[0]);
      h.hp++;
      this.fire(o.name + ' 使用【桃】救回了 ' + h.name);
      if (h.hp > 0) return;
    }
    h.dead = true;
    h.hp = 0;
    this.fire(h.name + ' 阵亡');
    for (const c of h.allCards()) this.discard.push(c);
    h.hand = []; h.equips = []; h.judgeArea = [];
  },

  /* ============ 弃牌阶段 ============ */
  discardPhase(h) {
    const limit = Math.max(0, h.hp) + this.markBonus(h, 'handLimit');
    while (h.hand.length > limit) {
      const over = h.hand.length - limit;
      const picks = this.pickCards(h, 'discard', '请弃置 ' + over + ' 张手牌', h.hand.slice(),
        over, over, false);
      if (picks.length === 0) break;
      picks.sort((a, b) => b - a);
      for (const i of picks) {
        if (i >= 0 && i < h.hand.length) this.discard.push(h.hand.splice(i, 1)[0]);
      }
    }
  }
});
