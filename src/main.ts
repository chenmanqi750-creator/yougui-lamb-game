import "./styles.css";
import { SCENES, SAVE_KEY, type SceneData } from "./data/levels";
import { SCENE_COPY, UI_COPY, type Language } from "./data/localization";
import {
  MAP_NPCS,
  MAP_UI_COPY,
  MAP_WORLD_WIDTH,
  type MapNpcDefinition,
  type MapNpcLanguageOverride,
  type MapNpcOverride,
  type MapNpcOverrides,
} from "./data/map";
import {
  STORY_BACKGROUND_IMAGE_URL,
  getStoryNpcImageUrl,
  getStoryPropImageUrl,
} from "./data/storyAssets";
import { createDialogBubble, type DialogBubbleApi } from "./dialogBubble";

type SaveState = {
  sceneIndex: number;
  sceneProgress: number;
  sceneUnlocked: boolean;
  unlockedScenes?: boolean[];
  rewardPending: boolean;
  rewardShown: boolean;
  language: Language;
  developerMode?: boolean;
  mode?: "story" | "map";
  mapPlayerX?: number;
};

type EditableStorageBundle = {
  version: 1;
  exportedAt: string;
  storage: Partial<Record<string, string>>;
};

type InputState = {
  left: boolean;
  right: boolean;
  jumpQueued: boolean;
  moveAxis: number;
};

type SceneLayout = SceneData & {
  startX: number;
  endX: number;
  width: number;
  npcX: number;
  gateX: number;
};

type Layout = {
  scenes: SceneLayout[];
  groundY: number;
  worldWidth: number;
};

type GameMode = "story" | "map";

type MapNpcRuntime = MapNpcDefinition & {
  x: number;
  y: number;
  locked: boolean;
  title: string;
  intro: string[];
  imageUrl: string;
};

type MapLayout = {
  npcs: MapNpcRuntime[];
  groundY: number;
  worldWidth: number;
};

type Player = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  facing: -1 | 1;
  onGround: boolean;
};

type SceneOverride = {
  title?: string;
  subtitle?: string;
  dialogue?: string[];
  cardTitle?: string;
  cardFacts?: string[];
  unlockHint?: string;
  rewardText?: string[];
  assets?: Partial<Record<SceneAssetKey, SceneAssetOverride>>;
};

type SceneOverrides = Record<number, SceneOverride>;

type SceneAssetKey = "background" | "prop" | "npc" | "player";

type SceneAssetOverride = {
  name?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  imageUrl?: string;
  colorA?: string;
  colorB?: string;
  opacity?: number;
  locked?: boolean;
};

type SceneAssetOverrides = Record<number, Partial<Record<SceneAssetKey, SceneAssetOverride>>>;
type SceneAssetState = {
  key: SceneAssetKey;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  colorA: string;
  colorB: string;
  opacity: number;
  imageUrl: string;
  locked: boolean;
};

type EditorTarget = "story" | "map" | "scene";

const app = document.getElementById("app") as HTMLDivElement;
const canvas = document.getElementById("game-canvas") as HTMLCanvasElement;
const playerSprite = document.getElementById("player-sprite") as HTMLImageElement;
const stageText = document.getElementById("stage-text") as HTMLDivElement;
const hintText = document.getElementById("hint-text") as HTMLDivElement;
const orientationOverlay = document.getElementById("orientation-overlay") as HTMLDivElement;
const dialogModal = document.getElementById("dialog-modal") as HTMLDivElement;
const dialogTitle = document.getElementById("dialog-title") as HTMLHeadingElement;
const dialogBody = document.getElementById("dialog-body") as HTMLDivElement;
const dialogFact = document.getElementById("dialog-fact") as HTMLDivElement;
const mapModal = document.getElementById("map-modal") as HTMLDivElement;
const mapModalTitle = document.getElementById("map-modal-title") as HTMLHeadingElement;
const mapModalBody = document.getElementById("map-modal-body") as HTMLDivElement;
const mapModalImage = document.getElementById("map-modal-image") as HTMLImageElement;
const openMapEditorButton = document.getElementById("open-map-editor") as HTMLButtonElement;
const rewardModal = document.getElementById("reward-modal") as HTMLDivElement;
const rewardBody = document.getElementById("reward-body") as HTMLDivElement;
const rewardClaimWrap = document.getElementById("reward-claim") as HTMLDivElement;
const rewardClaimButton = document.getElementById("reward-claim-button") as HTMLButtonElement;
const languageToggleButton = document.getElementById("language-toggle") as HTMLButtonElement;
const resetButton = document.getElementById("reset-button") as HTMLButtonElement;
const closeDialogButton = document.getElementById("close-dialog") as HTMLButtonElement;
const confirmDialogButton = document.getElementById("confirm-dialog") as HTMLButtonElement;
const closeRewardButton = document.getElementById("close-reward") as HTMLButtonElement;
const restartButton = document.getElementById("restart-button") as HTMLButtonElement;
const editorToggleButton = document.getElementById("editor-toggle") as HTMLButtonElement;
const editorPanel = document.getElementById("scene-editor") as HTMLDivElement;
const editorCloseButton = document.getElementById("editor-close") as HTMLButtonElement;
const editorTargetSelect = document.getElementById("editor-target-select") as HTMLSelectElement;
const editorSceneSelect = document.getElementById("editor-scene-select") as HTMLSelectElement;
const editorDialogue = document.getElementById("editor-dialogue") as HTMLTextAreaElement;
const editorCardTitle = document.getElementById("editor-card-title") as HTMLInputElement;
const editorCardFacts = document.getElementById("editor-card-facts") as HTMLTextAreaElement;
const editorSceneSection = document.getElementById("editor-scene-section") as HTMLDivElement;
const editorStorySection = document.getElementById("editor-story-section") as HTMLDivElement;
const editorMapSection = document.getElementById("editor-map-section") as HTMLDivElement;
const editorSceneAssetSelect = document.getElementById("editor-scene-asset-select") as HTMLSelectElement;
const editorSceneAssetName = document.getElementById("editor-scene-asset-name") as HTMLInputElement;
const editorSceneAssetX = document.getElementById("editor-scene-asset-x") as HTMLInputElement;
const editorSceneAssetY = document.getElementById("editor-scene-asset-y") as HTMLInputElement;
const editorSceneAssetWidth = document.getElementById("editor-scene-asset-width") as HTMLInputElement;
const editorSceneAssetHeight = document.getElementById("editor-scene-asset-height") as HTMLInputElement;
const editorSceneAssetScale = document.getElementById("editor-scene-asset-scale") as HTMLInputElement;
const editorSceneAssetColorA = document.getElementById("editor-scene-asset-color-a") as HTMLInputElement;
const editorSceneAssetColorB = document.getElementById("editor-scene-asset-color-b") as HTMLInputElement;
const editorSceneAssetOpacity = document.getElementById("editor-scene-asset-opacity") as HTMLInputElement;
const editorSceneAssetImage = document.getElementById("editor-scene-asset-image") as HTMLInputElement;
const editorSceneAssetFile = document.getElementById("editor-scene-asset-file") as HTMLInputElement;
const editorSceneAssetLocked = document.getElementById("editor-scene-asset-locked") as HTMLInputElement;
const editorSceneAssetPersist = document.getElementById("editor-scene-asset-persist") as HTMLInputElement;
const editorDeveloperModeTop = document.getElementById("editor-developer-mode-top") as HTMLInputElement | null;
const editorDeveloperMode =
  editorDeveloperModeTop ?? (document.getElementById("editor-developer-mode") as HTMLInputElement | null);
const editorSceneAssetApply = document.getElementById("editor-scene-asset-apply") as HTMLButtonElement;
const editorSceneAssetReset = document.getElementById("editor-scene-asset-reset") as HTMLButtonElement;
const editorMapSelect = document.getElementById("editor-map-select") as HTMLSelectElement;
const editorMapTitle = document.getElementById("editor-map-title") as HTMLInputElement;
const editorMapIntro = document.getElementById("editor-map-intro") as HTMLTextAreaElement;
const editorMapImage = document.getElementById("editor-map-image") as HTMLInputElement;
const editorMapX = document.getElementById("editor-map-x") as HTMLInputElement;
const editorMapY = document.getElementById("editor-map-y") as HTMLInputElement;
const editorMapLocked = document.getElementById("editor-map-locked") as HTMLInputElement;
const editorMapApplyButton = document.getElementById("editor-map-apply") as HTMLButtonElement;
const editorMapResetButton = document.getElementById("editor-map-reset") as HTMLButtonElement;
const editorExportButton = document.getElementById("editor-export") as HTMLButtonElement;
const editorImportButton = document.getElementById("editor-import") as HTMLButtonElement;
const editorImportFile = document.getElementById("editor-import-file") as HTMLInputElement;
const editorApplyButton = document.getElementById("editor-apply") as HTMLButtonElement;
const editorResetButton = document.getElementById("editor-reset") as HTMLButtonElement;
const editorStatus = document.getElementById("editor-status") as HTMLDivElement;
const titleLabel = document.querySelector(".title") as HTMLDivElement;
const dialogKicker = document.querySelector("#dialog-modal .modal-kicker") as HTMLDivElement;
const mapModalKicker = document.querySelector("#map-modal .modal-kicker") as HTMLDivElement;
const rewardKicker = document.querySelector("#reward-modal .modal-kicker") as HTMLDivElement;
const rewardTitle = document.getElementById("reward-title") as HTMLHeadingElement;
const orientationBadge = document.querySelector("#orientation-overlay .badge") as HTMLDivElement;
const orientationHeading = document.querySelector("#orientation-overlay h1") as HTMLHeadingElement;
const orientationBody = document.querySelector("#orientation-overlay p") as HTMLParagraphElement;
const editorKicker = document.querySelector(".scene-editor__kicker") as HTMLDivElement;
const editorTitle = document.querySelector(".scene-editor__title") as HTMLDivElement;
const editorSceneLabel = document.getElementById("editor-scene-label") as HTMLSpanElement;
const editorDialogueLabel = document.getElementById("editor-dialogue-label") as HTMLSpanElement;
const editorCardTitleLabel = document.getElementById("editor-card-title-label") as HTMLSpanElement;
const editorCardFactsLabel = document.getElementById("editor-card-facts-label") as HTMLSpanElement;
const editorTargetLabel = document.getElementById("editor-target-label") as HTMLSpanElement;
const editorMapLabel = document.getElementById("editor-map-label") as HTMLSpanElement;
const editorMapTitleLabel = document.getElementById("editor-map-title-label") as HTMLSpanElement;
const editorMapIntroLabel = document.getElementById("editor-map-intro-label") as HTMLSpanElement;
const editorMapImageLabel = document.getElementById("editor-map-image-label") as HTMLSpanElement;
const editorMapXLabel = document.getElementById("editor-map-x-label") as HTMLSpanElement;
const editorMapYLabel = document.getElementById("editor-map-y-label") as HTMLSpanElement;
const editorMapLockLabel = document.getElementById("editor-map-lock-label") as HTMLSpanElement;
const editorSceneTargetLabel = document.getElementById("editor-scene-target-label") as HTMLSpanElement;
const editorSceneAssetLabel = document.getElementById("editor-scene-asset-label") as HTMLSpanElement;
const editorSceneAssetNameLabel = document.getElementById("editor-scene-asset-name-label") as HTMLSpanElement;
const editorSceneAssetXLabel = document.getElementById("editor-scene-asset-x-label") as HTMLSpanElement;
const editorSceneAssetYLabel = document.getElementById("editor-scene-asset-y-label") as HTMLSpanElement;
const editorSceneAssetWidthLabel = document.getElementById("editor-scene-asset-width-label") as HTMLSpanElement;
const editorSceneAssetHeightLabel = document.getElementById("editor-scene-asset-height-label") as HTMLSpanElement;
const editorSceneAssetScaleLabel = document.getElementById("editor-scene-asset-scale-label") as HTMLSpanElement;
const editorSceneAssetScaleValue = document.getElementById("editor-scene-asset-scale-value") as HTMLSpanElement;
const editorSceneAssetColorALabel = document.getElementById("editor-scene-asset-color-a-label") as HTMLSpanElement;
const editorSceneAssetColorBLabel = document.getElementById("editor-scene-asset-color-b-label") as HTMLSpanElement;
const editorSceneAssetOpacityLabel = document.getElementById("editor-scene-asset-opacity-label") as HTMLSpanElement;
const editorSceneAssetImageLabel = document.getElementById("editor-scene-asset-image-label") as HTMLSpanElement;
const editorSceneAssetFileLabel = document.getElementById("editor-scene-asset-file-label") as HTMLSpanElement;
const editorSceneAssetLockedLabel = document.getElementById("editor-scene-asset-locked-label") as HTMLSpanElement;
const editorSceneAssetPersistLabel = document.getElementById("editor-scene-asset-persist-label") as HTMLSpanElement;
const editorDeveloperModeTopLabel = document.getElementById("editor-developer-mode-top-label") as HTMLSpanElement | null;
const editorDeveloperModeLabel =
  (editorDeveloperModeTopLabel ?? (document.getElementById("editor-developer-mode-label") as HTMLSpanElement | null));
const editorSceneAssetTip = document.getElementById("editor-scene-asset-tip") as HTMLDivElement;
const joystickBase = document.getElementById("joystick-base") as HTMLDivElement;
const joystickThumb = document.getElementById("joystick-thumb") as HTMLDivElement;
const closeMapButton = document.getElementById("close-map-modal") as HTMLButtonElement;

const ctx = canvas.getContext("2d");
if (!ctx) throw new Error("Canvas 2D context unavailable");

const bubble: DialogBubbleApi = createDialogBubble(app);

const input: InputState = {
  left: false,
  right: false,
  jumpQueued: false,
  moveAxis: 0,
};

const player: Player = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  width: 46,
  height: 64,
  facing: 1,
  onGround: true,
};

const GRAVITY = 1800;
const SPEED = 250;
const JUMP_SPEED = 620;
const REUNION_DURATION = 2200;
const JOYSTICK_MAX_DISTANCE = 48;
const PLAYER_SPRITE_VERSION = "20260608-12";
const SCENE_ASSET_VERSION = "20260608-16";
const SCENE_ASSET_MIGRATION_KEY = "yougui-lamb-game-scene-assets-migrated-v1";
const PLAYER_IDLE_IMAGE_URL = `/assets/player-idle.png?v=${PLAYER_SPRITE_VERSION}`;
const PLAYER_RUN_IMAGE_URL = `/assets/player-run.gif?v=${PLAYER_SPRITE_VERSION}`;
const PLAYER_DRAW_WIDTH = 115;
const PLAYER_DRAW_HEIGHT = 92;
const SAVE_VERSION = 3;
const EDITOR_SAVE_KEY = "yougui-lamb-game-scene-overrides-v3";
const MAP_EDITOR_SAVE_KEY = "yougui-lamb-game-map-overrides-v3";
const LANGUAGE_KEY = "yougui-lamb-game-language-v1";
const EDITABLE_STORAGE_KEYS = [SAVE_KEY, EDITOR_SAVE_KEY, MAP_EDITOR_SAVE_KEY, LANGUAGE_KEY] as const;
const SCENE_ASSET_KEYS: SceneAssetKey[] = ["background", "prop", "npc", "player"];
const EDITOR_SCENE_ASSET_KEYS: SceneAssetKey[] = ["background", "prop", "npc"];
let language: Language = loadLanguage();

let sceneOverrides = loadSceneOverrides();
let sceneAssetOverrides = loadSceneAssetOverrides();
migrateSceneBackdropDefaults();
let layout = buildLayout();
let mapOverrides = loadMapOverrides();
let mapLayout = buildMapLayout();
let gameMode: GameMode = "story";
let sceneIndex = 0;
let sceneUnlocked = false;
let sceneUnlockStates = new Array(SCENES.length).fill(false);
let rewardPending = false;
let rewardShown = false;
let developerMode = false;
let dialogOpen = false;
let activeDialogSceneIndex = 0;
let dialogLineIndex = 0;
let reunionMode = false;
let reunionStart = 0;
let gateRevealUntil = 0;
let cameraX = 0;
let lastTime = performance.now();
let lastPlayerMotionAt = performance.now();
let dpr = window.devicePixelRatio || 1;
let saveTimer: number | undefined;
let joystickPointerId: number | null = null;
let joystickActive = false;
let clearJoystickStateRef: (() => void) | null = null;
let joystickCenterX = 0;
let joystickCenterY = 0;
let editorOpen = false;
let editorTarget: EditorTarget = "story";
let selectedSceneAssetKey: SceneAssetKey = "background";
let sceneAssetPersistEnabled = true;
let selectedMapNpcId = MAP_NPCS[0]?.id ?? 0;
let mapModalNpcId: number | null = null;
let mapDragPointerId: number | null = null;
let mapDragNpcId: number | null = null;
let mapDragOffsetX = 0;
let mapDragOffsetY = 0;
let sceneAssetDragPointerId: number | null = null;
let sceneAssetDragKey: SceneAssetKey | null = null;
let sceneAssetDragOffsetX = 0;
let sceneAssetDragOffsetY = 0;
const sceneImageCache = new Map<string, HTMLImageElement>();
const sceneImageVisibilityCache = new Map<string, boolean>();

const saved = loadSave();
if (saved) {
  sceneIndex = clamp(saved.sceneIndex, 0, SCENES.length - 1);
  if (Array.isArray(saved.unlockedScenes) && saved.unlockedScenes.length) {
    sceneUnlockStates = SCENES.map((_, index) => Boolean(saved.unlockedScenes?.[index]));
  } else {
    sceneUnlockStates = new Array(SCENES.length).fill(false);
    sceneUnlockStates[sceneIndex] = saved.sceneUnlocked;
  }
  sceneUnlocked = Boolean(sceneUnlockStates[sceneIndex]);
  rewardShown = saved.rewardShown;
  rewardPending = saved.rewardShown ? false : saved.rewardPending ?? sceneIndex === SCENES.length - 1;
  language = saved.language ?? language;
  developerMode = false;
  gameMode = saved.mode === "map" ? "map" : "story";
}

restorePlayer(saved);
setModalVisible(dialogModal, false);
setModalVisible(rewardModal, false);
applyLanguage();
syncUi();

bubble.setOnClick(handleBubbleClick);
setupInput();
setupButtons();
setupEditor();
setupJoystick();
setupCanvasClicks();

window.addEventListener("resize", handleResize);
window.addEventListener("orientationchange", handleResize);
handleResize();
requestAnimationFrame(loop);

function buildLayout(): Layout {
  const viewW = Math.max(320, window.innerWidth);
  const viewH = Math.max(240, window.innerHeight);
  const usableWidth = Math.max(980, Math.round(viewW * 1.32));
  const sceneGap = Math.max(20, Math.round(viewW * 0.03));
  const startPadding = Math.max(90, Math.round(viewW * 0.08));
  const groundY = getBaseGroundY(viewH);
  const scenes: SceneLayout[] = [];
  let cursor = startPadding;

  for (const baseScene of SCENES) {
    const scene = resolveSceneData(baseScene);
    const width = Math.round(usableWidth * scene.widthFactor);
    const startX = cursor;
    const endX = cursor + width;
    scenes.push({
      ...scene,
      startX,
      endX,
      width,
      npcX: startX + width * scene.npcRatio,
      gateX: startX + width * scene.gateRatio,
    });
    cursor = endX + sceneGap;
  }

  return {
    scenes,
    groundY,
    worldWidth: cursor + startPadding,
  };
}

