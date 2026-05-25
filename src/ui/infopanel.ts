
import { Flower, Insect, FLOWER_CONFIG, INSECT_CONFIG } from '../../shared/game.types.js';

export class InfoPanel {
  private element: HTMLElement;

  constructor(containerId: string) {
    this.element = document.getElementById(containerId)!;
  }

  update(flower: Flower | null, insect: Insect | null) {
    if (!flower && !insect) {
      this.element.innerHTML = `
        <div class="info-empty">
          <p>Click on a flower or insect to see details</p>
        </div>
      `;
      return;
    }

    if (flower) {
      const config = FLOWER_CONFIG[flower.color];
      const growthStages = ['Seed', 'Sprout', 'Blooming', 'Full Grown'];
      
      this.element.innerHTML = `
        <div class="info-header">
          <h3>🌸 ${this.capitalize(flower.color)} Flower</h3>
        </div>
        <div class="info-content">
          <div class="info-row">
            <span class="label">Growth Stage:</span>
            <span class="value">${growthStages[flower.growthStage]}</span>
          </div>
          <div class="info-row">
            <span class="label">Health:</span>
            <span class="value">${flower.health}%</span>
          </div>
          <div class="info-row">
            <span class="label">Pollinated:</span>
            <span class="value ${flower.pollinated ? 'success' : 'pending'}">
              ${flower.pollinated ? 'Yes ✓' : 'No'}
            </span>
          </div>
          <div class="info-row">
            <span class="label">Position:</span>
            <span class="value">(${flower.x}, ${flower.y})</span>
          </div>
          <hr />
          <h4>Preferences</h4>
          <div class="info-row">
            <span class="label">🐝 Bee Preference:</span>
            <span class="value">${'⭐'.repeat(config.beePreference)}</span>
          </div>
          <div class="info-row">
            <span class="label">🦋 Butterfly Preference:</span>
            <span class="value">${'⭐'.repeat(config.butterflyPreference)}</span>
          </div>
          <div class="info-row">
            <span class="label">Growth Time:</span>
            <span class="value">${config.growthTime}s</span>
          </div>
          <div class="info-row">
            <span class="label">Seed Yield:</span>
            <span class="value">${config.minSeeds} - ${config.maxSeeds}</span>
          </div>
        </div>
      `;
    } else if (insect) {
      const config = INSECT_CONFIG[insect.type];
      
      this.element.innerHTML = `
        <div class="info-header">
          <h3>${insect.type === 'bee' ? '🐝 Bee' : '🦋 Butterfly'}</h3>
        </div>
        <div class="info-content">
          <div class="info-row">
            <span class="label">Pollinations:</span>
            <span class="value success">${insect.pollinationCount}</span>
          </div>
          <div class="info-row">
            <span class="label">Target Flower:</span>
            <span class="value">${insect.targetFlowerId ? 'In Progress...' : 'Searching...'}</span>
          </div>
          <hr />
          <h4>Stats</h4>
          <div class="info-row">
            <span class="label">Speed:</span>
            <span class="value">${config.speed} px/s</span>
          </div>
          <div class="info-row">
            <span class="label">Max Distance:</span>
            <span class="value">${config.maxDistance} px</span>
          </div>
          <div class="info-row">
            <span class="label">Pollination Time:</span>
            <span class="value">${config.pollinationTime}s</span>
          </div>
        </div>
      `;
    }
  }

  private capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}
