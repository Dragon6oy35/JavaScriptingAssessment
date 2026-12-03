import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const outputDirectory = "dist";
const scenes = [
  {
    name: "shapes01",
    entrypoint: "projects/shapes01/index.ts",
    styles: ["main.css"],
    assets: ["assets/textures"],
  },
  {
    name: "enviroment01",
    entrypoint: "projects/enviroment01/src/index.ts",
    styles: ["src/main.css"],
    assets: [
      "public/assets/audio/AMBBird.wav",
      "public/assets/environments/valleygrass.png",
      "public/assets/environments/villagegreen.png",
      "public/assets/environments/villageheightmap.png",
      "public/assets/sprites/tree.png",
      "public/assets/textures/cubehouse.png",
      "public/assets/textures/semihouse.png",
      ...["nx", "ny", "nz", "px", "py", "pz"].map(
        (side) => `public/assets/textures/skybox/skybox_${side}.jpg`,
      ),
    ],
  },
  {
    name: "player03",
    entrypoint: "projects/player03/index.ts",
    styles: ["main.css"],
    assets: [
      "HavokPhysics.wasm",
      "assets/textures/wood.jpg",
      ...["CommonTree_1", "CommonTree_2", "CommonTree_3"].flatMap((tree) => [
        `assets/nature/glTF/${tree}.gltf`,
        `assets/nature/glTF/${tree}.bin`,
      ]),
      ...[
        "Bark_NormalTree_Normal.png",
        "Bark_NormalTree.png",
        "Leaves_NormalTree_C.png",
      ].map((file) => `assets/nature/glTF/${file}`),
    ],
  },
  {
    name: "player05",
    entrypoint: "projects/player05/index.ts",
    styles: ["main.css"],
    assets: [
      "HavokPhysics.wasm",
      "assets/textures/wood.jpg",
      "assets/men/Farmer.gltf",
      ...["CommonTree_1", "CommonTree_2", "CommonTree_3"].flatMap((tree) => [
        `assets/nature/glTF/${tree}.gltf`,
        `assets/nature/glTF/${tree}.bin`,
      ]),
      ...[
        "Bark_NormalTree_Normal.png",
        "Bark_NormalTree.png",
        "Leaves_NormalTree_C.png",
      ].map((file) => `assets/nature/glTF/${file}`),
    ],
  },
  {
    name: "multi01",
    entrypoint: "projects/multi01/index.ts",
    styles: ["main.css"],
    assets: [],
  },
] as const;

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

for (const file of ["index.html", "documents.html", "site.css"]) {
  await cp(file, join(outputDirectory, file));
}

await mkdir(join(outputDirectory, "projects"), { recursive: true });
for (const file of ["scene-navigation.css", "scene-navigation.js"]) {
  await cp(join("projects", file), join(outputDirectory, "projects", file));
}

for (const { name: scene, entrypoint, styles, assets } of scenes) {
  const sourceDirectory = join("projects", scene);
  const targetDirectory = join(outputDirectory, sourceDirectory);
  await mkdir(targetDirectory, { recursive: true });
  await cp(join(sourceDirectory, "index.html"), join(targetDirectory, "index.html"));

  for (const assetPath of styles) {
    const sourcePath = join(sourceDirectory, assetPath);
    await cp(sourcePath, join(targetDirectory, assetPath), { recursive: true });
  }

  for (const assetPath of assets) {
    const sourcePath = join(sourceDirectory, assetPath);
    const targetPath = join(targetDirectory, assetPath);
    await mkdir(dirname(targetPath), { recursive: true });
    await cp(sourcePath, targetPath, { recursive: true });
  }

  const result = await Bun.build({
    entrypoints: [entrypoint],
    outdir: targetDirectory,
    naming: "index.js",
    target: "browser",
    minify: true,
  });
  if (!result.success) {
    throw new Error(`Could not bundle ${scene}:\n${result.logs.join("\n")}`);
  }

  const sourceHtml = await readFile(join(targetDirectory, "index.html"), "utf8");
  const scriptPath = scene === "enviroment01" ? "./src/index.ts" : "./index.ts";
  if (!sourceHtml.includes(scriptPath)) {
    throw new Error(`Could not find the TypeScript entrypoint in ${scene}/index.html`);
  }

  const publishedHtml = sourceHtml
    .replace(/<base href="[^"]+">/, '<base href="./">')
    .replace('href="/projects/scene-navigation.css"', 'href="../scene-navigation.css"')
    .replace('src="/projects/scene-navigation.js"', 'src="../scene-navigation.js"')
    .replaceAll('href="/"', 'href="../../"')
    .replaceAll('href="/projects/', 'href="../')
    .replaceAll('value="/projects/', 'value="../')
    .replace(`src="${scriptPath}"`, 'src="./index.js"');

  if (/href="\/projects\/|src="[^"]+\.ts"|href="\/"/.test(publishedHtml)) {
    throw new Error(`Unresolved root-relative URL in ${scene}/index.html`);
  }
  await writeFile(join(targetDirectory, "index.html"), publishedHtml);
}
