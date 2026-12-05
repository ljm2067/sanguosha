/* ============================================================
   三国杀 网页版 —— 锦囊牌效果
   ============================================================ */

Object.assign(Engine.prototype, {

  useDuel(me, c) {
    const cands = [];
    for (const o of this.players) if (o.seat !== me.seat && o.alive()) cands.push(o.seat);
    const ts = this.pickSeats(me, 'duel', '选择【决斗】的目标', cands, 1, 1);
    if (ts.length === 0) return;
    const tgt = this.heroAt(ts[0]);
    this.fire(me.name + ' 对 ' + tgt.name + ' 使用【决斗】');
    let cur = tgt, other = me;
    for (let guard = 0; guard < 20; guard++) {
      // 当前方要出杀
      const idx = cur.hand.findIndex(x => x.isSlash());
      if (idx < 0) { this.damage(other, cur, 1, c, 0); return; }
      const picks = this.pickCards(cur, 'duelSlash', '是否打出【杀】？', [cur.hand[idx]], 1, 1, true);
      if (picks.length === 0) { this.damage(other, cur, 1, c, 0); return; }
      this.discard.push(cur.hand.splice(idx, 1)[0]);
      this.fire(cur.name + ' 打出【杀】');
      const t = cur; cur = other; other = t;
    }
  },

  useDismantle(me, c, steal) {
    const cands = [];
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      if (o.allCards().length === 0) continue;
      if (steal && this.distance(me, o) > 1) continue;
      cands.push(o.seat);
    }
    if (cands.length === 0) return;
    const ts = this.pickSeats(me, steal ? 'snatch' : 'dismantle',
      steal ? '选择【顺手牵羊】目标' : '选择【过河拆桥】目标', cands, 1, 1);
    if (ts.length === 0) return;
    const tgt = this.heroAt(ts[0]);
    const cs = tgt.allCards();
    if (cs.length === 0) return;
    const picks = this.pickCards(me, 'pick_target_card',
      '选择 ' + tgt.name + ' 的一张牌', cs, 1, 1, false);
    let card = cs[picks.length ? picks[0] : 0];
    if (!card) return;
    // 从原来的位置拿掉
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

  useBarbarians(me, c) {
    this.fire(me.name + ' 使用【南蛮入侵】');
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      const idx = o.hand.findIndex(x => x.isSlash());
      if (idx < 0) { this.damage(me, o, 1, c, 0); continue; }
      const p = this.pickCards(o, 'barbarian', '是否打出【杀】？', [o.hand[idx]], 1, 1, true);
      if (p.length === 0) { this.damage(me, o, 1, c, 0); continue; }
      this.discard.push(o.hand.splice(idx, 1)[0]);
      this.fire(o.name + ' 打出【杀】抵挡南蛮');
    }
  },

  useArchers(me, c) {
    this.fire(me.name + ' 使用【万箭齐发】');
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      const idx = o.hand.findIndex(x => x.isDodge());
      if (idx < 0) { this.damage(me, o, 1, c, 0); continue; }
      const p = this.pickCards(o, 'archer', '是否打出【闪】？', [o.hand[idx]], 1, 1, true);
      if (p.length === 0) { this.damage(me, o, 1, c, 0); continue; }
      this.discard.push(o.hand.splice(idx, 1)[0]);
      this.fire(o.name + ' 打出【闪】抵挡万箭');
    }
  },

  useGarden(me, c) {
    this.fire(me.name + ' 使用【桃园结义】');
    for (const o of this.players) if (o.alive()) this.heal(me, o, 1);
  },

  useHarvest(me, c) {
    this.fire(me.name + ' 使用【五谷丰登】');
    for (const o of this.players) if (o.alive()) this.drawCards(o, 1);
  },

  useBorrow(me, c) {
    const cands = [];
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      if (!o.equips.some(e => isWeapon(e.kind))) continue;
      cands.push(o.seat);
    }
    if (cands.length === 0) return;
    const ts = this.pickSeats(me, 'borrow', '选择【借刀杀人】目标（须有武器）', cands, 1, 1);
    if (ts.length === 0) return;
    const tgt = this.heroAt(ts[0]);
    const vic = [];
    for (const o of this.players) {
      if (o.seat === tgt.seat || o.seat === me.seat || !o.alive()) continue;
      vic.push(o.seat);
    }
    if (vic.length === 0) return;
    const v = this.pickSeats(tgt, 'borrowVic', '选择被杀的目标', vic, 1, 1);
    if (v.length === 0) return;
    const vt = this.heroAt(v[0]);
    this.fire(me.name + ' 使用【借刀杀人】，' + tgt.name + ' 须对 ' + vt.name + ' 出【杀】');
    const idx = tgt.hand.findIndex(x => x.isSlash());
    if (idx < 0) {
      // 不交杀就交武器
      const wi = tgt.equips.findIndex(e => isWeapon(e.kind));
      if (wi >= 0) {
        const w = tgt.equips.splice(wi, 1)[0];
        me.hand.push(w);
        this.fire(tgt.name + ' 交出武器【' + w.name() + '】');
      }
      return;
    }
    this.discard.push(tgt.hand.splice(idx, 1)[0]);
    this.attacker = tgt;
    const d = this.askDodge(vt, null);
    this.attacker = null;
    if (!d) this.damage(tgt, vt, 1, c, 0);
  },

  useFireAttack(me, c) {
    const cands = [];
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      if (!o.hand.some(x => x.red())) continue;
      cands.push(o.seat);
    }
    if (cands.length === 0) return;
    const ts = this.pickSeats(me, 'fireAttack', '选择【火攻】的目标', cands, 1, 1);
    if (ts.length === 0) return;
    const tgt = this.heroAt(ts[0]);
    this.fire(me.name + ' 对 ' + tgt.name + ' 使用【火攻】');
    const reds = tgt.hand.filter(x => x.red());
    if (reds.length) this.pickCards(tgt, 'fireShow', tgt.name + ' 展示一张红色手牌', reds, 1, 1, false);
    if (me.hand.some(x => x.suit === tgt.hand[0]?.suit)) {
      this.damage(me, tgt, 1, c, 2);
    }
  },

  useIronChain(me, c) {
    const cands = this.players.filter(o => o.alive()).map(o => o.seat);
    const ts = this.pickSeats(me, 'chain', '选择【铁索连环】目标（可取消）', cands, 0, 2);
    for (const s of ts) {
      const o = this.heroAt(s);
      o.chain = !o.chain;
      this.fire(o.name + (o.chain ? ' 被横置' : ' 解除横置'));
    }
  },

  useDelayed(me, c) {
    const cands = [];
    for (const o of this.players) {
      if (!o.alive()) continue;
      if (o.seat === me.seat) continue;
      cands.push(o.seat);
    }
    if (cands.length === 0) return;
    const ts = this.pickSeats(me, 'delayed', '选择【' + c.name() + '】的目标', cands, 1, 1);
    if (ts.length === 0) return;
    const tgt = this.heroAt(ts[0]);
    tgt.judgeArea.push(c);
    if (c.kind !== C_LIGHTNING) me.hand.push(c);   // 判定牌从手里出，先放进去再挪走（简化处理弃牌）
    const di = me.hand.indexOf(c);
    if (di >= 0) this.discard.push(me.hand.splice(di, 1)[0]);
    this.fire(me.name + ' 将【' + c.name() + '】置于 ' + tgt.name + ' 的判定区');
  }
});
