import { LevelContext } from "./types/Interfaces";

export interface NPCData {
  position: { x: number; y: number };
  color: string;
  size: number;
  behaviorCode?: string;
}

export class OllamaClient {
  private baseUrl: string;
  private model: string = "llama3.2:1b";

  constructor() {
    // Parcel automatically replaces process.env.VARIABLE_NAME at build time
    // @ts-ignore - Parcel handles this at build time
    this.baseUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
  }

  async generateLevelContext(level: number): Promise<LevelContext | null> {
    console.log(`Generating level context for level ${level}`);

    const prompt = `Generate a brief, engaging context for level ${level} of a 2D action game where the player (blue circle) must avoid NPCs and reach a target.

Return JSON with:
- levelNumber: ${level}
- theme: string (2-3 words describing environment/setting)
- flavorText: string (1-2 sentences of engaging description)
- description: string (brief explanation of what's happening)
- npcRole: string (what role/purpose the NPC serves in this level)
- environmentalFactors: array of strings (2-3 environmental elements)

Make it creative and varied. Themes could include: ancient ruins, space station, underwater depths, forest maze, digital realm, volcanic caves, crystal caverns, abandoned city, etc.

Example: {
  "levelNumber": ${level},
  "theme": "Crystal Caverns",
  "flavorText": "Deep beneath the mountain, crystalline formations pulse with mysterious energy.",
  "description": "Navigate through unstable crystal formations",
  "npcRole": "Crystal Guardian patrolling ancient formations",
  "environmentalFactors": ["glowing crystals", "unstable energy", "echoing chambers"]
}`;

    try {
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          prompt: prompt,
          stream: false,
          format: "json",
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const generatedText = data.response;
      console.log("AI level context response:", generatedText);

      return JSON.parse(generatedText) as LevelContext;
    } catch (error) {
      console.error("Error generating level context:", error);
      return this.getFallbackLevelContext(level);
    }
  }

  async generateMultipleNPCs(
    level: number,
    count: number,
    levelContext?: LevelContext
  ): Promise<NPCData[]> {
    console.log(`Generating ${count} NPCs for level ${level}`);

    const contextInfo = levelContext
      ? `\nLevel Context:
- Theme: ${levelContext.theme}
- Setting: ${levelContext.description}
- NPC Role: ${levelContext.npcRole}
- Environment: ${levelContext.environmentalFactors.join(", ")}

Create ${count} NPCs that fit this theme and role. Use colors and behaviors that match the environment. Make each NPC unique but thematically consistent.`
      : "";

    const prompt = `Generate ${count} different animated NPCs for level ${level} of a 2D game.
The game area is 500x500 pixels.
Avoid positions near: player start (50,450), target (450,50).
Spread NPCs across the play area with at least 50 pixels between them.${contextInfo}

Return JSON array with ${count} NPCs, each having:
- position: {x, y} (safe position 100-400 range, spread out)
- color: string (hex color that fits the theme)
- size: number (radius 10-25)
- behaviorCode: string (JavaScript code for animation that matches the role)

Available in behaviorCode:
- npc.position.x, npc.position.y (modify to move)
- npc.color (change color)
- npc.size (change size)
- npc.velocity.x, npc.velocity.y (movement)
- context.playerPosition.x, context.playerPosition.y
- context.gameTime (for animations)
- deltaTime (frame time)

Make each NPC have different behavior patterns while fitting the theme.

Example: [
  {"position":{"x":150,"y":200},"color":"#7B68EE","size":18,"behaviorCode":"npc.size = 18 + Math.sin(context.gameTime * 2) * 4;"},
  {"position":{"x":350,"y":300},"color":"#9932CC","size":20,"behaviorCode":"const angle = context.gameTime * 0.5; npc.position.x = 350 + Math.cos(angle) * 30;"}
]`;

    try {
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          prompt: prompt,
          stream: false,
          format: "json",
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const generatedText = data.response;
      console.log("AI multiple NPCs response:", generatedText);

      const npcs = JSON.parse(generatedText) as NPCData[];
      return Array.isArray(npcs) ? npcs : [npcs];
    } catch (error) {
      console.error("Error generating multiple NPCs:", error);
      return this.getFallbackMultipleNPCs(level, count);
    }
  }

