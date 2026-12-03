import { Engine } from "@babylonjs/core";
import createStartScene from "./createStartScene";
import {createCharacterController} from "./createCharacterController";
import createRunScene from "./createRunScene";
import { gui } from "./gui";
import { setupCollisions } from "./collisions";
import type { SceneData } from "./interfaces";
//import { ShowInspector } from "@babylonjs/inspector";

const CanvasName = "renderCanvas";

let canvas = document.createElement("canvas");
canvas.id = CanvasName;

canvas.classList.add("background-canvas");
document.body.appendChild(canvas);

let eng = new Engine(canvas, true, {}, true);
window.addEventListener("resize", () => eng.resize());

async function main() {
    const startScene = await createStartScene(eng);
    createCharacterController(startScene);
    setupCollisions(startScene);
    gui(startScene);
    createRunScene(startScene);

  eng.runRenderLoop(() => {
    startScene.scene.render();
  });
}

void main();