function getBaseGroundY(viewH = window.innerHeight) {
  return Math.round(Math.max(240, viewH) * 0.76);
}

function buildMapLayout(): MapLayout {
  const viewH = Math.max(240, window.innerHeight);
  const groundY = Math.round(viewH * 0.76);
  const npcs = MAP_NPCS.map((baseNpc) => resolveMapNpcData(baseNpc, groundY));
  const worldWidth = Math.max(MAP_WORLD_WIDTH, npcs[npcs.length - 1].x + 420);

  return {
    npcs,
    groundY,
    worldWidth,
  };
}

function resolveMapNpcData(baseNpc: MapNpcDefinition, groundY: number): MapNpcRuntime {
  const override = mapOverrides[baseNpc.id];
  const localized = baseNpc.copy[language];
  const languageOverride = override?.[language];
  const title = languageOverride?.title?.trim() || localized.title;
  const intro = normalizeLines(languageOverride?.intro?.join("\n") ?? localized.intro.join("\n"));
  const x = typeof override?.x === "number" ? override.x : baseNpc.defaultX;
  const y = typeof override?.y === "number" ? override.y : groundY - baseNpc.defaultY;
  const locked = typeof override?.locked === "boolean" ? override.locked : baseNpc.locked;
  const imageUrl =
    normalizeImageUrl(languageOverride?.imageUrl) ||
    getStoryNpcImageUrl(baseNpc.kind) ||
    createMapNpcImage(baseNpc, title, intro);

  return {
    ...baseNpc,
    x,
    y,
    locked,
    title,
    intro,
    imageUrl,
  };
}

function createMapNpcImage(baseNpc: MapNpcDefinition, title: string, intro: string[]) {
  const lines = intro.slice(0, 2);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${baseNpc.theme.glow}" />
          <stop offset="100%" stop-color="${baseNpc.theme.base}" />
        </linearGradient>
        <filter id="blur"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <rect width="960" height="600" rx="48" fill="url(#bg)" />
      <circle cx="154" cy="126" r="78" fill="${baseNpc.theme.accent}" opacity="0.42" filter="url(#blur)" />
      <circle cx="788" cy="110" r="90" fill="${baseNpc.theme.accent}" opacity="0.28" filter="url(#blur)" />
      <g transform="translate(480 320)">
        <circle r="148" fill="rgba(255,255,255,0.45)" />
        ${createMapNpcSvgMark(baseNpc.kind)}
      </g>
      <text x="70" y="470" fill="#4d3418" font-size="42" font-weight="800" font-family="Trebuchet MS, Arial, sans-serif">${escapeXml(title)}</text>
      ${lines
        .map(
          (line, index) =>
            `<text x="70" y="${530 + index * 34}" fill="#5f4525" font-size="26" font-weight="600" font-family="Trebuchet MS, Arial, sans-serif">${escapeXml(line)}</text>`
        )
        .join("")}
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function createMapNpcSvgMark(kind: MapNpcDefinition["kind"]) {
  switch (kind) {
    case "house":
      return `
        <rect x="-92" y="-10" width="184" height="128" rx="24" fill="rgba(255,250,232,0.88)" />
        <path d="M-112 2 L0 -86 L112 2 Z" fill="rgba(216,126,74,0.96)" />
        <rect x="-28" y="34" width="56" height="60" rx="12" fill="rgba(120,80,40,0.96)" />
      `;
    case "pig":
      return `
        <ellipse cx="0" cy="16" rx="92" ry="68" fill="rgba(214,104,86,0.96)" />
        <ellipse cx="42" cy="24" rx="26" ry="20" fill="rgba(255,226,216,0.92)" />
        <ellipse cx="-54" cy="-42" rx="20" ry="26" fill="rgba(214,104,86,0.96)" />
        <ellipse cx="54" cy="-42" rx="20" ry="26" fill="rgba(214,104,86,0.96)" />
      `;
    case "sheep-zun":
      return `
        <rect x="-92" y="-22" width="184" height="132" rx="40" fill="rgba(183,177,160,0.96)" />
        <circle cx="-26" cy="-44" r="20" fill="rgba(242,229,210,0.96)" />
        <circle cx="0" cy="-58" r="24" fill="rgba(242,229,210,0.96)" />
        <circle cx="26" cy="-44" r="20" fill="rgba(242,229,210,0.96)" />
      `;
    case "dog":
      return `
        <rect x="-76" y="-4" width="152" height="96" rx="30" fill="rgba(176,138,102,0.96)" />
        <circle cx="-50" cy="-42" r="16" fill="rgba(176,138,102,0.96)" />
        <circle cx="50" cy="-42" r="16" fill="rgba(176,138,102,0.96)" />
        <circle cx="0" cy="18" r="22" fill="rgba(247,231,195,0.96)" />
      `;
    case "wine-zun":
      return `
        <rect x="-92" y="-18" width="184" height="136" rx="36" fill="rgba(211,183,245,0.96)" />
        <path d="M-52 16 H52" stroke="rgba(255,180,110,0.96)" stroke-width="10" stroke-linecap="round" />
        <path d="M-52 48 H52" stroke="rgba(255,180,110,0.96)" stroke-width="10" stroke-linecap="round" />
      `;
    case "figurine":
      return `
        <rect x="-24" y="-24" width="48" height="156" rx="20" fill="rgba(156,124,93,0.96)" />
        <circle cx="0" cy="-54" r="28" fill="rgba(233,208,173,0.96)" />
        <path d="M-18 28 H18" stroke="rgba(255,255,255,0.65)" stroke-width="8" stroke-linecap="round" />
      `;
    case "brown-sheep":
      return `
        <rect x="-92" y="-16" width="184" height="122" rx="34" fill="rgba(138,106,68,0.96)" />
        <circle cx="-28" cy="-46" r="18" fill="rgba(176,136,92,0.96)" />
        <circle cx="0" cy="-60" r="22" fill="rgba(176,136,92,0.96)" />
        <circle cx="28" cy="-46" r="18" fill="rgba(176,136,92,0.96)" />
      `;
    case "mother-sheep":
      return `
        <rect x="-98" y="-20" width="196" height="136" rx="42" fill="rgba(232,215,192,0.96)" />
        <circle cx="-34" cy="-52" r="20" fill="rgba(209,190,163,0.96)" />
        <circle cx="0" cy="-66" r="24" fill="rgba(209,190,163,0.96)" />
        <circle cx="34" cy="-52" r="20" fill="rgba(209,190,163,0.96)" />
      `;
    default:
      return `<circle r="90" fill="rgba(255,255,255,0.5)" />`;
  }
}

function normalizeImageUrl(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "";
}

function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function resolveSceneData(baseScene: SceneData): SceneData {
  const localized = SCENE_COPY[language][baseScene.id];
  const override = sceneOverrides[baseScene.id];
  const source = localized ?? {
    title: baseScene.title,
    subtitle: baseScene.subtitle,
    dialogue: [...baseScene.dialogue],
    cardTitle: baseScene.cardTitle,
    cardFacts: [...baseScene.cardFacts],
    unlockHint: baseScene.unlockHint,
    rewardText: baseScene.rewardText ? [...baseScene.rewardText] : undefined,
  };

  if (!override) {
    return {
      ...baseScene,
      ...source,
      dialogue: [...source.dialogue],
      cardFacts: [...source.cardFacts],
      rewardText: source.rewardText ? [...source.rewardText] : undefined,
    };
  }

  return {
    ...baseScene,
    ...source,
    ...override,
    dialogue: override.dialogue ? [...override.dialogue] : [...source.dialogue],
    cardFacts: override.cardFacts ? [...override.cardFacts] : [...source.cardFacts],
    rewardText: override.rewardText
      ? [...override.rewardText]
      : source.rewardText
        ? [...source.rewardText]
        : undefined,
  };
}

function restorePlayer(savedState: SaveState | null) {
  if (gameMode === "map") {
    const fallback = Math.max(80, (mapLayout.npcs[0]?.x ?? 240) - 120);
    player.x = savedState?.mapPlayerX ?? fallback;
    player.y = mapLayout.groundY - player.height;
  } else {
    const scene = layout.scenes[sceneIndex];
    player.x = savedState ? scene.startX + scene.width * clamp01(savedState.sceneProgress) : scene.startX + 60;
    player.y = layout.groundY - player.height;
  }
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
}

function handleResize() {
  const prevStoryScene = layout.scenes[sceneIndex];
  const storyProgress = prevStoryScene ? clamp01((player.x - prevStoryScene.startX) / Math.max(1, prevStoryScene.width)) : 0;
  const prevMapPlayerX = player.x;

  layout = buildLayout();
  mapLayout = buildMapLayout();
  dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (gameMode === "map") {
    player.x = clamp(prevMapPlayerX, 0, Math.max(0, mapLayout.worldWidth - player.width));
    player.y = mapLayout.groundY - player.height;
  } else {
    const scene = layout.scenes[sceneIndex];
    player.x = scene.startX + scene.width * storyProgress;
    player.y = layout.groundY - player.height;
  }

  cameraX = gameMode === "map"
    ? clamp(
        player.x - window.innerWidth * 0.35,
        0,
        Math.max(0, mapLayout.worldWidth - window.innerWidth)
      )
    : clampStoryCameraX(layout.scenes[sceneIndex], player.x - window.innerWidth * 0.35);
  refreshJoystickCenter();
  updateBubble();
  syncEditorSelection();
  syncUi();
}

function setupInput() {
  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    if (event.code === "KeyA" || event.code === "ArrowLeft") input.left = true;
    if (event.code === "KeyD" || event.code === "ArrowRight") input.right = true;
    if (event.code === "Space") input.jumpQueued = true;
    if (event.code === "Escape") closeTopModal();
  });

  window.addEventListener("keyup", (event) => {
    if (event.code === "KeyA" || event.code === "ArrowLeft") input.left = false;
    if (event.code === "KeyD" || event.code === "ArrowRight") input.right = false;
  });
}

function setupButtons() {
  bindTapButton(resetButton, restartGame);
  bindTapButton(languageToggleButton, toggleLanguage);
  bindTapButton(editorToggleButton, () => toggleEditorPanel());
  bindTapButton(editorCloseButton, () => setEditorOpen(false));
  bindTapButton(editorApplyButton, applyEditorChanges);
  bindTapButton(editorResetButton, resetEditorScene);
  bindTapButton(editorSceneAssetApply, applySceneAssetChanges);
  bindTapButton(editorSceneAssetReset, resetSceneAsset);
  bindTapButton(editorMapApplyButton, applyMapEditorChanges);
  bindTapButton(editorMapResetButton, resetMapEditorNpc);
  bindTapButton(rewardClaimButton, claimRewardCard);
  bindTapButton(closeDialogButton, () => {
    setModalVisible(dialogModal, false);
    dialogOpen = false;
    syncUi();
  });
  bindTapButton(closeMapButton, () => {
    setModalVisible(mapModal, false);
    syncUi();
  });
  bindTapButton(openMapEditorButton, () => {
    const npcId = mapModalNpcId ?? selectedMapNpcId;
    if (npcId === null || npcId === undefined) return;
    focusMapNpcInEditor(npcId);
  });
  bindTapButton(editorExportButton, exportEditableData);
  bindTapButton(editorImportButton, () => editorImportFile.click());
  bindTapButton(confirmDialogButton, confirmCard);
  bindTapButton(closeRewardButton, () => setModalVisible(rewardModal, false));
  bindTapButton(restartButton, restartGame);

  editorImportFile.addEventListener("change", async () => {
    const file = editorImportFile.files?.[0];
    if (!file) return;
    try {
      await importEditableData(file);
    } catch (error) {
      console.error(error);
      setEditorStatus(language === "en" ? "Import failed" : "导入失败，请确认 JSON 文件格式正确");
    } finally {
      editorImportFile.value = "";
    }
  });
}

function setupJoystick() {
  refreshJoystickCenter();
  resetJoystickThumb();

  const clearJoystickState = () => {
    joystickPointerId = null;
    joystickActive = false;
    input.moveAxis = 0;
    resetJoystickThumb();
  };
  clearJoystickStateRef = clearJoystickState;

  joystickBase.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    if (joystickPointerId !== null) {
      clearJoystickState();
    }
    joystickPointerId = event.pointerId;
    joystickActive = true;
    joystickBase.setPointerCapture(event.pointerId);
    updateJoystick(event.clientX, event.clientY);
  });

  window.addEventListener("pointermove", (event) => {
    if (joystickPointerId !== event.pointerId) return;
    event.preventDefault();
    updateJoystick(event.clientX, event.clientY);
  });

  const release = (event: PointerEvent) => {
    if (joystickPointerId !== event.pointerId) return;
    event.preventDefault();
    clearJoystickState();
  };

  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  document.addEventListener("pointerup", release);
  document.addEventListener("pointercancel", release);
  joystickBase.addEventListener("pointerup", release);
  joystickBase.addEventListener("pointercancel", release);
  joystickBase.addEventListener("lostpointercapture", () => {
    clearJoystickState();
  });
  window.addEventListener("blur", () => {
    clearJoystickState();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearJoystickState();
  });
}

function setupCanvasClicks() {
  window.addEventListener(
    "pointerdown",
    (event) => {
      if (event.target !== canvas) return;
      if (dialogOpen || rewardModalVisible() || reunionMode || mapModalVisible()) return;

      if (gameMode === "map") {
        const npc = findMapNpcHit(event.clientX, event.clientY);
        if (!npc) return;
        if (editorOpen) {
          if (editorTarget !== "map") {
            setEditorTarget("map", false);
          }
          setMapEditorTargetNpc(npc.id);
          if (!npc.locked) {
            startMapDrag(event, npc);
          } else {
            openMapNpcModal(npc.id);
            setEditorStatus(MAP_UI_COPY[language].mapEditorMapLocked);
          }
        } else {
          openMapNpcModal(npc.id);
        }
        return;
      }

      if (editorOpen) {
        const key = findSceneAssetHit(event.clientX, event.clientY);
        if (!key) return;
        if (editorTarget !== "scene") {
          setEditorTarget("scene", false);
        }
        focusSceneAssetInEditor(sceneIndex, key);
        const scene = layout.scenes[sceneIndex];
        startSceneAssetDrag(event, scene, key);
        event.preventDefault();
        return;
      }

      const scene = layout.scenes[sceneIndex];
      if (!sceneUnlocked && isNpcHit(scene, event.clientX, event.clientY)) {
        openDialogue(sceneIndex);
      }
    },
    true
  );

  window.addEventListener("pointermove", (event) => {
    if (event.pointerId !== mapDragPointerId || mapDragNpcId === null) return;
    event.preventDefault();
    updateMapNpcDrag(event.clientX, event.clientY);
  });

  window.addEventListener("pointermove", (event) => {
    if (event.pointerId !== sceneAssetDragPointerId || sceneAssetDragKey === null) return;
    event.preventDefault();
    updateSceneAssetDrag(event.clientX, event.clientY);
  });

  const release = (event: PointerEvent) => {
    if (event.pointerId !== mapDragPointerId) return;
    finishMapNpcDrag();
  };

  const finishScene = (event: PointerEvent) => {
    if (event.pointerId !== sceneAssetDragPointerId) return;
    finishSceneAssetDrag();
  };

  window.addEventListener("pointerup", release);
  window.addEventListener("pointerup", finishScene);
  window.addEventListener("pointercancel", release);
  window.addEventListener("pointercancel", finishScene);
}

function refreshJoystickCenter() {
  const rect = joystickBase.getBoundingClientRect();
  joystickCenterX = rect.left + rect.width / 2;
  joystickCenterY = rect.top + rect.height / 2;
}

function updateJoystick(clientX: number, clientY: number) {
  const dx = clientX - joystickCenterX;
  const dy = clientY - joystickCenterY;
  const distance = Math.hypot(dx, dy);
  const clampedDistance = Math.min(distance, JOYSTICK_MAX_DISTANCE);
  const angle = Math.atan2(dy, dx);
  const thumbX = Math.cos(angle) * clampedDistance;
  const thumbY = Math.sin(angle) * clampedDistance;
  joystickActive = true;
  input.moveAxis = clamp(thumbX / JOYSTICK_MAX_DISTANCE, -1, 1);
  joystickThumb.style.transform = `translate(${thumbX}px, ${thumbY}px)`;
}

function resetJoystickThumb() {
  joystickThumb.style.transform = "translate(0px, 0px)";
}

function bindTapButton(button: HTMLButtonElement, action: () => void) {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    action();
  });
}

function loop(timestamp: number) {
  const dt = Math.min(0.033, Math.max(0.001, (timestamp - lastTime) / 1000));
  lastTime = timestamp;
  try {
    update(dt, timestamp);
    render(timestamp);
  } catch (error) {
    console.error("Render loop error:", error);
    drawFatalErrorOverlay(error);
  }
  requestAnimationFrame(loop);
}

function drawFatalErrorOverlay(error: unknown) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const message = error instanceof Error ? error.message : String(error);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#fff4e6";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#7a2d14";
  ctx.font = "700 18px 'Arial', sans-serif";
  ctx.fillText("Render error", 24, 40);
  ctx.font = "14px 'Arial', sans-serif";
  wrapCanvasText(`The game hit an error while drawing: ${message}`, 24, 74, Math.max(260, width - 48), 20);
  ctx.restore();
}

function wrapCanvasText(text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(/\s+/);
  let line = "";
  let currentY = y;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  if (line) {
    ctx.fillText(line, x, currentY);
  }
}

