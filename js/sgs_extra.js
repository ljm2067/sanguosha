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