  async generateNPC(
    level: number,
    levelContext?: LevelContext
  ): Promise<NPCData | null> {
    console.log("Generating new NPC");

    const contextInfo = levelContext
      ? `\nLevel Context:
- Theme: ${levelContext.theme}
- Setting: ${levelContext.description}
- NPC Role: ${levelContext.npcRole}
- Environment: ${levelContext.environmentalFactors.join(", ")}

Create an NPC that fits this theme and role. Use colors and behaviors that match the environment.`
      : "";

    const prompt = `Generate an animated NPC for level ${level} of a 2D game.
The game area is 500x500 pixels.
Avoid positions near: player start (50,450), target (450,50).${contextInfo}

Return JSON with:
- position: {x, y} (safe position 100-400 range)
- color: string (hex color that fits the theme)
- size: number (radius 10-25)
- behaviorCode: string (JavaScript code for animation that matches the role)

Available in behaviorCode:
- npc.position.x, npc.position.y (modify to move)
- npc.color (change color)
- npc.size (change size)
- npc.velocity.x, npc.velocity.y (movement)
- context.playerPosition.x, context.playerPosition.y
- context.gameTime (for animations)
- deltaTime (frame time)

Example behaviors:
- Pulsing: "npc.size = 15 + Math.sin(context.gameTime * 3) * 5;"
- Orbiting: "const angle = context.gameTime; npc.position.x = 250 + Math.cos(angle) * 50; npc.position.y = 250 + Math.sin(angle) * 50;"
- Following: "const dx = context.playerPosition.x - npc.position.x; npc.position.x += dx * 0.01;"

Example: {"position":{"x":250,"y":300},"color":"#7B68EE","size":18,"behaviorCode":"npc.size = 18 + Math.sin(context.gameTime * 2) * 4;"}`;

    try {
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          prompt: prompt,
          stream: false,
          format: "json",
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const generatedText = data.response;
      console.log("AI response:", generatedText);

      return JSON.parse(generatedText) as NPCData;
    } catch (error) {
      console.error("Error generating NPC:", error);
      return this.getFallbackNPC(level);
    }
  }

  private getFallbackLevelContext(level: number): LevelContext {
    const themes = [
      {
        theme: "Ancient Ruins",
        flavorText: "Crumbling stone corridors echo with forgotten whispers.",
        description: "Navigate through collapsing ancient architecture",
        npcRole: "Stone Guardian awakened from eternal slumber",
        environmentalFactors: [
          "crumbling walls",
          "ancient magic",
          "dust clouds",
        ],
      },
      {
        theme: "Space Station",
        flavorText: "Metal corridors hum with the energy of distant stars.",
        description: "Maneuver through high-tech corridors",
        npcRole: "Security Drone scanning for intruders",
        environmentalFactors: [
          "humming machinery",
          "artificial gravity",
          "blinking lights",
        ],
      },
      {
        theme: "Underwater Depths",
        flavorText: "Pressure builds as mysterious currents swirl around you.",
        description: "Swim through treacherous underwater passages",
        npcRole: "Deep Sea Sentinel patrolling dark waters",
        environmentalFactors: [
          "crushing depths",
          "swirling currents",
          "bioluminescence",
        ],
      },
      {
        theme: "Digital Realm",
        flavorText:
          "Data streams flow like rivers through this virtual landscape.",
        description: "Process through cascading digital networks",
        npcRole: "Security Protocol defending system integrity",
        environmentalFactors: [
          "data streams",
          "pixel storms",
          "system glitches",
        ],
      },
      {
        theme: "Crystal Caverns",
        flavorText: "Crystalline formations pulse with mysterious energy.",
        description: "Navigate through unstable crystal formations",
        npcRole: "Crystal Guardian patrolling ancient formations",
        environmentalFactors: [
          "glowing crystals",
          "unstable energy",
          "echoing chambers",
        ],
      },
    ];

    const themeData = themes[level % themes.length];
    return {
      levelNumber: level,
      ...themeData,
    };
  }