function update(dt: number, timestamp: number) {
  repairRuntimeState();

  if (!joystickActive && Math.abs(input.moveAxis) > 0.001) {
    input.moveAxis = 0;
  }

  if (window.innerWidth < window.innerHeight) {
    orientationOverlay.classList.remove("hidden");
    bubble.hide();
    setRewardClaimVisible(false);
    input.moveAxis = 0;
    resetJoystickThumb();
    return;
  }
  orientationOverlay.classList.add("hidden");

  if (gameMode === "story") {
  const scene = layout.scenes[sceneIndex];

    if (dialogOpen) {
      player.vx = 0;
      player.vy = 0;
      setRewardClaimVisible(false);
      updateBubble();
      syncUi();
      return;
    }

    if (rewardModalVisible()) {
      player.vx = 0;
      player.vy = 0;
      bubble.hide();
      setRewardClaimVisible(false);
      syncUi();
      return;
    }

    if (rewardPending && scene.special === "reward") {
      player.vx = 0;
      player.vy = 0;
      bubble.hide();
      setRewardClaimVisible(true);
      syncUi();
      return;
    }

    if (reunionMode) {
      player.vx = 0;
      player.vy = 0;
      setRewardClaimVisible(false);
      if (timestamp - reunionStart > REUNION_DURATION) {
        reunionMode = false;
        advanceScene();
        return;
      }
      updateBubble();
      syncUi();
      return;
    }

    const keyboardAxis = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const joystickAxis = joystickActive ? input.moveAxis : 0;
    const horizontal = clamp(joystickAxis + keyboardAxis, -1, 1);
    if (horizontal !== 0) player.facing = horizontal > 0 ? 1 : -1;
    player.vx = horizontal * SPEED;
    if (Math.abs(horizontal) > 0.05) {
      lastPlayerMotionAt = timestamp;
    }

    if (input.jumpQueued && player.onGround) {
      player.vy = -JUMP_SPEED;
      player.onGround = false;
    }
    input.jumpQueued = false;

    player.vy += GRAVITY * dt;
    const prevPlayerX = player.x;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    if (Math.abs(player.x - prevPlayerX) > 0.2) {
      lastPlayerMotionAt = timestamp;
    }

    const floorY = layout.groundY - player.height;
    if (player.y >= floorY) {
      player.y = floorY;
      player.vy = 0;
      player.onGround = true;
    }

    const leftBound = scene.startX + 10;
    if (sceneIndex === 0 && player.x < leftBound) {
      player.x = leftBound;
      player.vx = 0;
    }

    if (sceneIndex > 0 && player.x < scene.startX - 40) {
      clearMovementInput();
      sceneIndex -= 1;
      const previousScene = layout.scenes[sceneIndex];
      sceneUnlocked = Boolean(sceneUnlockStates[sceneIndex]);
      gateRevealUntil = 0;
      player.x = previousScene.endX - 80;
      player.y = layout.groundY - player.height;
      player.vx = 0;
      player.vy = 0;
      player.onGround = true;
      cameraX = clampStoryCameraX(previousScene, player.x - window.innerWidth * 0.35);
      setRewardClaimVisible(false);
      updateBubble();
      syncUi();
      scheduleSave();
      return;
    }

    if (!sceneUnlocked) {
      const wallX = scene.gateX;
      const wallWidth = Math.max(36, Math.round(scene.width * 0.065));
      if (player.x + player.width > wallX && player.x < wallX + wallWidth) {
        player.x = wallX - player.width - 1;
        player.vx = Math.min(player.vx, 0);
        gateRevealUntil = timestamp + 700;
      }
    }

    if (scene.special === "reward" && rewardShown && sceneUnlocked && player.x > scene.endX - 90) {
      enterMapMode();
      return;
    }

    if (sceneUnlocked && sceneIndex < SCENES.length - 1 && player.x > scene.endX - 90) {
      advanceScene();
      return;
    }

    cameraX = clampStoryCameraX(scene, player.x - window.innerWidth * 0.35);
    setRewardClaimVisible(false);
    updateBubble();
    syncUi();
    scheduleSave();
    return;
  }

  if (!rewardModalVisible() && !mapModalVisible()) {
    const keyboardAxis = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const joystickAxis = joystickActive ? input.moveAxis : 0;
    const horizontal = clamp(joystickAxis + keyboardAxis, -1, 1);
    if (horizontal !== 0) player.facing = horizontal > 0 ? 1 : -1;
    player.vx = horizontal * SPEED;
    if (Math.abs(horizontal) > 0.05) {
      lastPlayerMotionAt = timestamp;
    }

    if (input.jumpQueued && player.onGround) {
      player.vy = -JUMP_SPEED;
      player.onGround = false;
    }
    input.jumpQueued = false;

    player.vy += GRAVITY * dt;
    const prevPlayerX = player.x;
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    if (Math.abs(player.x - prevPlayerX) > 0.2) {
      lastPlayerMotionAt = timestamp;
    }

    const floorY = mapLayout.groundY - player.height;
    if (player.y >= floorY) {
      player.y = floorY;
      player.vy = 0;
      player.onGround = true;
    }

    player.x = clamp(player.x, 0, Math.max(0, mapLayout.worldWidth - player.width));
    cameraX = clamp(player.x - window.innerWidth * 0.35, 0, Math.max(0, mapLayout.worldWidth - window.innerWidth));
  } else {
    player.vx = 0;
    player.vy = 0;
  }

  setRewardClaimVisible(false);
  bubble.hide();
  syncUi();
  scheduleSave();
}

function updateBubble() {
  if (gameMode === "map") {
    bubble.hide();
    return;
  }
  const scene = layout.scenes[sceneIndex];
  if (dialogModalVisible() || rewardModalVisible() || rewardShown || scene.special === "reward") {
    bubble.hide();
    return;
  }

  const npc = getSceneAssetState(scene, "npc");
  const shouldShow = dialogOpen || !sceneUnlocked || (editorOpen && editorTarget === "scene");
  if (!shouldShow) {
    bubble.hide();
    return;
  }

  bubble.setState({
    visible: true,
    x: npc.x + npc.width / 2 - cameraX,
    y: npc.y - 34,
    mode: dialogOpen ? "dialog" : "hint",
    speaker: dialogOpen ? scene.cardTitle : "",
    text: dialogOpen ? scene.dialogue[Math.min(dialogLineIndex, scene.dialogue.length - 1)] : "……",
  });
}

function handleBubbleClick() {
  if (dialogOpen) {
    advanceDialogue();
    return;
  }

  if (!sceneUnlocked) {
    openDialogue(sceneIndex);
  }
}

function repairRuntimeState() {
  if (!layout.scenes.length) {
    layout = buildLayout();
  }
  if (!mapLayout.npcs.length) {
    mapLayout = buildMapLayout();
  }

  sceneIndex = clamp(sceneIndex, 0, Math.max(0, layout.scenes.length - 1));
  if (!Number.isFinite(player.width) || player.width <= 0) player.width = 42;
  if (!Number.isFinite(player.height) || player.height <= 0) player.height = 54;
  if (!Number.isFinite(player.x)) {
    const fallbackStartX = layout.scenes[sceneIndex]?.startX ?? 0;
    player.x = fallbackStartX + 60;
  }
  if (!Number.isFinite(player.y)) {
    player.y = gameMode === "map" ? mapLayout.groundY - player.height : layout.groundY - player.height;
  }
  if (!Number.isFinite(player.vx)) player.vx = 0;
  if (!Number.isFinite(player.vy)) player.vy = 0;
  if (!Number.isFinite(cameraX)) cameraX = 0;

  if (gameMode === "story") {
    const scene = layout.scenes[sceneIndex];
    if (!scene) return;

    if (sceneIndex === 0 && (player.x < scene.startX || player.x > scene.endX || !Number.isFinite(player.x))) {
      player.x = scene.startX + 60;
    }
    if (player.x < scene.startX - scene.width || player.x > scene.endX + scene.width) {
      player.x = scene.startX + 60;
      player.y = layout.groundY - player.height;
    }
    if (player.y < -200 || player.y > window.innerHeight + 200) {
      player.y = layout.groundY - player.height;
    }
    cameraX = clampStoryCameraX(scene, player.x - window.innerWidth * 0.35);
    sanitizeStorySceneAssets(scene);
  } else {
    if (player.x < 0 || player.x > mapLayout.worldWidth || !Number.isFinite(player.x)) {
      player.x = Math.max(80, (mapLayout.npcs[0]?.x ?? 240) - 120);
    }
    if (player.y < -200 || player.y > window.innerHeight + 200) {
      player.y = mapLayout.groundY - player.height;
    }
    cameraX = clamp(player.x - window.innerWidth * 0.35, 0, Math.max(0, mapLayout.worldWidth - window.innerWidth));
  }
}

function sanitizeStorySceneAssets(scene: SceneLayout) {
  const override = sceneOverrides[scene.id];
  const assets = override?.assets;
  if (!assets) return;
  const changedKeys: SceneAssetKey[] = [];
  for (const key of ["prop", "npc", "player"] as const) {
    const asset = assets[key];
    if (!asset) continue;
    const current = getSceneAssetState(scene, key);
    if (
      !Number.isFinite(current.x) ||
      !Number.isFinite(current.y) ||
      !Number.isFinite(current.width) ||
      !Number.isFinite(current.height)
    ) {
      delete assets[key];
      delete sceneAssetOverrides[scene.id]?.[key];
      changedKeys.push(key);
    }
  }

  if (changedKeys.length === 0) return;

  sceneOverrides[scene.id] = {
    ...override,
    assets: { ...assets },
  };
  sceneAssetOverrides[scene.id] = { ...assets };
  persistSceneOverrides();
  if (editorOpen && editorTarget === "scene") {
    populateEditorFields();
  }
}

function openDialogue(index: number) {
  dialogOpen = true;
  activeDialogSceneIndex = index;
  dialogLineIndex = 0;
  player.vx = 0;
  player.vy = 0;
  updateBubble();
  syncUi();
}

function advanceDialogue() {
  const scene = layout.scenes[activeDialogSceneIndex];
  const lastLineIndex = scene.dialogue.length - 1;

  if (dialogLineIndex < lastLineIndex) {
    dialogLineIndex += 1;
    updateBubble();
    return;
  }

  dialogOpen = false;
  bubble.hide();
  showCharacterCard(scene);
}

function showCharacterCard(scene: SceneLayout) {
  dialogTitle.textContent = scene.cardTitle;
  dialogBody.innerHTML = scene.dialogue.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
  dialogFact.innerHTML = `
    <div class="fact-title">${escapeHtml(scene.cardTitle)}</div>
    ${scene.cardFacts.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}
  `;
  setModalVisible(dialogModal, true);
}

function confirmCard() {
  const scene = layout.scenes[activeDialogSceneIndex];
  setModalVisible(dialogModal, false);

  if (scene.special === "reunion") {
    reunionMode = true;
    reunionStart = performance.now();
    sceneUnlockStates[activeDialogSceneIndex] = true;
    sceneUnlocked = Boolean(sceneUnlockStates[sceneIndex]);
    persist();
    syncUi();
    return;
  }

  sceneUnlockStates[activeDialogSceneIndex] = true;
  sceneUnlocked = Boolean(sceneUnlockStates[sceneIndex]);
  persist();
  syncUi();
}

function claimRewardCard() {
  if (!rewardPending || layout.scenes[sceneIndex]?.special !== "reward") return;

  rewardPending = false;
  rewardShown = true;
  sceneUnlockStates[sceneIndex] = true;
  sceneUnlocked = true;
  setRewardClaimVisible(false);
  renderRewardModal();
  setModalVisible(rewardModal, true);
  persist();
  syncUi();
}

function advanceScene() {
  if (sceneIndex >= SCENES.length - 1) return;
  clearMovementInput();
  sceneIndex += 1;
  gateRevealUntil = 0;
  const scene = layout.scenes[sceneIndex];
  sceneUnlocked = Boolean(sceneUnlockStates[sceneIndex]);
  player.x = scene.startX + 60;
  player.y = layout.groundY - player.height;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  cameraX = clamp(player.x - window.innerWidth * 0.35, 0, Math.max(0, layout.worldWidth - window.innerWidth));

  if (scene.special === "reward") {
    rewardPending = true;
    rewardShown = false;
    setRewardClaimVisible(true);
    setModalVisible(rewardModal, false);
  } else {
    rewardPending = false;
    setRewardClaimVisible(false);
  }

  persist();
  syncUi();
}

function clearMovementInput() {
  input.moveAxis = 0;
  input.left = false;
  input.right = false;
  input.jumpQueued = false;
  if (clearJoystickStateRef) {
    clearJoystickStateRef();
  }
}

function isNpcHit(scene: SceneLayout, clientX: number, clientY: number) {
  const npc = getSceneAssetState(scene, "npc");
  const point = toScenePoint(clientX, clientY);
  return point.x >= npc.x && point.x <= npc.x + npc.width && point.y >= npc.y && point.y <= npc.y + npc.height;
}

function isNearInteractable(scene: SceneLayout) {
  const npc = getSceneAssetState(scene, "npc");
  const centerX = npc.x + npc.width / 2;
  return Math.abs(player.x - centerX) < Math.max(scene.width * 0.12, npc.width * 0.75);
}

function findMapNpcHit(clientX: number, clientY: number) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * window.innerWidth + cameraX;
  const y = ((clientY - rect.top) / rect.height) * window.innerHeight;

  let closest: MapNpcRuntime | null = null;
  let closestDistance = Infinity;
  for (const npc of mapLayout.npcs) {
    const dx = x - npc.x;
    const dy = y - npc.y;
    const distance = Math.hypot(dx, dy);
    const hitRadius = getMapNpcHitRadius(npc);
    if (distance <= hitRadius && distance < closestDistance) {
      closest = npc;
      closestDistance = distance;
    }
  }
  return closest;
}

function getMapNpcHitRadius(npc: MapNpcRuntime) {
  switch (npc.kind) {
    case "house":
      return 92;
    case "pig":
      return 78;
    case "sheep-zun":
      return 88;
    case "dog":
      return 76;
    case "wine-zun":
      return 88;
    case "figurine":
      return 72;
    case "brown-sheep":
      return 88;
    case "mother-sheep":
      return 96;
    default:
      return 80;
  }
}

function enterMapMode() {
  clearMovementInput();
  gameMode = "map";
  mapLayout = buildMapLayout();
  player.x = Math.max(80, (mapLayout.npcs[0]?.x ?? 240) - 120);
  player.y = mapLayout.groundY - player.height;
  player.vx = 0;
  player.vy = 0;
  player.onGround = true;
  cameraX = clamp(player.x - window.innerWidth * 0.35, 0, Math.max(0, mapLayout.worldWidth - window.innerWidth));
  setRewardClaimVisible(false);
  bubble.hide();
  syncUi();
  persist();
}

function syncUi() {
  if (gameMode === "map") {
    stageText.textContent = MAP_UI_COPY[language].mapWorldTitle;

    if (window.innerWidth < window.innerHeight) {
      hintText.textContent = uiText("hintLandscape");
    } else if (mapModalVisible()) {
      const npc = getMapNpcById(mapModalNpcId ?? selectedMapNpcId);
      hintText.textContent = npc ? npc.title : MAP_UI_COPY[language].mapWorldHint;
    } else if (editorOpen && editorTarget === "map") {
      const npc = getMapNpcById(selectedMapNpcId);
      hintText.textContent = npc ? npc.title : MAP_UI_COPY[language].mapWorldHint;
    } else {
      hintText.textContent = MAP_UI_COPY[language].mapWorldHint;
    }

    setRewardClaimVisible(false);
    if (editorOpen) {
      syncEditorSelection();
    }
    return;
  }

  const scene = layout.scenes[sceneIndex];
  stageText.textContent = `${scene.id + 1}/${SCENES.length} · ${scene.title}`;

  if (window.innerWidth < window.innerHeight) {
    hintText.textContent = uiText("hintLandscape");
  } else if (rewardShown) {
    hintText.textContent = uiText("hintRewardShown");
  } else if (rewardPending || scene.special === "reward") {
    hintText.textContent = uiText("hintRewardReady");
  } else if (reunionMode) {
    hintText.textContent = uiText("hintReunion");
  } else if (editorOpen && editorTarget === "scene") {
    hintText.textContent = getSceneAssetEditingMessage();
  } else if (sceneUnlocked) {
    hintText.textContent = uiText("hintUnlocked");
  } else if (isNearInteractable(scene)) {
    hintText.textContent = uiText("hintInteract");
  } else {
    hintText.textContent = scene.unlockHint;
  }

  if (editorOpen) {
    syncEditorSelection();
  }

  setRewardClaimVisible(scene.special === "reward" && !rewardShown && !rewardModalVisible());
}

function setupEditor() {
  editorTargetSelect.value = editorTarget;
  setEditorTarget(editorTarget, false);
  refreshEditorOptions();
  populateEditorFields();
  setEditorStatus(getEditorReadyMessage());
  setEditorOpen(false);

  editorTargetSelect.addEventListener("change", () => {
    const target = parseEditorTarget(editorTargetSelect.value);
    setEditorTarget(target, true);
  });

  editorSceneSelect.addEventListener("change", () => {
    if (editorTarget === "map") return;
    if (editorTarget === "scene") {
      const selected = Number(editorSceneSelect.value);
      if (Number.isFinite(selected)) {
        sceneIndex = clamp(selected, 0, SCENES.length - 1);
        sceneUnlocked = Boolean(sceneUnlockStates[sceneIndex]);
        gateRevealUntil = 0;
        const scene = layout.scenes[sceneIndex];
        player.x = scene.startX + 60;
        player.y = layout.groundY - player.height;
        player.vx = 0;
        player.vy = 0;
        player.onGround = true;
        cameraX = clampStoryCameraX(scene, player.x - window.innerWidth * 0.35);
      }
    }
    refreshEditorOptions();
    populateEditorFields();
    setEditorStatus(getEditorEditingMessage());
  });

  editorMapSelect.addEventListener("change", () => {
    if (editorTarget !== "map") return;
    selectedMapNpcId = Number(editorMapSelect.value);
    populateEditorFields();
    setEditorStatus(formatUiText(MAP_UI_COPY[language].mapEditorNpcEditing, { npc: getSelectedMapNpcLabel() }));
  });

  editorSceneAssetSelect.addEventListener("change", () => {
    if (editorTarget !== "scene") return;
    selectedSceneAssetKey = parseSceneAssetKey(editorSceneAssetSelect.value);
    populateEditorFields();
    setEditorStatus(getSceneAssetEditingMessage());
  });

  editorSceneAssetFile.addEventListener("change", async () => {
    if (editorTarget !== "scene") return;
    const file = editorSceneAssetFile.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    editorSceneAssetImage.value = dataUrl;
    applySceneAssetChanges();
    editorSceneAssetFile.value = "";
  });

  editorSceneAssetPersist.addEventListener("change", () => {
    sceneAssetPersistEnabled = editorSceneAssetPersist.checked;
    setEditorStatus(sceneAssetPersistEnabled ? getSceneAssetEditingMessage() : uiText("editorSceneAssetTempSaved"));
  });

  if (editorDeveloperMode) {
    editorDeveloperMode.checked = developerMode;
    editorDeveloperMode.addEventListener("change", () => {
      developerMode = editorDeveloperMode.checked;
      if (editorDeveloperModeLabel) editorDeveloperModeLabel.textContent = uiText("editorDeveloperModeLabel");
      persist();
      setEditorStatus(developerMode ? uiText("editorDeveloperModeOn") : uiText("editorDeveloperModeOff"));
      syncUi();
    });
  }

    const liveSceneAssetInputs = [
      editorSceneAssetX,
      editorSceneAssetY,
      editorSceneAssetWidth,
      editorSceneAssetHeight,
      editorSceneAssetScale,
      editorSceneAssetColorA,
      editorSceneAssetColorB,
      editorSceneAssetOpacity,
    ];
    for (const field of liveSceneAssetInputs) {
      field.addEventListener("input", () => {
        if (editorTarget !== "scene") return;
        if (field === editorSceneAssetScale) {
          applySceneAssetScaleFromSlider();
        }
        applySceneAssetChanges();
      });
    }
  }

function refreshEditorOptions() {
  const sceneSelectValue = editorSceneSelect.value || String(sceneIndex);
  const mapSelectValue = editorMapSelect.value || String(selectedMapNpcId);
  const sceneAssetSelectValue = editorSceneAssetSelect.value || selectedSceneAssetKey;

  editorSceneSelect.innerHTML = layout.scenes
    .map((scene) => `<option value="${scene.id}">${escapeHtml(scene.title)}</option>`)
    .join("");
  editorSceneSelect.value = sceneSelectValue;

  editorMapSelect.innerHTML = mapLayout.npcs
    .map((npc) => `<option value="${npc.id}">${escapeHtml(npc.title)}</option>`)
    .join("");
  editorMapSelect.value = mapSelectValue;

  const sceneIndexValue = Number(sceneSelectValue);
  const selectedScene = layout.scenes[Number.isNaN(sceneIndexValue) ? sceneIndex : sceneIndexValue] ?? layout.scenes[sceneIndex];
  const sceneAssets = getSceneAssetStates(selectedScene).filter((asset) =>
    EDITOR_SCENE_ASSET_KEYS.includes(asset.key)
  );
  editorSceneAssetSelect.innerHTML = sceneAssets
    .map((asset) => `<option value="${asset.key}">${escapeHtml(asset.name)}</option>`)
    .join("");
  if (!EDITOR_SCENE_ASSET_KEYS.includes(selectedSceneAssetKey)) {
    selectedSceneAssetKey = "background";
  }
  editorSceneAssetSelect.value = sceneAssets.some((asset) => asset.key === sceneAssetSelectValue)
    ? sceneAssetSelectValue
    : sceneAssets[0]?.key ?? "background";
  selectedSceneAssetKey = parseSceneAssetKey(editorSceneAssetSelect.value);
}

