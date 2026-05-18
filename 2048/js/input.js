/**
 * 输入处理类
 * 负责处理键盘和触摸事件
 */
export class InputHandler {
    constructor(game, renderer, onMove) {
        this.game = game;
        this.renderer = renderer;
        this.onMove = onMove;
        this.touchStartX = null;
        this.touchStartY = null;
        this.minSwipeDistance = 10;
        
        this.bindEvents();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        
        // 触摸事件（移动端支持）
        const gameContainer = document.querySelector('.game-container');
        if (gameContainer) {
            gameContainer.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
            gameContainer.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
            gameContainer.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
        }
        
        // 按钮事件
        this.bindButtonEvents();
    }

    /**
     * 绑定按钮事件
     */
    bindButtonEvents() {
        // 新游戏按钮
        const newGameBtn = document.getElementById('new-game-btn');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', () => {
                this.game.restart();
                this.renderer.render();
                this.renderer.updateUndoButton(false);
            });
        }
        
        // 再试一次按钮
        const tryAgainBtn = document.getElementById('try-again-btn');
        if (tryAgainBtn) {
            tryAgainBtn.addEventListener('click', () => {
                this.game.restart();
                this.renderer.render();
                this.renderer.updateUndoButton(false);
            });
        }
        
        // 撤销按钮
        const undoBtn = document.getElementById('undo-btn');
        if (undoBtn) {
            undoBtn.addEventListener('click', () => {
                if (this.game.undo()) {
                    this.renderer.render();
                    this.renderer.updateUndoButton(this.game.history.length > 1);
                }
            });
        }
    }

    /**
     * 处理键盘事件
     */
    handleKeyDown(event) {
        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
            'w': 'up',
            's': 'down',
            'a': 'left',
            'd': 'right',
            'W': 'up',
            'S': 'down',
            'A': 'left',
            'D': 'right'
        };

        const direction = keyMap[event.key];
        if (direction) {
            event.preventDefault();
            this.executeMove(direction);
        }
    }

    /**
     * 处理触摸开始
     */
    handleTouchStart(event) {
        if (event.touches.length > 1) return;
        
        this.touchStartX = event.touches[0].clientX;
        this.touchStartY = event.touches[0].clientY;
    }

    /**
     * 处理触摸移动
     */
    handleTouchMove(event) {
        if (this.touchStartX === null || this.touchStartY === null) return;
        event.preventDefault();
    }

    /**
     * 处理触摸结束
     */
    handleTouchEnd(event) {
        if (this.touchStartX === null || this.touchStartY === null) return;
        
        const touchEndX = event.changedTouches[0].clientX;
        const touchEndY = event.changedTouches[0].clientY;
        
        const deltaX = touchEndX - this.touchStartX;
        const deltaY = touchEndY - this.touchStartY;
        
        // 检查滑动距离
        if (Math.abs(deltaX) < this.minSwipeDistance && Math.abs(deltaY) < this.minSwipeDistance) {
            this.touchStartX = null;
            this.touchStartY = null;
            return;
        }
        
        // 判断滑动方向
        let direction;
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // 水平滑动
            direction = deltaX > 0 ? 'right' : 'left';
        } else {
            // 垂直滑动
            direction = deltaY > 0 ? 'down' : 'up';
        }
        
        this.executeMove(direction);
        
        this.touchStartX = null;
        this.touchStartY = null;
    }

    /**
     * 执行移动
     */
    executeMove(direction) {
        const moved = this.game.move(direction);
        if (moved) {
            this.renderer.render();
            this.renderer.updateUndoButton(this.game.history.length > 1);
            
            if (this.onMove) {
                this.onMove(direction);
            }
        }
    }
}
