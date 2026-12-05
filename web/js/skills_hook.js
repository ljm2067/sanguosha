/* ============================================================
   三国杀 网页版 —— 原版技能接入引擎
   在引擎的关键节点调用技能实现。
   ============================================================ */

/** 触发某类技能 */
Engine.prototype.fireBuiltin = function (h, trigger, other) {
  if (!h || !h.alive()) return false;
  const g = General.byName(h.general);
  if (!g) return false;
  for (const id of g.skills) {
    const impl = skillImpl(id);
    if (!impl || impl.trigger !== trigger || !impl.run) continue;
    const r = impl.run(this, h, other);
    if (r === true) return true;
  }
  return false;
};

/** 该角色当前可用的原版主动技能 */
Engine.prototype.builtinActiveSkills = function (h) {
  const out = [];
  const g = General.byName(h.general);
  if (!g) return out;
  for (const id of g.skills) {
    const impl = skillImpl(id);
    if (!impl || impl.trigger !== 'active') continue;
    if (impl.def && !impl.def(this, h)) continue;
    out.push({ id: id, name: General.skillName(id), impl: impl });
  }
  return out;
};

/* ---- 把原版主动技能塞进出牌阶段的动作列表 ---- */
const _buildActionAsk = Engine.prototype.buildActionAsk;
Engine.prototype.buildActionAsk = function (h) {
  const a = _buildActionAsk.call(this, h);
  const bt = this.builtinActiveSkills(h);
  this._builtinActive = bt;
  for (const s of bt) a.labels.push('〔' + s.name + '〕');
  return a;
};

/* ---- 执行动作时识别原版主动技能 ---- */
const _doAction = Engine.prototype.doAction;
Engine.prototype.doAction = function (h, label) {
  if (label.charAt(0) === '〔') {
    const nm = label.substring(1, label.length - 1);
    const bt = this._builtinActive || [];
    for (const s of bt) {
      if (s.name === nm) {
        s.impl.run(this, h);
        return true;
      }
    }
    return true;
  }
  return _doAction.call(this, h, label);
};

/* ---- 判定阶段：触发「判定」类技能 ---- */
const _judge = Engine.prototype.judge;
Engine.prototype.judge = function (h, why) {
  const c = _judge.call(this, h, why);
  if (c) this.fireBuiltin(h, 'judge');
  return c;
};

/* ---- 受伤后触发 ---- */
const _damage = Engine.prototype.damage;
Engine.prototype.damage = function (src, tgt, n, why, type) {
  if (!tgt || !tgt.alive()) return;
  // 裸衣：伤害 +1
  if (src && src._luoyi && why && why.isSlash()) n = n + 1;
  // 空城：无手牌时伤害 -1
  if (tgt.hp > 1 && hasSkill(tgt, 'kongcheng') && tgt.hand.length === 0) n = Math.max(1, n - 1);
  // 记录这张牌，供奸雄使用
  this._lastDamageCard = why || null;
  const hpBefore = tgt.hp;
  _damage.call(this, src, tgt, n, why, type);
  if (tgt.hp < hpBefore) this.fireBuiltin(tgt, 'hurt', src);
};

/* ---- 濒死时触发急救 ---- */
const _dying = Engine.prototype.dying;
Engine.prototype.dying = function (h, src) {
  if (h.hp > 0) return;
  // 急救：受伤后立刻用红牌当桃自救，一直回到 1 点以上
  if (hasSkill(h, 'jijiu')) {
    let guard = 0;
    while (h.hp <= 0 && guard++ < 10) {
      const i = h.hand.findIndex(c => c.red());
      if (i < 0) break;
      this.discard.push(h.hand.splice(i, 1)[0]);
      h.hp++;
      this.fire(h.name + ' 发动【急救】以红牌当【桃】，回复到 ' + h.hp);
    }
    if (h.hp > 0) return;
  }
  _dying.call(this, h, src);
};

/* ---- 摸牌阶段：英姿 ---- */
const _takeTurn = Engine.prototype.takeTurn;
Engine.prototype.takeTurn = function (h) {
  h._slashUsed = 0;
  h._luoyi = false;
  h._realDrawBonus = 0;
  _takeTurn.call(this, h);
};

/* ---- 摸牌阶段的额外摸牌（英姿/奇才等已由 turn_start 处理） ---- */
const _drawCards = Engine.prototype.drawCards;
Engine.prototype.drawCards = function (h, n) {
  if (h && hasSkill(h, 'yingzi') && this.phase === 2 && !h._yingziDone) {
    h._yingziDone = true;
    n = n + 1;
    this.fire(h.name + ' 发动【英姿】多摸一张');
  }
  _drawCards.call(this, h, n);
};

/* ---- 回合开始时重置英姿标记 ---- */
const _fireCustomTrigger = Engine.prototype.fireCustomTrigger;
Engine.prototype.fireCustomTrigger = function (h, trigger, other, amount) {
  if (trigger === 'turn_start') h._yingziDone = false;
  _fireCustomTrigger.call(this, h, trigger, other, amount);
};

/* ---- 使用锦囊后触发集智 ---- */
const _useCard = Engine.prototype.useCard;
Engine.prototype.useCard = function (me, c) {
  _useCard.call(this, me, c);
  if (c && !c.isSlash() && !c.isEquip() && me && hasSkill(me, 'jizhi')) {
    this.fireBuiltin(me, 'useTrick');
  }
};

/* ---- 需要闪时：倾国/流离 ---- */
const _askDodge = Engine.prototype.askDodge;
Engine.prototype.askDodge = function (tgt, slash) {
  const r = _askDodge.call(this, tgt, slash);
  if (r) return r;
  // 八卦阵等已经试过，这里再试倾国/流离
  return this.fireBuiltin(tgt, 'needDodge');
};

/* ---- 武圣：出牌阶段红色手牌当杀 ---- */
const _canPlay = Engine.prototype.canPlay;
Engine.prototype.canPlay = function (h, c) {
  const r = _canPlay.call(this, h, c);
  if (r) return true;
  // 武圣：红色的非杀手牌可以当杀打出
  if (hasSkill(h, 'wusheng') && c.red() && !c.isSlash()) {
    const used = h._slashUsed || 0;
    const lim = (hasSkill(h, 'paoxiao') ? 99 : 1) + this.markBonus(h, 'slash');
    return used < lim && this.hasSlashTarget(h);
  }
  return false;
};
