/* ============================================================
   三国杀 网页版 —— 出牌与战斗（Generator 版）
   所有可能询问玩家的地方都用 yield 暂停
   ============================================================ */

Object.assign(Engine.prototype, {

  /** 使用一张牌 */
  *useCardGen(me, c) {
    const k = c.kind;
    if (isSlash(k)) { yield* this.useSlashGen(me, c); return; }
    if (k === C_DODGE) return;
    if (k === C_PEACH) { this.heal(me, me, 1); return; }
    if (k === C_WINE) return;
    if (k === C_DUEL) { yield* this.useDuelGen(me, c); return; }
    if (k === C_DISMANTLE) { yield* this.useDismantleGen(me, c, false); return; }
    if (k === C_SNATCH) { yield* this.useDismantleGen(me, c, true); return; }
    if (k === C_BARBARIANS) { yield* this.useBarbariansGen(me, c); return; }
    if (k === C_ARCHERS) { yield* this.useArchersGen(me, c); return; }
    if (k === C_PEACH_GARDEN) {
      this.fire(me.name + ' 使用【桃园结义】');
      for (const o of this.players) if (o.alive()) this.heal(me, o, 1);
      return;
    }
    if (k === C_HARVEST) {
      this.fire(me.name + ' 使用【五谷丰登】');
      for (const o of this.players) if (o.alive()) this.drawCards(o, 1);
      return;
    }
    if (k === C_DUEL_GATHER) {
      this.drawCards(me, 2);
      this.fire(me.name + ' 使用【无中生有】摸两张牌');
      return;
    }
    if (k === C_BORROW_SWORD) { yield* this.useBorrowGen(me, c); return; }
    if (k === C_IRON_CHAIN) { yield* this.useChainGen(me, c); return; }
    if (k === C_LIGHTNING || k === C_INDULGENCE || k === C_SUPPLY_SHORTAGE) {
      yield* this.useDelayedGen(me, c);
      return;
    }
    if (isEquip(k)) { this.equipCard(me, c); return; }
    // 其它锦囊：简单摸牌效果，避免卡死
    this.fire(me.name + ' 使用了【' + c.name() + '】');
  },

  /* ---- 杀 ---- */
  *useSlashGen(me, c) {
    const cands = [];
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      if (this.distance(me, o) <= this.attackRange(me)) cands.push(o.seat);
    }
    if (cands.length === 0) return;
    const a = this.makeSeatAsk(me, 'slash', '选择【杀】的目标', cands, 1, 1);
    yield a;
    const seat = this.seatFromAsk(a);
    if (seat < 0) return;
    const tgt = this.heroAt(seat);
    me._slashUsed = (me._slashUsed || 0) + 1;
    this.fire(me.name + ' 对 ' + tgt.name + ' 使用【' + c.name() + '】');

    // 铁骑
    let noDodge = false;
    if (hasSkill(me, 'tieqi')) {
      const y = this.makeYesNoAsk(me, 'tieqi', '是否发动【铁骑】？');
      yield y;
      if (y.answer === 0) {
        const j = this.judge(me, '铁骑');
        noDodge = j && j.red();
        this.fire(me.name + (noDodge ? ' 铁骑成功，此杀不可闪避' : ' 铁骑失败'));
      }
    }

    if (!noDodge) {
      const save = this.attacker;
      this.attacker = me;
      const dodged = yield* this.askDodgeGen(tgt, c);
      this.attacker = save;
      if (dodged) { this.fire(tgt.name + ' 打出【闪】抵消了杀'); return; }
    }
    yield* this.damageGen(me, tgt, 1, c, 0);
  },

  /** 问闪：八卦阵 → 手牌闪 → 倾国 */
  *askDodgeGen(tgt, slash) {
    if (this.attacker && this.attacker.noResponse > 0) {
      this.fire(this.attacker.name + ' 的攻击无法响应');
      return false;
    }
    // 八卦阵
    if (this.hasArmor(tgt, K.EIGHT_DIAGRAM)) {
      const y = this.makeYesNoAsk(tgt, 'bagua', '是否发动【八卦阵】？');
      yield y;
      if (y.answer === 0) {
        const j = this.judge(tgt, '八卦阵');
        if (j && j.red()) {
          this.fire(tgt.name + ' 的【八卦阵】判定为红色，视为打出【闪】');
          return true;
        }
        this.fire(tgt.name + ' 的【八卦阵】判定失败');
      }
    }
    // 手里有闪
    const di = tgt.hand.findIndex(x => x.isDodge());
    if (di >= 0) {
      const a = this.makeCardAsk(tgt, 'dodge', '是否打出【闪】？', [tgt.hand[di]], 1, 1, true);
      yield a;
      if (a.answers.length > 0) {
        this.discard.push(tgt.hand.splice(di, 1)[0]);
        return true;
      }
    }
    // 倾国：黑牌当闪
    if (hasSkill(tgt, 'qingguo')) {
      const bi = tgt.hand.findIndex(x => x.black());
      if (bi >= 0) {
        this.discard.push(tgt.hand.splice(bi, 1)[0]);
        this.fire(tgt.name + ' 发动【倾国】以黑色牌当【闪】');
        return true;
      }
    }
    return false;
  },

  /* ---- 决斗 ---- */
  *useDuelGen(me, c) {
    const cands = [];
    for (const o of this.players) if (o.seat !== me.seat && o.alive()) cands.push(o.seat);
    if (!cands.length) return;
    const a = this.makeSeatAsk(me, 'duel', '选择【决斗】的目标', cands, 1, 1);
    yield a;
    const seat = this.seatFromAsk(a);
    if (seat < 0) return;
    const tgt = this.heroAt(seat);
    this.fire(me.name + ' 对 ' + tgt.name + ' 使用【决斗】');

    let cur = tgt, other = me;
    for (let g = 0; g < 20; g++) {
      const si = cur.hand.findIndex(x => x.isSlash());
      let played = false;
      if (si >= 0) {
        const p = this.makeCardAsk(cur, 'duelSlash', '是否打出【杀】？', [cur.hand[si]], 1, 1, true);
        yield p;
        if (p.answers.length > 0) {
          this.discard.push(cur.hand.splice(si, 1)[0]);
          this.fire(cur.name + ' 打出【杀】');
          played = true;
        }
      }
      if (!played) { yield* this.damageGen(other, cur, 1, c, 0); return; }
      const t = cur; cur = other; other = t;
    }
  },

  /* ---- 拆牌 / 顺手 ---- */
  *useDismantleGen(me, c, steal) {
    const cands = [];
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      if (o.allCards().length === 0) continue;
      if (steal && this.distance(me, o) > 1) continue;
      cands.push(o.seat);
    }
    if (!cands.length) return;
    const a = this.makeSeatAsk(me, steal ? 'snatch' : 'dismantle',
      steal ? '选择【顺手牵羊】目标' : '选择【过河拆桥】目标', cands, 1, 1);
    yield a;
    const seat = this.seatFromAsk(a);
    if (seat < 0) return;
    const tgt = this.heroAt(seat);
    const cs = tgt.allCards();
    if (!cs.length) return;
    const p = this.makeCardAsk(me, 'pick_target_card', '选择 ' + tgt.name + ' 的一张牌', cs, 1, 1, false);
    yield p;
    const card = cs[p.answers.length ? p.answers[0] : 0];
    if (!card) return;
    let arr = tgt.hand, i = arr.indexOf(card);
    if (i < 0) { arr = tgt.equips; i = arr.indexOf(card); }
    if (i < 0) { arr = tgt.judgeArea; i = arr.indexOf(card); }
    if (i >= 0) arr.splice(i, 1);
    if (steal) {
      me.hand.push(card);
      this.fire(me.name + ' 获得 ' + tgt.name + ' 的【' + card.name() + '】');
    } else {
      this.discard.push(card);
      this.fire(me.name + ' 弃置了 ' + tgt.name + ' 的【' + card.name() + '】');
    }
  },

  /* ---- 南蛮 / 万箭 ---- */
  *useBarbariansGen(me, c) {
    this.fire(me.name + ' 使用【南蛮入侵】');
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      const si = o.hand.findIndex(x => x.isSlash());
      let ok = false;
      if (si >= 0) {
        const p = this.makeCardAsk(o, 'barbarian', '是否打出【杀】？', [o.hand[si]], 1, 1, true);
        yield p;
        if (p.answers.length > 0) {
          this.discard.push(o.hand.splice(si, 1)[0]);
          this.fire(o.name + ' 打出【杀】抵挡南蛮');
          ok = true;
        }
      }
      if (!ok) yield* this.damageGen(me, o, 1, c, 0);
    }
  },

  *useArchersGen(me, c) {
    this.fire(me.name + ' 使用【万箭齐发】');
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      const di = o.hand.findIndex(x => x.isDodge());
      let ok = false;
      if (di >= 0) {
        const p = this.makeCardAsk(o, 'archer', '是否打出【闪】？', [o.hand[di]], 1, 1, true);
        yield p;
        if (p.answers.length > 0) {
          this.discard.push(o.hand.splice(di, 1)[0]);
          this.fire(o.name + ' 打出【闪】抵挡万箭');
          ok = true;
        }
      }
      if (!ok) yield* this.damageGen(me, o, 1, c, 0);
    }
  },

  /* ---- 借刀 ---- */
  *useBorrowGen(me, c) {
    const cands = [];
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      if (!o.equips.some(e => isWeapon(e.kind))) continue;
      cands.push(o.seat);
    }
    if (!cands.length) return;
    const a = this.makeSeatAsk(me, 'borrow', '选择【借刀杀人】目标（须有武器）', cands, 1, 1);
    yield a;
    const seat = this.seatFromAsk(a);
    if (seat < 0) return;
    const tgt = this.heroAt(seat);
    const vic = [];
    for (const o of this.players) {
      if (o.seat === tgt.seat || o.seat === me.seat || !o.alive()) continue;
      vic.push(o.seat);
    }
    if (!vic.length) return;
    const v = this.makeSeatAsk(tgt, 'borrowVic', '选择被杀的目标', vic, 1, 1);
    yield v;
    const vs = this.seatFromAsk(v);
    if (vs < 0) return;
    const vt = this.heroAt(vs);
    this.fire(me.name + ' 使用【借刀杀人】，' + tgt.name + ' 须对 ' + vt.name + ' 出【杀】');
    const si = tgt.hand.findIndex(x => x.isSlash());
    if (si < 0) {
      const wi = tgt.equips.findIndex(e => isWeapon(e.kind));
      if (wi >= 0) {
        const w = tgt.equips.splice(wi, 1)[0];
        me.hand.push(w);
        this.fire(tgt.name + ' 交出武器【' + w.name() + '】');
      }
      return;
    }
    this.discard.push(tgt.hand.splice(si, 1)[0]);
    const save = this.attacker;
    this.attacker = tgt;
    const d = yield* this.askDodgeGen(vt, null);
    this.attacker = save;
    if (!d) yield* this.damageGen(tgt, vt, 1, c, 0);
  },

  /* ---- 铁索 ---- */
  *useChainGen(me, c) {
    const cands = this.players.filter(o => o.alive()).map(o => o.seat);
    const a = this.makeSeatAsk(me, 'chain', '选择【铁索连环】目标（可取消）', cands, 0, 2);
    yield a;
    for (const s of a.answers) {
      const o = this.heroAt(s);
      if (!o) continue;
      o.chain = !o.chain;
      this.fire(o.name + (o.chain ? ' 被横置' : ' 解除横置'));
    }
  },

  /* ---- 延时锦囊 ---- */
  *useDelayedGen(me, c) {
    const cands = [];
    for (const o of this.players) {
      if (o.alive() && o.seat !== me.seat) cands.push(o.seat);
    }
    if (!cands.length) return;
    const a = this.makeSeatAsk(me, 'delayed', '选择【' + c.name() + '】的目标', cands, 1, 1);
    yield a;
    const seat = this.seatFromAsk(a);
    if (seat < 0) return;
    this.heroAt(seat).judgeArea.push(c);
    this.fire(me.name + ' 将【' + c.name() + '】置于 ' + this.heroAt(seat).name + ' 的判定区');
  },

  /* ============ 伤害 ============ */
  *damageGen(src, tgt, n, why, type) {
    if (!tgt || !tgt.alive()) return;
    // 藤甲
    if (type === 0 && why && why.isSlash() && this.hasArmor(tgt, K.VINE)) {
      this.fire(tgt.name + ' 的【藤甲】抵消了普通杀');
      return;
    }
    // 仁王盾
    if (why && why.isSlash() && why.black() && this.hasArmor(tgt, K.RENWANG)) {
      this.fire(tgt.name + ' 的【仁王盾】抵消了黑色的杀');
      return;
    }
    // 裸衣增伤
    if (src && src._luoyi && why && why.isSlash()) n = n + 1;
    // 空城减伤
    if (hasSkill(tgt, 'kongcheng') && tgt.hand.length === 0 && tgt.hp > 1) n = Math.max(1, n - 1);
    // 标记减伤
    n = Math.max(1, n - this.markBonus(tgt, 'reduce'));

    tgt.hp -= n;
    this.fire(tgt.name + ' 受到 ' + n + ' 点伤害（剩 ' + tgt.hp + '/' + tgt.maxHp + '）');
    if (src) this.fireCustomTrigger(src, 'after_damage', tgt, n);
    this.fireCustomTrigger(tgt, 'hurt', src, n);
    if (tgt.hp <= 0) yield* this.dyingGen(tgt, src);
  },

  /** 濒死 */
  *dyingGen(h, src) {
    if (h.hp > 0) return;
    // 急救
    if (hasSkill(h, 'jijiu')) {
      let g = 0;
      while (h.hp <= 0 && g++ < 10) {
        const i = h.hand.findIndex(c => c.red());
        if (i < 0) break;
        this.discard.push(h.hand.splice(i, 1)[0]);
        h.hp++;
        this.fire(h.name + ' 发动【急救】以红牌当【桃】，回复到 ' + h.hp);
      }
      if (h.hp > 0) return;
    }
    // 别人救
    for (const o of this.players) {
      if (!o.alive()) continue;
      const i = o.hand.findIndex(c => c.isPeach());
      if (i < 0) continue;
      const y = this.makeYesNoAsk(o, 'save', '是否对 ' + h.name + ' 使用【桃】？');
      yield y;
      if (y.answer !== 0) continue;
      this.discard.push(o.hand.splice(i, 1)[0]);
      h.hp++;
      this.fire(o.name + ' 使用【桃】救回了 ' + h.name);
      if (h.hp > 0) return;
    }
    h.dead = true;
    h.hp = 0;
    this.fire(h.name + ' 阵亡');
    for (const c of h.allCards()) this.discard.push(c);
    h.hand = []; h.equips = []; h.judgeArea = [];
  }
});
