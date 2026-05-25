import { GardenCanvasRenderer } from '../src/lib/canvas-renderer';
import { DEFAULT_CONFIG } from '../src/lib/types';

describe('GardenCanvasRenderer', () => {
  let canvas: HTMLCanvasElement;
  let renderer: GardenCanvasRenderer;

  beforeEach(() => {
    canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    renderer = new GardenCanvasRenderer(canvas);
  });

  afterEach(() => {
    renderer.destroy();
  });

  describe('constructor', () => {
    it('should create renderer with default config', () => {
      expect(renderer.getCanvas()).toBe(canvas);
      expect(renderer.getContext()).toBeDefined();
    });

    it('should create renderer with custom config', () => {
      const customCanvas = document.createElement('canvas');
      const customRenderer = new GardenCanvasRenderer(customCanvas, {
        cellSize: 100,
        gridWidth: 8,
        gridHeight: 6,
      });
      expect(customRenderer.getCanvas()).toBe(customCanvas);
      customRenderer.destroy();
    });
  });

  describe('resize', () => {
    it('should resize canvas', () => {
      renderer.resize(400, 300);
      expect(canvas.width).toBe(400);
      expect(canvas.height).toBe(300);
    });
  });

  describe('clear', () => {
    it('should clear the canvas', () => {
      const ctx = renderer.getContext();
      const spy = jest.spyOn(ctx, 'clearRect');
      renderer.clear();
      expect(spy).toHaveBeenCalledWith(0, 0, 800, 600);
    });
  });

  describe('drawBackground', () => {
    it('should draw background gradient', () => {
      const ctx = renderer.getContext();
      const createLinearGradientSpy = jest.spyOn(ctx, 'createLinearGradient');
      const fillRectSpy = jest.spyOn(ctx, 'fillRect');
      
      renderer.drawBackground();
      
      expect(createLinearGradientSpy).toHaveBeenCalled();
      expect(fillRectSpy).toHaveBeenCalled();
    });
  });

  describe('drawGrid', () => {
    it('should draw grid lines', () => {
      const ctx = renderer.getContext();
      const beginPathSpy = jest.spyOn(ctx, 'beginPath');
      const moveToSpy = jest.spyOn(ctx, 'moveTo');
      const lineToSpy = jest.spyOn(ctx, 'lineTo');
      const strokeSpy = jest.spyOn(ctx, 'stroke');
      
      renderer.drawGrid();
      
      expect(beginPathSpy).toHaveBeenCalled();
      expect(moveToSpy).toHaveBeenCalled();
      expect(lineToSpy).toHaveBeenCalled();
      expect(strokeSpy).toHaveBeenCalled();
    });
  });

  describe('drawFlower', () => {
    it('should draw a flower', () => {
      const ctx = renderer.getContext();
      const beginPathSpy = jest.spyOn(ctx, 'beginPath');
      
      renderer.drawFlower({
        id: 'flower-1',
        position: { x: 100, y: 100 },
        color: 'red',
        growthStage: 3,
        pollinated: true,
        gridX: 2,
        gridY: 2,
      });
      
      expect(beginPathSpy).toHaveBeenCalled();
    });

    it('should draw flower with selection effect', () => {
      const ctx = renderer.getContext();
      const beginPathSpy = jest.spyOn(ctx, 'beginPath');
      
      renderer.drawFlower(
        {
          id: 'flower-1',
          position: { x: 100, y: 100 },
          color: 'yellow',
          growthStage: 2,
          pollinated: false,
          gridX: 2,
          gridY: 2,
        },
        true
      );
      
      expect(beginPathSpy).toHaveBeenCalled();
      expect(ctx.shadowBlur).toBeGreaterThan(0);
    });
  });

  describe('drawInsect', () => {
    it('should draw a bee', () => {
      const ctx = renderer.getContext();
      const beginPathSpy = jest.spyOn(ctx, 'beginPath');
      
      renderer.drawInsect({
        id: 'bee-1',
        position: { x: 100, y: 100 },
        type: 'bee',
        pollinationCount: 5,
        targetId: null,
      });
      
      expect(beginPathSpy).toHaveBeenCalled();
    });

    it('should draw a butterfly', () => {
      const ctx = renderer.getContext();
      const beginPathSpy = jest.spyOn(ctx, 'beginPath');
      
      renderer.drawInsect({
        id: 'butterfly-1',
        position: { x: 100, y: 100 },
        type: 'butterfly',
        pollinationCount: 3,
        targetId: 'flower-1',
      });
      
      expect(beginPathSpy).toHaveBeenCalled();
    });

    it('should draw insect with selection effect', () => {
      const ctx = renderer.getContext();
      
      renderer.drawInsect(
        {
          id: 'bee-1',
          position: { x: 100, y: 100 },
          type: 'bee',
          pollinationCount: 0,
          targetId: null,
        },
        true
      );
      
      expect(ctx.shadowBlur).toBeGreaterThan(0);
    });
  });

  describe('drawSeed', () => {
    it('should draw an uncollected seed', () => {
      const ctx = renderer.getContext();
      const beginPathSpy = jest.spyOn(ctx, 'beginPath');
      
      renderer.drawSeed({
        id: 'seed-1',
        position: { x: 100, y: 100 },
        amount: 5,
        collected: false,
      });
      
      expect(beginPathSpy).toHaveBeenCalled();
    });

    it('should not draw a collected seed', () => {
      const ctx = renderer.getContext();
      const beginPathSpy = jest.spyOn(ctx, 'beginPath');
      const initialCallCount = beginPathSpy.mock.calls.length;
      
      renderer.drawSeed({
        id: 'seed-1',
        position: { x: 100, y: 100 },
        amount: 5,
        collected: true,
      });
      
      expect(beginPathSpy.mock.calls.length).toBe(initialCallCount);
    });
  });

  describe('render', () => {
    it('should render all entities', () => {
      const clearSpy = jest.spyOn(renderer, 'clear');
      const drawBackgroundSpy = jest.spyOn(renderer, 'drawBackground');
      const drawGridSpy = jest.spyOn(renderer, 'drawGrid');
      const drawFlowerSpy = jest.spyOn(renderer, 'drawFlower');
      const drawInsectSpy = jest.spyOn(renderer, 'drawInsect');
      const drawSeedSpy = jest.spyOn(renderer, 'drawSeed');
      
      const flowers = [
        {
          id: 'flower-1',
          position: { x: 100, y: 100 },
          color: 'red' as const,
          growthStage: 3,
          pollinated: true,
          gridX: 2,
          gridY: 2,
        },
      ];
      
      const insects = [
        {
          id: 'bee-1',
          position: { x: 150, y: 150 },
          type: 'bee' as const,
          pollinationCount: 5,
          targetId: null,
        },
      ];
      
      const seeds = [
        {
          id: 'seed-1',
          position: { x: 200, y: 200 },
          amount: 5,
          collected: false,
        },
      ];
      
      renderer.render(flowers, insects, seeds);
      
      expect(clearSpy).toHaveBeenCalled();
      expect(drawBackgroundSpy).toHaveBeenCalled();
      expect(drawGridSpy).toHaveBeenCalled();
      expect(drawFlowerSpy).toHaveBeenCalledWith(flowers[0], false);
      expect(drawInsectSpy).toHaveBeenCalledWith(insects[0], false);
      expect(drawSeedSpy).toHaveBeenCalledWith(seeds[0]);
    });

    it('should render with selected entity', () => {
      const drawFlowerSpy = jest.spyOn(renderer, 'drawFlower');
      
      const flowers = [
        {
          id: 'flower-1',
          position: { x: 100, y: 100 },
          color: 'red' as const,
          growthStage: 3,
          pollinated: false,
          gridX: 2,
          gridY: 2,
        },
        {
          id: 'flower-2',
          position: { x: 200, y: 200 },
          color: 'yellow' as const,
          growthStage: 2,
          pollinated: true,
          gridX: 4,
          gridY: 4,
        },
      ];
      
      renderer.render(flowers, [], [], 'flower-1');
      
      expect(drawFlowerSpy).toHaveBeenCalledWith(flowers[0], true);
      expect(drawFlowerSpy).toHaveBeenCalledWith(flowers[1], false);
    });
  });

  describe('getGridPosition', () => {
    it('should convert client coordinates to grid position', () => {
      const result = renderer.getGridPosition(75, 75);
      expect(result.gridX).toBe(1);
      expect(result.gridY).toBe(1);
      expect(result.pixelX).toBe(75);
      expect(result.pixelY).toBe(75);
    });
  });

  describe('getCanvas', () => {
    it('should return the canvas element', () => {
      expect(renderer.getCanvas()).toBe(canvas);
    });
  });

  describe('getContext', () => {
    it('should return the 2D rendering context', () => {
      expect(renderer.getContext()).toBeDefined();
    });
  });
});
