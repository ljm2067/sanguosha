
const SGS_DATA = {
  K: {
    DIAMOND: 0,
    CLUB: 1,
    HEART: 2,
    SPADE: 3,
    SLASH: 1,
    FIRE_SLASH: 2,
    THUNDER_SLASH: 3,
    DODGE: 4,
    PEACH: 5,
    WINE: 6,
    DUEL: 10,
    DISMANTLE: 11,
    SNATCH: 12,
    BARBARIANS: 13,
    ARCHERS: 14,
    PEACH_GARDEN: 15,
    HARVEST: 16,
    DUEL_GATHER: 17,
    BORROW_SWORD: 18,
    NULLIFY: 19,
    IRON_CHAIN: 20,
    FIRE_ATTACK: 21,
    COLLATERAL: 22,
    LIGHTNING: 50,
    INDULGENCE: 51,
    SUPPLY_SHORTAGE: 52,
    CROSSBOW: 70,
    DOUBLE_SWORD: 71,
    QINGGANG: 72,
    ICICLE: 73,
    AXE: 74,
    HALBERD: 75,
    SNAKE_SPEAR: 76,
    GU_DING: 77,
    FAN: 78,
    EIGHT_DIAGRAM: 90,
    RENWANG: 91,
    SILVER_LION: 92,
    VINE: 93,
    CHITU: 110,
    DA_YUAN: 111,
    DI_LU: 112,
    ZHU_HUANG_FEI_DIAN: 113,
    JUE_YING: 114,
    ZHUA_HUANG_FEI_DIAN: 115
  },
  NAMES: {
    1: "杀",
    2: "火杀",
    3: "雷杀",
    4: "闪",
    5: "桃",
    6: "酒",
    10: "决斗",
    11: "过河拆桥",
    12: "顺手牵羊",
    13: "南蛮入侵",
    14: "万箭齐发",
    15: "桃园结义",
    16: "五谷丰登",
    17: "无中生有",
    18: "借刀杀人",
    19: "无懈可击",
    20: "铁索连环",
    21: "火攻",
    22: "借刀",
    50: "闪电",
    51: "乐不思蜀",
    52: "兵粮寸断",
    70: "诸葛连弩",
    71: "雌雄双股剑",
    72: "青釭剑",
    73: "寒冰剑",
    74: "贯石斧",
    75: "青龙偃月刀",
    76: "丈八蛇矛",
    77: "古锭刀",
    78: "朱雀羽扇",
    90: "八卦阵",
    91: "仁王盾",
    92: "白银狮子",
    93: "藤甲",
    110: "赤兔",
    111: "大宛",
    112: "的卢",
    113: "爪黄飞电",
    114: "绝影",
    115: "紫骍"
  },
  DECK: [
    [3,11,19],
    [2,7,17],
    [0,12,4],
    [1,12,20],
    [3,11,20],
    [0,8,1],
    [1,10,20],
    [3,11,1],
    [2,4,2],
    [3,13,13],
    [3,2,51],
    [0,9,1],
    [1,4,52],
    [2,9,5],
    [2,3,5],
    [2,2,4],
    [0,2,5],
    [3,3,12],
    [2,13,113],
    [1,5,112],
    [2,13,4],
    [2,1,14],
    [0,6,1],
    [2,5,2],
    [0,1,14],
    [1,12,15],
    [1,12,18],
    [1,4,11],
    [2,6,5],
    [3,5,3],
    [1,2,4],
    [3,6,72],
    [3,12,76],
    [2,12,11],
    [1,5,1],
    [2,4,5],
    [1,8,1],
    [0,5,74],
    [3,12,11],
    [1,1,70],
    [3,5,114],
    [0,3,5],
    [0,11,20],
    [0,12,15],
    [3,3,6],
    [0,3,12],
    [1,1,70],
    [3,2,71],
    [3,10,52],
    [2,8,17],
    [3,10,1],
    [0,11,12],
    [3,3,11],
    [0,3,4],
    [2,5,110],
    [1,13,18],
    [1,9,6],
    [1,2,93],
    [1,4,1],
    [1,10,1],
    [0,12,19],
    [1,2,91],
    [0,10,20],
    [0,2,4],
    [0,7,1],
    [2,10,1],
    [3,2,93],
    [3,1,50],
    [3,8,1],
    [2,2,21],
    [3,5,111],
    [0,13,115],
    [1,3,1],
    [1,7,17],
    [1,12,19],
    [2,11,1],
    [2,1,15],
    [3,5,75],
    [3,2,90],
    [1,6,51],
    [2,3,21],
    [3,7,1],
    [3,2,4],
    [0,1,15],
    [1,6,1],
    [3,4,11],
    [0,1,10],
    [2,3,16],
    [1,7,13],
    [0,4,2],
    [2,4,16],
    [0,13,4],
    [1,1,92],
    [3,6,3],
    [2,11,17],
    [0,1,78],
    [0,12,20],
    [2,12,5],
    [3,2,73],
    [2,8,5],
    [1,13,19],
    [0,9,6],
    [1,6,3],
    [1,9,1],
    [0,2,21],
    [0,4,12],
    [3,4,2],
    [2,12,50],
    [3,1,77],
    [1,1,10],
    [3,9,1],
    [2,9,17],
    [2,3,4],
    [0,5,2],
    [1,2,1],
    [1,7,1],
    [1,11,1],
    [3,7,13],
    [3,4,12],
    [2,7,5],
    [2,6,3],
    [2,6,51],
    [3,9,6],
    [3,1,10],
    [1,2,90],
    [1,3,11],
    [3,11,12]
  ]
};

