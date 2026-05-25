
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GameState, Flower, Insect } from '../../../shared/game.types.js';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'game-state.json');

let gameState: GameState | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadGameState(): GameState {
  if (gameState) return gameState;
  
  ensureDataDir();
  
  if (fs.existsSync(DATA_FILE)) {
    try {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      gameState = {
        ...parsed,
        flowers: parsed.flowers.map((f: any) => ({
          ...f,
          createdAt: new Date(f.createdAt)
        })),
        lastSaved: new Date(parsed.lastSaved)
      };
      return gameState as GameState;
    } catch (e) {
      console.error('Failed to load game state, creating new one', e);
    }
  }
  
  gameState = createNewGameState();
  saveGameState(gameState);
  return gameState;
}

export function saveGameState(state: GameState): void {
  ensureDataDir();
  state.lastSaved = new Date();
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
  gameState = state;
}

function createNewGameState(): GameState {
  return {
    id: uuidv4(),
    seeds: 50,
    flowers: [],
    insects: [],
    gridSize: { width: 16, height: 12 },
    gameSpeed: 1.0,
    lastSaved: new Date()
  };
}

export function resetGameState(): GameState {
  gameState = createNewGameState();
  saveGameState(gameState);
  return gameState;
}