function syncEditorSelection() {
  if (editorTarget === "story") {
    const selected = Number(editorSceneSelect.value);
    if (selected !== sceneIndex) {
      editorSceneSelect.value = String(sceneIndex);
      populateEditorFields();
    }
  } else if (editorTarget === "scene") {
    const selectedScene = Number(editorSceneSelect.value);
    if (selectedScene !== sceneIndex) {
      editorSceneSelect.value = String(sceneIndex);
      populateEditorFields();
    }
    const selected = parseSceneAssetKey(editorSceneAssetSelect.value);
    if (selected !== selectedSceneAssetKey) {
      editorSceneAssetSelect.value = selectedSceneAssetKey;
      populateEditorFields();
    }
  } else {
    const selected = Number(editorMapSelect.value);
    if (selected !== selectedMapNpcId) {
      editorMapSelect.value = String(selectedMapNpcId);
      populateEditorFields();
    }
  }
}

function populateEditorFields() {
  if (editorTarget === "map") {
    const npc = getSelectedMapNpc();
    editorMapSelect.value = String(npc.id);
    editorMapTitle.value = npc.title;
    editorMapIntro.value = npc.intro.join("\n");
    editorMapImage.value = getMapNpcOverrideImageUrl(npc.id) ?? "";
    editorMapX.value = String(Math.round(npc.x));
    editorMapY.value = String(Math.round(npc.y));
    editorMapLocked.checked = npc.locked;
    editorStorySection.classList.add("hidden");
    editorMapSection.classList.remove("hidden");
    editorSceneSection.classList.add("hidden");
    return;
  }

  if (editorTarget === "scene") {
    const sceneIndexValue = Number(editorSceneSelect.value);
    const selectedScene = layout.scenes[Number.isNaN(sceneIndexValue) ? sceneIndex : sceneIndexValue] ?? layout.scenes[sceneIndex];
    const assets = getSceneAssetStates(selectedScene);
    const selectedAsset = assets.find((asset) => asset.key === selectedSceneAssetKey) ?? assets[0];
    if (selectedAsset) {
      selectedSceneAssetKey = selectedAsset.key;
    }
    editorSceneSelect.value = String(selectedScene.id);
    editorSceneAssetSelect.value = selectedAsset?.key ?? "background";
    editorSceneAssetName.value = selectedAsset?.name ?? "";
    editorSceneAssetX.value = String(Math.round(selectedAsset?.x ?? 0));
    editorSceneAssetY.value = String(Math.round(selectedAsset?.y ?? 0));
    editorSceneAssetWidth.value = String(Math.round(selectedAsset?.width ?? 0));
    editorSceneAssetHeight.value = String(Math.round(selectedAsset?.height ?? 0));
    updateSceneAssetScaleField(selectedScene, selectedAsset?.key ?? "background");
    editorSceneAssetColorA.value = normalizeColorForInput(selectedAsset?.colorA ?? "#ffffff");
    editorSceneAssetColorB.value = normalizeColorForInput(selectedAsset?.colorB ?? "#ffffff");
    editorSceneAssetOpacity.value = String(Math.round((selectedAsset?.opacity ?? 1) * 100));
    editorSceneAssetImage.value = selectedAsset?.imageUrl ?? "";
    editorSceneAssetLocked.checked = selectedAsset?.locked ?? false;
    editorSceneAssetPersist.checked = sceneAssetPersistEnabled;
    editorStorySection.classList.add("hidden");
    editorMapSection.classList.add("hidden");
    editorSceneSection.classList.remove("hidden");
    return;
  }

  const selectedValue = Number(editorSceneSelect.value);
  const selected = Number.isNaN(selectedValue) ? sceneIndex : selectedValue;
  const scene = layout.scenes[selected];
  editorSceneSelect.value = String(selected);
  editorDialogue.value = scene.dialogue.join("\n");
  editorCardTitle.value = scene.cardTitle;
  editorCardFacts.value = scene.cardFacts.join("\n");
  editorStorySection.classList.remove("hidden");
  editorMapSection.classList.add("hidden");
  editorSceneSection.classList.add("hidden");
}

function setEditorStatus(message: string) {
  editorStatus.textContent = message;
}

function setEditorOpen(open: boolean) {
  editorOpen = open;
  editorPanel.classList.toggle("hidden", !open);
  editorToggleButton.textContent = open ? uiText("editorToggleClose") : uiText("editorToggleOpen");
  if (open) {
    if (gameMode === "map" && editorTarget !== "map") {
      setEditorTarget("map", false);
    }
    if (gameMode !== "map" && editorTarget === "map") {
      setEditorTarget("story", false);
    }
    editorTitle.textContent = getEditorTitleText();
    refreshEditorOptions();
    populateEditorFields();
    setEditorStatus(getEditorEditingMessage());
  }
}

function toggleEditorPanel() {
  setEditorOpen(!editorOpen);
}

function applyEditorChanges() {
  const selected = Number(editorSceneSelect.value);
  if (Number.isNaN(selected) || !layout.scenes[selected]) return;

  const dialogue = normalizeLines(editorDialogue.value);
  const cardFacts = normalizeLines(editorCardFacts.value);
  const cardTitle = editorCardTitle.value.trim();

  sceneOverrides[selected] = {
    ...sceneOverrides[selected],
    dialogue: dialogue.length ? dialogue : [...SCENES[selected].dialogue],
    cardTitle: cardTitle || SCENES[selected].cardTitle,
    cardFacts: cardFacts.length ? cardFacts : [...SCENES[selected].cardFacts],
  };
  persistSceneOverrides();

  layout.scenes[selected] = {
    ...layout.scenes[selected],
    ...resolveSceneData(SCENES[selected]),
  };

  if (selected === sceneIndex) {
    syncUi();
    updateBubble();
    if (dialogModalVisible()) {
      showCharacterCard(layout.scenes[selected]);
    }
    if (rewardModalVisible()) {
      renderRewardModal();
    }
  }

  refreshEditorOptions();
  editorSceneSelect.value = String(selected);
  populateEditorFields();
  setEditorStatus(formatUiText(uiText("editorUpdated"), { scene: layout.scenes[selected].title }));
}

function resetEditorScene() {
  const selected = Number(editorSceneSelect.value);
  if (Number.isNaN(selected) || !layout.scenes[selected]) return;

  delete sceneOverrides[selected];
  persistSceneOverrides();

  layout.scenes[selected] = {
    ...layout.scenes[selected],
    ...resolveSceneData(SCENES[selected]),
  };

  refreshEditorOptions();
  editorSceneSelect.value = String(selected);
  populateEditorFields();
  setEditorStatus(formatUiText(uiText("editorRestored"), { scene: layout.scenes[selected].title }));

  if (selected === sceneIndex) {
    syncUi();
    updateBubble();
    if (dialogModalVisible()) {
      showCharacterCard(layout.scenes[selected]);
    }
    if (rewardModalVisible()) {
      renderRewardModal();
    }
  }
}

function applyMapEditorChanges() {
  const selected = Number(editorMapSelect.value);
  const npc = getMapNpcById(selected);
  if (Number.isNaN(selected) || !npc) return;

  const languageKey = language;
  const title = editorMapTitle.value.trim();
  const intro = normalizeLines(editorMapIntro.value);
  const imageUrl = editorMapImage.value.trim();
  const x = readNumberField(editorMapX.value, npc.x);
  const y = readNumberField(editorMapY.value, npc.y);

  const currentOverride = mapOverrides[selected] ?? {};
  mapOverrides[selected] = {
    ...currentOverride,
    x,
    y,
    locked: editorMapLocked.checked,
    [languageKey]: {
      title: title || npc.title,
      intro: intro.length ? intro : [...npc.intro],
      imageUrl: imageUrl || undefined,
    },
  };
  persistMapOverrides();

  mapLayout = buildMapLayout();
  selectedMapNpcId = selected;
  refreshEditorOptions();
  editorMapSelect.value = String(selected);
  populateEditorFields();
  setEditorStatus(formatUiText(MAP_UI_COPY[language].mapEditorNpcUpdated, { npc: getSelectedMapNpcLabel() }));
  if (mapModalVisible() && mapModalNpcId === selected) {
    refreshMapModalContent();
  }
  syncUi();
  persist();
}

function resetMapEditorNpc() {
  const selected = Number(editorMapSelect.value);
  if (Number.isNaN(selected) || !mapLayout.npcs.find((npc) => npc.id === selected)) return;

  delete mapOverrides[selected];
  persistMapOverrides();
  mapLayout = buildMapLayout();
  refreshEditorOptions();
  editorMapSelect.value = String(selected);
  selectedMapNpcId = selected;
  populateEditorFields();
  setEditorStatus(formatUiText(MAP_UI_COPY[language].mapEditorNpcRestored, { npc: getSelectedMapNpcLabel() }));
  if (mapModalVisible() && mapModalNpcId === selected) {
    refreshMapModalContent();
  }
  syncUi();
  persist();
}

function setEditorTarget(target: EditorTarget, refresh = true) {
  editorTarget = target;
  editorTargetSelect.value = target;
  editorTitle.textContent = getEditorTitleText();
  editorStorySection.classList.toggle("hidden", target !== "story");
  editorMapSection.classList.toggle("hidden", target !== "map");
  editorSceneSection.classList.toggle("hidden", target !== "scene");
  if (refresh) {
    refreshEditorOptions();
  }
  populateEditorFields();
  if (editorOpen) {
    setEditorStatus(getEditorEditingMessage());
  }
}

function getSelectedSceneForEditor() {
  const selectedValue = Number(editorSceneSelect.value);
  const selectedIndex = Number.isNaN(selectedValue) ? sceneIndex : selectedValue;
  return layout.scenes[selectedIndex] ?? layout.scenes[sceneIndex];
}

function focusSceneAssetInEditor(sceneId: number, key: SceneAssetKey) {
  if (!editorOpen) {
    setEditorOpen(true);
  }
  if (editorTarget !== "scene") {
    setEditorTarget("scene", false);
  }
  editorSceneSelect.value = String(sceneId);
  selectedSceneAssetKey = key;
  refreshEditorOptions();
  editorSceneSelect.value = String(sceneId);
  editorSceneAssetSelect.value = key;
  populateEditorFields();
  setEditorStatus(getSceneAssetEditingMessage());
}

function getEditorReadyMessage() {
  if (editorTarget === "map") {
    return MAP_UI_COPY[language].mapEditorNpcReady;
  }
  if (editorTarget === "scene") {
    return uiText("editorSceneAssetReady");
  }
  return uiText("editorReady");
}

function getEditorTitleText() {
  if (editorTarget === "map") {
    return language === "en" ? "Edit Map NPC Content" : "编辑地图 NPC 内容";
  }
  if (editorTarget === "scene") {
    return uiText("editorSceneTitle");
  }
  return uiText("editorTitle");
}

function getEditorEditingMessage() {
  if (editorTarget === "map") {
    return formatUiText(MAP_UI_COPY[language].mapEditorNpcEditing, { npc: getSelectedMapNpcLabel() });
  }
  if (editorTarget === "scene") {
    return formatUiText(uiText("editorSceneAssetEditing"), { asset: getSelectedSceneAssetLabel() });
  }
  return formatUiText(uiText("editorEditing"), { scene: layout.scenes[sceneIndex].title });
}

function getSelectedMapNpc() {
  return getMapNpcById(selectedMapNpcId) ?? mapLayout.npcs[0];
}

function getSelectedMapNpcLabel() {
  return getSelectedMapNpc()?.title ?? "";
}

function getMapNpcById(id: number | null | undefined) {
  if (id === null || id === undefined) return null;
  return mapLayout.npcs.find((npc) => npc.id === id) ?? null;
}

function getMapNpcOverrideImageUrl(id: number) {
  const override = mapOverrides[id];
  return override?.[language]?.imageUrl?.trim() || "";
}

function refreshMapModalContent() {
  const npc = getMapNpcById(mapModalNpcId ?? selectedMapNpcId);
  if (!npc) return;
  mapModalKicker.textContent = MAP_UI_COPY[language].mapModalKicker;
  closeMapButton.setAttribute("aria-label", MAP_UI_COPY[language].mapModalCloseLabel);
  mapModalTitle.textContent = npc.title;
  mapModalImage.alt = formatUiText(MAP_UI_COPY[language].mapModalImageAlt, { title: npc.title });
  mapModalImage.src = npc.imageUrl;
  mapModalBody.innerHTML = npc.intro.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
}

function openMapNpcModal(id: number) {
  const npc = getMapNpcById(id);
  if (!npc) return;
  mapModalNpcId = id;
  selectedMapNpcId = id;
  refreshMapModalContent();
  setModalVisible(mapModal, true);
  syncUi();
}

function focusMapNpcInEditor(id: number) {
  const npc = getMapNpcById(id);
  if (!npc) return;
  selectedMapNpcId = id;
  setModalVisible(mapModal, false);
  mapModalNpcId = null;
  setEditorOpen(true);
  setEditorTarget("map", true);
  editorMapSelect.value = String(id);
  populateEditorFields();
  setEditorStatus(formatUiText(MAP_UI_COPY[language].mapEditorNpcEditing, { npc: npc.title }));
  syncUi();
}

function mapModalVisible() {
  return !mapModal.classList.contains("hidden");
}

function setMapEditorTargetNpc(id: number) {
  selectedMapNpcId = id;
  editorMapSelect.value = String(id);
  if (editorOpen && editorTarget === "map") {
    populateEditorFields();
    setEditorStatus(getEditorEditingMessage());
  }
}

function startMapDrag(event: PointerEvent, npc: MapNpcRuntime) {
  mapDragPointerId = event.pointerId;
  mapDragNpcId = npc.id;
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * window.innerWidth + cameraX;
  const y = ((event.clientY - rect.top) / rect.height) * window.innerHeight;
  mapDragOffsetX = x - npc.x;
  mapDragOffsetY = y - npc.y;
  canvas.setPointerCapture(event.pointerId);
}

function updateMapNpcDrag(clientX: number, clientY: number) {
  if (mapDragNpcId === null) return;
  const npc = getMapNpcById(mapDragNpcId);
  if (!npc || npc.locked) return;
  const rect = canvas.getBoundingClientRect();
  const worldX = ((clientX - rect.left) / rect.width) * window.innerWidth + cameraX;
  const worldY = ((clientY - rect.top) / rect.height) * window.innerHeight;
  npc.x = clamp(worldX - mapDragOffsetX, 0, Math.max(0, mapLayout.worldWidth - 1));
  npc.y = clamp(worldY - mapDragOffsetY, 0, mapLayout.groundY + 140);
  editorMapX.value = String(Math.round(npc.x));
  editorMapY.value = String(Math.round(npc.y));
  setEditorStatus(MAP_UI_COPY[language].mapEditorDragHint);
  persistMapNpcPosition(npc.id, npc.x, npc.y, npc.locked);
  syncUi();
}

function finishMapNpcDrag() {
  if (mapDragPointerId !== null) {
    try {
      canvas.releasePointerCapture(mapDragPointerId);
    } catch {
      // ignore
    }
  }
  mapDragPointerId = null;
  mapDragNpcId = null;
  mapDragOffsetX = 0;
  mapDragOffsetY = 0;
  persist();
}

function persistMapNpcPosition(id: number, x: number, y: number, locked: boolean) {
  const current = mapOverrides[id] ?? {};
  mapOverrides[id] = {
    ...current,
    x,
    y,
    locked,
  };
  persistMapOverrides();
}

