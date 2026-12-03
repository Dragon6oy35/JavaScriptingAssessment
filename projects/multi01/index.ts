import { Engine, Scene } from "@babylonjs/core";
import createSnakeScene from "./createSnakeScene";
import createStartGui from "./createStartGui";


const CanvasName = "renderCanvas";

let canvas = document.createElement("canvas");
canvas.id = CanvasName;

canvas.classList.add("background-canvas");
document.body.appendChild(canvas);

const eng = new Engine(canvas, true, {}, true);
window.addEventListener("resize", () => eng.resize());

let activeScene: Scene;
let menuScene: Scene;
let snakeGame: ReturnType<typeof createSnakeScene>;
menuScene = createStartGui(eng, () => {
  snakeGame.start();
  activeScene = snakeGame.scene;
});
snakeGame = createSnakeScene(eng, () => {
  snakeGame.stop();
  activeScene = menuScene;
});
activeScene = menuScene;

eng.runRenderLoop(() => {
  activeScene.render();
});