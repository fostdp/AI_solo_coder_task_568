
## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 (Browser)"
        A["Canvas 渲染引擎"]
        B["游戏逻辑 (Game Engine)"]
        C["UI 交互层"]
        D["API 客户端"]
    end
    
    subgraph "后端 (Node.js + Express)"
        E["REST API Controller"]
        F["游戏状态 Service"]
        G["数据访问层 (Repository)"]
    end
    
    subgraph "数据层"
        H["SQLite 数据库"]
    end
    
    A <--> B
    B <--> C
    B <--> D
    D <--> E
    E <--> F
    F <--> G
    G <--> H
```

## 2. 技术描述

- **前端**: 原生 TypeScript + Canvas API (无框架，纯Canvas实现) + Vite
- **构建工具**: Vite@5
- **后端**: Node.js + Express@4 + TypeScript
- **数据库**: SQLite + better-sqlite3
- **代码规范**: ESLint + Prettier

## 3. 项目结构

```
AI_solo_coder_task_568/
├── src/                          # 前端源码
│   ├── game/                     # 游戏核心逻辑
│   │   ├── engine.ts             # 游戏主循环引擎
│   │   ├── flower.ts             # 花卉类
│   │   ├── insect.ts             # 昆虫基类
│   │   ├── bee.ts                # 蜜蜂类
│   │   ├── butterfly.ts          # 蝴蝶类
│   │   ├── pollination.ts        # 授粉系统
│   │   └── grid.ts               # 花园网格
│   ├── render/                   # Canvas渲染
│   │   ├── renderer.ts           # 主渲染器
│   │   ├── flower-renderer.ts    # 花卉渲染
│   │   ├── insect-renderer.ts    # 昆虫渲染
│   │   └── particles.ts          # 粒子效果
│   ├── ui/                       # UI组件
│   │   ├── toolbar.ts            # 工具栏
│   │   ├── statusbar.ts          # 状态栏
│   │   └── infopanel.ts          # 信息面板
│   ├── api/                      # API客户端
│   │   └── client.ts             # HTTP请求封装
│   ├── types/                    # 类型定义
│   │   └── game.types.ts         # 游戏相关类型
│   ├── utils/                    # 工具函数
│   │   ├── math.ts               # 数学工具
│   │   └── animation.ts          # 动画工具
│   ├── main.ts                   # 前端入口
│   └── style.css                 # 全局样式
├── api/                          # 后端源码
│   ├── src/
│   │   ├── controllers/          # 控制器
│   │   │   └── game.controller.ts
│   │   ├── services/             # 服务层
│   │   │   └── game.service.ts
│   │   ├── repositories/         # 数据访问层
│   │   │   └── game.repository.ts
│   │   ├── db/                   # 数据库
│   │   │   ├── init.ts           # 数据库初始化
│   │   │   └── schema.sql        # 表结构定义
│   │   ├── types/                # 类型定义
│   │   └── server.ts             # 服务器入口
├── shared/                       # 前后端共享类型
│   └── game.types.ts
├── index.html                    # HTML入口
├── vite.config.ts                # Vite配置
├── tsconfig.json                 # TypeScript配置
├── package.json                  # 项目依赖
└── README.md                     # 项目说明
```

## 4. API定义

### 4.1 游戏状态接口

```typescript
// 前后端共享类型
interface GameState {
  id: string;
  seeds: number;
  flowers: Flower[];
  insects: Insect[];
  gridSize: { width: number; height: number };
  gameSpeed: number;
  lastSaved: Date;
}

interface Flower {
  id: string;
  x: number;
  y: number;
  color: FlowerColor;
  growthStage: number; // 0-3: 种子→幼苗→开花→结果
  health: number; // 0-100
  pollinated: boolean;
  createdAt: Date;
}

interface Insect {
  id: string;
  type: 'bee' | 'butterfly';
  x: number;
  y: number;
  targetFlowerId: string | null;
  pollinationCount: number;
}