function readNumberField(value: string, fallback: number) {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseEditorTarget(value: string): EditorTarget {
  if (value === "map" || value === "scene") return value;
  return "story";
}

function parseSceneAssetKey(value: string): SceneAssetKey {
  return (SCENE_ASSET_KEYS as string[]).includes(value) ? (value as SceneAssetKey) : "background";
}

function getSceneAssetLabel(scene: SceneLayout, key: SceneAssetKey) {
  switch (key) {
    case "background":
      return language === "en" ? "Backdrop" : "天空+地面";
    case "prop":
      switch (scene.kind) {
        case "house":
          return language === "en" ? "Pottery House" : "陶屋";
        case "pig":
          return language === "en" ? "Red Pottery Pig" : "红陶猪";
        case "sheep-zun":
          return language === "en" ? "Gray Pottery Reclining Sheep Zun" : "汉灰陶卧羊尊";
        case "dog":
          return language === "en" ? "Han Pottery Stove Dog" : "东汉陶灶狗";
        case "wine-zun":
          return language === "en" ? "Painted Pottery Reclining Sheep Zun" : "彩绘陶卧羊尊";
        case "figurine":
          return language === "en" ? "Pottery Figurine" : "陶俑";
        case "brown-sheep":
          return language === "en" ? "Brown-Glazed Sheep" : "褐釉陶羊";
        case "mother-sheep":
          return language === "en" ? "Mother Sheep" : "陶母羊";
        case "reward":
          return language === "en" ? "Reward Arch" : "奖励装置";
      }
      return language === "en" ? "Scene Prop" : "场景物件";
    case "npc":
      switch (scene.kind) {
        case "house":
          return language === "en" ? "Pottery House NPC" : "陶屋NPC";
        case "pig":
          return language === "en" ? "Red Pottery Pig" : "红陶猪";
        case "sheep-zun":
          return language === "en" ? "Gray Pottery Reclining Sheep Zun" : "汉灰陶卧羊尊";
        case "dog":
          return language === "en" ? "Han Pottery Stove Dog" : "东汉陶灶狗";
        case "wine-zun":
          return language === "en" ? "Painted Pottery Reclining Sheep Zun" : "彩绘陶卧羊尊";
        case "figurine":
          return language === "en" ? "Pottery Figurine" : "陶俑";
        case "brown-sheep":
          return language === "en" ? "Brown-Glazed Sheep" : "褐釉陶羊";
        case "mother-sheep":
          return language === "en" ? "Mother Sheep" : "陶母羊";
        case "reward":
          return language === "en" ? "Reward Card" : "奖励卡";
      }
      return language === "en" ? "Scene NPC" : "场景NPC";
    case "player":
      return language === "en" ? "Little Sheep" : "陶幼羊";
  }
}

function getSceneAssetEditingMessage() {
  const scene = getSelectedSceneForEditor();
  return formatUiText(uiText("editorSceneAssetEditing"), {
    asset: getSceneAssetLabel(scene, selectedSceneAssetKey),
  });
}

function getSelectedSceneAssetLabel() {
  const scene = getSelectedSceneForEditor();
  return getSceneAssetLabel(scene, selectedSceneAssetKey);
}

function getSceneAssetOverridesForScene(sceneId: number) {
  return sceneOverrides[sceneId]?.assets ?? {};
}

function getScenePropBox(scene: SceneLayout) {
  const baseY = layout.groundY;
  switch (scene.kind) {
    case "house":
      return { x: scene.startX + scene.width * 0.22 - 180, y: baseY - 240, width: 360, height: 240 };
    case "pig":
      return { x: scene.startX + scene.width * 0.1 - 140, y: baseY - 110, width: 280, height: 110 };
    case "sheep-zun":
      return { x: scene.startX + scene.width * 0.26 - 150, y: baseY - 220, width: 300, height: 220 };
    case "dog":
      return { x: scene.startX + scene.width * 0.25 - 150, y: baseY - 170, width: 300, height: 170 };
    case "wine-zun":
      return { x: scene.startX + scene.width * 0.28 - 170, y: baseY - 220, width: 340, height: 220 };
    case "figurine":
      return { x: scene.startX + scene.width * 0.28 - 110, y: baseY - 180, width: 220, height: 180 };
    case "brown-sheep":
      return { x: scene.startX + scene.width * 0.28 - 160, y: baseY - 170, width: 320, height: 170 };
    case "mother-sheep":
      return { x: scene.startX + scene.width * 0.34 - 150, y: baseY - 220, width: 300, height: 220 };
    case "reward":
      return { x: scene.startX + scene.width * 0.42 - 112, y: baseY - 176, width: 224, height: 164 };
  }
}

function getSceneBackgroundBox() {
  return {
    x: 0,
    y: 0,
    width: layout.worldWidth,
    height: window.innerHeight,
  };
}

function getSceneNpcBox(scene: SceneLayout) {
  const baseY = layout.groundY;
  const centerX = scene.npcX;
  switch (scene.kind) {
    case "house":
      return { x: centerX - 160, y: baseY - 240, width: 320, height: 240 };
    case "pig":
      return { x: centerX - 100, y: baseY - 170, width: 200, height: 170 };
    case "sheep-zun":
      return { x: centerX - 130, y: baseY - 180, width: 260, height: 180 };
    case "dog":
      return { x: centerX - 110, y: baseY - 164, width: 220, height: 164 };
    case "wine-zun":
      return { x: centerX - 130, y: baseY - 184, width: 260, height: 184 };
    case "figurine":
      return { x: centerX - 100, y: baseY - 196, width: 200, height: 196 };
    case "brown-sheep":
      return { x: centerX - 130, y: baseY - 168, width: 260, height: 168 };
    case "mother-sheep":
      return { x: centerX - 140, y: baseY - 204, width: 280, height: 204 };
    case "reward":
      return { x: centerX - 120, y: baseY - 180, width: 240, height: 180 };
  }
}

function getScenePlayerBox(scene: SceneLayout) {
  const isCurrentScene = scene.id === sceneIndex;
  return {
    x: isCurrentScene ? player.x : scene.startX + 60,
    y: isCurrentScene ? player.y : layout.groundY - player.height,
    width: player.width,
    height: player.height,
  };
}

function getSceneAssetDefaults(scene: SceneLayout): Record<SceneAssetKey, SceneAssetState> {
  const background = getSceneBackgroundBox();
  const prop = getScenePropBox(scene);
  const npc = getSceneNpcBox(scene);
  const playerBox = getScenePlayerBox(scene);
  return {
    background: {
      key: "background",
      name: getSceneAssetLabel(scene, "background"),
      x: background.x,
      y: background.y,
      width: background.width,
      height: background.height,
      colorA: scene.palette.skyTop,
      colorB: scene.palette.groundBottom,
      opacity: 1,
      imageUrl: STORY_BACKGROUND_IMAGE_URL,
      locked: false,
    },
    prop: {
      key: "prop",
      name: getSceneAssetLabel(scene, "prop"),
      x: prop.x,
      y: prop.y,
      width: prop.width,
      height: prop.height,
      colorA: scene.palette.accent,
      colorB: scene.palette.wall,
      opacity: 1,
      imageUrl: getStoryPropImageUrl(scene.kind),
      locked: false,
    },
    npc: {
      key: "npc",
      name: getSceneAssetLabel(scene, "npc"),
      x: npc.x,
      y: npc.y,
      width: npc.width,
      height: npc.height,
      colorA: scene.palette.accent,
      colorB: scene.palette.wall,
      opacity: 1,
      imageUrl: getStoryNpcImageUrl(scene.kind),
      locked: false,
    },
    player: {
      key: "player",
      name: getSceneAssetLabel(scene, "player"),
      x: playerBox.x,
      y: playerBox.y,
      width: playerBox.width,
      height: playerBox.height,
      colorA: "#fffef7",
      colorB: "#d8a16b",
      opacity: 1,
      imageUrl: "",
      locked: false,
    },
  };
}

function getSceneAssetStates(scene: SceneLayout): SceneAssetState[] {
  const defaults = getSceneAssetDefaults(scene);
  const overrides = getSceneAssetOverridesForScene(scene.id);
  return SCENE_ASSET_KEYS.map((key) => {
    const base = defaults[key];
    const override = overrides[key];
    if (key === "player" && scene.id === sceneIndex) {
      return {
        key,
        name: override?.name?.trim() || base.name,
        x: player.x,
        y: player.y,
        width: player.width,
        height: player.height,
        colorA: normalizeColorForInput(override?.colorA || base.colorA),
        colorB: normalizeColorForInput(override?.colorB || base.colorB),
        opacity: clamp01(typeof override?.opacity === "number" ? override.opacity : base.opacity),
        imageUrl: normalizeImageUrl(override?.imageUrl || base.imageUrl),
        locked: typeof override?.locked === "boolean" ? override.locked : base.locked,
      };
    }
    const rawX = typeof override?.x === "number" ? override.x : base.x;
    const rawY = typeof override?.y === "number" ? override.y : base.y;
    const rawWidth = typeof override?.width === "number" ? override.width : base.width;
    const rawHeight = typeof override?.height === "number" ? override.height : base.height;
    const withinScene =
      key === "background" ||
      key === "npc" ||
      key === "prop" ||
      (rawX >= scene.startX - scene.width * 0.6 && rawX <= scene.endX + scene.width * 0.6);
    const withinViewportY = rawY >= -200 && rawY <= window.innerHeight * 1.2;
    const nextOpacity = clamp01(typeof override?.opacity === "number" ? override.opacity : base.opacity);
    const safeOpacity =
      key === "background" && !normalizeImageUrl(override?.imageUrl || base.imageUrl)
        ? Math.max(nextOpacity, 0.12)
        : nextOpacity;
    return {
      key,
      name: override?.name?.trim() || base.name,
      x: key === "background" ? rawX : withinScene ? rawX : base.x,
      y: key === "background" ? rawY : withinViewportY ? rawY : base.y,
      width: Number.isFinite(rawWidth) && rawWidth > 0 ? rawWidth : base.width,
      height: Number.isFinite(rawHeight) && rawHeight > 0 ? rawHeight : base.height,
      colorA: normalizeColorForInput(override?.colorA || base.colorA),
      colorB: normalizeColorForInput(override?.colorB || base.colorB),
      opacity: safeOpacity,
      imageUrl: normalizeImageUrl(override?.imageUrl || base.imageUrl),
      locked: typeof override?.locked === "boolean" ? override.locked : base.locked,
    };
    });
  }

function getSceneAssetState(scene: SceneLayout, key: SceneAssetKey) {
  return getSceneAssetStates(scene).find((asset) => asset.key === key) ?? getSceneAssetStates(scene)[0];
}

function getSceneAssetBaseSize(scene: SceneLayout, key: SceneAssetKey) {
  const base = getSceneAssetDefaults(scene)[key];
  return {
    width: Math.max(1, base.width),
    height: Math.max(1, base.height),
  };
}

function getSceneAssetScalePercent(scene: SceneLayout, key: SceneAssetKey, asset: SceneAssetState) {
  const base = getSceneAssetBaseSize(scene, key);
  const widthScale = asset.width / base.width;
  const heightScale = asset.height / base.height;
  const scale = ((widthScale + heightScale) / 2) * 100;
  return clamp(Math.round(Number.isFinite(scale) ? scale : 100), 30, 250);
}

function updateSceneAssetScaleField(scene: SceneLayout, key: SceneAssetKey) {
  const asset = getSceneAssetState(scene, key);
  const percent = getSceneAssetScalePercent(scene, key, asset);
  editorSceneAssetScale.value = String(percent);
  editorSceneAssetScaleValue.textContent = `${percent}%`;
}

function shouldPreviewSceneAssets(scene: SceneLayout) {
  return editorOpen && editorTarget === "scene" && Number(editorSceneSelect.value) === scene.id;
}

function getSceneVisualAsset(scene: SceneLayout, key: SceneAssetKey) {
  return getSceneAssetState(scene, key);
}

function normalizeColorForInput(value: string) {
  const trimmed = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : "#ffffff";
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read file"));
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read file"));
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.readAsText(file, "utf-8");
  });
}

function hasSceneAssetOverride(sceneId: number, key: SceneAssetKey) {
  return Boolean(sceneOverrides[sceneId]?.assets?.[key]);
}

function applySceneAssetChanges() {
  const selectedSceneIndex = Number(editorSceneSelect.value);
  const scene = layout.scenes[Number.isNaN(selectedSceneIndex) ? sceneIndex : selectedSceneIndex];
  if (!scene) return;

  const key = parseSceneAssetKey(editorSceneAssetSelect.value);
  selectedSceneAssetKey = key;
  const currentAssets = { ...(sceneOverrides[scene.id]?.assets ?? {}) };
  const nextAsset: SceneAssetOverride = {
    name: editorSceneAssetName.value.trim() || undefined,
    x: readNumberField(editorSceneAssetX.value, getSceneAssetState(scene, key).x),
    y: readNumberField(editorSceneAssetY.value, getSceneAssetState(scene, key).y),
    width: readNumberField(editorSceneAssetWidth.value, getSceneAssetState(scene, key).width),
    height: readNumberField(editorSceneAssetHeight.value, getSceneAssetState(scene, key).height),
    colorA: normalizeColorForInput(editorSceneAssetColorA.value),
    colorB: normalizeColorForInput(editorSceneAssetColorB.value),
    opacity: clamp01(readNumberField(editorSceneAssetOpacity.value, Math.round(getSceneAssetState(scene, key).opacity * 100)) / 100),
    imageUrl: normalizeImageUrl(editorSceneAssetImage.value) || undefined,
    locked: editorSceneAssetLocked.checked,
  };

  currentAssets[key] = nextAsset;
  sceneOverrides[scene.id] = {
    ...sceneOverrides[scene.id],
    assets: currentAssets,
  };
  sceneAssetOverrides[scene.id] = currentAssets;
  if (sceneAssetPersistEnabled) {
    persistSceneAssetOverrides();
  }

  refreshEditorOptions();
  populateEditorFields();
  setEditorStatus(
    sceneAssetPersistEnabled
      ? formatUiText(uiText("editorSceneAssetUpdated"), { asset: getSceneAssetLabel(scene, key) })
      : uiText("editorSceneAssetTempSaved")
  );
  applySceneAssetRuntime(scene, key, nextAsset);
  updateSceneAssetScaleField(scene, key);
  syncUi();
  persist();
}

function applySceneAssetScaleFromSlider() {
  const selectedSceneIndex = Number(editorSceneSelect.value);
  const scene = layout.scenes[Number.isNaN(selectedSceneIndex) ? sceneIndex : selectedSceneIndex];
  if (!scene) return;

  const key = parseSceneAssetKey(editorSceneAssetSelect.value);
  const percent = readNumberField(editorSceneAssetScale.value, 100);
  const base = getSceneAssetBaseSize(scene, key);
  const scale = clamp(percent, 30, 250) / 100;
  editorSceneAssetWidth.value = String(Math.max(1, Math.round(base.width * scale)));
  editorSceneAssetHeight.value = String(Math.max(1, Math.round(base.height * scale)));
}

function resetSceneAsset() {
  const selectedSceneIndex = Number(editorSceneSelect.value);
  const scene = layout.scenes[Number.isNaN(selectedSceneIndex) ? sceneIndex : selectedSceneIndex];
  if (!scene) return;

  const key = parseSceneAssetKey(editorSceneAssetSelect.value);
  selectedSceneAssetKey = key;
  const currentAssets = { ...(sceneOverrides[scene.id]?.assets ?? {}) };
  delete currentAssets[key];

  if (Object.keys(currentAssets).length > 0) {
    sceneOverrides[scene.id] = {
      ...sceneOverrides[scene.id],
      assets: currentAssets,
    };
  } else {
    const nextOverride = { ...(sceneOverrides[scene.id] ?? {}) };
    delete nextOverride.assets;
    sceneOverrides[scene.id] = nextOverride;
  }

  if (sceneOverrides[scene.id] && Object.keys(sceneOverrides[scene.id]).length === 0) {
    delete sceneOverrides[scene.id];
  }

  sceneAssetOverrides[scene.id] = currentAssets;
  if (sceneAssetPersistEnabled) {
    persistSceneAssetOverrides();
  }

  refreshEditorOptions();
  populateEditorFields();
  setEditorStatus(formatUiText(uiText("editorSceneAssetRestored"), { asset: getSceneAssetLabel(scene, key) }));
  applySceneAssetRuntime(scene, key, getSceneAssetDefaults(scene)[key]);
  syncUi();
  persist();
}

function applySceneAssetRuntime(scene: SceneLayout, key: SceneAssetKey, asset: SceneAssetState) {
  if (scene.id !== sceneIndex || gameMode !== "story") return;
  if (key === "player") {
    player.x = asset.x;
    player.y = asset.y;
    player.width = asset.width;
    player.height = asset.height;
  }
}

function startSceneAssetDrag(event: PointerEvent, scene: SceneLayout, key: SceneAssetKey) {
  const asset = getSceneAssetState(scene, key);
  if (asset.locked) return;
  sceneAssetDragPointerId = event.pointerId;
  sceneAssetDragKey = key;
  const point = key === "background" ? toScreenPoint(event.clientX, event.clientY) : toScenePoint(event.clientX, event.clientY);
  sceneAssetDragOffsetX = point.x - asset.x;
  sceneAssetDragOffsetY = point.y - asset.y;
  canvas.setPointerCapture(event.pointerId);
}

function updateSceneAssetDrag(clientX: number, clientY: number) {
  if (sceneAssetDragKey === null) return;
  const selectedSceneIndex = Number(editorSceneSelect.value);
  const scene = layout.scenes[Number.isNaN(selectedSceneIndex) ? sceneIndex : selectedSceneIndex] ?? layout.scenes[sceneIndex];
  const asset = getSceneAssetState(scene, sceneAssetDragKey);
  if (asset.locked) return;
  const point =
    sceneAssetDragKey === "background"
      ? toScreenPoint(clientX, clientY)
      : toScenePoint(clientX, clientY);
  const nextX = Math.round(point.x - sceneAssetDragOffsetX);
  const nextY = Math.round(point.y - sceneAssetDragOffsetY);

  editorSceneAssetX.value = String(nextX);
  editorSceneAssetY.value = String(nextY);
  if (sceneAssetDragKey === "player" && scene.id === sceneIndex && gameMode === "story") {
    player.x = nextX;
    player.y = nextY;
    cameraX = clamp(player.x - window.innerWidth * 0.35, 0, Math.max(0, layout.worldWidth - window.innerWidth));
  }
  applySceneAssetChanges();
  setEditorStatus(sceneAssetPersistEnabled ? getSceneAssetEditingMessage() : uiText("editorSceneAssetTempSaved"));
}

function finishSceneAssetDrag() {
  if (sceneAssetDragPointerId !== null) {
    try {
      canvas.releasePointerCapture(sceneAssetDragPointerId);
    } catch {
      // ignore
    }
  }
  sceneAssetDragPointerId = null;
  sceneAssetDragKey = null;
  persist();
}

function toScenePoint(clientX: number, clientY: number) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * window.innerWidth + cameraX,
    y: ((clientY - rect.top) / rect.height) * window.innerHeight,
  };
}

function toScreenPoint(clientX: number, clientY: number) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * window.innerWidth,
    y: ((clientY - rect.top) / rect.height) * window.innerHeight,
  };
}

function findSceneAssetHit(clientX: number, clientY: number) {
  const point = toScenePoint(clientX, clientY);
  const scene = editorTarget === "scene" ? getSelectedSceneForEditor() : layout.scenes[sceneIndex];
  const propBox = getSceneAssetState(scene, "prop");
  const npcBox = getSceneAssetState(scene, "npc");
  const backgroundBox = getSceneAssetState(scene, "background");

  const hits: Array<{ key: SceneAssetKey; score: number }> = [];

  if (
    point.x >= propBox.x &&
    point.x <= propBox.x + propBox.width &&
    point.y >= propBox.y &&
    point.y <= propBox.y + propBox.height
  ) {
    hits.push({ key: "prop", score: 1 });
  }

  if (
    point.x >= npcBox.x &&
    point.x <= npcBox.x + npcBox.width &&
    point.y >= npcBox.y &&
    point.y <= npcBox.y + npcBox.height
  ) {
    hits.push({ key: "npc", score: 1.5 });
  }

  if (
    point.x >= backgroundBox.x &&
    point.x <= backgroundBox.x + backgroundBox.width &&
    point.y >= backgroundBox.y &&
    point.y <= backgroundBox.y + backgroundBox.height
  ) {
    hits.push({ key: "background", score: 2 });
  }

  hits.sort((a, b) => a.score - b.score);
  return hits[0]?.key ?? null;
}

function getSceneAssetImage(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const existing = sceneImageCache.get(trimmed);
  if (existing) return existing;
  const image = new Image();
  image.src = trimmed;
  sceneImageCache.set(trimmed, image);
  return image;
}

function isSceneAssetImageReady(asset: SceneAssetState) {
  const url = asset.imageUrl.trim();
  if (!url) return false;
  const image = getSceneAssetImage(url);
  if (!image || !image.complete || image.naturalWidth === 0 || image.naturalHeight === 0) {
    return false;
  }
  return true;
}

function isSceneAssetImageVisible(asset: SceneAssetState) {
  const url = asset.imageUrl.trim();
  if (!url) return false;
  const cached = sceneImageVisibilityCache.get(url);
  if (cached !== undefined) return cached;
  const image = getSceneAssetImage(url);
  if (!image || !image.complete || image.naturalWidth === 0 || image.naturalHeight === 0) {
    return false;
  }
  const visible = isLikelyVisibleImage(image);
  sceneImageVisibilityCache.set(url, visible);
  return visible;
}

function shouldUseSceneAssetImage(_sceneId: number, asset: SceneAssetState) {
  if (!isSceneAssetImageReady(asset)) return false;
  return asset.key === "background" ? isSceneAssetImageVisible(asset) : true;
}

function isLikelyVisibleImage(image: HTMLImageElement) {
  try {
    const sampleSize = Math.max(8, Math.min(32, Math.min(image.naturalWidth, image.naturalHeight)));
    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = sampleSize;
    sampleCanvas.height = sampleSize;
    const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
    if (!sampleCtx) return true;
    sampleCtx.drawImage(image, 0, 0, sampleSize, sampleSize);
    const data = sampleCtx.getImageData(0, 0, sampleSize, sampleSize).data;

    let alphaSum = 0;
    let visiblePixels = 0;
    let brightnessSum = 0;
    let brightnessSqSum = 0;

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3] / 255;
      alphaSum += alpha;
      if (alpha < 0.08) continue;
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
      visiblePixels += 1;
      brightnessSum += brightness;
      brightnessSqSum += brightness * brightness;
    }

    const pixelCount = data.length / 4;
    const alphaMean = alphaSum / pixelCount;
    if (alphaMean < 0.08 || visiblePixels === 0) return false;

    const brightnessMean = brightnessSum / visiblePixels;
    const brightnessVariance = brightnessSqSum / visiblePixels - brightnessMean * brightnessMean;
    if (brightnessVariance < 24 && brightnessMean > 240) return false;
    return true;
  } catch {
    return true;
  }
}

