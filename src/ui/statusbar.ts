
import { GameState } from '../../shared/game.types.js';

export class StatusBar {
  private element: HTMLElement;

  constructor(containerId: string) {
    this.element = document.getElementById(containerId)!;
  }

  update(state: GameState) {
    const pollinatedCount = state.flowers.filter(f => f.pollinated).length;
    const totalPollinations = state.insects.reduce((sum, i) => sum + i.pollinationCount, 0);

    this.element.innerHTML = `
      <div class="stat-item">
        <span class="stat-icon">🌱</span>
        <span class="stat-label">Seeds</span>
        <span class="stat-value">${state.seeds}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">🌸</span>
        <span class="stat-label">Flowers</span>
        <span class="stat-value">${state.flowers.length}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">🐝</span>
        <span class="stat-label">Insects</span>
        <span class="stat-value">${state.insects.length}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">✅</span>
        <span class="stat-label">Pollinated</span>
        <span class="stat-value">${pollinatedCount}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">💫</span>
        <span class="stat-label">Total Pollinations</span>
        <span class="stat-value">${totalPollinations}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">⚡</span>
        <span class="stat-label">Speed</span>
        <span class="stat-value">${state.gameSpeed}x</span>
      </div>
    `;
  }
}
