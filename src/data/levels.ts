export type SceneKind =
  | "house"
  | "pig"
  | "sheep-zun"
  | "dog"
  | "wine-zun"
  | "figurine"
  | "brown-sheep"
  | "mother-sheep"
  | "reward";

export interface ScenePalette {
  skyTop: string;
  skyBottom: string;
  groundTop: string;
  groundBottom: string;
  mist: string;
  accent: string;
  wall: string;
}

export interface SceneData {
  id: number;
  title: string;
  subtitle: string;
  kind: SceneKind;
  widthFactor: number;
  npcRatio: number;
  gateRatio: number;
  palette: ScenePalette;
  dialogue: string[];
  cardTitle: string;
  cardFacts: string[];
  unlockHint: string;
  rewardText?: string[];
  special?: "reunion" | "reward";
}

export const SCENES: SceneData[] = [
  {
    id: 0,
    title: "序幕",
    subtitle: "陶幼羊醒来，决定去找妈妈。",
    kind: "house",
    widthFactor: 0.98,
    npcRatio: 0.54,
    gateRatio: 0.92,
    palette: {
      skyTop: "#fbe2b4",
      skyBottom: "#f8f0dc",
      groundTop: "#9b7b4f",
      groundBottom: "#6e5432",
      mist: "rgba(255,255,255,0.25)",
      accent: "#d87e4a",
      wall: "rgba(255, 240, 190, 0.52)",
    },
    dialogue: [
      "陶幼羊从陶屋里醒来。",
      "它想起妈妈不见了，要立刻出发去找。",
    ],
    cardTitle: "陶幼羊",
    cardFacts: [
      "本作的主角，负责一路奔跑、跳跃和寻找线索。",
      "先确认自己的身份，再开始寻母之旅。",
    ],
    unlockHint: "点击角色开始对话，完成后就能往右走。",
  },
  {
    id: 1,
    title: "院内猪圈",
    subtitle: "红陶猪给出了第一条线索。",
    kind: "pig",
    widthFactor: 0.94,
    npcRatio: 0.48,
    gateRatio: 0.9,
    palette: {
      skyTop: "#f9d7b8",
      skyBottom: "#f7efe8",
      groundTop: "#a37447",
      groundBottom: "#6f4d2a",
      mist: "rgba(255,220,190,0.22)",
      accent: "#e06d4e",
      wall: "rgba(255, 250, 220, 0.52)",
    },
    dialogue: [
      "红陶猪告诉陶幼羊，妈妈往水井方向去了。",
      "先听完提示，再继续向前。",
    ],
    cardTitle: "红陶猪",
    cardFacts: [
      "汉代陶塑动物形象常见于陈设和随葬体系。",
      "它在剧情里负责提供方向线索。",
    ],
    unlockHint: "听完红陶猪的提示后，空气墙才会打开。",
  },
  {
    id: 2,
    title: "院中陶井",
    subtitle: "汉灰陶卧羊尊并不是妈妈。",
    kind: "sheep-zun",
    widthFactor: 1.02,
    npcRatio: 0.53,
    gateRatio: 0.9,
    palette: {
      skyTop: "#cadcf1",
      skyBottom: "#eef3f8",
      groundTop: "#8b7658",
      groundBottom: "#5f4c36",
      mist: "rgba(240,244,255,0.32)",
      accent: "#7d8ea1",
      wall: "rgba(235, 245, 255, 0.58)",
    },
    dialogue: [
      "这是一件器物，不是陶幼羊的妈妈。",
      "它像羊，但用途是盛装和陈设。",
    ],
    cardTitle: "汉灰陶卧羊尊",
    cardFacts: [
      "这类尊兼具造型趣味和实用功能。",
      "通过外形和用途，可以辨认它是文物，不是母亲。",
    ],
    unlockHint: "完成辨认后，才能往陶灶旁前进。",
  },
  {
    id: 3,
    title: "陶灶旁",
    subtitle: "东汉陶灶狗带来下一段路的消息。",
    kind: "dog",
    widthFactor: 0.9,
    npcRatio: 0.47,
    gateRatio: 0.91,
    palette: {
      skyTop: "#f5d4b4",
      skyBottom: "#fff1df",
      groundTop: "#8f6941",
      groundBottom: "#614326",
      mist: "rgba(255,245,230,0.18)",
      accent: "#ca7a3b",
      wall: "rgba(255, 238, 200, 0.52)",
    },
    dialogue: [
      "陶狗摇摇尾巴，示意可以去街市看看。",
      "街市热闹，也许能找到更多线索。",
    ],
    cardTitle: "东汉陶灶狗",
    cardFacts: [
      "动物形象常被用于生活场景，既亲切又生动。",
      "它在故事里承担“指路”的任务。",
    ],
    unlockHint: "听完陶狗的提示后，继续向右走。",
  },
  {
    id: 4,
    title: "街市酒铺",
    subtitle: "彩绘陶卧羊尊也不是妈妈。",
    kind: "wine-zun",
    widthFactor: 1.04,
    npcRatio: 0.56,
    gateRatio: 0.9,
    palette: {
      skyTop: "#d2b3ff",
      skyBottom: "#fff0db",
      groundTop: "#8b6247",
      groundBottom: "#5c3f2f",
      mist: "rgba(255, 236, 224, 0.18)",
      accent: "#8d65c7",
      wall: "rgba(245, 235, 255, 0.55)",
    },
    dialogue: [
      "这件器物曾插蜡烛、装酒。",
      "它不是妈妈，只是另一件需要辨认的文物。",
    ],
    cardTitle: "彩绘陶卧羊尊",
    cardFacts: [
      "彩绘和器形一起，展现汉代器物的审美表达。",
      "它是本作的重要误认角色。",
    ],
    unlockHint: "区分用途后，前面的空气墙就会消失。",
  },
  {
    id: 5,
    title: "街市外",
    subtitle: "陶俑继续指向前方。",
    kind: "figurine",
    widthFactor: 0.96,
    npcRatio: 0.5,
    gateRatio: 0.89,
    palette: {
      skyTop: "#cde4ff",
      skyBottom: "#f3f8ff",
      groundTop: "#8e7450",
      groundBottom: "#5e472f",
      mist: "rgba(220,235,255,0.25)",
      accent: "#5f93d4",
      wall: "rgba(235, 245, 255, 0.5)",
    },
    dialogue: [
      "陶俑指向水田那边。",
      "线索越来越近了，继续往右走。",
    ],
    cardTitle: "陶俑",
    cardFacts: [
      "陶俑常作为人物或场景的载体，反映时代生活。",
      "它负责把路线继续推进到水田方向。",
    ],
    unlockHint: "对话结束后，继续向前找妈妈。",
  },
  {
    id: 6,
    title: "水田与船埠",
    subtitle: "褐釉陶羊不是妈妈，但听见了真正的叫声。",
    kind: "brown-sheep",
    widthFactor: 1.08,
    npcRatio: 0.55,
    gateRatio: 0.9,
    palette: {
      skyTop: "#98c2ef",
      skyBottom: "#eaf6ff",
      groundTop: "#6d8a5a",
      groundBottom: "#405337",
      mist: "rgba(255,255,255,0.18)",
      accent: "#9a7b4f",
      wall: "rgba(235, 255, 240, 0.56)",
    },
    dialogue: [
      "这只羊的釉色、腿脚和姿态都不一样。",
      "远处传来真正妈妈的叫声，快去林边草坡。",
    ],
    cardTitle: "褐釉陶羊",
    cardFacts: [
      "釉色、造型和姿态都能帮助辨认文物。",
      "细节观察，是找到正确目标的重要方法。",
    ],
    unlockHint: "确认差异后，就能往林边草坡前进。",
  },
  {
    id: 7,
    title: "林边草坡",
    subtitle: "陶母羊终于出现。",
    kind: "mother-sheep",
    widthFactor: 1,
    npcRatio: 0.54,
    gateRatio: 0.9,
    palette: {
      skyTop: "#a8e0d3",
      skyBottom: "#eefbf7",
      groundTop: "#78986a",
      groundBottom: "#49604d",
      mist: "rgba(245,255,250,0.22)",
      accent: "#54b39c",
      wall: "rgba(230, 255, 246, 0.55)",
    },
    dialogue: [
      "陶幼羊终于找到妈妈了。",
      "母子重逢，先静静看完团圆动画。",
    ],
    cardTitle: "陶母羊",
    cardFacts: [
      "这是故事里的真正目标。",
      "完成对话后，会先触发团圆动画，再进入尾声。",
    ],
    unlockHint: "点击陶母羊开始对话，完成后会进入团圆动画。",
    special: "reunion",
  },
  {
    id: 8,
    title: "尾声",
    subtitle: "展示东汉陶羊奖励卡和文物图鉴。",
    kind: "reward",
    widthFactor: 0.86,
    npcRatio: 0.5,
    gateRatio: 0.9,
    palette: {
      skyTop: "#ffe3b3",
      skyBottom: "#fffaf1",
      groundTop: "#9f7b56",
      groundBottom: "#6d543a",
      mist: "rgba(255,255,255,0.32)",
      accent: "#d08b49",
      wall: "rgba(255, 247, 230, 0.48)",
    },
    dialogue: [
      "故事已经圆满结束。",
      "下面会展示奖励卡和文物图鉴。",
    ],
    cardTitle: "东汉陶羊奖励卡",
    cardFacts: [
      "奖励卡会和文物图鉴一起展示。",
      "可以重开，再走一遍完整路线。",
    ],
    unlockHint: "奖励内容会自动出现。",
    special: "reward",
    rewardText: [
      "愿你带着好奇出发，也带着归处返回。",
      "愿每一件文物都成为温柔的线索。",
      "东汉陶羊电子祝福卡已送达。",
    ],
  },
];

export const SAVE_KEY = "yougui-lamb-game-save-v1";
