/* ============================================================
   三国杀 网页版 —— 角色 / 技能
   ============================================================ */

const FACTION_CN = { Wei: '魏', Shu: '蜀', Wu: '吴', Qun: '群', God: '神' };
const FACTION_COLOR = {
  Wei: '#7FB8E8', Shu: '#E8A0A0', Wu: '#8FC9A0', Qun: '#B8B2A8', God: '#E8C060'
};

/** 一名角色 */
class Hero {
  constructor(seat) {
    this.seat = seat;
    this.name = '';
    this.general = '';
    this.faction = 'Qun';
    this.hp = 4;
    this.maxHp = 4;
    this.maxBonus = 0;         // 体力上限加成（可用于标记效果）
    this.hand = [];
    this.equips = [];
    this.judgeArea = [];       // 判定区（乐不思蜀、闪电等）
    this.role = '';
    this.king = false;
    this.chain = false;        // 铁索连环
    this.marks = {};           // 标记：{名称: 数量}
    this.markCaps = {};        // 标记上限
    this.dead = false;
    this.copiedSkills = [];    // 复制来的技能名
    this.skillLocks = {};      // 技能冷却：{技能名: 剩余回合}
    this.noResponse = 0;       // 攻击无法被响应的回合数
    this.extraTurns = 0;
    this.customs = [];         // 数据驱动技能定义
  }

  alive() { return !this.dead && this.hp > 0; }
  allCards() { return this.hand.concat(this.equips).concat(this.judgeArea); }

  hasMark(n) { return (this.marks[n] || 0) > 0; }
  markOf(n) { return this.marks[n] || 0; }

  addMark(n, v) {
    const cap = this.markCaps[n];
    let now = (this.marks[n] || 0) + v;
    if (cap !== undefined && now > cap) now = cap;
    if (now < 0) now = 0;
    this.marks[n] = now;
  }

  skillLocked(n) { return (this.skillLocks[n] || 0) > 0; }

  /** 技能列表（含类型） */
  skillList() {
    const g = General.byName(this.general);
    return g ? g.skills.slice() : [];
  }
}

/** 武将 */
class General {
  constructor(name, faction, maxHp, title, skills, customs, img) {
    this.name = name;
    this.faction = faction;
    this.maxHp = maxHp;
    this.title = title || '';
    this.skills = skills || [];
    this.customs = customs || [];
    this.img = img || '';
  }

  static ALL = [];

  static register(g) {
    for (let i = 0; i < General.ALL.length; i++) {
      if (General.ALL[i].name === g.name) {
        General.ALL[i] = g;
        return;
      }
    }
    General.ALL.push(g);
  }

  static unregister(name) {
    General.ALL = General.ALL.filter(g => g.name !== name);
  }

  static byName(n) {
    for (const g of General.ALL) if (g.name === n) return g;
    return null;
  }

  static all() { return General.ALL.slice(); }

  /** 内置武将（来自 Java 导出） */
  static loadBuiltin() {
    for (const d of SGS_GENERALS) {
      General.register(new General(d.n, d.f, d.hp, d.t, d.s, [], ''));
    }
    // 内置的原创角色（羂索 / 乙骨 / 野薙丹 / 万枢 / 张芝）
    if (typeof SGS_EXTRA !== 'undefined') {
      for (const d of SGS_EXTRA) {
        const cs = [];
        const ids = [];
        for (const s of (d.skills || [])) {
          if (typeof s === 'string') { ids.push(s); continue; }
          const c = CustomSkill.parse(s);
          if (c) { cs.push(c); ids.push(c.name); }
        }
        General.register(new General(d.name, d.faction, d.hp, d.title, ids, cs, d.img || ''));
      }
    }
  }

  /** 技能中文名 */
  static skillName(id) {
    if (!id) return '';
    if (id.indexOf('custom:') === 0) return id.substring(7);
    const s = SGS_SKILLS[id];
    return s ? s.n : id;
  }

  static skillDesc(id) {
    const s = SGS_SKILLS[id];
    if (s) return s.d;
    return '';
  }

  /** 数据驱动技能定义 */
  customOf(name) {
    for (const c of this.customs) if (c.name === name) return c;
    return null;
  }
}