type FlowerColor = 'red' | 'yellow' | 'pink' | 'purple' | 'white';
```

### 4.2 API端点

| 方法 | 路由 | 描述 | 请求体 | 响应 |
|------|------|------|--------|------|
| GET | /api/game | 获取当前游戏状态 | - | GameState |
| POST | /api/game | 创建新游戏 | - | GameState |
| PUT | /api/game | 保存游戏状态 | GameState | { success: boolean } |
| POST | /api/game/flowers | 种植花卉 | { x, y, color } | Flower |
| DELETE | /api/game/flowers/:id | 移除花卉 | - | { success: boolean } |
| POST | /api/game/insects | 放置昆虫 | { type, x, y } | Insect |
| DELETE | /api/game/insects/:id | 移除昆虫 | - | { success: boolean } |

## 5. 服务器架构图

```mermaid
graph LR
    A["HTTP 请求"] --> B["Express Server"]
    B --> C["Controller (game.controller.ts)"]
    C --> D["Service (game.service.ts)"]
    D --> E["Repository (game.repository.ts)"]
    E --> F["SQLite Database"]
```

## 6. 数据模型

### 6.1 ER图

```mermaid
erDiagram
    GAME_STATE {
        string id PK
        integer seeds
        integer grid_width
        integer grid_height
        float game_speed
        datetime last_saved
    }
    
    FLOWER {
        string id PK
        string game_id FK
        integer x
        integer y
        string color
        integer growth_stage
        integer health
        boolean pollinated
        datetime created_at
    }
    
    INSECT {
        string id PK
        string game_id FK
        string type
        float x
        float y
        string target_flower_id
        integer pollination_count
    }
    
    GAME_STATE ||--o{ FLOWER : contains
    GAME_STATE ||--o{ INSECT : contains
```

### 6.2 SQL Schema

```sql
-- 创建游戏状态表
CREATE TABLE IF NOT EXISTS game_state (
  id TEXT PRIMARY KEY,
  seeds INTEGER NOT NULL DEFAULT 50,
  grid_width INTEGER NOT NULL DEFAULT 16,
  grid_height INTEGER NOT NULL DEFAULT 12,
  game_speed REAL NOT NULL DEFAULT 1.0,
  last_saved DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 创建花卉表
CREATE TABLE IF NOT EXISTS flowers (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  color TEXT NOT NULL CHECK(color IN ('red', 'yellow', 'pink', 'purple', 'white')),
  growth_stage INTEGER NOT NULL DEFAULT 0 CHECK(growth_stage BETWEEN 0 AND 3),
  health INTEGER NOT NULL DEFAULT 100 CHECK(health BETWEEN 0 AND 100),
  pollinated BOOLEAN NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES game_state(id) ON DELETE CASCADE
);

-- 创建昆虫表
CREATE TABLE IF NOT EXISTS insects (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('bee', 'butterfly')),
  x REAL NOT NULL,
  y REAL NOT NULL,
  target_flower_id TEXT,
  pollination_count INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (game_id) REFERENCES game_state(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_flowers_game_id ON flowers(game_id);
CREATE INDEX IF NOT EXISTS idx_insects_game_id ON insects(game_id);
```

## 7. 游戏核心参数

### 7.1 花卉属性
| 花色 | 蜜蜂偏好 | 蝴蝶偏好 | 生长时间(秒) | 种子产出 | 价格(种子) |
|------|---------|---------|-------------|---------|-----------|
| 红色 | ⭐⭐⭐ | ⭐ | 15 | 3-5 | 10 |
| 黄色 | ⭐⭐⭐⭐⭐ | ⭐⭐ | 12 | 2-4 | 8 |
| 粉色 | ⭐⭐ | ⭐⭐⭐⭐⭐ | 18 | 4-6 | 12 |
| 紫色 | ⭐ | ⭐⭐⭐⭐ | 20 | 5-7 | 15 |
| 白色 | ⭐⭐ | ⭐⭐⭐ | 14 | 3-5 | 10 |

### 7.2 昆虫属性
| 昆虫 | 飞行速度 | 授粉时间(秒) | 最大距离 | 价格(种子) |
|------|---------|-------------|---------|-----------|
| 蜜蜂 | 120 px/s | 2 | 300 px | 25 |
| 蝴蝶 | 80 px/s | 3 | 400 px | 30 |
