import './style.css';
import { GameApp } from './GameApp';

const root = document.querySelector<HTMLElement>('#app');

if (!root) {
  throw new Error('Missing #app mount point');
}

const game = new GameApp(root);
void game.start();
