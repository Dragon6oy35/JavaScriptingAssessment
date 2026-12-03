import {
  ArcRotateCamera,
  Color4,
  Engine,
  Scene,
  Vector3,
} from "@babylonjs/core";
import {
  AdvancedDynamicTexture,
  Button,
  Control,
  StackPanel,
  TextBlock,
} from "@babylonjs/gui";

export default function createStartGui(
  engine: Engine,
  onStartGame: () => void,
): Scene {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.035, 0.055, 0.04, 1);

  const camera = new ArcRotateCamera(
    "menuCamera",
    -Math.PI / 2,
    Math.PI / 2.5,
    10,
    Vector3.Zero(),
    scene,
  );
  camera.attachControl(false);

  const ui = AdvancedDynamicTexture.CreateFullscreenUI("menuUI", true, scene);
  const panel = new StackPanel("menuPanel");
  const resizePanel = () => {
    panel.width = `${Math.max(0, Math.min(420, engine.getRenderWidth() - 40))}px`;
  };
  resizePanel();
  engine.onResizeObservable.add(resizePanel);
  panel.spacing = 16;
  panel.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_CENTER;
  panel.verticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER;
  ui.addControl(panel);

  const title = new TextBlock("gameTitle", "SNAKE");
  title.height = "72px";
  title.color = "#c8ff87";
  title.fontSize = 48;
  title.fontWeight = "bold";
  panel.addControl(title);

  const instructions = new TextBlock(
    "gameInstructions",
    "Use the arrow keys or WASD to eat the food and grow. Press a direction to start.",
  );
  instructions.height = "60px";
  instructions.color = "#f5f7f3";
  instructions.fontSize = 18;
  instructions.textWrapping = true;
  panel.addControl(instructions);

  const startButton = Button.CreateSimpleButton("startGame", "Play Snake");
  startButton.width = "200px";
  startButton.height = "52px";
  startButton.color = "#f5f7f3";
  startButton.cornerRadius = 8;
  startButton.background = "#345c2c";
  startButton.thickness = 0;
  startButton.onPointerUpObservable.add(onStartGame);
  panel.addControl(startButton);

  return scene;
}
