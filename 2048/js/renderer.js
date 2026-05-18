/**
 * 游戏渲染类
 * 负责将游戏状态渲染到DOM
 */
export class Renderer {
    constructor(containerId, game) {
        this.container = document.getElementById(containerId);
        this.game = game;
        this.tileElements = new Map(); // 用于跟踪DOM元素
        this.cellSize = 106.25;
        this.cellGap = 15;
    }

    /**
     * 渲染整个游戏状态
     */
    render() {
        const state = this.game.getState();
        
        // 更新分数
        this.updateScore(state.score, state.bestScore);
        
        // 渲染网格
        this.renderGrid(state.grid);
        
        // 检查游戏状态
        if (state.over) {
            this.showGameOver(state.won);
        } else {
            this.hideGameOver();
        }
    }

    /**
     * 更新分数显示
     */
    updateScore(score, bestScore) {
        const scoreElement = document.getElementById('score');
        const bestScoreElement = document.getElementById('best-score');
        
        if (scoreElement) {
            scoreElement.textContent = score;
        }
        if (bestScoreElement) {
            bestScoreElement.textContent = bestScore;
        }
    }

    /**
     * 渲染网格
     */
    renderGrid(grid) {
        // 清除容器
        this.container.innerHTML = '';
        this.tileElements.clear();

        // 渲染每个单元格
        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[row].length; col++) {
                const cell = grid[row][col];
                if (cell) {
                    this.createTile(row, col, cell);
                }
            }
        }
    }

    /**
     * 创建数字方块
     */
    createTile(row, col, cell) {
        const tile = document.createElement('div');
        tile.className = this.getTileClass(cell);
        tile.textContent = cell.value;
        
        // 设置位置
        const position = this.getPosition(row, col);
        tile.style.left = position.left + 'px';
        tile.style.top = position.top + 'px';
        
        this.container.appendChild(tile);
        
        // 保存引用
        const key = `${row}-${col}`;
        this.tileElements.set(key, tile);
        
        return tile;
    }

    /**
     * 获取方块样式类
     */
    getTileClass(cell) {
        let className = 'tile';
        
        // 根据数值添加颜色类
        if (cell.value <= 2048) {
            className += ` tile-${cell.value}`;
        } else {
            className += ' tile-super';
        }
        
        // 新方块动画
        if (cell.isNew) {
            className += ' tile-new';
        }
        
        // 合并动画
        if (cell.merged) {
            className += ' tile-merged';
        }
        
        return className;
    }

    /**
     * 获取位置坐标
     */
    getPosition(row, col) {
        return {
            left: col * (this.cellSize + this.cellGap),
            top: row * (this.cellSize + this.cellGap)
        };
    }

    /**
     * 显示游戏结束
     */
    showGameOver(won) {
        const messageElement = document.getElementById('game-message');
        const textElement = document.getElementById('message-text');
        
        if (messageElement && textElement) {
            textElement.textContent = won ? '你赢了！' : '游戏结束！';
            textElement.className = 'message-text' + (won ? ' game-won' : '');
            messageElement.classList.add('visible');
        }
    }

    /**
     * 隐藏游戏结束
     */
    hideGameOver() {
        const messageElement = document.getElementById('game-message');
        if (messageElement) {
            messageElement.classList.remove('visible');
        }
    }

    /**
     * 更新撤销按钮状态
     */
    updateUndoButton(canUndo) {
        const undoBtn = document.getElementById('undo-btn');
        if (undoBtn) {
            undoBtn.disabled = !canUndo;
        }
    }
}