const SGS_GENERALS = [
  {n:"曹操",f:"Wei",hp:4,t:"魏武帝",s:["jianxiong","hujia"]},
  {n:"司马懿",f:"Wei",hp:3,t:"狼顾之鬼",s:["fankui","guicai"]},
  {n:"夏侯惇",f:"Wei",hp:4,t:"独眼刚烈",s:["ganglie"]},
  {n:"张辽",f:"Wei",hp:4,t:"前将军",s:["tuxi"]},
  {n:"许褚",f:"Wei",hp:4,t:"虎痴",s:["luoyi"]},
  {n:"郭嘉",f:"Wei",hp:3,t:"早终的先知",s:["yiji","tiandu"]},
  {n:"甄姬",f:"Wei",hp:3,t:"洛神",s:["qingguo","qicai"]},
  {n:"夏侯渊",f:"Wei",hp:4,t:"神速",s:["tuxi"]},
  {n:"刘备",f:"Shu",hp:4,t:"仁德之君",s:["rone"]},
  {n:"关羽",f:"Shu",hp:4,t:"美髯公",s:["wusheng"]},
  {n:"张飞",f:"Shu",hp:4,t:"万夫不当",s:["paoxiao"]},
  {n:"诸葛亮",f:"Shu",hp:3,t:"卧龙",s:["guanxing","kongcheng"]},
  {n:"赵云",f:"Shu",hp:4,t:"虎威将军",s:["wusheng","kongcheng"]},
  {n:"马超",f:"Shu",hp:4,t:"一骑当千",s:["tieqi","mashu"]},
  {n:"黄月英",f:"Shu",hp:3,t:"归心",s:["jizhi","qicai"]},
  {n:"孙权",f:"Wu",hp:4,t:"制衡",s:["kongsheng"]},
  {n:"甘宁",f:"Wu",hp:4,t:"锦帆游侠",s:["jinglei"]},
  {n:"吕蒙",f:"Wu",hp:4,t:"白衣渡江",s:["kongsheng"]},
  {n:"黄盖",f:"Wu",hp:4,t:"轻身为国",s:["kurou"]},
  {n:"周瑜",f:"Wu",hp:3,t:"大都督",s:["yingzi","fanjian"]},
  {n:"大乔",f:"Wu",hp:3,t:"国色",s:["guose","liuli"]},
  {n:"陆逊",f:"Wu",hp:3,t:"谦逊",s:["jizhi","lianhuan"]},
  {n:"孙尚香",f:"Wu",hp:3,t:"弓腰姬",s:["yiyun","jizhi"]},
  {n:"小乔",f:"Wu",hp:3,t:"天香",s:["biyue"]},
  {n:"华佗",f:"Qun",hp:3,t:"神医",s:["jijiu"]},
  {n:"吕布",f:"Qun",hp:4,t:"战神",s:["wusheng","paoxiao"]},
  {n:"貂蝉",f:"Qun",hp:3,t:"倾国倾城",s:["biyue","qingguo"]},
  {n:"华雄",f:"Qun",hp:4,t:"先锋",s:["tuwei"]},
  {n:"袁术",f:"Qun",hp:4,t:"仲家",s:["luoyi"]},
  {n:"公孙瓒",f:"Qun",hp:4,t:"白马义从",s:["mashu"]},
  {n:"张角",f:"Qun",hp:3,t:"黄天",s:["jinglei","guidao"]},
  {n:"于吉",f:"Qun",hp:3,t:"蛊惑",s:["guicai","biyue"]},
  {n:"潘凤",f:"Qun",hp:4,t:"无双上将",s:["tuwei"]},
  {n:"关羽·神",f:"God",hp:4,t:"武神",s:["wusheng","jianxiong"]},
  {n:"吕蒙·神",f:"God",hp:3,t:"白衣",s:["kongsheng","yingzi"]}
];
const SGS_SKILLS = {
  "jianxiong":{n:"奸雄",d:"当你受到伤害后，你可以获得对你造成伤害的牌。"},
  "hujia":{n:"护驾",d:"主公技，当你需要打出【闪】时，可令其他蜀势力角色代为打出。"},
  "fankui":{n:"反馈",d:"当你受到伤害后，你可以获得伤害来源的一张牌。"},
  "guicai":{n:"鬼才",d:"在任意角色的判定牌生效前，你可以打出一张手牌代替之。"},
  "ganglie":{n:"刚烈",d:"当你受到伤害后，你可以进行一次判定，若结果不为红桃，伤害来源选择弃两张手牌或受到你造成的1点伤害。"},
  "tuxi":{n:"突袭",d:"摸牌阶段，你可以放弃摸牌，改为获得至多两名其他角色的各一张手牌。"},
  "luoyi":{n:"裸衣",d:"摸牌阶段，你可以少摸一张牌，若如此做，本回合你使用【杀】或【决斗】造成的伤害+1。"},
  "yiji":{n:"遗计",d:"当你受到1点伤害后，你可以摸两张牌，然后将两张牌交给任意角色。"},
  "tiandu":{n:"天妒",d:"当你判定后，你可以获得此判定牌。"},
  "qingguo":{n:"倾国",d:"你可以将一张黑色手牌当【闪】使用或打出。"},
  "qicai":{n:"奇才",d:"锁定技，你使用锦囊牌无距离限制。"},
  "rone":{n:"仁德",d:"出牌阶段，你可以将任意张手牌交给其他角色，当你于此阶段内交给其他角色的牌数达到两张时，你回复1点体力。"},
  "wusheng":{n:"武圣",d:"你可以将一张红色牌当【杀】使用或打出。"},
  "paoxiao":{n:"咆哮",d:"锁定技，出牌阶段你使用【杀】无次数限制。"},
  "guanxing":{n:"观星",d:"准备阶段，你可以观看牌堆顶的若干张牌，将其以任意顺序置于牌堆顶或牌堆底。"},
  "kongcheng":{n:"空城",d:"锁定技，若你没有手牌，你不能成为【杀】或【决斗】的目标。"},
  "tieqi":{n:"铁骑",d:"当你使用【杀】指定目标后，你可以进行判定，若结果为红色，此【杀】不可被【闪】响应。"},
  "mashu":{n:"马术",d:"锁定技，你计算与其他角色的距离-1。"},
  "jizhi":{n:"集智",d:"当你使用锦囊牌时，你可以摸一张牌。"},
  "kongsheng":{n:"控胜",d:"出牌阶段限一次，你可以弃置一张牌，令一名角色弃置一张牌。"},
  "jinglei":{n:"惊雷",d:"出牌阶段限一次，你可以对一名角色造成1点雷电伤害，然后你失去1点体力。"},
  "kurou":{n:"苦肉",d:"出牌阶段，你可以失去1点体力，然后摸两张牌。"},
  "yingzi":{n:"英姿",d:"摸牌阶段，你可以多摸一张牌。"},
  "fanjian":{n:"反间",d:"出牌阶段限一次，你可以令一名其他角色选择一种花色，然后其展示一张手牌，若花色不同，你对其造成1点伤害。"},
  "guose":{n:"国色",d:"你可以将一张方块牌当【乐不思蜀】使用。"},
  "liuli":{n:"流离",d:"当你成为【杀】的目标时，你可以弃置一张牌，将此【杀】转移给你攻击范围内的一名其他角色。"},
  "lianhuan":{n:"连环",d:"出牌阶段，你可以将一张手牌当【铁索连环】使用。"},
  "yiyun":{n:"亿云",d:"锁定技，你的手牌上限+2。"},
  "biyue":{n:"闭月",d:"结束阶段，你可以摸一张牌。"},
  "jijiu":{n:"急救",d:"主公技，其他蜀势力角色的出牌阶段，其可以将其一张红色手牌交给你。"},
  "tuwei":{n:"突卫",d:"出牌阶段限一次，你可以弃置两张手牌，然后对一名角色造成1点伤害。"},
  "guidao":{n:"鬼道",d:"在任意角色的判定牌生效前，你可以打出一张黑色牌代替之。"}
};

