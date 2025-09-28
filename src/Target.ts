import { Vector2 } from './Vector2';

export class Target {
    private position: Vector2;
    private radius: number;
    private color: string;

    constructor(x: number, y: number) {
        this.position = new Vector2(x, y);
        this.radius = 20;
        this.color = '#FF4444';
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius - 5, 0, Math.PI * 2);
        ctx.stroke();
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