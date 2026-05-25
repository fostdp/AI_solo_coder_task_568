
import { GameState, Flower, Insect, FlowerColor, InsectType } from '../../shared/game.types.js';

const API_BASE = '/api/game';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    },
    ...options
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

export const apiClient = {
  getGameState: (): Promise<GameState> => request(''),
  
  createNewGame: (): Promise<GameState> => request('', { method: 'POST' }),
  
  saveGameState: (state: GameState): Promise<{ success: boolean }> => 
    request('', { method: 'PUT', body: JSON.stringify(state) }),
  
  plantFlower: (x: number, y: number, color: FlowerColor): Promise<Flower | { error: string }> =>
    request('/flowers', {
      method: 'POST',
      body: JSON.stringify({ x, y, color })
    }),
  
  removeFlower: (id: string): Promise<{ success: boolean }> =>
    request(`/flowers/${id}`, { method: 'DELETE' }),
  
  placeInsect: (type: InsectType, x: number, y: number): Promise<Insect | { error: string }> =>
    request('/insects', {
      method: 'POST',
      body: JSON.stringify({ type, x, y })
    }),
  
  removeInsect: (id: string): Promise<{ success: boolean }> =>
    request(`/insects/${id}`, { method: 'DELETE' })
};
