# 像素风机甲对战小游戏 - 技术架构文档

## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["HTML 页面"] --> B["Canvas 渲染层"]
        C["游戏主循环"] --> B
        D["输入控制系统"] --> C
        E["游戏状态管理"] --> C
    end
    subgraph "游戏逻辑层"
        F["机甲实体"] --> G["战斗系统"]
        H["物理系统"] --> G
        I["动画系统"] --> F
    end
    subgraph "渲染层"
        J["像素绘制工具"] --> B
        K["背景渲染"] --> B
        L["HUD渲染"] --> B
    end
```

## 2. 技术说明

- **前端技术**：纯 HTML5 + Canvas 2D + 原生 JavaScript（无框架依赖）
- **项目结构**：单页面应用，模块化 JS 文件
- **渲染方式**：Canvas 2D API，像素化渲染（imageSmoothingEnabled = false）
- **动画系统**：基于 requestAnimationFrame 的游戏主循环
- **输入处理**：键盘事件监听，按键状态映射

## 3. 文件结构

| 文件路径 | 用途 |
|----------|------|
| `index.html` | 游戏主页面，包含 Canvas 元素 |
| `src/game.js` | 游戏主类，游戏循环与状态管理 |
| `src/mech.js` | 机甲类，属性与行为定义 |
| `src/input.js` | 输入控制系统 |
| `src/renderer.js` | 像素渲染工具函数 |
| `src/constants.js` | 游戏常量配置 |

## 4. 核心类定义

### 4.1 Mech（机甲类）

```javascript
class Mech {
  // 属性
  x, y          // 位置
  vx, vy        // 速度
  width, height // 尺寸
  health        // 血量
  maxHealth     // 最大血量
  energy        // 能量
  maxEnergy     // 最大能量
  facing        // 朝向 (1右 / -1左)
  state         // 状态 (idle/walk/jump/attack/defend/hurt)
  stateTimer    // 状态计时器
  attackCooldown // 攻击冷却
  isDefending   // 是否防御中
  hurtTimer     // 受击无敌时间
  
  // 方法
  update(deltaTime)  // 更新状态
  moveLeft()         // 向左移动
  moveRight()        // 向右移动
  jump()             // 跳跃
  attack()           // 攻击
  defend()           // 防御
  takeDamage(damage) // 受到伤害
  getHitbox()        // 获取攻击判定框
  getBodybox()       // 获取身体判定框
}
```

### 4.2 Game（游戏主类）

```javascript
class Game {
  // 属性
  canvas, ctx     // 画布上下文
  mech1, mech2    // 双机甲
  gameState       // 游戏状态 (start/playing/over)
  winner          // 获胜方
  screenShake     // 屏幕震动
  input           // 输入管理器
  
  // 方法
  init()           // 初始化
  update(dt)       // 游戏逻辑更新
  render()         // 渲染画面
  checkCollision() // 碰撞检测
  reset()          // 重置游戏
}
```

## 5. 游戏常量配置

```javascript
// 画布尺寸
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 450;

// 地面高度
const GROUND_Y = 380;

// 重力
const GRAVITY = 0.6;

// 机甲属性
const MECH_WIDTH = 48;
const MECH_HEIGHT = 64;
const MECH_SPEED = 3;
const JUMP_FORCE = -12;
const MAX_HEALTH = 100;
const MAX_ENERGY = 100;
const ATTACK_DAMAGE = 10;
const ATTACK_COOLDOWN = 30; // 帧
const DEFEND_DAMAGE_REDUCTION = 0.5;
const HURT_INVINCIBLE = 20; // 帧
```

## 6. 操作键位映射

| 操作 | 玩家1（P1） | 玩家2（P2） |
|------|------------|------------|
| 左移 | A | 左方向键 |
| 右移 | D | 右方向键 |
| 跳跃 | W | 上方向键 |
| 攻击 | F | K |
| 防御 | G | L |
| 开始/重开 | 空格 | - |