import type { SceneData } from "./interfaces";
import {
  Button,
  AdvancedDynamicTexture,
  TextBlock,
  Grid,
  Rectangle,
  Control,
} from "@babylonjs/gui/2D";

var text1!: TextBlock; // modified by setText(newtext: string, index: number)
var text2!: TextBlock; // modified by setText(newtext: string, index: number)
var text3!: TextBlock; // modified by setText(newtext: string, index: number)
var text4!: TextBlock; // modified by setText(newtext: string, index: number)
var heading1!: TextBlock;
let audioContext: AudioContext | null = null;

function playClickTone(): void {
  audioContext ??= new AudioContext();
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(440, now);
  oscillator.frequency.exponentialRampToValueAtTime(660, now + 0.12);
  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.16);
}

function createSceneButton(
  name: string,
  index: string,
  x: string,
  y: string,
) {
  var button: Button = Button.CreateSimpleButton(name, index);
  button.left = x;
  button.top = y;
  button.width = "180px";
  button.height = "35px";
  button.color = "white";
  button.cornerRadius = 20;
  button.background = "green";

  button.onPointerClickObservable.add(function () {
    console.log("click event");
    let toggle: string =
      button.textBlock!.text == "clicked" ? "Click me!" : "clicked";
    button.textBlock!.text = toggle;
    playClickTone();
    console.log(toggle);
  });
  return button;
}

function createTextBlock(
  name: string,
  index: string,
  left: string,
  top: string,
) {
  let text: TextBlock = new TextBlock(name, index);
  text.text = index;
  text.color = "white";
  text.fontSize = 24;
  text.left = left;
  text.top = top;
  text.width = "200px";
  text.height = "46px";
  text.fontFamily = "Verdana";
  text.textWrapping = true;
  text.highlightColor = "red";
  text.horizontalAlignment = TextBlock.HORIZONTAL_ALIGNMENT_CENTER;
  text.verticalAlignment = TextBlock.VERTICAL_ALIGNMENT_CENTER;
  // event handling
  text.onPointerEnterObservable.add(function () {
    text.isHighlighted = true;
  });
  text.onPointerOutObservable.add(function () {
    text.isHighlighted = false;
  });
  return text;
}

export function gui(sceneData: SceneData): void {
  const scene = sceneData.scene;
  let advancedTexture: AdvancedDynamicTexture =
    AdvancedDynamicTexture.CreateFullscreenUI("myUI", true, scene);
  const engine = scene.getEngine();
  const panel = new Rectangle("guiPanel");
  const resizePanel = () => {
    panel.width = `${Math.max(0, Math.min(460, engine.getRenderWidth() - 40))}px`;
  };
  resizePanel();
  engine.onResizeObservable.add(resizePanel);
  panel.height = "180px";
  panel.cornerRadius = 12;
  panel.thickness = 1;
  panel.color = "#53614d";
  panel.background = "#101710e8";
  panel.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_LEFT;
  panel.verticalAlignment = Control.VERTICAL_ALIGNMENT_TOP;
  panel.left = "20px";
  panel.top = "20px";

  const panelGrid = new Grid("guiPanelGrid");
  panelGrid.width = "100%";
  panelGrid.height = "100%";
  panelGrid.paddingLeft = "12px";
  panelGrid.paddingRight = "12px";
  panelGrid.paddingTop = "10px";
  panelGrid.paddingBottom = "10px";
  panelGrid.addColumnDefinition(0.5);
  panelGrid.addColumnDefinition(0.5);
  panelGrid.addRowDefinition(0.34);
  panelGrid.addRowDefinition(0.33);
  panelGrid.addRowDefinition(0.33);
  panel.addControl(panelGrid);

  const button1 = createSceneButton("button1", "Click Me!", "0px", "0px");
  heading1 = createTextBlock("heading1", "Scene controls", "0px", "0px");
  text1 = createTextBlock("text1", "Collision data", "0px", "0px");
  text2 = createTextBlock("text2", "Collision data", "0px", "0px");
  text3 = createTextBlock("text3", "Collision data", "0px", "0px");
  text4 = createTextBlock("text4", "Collision data", "0px", "0px");

  heading1.fontSize = 20;
  heading1.fontWeight = "bold";
  heading1.width = "100%";
  heading1.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_LEFT;
  button1.width = "100%";
  button1.height = "38px";
  button1.background = "#345c2c";
  button1.cornerRadius = 6;

  const cells = [text1, text2, text3, text4];
  for (const [index, text] of cells.entries()) {
    text.width = "100%";
    text.fontSize = 15;
    text.color = "#d8e2d2";
    panelGrid.addControl(text, Math.floor(index / 2) + 1, index % 2);
  }

  panelGrid.addControl(heading1, 0, 0);
  panelGrid.addControl(button1, 0, 1);
  advancedTexture.addControl(panel);
}

export function setText(newtext: string, index: number) {
  switch (index) {
    case 1:
      text1.text = newtext;
      break;
    case 2:
      text2.text = newtext;
      break;
    case 3:
      text3.text = newtext;
      break;
    case 4:
      text4.text = newtext;
      break;

    default:
    // code block
  }
}