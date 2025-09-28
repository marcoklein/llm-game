export interface NPCState {
    position: { x: number; y: number };
    color: string;
    size: number;
    velocity: { x: number; y: number };
    customData: Record<string, any>;
}

export interface GameContext {
    playerPosition: { x: number; y: number };
    targetPosition: { x: number; y: number };
    canvasWidth: number;
    canvasHeight: number;
    currentLevel: number;
    gameTime: number;
}

export interface NPCBehavior {
    update(npc: NPCState, context: GameContext, deltaTime: number): void;
}

export interface LevelContext {
    levelNumber: number;
    theme: string;
    flavorText: string;
    description: string;
    npcRole: string;
    environmentalFactors: string[];
}