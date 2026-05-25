
import { gameRepository } from '../repositories/game.repository.js';
import { GameState, Flower, Insect, FlowerColor, InsectType, FLOWER_CONFIG, INSECT_CONFIG } from '../../../shared/game.types.js';

export class GameService {
  getGameState(): GameState {
    return gameRepository.getGameState();
  }

  createNewGame(): GameState {
    return gameRepository.createNewGame();
  }

  saveGameState(state: GameState): { success: boolean } {
    gameRepository.updateGameState(state);
    return { success: true };
  }

  plantFlower(x: number, y: number, color: FlowerColor): Flower | { error: string } {
    const state = gameRepository.getGameState();
    const price = FLOWER_CONFIG[color].price;
    
    if (state.seeds < price) {
      return { error: 'Not enough seeds' };
    }

    const existing = state.flowers.find(f => f.x === x && f.y === y);
    if (existing) {
      return { error: 'Flower already exists at this position' };
    }

    gameRepository.updateSeeds(-price);
    return gameRepository.addFlower(x, y, color);
  }

  removeFlower(flowerId: string): { success: boolean } {
    const success = gameRepository.removeFlower(flowerId);
    return { success };
  }

  placeInsect(type: InsectType, x: number, y: number): Insect | { error: string } {
    const state = gameRepository.getGameState();
    const price = INSECT_CONFIG[type].price;
    
    if (state.seeds < price) {
      return { error: 'Not enough seeds' };
    }

    gameRepository.updateSeeds(-price);
    return gameRepository.addInsect(type, x, y);
  }

  removeInsect(insectId: string): { success: boolean } {
    const success = gameRepository.removeInsect(insectId);
    return { success };
  }

  updateSeeds(amount: number): number {
    return gameRepository.updateSeeds(amount);
  }
}

export const gameService = new GameService();