const SGS_EXTRA = [
  {
    "name": "羂索",
    "hp": 4,
    "faction": "Qun",
    "title": "千年的咒物",
    "img": "res:gen_luoxiang",
    "skills": [
      {
        "name": "重力",
        "trigger": "turn_start",
        "effects": [
          {
            "act": "addMark",
            "mark": "咒力",
            "n": 1
          }
        ],
        "marks": [
          {
            "name": "咒力",
            "atLeast": 1,
            "effect": "draw"
          },
          {
            "name": "咒力",
            "atLeast": 4,
            "effect": "reduce"
          }
        ],
        "desc": "锁定技：每回合开始时获得 1 点咒力。标记效果：咒力 ≥1 摸牌 +1，≥4 时受伤 -1。"
      },
      {
        "name": "锁定",
        "trigger": "active",
        "cond": {
          "mark": "咒力",
          "atLeast": 1
        },
        "effects": [
          {
            "act": "useMark",
            "mark": "咒力",
            "n": 1
          },
          {
            "act": "discard",
            "n": 2
          }
        ],
        "desc": "主动技：消耗 1 点咒力，指定一名玩家本回合内无法出牌与弃牌（每回合咒力 +1）。"
      },
      {
        "name": "反转术式",
        "trigger": "active",
        "cond": {
          "mark": "咒力",
          "atLeast": 2
        },
        "effects": [
          {
            "act": "useMark",
            "mark": "咒力",
            "n": 2
          },
          {
            "act": "heal",
            "n": 1
          }
        ],
        "desc": "主动技：消耗 2 点咒力，回复 1 点体力。"
      },
      {
        "name": "夺舍",
        "trigger": "active",
        "cond": {
          "mark": "咒力",
          "atLeast": 6
        },
        "effects": [
          {
            "act": "useMark",
            "mark": "咒力",
            "n": 6
          },
          {
            "act": "damage",
            "n": 1
          },
          {
            "act": "draw",
            "n": 2
          }
        ],
        "desc": "限定技：消耗 6 点咒力，对距离 1 且体力少于一半的玩家夺舍（获得其技能与全部手牌）。"
      }
    ]
  },
  {
    "name": "野薙丹·饭月",
    "hp": 4,
    "faction": "Qun",
    "title": "月落潮平",
    "img": "res:gen_dan",
    "skills": [
      {
        "name": "泽芝",
        "trigger": "turn_start",
        "effects": [
          {
            "act": "addMark",
            "mark": "泽芝",
            "n": 1
          }
        ],
        "marks": [
          {
            "name": "泽芝",
            "atLeast": 1,
            "effect": "slash"
          },
          {
            "name": "泽芝",
            "atLeast": 3,
            "effect": "draw"
          }
        ],
        "desc": "锁定技：任意手牌都可当作「泽芝」使用（特殊杀），无论装备如何每个小回合只能释放一次杀。标记效果：有 1 层可多出一张杀，3 层起摸牌 +1。"
      },
      {
        "name": "龙自",
        "trigger": "active",
        "cond": {
          "mark": "泽芝",
          "atLeast": 1
        },
        "effects": [
          {
            "act": "useMark",
            "mark": "泽芝",
            "n": 1
          },
          {
            "act": "damage",
            "n": 2
          }
        ],
        "desc": "主动技：消耗一张手牌强化泽芝——第一次强化为「瞬华」（伤害变为 2 点）。"
      },
      {
        "name": "劫水",
        "trigger": "active",
        "effects": [
          {
            "act": "lose",
            "n": 3
          },
          {
            "act": "damageAll",
            "n": 3
          },
          {
            "act": "addMark",
            "mark": "逆鳞",
            "n": 2
          }
        ],
        "desc": "主动技：消耗 3 点体力，对全场所有单位造成 3 点伤害，并使自身获得两层「逆鳞」（最多 5 层）。"
      },
      {
        "name": "伏辰",
        "trigger": "turn_start",
        "effects": [
          {
            "act": "draw",
            "n": 2
          }
        ],
        "desc": "锁定技：每回合开始时获得手牌；每次受到非伤害效果时可判定，黑色则效果无效。"
      },
      {
        "name": "挐空",
        "trigger": "active",
        "cond": {
          "mark": "泽芝",
          "atLeast": 3
        },
        "effects": [
          {
            "act": "useMark",
            "mark": "泽芝",
            "n": 3
          },
          {
            "act": "addMark",
            "mark": "逆鳞",
            "n": 1
          }
        ],
        "desc": "主动技：消耗三张手牌进入「挐空」状态——被攻击时额外开启一个小型回合（只能攻击一次，攻击后结束）。"
      },
      {
        "name": "月落",
        "trigger": "hurt",
        "cond": {
          "mark": "逆鳞",
          "atLeast": 1
        },
        "effects": [
          {
            "act": "useMark",
            "mark": "逆鳞",
            "n": 1
          },
          {
            "act": "damageAll",
            "n": 1
          },
          {
            "act": "addMark",
            "mark": "逆鳞",
            "n": 3
          }
        ],
        "marks": [
          {
            "name": "逆鳞",
            "atLeast": 2,
            "effect": "reduce"
          }
        ],
        "desc": "锁定技：己方累计失去五张手牌时触发「追加攻击·沧溟间」——对全场敌方单位造成 1 点伤害并获得三个「逆鳞」。标记效果：逆鳞 ≥2 时每次受伤减 1 点。"
      }
    ]
  },
  {
    "name": "乙骨憂太",
    "hp": 4,
    "faction": "Qun",
    "title": "特级咒术师",
    "img": "res:gen_yuta",
    "skills": [
      {
        "name": "咒力",
        "trigger": "turn_start",
        "effects": [
          {
            "act": "addMark",
            "mark": "咒力",
            "n": 2
          },
          {
            "act": "capMark",
            "mark": "咒力",
            "n": 12
          }
        ],
        "marks": [
          {
            "name": "咒力",
            "atLeast": 2,
            "effect": "draw"
          },
          {
            "name": "咒力",
            "atLeast": 6,
            "effect": "reduce"
          }
        ],
        "desc": "锁定技：每回合开始时获得 2 点咒力，上限 12。标记效果：咒力 ≥2 摸牌 +1，≥6 时受伤 -1。"
      },
      {
        "name": "复制",
        "trigger": "after_damage",
        "effects": [
          {
            "act": "addMark",
            "mark": "咒力",
            "n": 1
          },
          {
            "act": "copySkill",
            "turns": 5
          },
          {
            "act": "copyCard",
            "from": "dodge",
            "turns": 5
          },
          {
            "act": "copyCard",
            "from": "slash",
            "turns": 5
          }
        ],
        "desc": "锁定技：对一名玩家造成伤害时弃一张闪，复制该玩家所有能力（闪可当任意装备牌，杀可当任意装备牌）。造成伤害后咒力 +1。"
      },
      {
        "name": "理香",
        "trigger": "active",
        "cond": {
          "mark": "咒力",
          "atLeast": 3
        },
        "lock": 6,
        "effects": [
          {
            "act": "useMark",
            "mark": "咒力",
            "n": 3
          },
          {
            "act": "copySkill",
            "turns": 3
          },
          {
            "act": "markInfinite",
            "mark": "咒力",
            "turns": 3
          }
        ],
        "desc": "主动技：消耗 3 点咒力召唤并连接理香，3 回合内可使用所复制的能力（连接回合内咒力无限）。连接期间不可再次发动，结束后需再等 3 回合才能重连。"
      },
      {
        "name": "反转术式",
        "trigger": "active",
        "cond": {
          "mark": "咒力",
          "atLeast": 2
        },
        "effects": [
          {
            "act": "useMark",
            "mark": "咒力",
            "n": 2
          },
          {
            "act": "heal",
            "n": 1
          }
        ],
        "desc": "主动技：消耗 2 点咒力，指定一名玩家回复 1 点体力（包括自己）。"
      },
      {
        "name": "领域",
        "trigger": "active",
        "cond": {
          "mark": "咒力",
          "atLeast": 5
        },
        "lock": 8,
        "effects": [
          {
            "act": "useMark",
            "mark": "咒力",
            "n": 5
          },
          {
            "act": "noResponse",
            "turns": 5
          },
          {
            "act": "copySkill",
            "turns": 5
          },
          {
            "act": "damageAll",
            "n": 1
          }
        ],
        "desc": "主动技：消耗 5 点咒力展开领域「真貫相愛」，持续 5 回合。领域展开回合内可使用复制的能力，并且所有攻击无法响应。领域期间不可再次展开，结束后需再等 3 回合。"
      }
    ]
  },
  {
    "name": "神机·万枢",
    "hp": 9999,
    "faction": "God",
    "title": "神机",
    "img": "res:gen_banshu",
    "skills": [
      {
        "name": "万枢",
        "trigger": "active",
        "cond": {
          "handAtLeast": 1
        },
        "effects": [
          {
            "act": "equipTo"
          },
          {
            "act": "draw",
            "n": 1
          }
        ],
        "desc": "出牌阶段，你可以将一张手牌当作任意一张装备牌置入一名角色的装备区（替换原有装备）。若你以此法置入的是武器牌，你可以摸一张牌。"
      },
      {
        "name": "天工",
        "trigger": "turn_start",
        "effects": [
          {
            "act": "addMark",
            "mark": "工",
            "n": 1
          }
        ],
        "marks": [
          {
            "name": "工",
            "atLeast": 1,
            "effect": "draw"
          },
          {
            "name": "工",
            "atLeast": 4,
            "effect": "handLimit"
          }
        ],
        "desc": "锁定技：每当场上有一张装备牌进入任意角色的装备区时，你摸一张牌。你的手牌上限 +X（X 为场上所有角色装备区里的牌数总和）。"
      },
      {
        "name": "境界",
        "trigger": "hurt",
        "effects": [
          {
            "act": "moveEquip"
          },
          {
            "act": "draw",
            "n": 1
          }
        ],
        "desc": "当场上任意一张装备牌被弃置或销毁时，你可以获得之，然后将其交给任意一名角色。"
      },
      {
        "name": "百炼",
        "trigger": "active",
        "cond": {
          "mark": "工",
          "atLeast": 3
        },
        "lock": 3,
        "effects": [
          {
            "act": "useMark",
            "mark": "工",
            "n": 3
          },
          {
            "act": "equipTo"
          },
          {
            "act": "equipTo"
          },
          {
            "act": "equipTo"
          },
          {
            "act": "addMark",
            "mark": "工",
            "n": 2
          }
        ],
        "desc": "限定技：出牌阶段，你可以选择一名角色，然后从牌堆或弃牌堆中随机获得三张装备牌，并全部置入该角色的装备区。"
      }
    ]
  },
  {
    "name": "张芝",
    "hp": 999,
    "faction": "Qun",
    "title": "草圣",
    "img": "res:gen_zhangyi",
    "skills": [
      {
        "name": "势举",
        "trigger": "turn_start",
        "effects": [
          {
            "act": "addMark",
            "mark": "势",
            "n": 1
          }
        ],
        "marks": [
          {
            "name": "势",
            "atLeast": 1,
            "effect": "draw"
          }
        ],
        "desc": "锁定技，当你使用牌结算结束后，若此牌与上一张被使用的牌：类别相同，你获得牌堆顶的一张牌；花色相同，你获得牌堆底的一张牌。乘势：若牌名也相同，你获得或修改「枯白」。"
      },
      {
        "name": "枯白",
        "trigger": "active",
        "cond": {
          "mark": "势",
          "atLeast": 2
        },
        "effects": [
          {
            "act": "useMark",
            "mark": "势",
            "n": 2
          },
          {
            "act": "draw",
            "n": 1
          },
          {
            "act": "addMark",
            "mark": "势",
            "n": 1
          }
        ],
        "marks": [
          {
            "name": "势",
            "atLeast": 3,
            "effect": "reduce"
          }
        ],
        "desc": "锁定技，当你于回合内使用每种颜色的第一张牌时，你摸一张牌；你的回合内，其他角色只能使用你使用过的颜色的牌。修改一：将「颜色」改为「花色」；修改二：将「花色」改为「点数」。"
      }
    ]
  }
];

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

