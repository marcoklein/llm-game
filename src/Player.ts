import { Vector2 } from './Vector2';
import { InputManager } from './InputManager';

export class Player {
    private position: Vector2;
    private velocity: Vector2;
    private radius: number;
    private speed: number;
    private color: string;

    constructor(x: number, y: number) {
        this.position = new Vector2(x, y);
        this.velocity = new Vector2();
        this.radius = 15;
        this.speed = 200;
        this.color = '#4A90E2';
    }

    update(deltaTime: number, inputManager: InputManager, canvasWidth: number, canvasHeight: number): void {
        this.velocity.set(0, 0);

        if (inputManager.isArrowLeftPressed()) {
            this.velocity.x = -1;
        }
        if (inputManager.isArrowRightPressed()) {
            this.velocity.x = 1;
        }
        if (inputManager.isArrowUpPressed()) {
            this.velocity.y = -1;
        }
        if (inputManager.isArrowDownPressed()) {
            this.velocity.y = 1;
        }

        if (this.velocity.x !== 0 || this.velocity.y !== 0) {
            this.velocity = this.velocity.normalize().multiply(this.speed);
        }

        const movement = this.velocity.multiply(deltaTime);
        const newPosition = this.position.add(movement);

        if (newPosition.x - this.radius >= 0 && newPosition.x + this.radius <= canvasWidth) {
            this.position.x = newPosition.x;
        }
        if (newPosition.y - this.radius >= 0 && newPosition.y + this.radius <= canvasHeight) {
            this.position.y = newPosition.y;
        }
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
    }

    getPosition(): Vector2 {
        return this.position.copy();
    }

    getRadius(): number {
        return this.radius;
    }

    setPosition(x: number, y: number): void {
        this.position.set(x, y);
    }
}