function purgeBadSceneImageOverrides(url: string) {
  const normalized = normalizeImageUrl(url);
  if (!normalized) return;

  let changed = false;
  for (const sceneIdText of Object.keys(sceneOverrides)) {
    const sceneId = Number(sceneIdText);
    if (!Number.isFinite(sceneId)) continue;
    const override = sceneOverrides[sceneId];
    if (!override?.assets) continue;

    const nextAssets = { ...override.assets };
    let localChange = false;
    for (const key of SCENE_ASSET_KEYS) {
      const asset = nextAssets[key];
      if (!asset || normalizeImageUrl(asset.imageUrl) !== normalized) continue;
      const nextAsset = { ...asset };
      delete nextAsset.imageUrl;
      if (Object.keys(nextAsset).length > 0) {
        nextAssets[key] = nextAsset;
      } else {
        delete nextAssets[key];
      }
      localChange = true;
      changed = true;
    }

    if (localChange) {
      const nextOverride = { ...override };
      if (Object.keys(nextAssets).length > 0) {
        nextOverride.assets = nextAssets;
        sceneAssetOverrides[sceneId] = nextAssets;
      } else {
        delete nextOverride.assets;
        delete sceneAssetOverrides[sceneId];
      }
      if (Object.keys(nextOverride).length > 0) {
        sceneOverrides[sceneId] = nextOverride;
      } else {
        delete sceneOverrides[sceneId];
      }
    }
  }

  if (changed) {
    persistSceneOverrides();
    if (editorOpen && editorTarget === "scene") {
      populateEditorFields();
    }
  }
}

function drawSceneAssetImage(asset: SceneAssetState, alpha = 1) {
  const image = getSceneAssetImage(asset.imageUrl);
  if (!image || !image.complete || image.naturalWidth === 0) return false;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, asset.opacity * alpha));
  ctx.drawImage(image, asset.x, asset.y, asset.width, asset.height);
  ctx.restore();
  return true;
}

function drawSceneAssetOutline(asset: SceneAssetState, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.strokeRect(asset.x - 2, asset.y - 2, asset.width + 4, asset.height + 4);
  ctx.setLineDash([]);
  ctx.restore();
}

function drawSceneAssetLabel(asset: SceneAssetState) {
  const screenX = asset.key === "background" ? asset.x + 16 : asset.x + asset.width * 0.5;
  const screenY = asset.key === "background" ? 24 : asset.y - 12;
  ctx.save();
  ctx.fillStyle = "rgba(62, 44, 30, 0.72)";
  ctx.font = "700 14px 'Arial', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(asset.name, screenX, screenY);
  ctx.restore();
}

function render(timestamp: number) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, width, height);

  if (gameMode === "map") {
    drawMapScene(timestamp);
  } else {
    const scene = layout.scenes[sceneIndex];
    drawBackground(scene, timestamp);
    drawSceneProps(scene, timestamp);
    drawTrack(scene);
    drawGate(scene, timestamp);
    drawNpc(scene, timestamp);
    drawPlayer(timestamp);
    drawForeground(scene, timestamp);

    if (reunionMode) drawReunionEffect(scene, timestamp);
    if (scene.special === "reward" && rewardPending && !rewardShown) drawRewardPreview(scene, timestamp);
    if (scene.special === "reward" && rewardShown) drawRewardFrame(scene, timestamp);
    drawSceneEditorOverlay(scene);
  }
  syncPlayerSpriteOverlay(timestamp);
  drawStartOverlayIfNeeded();
}

function drawBackground(scene: SceneLayout, timestamp: number) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const background = getSceneVisualAsset(scene, "background");
  if (shouldUseSceneAssetImage(scene.id, background)) {
    ctx.save();
    ctx.translate(-cameraX * 0.18, 0);
    drawSceneAssetImage(background);
    ctx.restore();
    return;
  }
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, scene.palette.skyTop);
  gradient.addColorStop(1, scene.palette.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const cloudOffset = (timestamp * 0.005) % (width + 280);
  drawCloud(width - cloudOffset, 70, 84, 32);
  drawCloud(width - cloudOffset * 0.64 - 220, 108, 68, 26);
  drawCloud(width - cloudOffset * 0.42 - 430, 54, 96, 38);

  const mist = ctx.createLinearGradient(0, layout.groundY - 140, 0, layout.groundY + 20);
  mist.addColorStop(0, "rgba(255,255,255,0)");
  mist.addColorStop(1, scene.palette.mist);
  ctx.fillStyle = mist;
  ctx.fillRect(0, layout.groundY - 180, width, 220);
}

function drawSceneProps(scene: SceneLayout, timestamp: number) {
  const t = timestamp * 0.001;
  const prop = getSceneVisualAsset(scene, "prop");
  ctx.save();
  ctx.translate(-cameraX, 0);
  if (shouldUseSceneAssetImage(scene.id, prop)) {
    drawSceneAssetImage(prop);
    ctx.restore();
    return;
  }

  switch (scene.kind) {
    case "house":
      drawHouse(prop.x, prop.y, prop.width, prop.height, prop.colorA);
      break;
    case "pig":
      drawPigPen(prop.x, prop.y, prop.width, prop.height);
      break;
    case "sheep-zun":
      drawWell(prop.x, prop.y, prop.width, prop.height);
      break;
    case "dog":
      drawStove(prop.x, prop.y, prop.width, prop.height);
      break;
    case "wine-zun":
      drawMarketStall(prop.x, prop.y, prop.width, prop.height);
      break;
    case "figurine":
      drawRoadSign(prop.x, prop.y, prop.width, prop.height, t);
      break;
    case "brown-sheep":
      drawDock(prop.x, prop.y, prop.width, prop.height);
      break;
    case "mother-sheep":
      drawTree(prop.x, prop.y, prop.width, prop.height, t);
      break;
    case "reward":
      drawFinishArch(prop.x, prop.y, prop.width, prop.height);
      break;
  }

  ctx.globalAlpha = 0.14;
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(prop.x + prop.width * (0.22 + i * 0.22), prop.y - 16 + Math.sin(t + i) * 6, 22 + i * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTrack(scene: SceneLayout) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const background = getSceneVisualAsset(scene, "background");
  if (shouldUseSceneAssetImage(scene.id, background)) {
    return;
  }
  const track = ctx.createLinearGradient(0, layout.groundY, 0, height);
  track.addColorStop(0, scene.palette.groundTop);
  track.addColorStop(1, scene.palette.groundBottom);
  ctx.fillStyle = track;
  ctx.fillRect(0, layout.groundY, width, height - layout.groundY);

  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, layout.groundY + 8);
  ctx.lineTo(width, layout.groundY + 8);
  ctx.stroke();
}

function drawGate(scene: SceneLayout, timestamp: number) {
  if (sceneUnlocked) {
    return;
  }

  const wallWidth = Math.max(36, Math.round(scene.width * 0.065));
  const x = scene.gateX - cameraX;
  const revealAlpha = timestamp < gateRevealUntil ? 1 : 0;
  if (revealAlpha <= 0) return;

  ctx.save();
  ctx.globalAlpha = revealAlpha;
  const gradient = ctx.createLinearGradient(x, 0, x + wallWidth, 0);
  gradient.addColorStop(0, "rgba(255,255,255,0.02)");
  gradient.addColorStop(0.4, scene.palette.wall);
  gradient.addColorStop(1, "rgba(255,255,255,0.02)");
  ctx.fillStyle = gradient;
  ctx.fillRect(x, 0, wallWidth, layout.groundY + 40);

  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, 16, wallWidth - 4, layout.groundY + 20);
  ctx.setLineDash([]);
  ctx.restore();
}

function drawGuideTrail(scene: SceneLayout, pulse: number) {
  const startX = scene.npcX - cameraX;
  const endX = scene.endX - cameraX - 24;
  const y = layout.groundY - 64;
  ctx.save();
  ctx.lineWidth = 8;
  ctx.strokeStyle = `rgba(255,255,255,${0.08 + pulse * 0.14})`;
  ctx.beginPath();
  ctx.moveTo(startX, y);
  ctx.lineTo(endX, y);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255, 243, 160, ${0.55 + pulse * 0.25})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 12]);
  ctx.lineDashOffset = -performance.now() * 0.02;
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 3; i++) {
    const t = (performance.now() * 0.0015 + i * 0.35) % 1;
    drawArrow(startX + (endX - startX) * t, y, 1.1 + pulse * 0.25, scene.palette.accent);
  }
  ctx.restore();
}

function getNpcBottomOffset(kind: SceneData["kind"]) {
  switch (kind) {
    case "house":
      return 82;
    case "pig":
      return 40;
    case "sheep-zun":
      return 70;
    case "dog":
      return 50;
    case "wine-zun":
      return 72;
    case "figurine":
      return 70;
    case "brown-sheep":
      return 66;
    case "mother-sheep":
      return 76;
    case "reward":
      return 72;
    default:
      return 70;
  }
}

function drawNpc(scene: SceneLayout, timestamp: number) {
  const npcAsset = getSceneVisualAsset(scene, "npc");
  const x = npcAsset.x - cameraX;
  const bob = Math.sin(timestamp * 0.004 + scene.id) * 5;
  const y = npcAsset.y + bob;
  const interactable = !sceneUnlocked && isNearInteractable(scene);
  const usingNpcImage = shouldUseSceneAssetImage(scene.id, npcAsset);

  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = interactable || dialogOpen ? scene.palette.accent : "rgba(0,0,0,0.22)";
  ctx.shadowBlur = interactable || dialogOpen ? 20 : 12;
  if (usingNpcImage) {
    const drawWidth = npcAsset.width;
    const drawHeight = npcAsset.height;
    ctx.globalAlpha = clamp01(npcAsset.opacity);
    ctx.drawImage(getSceneAssetImage(npcAsset.imageUrl)!, 0, 0, drawWidth, drawHeight);
    ctx.globalAlpha = 1;
  } else {
    ctx.translate(npcAsset.width / 2, npcAsset.height / 2);
    drawNpcBody(scene.kind, scene.palette.accent);
  }

  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.font = "700 15px 'Arial', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(scene.cardTitle, usingNpcImage ? npcAsset.width / 2 : 0, usingNpcImage ? -12 : -138);
  ctx.restore();
}

function drawNpcBody(kind: SceneData["kind"], accent: string) {
  switch (kind) {
    case "house":
      drawHouseCharacter(accent);
      break;
    case "pig":
      drawPigCharacter("#d86b59");
      break;
    case "sheep-zun":
      drawSheepZunCharacter("#b7b1a0");
      break;
    case "dog":
      drawDogCharacter("#b08a66");
      break;
    case "wine-zun":
      drawWineZunCharacter("#d3b7f5");
      break;
    case "figurine":
      drawFigurineCharacter("#9c7c5d");
      break;
    case "brown-sheep":
      drawBrownSheepCharacter("#8a6a44");
      break;
    case "mother-sheep":
      drawMotherSheepCharacter("#e8d7c0");
      break;
    case "reward":
      drawRewardPedestal(accent);
      break;
  }
}