  getFallbackMultipleNPCs(level: number, count: number): NPCData[] {
    const npcs: NPCData[] = [];
    const colors = [
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#96CEB4",
      "#FFEAA7",
      "#FF7675",
      "#74B9FF",
      "#A29BFE",
    ];
    const behaviors = [
      "npc.size = 15 + Math.sin(context.gameTime * 2) * 3;",
      "npc.position.x += Math.sin(context.gameTime + npc.customData.offset || 0) * 0.5;",
      "const hue = (context.gameTime * 50 + (npc.customData.hueOffset || 0)) % 360; npc.color = `hsl(${hue}, 70%, 60%)`;",
      "npc.position.y += Math.cos(context.gameTime * 1.5 + (npc.customData.offset || 0)) * 0.3;",
      "const angle = context.gameTime * 0.5 + (npc.customData.angle || 0); npc.position.x = (npc.customData.centerX || 250) + Math.cos(angle) * 40;",
      "npc.size = (npc.customData.baseSize || 15) + Math.sin(context.gameTime * 3 + (npc.customData.offset || 0)) * 2;",
      "npc.position.x += Math.sin(context.gameTime * 2 + (npc.customData.offset || 0)) * 0.3; npc.position.y += Math.cos(context.gameTime * 2 + (npc.customData.offset || 0)) * 0.3;",
      "const pulse = Math.sin(context.gameTime * 4 + (npc.customData.offset || 0)); npc.size = (npc.customData.baseSize || 18) + pulse * 4;",
    ];

    for (let i = 0; i < count; i++) {
      // Calculate position in a grid-like pattern with some randomness
      const gridSize = Math.ceil(Math.sqrt(count));
      const gridX = i % gridSize;
      const gridY = Math.floor(i / gridSize);

      const baseX = 120 + (gridX * 260) / Math.max(1, gridSize - 1);
      const baseY = 120 + (gridY * 260) / Math.max(1, gridSize - 1);

      // Add some randomness while staying in bounds
      const offsetX = (Math.random() - 0.5) * 60;
      const offsetY = (Math.random() - 0.5) * 60;

      npcs.push({
        position: {
          x: Math.max(100, Math.min(400, baseX + offsetX)),
          y: Math.max(100, Math.min(400, baseY + offsetY)),
        },
        color: colors[(level * count + i) % colors.length],
        size: 12 + ((level + i) % 8) + Math.random() * 6,
        behaviorCode:
          behaviors[(level + i) % behaviors.length] +
          `npc.customData.offset = ${i * 0.5}; npc.customData.baseSize = ${
            15 + (i % 5)
          }; npc.customData.centerX = ${baseX}; npc.customData.angle = ${
            i * 0.8
          };`,
      });
    }

    return npcs;
  }

  private getFallbackNPC(level: number): NPCData {
    const colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7"];
    const behaviors = [
      "npc.size = 15 + Math.sin(context.gameTime * 2) * 3;",
      "npc.position.x += Math.sin(context.gameTime) * 0.5;",
      "const hue = (context.gameTime * 50) % 360; npc.color = `hsl(${hue}, 70%, 60%)`;",
      "npc.position.y += Math.cos(context.gameTime * 1.5) * 0.3;",
    ];

    return {
      position: {
        x: 200 + ((level * 30) % 100),
        y: 200 + ((level * 50) % 100),
      },
      color: colors[level % colors.length],
      size: 15 + (level % 10),
      behaviorCode: behaviors[level % behaviors.length],
    };
  }
}
