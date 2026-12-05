/* ============================================================
   三国杀 网页版 —— 数据驱动技能执行
   角色文件里的 skills 定义（trigger/cond/effects/marks/lock）
   技能数据结构见 custom_skill.js
   ============================================================ */

Object.assign(Engine.prototype, {

  /** 触发某个自定义技能（回合开始/受伤等被动） */
  fireCustomTrigger(h, trigger, other, amount) {
    if (!h.alive()) return;
    const lists = this.skillsOf(h);
    for (const cs of lists) {
      if (cs.trigger !== trigger) continue;
      if (h.skillLocked(cs.name)) continue;
      if (!this.customCondOk(h, cs)) continue;
      this.applySkillEffects(h, cs, other, amount);
    }
  },

  /** 角色拥有的全部数据驱动技能（含复制来的） */
  skillsOf(h) {
    const out = [];
    const g = General.byName(h.general);
    if (g) for (const cs of g.customs) out.push(cs);
    for (const nm of h.copiedSkills) {
      const cs = this.findCustomByName(nm);
      if (cs && out.indexOf(cs) < 0) out.push(cs);
    }
    return out;
  },

  /** 玩家主动发动 */
  runCustomSkill(h, cs) {
    let target = null;
    if (this.skillNeedsTarget(cs)) {
      const cands = [];
      for (const o of this.players) {
        if (!o.alive()) continue;
        if (o.seat === h.seat) continue;
        cands.push(o.seat);
      }
      if (cands.length === 0) return;
      const ts = this.pickSeats(h, cs.name, '【' + cs.name + '】选择目标', cands, 1, 1);
      if (ts.length === 0) return;
      target = this.heroAt(ts[0]);
    }
    this.fire(h.name + ' 发动【' + cs.name + '】');
    this.applySkillEffects(h, cs, target, 0);
    if (cs.lockTurns > 0) h.skillLocks[cs.name] = cs.lockTurns;
  },

  skillNeedsTarget(cs) {
    const need = ['damage', 'discard', 'gain', 'copySkill', 'damageIf',
      'equipTo', 'moveEquip', 'destroyEquip', 'heal'];
    for (const e of cs.effects) {
      if (need.indexOf(e.act) >= 0) return true;
    }
    return false;
  },

  applySkillEffects(h, cs, tgt, amount) {
    for (const e of cs.effects) this.applyEffect(h, e, tgt, amount);
  },

  /** 执行一个效果 */
  applyEffect(me, e, tgt, amount) {
    switch (e.act) {
      case 'draw': this.drawCards(me, e.n); break;
      case 'heal': this.heal(me, tgt || me, e.n); break;
      case 'lose':
        me.hp -= e.n;
        this.fire(me.name + ' 失去 ' + e.n + ' 点体力');
        if (me.hp <= 0) this.dying(me, null);
        break;
      case 'damage': if (tgt) this.damage(me, tgt, e.n, null, 0); break;
      case 'damageAll':
        for (const o of this.players) {
          if (o.seat === me.seat || !o.alive()) continue;
          this.damage(me, o, e.n, null, 0);
        }
        break;
      case 'damageIf': if (tgt) this.damage(me, tgt, e.n, null, 0); break;
      case 'discardSelf': {
        if (me.hand.length === 0) break;
        const p = this.pickCards(me, 'discardSelf', '请弃置一张手牌', me.hand.slice(), 1, 1, true);
        if (p.length) this.discard.push(me.hand.splice(p[0], 1)[0]);
        break;
      }
      case 'discard': {
        if (!tgt || tgt.hand.length === 0) break;
        const p = this.pickCards(tgt, 'discard', '请弃置一张手牌', tgt.hand.slice(), 1, 1, false);
        const i = p.length ? p[0] : 0;
        this.discard.push(tgt.hand.splice(i, 1)[0]);
        break;
      }
      case 'gain': {
        if (!tgt || tgt.hand.length === 0) break;
        me.hand.push(tgt.hand.splice(0, 1)[0]);
        break;
      }
      case 'addMark': if (e.mark) me.addMark(e.mark, e.n); break;
      case 'useMark': if (e.mark) me.addMark(e.mark, -e.n); break;
      case 'setMark': if (e.mark) me.marks[e.mark] = e.n; break;
      case 'capMark': if (e.mark) me.markCaps[e.mark] = e.n; break;
      case 'addMaxHp': me.maxBonus += e.n; break;
      case 'healAll':
        for (const o of this.players) if (o.alive()) this.heal(me, o, e.n);
        break;
      case 'drawIf': this.drawCards(me, e.n); break;
      case 'copySkill':
        if (tgt) {
          for (const s of tgt.skillList()) {
            const nm = General.skillName(s);
            if (me.copiedSkills.indexOf(nm) < 0) me.copiedSkills.push(nm);
          }
          this.fire(me.name + ' 复制了 ' + tgt.name + ' 的技能');
        }
        break;
      case 'copyCard': break;
      case 'extraTurn': me.extraTurns += e.n; break;
      case 'noResponse': me.noResponse = Math.max(me.noResponse, e.turns); break;
      case 'markInfinite': break;
      case 'judge': this.judge(me, me.name); break;
      case 'repeat': break;

      /* ---- 装备区操作 ---- */
      case 'equipTo': this.skillEquipTo(me, tgt); break;
      case 'moveEquip': this.skillMoveEquip(me, tgt); break;
      case 'destroyEquip': this.skillDestroyEquip(me, tgt); break;
    }
  },

  /* ============ 装备区操作 ============ */

  /** 把一张手牌当作任意装备牌，置入某角色的装备区 */
  skillEquipTo(me, tgt) {
    const t = tgt || me;
    if (me.hand.length === 0) return;
    const p = this.pickCards(me, 'equipTo', '选择一张手牌作为装备', me.hand.slice(), 1, 1, true);
    if (p.length === 0) return;
    const slot = this.pickEquipSlot(me, '选择要置入的装备种类');
    if (slot < 0) return;
    const newKind = [70, 90, 110, 113][slot];   // 连弩/八卦阵/赤兔/爪黄飞电
    const src = me.hand[p[0]];
    if (!src) return;
    me.hand.splice(p[0], 1);
    const virtual = new Card(src.id, src.suit, src.rank, newKind);
    virtual.virtual = true;
    const old = equipSlot(newKind);
    for (let i = t.equips.length - 1; i >= 0; i--) {
      if (equipSlot(t.equips[i].kind) === old) {
        this.discard.push(t.equips.splice(i, 1)[0]);
      }
    }
    t.equips.push(virtual);
    this.fire(me.name + ' 将一张手牌当作【' + virtual.name() + '】置入 ' + t.name + ' 的装备区');
  },

  skillMoveEquip(me, tgt) {
    if (me.equips.length === 0) return;
    const p = this.pickCards(me, 'moveEquip', '选择自己装备区的一张牌', me.equips.slice(), 1, 1, true);
    if (p.length === 0) return;
    const c = me.equips.splice(p[0], 1)[0];
    const t = tgt || me;
    const slot = equipSlot(c.kind);
    for (let i = t.equips.length - 1; i >= 0; i--) {
      if (equipSlot(t.equips[i].kind) === slot) this.discard.push(t.equips.splice(i, 1)[0]);
    }
    t.equips.push(c);
    this.fire(me.name + ' 把【' + c.name() + '】移到 ' + t.name + ' 的装备区');
  },

  skillDestroyEquip(me, tgt) {
    const t = tgt || me;
    if (t.equips.length === 0) return;
    const p = this.pickCards(me, 'destroyEquip', '选择 ' + t.name + ' 装备区的一张牌',
      t.equips.slice(), 1, 1, false);
    const i = p.length ? p[0] : 0;
    const c = t.equips.splice(i, 1)[0];
    this.discard.push(c);
    this.fire(me.name + ' 弃置了 ' + t.name + ' 的【' + c.name() + '】');
  }
});