/* ============================================================
   三国杀 网页版 —— 引擎主体
   流程与安卓版 engine2.Engine 对齐：回合开始 → 判定 → 摸牌 → 出牌 → 弃牌 → 结束
   ============================================================ */

class Engine {
  constructor() {
    this.players = [];
    this.deck = new Deck();
    this.discard = [];
    this.turn = 0;
    this.phase = 0;
    this.cur = 0;
    this.over = false;
    this.winner = -1;
    this.events = [];
    this.responder = null;    // (ask)=>void  由界面/AI 填写 answer 后调用 clamp
    this.attacker = null;     // 当前攻击者（用于「不可响应」判定）
    this.running = false;
  }

  /* ---------------- 基础 ---------------- */

  fire(text) {
    this.events.push(text);
    if (this.events.length > 200) this.events.shift();
    if (this.onEvent) this.onEvent(text);
  }

  ask(h, kind, id, title, sub) {
    const a = new Ask(kind, h.seat, id, title, sub);
    return a;
  }

  answer(a) {
    a.answer = -1;
    a.answers = [];
    if (this.responder) this.responder(a);
    a.clamp();
  }

  heroAt(seat) {
    for (const p of this.players) if (p.seat === seat) return p;
    return null;
  }

  alivePlayers() { return this.players.filter(p => p.alive()); }

  /* ---------------- 开局 ---------------- */

  start(heroes) {
    this.players = heroes;
    this.turn = 0;
    this.over = false;
    this.winner = -1;
    this.deck.reset();
    // 每人摸 4 张
    for (const h of heroes) for (let i = 0; i < 4; i++) h.hand.push(this.deck.draw());
    this.cur = 0;
  }

