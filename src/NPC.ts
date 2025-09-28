import { Vector2 } from './Vector2';
import { NPCState, GameContext, NPCBehavior } from './types/Interfaces';
import { AIBehaviorExecutor } from './AIBehaviorExecutor';

export class NPC {
    private state: NPCState;
    private behavior: NPCBehavior;

    constructor(x: number, y: number, color: string, size: number, behaviorCode?: string) {
        this.state = {
            position: { x, y },
            color,
            size,
            velocity: { x: 0, y: 0 },
            customData: {}
        };

        // Create behavior from AI code or fallback
        if (behaviorCode) {
            this.behavior = AIBehaviorExecutor.createBehaviorFromCode(behaviorCode) ||
                           AIBehaviorExecutor.createFallbackBehavior();
        } else {
            this.behavior = AIBehaviorExecutor.createStaticBehavior();
        }
    }

    update(context: GameContext, deltaTime: number): void {
        // Store original values for validation
        const originalSize = this.state.size;
        const originalPosition = { ...this.state.position };

        try {
            // Execute AI behavior
            this.behavior.update(this.state, context, deltaTime);
        } catch (error) {
            console.warn('AI behavior error, resetting to safe values:', error);
            // Reset to safe values on error
            this.state.size = originalSize;
            this.state.position = originalPosition;
        }

        // Validate and clamp size to prevent negative radius
        this.state.size = Math.max(5, Math.min(50, this.state.size));

        // Validate position values
        if (!isFinite(this.state.position.x) || !isFinite(this.state.position.y)) {
            this.state.position = originalPosition;
        }

        // Apply velocity to position
        this.state.position.x += this.state.velocity.x * deltaTime;
        this.state.position.y += this.state.velocity.y * deltaTime;

        // Validate velocity values
        if (!isFinite(this.state.velocity.x)) this.state.velocity.x = 0;
        if (!isFinite(this.state.velocity.y)) this.state.velocity.y = 0;

        // Keep within bounds
        this.state.position.x = Math.max(this.state.size, Math.min(context.canvasWidth - this.state.size, this.state.position.x));
        this.state.position.y = Math.max(this.state.size, Math.min(context.canvasHeight - this.state.size, this.state.position.y));
    }

    render(ctx: CanvasRenderingContext2D): void {
        // Final safety check before rendering
        const safeSize = Math.max(1, Math.abs(this.state.size));
        const safeX = isFinite(this.state.position.x) ? this.state.position.x : 250;
        const safeY = isFinite(this.state.position.y) ? this.state.position.y : 250;

        ctx.fillStyle = this.state.color || '#FF6B6B';
        ctx.beginPath();
        ctx.arc(safeX, safeY, safeSize, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(safeX, safeY, safeSize, 0, Math.PI * 2);
        ctx.stroke();
    }

    getPosition(): Vector2 {
        return new Vector2(this.state.position.x, this.state.position.y);
    }

    getRadius(): number {
        return this.state.size;
    }
}