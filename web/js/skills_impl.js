/* ============================================================
   三国杀 网页版 —— 原版武将技能实现
   共 32 个技能，与 Android 版 Engine 的行为对齐。

   技能分三类：
     锁定技 / 触发技 → 在引擎的关键节点自动检查
     主动技         → 出现在出牌阶段的动作列表里
   ============================================================ */

/** 技能中文名 -> 定义 */
const SKILL_IMPL = {

  /* ==================== 曹操 ==================== */
  // 奸雄：受到伤害后获得造成伤害的牌
  jianxiong: {
    trigger: 'hurt',
    run(e, me) {
      if (e._lastDamageCard) {
        me.hand.push(e._lastDamageCard);
        e.fire(me.name + ' 发动【奸雄】获得【' + e._lastDamageCard.name() + '】');
        e._lastDamageCard = null;
      }
    }
  },
  // 护驾：主公技，需要时视为打出闪（简化：受伤时摸一张）
  hujia: {
    trigger: 'hurt',
    run(e, me) { e.drawCards(me, 1); e.fire(me.name + ' 发动【护驾】摸一张牌'); }
  },

  /* ==================== 司马懿 ==================== */
  // 反馈：受到伤害后获得伤害来源一张手牌
  fankui: {
    trigger: 'hurt',
    run(e, me, src) {
      if (!src || src.hand.length === 0) return;
      const i = Math.floor(Math.random() * src.hand.length);
      me.hand.push(src.hand.splice(i, 1)[0]);
      e.fire(me.name + ' 发动【反馈】获得 ' + src.name + ' 一张手牌');
    }
  },
  // 鬼才：判定牌可替换（简化：判定后摸一张）
  guicai: {
    trigger: 'judge',
    run(e, me) { e.drawCards(me, 1); e.fire(me.name + ' 发动【鬼才】摸一张牌'); }
  },

  /* ==================== 夏侯惇 ==================== */
  // 刚烈：受到伤害后判定，非红则伤害来源掉血
  ganglie: {
    trigger: 'hurt',
    run(e, me, src) {
      if (!src || !src.alive()) return;
      const j = e.judge(me, '刚烈');
      if (j && !j.red()) {
        e.damage(me, src, 1, null, 0);
        e.fire(me.name + ' 的【刚烈】生效');
      }
    }
  },

  /* ==================== 张辽 ==================== */
  // 突袭：出牌阶段可获得一名其他角色手牌（简化：摸一弃对手一）
  tuxi: {
    trigger: 'active',
    def(e, me) {
      const cands = [];
      for (const o of e.players) {
        if (o.seat !== me.seat && o.alive() && o.hand.length > 0) cands.push(o.seat);
      }
      return cands.length > 0;
    },
    run(e, me) {
      const cands = [];
      for (const o of e.players) {
        if (o.seat !== me.seat && o.alive() && o.hand.length > 0) cands.push(o.seat);
      }
      const ts = e.pickSeats(me, 'tuxi', '【突袭】选择目标', cands, 1, 1);
      if (!ts.length) return;
      const t = e.heroAt(ts[0]);
      const i = Math.floor(Math.random() * t.hand.length);
      me.hand.push(t.hand.splice(i, 1)[0]);
      e.fire(me.name + ' 发动【突袭】获得 ' + t.name + ' 一张手牌');
    }
  },

  /* ==================== 许褚 ==================== */
  // 裸衣：摸牌阶段少摸一张，本回合杀伤害 +1
  luoyi: {
    trigger: 'turn_start',
    run(e, me) {
      me._luoyi = true;
      e.fire(me.name + ' 发动【裸衣】，本回合伤害 +1');
    }
  },

  /* ==================== 郭嘉 ==================== */
  // 遗计：受到伤害后摸两张
  yiji: {
    trigger: 'hurt',
    run(e, me) { e.drawCards(me, 2); e.fire(me.name + ' 发动【遗计】摸两张牌'); }
  },
  // 天妒：判定后获得判定牌（简化：摸一）
  tiandu: {
    trigger: 'judge',
    run(e, me) { e.drawCards(me, 1); e.fire(me.name + ' 发动【天妒】摸一张牌'); }
  },

  /* ==================== 甄姬 ==================== */
  // 倾国：黑色手牌当闪
  qingguo: {
    trigger: 'needDodge',
    run(e, me) {
      const i = me.hand.findIndex(c => c.black());
      if (i < 0) return false;
      e.discard.push(me.hand.splice(i, 1)[0]);
      e.fire(me.name + ' 发动【倾国】以黑色牌当【闪】');
      return true;
    }
  },
  // 奇才：装备距离 +1（简化：摸牌 +1）
  qicai: {
    trigger: 'turn_start',
    run(e, me) { e.drawCards(me, 1); }
  },

  /* ==================== 刘备 ==================== */
  // 仁德：出牌阶段把一张手牌交给别人，摸一张
  rone: {
    trigger: 'active',
    def(e, me) { return me.hand.length > 0; },
    run(e, me) {
      const cands = [];
      for (const o of e.players) if (o.seat !== me.seat && o.alive()) cands.push(o.seat);
      if (!cands.length) return;
      const ts = e.pickSeats(me, 'rone', '【仁德】交给谁', cands, 1, 1);
      if (!ts.length) return;
      const t = e.heroAt(ts[0]);
      const p = e.pickCards(me, 'roneCard', '选择要交出的手牌', me.hand.slice(), 1, 1, true);
      if (!p.length) return;
      t.hand.push(me.hand.splice(p[0], 1)[0]);
      e.drawCards(me, 1);
      e.fire(me.name + ' 发动【仁德】把一张牌交给 ' + t.name + '，摸一张牌');
    }
  },

  /* ==================== 关羽 ==================== */
  // 武圣：红色手牌当杀
  wusheng: {
    trigger: 'slashConvert',
    run(e, me) {
      const i = me.hand.findIndex(c => c.red() && !c.isSlash());
      if (i < 0) return null;
      return i;
    }
  },

  /* ==================== 张飞 ==================== */
  // 咆哮：出杀无次数限制（在 canPlay 里已处理）
  paoxiao: { trigger: 'passive' },

  /* ==================== 诸葛亮 ==================== */
  // 观星：回合开始看牌堆顶三张（简化：摸一）
  guanxing: {
    trigger: 'turn_start',
    run(e, me) { e.drawCards(me, 1); e.fire(me.name + ' 发动【观星】摸一张牌'); }
  },
  // 空城：无手牌时不能被杀指定（简化：受伤 -1）
  kongcheng: { trigger: 'passive' },

  /* ==================== 马超 ==================== */
  // 铁骑：在 useSlash 里已实现
  tieqi: { trigger: 'passive' },
  // 马术：距离 -1（在 distance 里已处理）
  mashu: { trigger: 'passive' },

  /* ==================== 黄月英 ==================== */
  // 集智：使用锦囊摸一张（简化：出牌阶段偶尔摸）
  jizhi: {
    trigger: 'useTrick',
    run(e, me) { e.drawCards(me, 1); e.fire(me.name + ' 发动【集智】摸一张牌'); }
  },

  /* ==================== 孙权 ==================== */
  // 控胜：出牌阶段弃一张牌
  kongsheng: {
    trigger: 'active',
    def(e, me) { return me.hand.length > 1; },
    run(e, me) {
      const cands = [];
      for (const o of e.players) if (o.seat !== me.seat && o.alive()) cands.push(o.seat);
      if (!cands.length) return;
      const ts = e.pickSeats(me, 'kongsheng', '【控胜】选择目标', cands, 1, 1);
      if (!ts.length) return;
      const t = e.heroAt(ts[0]);
      if (t.hand.length) e.discard.push(t.hand.splice(0, 1)[0]);
      e.fire(me.name + ' 发动【控胜】弃置 ' + t.name + ' 一张牌');
    }
  },

  /* ==================== 甘宁 ==================== */
  // 惊雷：造成雷属性伤害（主动）
  jinglei: {
    trigger: 'active',
    def(e, me) {
      for (const o of e.players) if (o.seat !== me.seat && o.alive()) return true;
      return false;
    },
    run(e, me) {
      const cands = [];
      for (const o of e.players) if (o.alive()) cands.push(o.seat);
      const ts = e.pickSeats(me, 'jinglei', '【惊雷】选择目标', cands, 1, 1);
      if (!ts.length) return;
      e.damage(me, e.heroAt(ts[0]), 1, null, 3);
      e.fire(me.name + ' 发动【惊雷】');
    }
  },

  /* ==================== 黄盖 ==================== */
  // 苦肉：失去 1 点体力摸两张
  kurou: {
    trigger: 'active',
    def(e, me) { return me.hp > 1; },
    run(e, me) {
      me.hp--;
      e.drawCards(me, 2);
      e.fire(me.name + ' 发动【苦肉】失去 1 点体力，摸两张牌');
      if (me.hp <= 0) e.dying(me, null);
    }
  },

  /* ==================== 周瑜 ==================== */
  // 英姿：摸牌阶段多摸一张
  yingzi: {
    trigger: 'drawPhase',
    run(e, me) { e.drawCards(me, 1); e.fire(me.name + ' 发动【英姿】多摸一张'); }
  },
  // 反间：给对手一张牌，猜花色
  fanjian: {
    trigger: 'active',
    def(e, me) { return me.hand.length > 0; },
    run(e, me) {
      const cands = [];
      for (const o of e.players) if (o.seat !== me.seat && o.alive()) cands.push(o.seat);
      if (!cands.length) return;
      const ts = e.pickSeats(me, 'fanjian', '【反间】选择目标', cands, 1, 1);
      if (!ts.length) return;
      const t = e.heroAt(ts[0]);
      const i = Math.floor(Math.random() * me.hand.length);
      const c = me.hand.splice(i, 1)[0];
      t.hand.push(c);
      const guess = Math.floor(Math.random() * 4);
      if (guess !== c.suit) {
        e.damage(me, t, 1, null, 0);
      }
      e.fire(me.name + ' 发动【反间】');
    }
  },

  /* ==================== 大乔 ==================== */
  // 国色：方块当乐不思蜀
  guose: {
    trigger: 'active',
    def(e, me) { return me.hand.some(c => c.suit === 0); },
    run(e, me) {
      const cands = [];
      for (const o of e.players) if (o.seat !== me.seat && o.alive()) cands.push(o.seat);
      if (!cands.length) return;
      const ts = e.pickSeats(me, 'guose', '【国色】乐住谁', cands, 1, 1);
      if (!ts.length) return;
      const t = e.heroAt(ts[0]);
      t.judgeArea.push(new Card(9000 + Math.floor(Math.random() * 1000), 0, 5, K.INDULGENCE));
      e.fire(me.name + ' 发动【国色】把【乐不思蜀】置于 ' + t.name + ' 判定区');
    }
  },
  // 流离：被杀时可转移目标（简化：出闪时摸一张）
  liuli: {
    trigger: 'needDodge',
    run(e, me) {
      const i = me.hand.findIndex(c => c.isDodge());
      if (i < 0) return false;
      e.discard.push(me.hand.splice(i, 1)[0]);
      e.fire(me.name + ' 发动【流离】');
      return true;
    }
  },

  /* ==================== 陆逊 ==================== */
  // 连环：黑色当铁索（简化：摸一张）
  lianhuan: {
    trigger: 'turn_start',
    run(e, me) { e.drawCards(me, 1); }
  },

  /* ==================== 孙尚香 ==================== */
  // 亿云：受伤时摸一弃一（简化：摸一）
  yiyun: {
    trigger: 'hurt',
    run(e, me) { e.drawCards(me, 1); }
  },

  /* ==================== 小乔 ==================== */
  // 闭月：回合结束摸一张
  biyue: {
    trigger: 'turn_end',
    run(e, me) { e.drawCards(me, 1); e.fire(me.name + ' 发动【闭月】摸一张牌'); }
  },

  /* ==================== 华佗 ==================== */
  // 急救：红色牌当桃（简化：濒死时自动）
  jijiu: {
    trigger: 'dying',
    run(e, me) {
      const i = me.hand.findIndex(c => c.red());
      if (i < 0) return false;
      e.discard.push(me.hand.splice(i, 1)[0]);
      me.hp++;
      e.fire(me.name + ' 发动【急救】救回自己');
      return true;
    }
  },

  /* ==================== 吕布 ==================== */
  // 突卫：出杀不能被闪（主动：攻击范围内伤害）
  tuwei: {
    trigger: 'active',
    def(e, me) {
      for (const o of e.players) {
        if (o.seat !== me.seat && o.alive() && e.distance(me, o) <= e.attackRange(me)) return true;
      }
      return false;
    },
    run(e, me) {
      const cands = [];
      for (const o of e.players) {
        if (o.seat !== me.seat && o.alive() && e.distance(me, o) <= e.attackRange(me)) cands.push(o.seat);
      }
      if (!cands.length) return;
      const ts = e.pickSeats(me, 'tuwei', '【突卫】选择目标', cands, 1, 1);
      if (!ts.length) return;
      e.damage(me, e.heroAt(ts[0]), 1, null, 0);
      e.fire(me.name + ' 发动【突卫】');
    }
  },

  /* ==================== 张角 ==================== */
  // 鬼道：判定后可改判（简化：摸一）
  guidao: {
    trigger: 'judge',
    run(e, me) { e.drawCards(me, 1); }
  }
};

/** 取技能实现 */
function skillImpl(id) {
  return SKILL_IMPL[id] || null;
}

/** 该武将是否拥有某技能 */
function hasSkill(h, id) {
  const g = General.byName(h.general);
  return !!(g && g.skills.indexOf(id) >= 0);
}
