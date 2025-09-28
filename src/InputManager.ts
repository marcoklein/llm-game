export class InputManager {
    private keys: Map<string, boolean> = new Map();

    constructor() {
        this.setupEventListeners();
    }

    private setupEventListeners(): void {
        window.addEventListener('keydown', (event) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
                event.preventDefault();
            }
            this.keys.set(event.code, true);
        });

        window.addEventListener('keyup', (event) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
                event.preventDefault();
            }
            this.keys.set(event.code, false);
        });
    }

    isKeyPressed(keyCode: string): boolean {
        return this.keys.get(keyCode) || false;
    }

    isArrowUpPressed(): boolean {
        return this.isKeyPressed('ArrowUp');
    }

    isArrowDownPressed(): boolean {
        return this.isKeyPressed('ArrowDown');
    }

    isArrowLeftPressed(): boolean {
        return this.isKeyPressed('ArrowLeft');
    }

    isArrowRightPressed(): boolean {
        return this.isKeyPressed('ArrowRight');
    }
}