  /** 距离：a 到 b */
  distance(a, b) {
    const n = this.players.length;
    const d = Math.abs(a.seat - b.seat);
    let ring = Math.min(d, n - d);
    // 防守方的 +1 马拉远，进攻方的 -1 马拉近
    for (const c of b.equips) if (isDefensiveHorse(c.kind)) ring++;
    for (const c of a.equips) if (isOffensiveHorse(c.kind)) ring--;
    return Math.max(1, ring);
  }

  attackRange(h) {
    let n = 1;
    for (const c of h.equips) if (isWeapon(c.kind)) n = weaponRange(c.kind);
    return n;
  }

  hasArmor(h, kind) {
    for (const c of h.equips) if (c.kind === kind) return true;
    return false;
  }

  /* ---------------- 摸牌 ---------------- */

  drawCards(h, n) {
    for (let i = 0; i < n; i++) {
      if (this.deck.size() === 0) {
        this.deck.cards = this.discard.splice(0);
        this.deck.shuffle();
        this.fire('牌堆洗牌');
      }
      const c = this.deck.draw();
      if (c) h.hand.push(c);
    }
  }

  /* ---------------- 标记规则 ---------------- */

  /** 角色文件里声明的标记效果 */
  markBonus(h, effect) {
    let n = 0;
    const g = General.byName(h.general);
    if (!g) return 0;
    for (const cs of g.customs) {
      if (!cs.marks) continue;
      for (const m of cs.marks) {
        if (m.effect === effect && (h.marks[m.name] || 0) >= m.atLeast) n++;
      }
    }
    // 复制来的技能也生效
    for (const nm of h.copiedSkills) {
      const cs2 = this.findCustomByName(nm);
      if (!cs2 || !cs2.marks) continue;
      for (const m of cs2.marks) {
        if (m.effect === effect && (h.marks[m.name] || 0) >= m.atLeast) n++;
      }
    }
    return n;
  }

  findCustomByName(name) {
    for (const g of General.all()) {
      for (const cs of g.customs) if (cs.name === name) return cs;
    }
    return null;
  }

  /* ---------------- 询问辅助 ---------------- */

  pickSeats(me, id, title, cands, min, max) {
    if (!cands || cands.length === 0) return [];
    const a = this.ask(me, KIND_SEATS, id, title, '');
    a.seats = cands.slice();
    a.min = min;
    a.max = max;
    a.cancelable = (min === 0);
    this.answer(a);
    // 统一成座位号
    const out = [];
    for (const v of a.answers) {
      let seat = -1;
      if (cands.indexOf(v) >= 0) seat = v;
      else if (v >= 0 && v < cands.length) seat = cands[v];
      if (seat >= 0 && out.indexOf(seat) < 0) out.push(seat);
    }
    return out;
  }

  pickCards(me, id, title, cards, min, max, cancelable) {
    if (!cards || cards.length === 0) return [];
    const a = this.ask(me, KIND_CARDS, id, title, '');
    a.cards = cards.slice();
    a.min = min;
    a.max = max;
    a.cancelable = cancelable;
    this.answer(a);
    return a.answers.slice();
  }

  yesNo(h, id, title) {
    const a = this.ask(h, KIND_YESNO, id, title, '');
    a.cancelable = true;
    this.answer(a);
    return a.answer === 0;
  }

  pickEquipSlot(me, title) {
    const a = this.ask(me, KIND_OPTION, 'equipSlot', title, '');
    a.opts = ['武器', '防具', '-1马', '+1马'];
    a.min = 1;
    a.max = 1;
    a.cancelable = true;
    this.answer(a);
    return a.answer;
  }

  /** 判定 */
  judge(h, why) {
    if (this.deck.size() === 0) {
      this.deck.cards = this.discard.splice(0);
      this.deck.shuffle();
    }
    const c = this.deck.draw();
    if (!c) return null;
    this.discard.push(c);
    this.fire('【判定】' + h.name + ' ' + why + ' → ' + c.label());
    return c;
  }
}

/* ============================================================
   三国杀 网页版 —— 回合流程（Engine 的第二部分）
   ============================================================ */

