
import { loadGameState, saveGameState, resetGameState } from '../db/init.js';
import { GameState, Flower, Insect, FlowerColor, InsectType } from '../../../shared/game.types.js';
import { v4 as uuidv4 } from 'uuid';

export class GameRepository {
  getGameState(): GameState {
    return loadGameState();
  }

  createNewGame(): GameState {
    return resetGameState();
  }

  updateGameState(state: GameState): void {
    saveGameState(state);
  }

  addFlower(x: number, y: number, color: FlowerColor): Flower {
    const state = loadGameState();
    const flower: Flower = {
      id: uuidv4(),
      x,
      y,
      color,
      growthStage: 0,
      health: 100,
      pollinated: false,
      createdAt: new Date()
    };
    state.flowers.push(flower);
    saveGameState(state);
    return flower;
  }

  removeFlower(flowerId: string): boolean {
    const state = loadGameState();
    const index = state.flowers.findIndex(f => f.id === flowerId);
    if (index === -1) return false;
    state.flowers.splice(index, 1);
    saveGameState(state);
    return true;
  }

  updateFlower(flowerId: string, updates: Partial<Flower>): Flower | null {
    const state = loadGameState();
    const flower = state.flowers.find(f => f.id === flowerId);
    if (!flower) return null;
    Object.assign(flower, updates);
    saveGameState(state);
    return flower;
  }

  addInsect(type: InsectType, x: number, y: number): Insect {
    const state = loadGameState();
    const insect: Insect = {
      id: uuidv4(),
      type,
      x,
      y,
      targetFlowerId: null,
      pollinationCount: 0
    };
    state.insects.push(insect);
    saveGameState(state);
    return insect;
  }

  removeInsect(insectId: string): boolean {
    const state = loadGameState();
    const index = state.insects.findIndex(i => i.id === insectId);
    if (index === -1) return false;
    state.insects.splice(index, 1);
    saveGameState(state);
    return true;
  }

  updateInsect(insectId: string, updates: Partial<Insect>): Insect | null {
    const state = loadGameState();
    const insect = state.insects.find(i => i.id === insectId);
    if (!insect) return null;
    Object.assign(insect, updates);
    saveGameState(state);
    return insect;
  }

  updateSeeds(amount: number): number {
    const state = loadGameState();
    state.seeds = Math.max(0, state.seeds + amount);
    saveGameState(state);
    return state.seeds;
  }
}

export const gameRepository = new GameRepository();
