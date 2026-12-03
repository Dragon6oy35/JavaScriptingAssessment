import type { SceneData } from "./interfaces";


export default function createRunScene(runScene: SceneData) {
  runScene.scene.onBeforeRenderObservable.add(() => {
    const deltaSeconds = runScene.scene.getEngine().getDeltaTime() / 1000;

    runScene.box.rotation.y += deltaSeconds * 0.6;
    runScene.cylinder.rotation.x += deltaSeconds * 0.5;
    runScene.cone.rotation.z += deltaSeconds * 0.7;
    runScene.triangle.rotation.y += deltaSeconds * 0.8;
    runScene.capsule.rotation.z -= deltaSeconds * 0.4;
    runScene.torus.rotation.x += deltaSeconds * 0.9;
    runScene.extrusion.rotation.y += deltaSeconds * 0.55;
    runScene.octahedron.rotation.y -= deltaSeconds * 0.75;
    runScene.octahedron.rotation.x += deltaSeconds * 0.35;
  });
}