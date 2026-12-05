/* ============================================================
   三国杀 网页版 —— 询问对象
   与安卓版 Ask 对应：界面根据 kind/cards/seats/opts 渲染可点项。
   ============================================================ */

const KIND_ACTION = 0;   // 出牌阶段：选一个动作（出牌/技能/结束）
const KIND_CARDS = 1;    // 选牌
const KIND_SEATS = 2;    // 选角色
const KIND_OPTION = 3;   // 选一个文本选项
const KIND_YESNO = 4;    // 是/否

class Ask {
  constructor(kind, seat, id, title, sub) {
    this.kind = kind;
    this.seat = seat;
    this.id = id || '';
    this.title = title || '';
    this.sub = sub || '';
    this.min = 1;
    this.max = 1;
    this.cancelable = false;
    this.opts = [];       // 文本选项
    this.cards = [];      // 可选牌
    this.seats = [];      // 可选座位
    this.labels = [];     // 出牌阶段动作名
    this.act = false;     // 是否是出牌阶段动作询问
    this.answer = -1;
    this.answers = [];
  }

  /** 规整回答（与安卓 Ask.clamp 一致） */
  clamp() {
    if (this.kind === KIND_CARDS) {
      const n = this.cards.length;
      if (this.cancelable && this.answer < 0 && this.answers.length === 0) {
        this.answer = -1;
        this.answers = [];
        return;
      }
      const ok = [];
      for (const i of this.answers) {
        if (typeof i === 'number' && i >= 0 && i < n && ok.indexOf(i) < 0) ok.push(i);
      }
      if (!this.cancelable) {
        for (let i = 0; i < n && ok.length < this.min; i++) if (ok.indexOf(i) < 0) ok.push(i);
      }
      if (ok.length > this.max) ok.length = this.max;
      if (ok.length === 0 && !this.cancelable && n > 0) ok.push(0);
      this.answers = ok;
      this.answer = ok.length ? ok[0] : -1;
      return;
    }
    if (this.kind === KIND_SEATS) {
      const n = this.seats.length;
      if (this.cancelable && this.answer < 0 && this.answers.length === 0) {
        this.answer = -1;
        this.answers = [];
        return;
      }
      // 回答可能是「候选下标」也可能是「座位号」，两种都收
      const ok = [];
      const used = {};
      for (const v of this.answers) {
        if (typeof v !== 'number') continue;
        if (v >= 0 && v < n && !used['i' + v]) {
          used['i' + v] = 1;
          ok.push(v);
        } else if (this.seats.indexOf(v) >= 0 && !used['i' + v]) {
          used['i' + v] = 1;
          ok.push(v);
        }
      }
      if (!this.cancelable) {
        for (let i = 0; i < n && ok.length < this.min; i++) if (!used['i' + i]) ok.push(i);
      }
      if (this.max >= 1 && ok.length > this.max) ok.length = this.max;
      if (ok.length === 0 && !this.cancelable && n > 0) ok.push(this.seats[0]);
      this.answers = ok;
      this.answer = ok.length ? ok[0] : -1;
      return;
    }
    if (this.kind === KIND_OPTION) {
      const n = this.opts.length;
      this.answer = (this.answer < 0) ? -1 : Math.max(0, Math.min(n - 1, this.answer));
      this.answers = [];
      return;
    }
    if (this.kind === KIND_ACTION) {
      this.answer = (this.answer < 0) ? -1 : this.answer;
      this.answers = [];
      return;
    }
    // 是/否：0=发动 1=不发动 -1=跳过
    if (this.answer < 0) this.answer = -1;
    else if (this.answer >= 1) this.answer = 1;
    else this.answer = 0;
    this.answers = [];
  }
}
