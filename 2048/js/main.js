/**
 * 2048 游戏主入口
 * 初始化游戏并启动
 */
import { Game2048 } from './game.js';
import { Renderer } from './renderer.js';
import { InputHandler } from './input.js';

/**
 * 游戏应用类
 * 负责协调游戏逻辑、渲染和输入处理
 */
class GameApp {
    constructor() {
        this.game = null;
        this.renderer = null;
        this.inputHandler = null;
    }

    /**
     * 初始化游戏应用
     */
    init() {
        // 创建游戏实例
        this.game = new Game2048(4);
        
        // 创建渲染器
        this.renderer = new Renderer('tile-container', this.game);
        
        // 创建输入处理器
        this.inputHandler = new InputHandler(
            this.game, 
            this.renderer,
            this.onMove.bind(this)
        );
        
        // 初始渲染
        this.renderer.render();
        this.renderer.updateUndoButton(false);
        
        console.log('2048 游戏已初始化！');
        console.log('使用方向键或 WASD 移动方块');
    }

    /**
     * 移动回调
     */
    onMove(direction) {
        const state = this.game.getState();
        
        if (state.won && !this.winShown) {
            this.winShown = true;
            console.log('恭喜！你达到了 2048！');
        }
        
        if (state.over) {
            console.log('游戏结束！最终得分：', state.score);
        }
    }
}

// 当DOM加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    const app = new GameApp();
    app.init();
});
