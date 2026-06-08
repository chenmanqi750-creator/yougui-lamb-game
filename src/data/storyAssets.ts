import type { SceneKind } from "./levels";

export const STORY_ASSET_VERSION = "20260608-17";

export const STORY_BACKGROUND_IMAGE_URL = `/assets/background.png?v=${STORY_ASSET_VERSION}`;
export const STORY_SKY_IMAGE_URL = STORY_BACKGROUND_IMAGE_URL;
export const STORY_GROUND_IMAGE_URL = STORY_BACKGROUND_IMAGE_URL;

const STORY_PROP_IMAGE_URLS: Record<SceneKind, string> = {
  house: `/assets/story/house-1.png?v=${STORY_ASSET_VERSION}`,
  pig: `/assets/story/wall.png?v=${STORY_ASSET_VERSION}`,
  "sheep-zun": `/assets/story/well.png?v=${STORY_ASSET_VERSION}`,
  dog: `/assets/story/stove.png?v=${STORY_ASSET_VERSION}`,
  "wine-zun": `/assets/story/wine-shop.png?v=${STORY_ASSET_VERSION}`,
  figurine: `/assets/story/figurine-1.png?v=${STORY_ASSET_VERSION}`,
  "brown-sheep": `/assets/story/woods.png?v=${STORY_ASSET_VERSION}`,
  "mother-sheep": `/assets/story/tree.png?v=${STORY_ASSET_VERSION}`,
  reward: `/assets/story/house-2.png?v=${STORY_ASSET_VERSION}`,
};

const STORY_NPC_IMAGE_URLS: Record<SceneKind, string> = {
  house: `/assets/story/curved-house.png?v=${STORY_ASSET_VERSION}`,
  pig: `/assets/story/red-pig.png?v=${STORY_ASSET_VERSION}`,
  "sheep-zun": `/assets/story/sheep-zun-1.png?v=${STORY_ASSET_VERSION}`,
  dog: `/assets/story/stove-dog.png?v=${STORY_ASSET_VERSION}`,
  "wine-zun": `/assets/story/sheep-zun-2.png?v=${STORY_ASSET_VERSION}`,
  figurine: `/assets/story/figurine.png?v=${STORY_ASSET_VERSION}`,
  "brown-sheep": `/assets/story/sheep-zun-2.png?v=${STORY_ASSET_VERSION}`,
  "mother-sheep": `/assets/story/sheep-zun-1.png?v=${STORY_ASSET_VERSION}`,
  reward: `/assets/story/house-2.png?v=${STORY_ASSET_VERSION}`,
};

export function getStoryPropImageUrl(kind: SceneKind) {
  return STORY_PROP_IMAGE_URLS[kind] ?? "";
}

export function getStoryNpcImageUrl(kind: SceneKind) {
  return STORY_NPC_IMAGE_URLS[kind] ?? "";
}
