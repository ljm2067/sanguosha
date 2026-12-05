/* ---- 武圣：把红色的非杀手牌当【杀】使用 ---- */
const _doActionFinal = Engine.prototype.doAction;
Engine.prototype.doAction = function (h, label) {
  if (label.charAt(0) !== '〔' && label.charAt(0) !== '【') {
    const idx = h.hand.findIndex(c => c.label() === label);
    if (idx >= 0) {
      const card = h.hand[idx];
      if (!card.isSlash() && hasSkill(h, 'wusheng') && card.red() && this.hasSlashTarget(h)) {
        h.hand.splice(idx, 1);
        this.discard.push(card);
        const virtual = new Card(card.id, card.suit, card.rank, K.SLASH);
        virtual.virtual = true;
        this.useSlash(h, virtual);
        return true;
      }
    }
  }
  return _doActionFinal.call(this, h, label);
};