Object.assign(Engine.prototype, {

  /* ============ 主循环 ============ */
  run() {
    if (this.running) return;
    this.running = true;
    try {
      let guard = 0;
      while (!this.over && guard++ < 20000) {
        const h = this.players[this.cur % this.players.length];
        if (!h.alive()) { this.nextTurn(); continue; }
        this.takeTurn(h);
        if (this.checkWinner()) break;
        this.nextTurn();
      }
      // 跑满还没分出胜负：按血量判个赢家，别停在 -1
      if (!this.over) {
        this.checkWinner();
        if (!this.over) {
          let best = -1, bestHp = -1;
          for (const p of this.players) {
            if (p.alive() && p.hp > bestHp) { bestHp = p.hp; best = p.seat; }
          }
          this.over = true;
          this.winner = best;
        }
      }
    } finally {
      // 关键：等待界面作答时会抛 NeedUI 中断流程，
      // 必须复位 running，否则下一次 step() 会因为 running=true 直接跳过引擎，
      // 表现就是「点完一张牌界面变成无询问、再也动不了」。
      this.running = false;
    }
  },

  nextTurn() {
    this.cur = (this.cur + 1) % this.players.length;
    if (this.cur === 0) this.turn++;
  },

  /**
   * 胜负判定。
   * - 只剩 1 人 → 他赢
   * - 主公死了 → 结束（简化：反贼方赢）
   * - 反贼和内奸全灭 → 主公方赢
   */
  checkWinner() {
    const alive = this.alivePlayers();
    if (alive.length <= 1) {
      this.over = true;
      this.winner = alive.length === 1 ? alive[0].seat : -1;
      return true;
    }
    const king = this.players.find(p => p.king);
    if (king && !king.alive()) {
      this.over = true;
      const rebel = alive.find(p => !p.king);
      this.winner = rebel ? rebel.seat : alive[0].seat;
      return true;
    }
    // 敌人（非主公方）是否还有活人
    const foes = alive.filter(p => !p.king);
    if (foes.length === 0) {
      this.over = true;
      this.winner = king.seat;
      return true;
    }
    return false;
  },

  /* ============ 一个回合 ============ */
  takeTurn(h) {
    // 冷却递减
    for (const k in h.skillLocks) {
      if (h.skillLocks[k] > 0) h.skillLocks[k]--;
    }
    if (h.noResponse > 0) h.noResponse--;

    this.fire('—— ' + h.name + ' 的回合 ——');

    // 回合开始技能
    this.fireCustomTrigger(h, 'turn_start');

    // 判定阶段
    this.phase = 1;
    this.judgePhase(h);

    // 摸牌阶段
    this.phase = 2;
    let n = 2 + this.markDrawBonus(h);
    this.drawCards(h, n);

    // 出牌阶段
    this.phase = 3;
    this.playPhase(h);

    // 弃牌阶段
    this.phase = 4;
    this.discardPhase(h);

    // 结束阶段
    this.phase = 5;
    this.fireCustomTrigger(h, 'turn_end');
    this.phase = 0;
  },

  markDrawBonus(h) { return this.markBonus(h, 'draw'); },

  judgePhase(h) {
    // 简化：只处理乐不思蜀
    for (let i = h.judgeArea.length - 1; i >= 0; i--) {
      const jc = h.judgeArea[i];
      h.judgeArea.splice(i, 1);
      this.discard.push(jc);
      if (jc.kind === C_INDULGENCE) {   // 乐不思蜀
        const r = this.judge(h, '乐不思蜀');
        if (r && !r.red()) {
          this.fire(h.name + ' 被【乐不思蜀】跳过出牌阶段');
          return true;
        }
      }
    }
    return false;
  },

  /* ============ 出牌阶段 ============ */
  playPhase(h) {
    const skip = this.judgePhase(h);
    if (skip) return;
    let guard = 0;
    while (guard++ < 60) {
      const a = this.buildActionAsk(h);
      this.answer(a);
      if (a.answer < 0) break;               // 结束出牌
      const label = a.labels[a.answer];
      if (!label || label === '结束出牌') break;
      if (!this.doAction(h, label)) break;
      if (this.checkWinner()) return;
    }
  },

  /** 出牌阶段的可选动作 */
  buildActionAsk(h) {
    const a = this.ask(h, KIND_ACTION, 'play', '出牌阶段', '');
    a.act = true;
    a.labels = [];

    // 可出的手牌
    for (const c of h.hand) {
      if (!this.canPlay(h, c)) continue;
      a.labels.push(c.label());
    }
    // 主动技能
    const avail = this.activeSkillsFor(h);
    for (const s of avail) a.labels.push('【' + s.name + '】');
    a.labels.push('结束出牌');
    this._actionCtx = { hand: h.hand.slice(), skills: avail };
    return a;
  },

  canPlay(h, c) {
    if (c.kind === C_DODGE) return false;      // 闪不能主动出
    if (isSlash(c.kind)) {
      const used = h._slashUsed || 0;
      const lim = (h.general === '张飞' ? 99 : 1) + this.markBonus(h, 'slash');
      if (used >= lim) return false;
      return this.hasSlashTarget(h);
    }
    if (c.kind === C_PEACH) return h.hp < h.maxHp;   // 桃：只有自己受伤时能自己吃
    return true;
  },

  hasSlashTarget(h) {
    for (const o of this.players) {
      if (o.seat === h.seat || !o.alive()) continue;
      if (this.distance(h, o) <= this.attackRange(h)) return true;
    }
    return false;
  },

  /** 当前可用的主动技能 */
  activeSkillsFor(h) {
    const out = [];
    const g = General.byName(h.general);
    const lists = [];
    if (g) lists.push(...g.customs);
    for (const nm of h.copiedSkills) {
      const cs = this.findCustomByName(nm);
      if (cs) lists.push(cs);
    }
    for (const cs of lists) {
      if (cs.trigger !== 'active') continue;
      if (h.skillLocked(cs.name)) continue;
      if (!this.customCondOk(h, cs)) continue;
      out.push(cs);
    }
    return out;
  },

  customCondOk(h, cs) {
    const c = cs.cond;
    if (!c) return true;
    if (c.mark && h.markOf(c.mark) < (c.atLeast || 0)) return false;
    if (c.hpAtMost !== undefined && h.hp > c.hpAtMost) return false;
    if (c.hpAtLeast !== undefined && h.hp < c.hpAtLeast) return false;
    if (c.handAtMost !== undefined && h.hand.length > c.handAtMost) return false;
    if (c.handAtLeast !== undefined && h.hand.length < c.handAtLeast) return false;
    return true;
  },

  /* ============ 执行一个动作 ============ */
  doAction(h, label) {
    if (label.charAt(0) === '【') {
      const name = label.substring(1, label.length - 1);
      const cs = this.findCustomByName(name);
      if (cs) { this.runCustomSkill(h, cs); return true; }
      return true;
    }
    // 出牌：按标签找手牌
    const idx = h.hand.findIndex(c => c.label() === label);
    if (idx < 0) return true;
    const card = h.hand[idx];
    h.hand.splice(idx, 1);
    this.discard.push(card);
    this.useCard(h, card);
    return true;
  },

  /* ============ 使用一张牌 ============ */
  useCard(me, c) {
    const k = c.kind;
    if (isSlash(k)) { this.useSlash(me, c); return; }
    switch (k) {
      case 4: break;                                    // 闪：不能主动使用
      case 5: this.heal(me, me, 1); break;               // 桃
      case 6: break;                                     // 酒（简化）
      case 7: this.useDuel(me, c); break;                // 决斗
      case 8: this.useDismantle(me, c, false); break;    // 过河拆桥
      case 9: this.useDismantle(me, c, true); break;     // 顺手牵羊
      case 10: this.useBarbarians(me, c); break;         // 南蛮
      case 11: this.useArchers(me, c); break;            // 万箭
      case 12: this.useGarden(me, c); break;             // 桃园
      case 13: this.useHarvest(me, c); break;            // 五谷
      case 14: this.drawCards(me, 2); this.fire(me.name + ' 使用【无中生有】摸两张牌'); break;
      case 15: this.useBorrow(me, c); break;             // 借刀
      case 18: this.useFireAttack(me, c); break;         // 火攻
      case 17: this.useIronChain(me, c); break;          // 铁索
      case 20: this.useDelayed(me, c); break;            // 闪电
      case 21: case 22: this.useDelayed(me, c); break;   // 乐/兵
      default:
        if (isEquip(k)) this.equipCard(me, c);
        break;
    }
  },

  heal(src, tgt, n) {
    tgt.hp = Math.min(tgt.maxHp + tgt.maxBonus, tgt.hp + n);
    this.fire(tgt.name + ' 回复 ' + n + ' 点体力');
  },

  /** 装备（同部位替换） */
  equipCard(h, c) {
    const slot = equipSlot(c.kind);
    for (let i = h.equips.length - 1; i >= 0; i--) {
      if (equipSlot(h.equips[i].kind) === slot) {
        this.discard.push(h.equips[i]);
        h.equips.splice(i, 1);
      }
    }
    h.equips.push(c);
    this.fire(h.name + ' 装备【' + c.name() + '】');
  },

  /* ============ 杀 ============ */
  useSlash(me, c) {
    const cands = [];
    for (const o of this.players) {
      if (o.seat === me.seat || !o.alive()) continue;
      if (this.distance(me, o) <= this.attackRange(me)) cands.push(o.seat);
    }
    if (cands.length === 0) return;
    const ts = this.pickSeats(me, 'slash', '选择【杀】的目标', cands, 1, 1);
    if (ts.length === 0) return;
    const tgt = this.heroAt(ts[0]);
    me._slashUsed = (me._slashUsed || 0) + 1;
    this.fire(me.name + ' 对 ' + tgt.name + ' 使用【' + c.name() + '】');

    // 铁骑：判定红则不可闪
    let noDodge = false;
    if (me.general === '马超' && this.yesNo(me, 'tieqi', '是否发动【铁骑】？')) {
      const j = this.judge(me, '铁骑');
      noDodge = j && j.red();
      this.fire(me.name + (noDodge ? ' 铁骑成功，此杀不可闪避' : ' 铁骑失败'));
    }

    if (!noDodge) {
      this.attacker = me;
      const dodged = this.askDodge(tgt, c);
      this.attacker = null;
      if (dodged) { this.fire(tgt.name + ' 打出【闪】抵消了杀'); return; }
    }
    this.damage(me, tgt, 1, c, 0);
  },

  askDodge(tgt, slash) {
    // 攻击者不可被响应
    if (this.attacker && this.attacker.noResponse > 0) {
      this.fire(this.attacker.name + ' 的攻击无法响应');
      return false;
    }
    // 八卦阵
    if (this.hasArmor(tgt, K.EIGHT_DIAGRAM) && this.yesNo(tgt, 'bagua', '是否发动【八卦阵】？')) {
      const j = this.judge(tgt, '八卦阵');
      if (j && j.red()) {
        this.fire(tgt.name + ' 的【八卦阵】判定为红色，视为打出【闪】');
        return true;
      }
      this.fire(tgt.name + ' 的【八卦阵】判定失败');
    }
    // 找闪
    const idx = tgt.hand.findIndex(c => c.isDodge());
    if (idx < 0) return false;
    const a = this.pickCards(tgt, 'dodge', '是否打出【闪】？', [tgt.hand[idx]], 1, 1, true);
    if (a.length === 0) return false;
    const ci = tgt.hand.indexOf(tgt.hand[idx]);
    this.discard.push(tgt.hand.splice(ci, 1)[0]);
    return true;
  },

  /* ============ 伤害 ============ */
  damage(src, tgt, n, why, type) {
    if (!tgt.alive()) return;
    // 藤甲：普通杀无效
    if (type === 0 && why && why.isSlash() && this.hasArmor(tgt, K.VINE)) {
      this.fire(tgt.name + ' 的【藤甲】抵消了普通杀');
      return;
    }
    // 仁王盾：黑色杀无效
    if (why && why.isSlash() && why.black() && this.hasArmor(tgt, K.RENWANG)) {
      this.fire(tgt.name + ' 的【仁王盾】抵消了黑色的杀');
      return;
    }
    // 白银狮子
    n = Math.max(1, n - this.markBonus(tgt, 'reduce'));
    tgt.hp -= n;
    this.fire(tgt.name + ' 受到 ' + n + ' 点伤害（剩 ' + tgt.hp + '/' + tgt.maxHp + '）');
    if (src) this.fireCustomTrigger(src, 'after_damage', tgt, n);
    this.fireCustomTrigger(tgt, 'hurt', src, n);
    if (tgt.hp <= 0) this.dying(tgt, src);
  },

  dying(h, src) {
    if (h.hp > 0) return;
    // 有人出桃救
    for (const o of this.players) {
      if (!o.alive()) continue;
      const idx = o.hand.findIndex(c => c.isPeach());
      if (idx < 0) continue;
      const ok = this.yesNo(o, 'save', '是否对 ' + h.name + ' 使用【桃】？');
      if (!ok) continue;
      this.discard.push(o.hand.splice(idx, 1)[0]);
      h.hp++;
      this.fire(o.name + ' 使用【桃】救回了 ' + h.name);
      if (h.hp > 0) return;
    }
    h.dead = true;
    h.hp = 0;
    this.fire(h.name + ' 阵亡');
    for (const c of h.allCards()) this.discard.push(c);
    h.hand = []; h.equips = []; h.judgeArea = [];
  },

  /* ============ 弃牌阶段 ============ */
  discardPhase(h) {
    const limit = Math.max(0, h.hp) + this.markBonus(h, 'handLimit');
    while (h.hand.length > limit) {
      const over = h.hand.length - limit;
      const picks = this.pickCards(h, 'discard', '请弃置 ' + over + ' 张手牌', h.hand.slice(),
        over, over, false);
      if (picks.length === 0) break;
      picks.sort((a, b) => b - a);
      for (const i of picks) {
        if (i >= 0 && i < h.hand.length) this.discard.push(h.hand.splice(i, 1)[0]);
      }
    }
  }
});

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

