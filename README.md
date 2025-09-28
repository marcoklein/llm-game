# LLM Game

A 2D web-based game built with TypeScript and HTML5 Canvas featuring AI-generated content via Ollama integration. The game demonstrates real-time AI-driven procedural content generation in a simple yet engaging gameplay loop.

## Getting Started

### Prerequisites

- Node.js (for development)
- Access to Ollama service (See https://ollama.com/)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/marcoklein/poc-llm-game.git
cd poc-llm-game
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:

```bash
cp .env.example .env
# Edit .env and set OLLAMA_BASE_URL to your Ollama endpoint
```

4. Build the project:

```bash
npm run build
```

5. Start the local server:

```bash
npm run serve
```

6. Open your browser and navigate to `http://localhost:8000`

## Development

### Game Controls

- **Arrow Keys**: Move the blue player circle
- **Objective**: Navigate from the bottom-left corner to the red target in the top-right corner
- **Level Progression**: Each completed level triggers AI generation of new NPCs for the next level

## Architecture

### Core Components

- **Game Loop**: Standard update/render cycle with state management (`'playing' | 'levelComplete' | 'generating'`)
- **Entity System**: Player, Target, and AI-generated NPCs with Vector2-based positioning
- **AI Integration**: Ollama client with structured prompts and fallback mechanisms
- **Input Management**: Normalized keyboard input handling with diagonal movement support

### AI Integration Flow

1. **Trigger**: Player reaches target, game enters 'generating' state
2. **API Call**: Structured prompt sent to Ollama requesting NPC data (position, color, size)
3. **Content Integration**: Generated NPC data parsed and instantiated
4. **Fallback**: If AI service fails, deterministic NPCs ensure continuous gameplay

## Technical Details

### Canvas Rendering

- Fixed 500x500 pixel canvas with (0,0) at top-left
- Player spawns at (50, 450), target at (450, 50)
- All entities rendered as circles with optional stroke outlines

### AI Prompt Engineering

The AI integration uses constrained prompts that:

- Request JSON objects with specific structure
- Avoid collision areas (player start, target positions)
- Use hex color format for consistency
- Constrain NPC sizes to 10-25 pixel radius
- Target middle game area for positioning
