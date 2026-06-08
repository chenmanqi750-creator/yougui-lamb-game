export type Language = "zh" | "en";

export type SceneCopy = {
  title: string;
  subtitle: string;
  dialogue: string[];
  cardTitle: string;
  cardFacts: string[];
  unlockHint: string;
  rewardText?: string[];
};

export type UiCopy = {
  documentTitle: string;
  title: string;
  orientationBadge: string;
  orientationTitle: string;
  orientationBody: string;
  reset: string;
  editorToggle: string;
  stageLoading: string;
  hintLandscape: string;
  hintRewardReady: string;
  hintRewardShown: string;
  hintReunion: string;
  hintUnlocked: string;
  hintInteract: string;
  hintDefault: string;
  dialogKicker: string;
  dialogConfirm: string;
  dialogCloseLabel: string;
  rewardKicker: string;
  rewardCloseLabel: string;
  rewardRestart: string;
  rewardClaim: string;
  rewardTitle: string;
  rewardPreviewTitle: string;
  rewardPreviewHint: string;
  rewardGalleryTitle: string;
  rewardBadge: string;
  editorKicker: string;
  editorTitle: string;
  editorSceneTitle: string;
  editorSceneSelectionLabel: string;
  editorSceneAssetLabel: string;
  editorSceneAssetNameLabel: string;
  editorSceneAssetXLabel: string;
  editorSceneAssetYLabel: string;
  editorSceneAssetWidthLabel: string;
  editorSceneAssetHeightLabel: string;
  editorSceneAssetColorALabel: string;
  editorSceneAssetColorBLabel: string;
  editorSceneAssetOpacityLabel: string;
  editorSceneAssetImageLabel: string;
  editorSceneAssetFileLabel: string;
  editorSceneAssetLockedLabel: string;
  editorSceneAssetPersistLabel: string;
  editorDeveloperModeLabel: string;
  editorDeveloperModeOn: string;
  editorDeveloperModeOff: string;
  editorSceneAssetApply: string;
  editorSceneAssetReset: string;
  editorSceneAssetTip: string;
  editorSceneAssetReady: string;
  editorSceneAssetEditing: string;
  editorSceneAssetUpdated: string;
  editorSceneAssetRestored: string;
  editorSceneAssetTempSaved: string;
  editorSceneLabel: string;
  editorDialogueLabel: string;
  editorCardTitleLabel: string;
  editorCardFactsLabel: string;
  editorDialoguePlaceholder: string;
  editorCardFactsPlaceholder: string;
  editorApply: string;
  editorReset: string;
  editorReady: string;
  editorEditing: string;
  editorUpdated: string;
  editorRestored: string;
  editorToggleOpen: string;
  editorToggleClose: string;
  editorToggleToEn: string;
  editorToggleToZh: string;
  languageToggleToEn: string;
  languageToggleToZh: string;
  canvasAriaLabel: string;
};

