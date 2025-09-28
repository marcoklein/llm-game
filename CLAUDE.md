# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a 2D web-based game built with TypeScript and HTML5 Canvas featuring AI-generated content via Ollama integration. The game uses a simple entity-component architecture with real-time AI-driven procedural content generation.

## Development Commands

- `npm run build` - Compile TypeScript to JavaScript (outputs to `dist/`)
- `npm run dev` - Watch mode compilation for development
- `npm run serve` - Start local HTTP server on port 8000 to run the game

## Architecture

### Core Game Loop

The game follows a standard game loop pattern in `Game.ts`:

- Update phase: Player input, collision detection, AI integration
- Render phase: Canvas drawing for all entities
- Game state management: `'playing' | 'levelComplete' | 'generating'`

### Entity System

- **Player**: Blue circle controlled by arrow keys, positioned bottom-left on level start
- **Target**: Red circle at top-right, collision triggers level completion
- **NPCs**: AI-generated decorative circles with unique colors, positions, and sizes
- **Vector2**: Utility class for position/velocity math with normalization

### AI Integration Architecture

The game integrates with Ollama for procedural content generation:

1. **Level Completion Trigger**: When player hits target, game enters 'generating' state
2. **API Call**: `OllamaClient` sends prompt to generate NPC data (position, color, size)
3. **Content Integration**: Generated NPC is instantiated and added to next level
4. **Fallback System**: If API fails, deterministic fallback NPCs are created

### Key Classes

- `Game`: Main game controller, manages all entities and game state
- `OllamaClient`: Handles API communication with Ollama, includes fallback logic
- `InputManager`: Keyboard input handling with arrow key normalization
- `Player`: Movement physics with boundary collision and normalized diagonal movement

### Module System

Uses ES2020 modules with `.js` extensions in imports (required for browser compatibility). All source files are TypeScript but compile to ES modules that load directly in the browser via `<script type="module">`.

### Canvas Rendering

Fixed 500x500 pixel canvas with coordinate system where (0,0) is top-left. Player spawns at (50,450), target at (450,50). All entities render as circles with optional stroke outlines.

## AI Prompt Engineering

The current AI integration generates simple decorative NPCs. The prompt structure in `OllamaClient.generateNPC()` requests JSON objects with specific constraints:

- Avoids collision areas (player start, target positions)
- Uses hex color format
- Constrains size to 10-25 pixel radius
- Targets middle game area for positioning

For expanding AI features, follow this pattern of constrained prompts with fallback data and JSON response parsing.
