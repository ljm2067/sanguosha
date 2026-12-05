/* ============================================================
   三国杀 网页版 —— 牌桌（DOM 版本）
   座位卡用 HTML 元素绘制，和手牌/按钮同一套布局，
   不再用 canvas（canvas 在 flex 容器里的尺寸和层级问题太多）。
   ============================================================ */

const Board = {
  seatsEl: null,
  pileEl: null,
  meEl: null,
  seats: [],

  init() {
    let wrap = document.getElementById('tableLayer');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'tableLayer';
      const game = document.getElementById('game');
      game.insertBefore(wrap, game.firstChild);
    }
    this.wrap = wrap;
    this.seatsEl = document.createElement('div');
    this.seatsEl.id = 'seats';
    wrap.appendChild(this.seatsEl);
  },

  /** 布局座位：其他人一排排居中，自己在左下、牌堆在中下 */
  compute(engine, mySeat) {
    const others = engine.players.filter(p => p.seat !== mySeat);
    return others;
  },

  /** 重绘整张牌桌 */
  draw(engine, mySeat, ui) {
    if (!this.seatsEl) this.init();
    const others = this.compute(engine, mySeat);

    // 座位卡
    this.seatsEl.innerHTML = '';
    for (const h of others) {
      const el = document.createElement('div');
      const sel = ui && ui.isTarget(h.seat);
      el.className = 'seat-card' + (sel ? ' sel' : '') +
        (engine.cur === h.seat && h.alive() ? ' active' : '') +
        (h.alive() ? '' : ' dead');

      // 名字
      const nm = document.createElement('div');
      nm.className = 'sc-name';
      nm.textContent = h.name;
      el.appendChild(nm);

      // 武将
      const gen = document.createElement('div');
      gen.className = 'sc-gen';
      gen.textContent = h.general || '?';
      el.appendChild(gen);

      // 体力
      const hp = document.createElement('div');
      hp.className = 'sc-hp';
      hp.textContent = '♥' + h.hp + '/' + (h.maxHp + h.maxBonus);
      const ratio = h.maxHp > 0 ? h.hp / h.maxHp : 1;
      hp.style.color = ratio <= 0.33 ? '#E07A76' : '#7CFF8A';
      el.appendChild(hp);

      // 手牌数
      const hc = document.createElement('div');
      hc.className = 'sc-hc';
      hc.textContent = '牌' + h.hand.length;
      el.appendChild(hc);

      // 主公
      if (h.king) {
        const k = document.createElement('div');
        k.className = 'sc-king';
        k.textContent = '主';
        el.appendChild(k);
      }

      // 装备
      if (h.equips.length) {
        const eq = document.createElement('div');
        eq.className = 'sc-eq';
        eq.textContent = h.equips.map(e => e.name()).join(' ');
        el.appendChild(eq);
      }

      // 标记（左侧外）
      const marks = Object.keys(h.marks || {}).filter(n => h.marks[n] > 0);
      if (marks.length) {
        const mk = document.createElement('div');
        mk.className = 'sc-marks';
        mk.innerHTML = marks.map(n => '<div>' + n + h.marks[n] + '</div>').join('');
        el.appendChild(mk);
      }

      // 点座位 = 选目标
      el.onclick = () => { if (ui) ui.clickSeat(h.seat); };

      this.seatsEl.appendChild(el);
    }

    // 牌堆 + 自己
    let info = document.getElementById('pileInfo');
    if (!info) {
      info = document.createElement('div');
      info.id = 'pileInfo';
      this.wrap.appendChild(info);
    }
    const me = engine.heroAt(mySeat);
    info.innerHTML =
      '<div class="pile-box"><div class="pile-num">' + engine.deck.size() +
      '</div><div class="pile-lbl">牌堆</div></div>' +
      (me ? '<div class="me-box"><div class="mb-gen">' + (me.general || '') +
        '</div><div class="mb-hp">♥' + me.hp + '/' + (me.maxHp + me.maxBonus) +
        '</div><div class="mb-hc">牌' + me.hand.length + '</div></div>' : '');
  }
};
