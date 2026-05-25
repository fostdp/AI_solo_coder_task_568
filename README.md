
# Pollination Garden Game

An interactive garden simulation game where you plant flowers and place bees and butterflies to pollinate them.

## Features

- Plant flowers of 5 different colors, each with different pollination preferences
- Place bees and butterflies that automatically find and pollinate flowers
- Watch flowers grow through 4 growth stages
- Collect seeds from pollinated flowers to expand your garden
- Adjust game speed (0.5x, 1x, 2x, 3x)
- Game state automatically saves every 30 seconds

## Tech Stack

- Frontend: TypeScript + Vite + Canvas API
- Backend: Node.js + Express + TypeScript
- Data Storage: JSON file persistence
- Testing: Jest + Vitest
- Deployment: Docker

## Project Structure

```
AI_solo_coder_task_568/
├── src/                          # Frontend source code
│   ├── lib/                      # Canvas Renderer Library
│   │   ├── canvas-renderer.ts    # Main renderer class
│   │   ├── types.ts              # Type definitions
│   │   ├── utils.ts              # Utility functions
│   │   └── index.ts              # Library entry
│   ├── ecs/                      # ECS Architecture
│   │   ├── entity.ts             # Entity definitions
│   │   ├── components.ts         # Component definitions
│   │   ├── systems.ts            # Game systems
│   │   ├── world.ts              # ECS World
│   │   └── entityManager.ts      # Entity Manager
│   ├── game/                     # Game logic
│   ├── render/                   # Canvas rendering
│   ├── ui/                       # UI components
│   ├── main.ts                   # Frontend entry
│   └── style.css                 # Global styles
├── api/                          # Backend source code
├── shared/                       # Shared types
├── tests/                        # Test files
│   ├── jest.setup.ts             # Jest setup
│   ├── utils.jest.test.ts        # Utility tests
│   ├── canvas-renderer.jest.test.ts # Renderer tests
│   └── ecs.test.ts               # ECS tests
├── vite.lib.config.ts            # Library build config
├── jest.config.js                # Jest configuration
├── Dockerfile                    # Backend Dockerfile
├── Dockerfile.frontend           # Frontend Dockerfile
├── docker-compose.yml            # Docker Compose config
└── nginx.conf                    # Nginx config
```

## Getting Started

### Installation

```bash
npm install
```

### Development

Start both frontend and backend servers:

```bash
# In one terminal, start the backend
npm run dev:backend

# In another terminal, start the frontend
npm run dev:frontend
```

Or start both concurrently:

```bash
npm run dev
```

- Frontend will be available at: http://localhost:3000
- Backend API will be available at: http://localhost:3001

### Build

```bash
# Build frontend
npm run build

# Build standalone canvas renderer library
npm run build:lib

# Build backend
npm run build:backend
```

### Testing

```bash
# Run all tests with Vitest
npm test

# Run Jest tests for canvas library
npm run test:jest

# Watch mode
npm run test:watch
```

### Docker Deployment

```bash
# Build and start all services
npm run docker:build && npm run docker:up

# Stop services
npm run docker:down

# Or directly with docker-compose
docker-compose up -d
```

- Frontend: http://localhost:8080
- Backend API: http://localhost:3000

## How to Play

1. **Select a flower color** from the toolbar (red, yellow, pink, purple, white)
2. **Click on the garden grid** to plant a flower
3. **Select a bee or butterfly** from the toolbar
4. **Click anywhere in the garden** to place an insect
5. **Watch** as insects fly to flowers and pollinate them
6. **Collect seeds** from pollinated flowers to buy more plants and insects
7. **Use the eraser tool** to remove flowers or insects
8. **Adjust game speed** using the speed control buttons

## Flower Preferences

| Flower Color | Bee Preference | Butterfly Preference | Growth Time | Seed Yield | Price |
|--------------|----------------|----------------------|-------------|------------|-------|
| Red          | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 15s | 3-5 seeds | 10 |
| Yellow       | ⭐⭐⭐⭐⭐ | ⭐⭐ | 12s | 2-4 seeds | 8 |
| Pink         | ⭐⭐ | ⭐ | 18s | 4-6 seeds | 12 |
| Purple       | ⭐ | ⭐⭐⭐⭐ | 20s | 5-7 seeds | 15 |
| White        | ⭐⭐ | ⭐⭐⭐ | 14s | 3-5 seeds | 10 |

## Insect Stats

| Insect | Speed | Max Distance | Pollination Time | Price |
|--------|-------|--------------|------------------|-------|
| Bee    | 120 px/s | 300 px | 2 seconds | 25 seeds |
| Butterfly | 80 px/s | 400 px | 3 seconds | 30 seeds |

