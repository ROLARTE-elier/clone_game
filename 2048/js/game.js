/**
 * 游戏核心逻辑类
 * 负责管理游戏状态、移动逻辑、胜负判断
 */
export class Game2048 {
    constructor(size = 4) {
        this.size = size;
        this.grid = [];
        this.score = 0;
        this.bestScore = this.loadBestScore();
        this.won = false;
        this.over = false;
        this.history = []; // 用于撤销功能
        
        this.init();
    }

    /**
     * 初始化游戏
     */
    init() {
        this.grid = this.createEmptyGrid();
        this.score = 0;
        this.won = false;
        this.over = false;
        this.history = [];
        
        // 初始添加两个方块
        this.addRandomTile();
        this.addRandomTile();
        
        this.saveState();
    }

    /**
     * 创建空网格
     */
    createEmptyGrid() {
        const grid = [];
        for (let row = 0; row < this.size; row++) {
            grid[row] = [];
            for (let col = 0; col < this.size; col++) {
                grid[row][col] = null;
            }
        }
        return grid;
    }

    /**
     * 获取空单元格列表
     */
    getEmptyCells() {
        const cells = [];
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (!this.grid[row][col]) {
                    cells.push({ row, col });
                }
            }
        }
        return cells;
    }

    /**
     * 添加随机方块
     */
    addRandomTile() {
        const emptyCells = this.getEmptyCells();
        if (emptyCells.length === 0) return false;

        const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const value = Math.random() < 0.9 ? 2 : 4;
        
        this.grid[randomCell.row][randomCell.col] = {
            value: value,
            isNew: true,
            merged: false
        };
        
        return true;
    }

    /**
     * 保存当前状态到历史记录
     */
    saveState() {
        const state = {
            grid: this.grid.map(row => 
                row.map(cell => cell ? { ...cell } : null)
            ),
            score: this.score,
            won: this.won,
            over: this.over
        };
        this.history.push(state);
        
        // 限制历史记录长度
        if (this.history.length > 10) {
            this.history.shift();
        }
    }

    /**
     * 撤销上一步
     */
    undo() {
        if (this.history.length <= 1) return false;
        
        // 移除当前状态
        this.history.pop();
        
        // 恢复到上一个状态
        const previousState = this.history[this.history.length - 1];
        this.grid = previousState.grid.map(row => 
            row.map(cell => cell ? { ...cell } : null)
        );
        this.score = previousState.score;
        this.won = previousState.won;
        this.over = previousState.over;
        
        return true;
    }

    /**
     * 移动逻辑
     * @param {string} direction - 方向: 'up', 'down', 'left', 'right'
     */
    move(direction) {
        if (this.over && !this.won) return false;

        // 清除新方块和合并标记
        this.clearMarks();

        const vector = this.getVector(direction);
        const traversals = this.buildTraversals(vector);
        let moved = false;
        let scoreAdd = 0;

        // 保存移动前的状态
        const previousGrid = this.grid.map(row => 
            row.map(cell => cell ? { ...cell } : null)
        );

        traversals.x.forEach(x => {
            traversals.y.forEach(y => {
                const cell = { row: y, col: x };
                const tile = this.grid[y][x];

                if (tile) {
                    const positions = this.findFarthestPosition(cell, vector);
                    const next = positions.next;
                    const nextTile = next ? this.grid[next.row][next.col] : null;

                    // 检查是否可以合并
                    if (nextTile && nextTile.value === tile.value && !nextTile.merged) {
                        // 合并
                        const mergedValue = tile.value * 2;
                        this.grid[next.row][next.col] = {
                            value: mergedValue,
                            merged: true,
                            isNew: false
                        };
                        this.grid[y][x] = null;
                        
                        scoreAdd += mergedValue;
                        
                        // 检查是否获胜
                        if (mergedValue === 2048 && !this.won) {
                            this.won = true;
                        }
                        
                        moved = true;
                    } else if (positions.farthest.row !== y || positions.farthest.col !== x) {
                        // 移动
                        this.grid[positions.farthest.row][positions.farthest.col] = tile;
                        this.grid[y][x] = null;
                        moved = true;
                    }
                }
            });
        });

        if (moved) {
            this.score += scoreAdd;
            this.addRandomTile();
            
            if (this.score > this.bestScore) {
                this.bestScore = this.score;
                this.saveBestScore();
            }
            
            // 检查游戏是否结束
            if (!this.movesAvailable()) {
                this.over = true;
            }
            
            this.saveState();
            return true;
        }

        return false;
    }

    /**
     * 获取方向向量
     */
    getVector(direction) {
        const map = {
            'up': { row: -1, col: 0 },
            'down': { row: 1, col: 0 },
            'left': { row: 0, col: -1 },
            'right': { row: 0, col: 1 }
        };
        return map[direction];
    }

    /**
     * 构建遍历顺序
     */
    buildTraversals(vector) {
        const traversals = { x: [], y: [] };

        for (let pos = 0; pos < this.size; pos++) {
            traversals.x.push(pos);
            traversals.y.push(pos);
        }

        // 根据方向调整遍历顺序
        if (vector.row === 1) traversals.y.reverse();
        if (vector.col === 1) traversals.x.reverse();

        return traversals;
    }

    /**
     * 查找最远位置
     */
    findFarthestPosition(cell, vector) {
        let previous;
        let current = { ...cell };

        do {
            previous = current;
            current = {
                row: previous.row + vector.row,
                col: previous.col + vector.col
            };
        } while (
            this.withinBounds(current) &&
            !this.grid[current.row][current.col]
        );

        return {
            farthest: previous,
            next: this.withinBounds(current) ? current : null
        };
    }

    /**
     * 检查位置是否在边界内
     */
    withinBounds(position) {
        return position.row >= 0 && position.row < this.size &&
               position.col >= 0 && position.col < this.size;
    }

    /**
     * 清除标记
     */
    clearMarks() {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.grid[row][col]) {
                    this.grid[row][col].isNew = false;
                    this.grid[row][col].merged = false;
                }
            }
        }
    }

    /**
     * 检查是否还有可用移动
     */
    movesAvailable() {
        // 检查是否有空单元格
        if (this.getEmptyCells().length > 0) return true;

        // 检查是否可以合并
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const tile = this.grid[row][col];
                if (tile) {
                    // 检查右边
                    if (col < this.size - 1) {
                        const right = this.grid[row][col + 1];
                        if (right && right.value === tile.value) return true;
                    }
                    // 检查下边
                    if (row < this.size - 1) {
                        const down = this.grid[row + 1][col];
                        if (down && down.value === tile.value) return true;
                    }
                }
            }
        }

        return false;
    }

    /**
     * 获取游戏状态
     */
    getState() {
        return {
            grid: this.grid,
            score: this.score,
            bestScore: this.bestScore,
            won: this.won,
            over: this.over
        };
    }

    /**
     * 从localStorage加载最高分
     */
    loadBestScore() {
        const saved = localStorage.getItem('2048-best-score');
        return saved ? parseInt(saved, 10) : 0;
    }

    /**
     * 保存最高分到localStorage
     */
    saveBestScore() {
        localStorage.setItem('2048-best-score', this.bestScore.toString());
    }

    /**
     * 重新开始游戏
     */
    restart() {
        this.init();
    }
}