export const UI_COPY: Record<Language, UiCopy> = {
  zh: {
    documentTitle: "咩有归：小羊寻母记",
    title: "咩有归：小羊寻母记",
    orientationBadge: "请横屏游玩",
    orientationTitle: "请把手机旋转为横屏",
    orientationBody: "本原型是横向 2D side-scroller，横屏后可以拖动轮盘移动、点击 NPC 对话。",
    reset: "重开",
    editorToggle: "编辑内容",
    stageLoading: "准备中",
    hintLandscape: "请横屏后继续游戏",
    hintRewardReady: "点击领取你的专属贺卡",
    hintRewardShown: "奖励卡已展示，可重新开始",
    hintReunion: "团圆动画播放中",
    hintUnlocked: "前方空气墙已解除，继续向右",
    hintInteract: "点击人物或头顶气泡开始对话",
    hintDefault: "向右移动，靠近角色后点击对话",
    dialogKicker: "文物卡片",
    dialogConfirm: "知道了，继续前进",
    dialogCloseLabel: "关闭",
    rewardKicker: "尾声奖励",
    rewardCloseLabel: "关闭",
    rewardRestart: "重新开始",
    rewardClaim: "点击领取你的专属贺卡",
    rewardTitle: "东汉陶羊电子祝福卡",
    rewardPreviewTitle: "贺卡已生成",
    rewardPreviewHint: "点击领取你的专属贺卡",
    rewardGalleryTitle: "文物图鉴",
    rewardBadge: "东汉陶羊",
    editorKicker: "角落工具",
    editorTitle: "编辑当前节点文案",
    editorSceneTitle: "编辑场景元素",
    editorSceneSelectionLabel: "选择当前场景",
    editorSceneAssetLabel: "场景元素",
    editorSceneAssetNameLabel: "显示名称",
    editorSceneAssetXLabel: "X 坐标",
    editorSceneAssetYLabel: "Y 坐标",
    editorSceneAssetWidthLabel: "宽度",
    editorSceneAssetHeightLabel: "高度",
    editorSceneAssetColorALabel: "颜色 A",
    editorSceneAssetColorBLabel: "颜色 B",
    editorSceneAssetOpacityLabel: "透明度",
    editorSceneAssetImageLabel: "图片地址",
    editorSceneAssetFileLabel: "上传照片",
    editorSceneAssetLockedLabel: "锁定位置",
    editorSceneAssetPersistLabel: "永久保存到本地",
    editorDeveloperModeLabel: "开发者模式",
    editorDeveloperModeOn: "开发者模式已开启：可无视空气墙直接前进",
    editorDeveloperModeOff: "开发者模式已关闭：需要按流程触发对话",
    editorSceneAssetApply: "应用修改",
    editorSceneAssetReset: "恢复默认",
    editorSceneAssetTip: "点击画布中的天空、地面、房屋或主角，编辑器会自动跳到对应项。",
    editorSceneAssetReady: "可直接点击画面中的天空、地面、房屋或主角进行编辑。",
    editorSceneAssetEditing: "正在编辑 {asset}",
    editorSceneAssetUpdated: "已更新 {asset} 的场景元素。",
    editorSceneAssetRestored: "已恢复 {asset} 的默认场景元素。",
    editorSceneAssetTempSaved: "当前只做了预览修改，没有永久保存到本地。",
    editorSceneLabel: "选择场景",
    editorDialogueLabel: "对话内容",
    editorCardTitleLabel: "卡片标题",
    editorCardFactsLabel: "卡片内容",
    editorDialoguePlaceholder: "每行一句，对话气泡会逐句播放",
    editorCardFactsPlaceholder: "每行一条，显示在文物卡片里",
    editorApply: "应用修改",
    editorReset: "恢复默认",
    editorReady: "可直接修改当前节点的对话和卡片内容。",
    editorEditing: "正在编辑 {scene}",
    editorUpdated: "已更新 {scene} 的对话和卡片内容。",
    editorRestored: "已恢复 {scene} 的默认内容。",
    editorToggleOpen: "编辑内容",
    editorToggleClose: "收起编辑",
    editorToggleToEn: "EN",
    editorToggleToZh: "中文",
    languageToggleToEn: "English",
    languageToggleToZh: "中文",
    canvasAriaLabel: "咩有归：小羊寻母记游戏画面",
  },
  en: {
    documentTitle: "Mei You Gui: Little Sheep's Search for Mother",
    title: "Mei You Gui: Little Sheep's Search for Mother",
    orientationBadge: "Landscape Only",
    orientationTitle: "Please rotate your phone to landscape",
    orientationBody:
      "This prototype is a horizontal 2D side-scroller. In landscape mode, drag the joystick to move and click NPCs to talk.",
    reset: "Restart",
    editorToggle: "Edit Content",
    stageLoading: "Loading",
    hintLandscape: "Please continue in landscape mode",
    hintRewardReady: "Tap to claim your exclusive card",
    hintRewardShown: "The reward card is shown. You can restart.",
    hintReunion: "Reunion animation playing",
    hintUnlocked: "The air wall is open. Keep moving right.",
    hintInteract: "Click a character or the bubble above them to talk",
    hintDefault: "Move right and click a character to start the conversation",
    dialogKicker: "Artifact Card",
    dialogConfirm: "Got it, continue",
    dialogCloseLabel: "Close",
    rewardKicker: "Final Reward",
    rewardCloseLabel: "Close",
    rewardRestart: "Restart",
    rewardClaim: "Tap to Claim Your Exclusive Card",
    rewardTitle: "Han Dynasty Sheep Blessing Card",
    rewardPreviewTitle: "Card Ready",
    rewardPreviewHint: "Tap to claim your exclusive card",
    rewardGalleryTitle: "Artifact Gallery",
    rewardBadge: "Han Sheep",
    editorKicker: "Corner Tool",
    editorTitle: "Edit Current Node Text",
    editorSceneTitle: "Edit Scene Elements",
    editorSceneSelectionLabel: "Choose Current Scene",
    editorSceneAssetLabel: "Scene Asset",
    editorSceneAssetNameLabel: "Display Name",
    editorSceneAssetXLabel: "X Position",
    editorSceneAssetYLabel: "Y Position",
    editorSceneAssetWidthLabel: "Width",
    editorSceneAssetHeightLabel: "Height",
    editorSceneAssetColorALabel: "Color A",
    editorSceneAssetColorBLabel: "Color B",
    editorSceneAssetOpacityLabel: "Opacity",
    editorSceneAssetImageLabel: "Image URL",
    editorSceneAssetFileLabel: "Upload Photo",
    editorSceneAssetLockedLabel: "Lock Position",
    editorSceneAssetPersistLabel: "Save locally",
    editorDeveloperModeLabel: "Developer Mode",
    editorDeveloperModeOn: "Developer mode is on: you can ignore air walls and move on.",
    editorDeveloperModeOff: "Developer mode is off: follow the dialogue flow.",
    editorSceneAssetApply: "Apply Changes",
    editorSceneAssetReset: "Restore Default",
    editorSceneAssetTip: "Click the sky, ground, house, or main character on the canvas, and the editor will jump to that item.",
    editorSceneAssetReady: "You can click the sky, ground, house, or main character directly on the canvas to edit it.",
    editorSceneAssetEditing: "Editing {asset}",
    editorSceneAssetUpdated: "Updated the scene asset for {asset}.",
    editorSceneAssetRestored: "Restored the default scene asset for {asset}.",
    editorSceneAssetTempSaved: "Preview changes only. Nothing has been permanently saved locally.",
    editorSceneLabel: "Scene",
    editorDialogueLabel: "Dialogue",
    editorCardTitleLabel: "Card Title",
    editorCardFactsLabel: "Card Text",
    editorDialoguePlaceholder: "One line per sentence, the speech bubble will play them in order",
    editorCardFactsPlaceholder: "One line per item, shown on the artifact card",
    editorApply: "Apply Changes",
    editorReset: "Restore Defaults",
    editorReady: "You can edit the dialogue and card text for this node.",
    editorEditing: "Editing {scene}",
    editorUpdated: "Updated dialogue and card text for {scene}.",
    editorRestored: "Restored the default content for {scene}.",
    editorToggleOpen: "Edit Content",
    editorToggleClose: "Collapse Editor",
    editorToggleToEn: "EN",
    editorToggleToZh: "中文",
    languageToggleToEn: "English",
    languageToggleToZh: "中文",
    canvasAriaLabel: "Mei You Gui: Little Sheep's Search for Mother game screen",
  },
};