## 🌻 Real Pollination Science

### The Importance of Pollination

**Pollination** is one of nature's most vital processes, enabling plants to reproduce and create the fruits, vegetables, and seeds we depend on for food.

- **75%** of global food crops depend on animal pollination
- **90%** of wild flowering plants rely on pollinators for reproduction
- Pollination contributes an estimated **$577 billion** annually to global food security

### Bee Pollination Facts 🐝

Bees are the most efficient pollinators in nature:

1. **Honeybees** can visit up to 5,000 flowers in a single day
2. Bees have **color vision** and can see ultraviolet light, which guides them to nectar
3. **Yellow and blue flowers** are particularly attractive to bees
4. Bees use **electrostatic forces** to collect pollen grains
5. A single colony can pollinate **300 million flowers** per day
6. Bumblebees perform **"buzz pollination"** - vibrating at specific frequencies to release pollen
7. Bees can recognize human faces and remember rewarding flower locations

### Butterfly Pollination Facts 🦋

Butterflies play a unique role in pollination, especially for bright, fragrant flowers:

1. Butterflies have **excellent color vision** and are especially attracted to **red and purple flowers**
2. They can see **ultraviolet patterns** on flowers that guide them to nectar
3. Butterflies pollinate during the day, complementing nocturnal pollinators like moths
4. Their long **proboscis** (tongue) allows them to reach nectar in deep, tubular flowers
5. Monarch butterflies can travel up to **3,000 miles** during migration, pollinating flowers along the way
6. Butterflies taste with their feet and can detect sugar dissolved in water
7. They prefer **warm, sunny locations** and are most active between 10 AM and 4 PM

### Flower Color and Pollinator Attraction

| Color | Wavelength | Primary Pollinators | Examples |
|-------|------------|---------------------|----------|
| **Yellow** | 570-590 nm | Bees, beetles | Sunflowers, Daisies, Dandelions |
| **Blue/Purple** | 450-495 nm | Bees, butterflies | Lavender, Iris, Bluebells |
| **Red** | 620-750 nm | Butterflies, birds, bees* | Poppies, Roses, Tulips |
| **White** | Full spectrum | Moths, nocturnal insects | Jasmine, Lily of the Valley |
| **Pink** | Mixed | Butterflies, bees | Cherry blossoms, Peonies |

*Note: Bees cannot see true red, but they can see the ultraviolet patterns on red flowers!

### Pollination Process

1. **Attraction**: Flowers use color, scent, and shape to attract pollinators
2. **Landing**: Pollinator lands on the flower to feed on nectar
3. **Pollen Transfer**: Pollen grains stick to the pollinator's body
4. **Cross-Pollination**: Pollinator visits another flower, transferring pollen
5. **Fertilization**: Pollen reaches the stigma, enabling seed production

### Threats to Pollinators

Unfortunately, pollinator populations are declining worldwide due to:

- **Habitat loss**: Urbanization and intensive agriculture
- **Pesticide use**: Especially neonicotinoids harmful to bees
- **Climate change**: Disrupting flower blooming and migration patterns
- **Diseases and parasites**: Like Varroa mites affecting honeybees

### How You Can Help

1. **Plant native flowers** that bloom at different times
2. **Avoid pesticides** - use natural alternatives
3. **Provide nesting sites** for solitary bees
4. **Leave some bare ground** for ground-nesting bees
5. **Support local beekeepers** by buying local honey
6. **Educate others** about the importance of pollinators

## API Endpoints

- `GET /api/game` - Get current game state
- `POST /api/game` - Create new game
- `PUT /api/game` - Save game state
- `POST /api/game/flowers` - Plant a new flower
- `DELETE /api/game/flowers/:id` - Remove a flower
- `POST /api/game/insects` - Place a new insect
- `DELETE /api/game/insects/:id` - Remove an insect
- `GET /api/health` - Health check

## Canvas Renderer Library Usage

The game includes a standalone canvas rendering library that can be used in other projects:

```typescript
import { GardenCanvasRenderer } from 'pollination-garden-game';

// Create renderer
const canvas = document.getElementById('garden-canvas') as HTMLCanvasElement;
const renderer = new GardenCanvasRenderer(canvas, {
  cellSize: 50,
  gridWidth: 16,
  gridHeight: 12,
});

// Render entities
renderer.render(flowers, insects, seeds, selectedId);

// Get grid position from click
const pos = renderer.getGridPosition(clientX, clientY);
```

## License

MIT
