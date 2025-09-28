import { Game } from './Game';

window.addEventListener('DOMContentLoaded', () => {
    const game = new Game('gameCanvas');
    game.start();

    console.log('Game started! Use arrow keys to move the blue circle.');
});