/* ============================================================
   三国杀 网页版 —— 电脑 AI
   ============================================================ */

Object.assign(Engine.prototype, {

  /** 给电脑回答询问 */
  aiAnswer(a) {
    const h = this.heroAt(a.seat);

    if (a.kind === KIND_ACTION) {
      // 能出杀就出杀，能发动技能就发动，否则结束
      for (let i = 0; i < a.labels.length; i++) {
        if (a.labels[i] === '结束出牌') continue;
        if (a.labels[i].charAt(0) === '【') { a.answer = i; return; }
      }
      for (let i = 0; i < a.labels.length; i++) {
        if (/^杀|^火杀|^雷杀/.test(a.labels[i])) { a.answer = i; return; }
      }
      for (let i = 0; i < a.labels.length; i++) {
        if (/^(无中生有|桃园|五谷|决斗|南蛮|万箭|过河|顺手)/.test(a.labels[i])) { a.answer = i; return; }
      }
      for (let i = 0; i < a.labels.length; i++) {
        if (a.labels[i].indexOf('连弩') >= 0 || a.labels[i].indexOf('武器') >= 0) { a.answer = i; return; }
      }
      a.answer = a.labels.length - 1;   // 结束出牌
      return;
    }

    if (a.kind === KIND_SEATS) {
      // 优先选血量最少的敌人
      let best = -1, bestHp = 99;
      for (let i = 0; i < a.seats.length; i++) {
        const o = this.heroAt(a.seats[i]);
        if (!o) continue;
        if (o.hp < bestHp) { bestHp = o.hp; best = a.seats[i]; }
      }
      if (best < 0) best = a.seats[0];
      a.answers = [best];
      a.answer = best;
      return;
    }

    if (a.kind === KIND_CARDS) {
      // 弃牌：优先弃价值低的
      const n = Math.min(a.max, a.cards.length);
      const scored = [];
      for (let i = 0; i < a.cards.length; i++) {
        scored.push({ i: i, v: this.cardValue(a.cards[i]) });
      }
      scored.sort((x, y) => x.v - y.v);
      const out = [];
      for (let k = 0; k < n; k++) out.push(scored[k].i);
      out.sort((x, y) => x - y);
      a.answers = out;
      a.answer = out.length ? out[0] : -1;
      return;
    }

    if (a.kind === KIND_OPTION) {
      a.answer = 0;
      return;
    }

    // 是/否
    a.answer = 0;
  },

  cardValue(c) {
    if (c.isPeach()) return 10;
    if (c.isDodge()) return 8;
    if (c.isSlash()) return 6;
    if (isEquip(c.kind)) return 5;
    return 4;
  }
});