export const SCENE_COPY: Record<Language, Record<number, SceneCopy>> = {
  zh: {
    0: {
      title: "序幕",
      subtitle: "陶幼羊醒来，决定去找妈妈。",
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
    1: {
      title: "院内猪圈",
      subtitle: "红陶猪给出了第一条线索。",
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
    2: {
      title: "院中陶井",
      subtitle: "汉灰陶卧羊尊并不是妈妈。",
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
    3: {
      title: "陶灶旁",
      subtitle: "东汉陶灶狗带来下一段路的消息。",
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
    4: {
      title: "街市酒铺",
      subtitle: "彩绘陶卧羊尊也不是妈妈。",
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
    5: {
      title: "街市外",
      subtitle: "陶俑继续指向前方。",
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
    6: {
      title: "水田与船埠",
      subtitle: "褐釉陶羊不是妈妈，但听见了真正的叫声。",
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
    7: {
      title: "林边草坡",
      subtitle: "陶母羊终于出现。",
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
    },
    8: {
      title: "尾声",
      subtitle: "展示东汉陶羊奖励卡和文物图鉴。",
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
      rewardText: [
        "愿你带着好奇出发，也带着归处返回。",
        "愿每一件文物都成为温柔的线索。",
        "东汉陶羊电子祝福卡已送达。",
      ],
    },
  },
  en: {
    0: {
      title: "Prologue",
      subtitle: "Tao Young Sheep wakes up and decides to find Mother Sheep.",
      dialogue: [
        "Tao Young Sheep wakes up inside the pottery house.",
        "It remembers that Mother Sheep is missing, so it sets off at once.",
      ],
      cardTitle: "Tao Young Sheep",
      cardFacts: [
        "The protagonist of the story, racing, jumping, and following clues.",
        "First confirm who you are, then begin the search for your mother.",
      ],
      unlockHint: "Click the character to start the conversation. After it ends, you can move right.",
    },
    1: {
      title: "Pig Pen",
      subtitle: "The red pottery pig gives the first clue.",
      dialogue: [
        "The red pottery pig tells Tao Young Sheep that Mother Sheep headed toward the well.",
        "Listen to the clue before you continue onward.",
      ],
      cardTitle: "Red Pottery Pig",
      cardFacts: [
        "Animal pottery figures from the Han dynasty often appeared in furnishings and burial sets.",
        "In this story it provides the direction clue.",
      ],
      unlockHint: "After listening to the pig, the air wall will open.",
    },
    2: {
      title: "Courtyard Well",
      subtitle: "The gray pottery reclining sheep zun is not Mother Sheep.",
      dialogue: [
        "This is a vessel, not Tao Young Sheep's mother.",
        "It looks like a sheep, but it was made for storage and display.",
      ],
      cardTitle: "Gray Pottery Reclining Sheep Zun",
      cardFacts: [
        "This type of zun combines playful form with practical use.",
        "Its shape and purpose show that it is an artifact, not a mother.",
      ],
      unlockHint: "Finish identifying it before moving to the stove.",
    },
    3: {
      title: "By the Stove",
      subtitle: "The Han pottery stove dog points the way.",
      dialogue: [
        "The pottery dog wags its tail and suggests looking at the market street.",
        "The market is busy, and there may be more clues there.",
      ],
      cardTitle: "Han Pottery Stove Dog",
      cardFacts: [
        "Animal figures were often used in daily-life scenes, making them both lively and familiar.",
        "In the story it plays the role of a guide.",
      ],
      unlockHint: "After hearing the dog's clue, keep moving right.",
    },
    4: {
      title: "Market Wine Shop",
      subtitle: "The painted reclining sheep zun is not Mother Sheep either.",
      dialogue: [
        "This vessel once held wine and supported candles.",
        "It is not Mother Sheep, only another artifact to identify.",
      ],
      cardTitle: "Painted Pottery Reclining Sheep Zun",
      cardFacts: [
        "The painted surface and vessel shape together show the aesthetics of Han ceramics.",
        "It is an important misidentification in the story.",
      ],
      unlockHint: "After understanding its use, the air wall ahead disappears.",
    },
    5: {
      title: "Beyond the Market",
      subtitle: "The pottery figurine keeps pointing ahead.",
      dialogue: [
        "The pottery figurine points toward the water fields.",
        "The clue is getting closer, keep going right.",
      ],
      cardTitle: "Pottery Figurine",
      cardFacts: [
        "Pottery figurines often served as figures or scene carriers, reflecting everyday life in their era.",
        "It keeps the route moving toward the water fields.",
      ],
      unlockHint: "After the dialogue, keep searching for Mother Sheep.",
    },
    6: {
      title: "Water Fields & Pier",
      subtitle: "The brown-glazed sheep is not Mother Sheep, but its voice can be heard.",
      dialogue: [
        "This sheep has a different glaze color, leg shape, and posture.",
        "A real mother's call echoes from afar. Head to the grassy slope by the woods.",
      ],
      cardTitle: "Brown-Glazed Sheep",
      cardFacts: [
        "Color, form, and posture all help identify an artifact.",
        "Careful observation is the key to finding the correct target.",
      ],
      unlockHint: "Once you spot the difference, move toward the grassy slope.",
    },
    7: {
      title: "Woodland Slope",
      subtitle: "Mother Sheep finally appears.",
      dialogue: [
        "Tao Young Sheep has finally found Mother Sheep.",
        "Mother and child are reunited. Watch the reunion animation first.",
      ],
      cardTitle: "Mother Sheep",
      cardFacts: [
        "This is the true goal of the story.",
        "After the dialogue, a reunion animation will play before the finale.",
      ],
      unlockHint: "Click Mother Sheep to start the dialogue. After it ends, the reunion animation begins.",
    },
    8: {
      title: "Epilogue",
      subtitle: "Show the Han Dynasty sheep blessing card and artifact gallery.",
      dialogue: [
        "The story has reached a happy ending.",
        "Next, the reward card and artifact gallery will appear.",
      ],
      cardTitle: "Han Dynasty Sheep Blessing Card",
      cardFacts: [
        "The reward card is shown together with the artifact gallery.",
        "You can restart and follow the full route again.",
      ],
      unlockHint: "The reward will appear automatically.",
      rewardText: [
        "May curiosity guide your way and homecoming greet your return.",
        "May every artifact become a gentle clue.",
        "The Han Dynasty sheep e-blessing card has been delivered.",
      ],
    },
  },
};
