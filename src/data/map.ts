import type { Language } from "./localization";
import type { SceneKind } from "./levels";

export type MapNpcCopy = {
  title: string;
  intro: string[];
};

export type MapNpcTheme = {
  base: string;
  accent: string;
  glow: string;
};

export type MapNpcDefinition = {
  id: number;
  sceneId: number;
  kind: SceneKind;
  defaultX: number;
  defaultY: number;
  locked: boolean;
  theme: MapNpcTheme;
  copy: Record<Language, MapNpcCopy>;
};

export type MapNpcLanguageOverride = {
  title?: string;
  intro?: string[];
  imageUrl?: string;
};

export type MapNpcOverride = {
  x?: number;
  y?: number;
  locked?: boolean;
  zh?: MapNpcLanguageOverride;
  en?: MapNpcLanguageOverride;
};

export type MapNpcOverrides = Record<number, MapNpcOverride>;

export const MAP_WORLD_WIDTH = 3680;

export const MAP_UI_COPY: Record<
  Language,
  {
    mapWorldTitle: string;
    mapWorldHint: string;
    mapNpcPrompt: string;
    mapNpcSelectedHint: string;
    mapModalKicker: string;
    mapModalCloseLabel: string;
    mapModalOpenEditor: string;
    mapModalImageAlt: string;
    mapEditorTargetLabel: string;
    mapEditorTargetStory: string;
    mapEditorTargetMap: string;
    mapEditorMapLabel: string;
    mapEditorNpcTitleLabel: string;
    mapEditorNpcIntroLabel: string;
    mapEditorNpcImageLabel: string;
    mapEditorNpcXLabel: string;
    mapEditorNpcYLabel: string;
    mapEditorNpcLockLabel: string;
    mapEditorNpcApply: string;
    mapEditorNpcReset: string;
    mapEditorNpcReady: string;
    mapEditorNpcEditing: string;
    mapEditorNpcUpdated: string;
    mapEditorNpcRestored: string;
    mapEditorDragHint: string;
    mapEditorMapLocked: string;
  }
> = {
  zh: {
    mapWorldTitle: "大地图 · 文物图鉴",
    mapWorldHint: "点击 NPC 查看介绍和图片，右上角编辑器可以拖动并锁定位置。",
    mapNpcPrompt: "点击查看",
    mapNpcSelectedHint: "已选中，可拖动",
    mapModalKicker: "地图图鉴",
    mapModalCloseLabel: "关闭",
    mapModalOpenEditor: "在编辑器中打开",
    mapModalImageAlt: "{title} 图片",
    mapEditorTargetLabel: "编辑内容类型",
    mapEditorTargetStory: "故事节点",
    mapEditorTargetMap: "地图 NPC",
    mapEditorMapLabel: "选择地图 NPC",
    mapEditorNpcTitleLabel: "标题",
    mapEditorNpcIntroLabel: "介绍内容",
    mapEditorNpcImageLabel: "图片地址",
    mapEditorNpcXLabel: "X 坐标",
    mapEditorNpcYLabel: "Y 坐标",
    mapEditorNpcLockLabel: "锁定位置",
    mapEditorNpcApply: "应用地图修改",
    mapEditorNpcReset: "恢复地图默认",
    mapEditorNpcReady: "可编辑地图 NPC 的标题、介绍、图片和位置。",
    mapEditorNpcEditing: "正在编辑 {npc}",
    mapEditorNpcUpdated: "已更新 {npc} 的地图内容和位置。",
    mapEditorNpcRestored: "已恢复 {npc} 的地图默认内容。",
    mapEditorDragHint: "拖动未锁定的 NPC 可直接调整位置。",
    mapEditorMapLocked: "当前位置已锁定，不能拖动。",
  },
  en: {
    mapWorldTitle: "World Map · Artifact Gallery",
    mapWorldHint: "Click any NPC to view the intro and image. The top-right editor can drag and lock positions.",
    mapNpcPrompt: "Click to view",
    mapNpcSelectedHint: "Selected NPC",
    mapModalKicker: "Map Gallery",
    mapModalCloseLabel: "Close",
    mapModalOpenEditor: "Open in editor",
    mapModalImageAlt: "{title} image",
    mapEditorTargetLabel: "Edit Content Type",
    mapEditorTargetStory: "Story Node",
    mapEditorTargetMap: "Map NPC",
    mapEditorMapLabel: "Choose Map NPC",
    mapEditorNpcTitleLabel: "Title",
    mapEditorNpcIntroLabel: "Intro Text",
    mapEditorNpcImageLabel: "Image URL",
    mapEditorNpcXLabel: "X Position",
    mapEditorNpcYLabel: "Y Position",
    mapEditorNpcLockLabel: "Lock Position",
    mapEditorNpcApply: "Apply Map Changes",
    mapEditorNpcReset: "Restore Map Default",
    mapEditorNpcReady: "You can edit the map NPC title, intro, image, and position.",
    mapEditorNpcEditing: "Editing {npc}",
    mapEditorNpcUpdated: "Updated the map content and position for {npc}.",
    mapEditorNpcRestored: "Restored the map default for {npc}.",
    mapEditorDragHint: "Drag an unlocked NPC to reposition it directly.",
    mapEditorMapLocked: "This position is locked and cannot be dragged.",
  },
};

