import type { SceneData } from "./interfaces";

export default function createRunScene(runScene: SceneData): void {
	runScene.scene.onAfterRenderObservable.add(() => {});
}
