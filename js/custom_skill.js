/* ============================================================
   三国杀 网页版 —— 数据驱动技能定义
   （单独成文件，因为 Hero 加载时就可能用到）
   ============================================================ */

class CustomSkill {
  constructor(o) {
    this.name = o.name || '';
    this.trigger = o.trigger || 'active';
    this.desc = o.desc || '';
    this.cond = o.cond || null;
    this.effects = [];
    this.marks = [];
    this.lockTurns = o.lock || 0;

    for (const e of (o.effects || [])) {
      this.effects.push({
        act: e.act,
        n: e.n === undefined ? 1 : e.n,
        mark: e.mark || null,
        turns: e.turns || 1,
        inner: e.inner || []
      });
    }
    for (const m of (o.marks || [])) {
      this.marks.push({ name: m.name, atLeast: m.atLeast || 1, effect: m.effect });
    }
  }

  static parse(o) {
    try {
      if (typeof o === 'string') o = JSON.parse(o);
      if (!o || !o.name) return null;
      return new CustomSkill(o);
    } catch (e) {
      return null;
    }
  }
}
