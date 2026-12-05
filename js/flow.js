/* ============================================================
   三国杀 网页版 —— 可暂停的引擎驱动
   ============================================================

   问题：原来的 run() 是普通同步循环，界面作答必须打断它（抛异常）。
   打断后再调用 run() 会**从头开始**，玩家的点击全部丢失 ——
   这就是「点了技能/出了牌什么都不发生」的根因。

   解法：把整个回合流程写成 Generator。
     · yield 一个 Ask → 引擎暂停，等界面作答
     · 界面答完 → gen.next() 从**暂停处**继续
   这样玩家的每次选择都能真正生效。
   ============================================================ */

Object.assign(Engine.prototype, {

  /** 启动一局（第一次真正跑流程） */
  startFlow() {
    this.gen = this.flowGenerator();
    this.flowDone = false;
    this.stepFlow();
  },

  /** 推进一步：跑到下一个询问点停下 */
  stepFlow() {
    if (this.flowDone || !this.gen) return;
    let r;
    try {
      r = this.gen.next();
    } catch (e) {
      console.error('引擎异常', e);
      this.flowDone = true;
      return;
    }
    if (r.done) {
      this.flowDone = true;
      this.running = false;
      return;
    }
    // r.value 是引擎 yield 出来的 Ask，交给界面
    this.waiting = r.value;
    if (this.onAsk) this.onAsk(r.value);
  },

  /** 界面作答后调用：把答案填进去，再推进一步 */
  resumeFlow(answer, answers) {
    const w = this.waiting;
    if (!w) return;
    w.answer = answer;
    w.answers = answers ? answers.slice() : [];
    w.clamp();
    this.waiting = null;
    this.stepFlow();
  },

  /* ============ 主流程（Generator） ============ */
  *flowGenerator() {
    this.running = true;
    let guard = 0;
    while (!this.over && guard++ < 5000) {
      const h = this.players[this.cur % this.players.length];
      if (!h.alive()) { this.nextTurn(); continue; }
      yield* this.takeTurnGen(h);
      if (this.checkWinner()) break;
      this.nextTurn();
    }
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
    this.running = false;
  },

  /* ============ 一个回合（Generator） ============ */
  *takeTurnGen(h) {
    // 冷却递减
    for (const k in h.skillLocks) {
      if (h.skillLocks[k] > 0) h.skillLocks[k]--;
    }
    if (h.noResponse > 0) h.noResponse--;
    h._slashUsed = 0;
    h._luoyi = false;
    h._yingziDone = false;

    this.fire('—— ' + h.name + ' 的回合 ——');

    // 回合开始
    this.fireCustomTrigger(h, 'turn_start');

    // 判定阶段
    this.phase = 1;
    yield* this.judgePhaseGen(h);

    // 摸牌阶段
    this.phase = 2;
    let n = 2 + this.markDrawBonus(h);
    if (hasSkill(h, 'yingzi') && !h._yingziDone) {
      h._yingziDone = true;
      n++;
      this.fire(h.name + ' 发动【英姿】多摸一张');
    }
    this.drawCards(h, n);

    // 出牌阶段
    this.phase = 3;
    yield* this.playPhaseGen(h);

    // 弃牌阶段
    this.phase = 4;
    yield* this.discardPhaseGen(h);

    // 结束阶段
    this.phase = 5;
    this.fireCustomTrigger(h, 'turn_end');
    this.phase = 0;
  },

  *judgePhaseGen(h) {
    for (let i = h.judgeArea.length - 1; i >= 0; i--) {
      const jc = h.judgeArea[i];
      h.judgeArea.splice(i, 1);
      this.discard.push(jc);
      if (jc.kind === C_INDULGENCE) {
        const r = this.judge(h, '乐不思蜀');
        if (r && !r.red()) {
          this.fire(h.name + ' 被【乐不思蜀】跳过出牌阶段');
          yield* this.skipPlayGen(h);
          return;
        }
      }
    }
  },

  *skipPlayGen(h) {
    this.phase = 4;
    yield* this.discardPhaseGen(h);
    this.phase = 5;
    this.fireCustomTrigger(h, 'turn_end');
    this.phase = 0;
  },

  /* ============ 出牌阶段（Generator） ============ */
  *playPhaseGen(h) {
    let guard = 0;
    while (guard++ < 80) {
      const a = this.buildActionAsk(h);
      yield a;                        // ← 暂停，等界面点

      if (a.answer < 0) break;
      const label = a.labels[a.answer];
      if (!label || label === '结束出牌') break;

      yield* this.doActionGen(h, label);
      if (this.checkWinner()) return;
    }
  },

  /** 执行一个动作（Generator，因为它内部可能会问玩家） */
  *doActionGen(h, label) {
    // 原版主动技能：〔技能名〕
    if (label.charAt(0) === '〔') {
      const nm = label.substring(1, label.length - 1);
      const bt = this._builtinActive || [];
      for (const s of bt) {
        if (s.name === nm) {
          this.fire(h.name + ' 发动【' + nm + '】');
          yield* this.runImplGen(h, s.impl);
          return;
        }
      }
      return;
    }

    // 自制技能：【技能名】
    if (label.charAt(0) === '【') {
      const nm = label.substring(1, label.length - 1);
      const cs = this.findCustomByName(nm);
      if (cs) {
        yield* this.runCustomSkillGen(h, cs);
      }
      return;
    }

    // 出牌
    const idx = h.hand.findIndex(c => c.label() === label);
    if (idx < 0) return;
    const card = h.hand[idx];

    // 武圣：红牌当杀
    if (!card.isSlash() && hasSkill(h, 'wusheng') && card.red() && this.hasSlashTarget(h)) {
      h.hand.splice(idx, 1);
      this.discard.push(card);
      const v = new Card(card.id, card.suit, card.rank, K.SLASH);
      v.virtual = true;
      yield* this.useSlashGen(h, v);
      return;
    }

    h.hand.splice(idx, 1);
    this.discard.push(card);
    yield* this.useCardGen(h, card);
  },

  /** 跑一个原版技能的实现（可能内含询问） */
  *runImplGen(h, impl) {
    if (!impl || !impl.run) return;
    const r = impl.run(this, h);
    if (r && typeof r.next === 'function') {
      // 如果实现本身是 Generator，逐个推进
      let x = r.next();
      while (!x.done) {
        yield x.value;
        x = r.next();
      }
    }
  },

  /** 发动自制技能（可能先选目标） */
  *runCustomSkillGen(h, cs) {
    if (this.skillNeedsTarget(cs)) {
      const cands = [];
      for (const o of this.players) {
        if (o.alive() && o.seat !== h.seat) cands.push(o.seat);
      }
      if (cands.length === 0) return;
      const a = this.makeSeatAsk(h, cs.name, '【' + cs.name + '】选择目标', cands, 1, 1);
      yield a;
      const seat = this.seatFromAsk(a);
      if (seat < 0) return;
      this.fire(h.name + ' 发动【' + cs.name + '】');
      yield* this.applyEffectsGen(h, cs.effects, this.heroAt(seat));
    } else {
      this.fire(h.name + ' 发动【' + cs.name + '】');
      yield* this.applyEffectsGen(h, cs.effects, null);
    }
    if (cs.lockTurns > 0) h.skillLocks[cs.name] = cs.lockTurns;
  },

  /** 逐个执行效果（可能含选牌询问） */
  *applyEffectsGen(me, effects, tgt) {
    for (const e of effects) {
      yield* this.applyEffectGen(me, e, tgt);
    }
  },

  *applyEffectGen(me, e, tgt) {
    switch (e.act) {
      case 'draw': this.drawCards(me, e.n); return;
      case 'heal': this.heal(me, tgt || me, e.n); return;
      case 'lose':
        me.hp -= e.n;
        this.fire(me.name + ' 失去 ' + e.n + ' 点体力');
        if (me.hp <= 0) yield* this.dyingGen(me, null);
        return;
      case 'damage': if (tgt) yield* this.damageGen(me, tgt, e.n, null, 0); return;
      case 'damageAll':
        for (const o of this.players) {
          if (o.seat !== me.seat && o.alive()) yield* this.damageGen(me, o, e.n, null, 0);
        }
        return;
      case 'discardSelf': {
        if (me.hand.length === 0) return;
        const a = this.makeCardAsk(me, 'discardSelf', '请弃置一张手牌', me.hand.slice(), 1, 1, true);
        yield a;
        if (a.answers.length === 0) return;
        this.discard.push(me.hand.splice(a.answers[0], 1)[0]);
        return;
      }
      case 'discard': {
        if (!tgt || tgt.hand.length === 0) return;
        const a = this.makeCardAsk(tgt, 'discard', '请弃置一张手牌', tgt.hand.slice(), 1, 1, false);
        yield a;
        const i = a.answers.length ? a.answers[0] : 0;
        this.discard.push(tgt.hand.splice(i, 1)[0]);
        return;
      }
      case 'gain': {
        if (!tgt || tgt.hand.length === 0) return;
        me.hand.push(tgt.hand.splice(0, 1)[0]);
        return;
      }
      case 'addMark': if (e.mark) me.addMark(e.mark, e.n); return;
      case 'useMark': if (e.mark) me.addMark(e.mark, -e.n); return;
      case 'setMark': if (e.mark) me.marks[e.mark] = e.n; return;
      case 'capMark': if (e.mark) me.markCaps[e.mark] = e.n; return;
      case 'addMaxHp': me.maxBonus += e.n; return;
      case 'healAll':
        for (const o of this.players) if (o.alive()) this.heal(me, o, e.n);
        return;
      case 'copySkill':
        if (tgt) {
          for (const s of tgt.skillList()) {
            const nm = General.skillName(s);
            if (me.copiedSkills.indexOf(nm) < 0) me.copiedSkills.push(nm);
          }
          this.fire(me.name + ' 复制了 ' + tgt.name + ' 的技能');
        }
        return;
      case 'extraTurn': me.extraTurns += e.n; return;
      case 'noResponse': me.noResponse = Math.max(me.noResponse, e.turns); return;
      case 'judge': this.judge(me, me.name); return;
      case 'equipTo': yield* this.skillEquipToGen(me, tgt); return;
      case 'moveEquip': yield* this.skillMoveEquipGen(me, tgt); return;
      case 'destroyEquip': yield* this.skillDestroyEquipGen(me, tgt); return;
      default: return;
    }
  },

  /* ---- 装备区操作（Generator 版） ---- */
  *skillEquipToGen(me, tgt) {
    const t = tgt || me;
    if (me.hand.length === 0) return;
    const ca = this.makeCardAsk(me, 'equipTo', '选择一张手牌作为装备', me.hand.slice(), 1, 1, true);
    yield ca;
    if (ca.answers.length === 0) return;
    const sa = this.makeOptAsk(me, 'equipSlot', '选择要置入的装备种类',
      ['武器', '防具', '-1马', '+1马'], true);
    yield sa;
    if (sa.answer < 0) return;
    const newKind = [70, 90, 110, 113][sa.answer];
    const src = me.hand[ca.answers[0]];
    if (!src) return;
    me.hand.splice(ca.answers[0], 1);
    const v = new Card(src.id, src.suit, src.rank, newKind);
    v.virtual = true;
    const slot = equipSlot(newKind);
    for (let i = t.equips.length - 1; i >= 0; i--) {
      if (equipSlot(t.equips[i].kind) === slot) this.discard.push(t.equips.splice(i, 1)[0]);
    }
    t.equips.push(v);
    this.fire(me.name + ' 将一张手牌当作【' + v.name() + '】置入 ' + t.name + ' 的装备区');
  },

  *skillMoveEquipGen(me, tgt) {
    if (me.equips.length === 0) return;
    const a = this.makeCardAsk(me, 'moveEquip', '选择自己装备区的一张牌', me.equips.slice(), 1, 1, true);
    yield a;
    if (a.answers.length === 0) return;
    const c = me.equips.splice(a.answers[0], 1)[0];
    const t = tgt || me;
    const slot = equipSlot(c.kind);
    for (let i = t.equips.length - 1; i >= 0; i--) {
      if (equipSlot(t.equips[i].kind) === slot) this.discard.push(t.equips.splice(i, 1)[0]);
    }
    t.equips.push(c);
    this.fire(me.name + ' 把【' + c.name() + '】移到 ' + t.name + ' 的装备区');
  },

  *skillDestroyEquipGen(me, tgt) {
    const t = tgt || me;
    if (t.equips.length === 0) return;
    const a = this.makeCardAsk(me, 'destroyEquip', '选择 ' + t.name + ' 装备区的一张牌',
      t.equips.slice(), 1, 1, false);
    yield a;
    const i = a.answers.length ? a.answers[0] : 0;
    const c = t.equips.splice(i, 1)[0];
    this.discard.push(c);
    this.fire(me.name + ' 弃置了 ' + t.name + ' 的【' + c.name() + '】');
  },

  /* ---- 弃牌阶段（Generator） ---- */
  *discardPhaseGen(h) {
    const limit = Math.max(0, h.hp) + this.markBonus(h, 'handLimit');
    while (h.hand.length > limit) {
      const over = h.hand.length - limit;
      const a = this.makeCardAsk(h, 'discard', '请弃置 ' + over + ' 张手牌',
        h.hand.slice(), over, over, false);
      yield a;
      if (a.answers.length === 0) break;
      const picks = a.answers.slice().sort((x, y) => y - x);
      for (const i of picks) {
        if (i >= 0 && i < h.hand.length) this.discard.push(h.hand.splice(i, 1)[0]);
      }
    }
  },

  /* ============ 询问构造函数 ============ */
  makeSeatAsk(h, id, title, cands, min, max) {
    const a = new Ask(KIND_SEATS, h.seat, id, title, '');
    a.seats = cands.slice();
    a.min = min;
    a.max = max;
    a.cancelable = (min === 0);
    return a;
  },

  makeCardAsk(h, id, title, cards, min, max, cancelable) {
    const a = new Ask(KIND_CARDS, h.seat, id, title, '');
    a.cards = cards.slice();
    a.min = min;
    a.max = max;
    a.cancelable = cancelable;
    return a;
  },

  makeOptAsk(h, id, title, opts, cancelable) {
    const a = new Ask(KIND_OPTION, h.seat, id, title, '');
    a.opts = opts.slice();
    a.min = 1;
    a.max = 1;
    a.cancelable = cancelable;
    return a;
  },

  makeYesNoAsk(h, id, title) {
    const a = new Ask(KIND_YESNO, h.seat, id, title, '');
    a.cancelable = true;
    return a;
  },

  /** 从选目标的 Ask 里取出座位号 */
  seatFromAsk(a) {
    if (a.answers.length === 0) return -1;
    const v = a.answers[0];
    if (a.seats.indexOf(v) >= 0) return v;
    if (v >= 0 && v < a.seats.length) return a.seats[v];
    return -1;
  }
});