General.loadBuiltin();
let ok = 0, fail = 0;

function build(n) {
  const eng = new Engine();
  const heroes = [];
  const all = General.all();
  for (let i = 0; i < n; i++) {
    const h = new Hero(i);
    h.name = i === 0 ? '我' : ('电脑' + i);
    const g = all[i % all.length];
    h.general = g.name;
    h.faction = g.faction;
    h.maxHp = g.maxHp;
    h.hp = g.maxHp;
    h.role = i === 0 ? 'king' : 'rebel';
    h.king = i === 0;
    h.customs = g.customs.slice();
    heroes.push(h);
  }
  eng.start(heroes);
  return eng;
}

// 1) 牌种常量与牌名对得上（截图里出现「牌70」就是这里错了）
try {
  let bad = [];
  for (const k in SGS_DATA.NAMES) {
    const n = SGS_DATA.NAMES[k];
    if (!n || n.indexOf('未知') >= 0) bad.push(k);
  }
  // 牌堆里出现的每种牌都必须有名字
  const kinds = {};
  for (const a of SGS_DATA.DECK) kinds[a[2]] = 1;
  for (const k in kinds) {
    if (!SGS_DATA.NAMES[k]) bad.push(k);
  }
  if (bad.length) {
    console.log('  [FAIL] 这些牌种没有中文名:', bad.join(','));
    fail++;
  } else {
    console.log('  [OK] 牌名齐全，共', Object.keys(SGS_DATA.NAMES).length, '种');
    ok++;
  }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 2) 装备分类正确
try {
  const checks = [
    [K.CROSSBOW, '诸葛连弩', true, 0],
    [K.EIGHT_DIAGRAM, '八卦阵', false, 1],
    [K.CHITU, '赤兔', false, 2],
    [K.JUE_YING, '绝影', false, 3]
  ];
  let bad = [];
  for (const [k, nm, isW, slot] of checks) {
    if (cardName(k) !== nm) bad.push(nm + ' 名字错:' + cardName(k));
    if (isWeapon(k) !== isW) bad.push(nm + ' 武器判断错');
    if (equipSlot(k) !== slot) bad.push(nm + ' 槽位错:' + equipSlot(k));
  }
  if (bad.length) { console.log('  [FAIL]', bad.join('; ')); fail++; }
  else { console.log('  [OK] 装备分类正确（武器/防具/-1马/+1马）'); ok++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 3) 引擎能跑完一局
try {
  const eng = build(5);
  eng.responder = (a) => eng.aiAnswer(a);
  eng.run();
  if (eng.over) { console.log('  [OK] 跑完一局，胜者座位 =', eng.winner); ok++; }
  else { console.log('  [FAIL] 对局没结束'); fail++; }
} catch (e) { console.log('  [FAIL] 引擎异常:', e.message); fail++; }

// 4) 牌堆数量
try {
  const d = new Deck();
  if (d.size() === SGS_DATA.DECK.length) { console.log('  [OK] 牌堆', d.size(), '张'); ok++; }
  else { console.log('  [FAIL] 牌堆数量不对', d.size()); fail++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 5) 距离/马效果
try {
  const eng = build(4);
  const a = eng.players[0], b = eng.players[2];   // 隔一个人，距离才是 2
  const d1 = eng.distance(a, b);
  a.equips.push(new Card(900, 0, 5, K.CHITU));       // 赤兔 -1
  const d2 = eng.distance(a, b);
  b.equips.push(new Card(901, 0, 5, K.JUE_YING));    // 绝影 +1
  const d3 = eng.distance(a, b);
  if (d2 < d1 && d3 > d2) { console.log('  [OK] 马效果：', d1, '→', d2, '→', d3); ok++; }
  else { console.log('  [FAIL] 马效果不对：', d1, d2, d3); fail++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 6) 装备同部位替换
try {
  const eng = build(3);
  const h = eng.players[0];
  eng.equipCard(h, new Card(910, 0, 5, K.CROSSBOW));
  eng.equipCard(h, new Card(911, 0, 6, K.QINGGANG));
  const weapons = h.equips.filter(c => isWeapon(c.kind)).length;
  if (weapons === 1) { console.log('  [OK] 同部位替换，武器数 = 1'); ok++; }
  else { console.log('  [FAIL] 武器数 =', weapons); fail++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 7) 八卦阵：判定红色视为闪
try {
  const eng = build(4);
  const tgt = eng.players[1];
  tgt.equips.push(new Card(920, 0, 2, K.EIGHT_DIAGRAM));
  let dodged = 0, saved = 0;
  for (let i = 0; i < 60; i++) {
    eng.responder = (a) => { a.answer = 0; };   // 总是发动八卦阵
    if (eng.askDodge(tgt, null)) dodged++; else saved++;
  }
  if (dodged > 0 && saved > 0) {
    console.log('  [OK] 八卦阵：视为闪', dodged, '次，判定失败', saved, '次');
    ok++;
  } else {
    console.log('  [FAIL] 八卦阵没有随机性 dodged=' + dodged + ' saved=' + saved);
    fail++;
  }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

// 8) 万枢 equipTo
try {
  const eng = build(3);
  const me = eng.players[0], tgt = eng.players[1];
  me.hand.push(new Card(930, 2, 7, K.SLASH));
  const cs = CustomSkill.parse({ name: '万枢', trigger: 'active', effects: [{ act: 'equipTo' }] });
  eng.responder = (a) => {
    if (a.kind === KIND_SEATS) { a.answers = [tgt.seat]; a.answer = tgt.seat; }
    else if (a.kind === KIND_CARDS) { a.answers = [a.cards.length - 1]; a.answer = 0; }
    else a.answer = 0;
  };
  const before = tgt.equips.length;
  eng.runCustomSkill(me, cs);
  if (tgt.equips.length === before + 1) {
    console.log('  [OK] 万枢装备区操作：', tgt.equips[tgt.equips.length - 1].name());
    ok++;
  } else { console.log('  [FAIL] 万枢没装上去'); fail++; }
} catch (e) { console.log('  [FAIL] 万枢异常:', e.message); fail++; }

// 9) 是/否
try {
  const a = new Ask(KIND_YESNO, 0, 'x', 't', '');
  a.answer = 1; a.clamp();
  const no = a.answer;
  a.answer = 0; a.clamp();
  const yes = a.answer;
  if (no === 1 && yes === 0) { console.log('  [OK] 是/否：不发动=1 发动=0'); ok++; }
  else { console.log('  [FAIL] 是/否错误 no=', no, 'yes=', yes); fail++; }
} catch (e) { console.log('  [FAIL]', e.message); fail++; }

console.log(fail === 0 ? 'WEBCHECK OK (' + ok + ')' : 'WEBCHECK FAILED (' + fail + ')');
process.exit(fail === 0 ? 0 : 1);
