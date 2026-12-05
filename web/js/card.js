/* ============================================================
   三国杀 网页版 —— 卡牌
   牌种常量与牌名全部来自 Java 导出（sgs_data.js），不手写，
   保证和安卓版完全一致。
   ============================================================ */

const K = SGS_DATA.K;
const NAMES = SGS_DATA.NAMES;

const SUITS = ['♦', '♣', '♥', '♠'];
const RED_SUITS = [0, 2];   // 方块、红桃

/* ---- 真实牌种常量（取自 Java） ---- */
const C_SLASH = K.SLASH, C_FIRE_SLASH = K.FIRE_SLASH, C_THUNDER_SLASH = K.THUNDER_SLASH;
const C_DODGE = K.DODGE, C_PEACH = K.PEACH, C_WINE = K.WINE;
const C_DUEL = K.DUEL, C_DISMANTLE = K.DISMANTLE, C_SNATCH = K.SNATCH;
const C_BARBARIANS = K.BARBARIANS, C_ARCHERS = K.ARCHERS;
const C_PEACH_GARDEN = K.PEACH_GARDEN, K_HARVEST = K.HARVEST;
const C_HARVEST = K.HARVEST, C_DUEL_GATHER = K.DUEL_GATHER;
const C_BORROW_SWORD = K.BORROW_SWORD, C_NULLIFY = K.NULLIFY;
const C_IRON_CHAIN = K.IRON_CHAIN, C_FIRE_ATTACK = K.FIRE_ATTACK;
const C_COLLATERAL = K.COLLATERAL;
const C_LIGHTNING = K.LIGHTNING, C_INDULGENCE = K.INDULGENCE;
const C_SUPPLY_SHORTAGE = K.SUPPLY_SHORTAGE;

/* 装备：武器 70-78，防具 90-93，马 110-115 */
const W_MIN = 70, W_MAX = 78;
const A_MIN = 90, A_MAX = 93;
const H_OFF_MIN = 110, H_OFF_MAX = 112;   // -1 马：赤兔/大宛/的卢
const H_DEF_MIN = 113, H_DEF_MAX = 115;   // +1 马：爪黄飞电/绝影/紫骍

function isSlash(kind) {
  return kind === C_SLASH || kind === C_FIRE_SLASH || kind === C_THUNDER_SLASH;
}
function isWeapon(kind) { return kind >= W_MIN && kind <= W_MAX; }
function isArmor(kind) { return kind >= A_MIN && kind <= A_MAX; }
function isOffensiveHorse(kind) { return kind >= H_OFF_MIN && kind <= H_OFF_MAX; }
function isDefensiveHorse(kind) { return kind >= H_DEF_MIN && kind <= H_DEF_MAX; }
function isHorse(kind) { return isOffensiveHorse(kind) || isDefensiveHorse(kind); }
function isEquip(kind) { return isWeapon(kind) || isArmor(kind) || isHorse(kind); }

/** 装备槽位：0 武器 1 防具 2 进攻马 3 防御马，-1 非装备 */
function equipSlot(kind) {
  if (isWeapon(kind)) return 0;
  if (isArmor(kind)) return 1;
  if (isOffensiveHorse(kind)) return 2;
  if (isDefensiveHorse(kind)) return 3;
  return -1;
}

function weaponRange(kind) {
  switch (kind) {
    case 70: return 1;               // 诸葛连弩
    case 71: case 72: case 73: return 2;
    case 74: case 75: case 76: return 3;
    case 77: return 2;
    case 78: return 4;               // 朱雀羽扇
    default: return 1;
  }
}

/** 牌种 -> 中文名 */
function cardName(kind) {
  const n = NAMES[kind];
  return n || ('未知' + kind);
}

class Card {
  constructor(id, suit, rank, kind) {
    this.id = id;
    this.suit = suit;
    this.rank = rank;
    this.kind = kind;
    this.virtual = false;
  }
  name() { return cardName(this.kind); }
  red() { return RED_SUITS.indexOf(this.suit) >= 0; }
  black() { return !this.red(); }
  suitChar() { return SUITS[this.suit] || '?'; }
  rankChar() {
    return ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][this.rank] || '?';
  }
  label() { return this.name() + this.suitChar() + this.rankChar(); }
  isSlash() { return isSlash(this.kind); }
  isDodge() { return this.kind === C_DODGE; }
  isPeach() { return this.kind === C_PEACH; }
  isEquip() { return isEquip(this.kind); }
}

class Deck {
  constructor() {
    this.cards = [];
    this.reset();
  }
  reset() {
    this.cards = [];
    for (let i = 0; i < SGS_DATA.DECK.length; i++) {
      const a = SGS_DATA.DECK[i];
      this.cards.push(new Card(i + 1, a[0], a[1], a[2]));
    }
    this.shuffle();
  }
  shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = this.cards[i];
      this.cards[i] = this.cards[j];
      this.cards[j] = t;
    }
  }
  size() { return this.cards.length; }
  isEmpty() { return this.cards.length === 0; }
  draw() {
    if (this.cards.length === 0) this.reset();
    return this.cards.pop();
  }
  addBottom(c) { this.cards.unshift(c); }
}