function drawPlayer(timestamp: number) {
  if (!(editorOpen && editorTarget === "scene")) return;
  const bob = player.onGround ? Math.sin(timestamp * 0.01) * 1.8 : 0;
  const scene = layout.scenes[sceneIndex];
  const avatar = getSceneVisualAsset(scene, "player");
  const visualX = editorOpen && editorTarget === "scene" ? avatar.x : player.x;
  const visualY = editorOpen && editorTarget === "scene" ? avatar.y : player.y;
  const visualWidth = editorOpen && editorTarget === "scene" ? avatar.width : player.width;
  const visualHeight = editorOpen && editorTarget === "scene" ? avatar.height : player.height;
  const visualOpacity = editorOpen && editorTarget === "scene" ? avatar.opacity : 1;
  const visualColorA = editorOpen && editorTarget === "scene" ? avatar.colorA : "#fffef7";
  const visualColorB = editorOpen && editorTarget === "scene" ? avatar.colorB : "#d8a16b";
  const usingSceneOverrideImage = editorOpen && editorTarget === "scene" && avatar.imageUrl.trim();
  const moving = input.left || input.right || (joystickActive && Math.abs(input.moveAxis) > 0.08);
  const spriteUrl =
    usingSceneOverrideImage
      ? avatar.imageUrl.trim()
      : moving
        ? PLAYER_RUN_IMAGE_URL
        : PLAYER_IDLE_IMAGE_URL;
  const spriteMirrorX = false;
  const drawWidth = editorOpen && editorTarget === "scene" ? visualWidth : PLAYER_DRAW_WIDTH;
  const drawHeight = editorOpen && editorTarget === "scene" ? visualHeight : PLAYER_DRAW_HEIGHT;
  const x = visualX - cameraX + drawWidth / 2;
  const y = visualY + drawHeight / 2 + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(player.facing, 1);
  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = 12;
  ctx.globalAlpha = visualOpacity;

  if (
    drawPlayerSprite(
      spriteUrl,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight,
      visualOpacity,
      spriteMirrorX
    )
  ) {
    ctx.restore();
    return;
  }

  ctx.fillStyle = visualColorA;
  roundRect(-18, -15, 36, 36, 15);
  ctx.fill();
  ctx.fillStyle = visualColorA;
  ctx.beginPath();
  ctx.arc(-8, -20, 11, 0, Math.PI * 2);
  ctx.arc(6, -20, 11, 0, Math.PI * 2);
  ctx.arc(0, -28, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = visualColorB;
  roundRect(-11, -2, 22, 18, 9);
  ctx.fill();
  ctx.fillStyle = visualColorB;
  ctx.beginPath();
  ctx.ellipse(-16, -22, 5, 11, -0.25, 0, Math.PI * 2);
  ctx.ellipse(16, -22, 5, 11, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4b4034";
  ctx.beginPath();
  ctx.arc(-4, 3, 1.8, 0, Math.PI * 2);
  ctx.arc(4, 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7e5b35";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-10, 17);
  ctx.lineTo(-10, 28);
  ctx.moveTo(0, 17);
  ctx.lineTo(0, 28);
  ctx.moveTo(10, 17);
  ctx.lineTo(10, 28);
  ctx.stroke();
  ctx.restore();
}

let playerSpriteSrc = "";

function drawPlayerSprite(
  url: string,
  x: number,
  y: number,
  width: number,
  height: number,
  opacity: number,
  mirrorX = false
) {
  const image = getSceneAssetImage(url);
  if (!image || !image.complete || image.naturalWidth === 0 || image.naturalHeight === 0) return false;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
  if (mirrorX) {
    ctx.translate(width / 2, 0);
    ctx.scale(-1, 1);
    ctx.translate(-width / 2, 0);
  }
  ctx.drawImage(image, x, y, width, height);
  ctx.restore();
  return true;
}

function syncPlayerSpriteOverlay(timestamp: number) {
  if (editorOpen && editorTarget === "scene") {
    playerSprite.classList.add("hidden");
    return;
  }

  playerSprite.classList.remove("hidden");

  const visualX = player.x;
  const visualY = player.y;
  const moving = input.left || input.right || (joystickActive && Math.abs(input.moveAxis) > 0.08);
  const nextSrc = moving ? PLAYER_RUN_IMAGE_URL : PLAYER_IDLE_IMAGE_URL;
  if (playerSpriteSrc !== nextSrc) {
    playerSpriteSrc = nextSrc;
    playerSprite.src = nextSrc;
  }

  const width = PLAYER_DRAW_WIDTH;
  const height = PLAYER_DRAW_HEIGHT;
  const bob = player.onGround ? Math.sin(timestamp * 0.01) * 1.8 : 0;
  const left = visualX - cameraX;
  const top = visualY + bob;
  playerSprite.style.width = `${width}px`;
  playerSprite.style.height = `${height}px`;
  const flipX = player.facing < 0 ? -1 : 1;
  playerSprite.style.transform = `translate3d(${left}px, ${top}px, 0) scaleX(${flipX})`;
}

function drawForeground(scene: SceneData, timestamp: number) {
  const glow = ctx.createLinearGradient(0, layout.groundY - 50, 0, layout.groundY + 40);
  glow.addColorStop(0, "rgba(255,255,255,0)");
  glow.addColorStop(1, "rgba(255,255,255,0.12)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, layout.groundY - 50, window.innerWidth, 90);

  if (scene.special === "reward" || rewardPending || rewardShown) {
    drawRibbons(timestamp);
  }
}

function drawSceneEditorOverlay(scene: SceneLayout) {
  if (!editorOpen || editorTarget !== "scene") return;
  const selected = getSceneAssetState(scene, selectedSceneAssetKey);
  ctx.save();
  if (selected.key === "background") {
    ctx.translate(-cameraX * 0.18, 0);
  } else {
    ctx.translate(-cameraX, 0);
  }
  drawSceneAssetLabel(selected);
  ctx.restore();
}

function drawReunionEffect(scene: SceneLayout, timestamp: number) {
  const t = clamp01((timestamp - reunionStart) / REUNION_DURATION);
  const x = scene.npcX - cameraX;
  const y = layout.groundY - 94;
  ctx.save();
  ctx.fillStyle = `rgba(255, 244, 190, ${0.4 + t * 0.3})`;
  ctx.beginPath();
  ctx.arc(x, y, 60 + t * 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 109, 146, 0.95)";
  for (let i = 0; i < 4; i++) {
    const angle = timestamp * 0.002 + i * 1.4;
    drawHeart(x + Math.cos(angle) * (30 + i * 8), y - 70 - i * 12 + Math.sin(angle) * 6, 10 + i * 2);
  }
  ctx.restore();
}

function drawRewardPreview(scene: SceneData, timestamp: number) {
  const x = layout.scenes[sceneIndex].npcX - cameraX;
  const y = layout.groundY - 184;
  const pulse = 0.5 + 0.5 * Math.sin(timestamp * 0.003);
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(255, 216, 128, 0.42)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = `rgba(255, 248, 228, ${0.78 + pulse * 0.08})`;
  roundRect(-132, 0, 264, 136, 24);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(183, 123, 51, 0.42)";
  ctx.lineWidth = 3;
  roundRect(-132, 0, 264, 136, 24);
  ctx.stroke();
  ctx.fillStyle = "#8b5329";
  ctx.font = "700 20px 'Arial', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(uiText("rewardPreviewTitle"), 0, 44);
  ctx.fillStyle = "#6b4b33";
  ctx.font = "15px 'Arial', sans-serif";
  ctx.fillText(uiText("rewardPreviewHint"), 0, 76);
  ctx.beginPath();
  ctx.moveTo(-84, 94);
  ctx.lineTo(84, 94);
  ctx.strokeStyle = "rgba(139,83,41,0.26)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = scene.palette.accent;
  ctx.beginPath();
  ctx.arc(0, 104, 12 + pulse * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRewardFrame(scene: SceneData, timestamp: number) {
  const x = layout.scenes[sceneIndex].npcX - cameraX;
  const y = layout.groundY - 200;
  const glow = 0.5 + 0.5 * Math.sin(timestamp * 0.003);
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(255, 216, 128, 0.55)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = `rgba(255, 248, 227, ${0.6 + glow * 0.2})`;
  roundRect(-150, 0, 300, 190, 26);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(183, 123, 51, 0.7)";
  ctx.lineWidth = 4;
  roundRect(-150, 0, 300, 190, 26);
  ctx.stroke();
  ctx.fillStyle = "#8b5329";
  ctx.font = "700 22px 'Arial', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(uiText("rewardTitle"), 0, 46);
  ctx.fillStyle = "#6b4b33";
  ctx.font = "16px 'Arial', sans-serif";
  ctx.fillText(uiText("title"), 0, 78);
  ctx.beginPath();
  ctx.moveTo(-92, 100);
  ctx.lineTo(92, 100);
  ctx.strokeStyle = "rgba(139,83,41,0.38)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = "15px 'Arial', sans-serif";
  (scene.rewardText ?? []).forEach((line, index) => {
    ctx.fillText(line, 0, 132 + index * 24);
  });
  ctx.restore();
}

function drawRibbons(timestamp: number) {
  const width = window.innerWidth;
  const t = timestamp * 0.001;
  for (let i = 0; i < 5; i++) {
    const x = (width * (i + 1)) / 6;
    const y = layout.groundY - 220 - Math.sin(t + i) * 10;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 1.4 + i) * 0.12);
    ctx.fillStyle = ["#ffd56e", "#ffb56c", "#ff7fb6", "#7fdcff", "#a3e48d"][i];
    roundRect(-8, -16, 16, 32, 6);
    ctx.fill();
    ctx.restore();
  }
}

function drawCloud(x: number, y: number, width: number, height: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(255,255,255,0.86)";
  ctx.beginPath();
  ctx.ellipse(0, 0, width * 0.42, height * 0.5, 0, 0, Math.PI * 2);
  ctx.ellipse(width * 0.28, -height * 0.18, width * 0.3, height * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(width * 0.56, 0, width * 0.36, height * 0.46, 0, 0, Math.PI * 2);
  ctx.ellipse(width * 0.8, -height * 0.12, width * 0.25, height * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHouse(x: number, y: number, width: number, height: number, accent: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(255, 239, 206, 0.92)";
  roundRect(0, 28, width, height - 28, 18);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(12, 28);
  ctx.lineTo(width * 0.3, 0);
  ctx.lineTo(width * 0.62, 0);
  ctx.lineTo(width - 8, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(123, 78, 38, 0.95)";
  roundRect(width * 0.6, 58, width * 0.18, 74, 8);
  ctx.fill();
  ctx.restore();
}

function drawPigPen(x: number, y: number, width: number, height: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(123, 86, 45, 0.45)";
  roundRect(0, 28, width, height - 28, 16);
  ctx.fill();
  ctx.fillStyle = "#cf5c4f";
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.52, 34, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f1b8ab";
  ctx.beginPath();
  ctx.ellipse(width * 0.57, height * 0.53, 10, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWell(x: number, y: number, width: number, height: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#c2b5a1";
  roundRect(12, 36, width - 24, height - 36, 12);
  ctx.fill();
  ctx.fillStyle = "#94846e";
  ctx.beginPath();
  ctx.arc(width * 0.5, 20, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStove(x: number, y: number, width: number, height: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#7f5c44";
  roundRect(0, 18, width, height - 18, 15);
  ctx.fill();
  ctx.fillStyle = "#dcb892";
  ctx.beginPath();
  ctx.arc(width * 0.35, height * 0.5, 16, 0, Math.PI * 2);
  ctx.arc(width * 0.62, height * 0.5, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMarketStall(x: number, y: number, width: number, height: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#f1dfbf";
  roundRect(12, 42, width - 24, height - 42, 14);
  ctx.fill();
  ctx.fillStyle = "#b98ad9";
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.lineTo(width * 0.2, 0);
  ctx.lineTo(width * 0.8, 0);
  ctx.lineTo(width, 42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRoadSign(x: number, y: number, width: number, height: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(255,255,255,0.32)";
  roundRect(0, 20, width, height - 20, 16);
  ctx.fill();
  ctx.strokeStyle = "rgba(100, 135, 194, 0.5)";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 20, width, height - 20);
  ctx.fillStyle = "rgba(95, 147, 212, 0.6)";
  ctx.fillRect(width * 0.12, 0, width * 0.06, height);
  ctx.fillRect(width * 0.74, 0, width * 0.06, height);
  ctx.restore();
}

function drawDock(x: number, y: number, width: number, height: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#816241";
  roundRect(0, 22, width, height - 22, 12);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(14, 26, width - 28, 10);
  ctx.restore();
}

function drawTree(x: number, y: number, width: number, height: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#7c5a37";
  roundRect(width * 0.4, height * 0.35, width * 0.18, height * 0.55, 10);
  ctx.fill();
  ctx.fillStyle = "#88b768";
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.2, 38, 0, Math.PI * 2);
  ctx.arc(width * 0.34, height * 0.28, 30, 0, Math.PI * 2);
  ctx.arc(width * 0.66, height * 0.28, 30, 0, Math.PI * 2);
  ctx.arc(width * 0.5, height * 0.34, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFinishArch(x: number, y: number, width: number, height: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "rgba(255, 236, 168, 0.82)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(width * 0.5, height * 0.48, 58, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  ctx.fillRect(10, height * 0.56, width - 20, 18);
  ctx.restore();
}

function drawHouseCharacter(accent: string) {
  ctx.fillStyle = "rgba(255,247,220,0.96)";
  roundRect(-58, 8, 116, 74, 18);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(-66, 18);
  ctx.lineTo(0, -30);
  ctx.lineTo(66, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(120,80,40,0.92)";
  roundRect(-16, 30, 32, 28, 7);
  ctx.fill();
}

function drawPigCharacter(color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 54, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-34, -30, 12, 18, -0.4, 0, Math.PI * 2);
  ctx.ellipse(34, -30, 12, 18, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2c0b2";
  ctx.beginPath();
  ctx.ellipse(12, 4, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSheepZunCharacter(color: string) {
  ctx.fillStyle = color;
  roundRect(-58, -6, 116, 76, 28);
  ctx.fill();
  ctx.fillStyle = "#f2e5d2";
  ctx.beginPath();
  ctx.arc(-18, -26, 16, 0, Math.PI * 2);
  ctx.arc(0, -34, 18, 0, Math.PI * 2);
  ctx.arc(18, -26, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(128,115,100,0.8)";
  ctx.fillRect(-12, 32, 24, 18);
}

function drawDogCharacter(color: string) {
  ctx.fillStyle = color;
  roundRect(-42, -8, 84, 58, 22);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-30, -30, 11, 0, Math.PI * 2);
  ctx.arc(30, -30, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7e7c3";
  ctx.beginPath();
  ctx.arc(0, 8, 14, 0, Math.PI * 2);
  ctx.fill();
}

function drawWineZunCharacter(color: string) {
  ctx.fillStyle = color;
  roundRect(-56, -6, 112, 78, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 180, 110, 0.95)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-34, 16);
  ctx.lineTo(34, 16);
  ctx.moveTo(-34, 34);
  ctx.lineTo(34, 34);
  ctx.stroke();
  ctx.fillStyle = "#f8efdd";
  ctx.beginPath();
  ctx.arc(0, -30, 18, 0, Math.PI * 2);
  ctx.fill();
}

function drawFigurineCharacter(color: string) {
  ctx.fillStyle = color;
  roundRect(-18, -8, 36, 78, 16);
  ctx.fill();
  ctx.fillStyle = "#e6d1ad";
  ctx.beginPath();
  ctx.arc(0, -26, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.36)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, 14);
  ctx.lineTo(10, 14);
  ctx.stroke();
}

function drawBrownSheepCharacter(color: string) {
  ctx.fillStyle = color;
  roundRect(-58, -6, 116, 72, 24);
  ctx.fill();
  ctx.fillStyle = "#a7794c";
  ctx.beginPath();
  ctx.arc(-18, -30, 12, 0, Math.PI * 2);
  ctx.arc(18, -30, 12, 0, Math.PI * 2);
  ctx.arc(0, -36, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f1ddc5";
  ctx.beginPath();
  ctx.arc(0, 2, 14, 0, Math.PI * 2);
  ctx.fill();
}

function drawMotherSheepCharacter(color: string) {
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.arc(0, -40, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(-60, -2, 120, 78, 28);
  ctx.fill();
  ctx.fillStyle = "#d1bea3";
  ctx.beginPath();
  ctx.arc(-18, -30, 14, 0, Math.PI * 2);
  ctx.arc(0, -38, 16, 0, Math.PI * 2);
  ctx.arc(18, -30, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f5efe6";
  ctx.beginPath();
  ctx.arc(0, 4, 16, 0, Math.PI * 2);
  ctx.fill();
}

function drawRewardPedestal(color: string) {
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  roundRect(-50, 18, 100, 54, 18);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  roundRect(-50, 18, 100, 54, 18);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, -20, 20, 0, Math.PI * 2);
  ctx.fill();
}

function drawArrow(x: number, y: number, scale: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(8, -10);
  ctx.lineTo(22, 12);
  ctx.lineTo(8, 34);
  ctx.lineTo(8, 24);
  ctx.lineTo(-18, 24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeart(x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.35);
  ctx.bezierCurveTo(x - size, y - size * 0.5, x - size * 1.1, y + size * 0.95, x, y + size * 1.4);
  ctx.bezierCurveTo(x + size * 1.1, y + size * 0.95, x + size, y - size * 0.5, x, y + size * 0.35);
  ctx.fill();
}

function drawMapScene(timestamp: number) {
  drawMapBackground(timestamp);
  drawMapRoute(timestamp);
  drawMapGround();

  for (const npc of mapLayout.npcs) {
    drawMapNpc(npc, timestamp);
  }

  drawPlayer(timestamp);
  drawMapForeground(timestamp);
}

function drawMapBackground(timestamp: number) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#bfe5ff");
  sky.addColorStop(0.5, "#ebf6ff");
  sky.addColorStop(1, "#f7efdb");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const drift = (timestamp * 0.003) % (width + 300);
  drawCloud(width - drift, 66, 104, 40);
  drawCloud(width - drift * 0.8 - 220, 138, 72, 30);
  drawCloud(width - drift * 0.5 - 460, 48, 84, 28);

  ctx.save();
  ctx.translate(-cameraX * 0.28, 0);
  drawMapMountains(timestamp);
  drawMapFields(timestamp);
  ctx.restore();
}

function drawMapMountains(timestamp: number) {
  const t = timestamp * 0.0004;
  const width = mapLayout.worldWidth + window.innerWidth;
  ctx.fillStyle = "rgba(173, 204, 225, 0.28)";
  for (let i = 0; i < 6; i++) {
    const baseX = i * 760 + Math.sin(t + i) * 24;
    ctx.beginPath();
    ctx.moveTo(baseX - 160, mapLayout.groundY - 190);
    ctx.lineTo(baseX + 80, mapLayout.groundY - 360 - (i % 2) * 32);
    ctx.lineTo(baseX + 340, mapLayout.groundY - 190);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  for (let i = 0; i < 12; i++) {
    const x = (i * 420 + 120) % width;
    const y = mapLayout.groundY - 230 - Math.sin(t + i) * 8;
    ctx.beginPath();
    ctx.arc(x, y, 20 + (i % 3) * 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMapFields(timestamp: number) {
  const width = mapLayout.worldWidth + window.innerWidth;
  const t = timestamp * 0.0008;
  ctx.fillStyle = "rgba(133, 171, 105, 0.18)";
  for (let i = 0; i < 10; i++) {
    const x = (i * 380 + Math.sin(t + i) * 22) % width;
    const y = mapLayout.groundY + 18 + (i % 2) * 20;
    roundRect(x, y, 200, 14, 8);
    ctx.fill();
  }
}

function drawMapGround() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const ground = ctx.createLinearGradient(0, mapLayout.groundY, 0, height);
  ground.addColorStop(0, "#9a7a54");
  ground.addColorStop(1, "#6e4f2d");
  ctx.fillStyle = ground;
  ctx.fillRect(0, mapLayout.groundY, width, height - mapLayout.groundY);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(0, mapLayout.groundY + 8, width, 2);
}

function drawMapRoute(timestamp: number) {
  if (mapLayout.npcs.length < 2) return;

  ctx.save();
  ctx.translate(-cameraX, 0);
  ctx.strokeStyle = "rgba(255,255,255,0.32)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  mapLayout.npcs.forEach((npc, index) => {
    const x = npc.x;
    const y = npc.y - 78 + Math.sin(timestamp * 0.001 + index) * 8;
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 229, 137, 0.82)";
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 12]);
  ctx.lineDashOffset = -timestamp * 0.03;
  ctx.stroke();
  ctx.setLineDash([]);

  mapLayout.npcs.forEach((npc, index) => {
    const pulse = 0.5 + 0.5 * Math.sin(timestamp * 0.004 + index);
    ctx.fillStyle = `rgba(255, 234, 156, ${0.25 + pulse * 0.2})`;
    ctx.beginPath();
    ctx.arc(npc.x, npc.y - 78, 18 + pulse * 5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawMapNpc(npc: MapNpcRuntime, timestamp: number) {
  const x = npc.x - cameraX;
  const bob = Math.sin(timestamp * 0.003 + npc.id * 1.2) * 4;
  const y = npc.y + bob;
  const selected = editorOpen && editorTarget === "map" && selectedMapNpcId === npc.id;
  const interactable = mapModalNpcId === npc.id;
  const pulse = 0.5 + 0.5 * Math.sin(timestamp * 0.006 + npc.id);
  const image = getSceneAssetImage(npc.imageUrl);
  const usingImage = Boolean(image && image.complete && image.naturalWidth > 0 && image.naturalHeight > 0);
  const drawWidth = getMapNpcHitRadius(npc) * 2.1;
  const drawHeight = getMapNpcHitRadius(npc) * 1.8;

  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = selected || interactable ? npc.theme.accent : npc.theme.glow;
  ctx.shadowBlur = selected || interactable ? 24 : 12;
  if (usingImage && image) {
    ctx.drawImage(image, -drawWidth / 2, -drawHeight, drawWidth, drawHeight);
  } else {
    ctx.shadowBlur = selected || interactable ? 28 : 14;
    drawNpcBody(npc.kind, npc.theme.base);
  }

  ctx.shadowBlur = 0;
  ctx.textAlign = "center";
  ctx.fillStyle = "#fffef8";
  ctx.font = "800 15px 'Trebuchet MS', 'Arial', sans-serif";
  ctx.fillText(npc.title, 0, -132);

  drawMapPromptTag(0, -168, MAP_UI_COPY[language].mapNpcPrompt, npc.theme.base, pulse);

  if (selected) {
    drawMapPromptTag(0, 110, MAP_UI_COPY[language].mapNpcSelectedHint, "rgba(70, 40, 0, 0.88)", pulse);
  }

  if (npc.locked) {
    drawMapPromptTag(60, 92, MAP_UI_COPY[language].mapEditorMapLocked, "rgba(69, 48, 24, 0.92)", pulse * 0.8);
  }

  ctx.restore();
}

function drawMapPromptTag(x: number, y: number, text: string, accent: string, pulse: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.font = "700 13px 'Trebuchet MS', 'Arial', sans-serif";
  const width = Math.min(220, Math.max(112, ctx.measureText(text).width + 24));
  ctx.fillStyle = `rgba(255,255,255,${0.72 + pulse * 0.1})`;
  roundRect(-width / 2, -18, width, 36, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.82;
  ctx.lineWidth = 2;
  roundRect(-width / 2, -18, width, 36, 18);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawMapForeground(timestamp: number) {
  const glow = ctx.createLinearGradient(0, mapLayout.groundY - 60, 0, mapLayout.groundY + 60);
  glow.addColorStop(0, "rgba(255,255,255,0)");
  glow.addColorStop(1, "rgba(255,255,255,0.1)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, mapLayout.groundY - 60, window.innerWidth, 120);

  const bob = 0.5 + 0.5 * Math.sin(timestamp * 0.004);
  ctx.fillStyle = `rgba(255, 236, 168, ${0.08 + bob * 0.05})`;
  ctx.fillRect(window.innerWidth - 140, 18, 124, 38);
  ctx.fillStyle = "#5b3715";
  ctx.font = "800 13px 'Trebuchet MS', 'Arial', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(MAP_UI_COPY[language].mapWorldTitle, window.innerWidth - 78, 37);
}

function drawStartOverlayIfNeeded() {
  if (sceneUnlocked || rewardShown || sceneIndex > 0) return;
  const scene = layout.scenes[sceneIndex];
  if (player.x < scene.startX + 180) {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.font = "700 16px 'Arial', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(uiText("hintDefault"), 32, 54);
    ctx.restore();
  }
}

function renderRewardModal() {
  const gallery = layout.scenes.slice(0, 8)
    .map(
      (scene) => `
        <div class="reward-gallery-item">
          <div class="reward-gallery-title">${escapeHtml(scene.cardTitle)}</div>
          <div class="reward-gallery-text">${escapeHtml(scene.cardFacts[0] ?? "")}</div>
        </div>
      `
    )
    .join("");

  rewardBody.innerHTML = `
    <div class="card-stack">
      <div class="reward-mark">${escapeHtml(uiText("rewardBadge"))}</div>
      ${layout.scenes[8].rewardText?.map((line) => `<p>${escapeHtml(line)}</p>`).join("") ?? ""}
    </div>
    <div class="gallery-block">
      <div class="gallery-title">${escapeHtml(uiText("rewardGalleryTitle"))}</div>
      <div class="gallery-grid">${gallery}</div>
    </div>
  `;
}

function setModalVisible(node: HTMLElement, visible: boolean) {
  node.classList.toggle("hidden", !visible);
}

function closeTopModal() {
  if (!dialogModal.classList.contains("hidden")) {
    setModalVisible(dialogModal, false);
    dialogOpen = false;
  }
  if (!mapModal.classList.contains("hidden")) {
    setModalVisible(mapModal, false);
    mapModalNpcId = null;
  }
  if (!rewardModal.classList.contains("hidden")) {
    setModalVisible(rewardModal, false);
  }
  syncUi();
}

function restartGame() {
  clearMovementInput();
  gameMode = "story";
  sceneIndex = 0;
  sceneUnlocked = false;
  sceneUnlockStates = new Array(SCENES.length).fill(false);
  rewardPending = false;
  rewardShown = false;
  developerMode = false;
  dialogOpen = false;
  activeDialogSceneIndex = 0;
  dialogLineIndex = 0;
  reunionMode = false;
  mapModalNpcId = null;
  mapDragPointerId = null;
  mapDragNpcId = null;
  selectedMapNpcId = MAP_NPCS[0]?.id ?? 0;
  setModalVisible(dialogModal, false);
  setModalVisible(mapModal, false);
  setModalVisible(rewardModal, false);
  setRewardClaimVisible(false);
  layout = buildLayout();
  mapLayout = buildMapLayout();
  restorePlayer(null);
  persist();
  syncUi();
}

function loadSave(): SaveState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveState> & { version?: number };
    if (parsed.version && parsed.version !== SAVE_VERSION) return null;
    if (
      typeof parsed.sceneIndex !== "number" ||
      typeof parsed.sceneProgress !== "number" ||
      typeof parsed.sceneUnlocked !== "boolean" ||
      typeof parsed.rewardShown !== "boolean"
    ) {
      return null;
    }
    const sceneIndex = Number.isFinite(parsed.sceneIndex) ? parsed.sceneIndex : 0;
    const sceneProgress = Number.isFinite(parsed.sceneProgress) ? clamp01(parsed.sceneProgress) : 0;
    const mapPlayerX = Number.isFinite(parsed.mapPlayerX) ? parsed.mapPlayerX : undefined;
    return {
      sceneIndex,
      sceneProgress,
      sceneUnlocked: parsed.sceneUnlocked || (parsed.rewardShown && parsed.sceneIndex === SCENES.length - 1),
      unlockedScenes: Array.isArray((parsed as { unlockedScenes?: unknown }).unlockedScenes)
        ? (parsed as { unlockedScenes?: unknown[] }).unlockedScenes?.map((value) => Boolean(value))
        : undefined,
      rewardPending: typeof parsed.rewardPending === "boolean" ? parsed.rewardPending : false,
      rewardShown: parsed.rewardShown,
      language: parsed.language === "en" ? "en" : "zh",
      developerMode: typeof parsed.developerMode === "boolean" ? parsed.developerMode : false,
      mode: parsed.mode === "map" ? "map" : "story",
      mapPlayerX,
    };
  } catch {
    return null;
  }
}

function persist() {
  const payload: SaveState & { version: number } = {
    version: SAVE_VERSION,
    sceneIndex,
    sceneProgress:
      gameMode === "story" && layout.scenes[sceneIndex]
        ? clamp01(
            Number.isFinite(player.x) && Number.isFinite(layout.scenes[sceneIndex].startX)
              ? (player.x - layout.scenes[sceneIndex].startX) / Math.max(1, layout.scenes[sceneIndex].width)
              : 0
          )
        : 1,
    sceneUnlocked,
    unlockedScenes: sceneUnlockStates,
    rewardPending,
    rewardShown,
    language,
    developerMode,
    mode: gameMode,
    mapPlayerX: gameMode === "map" && Number.isFinite(player.x) ? player.x : undefined,
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
}

function scheduleSave() {
  if (saveTimer !== undefined) return;
  saveTimer = window.setTimeout(() => {
    saveTimer = undefined;
    persist();
  }, 120);
}

function rewardModalVisible() {
  return !rewardModal.classList.contains("hidden");
}

function setRewardClaimVisible(visible: boolean) {
  rewardClaimWrap.classList.toggle("hidden", !visible);
}

function dialogModalVisible() {
  return !dialogModal.classList.contains("hidden");
}

function loadLanguage(): Language {
  try {
    const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
    return savedLanguage === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

function uiText(key: keyof typeof UI_COPY.zh) {
  return UI_COPY[language][key];
}

function formatUiText(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

function toggleLanguage() {
  setLanguage(language === "zh" ? "en" : "zh");
}

function setLanguage(nextLanguage: Language) {
  if (language === nextLanguage) return;
  language = nextLanguage;
  localStorage.setItem(LANGUAGE_KEY, language);
  applyLanguage();
}

function applyLanguage() {
  const prevScene = layout.scenes[sceneIndex];
  const progress = prevScene ? clamp01((player.x - prevScene.startX) / Math.max(1, prevScene.width)) : 0;
  const prevMapX = player.x;

  document.documentElement.lang = language === "en" ? "en" : "zh-CN";
  document.title = uiText("documentTitle");
  canvas.setAttribute("aria-label", uiText("canvasAriaLabel"));
  titleLabel.textContent = uiText("title");
  orientationBadge.textContent = uiText("orientationBadge");
  orientationHeading.textContent = uiText("orientationTitle");
  orientationBody.textContent = uiText("orientationBody");
  resetButton.textContent = uiText("reset");
  editorToggleButton.textContent = editorOpen ? uiText("editorToggleClose") : uiText("editorToggleOpen");
  rewardClaimButton.textContent = uiText("rewardClaim");
  languageToggleButton.textContent = language === "zh" ? uiText("editorToggleToEn") : uiText("editorToggleToZh");
  languageToggleButton.setAttribute(
    "aria-label",
    language === "zh" ? uiText("languageToggleToEn") : uiText("languageToggleToZh")
  );
  dialogKicker.textContent = uiText("dialogKicker");
  confirmDialogButton.textContent = uiText("dialogConfirm");
  closeDialogButton.setAttribute("aria-label", uiText("dialogCloseLabel"));
  rewardKicker.textContent = uiText("rewardKicker");
  rewardTitle.textContent = uiText("rewardTitle");
  closeRewardButton.setAttribute("aria-label", uiText("rewardCloseLabel"));
  restartButton.textContent = uiText("rewardRestart");
  editorKicker.textContent = uiText("editorKicker");
  editorTitle.textContent = getEditorTitleText();
  editorTargetLabel.textContent = MAP_UI_COPY[language].mapEditorTargetLabel;
  editorTargetSelect.options[0].textContent = MAP_UI_COPY[language].mapEditorTargetStory;
  editorTargetSelect.options[1].textContent = MAP_UI_COPY[language].mapEditorTargetMap;
  if (editorTargetSelect.options[2]) {
    editorTargetSelect.options[2].textContent = language === "en" ? "Scene Elements" : "场景元素";
  }
  editorSceneTargetLabel.textContent = uiText("editorSceneSelectionLabel");
  editorSceneAssetLabel.textContent = uiText("editorSceneAssetLabel");
  editorSceneAssetNameLabel.textContent = uiText("editorSceneAssetNameLabel");
  editorSceneAssetXLabel.textContent = uiText("editorSceneAssetXLabel");
  editorSceneAssetYLabel.textContent = uiText("editorSceneAssetYLabel");
    editorSceneAssetWidthLabel.textContent = uiText("editorSceneAssetWidthLabel");
    editorSceneAssetHeightLabel.textContent = uiText("editorSceneAssetHeightLabel");
    editorSceneAssetScaleLabel.textContent = language === "en" ? "Free Resize" : "自由调大小";
    editorSceneAssetColorALabel.textContent = uiText("editorSceneAssetColorALabel");
  editorSceneAssetColorBLabel.textContent = uiText("editorSceneAssetColorBLabel");
  editorSceneAssetOpacityLabel.textContent = uiText("editorSceneAssetOpacityLabel");
  editorSceneAssetImageLabel.textContent = uiText("editorSceneAssetImageLabel");
  editorSceneAssetFileLabel.textContent = uiText("editorSceneAssetFileLabel");
  editorSceneAssetLockedLabel.textContent = uiText("editorSceneAssetLockedLabel");
  editorSceneAssetPersistLabel.textContent = uiText("editorSceneAssetPersistLabel");
  if (editorDeveloperModeLabel) editorDeveloperModeLabel.textContent = uiText("editorDeveloperModeLabel");
  if (editorDeveloperModeTopLabel && editorDeveloperModeTopLabel !== editorDeveloperModeLabel) {
    editorDeveloperModeTopLabel.textContent = uiText("editorDeveloperModeLabel");
  }
  if (editorDeveloperMode) editorDeveloperMode.checked = developerMode;
  editorSceneAssetApply.textContent = uiText("editorSceneAssetApply");
  editorSceneAssetReset.textContent = uiText("editorSceneAssetReset");
  editorSceneAssetTip.textContent = uiText("editorSceneAssetTip");
  editorSceneLabel.textContent = uiText("editorSceneLabel");
  editorDialogueLabel.textContent = uiText("editorDialogueLabel");
  editorCardTitleLabel.textContent = uiText("editorCardTitleLabel");
  editorCardFactsLabel.textContent = uiText("editorCardFactsLabel");
  editorDialogue.placeholder = uiText("editorDialoguePlaceholder");
  editorCardFacts.placeholder = uiText("editorCardFactsPlaceholder");
  editorApplyButton.textContent = uiText("editorApply");
  editorResetButton.textContent = uiText("editorReset");
  editorMapLabel.textContent = MAP_UI_COPY[language].mapEditorMapLabel;
  editorMapTitleLabel.textContent = MAP_UI_COPY[language].mapEditorNpcTitleLabel;
  editorMapIntroLabel.textContent = MAP_UI_COPY[language].mapEditorNpcIntroLabel;
  editorMapImageLabel.textContent = MAP_UI_COPY[language].mapEditorNpcImageLabel;
  editorMapXLabel.textContent = MAP_UI_COPY[language].mapEditorNpcXLabel;
  editorMapYLabel.textContent = MAP_UI_COPY[language].mapEditorNpcYLabel;
  editorMapLockLabel.textContent = MAP_UI_COPY[language].mapEditorNpcLockLabel;
  editorMapApplyButton.textContent = MAP_UI_COPY[language].mapEditorNpcApply;
  editorMapResetButton.textContent = MAP_UI_COPY[language].mapEditorNpcReset;
  mapModalKicker.textContent = MAP_UI_COPY[language].mapModalKicker;
  closeMapButton.setAttribute("aria-label", MAP_UI_COPY[language].mapModalCloseLabel);
  openMapEditorButton.textContent = MAP_UI_COPY[language].mapModalOpenEditor;
  rewardClaimWrap.classList.toggle("hidden", !(layout.scenes[sceneIndex].special === "reward" && !rewardShown && !rewardModalVisible()));

  layout = buildLayout();
  mapLayout = buildMapLayout();
  if (gameMode === "map") {
    player.x = clamp(prevMapX, 0, Math.max(0, mapLayout.worldWidth - player.width));
    player.y = mapLayout.groundY - player.height;
    cameraX = clamp(player.x - window.innerWidth * 0.35, 0, Math.max(0, mapLayout.worldWidth - window.innerWidth));
  } else {
    const scene = layout.scenes[sceneIndex];
    player.x = scene.startX + scene.width * progress;
    player.y = layout.groundY - player.height;
    cameraX = clampStoryCameraX(scene, player.x - window.innerWidth * 0.35);
  }

  refreshEditorOptions();
  if (editorOpen) {
    populateEditorFields();
  }
  if (dialogModalVisible()) {
    showCharacterCard(layout.scenes[activeDialogSceneIndex]);
  }
  if (mapModalVisible()) {
    refreshMapModalContent();
  }
  if (rewardModalVisible()) {
    renderRewardModal();
  }
  setEditorStatus(editorOpen ? getEditorEditingMessage() : getEditorReadyMessage());
  syncUi();
  persist();
}

function normalizeLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function loadSceneOverrides(): SceneOverrides {
  try {
    const raw = localStorage.getItem(EDITOR_SAVE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SceneOverride> | null;
    if (!parsed || typeof parsed !== "object") return {};

    const result: SceneOverrides = {};
    for (const [key, value] of Object.entries(parsed)) {
      const index = Number(key);
      if (Number.isNaN(index) || !SCENES[index] || !value || typeof value !== "object") continue;
      result[index] = sanitizeOverride(value, SCENES[index]);
      if (result[index]?.assets?.ground?.y !== undefined) {
        result[index]!.assets = {
          ...(result[index]!.assets ?? {}),
          ground: {
            ...(result[index]!.assets?.ground ?? {}),
            y: clamp(
              result[index]!.assets?.ground?.y ?? getBaseGroundY(),
              Math.round(window.innerHeight * 0.58),
              Math.round(window.innerHeight * 0.88)
            ),
          },
        };
      }
    }
    return result;
  } catch {
    return {};
  }
}

function sanitizeOverride(value: SceneOverride, base: SceneData): SceneOverride {
  const dialogue = Array.isArray(value.dialogue)
    ? value.dialogue.map((line) => String(line).trim()).filter(Boolean)
    : undefined;
  const cardFacts = Array.isArray(value.cardFacts)
    ? value.cardFacts.map((line) => String(line).trim()).filter(Boolean)
    : undefined;
  const rewardText = Array.isArray(value.rewardText)
    ? value.rewardText.map((line) => String(line).trim()).filter(Boolean)
    : undefined;

  return {
    title: typeof value.title === "string" ? value.title : undefined,
    subtitle: typeof value.subtitle === "string" ? value.subtitle : undefined,
    dialogue: dialogue && dialogue.length ? dialogue : undefined,
    cardTitle: typeof value.cardTitle === "string" ? value.cardTitle : undefined,
    cardFacts: cardFacts && cardFacts.length ? cardFacts : undefined,
    unlockHint: typeof value.unlockHint === "string" ? value.unlockHint : undefined,
    rewardText: rewardText && rewardText.length ? rewardText : undefined,
    assets: sanitizeSceneAssetOverrides(value.assets),
  };
}

function persistSceneOverrides() {
  localStorage.setItem(EDITOR_SAVE_KEY, JSON.stringify(sceneOverrides));
}

function loadSceneAssetOverrides(): SceneAssetOverrides {
  try {
    const raw = localStorage.getItem(EDITOR_SAVE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SceneOverride> | null;
    if (!parsed || typeof parsed !== "object") return {};

    const result: SceneAssetOverrides = {};
    for (const [key, value] of Object.entries(parsed)) {
      const index = Number(key);
      if (Number.isNaN(index) || !SCENES[index] || !value || typeof value !== "object") continue;
      const assets = sanitizeSceneAssetOverrides((value as SceneOverride).assets);
      if (assets) {
        result[index] = assets;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function sanitizeSceneAssetOverrides(value: SceneOverride["assets"]) {
  if (!value || typeof value !== "object") return undefined;
  const result: Partial<Record<SceneAssetKey, SceneAssetOverride>> = {};
  for (const key of EDITOR_SCENE_ASSET_KEYS) {
    const entry = value[key];
    if (!entry || typeof entry !== "object") continue;
    const asset = sanitizeSceneAssetOverrideForKey(key, entry as SceneAssetOverride);
    if (asset) {
      result[key] = asset;
    }
  }
  return Object.keys(result).length ? result : undefined;
}

function sanitizeSceneAssetOverrideForKey(key: SceneAssetKey, value: SceneAssetOverride): SceneAssetOverride | null {
  const x = typeof value.x === "number" ? value.x : undefined;
  const y = typeof value.y === "number" ? value.y : undefined;
  const width = typeof value.width === "number" ? value.width : undefined;
  const height = typeof value.height === "number" ? value.height : undefined;
  const opacityRaw = typeof value.opacity === "number" ? clamp01(value.opacity) : undefined;
  const opacity = key === "background" ? Math.max(opacityRaw ?? 1, 0.12) : opacityRaw;
  const locked = typeof value.locked === "boolean" ? value.locked : undefined;
  const imageUrl = typeof value.imageUrl === "string" ? normalizeImageUrl(value.imageUrl) : undefined;
  const colorA = typeof value.colorA === "string" ? normalizeColorForInput(value.colorA) : undefined;
  const colorB = typeof value.colorB === "string" ? normalizeColorForInput(value.colorB) : undefined;
  const name = typeof value.name === "string" ? value.name.trim() : undefined;

  if (
    x === undefined &&
    y === undefined &&
    width === undefined &&
    height === undefined &&
    opacity === undefined &&
    locked === undefined &&
    imageUrl === undefined &&
    colorA === undefined &&
    colorB === undefined &&
    !name
  ) {
    return null;
  }

  return {
    name: name || undefined,
    x,
    y,
    width,
    height,
    imageUrl,
    colorA,
    colorB,
    opacity,
    locked,
  };
}

function persistSceneAssetOverrides() {
  persistSceneOverrides();
}

function migrateSceneBackdropDefaults() {
  try {
    if (localStorage.getItem(SCENE_ASSET_MIGRATION_KEY) === "done") return;
  } catch {
    // ignore storage errors
  }

  try {
    localStorage.setItem(SCENE_ASSET_MIGRATION_KEY, "done");
  } catch {
    // ignore storage errors
  }
}

function loadMapOverrides(): MapNpcOverrides {
  try {
    const raw = localStorage.getItem(MAP_EDITOR_SAVE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, MapNpcOverride> | null;
    if (!parsed || typeof parsed !== "object") return {};

    const result: MapNpcOverrides = {};
    for (const [key, value] of Object.entries(parsed)) {
      const index = Number(key);
      if (Number.isNaN(index) || !MAP_NPCS[index] || !value || typeof value !== "object") continue;
      result[index] = sanitizeMapOverride(value);
    }
    return result;
  } catch {
    return {};
  }
}

function sanitizeMapOverride(value: MapNpcOverride): MapNpcOverride {
  const sanitizeLanguage = (entry: unknown): MapNpcLanguageOverride | undefined => {
    if (!entry || typeof entry !== "object") return undefined;
    const typed = entry as MapNpcLanguageOverride;
    const intro = Array.isArray(typed.intro)
      ? typed.intro.map((line) => String(line).trim()).filter(Boolean)
      : undefined;

    return {
      title: typeof typed.title === "string" ? typed.title : undefined,
      intro: intro && intro.length ? intro : undefined,
      imageUrl: typeof typed.imageUrl === "string" ? typed.imageUrl : undefined,
    };
  };

  return {
    x: typeof value.x === "number" ? value.x : undefined,
    y: typeof value.y === "number" ? value.y : undefined,
    locked: typeof value.locked === "boolean" ? value.locked : undefined,
    zh: sanitizeLanguage(value.zh),
    en: sanitizeLanguage(value.en),
  };
}

function persistMapOverrides() {
  localStorage.setItem(MAP_EDITOR_SAVE_KEY, JSON.stringify(mapOverrides));
}

function buildEditableDataBundle(): EditableStorageBundle {
  const storage: Partial<Record<string, string>> = {};
  const sceneOverridesPayload = JSON.stringify(sceneOverrides);
  const mapOverridesPayload = JSON.stringify(mapOverrides);
  const savePayload = localStorage.getItem(SAVE_KEY);
  const languagePayload = localStorage.getItem(LANGUAGE_KEY);

  if (savePayload !== null) storage[SAVE_KEY] = savePayload;
  if (languagePayload !== null) storage[LANGUAGE_KEY] = languagePayload;
  storage[EDITOR_SAVE_KEY] = sceneOverridesPayload;
  storage[MAP_EDITOR_SAVE_KEY] = mapOverridesPayload;

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    storage,
  };
}

function exportEditableData() {
  const bundle = buildEditableDataBundle();
  const payload = JSON.stringify(bundle, null, 2);
  const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `yougui-lamb-game-edits-${stamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  setEditorStatus(language === "en" ? "Export complete. Save the JSON file." : "已导出修改，请保存 JSON 文件。");
}

async function importEditableData(file: File) {
  const raw = await readFileAsText(file);
  const parsed = JSON.parse(raw) as Partial<EditableStorageBundle> | Record<string, unknown>;
  const storageCandidate =
    parsed && typeof parsed === "object" && "storage" in parsed && parsed.storage && typeof parsed.storage === "object"
      ? (parsed.storage as Record<string, unknown>)
      : (parsed as Record<string, unknown>);

  for (const key of EDITABLE_STORAGE_KEYS) {
    localStorage.removeItem(key);
  }

  let imported = 0;
  for (const key of EDITABLE_STORAGE_KEYS) {
    const value = storageCandidate[key];
    if (typeof value !== "string") continue;
    localStorage.setItem(key, value);
    imported += 1;
  }

  if (typeof storageCandidate[SCENE_ASSET_MIGRATION_KEY] === "string") {
    localStorage.setItem(SCENE_ASSET_MIGRATION_KEY, String(storageCandidate[SCENE_ASSET_MIGRATION_KEY]));
  }

  setEditorStatus(
    language === "en"
      ? `Imported ${imported} groups. Reloading...`
      : `已导入 ${imported} 组修改，页面即将刷新。`
  );
  window.setTimeout(() => {
    window.location.reload();
  }, 350);
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function clamp01(value: number) {
  return clamp(value, 0, 1);
}

function clampStoryCameraX(scene: SceneLayout, desiredX: number) {
  const minX = Math.max(0, scene.startX - window.innerWidth * 0.08);
  const maxX = Math.max(
    minX,
    Math.min(layout.worldWidth - window.innerWidth, scene.endX - window.innerWidth * 0.56)
  );
  return clamp(desiredX, minX, maxX);
}

function roundRect(x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}