export const MAP_NPCS: MapNpcDefinition[] = [
  {
    id: 0,
    sceneId: 0,
    kind: "house",
    defaultX: 240,
    defaultY: 82,
    locked: false,
    theme: {
      base: "#d87e4a",
      accent: "#ffd6ad",
      glow: "#fff4e7",
    },
    copy: {
      zh: {
        title: "陶幼羊",
        intro: [
          "陶幼羊是本作主角。",
          "它从陶屋醒来，沿着线索去寻找母亲。",
        ],
      },
      en: {
        title: "Tao Young Sheep",
        intro: [
          "Tao Young Sheep is the main character.",
          "It wakes up in the pottery house and follows the clues to find Mother Sheep.",
        ],
      },
    },
  },
  {
    id: 1,
    sceneId: 1,
    kind: "pig",
    defaultX: 720,
    defaultY: 40,
    locked: false,
    theme: {
      base: "#d86b59",
      accent: "#ffe2d8",
      glow: "#fff3ef",
    },
    copy: {
      zh: {
        title: "红陶猪",
        intro: [
          "红陶猪守在院内猪圈。",
          "它告诉小羊，妈妈往水井方向去了。",
        ],
      },
      en: {
        title: "Red Pottery Pig",
        intro: [
          "The red pottery pig stays in the courtyard pen.",
          "It tells the little sheep that Mother Sheep headed toward the well.",
        ],
      },
    },
  },
  {
    id: 2,
    sceneId: 2,
    kind: "sheep-zun",
    defaultX: 1200,
    defaultY: 70,
    locked: false,
    theme: {
      base: "#b7b1a0",
      accent: "#ece4d2",
      glow: "#faf7f0",
    },
    copy: {
      zh: {
        title: "汉灰陶卧羊尊",
        intro: [
          "它看起来像羊，但其实是盛装器物。",
          "造型有趣，却不是陶幼羊的妈妈。",
        ],
      },
      en: {
        title: "Gray Pottery Reclining Sheep Zun",
        intro: [
          "It looks like a sheep, but it is really a vessel.",
          "Its shape is playful, yet it is not Mother Sheep.",
        ],
      },
    },
  },
  {
    id: 3,
    sceneId: 3,
    kind: "dog",
    defaultX: 1660,
    defaultY: 50,
    locked: false,
    theme: {
      base: "#b08a66",
      accent: "#f1e1bf",
      glow: "#fff6e7",
    },
    copy: {
      zh: {
        title: "东汉陶灶狗",
        intro: [
          "陶灶狗守在陶灶旁。",
          "它摇摇尾巴，提醒小羊去街市看看。",
        ],
      },
      en: {
        title: "Han Pottery Stove Dog",
        intro: [
          "The stove dog guards the hearth.",
          "It wags its tail and points the little sheep toward the market.",
        ],
      },
    },
  },
  {
    id: 4,
    sceneId: 4,
    kind: "wine-zun",
    defaultX: 2140,
    defaultY: 72,
    locked: false,
    theme: {
      base: "#d3b7f5",
      accent: "#fff2c8",
      glow: "#faf3ff",
    },
    copy: {
      zh: {
        title: "彩绘陶卧羊尊",
        intro: [
          "彩绘让它看起来很特别。",
          "它曾插蜡烛、装酒，也不是妈妈。",
        ],
      },
      en: {
        title: "Painted Pottery Reclining Sheep Zun",
        intro: [
          "Its painted surface makes it stand out.",
          "It once held wine and candles, so it is not Mother Sheep either.",
        ],
      },
    },
  },
  {
    id: 5,
    sceneId: 5,
    kind: "figurine",
    defaultX: 2600,
    defaultY: 70,
    locked: false,
    theme: {
      base: "#9c7c5d",
      accent: "#e9d0ad",
      glow: "#fff5e1",
    },
    copy: {
      zh: {
        title: "陶俑",
        intro: [
          "陶俑继续为小羊指路。",
          "线索把路线引向水田方向。",
        ],
      },
      en: {
        title: "Pottery Figurine",
        intro: [
          "The pottery figurine continues to guide the little sheep.",
          "The clue points the route toward the water fields.",
        ],
      },
    },
  },
  {
    id: 6,
    sceneId: 6,
    kind: "brown-sheep",
    defaultX: 3090,
    defaultY: 66,
    locked: false,
    theme: {
      base: "#8a6a44",
      accent: "#f0dcc0",
      glow: "#fff7ef",
    },
    copy: {
      zh: {
        title: "褐釉陶羊",
        intro: [
          "这只羊的釉色、腿脚和姿态都不一样。",
          "远处传来了真正妈妈的叫声。",
        ],
      },
      en: {
        title: "Brown-Glazed Sheep",
        intro: [
          "Its glaze color, legs, and posture are all different.",
          "A real mother's call can be heard from afar.",
        ],
      },
    },
  },
  {
    id: 7,
    sceneId: 7,
    kind: "mother-sheep",
    defaultX: 3460,
    defaultY: 76,
    locked: false,
    theme: {
      base: "#e8d7c0",
      accent: "#fff6e4",
      glow: "#fffbf3",
    },
    copy: {
      zh: {
        title: "陶母羊",
        intro: [
          "陶母羊终于出现。",
          "母子团圆，故事在这里回到家。",
        ],
      },
      en: {
        title: "Mother Sheep",
        intro: [
          "Mother Sheep finally appears.",
          "Mother and child reunite, and the story returns home.",
        ],
      },
    },
  },
];
