import { Player } from "./Player";
import { InputManager } from "./InputManager";
import { Target } from "./Target";
import { NPC } from "./NPC";
import { OllamaClient } from "./OllamaClient";
import { GameContext, LevelContext } from "./types/Interfaces";

export class Game {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private player: Player;
  private target: Target;
  private npcs: NPC[] = [];
  private inputManager: InputManager;
  private ollamaClient: OllamaClient;
  private lastTime: number = 0;
  private isRunning: boolean = false;
  private currentLevel: number = 1;
  private gameState: "playing" | "levelComplete" | "generating" | "exploding" =
    "playing";
  private gameStartTime: number = 0;
  private explosionStartTime: number = 0;
  private explosionDuration: number = 1000;
  private currentLevelContext: LevelContext | null = null;

  constructor(canvasId: string) {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!this.canvas) {
      throw new Error(`Canvas with id "${canvasId}" not found`);
    }

    this.ctx = this.canvas.getContext("2d")!;
    if (!this.ctx) {
      throw new Error("Could not get 2D context from canvas");
    }

    this.inputManager = new InputManager();
    this.ollamaClient = new OllamaClient();
    this.player = new Player(50, 450);
    this.target = new Target(450, 50);

    // Generate initial level context and NPC
    this.initializeFirstLevel();
  }

  private calculateNPCCount(level: number): number {
    // Progressive difficulty: start with 1, add 1 every 2 levels, cap at 8
    return Math.min(8, Math.floor(1 + (level - 1) / 2));
  }

  private async initializeFirstLevel(): Promise<void> {
    try {
      // Generate context for level 1
      this.currentLevelContext = await this.ollamaClient.generateLevelContext(1);

      // Calculate how many NPCs for level 1
      const npcCount = this.calculateNPCCount(1);
      console.log(`Creating ${npcCount} NPCs for level 1`);

      // Generate multiple NPCs
      for (let i = 0; i < npcCount; i++) {
        const npcData = await this.ollamaClient.generateNPC(1, this.currentLevelContext || undefined);
        if (npcData) {
          const newNPC = new NPC(
            npcData.position.x,
            npcData.position.y,
            npcData.color,
            npcData.size,
            npcData.behaviorCode
          );
          this.npcs.push(newNPC);
        } else {
          // Fallback NPC
          const fallbackNPCs = this.ollamaClient.getFallbackMultipleNPCs(1, 1);
          const fallbackNPC = fallbackNPCs[0];
          const newNPC = new NPC(
            fallbackNPC.position.x,
            fallbackNPC.position.y,
            fallbackNPC.color,
            fallbackNPC.size,
            fallbackNPC.behaviorCode
          );
          this.npcs.push(newNPC);
        }
      }
    } catch (error) {
      console.error("Failed to initialize first level:", error);
      // Create fallback context and NPCs
      this.currentLevelContext = {
        levelNumber: 1,
        theme: "Training Ground",
        flavorText: "Welcome to the training facility. Avoid the guardian and reach the target.",
        description: "Learn the basics of movement and avoidance",
        npcRole: "Training Guardian testing your reflexes",
        environmentalFactors: ["safe environment", "basic obstacles", "learning zone"]
      };
      const fallbackNPC = new NPC(250, 250, "#FF6B6B", 20);
      this.npcs.push(fallbackNPC);
    }
  }

  start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    this.gameStartTime = performance.now();
    this.lastTime = performance.now();
    this.gameLoop();
  }

  stop(): void {
    this.isRunning = false;
  }

  private gameLoop = (currentTime: number = 0): void => {
    if (!this.isRunning) return;

    const deltaTime = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame(this.gameLoop);
  };

  private update(deltaTime: number): void {
    if (this.gameState === "playing") {
      this.player.update(
        deltaTime,
        this.inputManager,
        this.canvas.width,
        this.canvas.height
      );

      // Create game context for AI
      const context: GameContext = {
        playerPosition: this.player.getPosition(),
        targetPosition: this.target.getPosition(),
        canvasWidth: this.canvas.width,
        canvasHeight: this.canvas.height,
        currentLevel: this.currentLevel,
        gameTime: (performance.now() - this.gameStartTime) / 1000,
      };

      // Update all NPCs with AI behaviors
      for (const npc of this.npcs) {
        npc.update(context, deltaTime);
      }

      this.checkCollisions();
    } else if (this.gameState === "exploding") {
      const explosionTime = performance.now() - this.explosionStartTime;
      if (explosionTime >= this.explosionDuration) {
        this.restartLevel();
      }
    }
  }

  private checkCollisions(): void {
    const playerPos = this.player.getPosition();

    // Check collision with target
    const targetPos = this.target.getPosition();
    const targetDistance = Math.sqrt(
      Math.pow(playerPos.x - targetPos.x, 2) +
        Math.pow(playerPos.y - targetPos.y, 2)
    );

    if (targetDistance < this.player.getRadius() + this.target.getRadius()) {
      this.completeLevel();
      return;
    }

    // Check collision with NPCs
    for (const npc of this.npcs) {
      const npcPos = npc.getPosition();
      const npcDistance = Math.sqrt(
        Math.pow(playerPos.x - npcPos.x, 2) +
          Math.pow(playerPos.y - npcPos.y, 2)
      );

      if (npcDistance < this.player.getRadius() + npc.getRadius()) {
        console.log("Player exploding");
        this.explodePlayer();
        return;
      }
    }
  }

  private async completeLevel(): Promise<void> {
    this.gameState = "generating";

    try {
      const nextLevel = this.currentLevel + 1;

      // Generate level context first
      this.currentLevelContext = await this.ollamaClient.generateLevelContext(nextLevel);

      // Calculate how many NPCs for this level
      const npcCount = this.calculateNPCCount(nextLevel);
      console.log(`Creating ${npcCount} NPCs for level ${nextLevel}`);

      // Generate multiple NPCs for this level
      for (let i = 0; i < npcCount; i++) {
        const npcData = await this.ollamaClient.generateNPC(
          nextLevel,
          this.currentLevelContext || undefined
        );
        if (npcData) {
          const newNPC = new NPC(
            npcData.position.x,
            npcData.position.y,
            npcData.color,
            npcData.size,
            npcData.behaviorCode
          );
          this.npcs.push(newNPC);
        } else {
          // Fallback NPC
          const fallbackNPCs = this.ollamaClient.getFallbackMultipleNPCs(nextLevel, 1);
          const fallbackNPC = fallbackNPCs[0];
          const newNPC = new NPC(
            fallbackNPC.position.x,
            fallbackNPC.position.y,
            fallbackNPC.color,
            fallbackNPC.size,
            fallbackNPC.behaviorCode
          );
          this.npcs.push(newNPC);
        }
      }
    } catch (error) {
      console.error("Failed to generate level content:", error);
    }

    this.currentLevel++;
    this.player.setPosition(50, 450);
    this.target.setPosition(450, 50);
    this.gameState = "playing";
  }

  private explodePlayer(): void {
    this.gameState = "exploding";
    this.explosionStartTime = performance.now();
  }

  private restartLevel(): void {
    this.player.setPosition(50, 450);
    this.gameState = "playing";
  }

  private render(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.gameState === "exploding") {
      this.renderExplosion();
    } else {
      this.player.render(this.ctx);
    }

    this.target.render(this.ctx);

    for (const npc of this.npcs) {
      npc.render(this.ctx);
    }

    this.renderUI();
  }

  private renderExplosion(): void {
    const playerPos = this.player.getPosition();
    const explosionTime = performance.now() - this.explosionStartTime;
    const progress = explosionTime / this.explosionDuration;

    // Draw explosion effect with expanding circle and particles
    const explosionRadius = progress * 50;
    const alpha = 1 - progress;

    this.ctx.save();
    this.ctx.globalAlpha = alpha;

    // Draw main explosion circle
    this.ctx.fillStyle = "#FF6B6B";
    this.ctx.beginPath();
    this.ctx.arc(playerPos.x, playerPos.y, explosionRadius, 0, Math.PI * 2);
    this.ctx.fill();

    // Draw inner bright circle
    this.ctx.fillStyle = "#FFFF00";
    this.ctx.beginPath();
    this.ctx.arc(
      playerPos.x,
      playerPos.y,
      explosionRadius * 0.5,
      0,
      Math.PI * 2
    );
    this.ctx.fill();

    // Draw particle-like effects
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const particleDistance = progress * 30;
      const particleX = playerPos.x + Math.cos(angle) * particleDistance;
      const particleY = playerPos.y + Math.sin(angle) * particleDistance;

      this.ctx.fillStyle = "#FF4444";
      this.ctx.beginPath();
      this.ctx.arc(particleX, particleY, 3, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }

  private renderUI(): void {
    this.ctx.fillStyle = "#FFFFFF";
    this.ctx.font = "18px Arial";
    this.ctx.textAlign = "center";

    if (this.gameState === "generating") {
      this.ctx.fillText(
        "Generating AI Level...",
        this.canvas.width / 2,
        this.canvas.height / 2
      );
    } else if (this.gameState === "exploding") {
      this.ctx.fillText(
        "BOOM! Restarting...",
        this.canvas.width / 2,
        this.canvas.height / 2 - 50
      );
      this.ctx.fillText(
        `Level ${this.currentLevel}`,
        this.canvas.width / 2,
        25
      );
    } else {
      // Main UI display
      this.ctx.fillText(
        `Level ${this.currentLevel}`,
        this.canvas.width / 2,
        25
      );

      // Show NPC count
      this.ctx.font = "12px Arial";
      this.ctx.fillStyle = "#CCCCCC";
      this.ctx.fillText(
        `Enemies: ${this.npcs.length}`,
        70,
        25
      );

      // Display level context if available
      if (this.currentLevelContext) {
        this.ctx.font = "14px Arial";
        this.ctx.fillStyle = "#CCCCCC";

        // Theme
        this.ctx.fillText(
          this.currentLevelContext.theme,
          this.canvas.width / 2,
          45
        );

        // Flavor text
        this.ctx.font = "12px Arial";
        this.ctx.fillStyle = "#AAAAAA";
        this.ctx.fillText(
          this.currentLevelContext.flavorText,
          this.canvas.width / 2,
          this.canvas.height - 40
        );

        // NPC role (smaller text at bottom)
        this.ctx.font = "10px Arial";
        this.ctx.fillStyle = "#888888";
        this.ctx.fillText(
          this.currentLevelContext.npcRole,
          this.canvas.width / 2,
          this.canvas.height - 20
        );
      }
    }
  }
}
