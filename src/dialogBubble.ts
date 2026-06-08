export type DialogBubbleMode = "hint" | "dialog";

export interface DialogBubbleState {
  visible: boolean;
  x: number;
  y: number;
  mode: DialogBubbleMode;
  speaker: string;
  text: string;
}

export interface DialogBubbleApi {
  setState(state: DialogBubbleState): void;
  hide(): void;
  setOnClick(handler: () => void): void;
}

export function createDialogBubble(host: HTMLElement): DialogBubbleApi {
  const layer = document.createElement("div");
  layer.className = "dialog-bubble-layer";

  const bubble = document.createElement("button");
  bubble.type = "button";
  bubble.className = "dialog-bubble hidden";

  const speaker = document.createElement("div");
  speaker.className = "dialog-bubble__speaker";

  const text = document.createElement("div");
  text.className = "dialog-bubble__text";

  bubble.append(speaker, text);
  layer.append(bubble);
  host.append(layer);

  let clickHandler = () => {};

  bubble.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    clickHandler();
  });

  return {
    setState(state) {
      bubble.classList.toggle("hidden", !state.visible);
      bubble.classList.toggle("dialog-bubble--hint", state.mode === "hint");
      bubble.classList.toggle("dialog-bubble--dialog", state.mode === "dialog");
      bubble.style.left = `${state.x}px`;
      bubble.style.top = `${state.y}px`;
      speaker.textContent = state.speaker;
      text.textContent = state.text;
    },
    hide() {
      bubble.classList.add("hidden");
    },
    setOnClick(handler) {
      clickHandler = handler;
    },
  };
}
