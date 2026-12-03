import {
  Color3,
  Color4,
  Engine,
  FreeCamera,
  HemisphericLight,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Vector3,
} from "@babylonjs/core";
import {
  AdvancedDynamicTexture,
  Button,
  Control,
  Rectangle,
  StackPanel,
  TextBlock,
} from "@babylonjs/gui";

type Cell = { x: number; z: number };

const boardSize = 20;
const stepSeconds = 0.22;

export interface SnakeGame {
  scene: Scene;
  start: () => void;
  stop: () => void;
}

export default function createSnakeScene(
  engine: Engine,
  onReturnToMenu: () => void,
): SnakeGame {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.035, 0.055, 0.04, 1);

  const camera = new FreeCamera(
    "snakeCamera",
    new Vector3(0, 25, 0),
    scene,
  );
  camera.setTarget(Vector3.Zero());
  camera.upVector = new Vector3(0, 0, 1);

  const light = new HemisphericLight(
    "snakeLight",
    new Vector3(0, 1, 0),
    scene,
  );
  light.intensity = 0.9;

  const groundMaterial = new StandardMaterial("boardMaterial", scene);
  groundMaterial.diffuseColor = new Color3(0.08, 0.12, 0.09);
  groundMaterial.specularColor = Color3.Black();
  const ground = MeshBuilder.CreateGround(
    "snakeBoard",
    { width: boardSize, height: boardSize },
    scene,
  );
  ground.material = groundMaterial;
  ground.isPickable = false;

  const gridLines: Vector3[][] = [];
  for (let line = 0; line <= boardSize; line++) {
    const position = -boardSize / 2 + line;
    gridLines.push([
      new Vector3(position, 0.02, -boardSize / 2),
      new Vector3(position, 0.02, boardSize / 2),
    ]);
    gridLines.push([
      new Vector3(-boardSize / 2, 0.02, position),
      new Vector3(boardSize / 2, 0.02, position),
    ]);
  }
  const grid = MeshBuilder.CreateLineSystem(
    "boardGrid",
    { lines: gridLines, updatable: false },
    scene,
  );
  grid.color = new Color3(0.18, 0.25, 0.19);
  grid.isPickable = false;

  const snakeMaterial = new StandardMaterial("snakeMaterial", scene);
  snakeMaterial.diffuseColor = new Color3(0.28, 0.82, 0.25);
  snakeMaterial.emissiveColor = new Color3(0.08, 0.24, 0.04);
  snakeMaterial.specularColor = Color3.Black();
  const headMaterial = new StandardMaterial("snakeHeadMaterial", scene);
  headMaterial.diffuseColor = new Color3(0.68, 1, 0.36);
  headMaterial.emissiveColor = new Color3(0.22, 0.4, 0.08);
  headMaterial.specularColor = Color3.Black();
  const foodMaterial = new StandardMaterial("foodMaterial", scene);
  foodMaterial.diffuseColor = new Color3(1, 0.28, 0.2);
  foodMaterial.emissiveColor = new Color3(0.35, 0.05, 0.03);
  foodMaterial.specularColor = Color3.Black();

  const snakeMeshes: Mesh[] = [];
  let snake: Cell[] = [];
  let segmentStarts: Cell[] = [];
  let direction: Cell = { x: 1, z: 0 };
  let nextDirection: Cell = direction;
  let hasPendingTurn = false;
  let food: Cell = { x: 0, z: 0 };
  let foodMesh: Mesh;
  let score = 0;
  let elapsed = 0;
  let isGameOver = false;
  let isGameActive = false;
  let hasPlayed = false;
  let hasStarted = false;
  let gameOverPanel: StackPanel | undefined;

  const ui = AdvancedDynamicTexture.CreateFullscreenUI("snakeUI", true, scene);
  const scoreText = new TextBlock("snakeScore", "Score: 0");
  scoreText.height = "42px";
  scoreText.width = "200px";
  scoreText.color = "#f5f7f3";
  scoreText.fontSize = 22;
  scoreText.fontWeight = "bold";
  scoreText.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_LEFT;
  scoreText.verticalAlignment = Control.VERTICAL_ALIGNMENT_TOP;
  scoreText.left = "20px";
  scoreText.top = "18px";
  ui.addControl(scoreText);

  const menuButton = Button.CreateSimpleButton("returnToMenu", "Menu");
  menuButton.width = "100px";
  menuButton.height = "40px";
  menuButton.color = "#f5f7f3";
  menuButton.cornerRadius = 6;
  menuButton.background = "#345c2c";
  menuButton.thickness = 0;
  menuButton.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_RIGHT;
  menuButton.verticalAlignment = Control.VERTICAL_ALIGNMENT_TOP;
  menuButton.left = "-20px";
  menuButton.top = "18px";
  menuButton.onPointerUpObservable.add(returnToMenu);
  ui.addControl(menuButton);

  function returnToMenu(): void {
    isGameActive = false;
    onReturnToMenu();
  }

  function toWorld(cell: Cell): Vector3 {
    return new Vector3(
      cell.x - boardSize / 2 + 0.5,
      0.32,
      cell.z - boardSize / 2 + 0.5,
    );
  }

  function isOccupied(cell: Cell): boolean {
    return snake.some((segment) => segment.x === cell.x && segment.z === cell.z);
  }

  function placeFood(): void {
    const available: Cell[] = [];
    for (let x = 0; x < boardSize; x++) {
      for (let z = 0; z < boardSize; z++) {
        const cell = { x, z };
        if (!isOccupied(cell)) available.push(cell);
      }
    }

    if (available.length === 0) {
      endGame();
      return;
    }

    food = available[Math.floor(Math.random() * available.length)]!;
    foodMesh.position.copyFrom(toWorld(food));
  }

  function endGame(): void {
    isGameOver = true;
    const panel = new StackPanel("gameOverPanel");
    panel.width = "340px";
    panel.height = "210px";
    panel.spacing = 12;
    panel.horizontalAlignment = Control.HORIZONTAL_ALIGNMENT_CENTER;
    panel.verticalAlignment = Control.VERTICAL_ALIGNMENT_CENTER;
    const background = new Rectangle("gameOverBackground");
    background.width = "100%";
    background.height = "100%";
    background.cornerRadius = 10;
    background.thickness = 1;
    background.color = "#53614d";
    background.background = "#101710ee";
    background.addControl(panel);

    const message = new TextBlock("gameOverMessage", `Game over\nScore: ${score}`);
    message.height = "100px";
    message.color = "#f5f7f3";
    message.fontSize = 28;
    message.fontWeight = "bold";
    panel.addControl(message);

    const backButton = Button.CreateSimpleButton("gameOverMenu", "Back to menu");
    backButton.width = "190px";
    backButton.height = "46px";
    backButton.color = "#f5f7f3";
    backButton.cornerRadius = 6;
    backButton.background = "#345c2c";
    backButton.thickness = 0;
    backButton.onPointerUpObservable.add(returnToMenu);
    panel.addControl(backButton);

    ui.addControl(background);
    gameOverPanel = panel;
  }

  function updateSnakeMeshes(progress: number): void {
    while (snakeMeshes.length < snake.length) {
      const segment = MeshBuilder.CreateBox(
        `snakeSegment${snakeMeshes.length}`,
        { size: 0.86 },
        scene,
      );
      segment.material = snakeMeshes.length === 0 ? headMaterial : snakeMaterial;
      segment.isPickable = false;
      snakeMeshes.push(segment);
    }
    snakeMeshes.forEach((mesh, index) => {
      mesh.isVisible = index < snake.length;
      if (mesh.isVisible) {
        const start = segmentStarts[index] ?? snake[index]!;
        const target = snake[index]!;
        const startX = start.x - boardSize / 2 + 0.5;
        const startZ = start.z - boardSize / 2 + 0.5;
        const targetX = target.x - boardSize / 2 + 0.5;
        const targetZ = target.z - boardSize / 2 + 0.5;
        mesh.position.set(
          startX + (targetX - startX) * progress,
          0.32,
          startZ + (targetZ - startZ) * progress,
        );
        mesh.material = index === 0 ? headMaterial : snakeMaterial;
      }
    });
  }

  function resetGame(): void {
    snake = [
      { x: 8, z: 10 },
      { x: 7, z: 10 },
      { x: 6, z: 10 },
    ];
    direction = { x: 1, z: 0 };
    nextDirection = direction;
    hasPendingTurn = false;
    score = 0;
    elapsed = 0;
    isGameOver = false;
    hasStarted = false;
    segmentStarts = snake.map((cell) => ({ ...cell }));
    scoreText.text = "Score: 0";
    if (gameOverPanel) {
      gameOverPanel.parent?.dispose();
      gameOverPanel = undefined;
    }
    updateSnakeMeshes(1);
    placeFood();
  }

  function advanceSnake(): void {
    const previousSnake = snake.map((cell) => ({ ...cell }));
    direction = nextDirection;
    hasPendingTurn = false;
    const head = snake[0]!;
    const nextHead = {
      x: head.x + direction.x,
      z: head.z + direction.z,
    };

    const hitWall =
      nextHead.x < 0 ||
      nextHead.x >= boardSize ||
      nextHead.z < 0 ||
      nextHead.z >= boardSize;
    const eating = nextHead.x === food.x && nextHead.z === food.z;
    const body = eating ? snake : snake.slice(0, -1);
    const hitSelf = body.some(
      (segment) => segment.x === nextHead.x && segment.z === nextHead.z,
    );

    if (hitWall || hitSelf) {
      endGame();
      return;
    }

    snake.unshift(nextHead);
    if (eating) {
      score += 1;
      scoreText.text = `Score: ${score}`;
      placeFood();
    } else {
      snake.pop();
    }
    segmentStarts = snake.map((_, index) => {
      const previousIndex = Math.min(
        Math.max(index - 1, 0),
        previousSnake.length - 1,
      );
      return previousSnake[previousIndex] ?? snake[index]!;
    });
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    const proposedDirection: Cell | undefined = {
      arrowup: { x: 0, z: 1 },
      w: { x: 0, z: 1 },
      arrowdown: { x: 0, z: -1 },
      s: { x: 0, z: -1 },
      arrowleft: { x: -1, z: 0 },
      a: { x: -1, z: 0 },
      arrowright: { x: 1, z: 0 },
      d: { x: 1, z: 0 },
    }[key];

    if (!proposedDirection || !isGameActive || isGameOver) return;
    event.preventDefault();
    if (!hasStarted) {
      direction = proposedDirection;
      nextDirection = proposedDirection;
      hasStarted = true;
      return;
    }
    if (hasPendingTurn) return;
    if (
      proposedDirection.x !== -direction.x ||
      proposedDirection.z !== -direction.z
    ) {
      nextDirection = proposedDirection;
      hasPendingTurn = true;
    }
  }

  foodMesh = MeshBuilder.CreateSphere(
    "snakeFood",
    { diameter: 0.65, segments: 12 },
    scene,
  );
  foodMesh.material = foodMaterial;
  foodMesh.isPickable = false;

  resetGame();
  window.addEventListener("keydown", handleKeyDown);
  scene.onDisposeObservable.add(() => {
    window.removeEventListener("keydown", handleKeyDown);
  });
  scene.onBeforeRenderObservable.add(() => {
    if (!isGameActive || !hasStarted || isGameOver) return;
    elapsed += Math.min(scene.getEngine().getDeltaTime() / 1000, 0.05);
    if (elapsed >= stepSeconds) {
      elapsed -= stepSeconds;
      advanceSnake();
    }
    updateSnakeMeshes(Math.min(elapsed / stepSeconds, 1));
  });

  return {
    scene,
    start: () => {
      if (!hasPlayed || isGameOver) {
        resetGame();
      }
      hasPlayed = true;
      isGameActive = true;
    },
    stop: () => {
      isGameActive = false;
    },
  };
}
